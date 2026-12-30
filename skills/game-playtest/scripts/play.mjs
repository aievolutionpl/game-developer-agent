#!/usr/bin/env node
/**
 * Opens a browser game, plays a plan, checks the result and takes pictures.
 * Needs Node 22+ and Chrome, Edge or Chromium. Nothing to install.
 *
 *   node play.mjs <folder | file.html | url> [--plan plan.json] [--out playtest] [--page demo/] [--size 1280x720]
 *
 * With window.__game (see SKILL.md) time moves by hand, so every run is identical.
 * Without it the plan uses real keys in real time.
 * Exit code 0 means no problems, 1 means problems were found, 2 means the game could not be opened.
 */
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wasm': 'application/wasm',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};
const KEYS = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'Space', attack: 'KeyJ', guard: 'KeyK', pause: 'Escape', restart: 'KeyR', start: 'Enter' };
const DEFAULT_PLAN = { steps: [
  { shot: 'opening' }, { do: 'start' }, { wait: 300 }, { shot: 'first second' },
  { hold: ['right'], ms: 900 }, { shot: 'moving right' }, { hold: ['right', 'jump'], ms: 260 }, { shot: 'jumping' },
  { hold: ['right'], ms: 1500 }, { shot: 'further on' }, { tap: 'attack' }, { wait: 120 }, { shot: 'attack' },
] };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function parse(argv) {
  const o = { target: null, out: 'playtest', size: '1280x720', page: '' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { o[argv[i].slice(2)] = argv[i + 1]; i += 1; } else o.target = argv[i];
  }
  return o;
}

export function findBrowser() {
  const env = process.env, win = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
  const list = [env.CHROME_PATH,
    ...win.flatMap((p) => ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'Chromium/Application/chrome.exe'].map((x) => path.join(p, x))),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge'].flatMap((x) => [`/usr/bin/${x}`, `/snap/bin/${x}`])];
  const found = list.find((p) => p && existsSync(p));
  if (!found) throw new Error('No Chrome, Edge or Chromium found. Set CHROME_PATH to the browser program.');
  return found;
}

/** Serves one folder on this computer only. Paths outside the folder are refused. */
async function serve(root) {
  const base = path.resolve(root);
  const server = createServer(async (req, res) => {
    try {
      let file = path.resolve(base, `.${decodeURIComponent(new URL(req.url, 'http://x').pathname)}`);
      if (file !== base && !file.startsWith(base + path.sep)) throw new Error('outside');
      if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
      const body = await readFile(file);
      res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  return { url: `http://127.0.0.1:${server.address().port}/`, close: () => { server.closeAllConnections(); server.close(); } };
}

/** A small DevTools client. */
async function openBrowser(size) {
  const profile = await mkdtemp(path.join(tmpdir(), 'playtest-'));
  const args = ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--mute-audio', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--hide-scrollbars', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required',
    `--window-size=${size.w},${size.h}`, 'about:blank'];
  if (process.env.CI) args.unshift('--no-sandbox');
  const child = spawn(findBrowser(), args, { stdio: ['ignore', 'ignore', 'pipe'] });
  const endpoint = await new Promise((done, fail) => {
    let log = '';
    const timer = setTimeout(() => fail(new Error(`The browser did not start in 20 s. ${log.slice(-300)}`)), 20_000);
    child.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) { clearTimeout(timer); done(m[0]); } });
    child.on('exit', () => { clearTimeout(timer); fail(new Error(`The browser closed at once. ${log.slice(-300)}`)); });
  });
  const socket = new WebSocket(endpoint), waiting = new Map(), listeners = [];
  await new Promise((done, fail) => { socket.onopen = done; socket.onerror = () => fail(new Error('No connection to the browser')); });
  let id = 0;
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); clearTimeout(w.timer); if (m.error) w.fail(new Error(m.error.message)); else w.done(m.result); } else for (const l of listeners) l(m);
  };
  const send = (method, params = {}, sessionId = undefined) => new Promise((done, fail) => {
    id += 1;
    const timer = setTimeout(() => { waiting.delete(id); fail(new Error(`${method} took longer than 30 s. The game may be stuck in a loop.`)); }, 30_000);
    waiting.set(id, { done, fail, timer });
    socket.send(JSON.stringify({ id, method, params, sessionId }));
  });
  const page = async () => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', newWindow: true });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const evaluate = async (expression) => {
      const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split('\n')[0] ?? r.exceptionDetails.text);
      return r.result.value;
    };
    await call('Page.enable'); await call('Runtime.enable'); await call('Network.enable'); await call('Log.enable');
    return { call, evaluate, on: (fn) => listeners.push((m) => m.sessionId === sessionId && fn(m)) };
  };
  const close = async () => {
    await Promise.race([send('Browser.close').catch(() => {}), sleep(1500)]);
    if (child.exitCode === null) child.kill();
    for (let i = 0; i < 10; i += 1) { try { await rm(profile, { recursive: true, force: true }); break; } catch { await sleep(200); } }
  };
  return { page, close };
}

/** Runs inside a blank helper page. Measures pictures and lays them out on one sheet. */
const STUDIO = `
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
let last = null;
async function measure(src) {
  const img = await load(src), c = new OffscreenCanvas(160, 90), x = c.getContext('2d');
  x.drawImage(img, 0, 0, 160, 90);
  const d = x.getImageData(0, 0, 160, 90).data, seen = new Map(); let sum = 0, sq = 0, moved = 0;
  for (let i = 0; i < d.length; i += 4) {
    const k = (d[i] >> 4) << 8 | (d[i+1] >> 4) << 4 | d[i+2] >> 4, l = 0.2126*d[i] + 0.7152*d[i+1] + 0.0722*d[i+2];
    seen.set(k, (seen.get(k) || 0) + 1); sum += l; sq += l * l;
    if (last && Math.abs(d[i]-last[i]) + Math.abs(d[i+1]-last[i+1]) + Math.abs(d[i+2]-last[i+2]) > 24) moved++;
  }
  const n = d.length / 4, mean = sum / n, had = last !== null; last = d;
  return { oneColour: Math.max(...seen.values()) / n, colours: seen.size, brightness: Math.round(mean), contrast: Math.round(Math.sqrt(sq / n - mean * mean)), changed: had ? moved / n : null };
}
async function sheet(shots) {
  const cols = Math.min(3, shots.length), w = 480, first = await load(shots[0].src), h = Math.round(w * first.height / first.width) + 34;
  const c = document.createElement('canvas'); c.width = cols * w; c.height = Math.ceil(shots.length / cols) * h;
  const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height); x.font = '600 17px system-ui'; x.textBaseline = 'middle';
  for (let i = 0; i < shots.length; i++) {
    const px = i % cols * w, py = Math.floor(i / cols) * h;
    x.drawImage(await load(shots[i].src), px + 2, py + 2, w - 4, h - 36);
    x.fillStyle = '#fff'; x.fillText((i + 1) + '. ' + shots[i].name, px + 10, py + h - 17, w - 20);
  }
  return c.toDataURL('image/png');
}`;

export async function playtest(options) {
  const [w, h] = options.size.split('x').map(Number), out = path.resolve(options.out);
  const plan = options.plan ? JSON.parse(await readFile(options.plan, 'utf8')) : DEFAULT_PLAN;
  const keys = { ...KEYS, ...plan.keys };
  let server = null, url = options.target;
  if (!/^https?:/.test(url)) {
    const info = await stat(url);
    server = await serve(info.isDirectory() ? url : path.dirname(url));
    url = server.url + (options.page || (info.isDirectory() ? '' : encodeURIComponent(path.basename(url))));
  }
  await mkdir(out, { recursive: true });
  const problems = [], notes = [], checks = [], shots = [];
  const problem = (kind, text) => { if (!problems.some((p) => p.text === text)) problems.push({ kind, text }); };
  let browser;
  try {
    browser = await openBrowser({ w, h });
    const studio = await browser.page(), game = await browser.page();
    await studio.evaluate(STUDIO);
    const urls = new Map();
    game.on(({ method, params: p }) => {
      if (method === 'Runtime.exceptionThrown') problem('error', p.exceptionDetails.exception?.description?.split('\n').slice(0, 2).join(' ') ?? p.exceptionDetails.text);
      if (method === 'Runtime.consoleAPICalled' && p.type === 'error') problem('error', p.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300));
      if (method === 'Network.requestWillBeSent') urls.set(p.requestId, p.request.url);
      if (method === 'Network.responseReceived' && p.response.status >= 400 && !p.response.url.endsWith('/favicon.ico')) problem('missing file', `${p.response.status} ${p.response.url}`);
      if (method === 'Network.loadingFailed' && !p.canceled) problem('missing file', `${p.errorText} ${urls.get(p.requestId) ?? ''}`);
    });
    await game.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    const began = Date.now();
    await game.call('Page.navigate', { url });
    for (let i = 0; i < 100 && await game.evaluate('document.readyState').catch(() => '') !== 'complete'; i += 1) await sleep(100);
    // Assets may load after the page itself. A game can report that with __game.ready.
    for (let i = 0; i < 150 && await game.evaluate('window.__game?.ready === false').catch(() => false); i += 1) await sleep(100);
    await sleep(500);
    const loadMs = Date.now() - began;
    const hooked = await game.evaluate("typeof window.__game?.frame === 'function' && typeof window.__game?.state === 'function'");
    if (!hooked) notes.push('No window.__game hook. Real keys and real time were used, so results can differ between runs.');

    const state = () => (hooked ? game.evaluate('window.__game.state()') : null);
    const advance = async (ms) => {
      if (!hooked) return sleep(ms);
      return game.evaluate(`(() => { __game.manual = true; for (let t = 0; t < ${Number(ms)} - 0.01; t += 1000 / 60) __game.frame(1000 / 60); })()`);
    };
    const press = async (names, on) => {
      if (hooked && await game.evaluate("typeof __game.input === 'function'")) return game.evaluate(`__game.input(${JSON.stringify(Object.fromEntries(names.map((n) => [n, on])))})`);
      for (const n of names) {
        const code = keys[n] ?? n, key = code === 'Space' ? ' ' : code.replace(/^Key/, '').toLowerCase();
        const vk = code.startsWith('Key') ? code.charCodeAt(3) : { Space: 32, Escape: 27, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }[code] ?? 0;
        await game.call('Input.dispatchKeyEvent', { type: on ? 'keyDown' : 'keyUp', code, key: key.startsWith('arrow') || key.length > 1 ? code : key, windowsVirtualKeyCode: vk, text: on && key.length === 1 ? key : undefined });
      }
      return undefined;
    };
    const shoot = async (name) => {
      await game.call('Page.bringToFront'); // a covered page is not drawn
      const { data } = await game.call('Page.captureScreenshot', { format: 'png' });
      const file = `${String(shots.length + 1).padStart(2, '0')}-${name.replace(/[^\p{L}\p{N}]+/gu, '-').toLowerCase()}.png`;
      await writeFile(path.join(out, file), Buffer.from(data, 'base64'));
      const src = `data:image/png;base64,${data}`, look = await studio.evaluate(`measure(${JSON.stringify(src)})`);
      shots.push({ name, file, src, look, state: await state() });
      if (look.oneColour > 0.985) problem('picture', `"${name}" is almost one flat colour. Nothing seems to be drawn.`);
      else if (look.brightness < 14) problem('picture', `"${name}" is nearly black (brightness ${look.brightness} of 255). A player will not see where to go.`);
    };
    const run = async (steps) => {
      for (const s of steps) {
        if (s.do === 'start') {
          if (hooked && await game.evaluate("typeof __game.start === 'function'")) await game.evaluate('void __game.start()');
          else { await press(['start'], true); await press(['start'], false); await sleep(200); }
        } else if (s.do) await game.evaluate(s.do);
        if (s.click) {
          const at = Array.isArray(s.click) ? s.click : await game.evaluate(`(() => { const r = document.querySelector(${JSON.stringify(s.click)})?.getBoundingClientRect(); return r && [r.x + r.width / 2, r.y + r.height / 2]; })()`);
          if (!at) problem('plan', `Nothing to click at ${s.click}`);
          else for (const type of ['mousePressed', 'mouseReleased']) await game.call('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'left', clickCount: 1 });
        }
        if (s.hold) { await press(s.hold, true); await advance(s.ms ?? 500); await press(s.hold, false); }
        if (s.tap) { await press([s.tap], true); await advance(s.ms ?? 50); await press([s.tap], false); }
        if (s.wait) await advance(s.wait);
        if (s.repeat) for (let i = 0; i < s.repeat; i += 1) await run(s.steps);
        if (s.shot) await shoot(s.shot);
        if (s.expect) {
          const now = await state();
          let ok = false, why = '';
          try { ok = await game.evaluate(`Boolean(((state) => (${s.expect}))(${JSON.stringify(now)}))`); } catch (e) { why = e.message; }
          checks.push({ expect: s.expect, why: s.why ?? '', ok, state: ok ? undefined : now });
          if (!ok) problem('check', `${s.why ?? s.expect} (${s.expect}) ${why} state: ${JSON.stringify(now)}`.slice(0, 500));
        }
      }
    };
    await run(plan.steps);

    // The picture should react to the player at least once.
    const reactions = shots.slice(1).map((s) => s.look.changed);
    if (reactions.length && Math.max(...reactions) < 0.004) problem('picture', 'No screenshot differs from the previous one. The game may ignore input or be frozen.');

    if (hooked) await game.evaluate('void (__game.manual = false)');
    const frames = await game.evaluate(`new Promise((ok) => { const f = []; let l = performance.now(), end = l + 2000; const k = (t) => { f.push(t - l); l = t; if (t < end) requestAnimationFrame(k); else { f.shift(); f.sort((a, b) => a - b); ok({ frames: f.length, medianMs: +f[f.length >> 1].toFixed(1), p95Ms: +f[Math.floor(f.length * 0.95)].toFixed(1), worstMs: +f.at(-1).toFixed(1) }); } }; requestAnimationFrame(k); })`);
    notes.push('Frame times come from a headless browser on this computer. They do not describe a phone or another PC.');
    if (shots.length) {
      const src = await studio.evaluate(`sheet(${JSON.stringify(shots.map(({ name, src: s }) => ({ name, src: s })))})`);
      await writeFile(path.join(out, 'sheet.png'), Buffer.from(src.split(',')[1], 'base64'));
    }
    const report = { url: options.target, hooked, loadMs, frames, problems, checks, notes, shots: shots.map(({ src: _, ...s }) => s) };
    await writeFile(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
    return report;
  } finally { await browser?.close(); server?.close(); }
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const options = parse(process.argv.slice(2));
  if (!options.target) { console.error('Usage: node play.mjs <folder | file.html | url> [--plan plan.json] [--out playtest] [--page demo/] [--size 1280x720]'); process.exit(2); }
  try {
    const r = await playtest(options), out = path.resolve(options.out);
    console.log(`${r.problems.length ? 'PROBLEMS' : 'OK'}  loaded in ${r.loadMs} ms, ${r.checks.filter((c) => c.ok).length}/${r.checks.length} checks passed, median frame ${r.frames.medianMs} ms`);
    for (const p of r.problems) console.log(`- [${p.kind}] ${p.text}`);
    for (const n of r.notes) console.log(`  note: ${n}`);
    console.log(`Look at the pictures: ${path.join(out, 'sheet.png')}`);
    process.exitCode = r.problems.length ? 1 : 0;
  } catch (error) { console.error(`Could not play the game. ${error.message}`); process.exitCode = 2; }
}

import { test } from 'node:test';
import { deepEqual, equal, match, ok, rejects } from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { findBrowser, playtest } from './play.mjs';

let skip = false;
try { findBrowser(); } catch { skip = 'no browser on this computer'; }

// A tiny game: a square that runs right. speed 0 is a game that ignores its player.
const game = (speed, extra = '') => `<!doctype html><title>t</title><body style="margin:0"><canvas width="640" height="360"></canvas><script>
const c = document.querySelector('canvas').getContext('2d'), held = {}; let x = 40, plays = 0;
window.__game = { manual: false, start() { x = 40; plays += 1; }, input(k) { Object.assign(held, k); }, state: () => ({ x, plays }),
  frame(ms) { if (held.right) x += ${speed} * ms; c.fillStyle = '#48a'; c.fillRect(0, 0, 640, 360); c.fillStyle = '#fc6'; c.fillRect(x, 160, 60, 60); } };
(function loop() { if (!__game.manual) __game.frame(16); requestAnimationFrame(loop); })();
</script>${extra}`;
const plan = { steps: [{ do: 'start' }, { shot: 'before' }, { hold: ['right'], ms: 500 }, { shot: 'after' }, { expect: 'state.x > 100', why: 'The player runs right' }, { repeat: 3, steps: [{ do: 'start' }] }, { expect: 'state.x === 40 && state.plays === 4' }] };

async function run(html, steps = plan) {
  const dir = await mkdtemp(path.join(tmpdir(), 'play-test-'));
  try {
    await writeFile(path.join(dir, 'index.html'), html);
    await writeFile(path.join(dir, 'plan.json'), JSON.stringify(steps));
    const report = await playtest({ target: dir, plan: path.join(dir, 'plan.json'), out: path.join(dir, 'out'), size: '640x360', page: '' });
    ok(existsSync(path.join(dir, 'out/sheet.png')));
    equal(JSON.parse(await readFile(path.join(dir, 'out/report.json'), 'utf8')).problems.length, report.problems.length);
    return report;
  } finally { await rm(dir, { recursive: true, force: true, maxRetries: 5 }); }
}

test('a working game passes and the same plan gives the same state', { skip }, async () => {
  const [a, b] = [await run(game(0.3)), await run(game(0.3))];
  deepEqual([a.problems, a.checks.map((c) => c.ok), a.hooked], [[], [true, true], true]);
  deepEqual(a.shots.map((s) => s.state), b.shots.map((s) => s.state));
});

test('a game that ignores its player fails the check and the picture test', { skip }, async () => {
  const kinds = (await run(game(0))).problems.map((p) => p.kind);
  deepEqual(kinds, ['check', 'picture']);
});

test('errors, missing files and an empty screen are reported', { skip }, async () => {
  const text = (await run('<!doctype html><script>nothing()</script><img src="gone.png">', { steps: [{ shot: 'empty' }] })).problems.map((p) => p.text).join('\n');
  match(text, /nothing is not defined/); match(text, /404 .*gone\.png/); match(text, /one flat colour/);
});

test('a missing folder is an error, not a passed test', async () => {
  await rejects(playtest({ target: 'no/such/folder', out: tmpdir(), size: '640x360' }), /ENOENT/);
});

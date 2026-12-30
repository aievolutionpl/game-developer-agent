import { createGame, FACTORY, DEFAULTS } from './sim.mjs';
import { createBot } from './bot.mjs';
import { createExperiment, EXPERIMENTS } from './lab.mjs';
import { createCamera, createFx, drawHud, drawPanel, drawWorld } from './view.mjs';
import { createGhost, createInput, createLoop, createSave } from '../skills/game-mechanics/scripts/kit.mjs';
import { createAudio } from './audio.mjs';

const TEXT = {
  pl: {
    title: 'Fabryka', play: 'Graj', lab: 'Laboratorium', rules: 'Wyłącz regułę i poczuj różnicę',
    start: 'Uruchom fabrykę', intro: 'Dotrzyj do bramy z co najmniej jednym ogniwem. Dolna droga jest pewna, górna daje trzy.',
    go: 'Start', paused: 'Pauza', back: 'Wróć do gry', won: 'Brama otwarta', again: 'Zagraj jeszcze raz',
    result: (s, t, d, best) => `Wynik ${s}, czas ${t} s, upadki ${d}.${best ? ' To twój nowy rekord. Następnym razem zobaczysz jego ducha.' : ''}`,
    keys: '<kbd>A</kbd> <kbd>D</kbd> ruch, <kbd>Spacja</kbd> skok, <kbd>J</kbd> atak, <kbd>K</kbd> garda (tuż przed ciosem paruje), <kbd>Esc</kbd> pauza, <kbd>R</kbd> od nowa',
    names: {
      coyote: ['Spóźniony skok', 'Możesz skoczyć jeszcze 100 ms po zejściu z krawędzi'],
      buffer: ['Zapamiętany skok', 'Naciśnięcie tuż przed lądowaniem zadziała po lądowaniu'],
      variable: ['Regulowana wysokość', 'Krótkie dotknięcie to niski skok'],
      fastFall: ['Szybsze opadanie', 'Grawitacja ×1,5 po szczycie skoku'],
      warn: ['Zapowiedź prasy', 'Czerwony sygnał przed uderzeniem'],
      tokens: ['Kolejka ataków', 'Atakuje tylko jeden dron naraz'],
      dedupe: ['Jedno trafienie na cios', 'Bez tego cios liczy się w każdym kroku gry'],
      lookAhead: ['Wyprzedzenie kamery', 'Widać więcej w kierunku ruchu'],
      shake: ['Drgania i pauza trafienia', 'Sam efekt, wynik gry się nie zmienia'],
      sound: ['Dźwięk', 'Każdy sygnał ma też wersję wizualną'],
    },
    labs: {
      coyote: 'Skok naciśnięty 75 ms po zejściu z krawędzi. Te same przyciski w obu grach.',
      buffer: 'Drugi skok naciśnięty chwilę przed lądowaniem.',
      variable: 'Dwa krótkie dotknięcia. Bez regulacji pierwszy skok jest za długi.',
      dedupe: 'Trzy ciosy. Bez zabezpieczenia jeden cios zabiera kilkanaście punktów.',
    },
  },
  en: {
    title: 'Factory', play: 'Play', lab: 'Lab', rules: 'Switch a rule off and feel the difference',
    start: 'Start the factory', intro: 'Reach the gate with at least one cell. The low road is safe, the high road holds three.',
    go: 'Start', paused: 'Paused', back: 'Back to the game', won: 'Gate open', again: 'Play again',
    result: (s, t, d, best) => `Score ${s}, time ${t} s, falls ${d}.${best ? ' That is your new best. Its ghost will run with you next time.' : ''}`,
    keys: '<kbd>A</kbd> <kbd>D</kbd> move, <kbd>Space</kbd> jump, <kbd>J</kbd> attack, <kbd>K</kbd> guard (just before a hit it parries), <kbd>Esc</kbd> pause, <kbd>R</kbd> restart',
    names: {
      coyote: ['Coyote time', 'You can still jump 100 ms after leaving a ledge'],
      buffer: ['Jump buffer', 'A press just before landing works on landing'],
      variable: ['Variable height', 'A short tap gives a low hop'],
      fastFall: ['Faster fall', 'Gravity ×1.5 after the peak'],
      warn: ['Press warning', 'A red signal before the slam'],
      tokens: ['Attack queue', 'Only one drone attacks at a time'],
      dedupe: ['One hit per swing', 'Without it a swing counts on every tick'],
      lookAhead: ['Camera look ahead', 'Shows more in the direction of travel'],
      shake: ['Shake and hit stop', 'Effects only, the result stays the same'],
      sound: ['Sound', 'Every cue has a visual version too'],
    },
    labs: {
      coyote: 'Jump pressed 75 ms after leaving the ledge. Same buttons in both games.',
      buffer: 'The second jump is pressed a moment before landing.',
      variable: 'Two short taps. Without variable height the first jump goes too far.',
      dedupe: 'Three swings. Without the rule a single swing takes over ten points.',
    },
  },
};

const $ = (s) => document.querySelector(s);
const canvas = $('#c'), ctx = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const capture = query.has('capture');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = createSave({ version: 1, defaults: { best: null, ghost: null } });
const disk = {
  get() { try { return localStorage.getItem('factory'); } catch { return null; } },
  set(v) { try { localStorage.setItem('factory', v); } catch { /* private mode, play without a record */ } },
};
const saved = store.read(disk.get());

let lang = query.get('lang') ?? (navigator.language?.startsWith('pl') ? 'pl' : 'en');
if (!TEXT[lang]) lang = 'en';
let mode = 'play', screen = 'start';
const rules = { ...DEFAULTS, lookAhead: true, shake: !reduced, sound: true };
const pad = createInput();
let game, fx, camera, bot = null, ghost, rival, exp, labFx, rest = 0, labId = 'coyote';
const audio = createAudio(() => rules.sound && !capture);

const t = () => TEXT[lang];
const track = FACTORY.id;
const ZOOM = 1.3;

function reset() {
  const { lookAhead, shake, sound, ...options } = rules;
  game = createGame({ options });
  fx = createFx({ reduced: !shake, audio });
  camera = createCamera({ lookAhead });
  ghost = createGhost({ track });
  rival = createGhost({ track });
  if (!saved.ok || !rival.load(saved.data.ghost)) rival = null;
}
function startLab(id) {
  labId = id; exp = createExperiment(id); rest = 0;
  labFx = exp.pair.map(() => createFx({ reduced: !rules.shake }));
}

const loop = createLoop({
  update({ dt }) {
    if (mode === 'lab') {
      exp.step();
      exp.pair.forEach((g, i) => { labFx[i].take(g.drain()); labFx[i].step(dt, g.now); });
      if (exp.done && (rest += dt) > 1100 && !capture) startLab(labId);
      return;
    }
    if (screen !== 'live') return;
    game.step(bot ? bot(game) : pad.sample(), { dt });
    if (game.status === 'play') ghost.record(game.elapsed, game.player.x, game.player.y);
    fx.take(game.drain()); fx.step(dt, game.now);
    if (game.status === 'won' && !bot && (rest += dt) > 900) finish();
  },
  render({ alpha }) {
    if (mode === 'lab') return drawLab();
    const w = 1280 / ZOOM, h = 720 / ZOOM;
    ctx.save(); ctx.scale(ZOOM, ZOOM);
    drawWorld(ctx, game, fx, camera.step(game, lastFrame, w, h), { w, h, alpha, ghost: rival && game.status === 'play' ? rival.at(game.elapsed) : null });
    ctx.restore();
    drawHud(ctx, game, { w: 1280 });
  },
});

function drawLab() {
  const h = 300, w = 620;
  if (canvas.height !== h * 2 + 20) { canvas.width = w; canvas.height = h * 2 + 20; }
  ctx.fillStyle = '#060b16'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  exp.pair.forEach((g, i) => {
    const over = exp.done || g.status !== 'play';
    drawPanel(ctx, g, labFx[i], { x: 0, y: i * (h + 20), w, h, on: i === 1, input: over ? {} : exp.input, id: labId, verdict: over ? exp.passed(g) : null });
  });
}

function finish() {
  const time = game.elapsed, best = saved.ok ? saved.data.best : null;
  // Runs with a rule switched off are practice, they do not replace the record.
  const fair = Object.keys(DEFAULTS).every((k) => rules[k]);
  const record = saved.ok && fair && (!best || time < best);
  if (record) { Object.assign(saved.data, { best: time, ghost: ghost.save() }); disk.set(store.write(saved.data)); }
  screen = 'won'; rest = 0;
  show(t().won, t().result(game.score, (time / 1000).toFixed(1), game.deaths, record), t().again);
}

function show(big, msg, go) {
  $('#over').hidden = false; $('#big').textContent = big; $('#msg').textContent = msg; $('#go').textContent = go;
}
function live() { $('#over').hidden = true; screen = 'live'; rest = 0; audio.wake(); canvas.focus({ preventScroll: true }); }
function restart() { reset(); live(); }
const clearInput = () => pad.clear();
function pause() { if (mode === 'play' && screen === 'live') { clearInput(); screen = 'paused'; show(t().paused, '', t().back); } }

function setMode(next) {
  mode = next; clearInput();
  if (mode === 'lab') { startLab(labId); $('#over').hidden = true; }
  else { canvas.width = 1280; canvas.height = 720; reset(); screen = 'start'; }
  paint();
}

function paint() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t()[el.dataset.t];
  for (const el of document.querySelectorAll('[data-mode]')) el.setAttribute('aria-pressed', el.dataset.mode === mode);
  for (const el of document.querySelectorAll('[data-lang]')) el.setAttribute('aria-pressed', el.dataset.lang === lang);
  $('#keys').innerHTML = t().keys;
  const lab = mode === 'lab';
  $('#keys').hidden = $('#rules').hidden = lab; $('#pick').hidden = !lab; $('#touch').classList.toggle('live', !lab);
  $('#note').textContent = lab ? t().labs[labId] : '';
  $('#pick').replaceChildren(...EXPERIMENTS.map(({ id }) => {
    const b = document.createElement('button');
    b.textContent = t().names[id][0]; b.setAttribute('aria-pressed', id === labId);
    b.onclick = () => { startLab(id); paint(); };
    return b;
  }));
  for (const old of $('#rules').querySelectorAll('label')) old.remove();
  for (const [id, [name, why]] of Object.entries(t().names)) {
    const label = document.createElement('label'), input = document.createElement('input'), text = document.createElement('span'), small = document.createElement('small');
    input.type = 'checkbox'; input.checked = rules[id]; input.dataset.rule = id;
    input.onchange = () => {
      rules[id] = input.checked;
      if (id === 'sound') return;
      const at = game.checkpoint; reset(); game.checkpoint = at;
      const p = FACTORY.checkpoints.find((c) => c.id === at);
      Object.assign(game.player, { x: p.x, y: p.y - game.player.h });
    };
    small.textContent = why; text.append(name, small); label.append(input, text); $('#rules').append(label);
  }
  if (!lab && screen === 'start') show(t().start, t().intro, t().go);
  if (!lab && screen === 'paused') show(t().paused, '', t().back);
}

const KEYS = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  KeyJ: 'attack', KeyX: 'attack', KeyK: 'guard', KeyC: 'guard',
};
addEventListener('keydown', (e) => {
  if (mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { if (screen === 'paused') live(); else pause(); return; }
  if (e.code === 'KeyR' && screen !== 'start') { restart(); return; }
  if (screen !== 'live' || !KEYS[e.code] || e.target.closest?.('button, input')) return;
  pad.press(KEYS[e.code]); e.preventDefault();
});
addEventListener('keyup', (e) => { if (KEYS[e.code]) pad.release(KEYS[e.code]); });
addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
for (const b of document.querySelectorAll('[data-key]')) {
  const set = (on) => (e) => { e.preventDefault(); if (on) pad.press(b.dataset.key); else pad.release(b.dataset.key); };
  b.addEventListener('pointerdown', set(true));
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(type, set(false));
}
$('#go').onclick = () => (screen === 'paused' ? live() : restart());
for (const el of document.querySelectorAll('[data-mode]')) el.onclick = () => setMode(el.dataset.mode);
for (const el of document.querySelectorAll('[data-lang]')) el.onclick = () => { lang = el.dataset.lang; paint(); };

let lastFrame = 1000 / 60, previous = null;
reset();
setMode(query.get('mode') === 'lab' ? 'lab' : 'play');
if (EXPERIMENTS.some((e) => e.id === query.get('lab'))) { labId = query.get('lab'); setMode('lab'); }

/** Test hook described in the game-playtest skill. Read state, send input, advance time by hand. */
window.__game = {
  state: () => (mode === 'lab' ? { lab: labId, passed: exp.pair.map(exp.passed), done: exp.done } : { screen, ...game.snapshot() }),
  input: (keys) => { for (const [k, on] of Object.entries(keys)) if (on) pad.press(k); else pad.release(k); },
  start: restart,
  autoplay(route = 'high') { restart(); rival = null; bot = createBot(route); },
  lab(id) { labId = id; setMode('lab'); },
  frame(ms = 1000 / 60) { lastFrame = ms; loop.frame(ms); },
  manual: false,
};
if (query.has('autoplay')) window.__game.autoplay(query.get('autoplay') || 'high');

function tick(time) {
  if (!window.__game.manual) { lastFrame = Math.min(100, time - (previous ?? time)); loop.frame(lastFrame); }
  previous = time;
  requestAnimationFrame(tick);
}
if (capture) window.__game.manual = true;
requestAnimationFrame(tick);

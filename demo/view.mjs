/** Everything you see and hear. Delete this file and the game still plays the same. */
import { createHitStop, createLookAhead, createRng, createShake, damp } from '../skills/game-mechanics/scripts/kit.mjs';

const C = {
  sky: '#070d1a', far: '#0c1730', mid: '#112342', steel: '#233a59', edge: '#40628f', line: '#7ba6d8',
  orange: '#ff8a1f', deep: '#b9500c', cyan: '#55e6ff', lime: '#c8ff2e', red: '#ff4557', cream: '#fff4d6', dark: '#0a1322',
};
const TAU = Math.PI * 2;
const FONT = '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", Arial, sans-serif';

/** Turns game events into particles, shake, pauses and sound. One instance per visible game. */
export function createFx({ reduced = false, audio = null } = {}) {
  const rng = createRng(11), shake = createShake({ strength: reduced ? 0 : 1 }), stop = createHitStop();
  let bits = [], floats = [], ring = [], offset = { x: 0, y: 0 }, clock = 0, squash = 0;
  const burst = (x, y, color, n, speed, up = 0, size = 4) => {
    for (let i = 0; i < n; i += 1) {
      const a = rng.next() * TAU, v = speed * (0.35 + rng.next() * 0.65);
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, life: 1, fade: 1.4 + rng.next() * 1.6, size: size * (0.5 + rng.next()), color });
    }
  };
  const say = (x, y, text, color, size = 26, spread = 0) => floats.push({ x: x + (rng.next() - 0.5) * spread, y: y - rng.next() * spread * 0.7, text, color, size, life: 1 });
  const pulse = (x, y, color, r = 60) => ring.push({ x, y, color, r, life: 1 });
  const react = {
    jump: (e) => { burst(e.x + 17, e.y, '#8fb1d9', 7, 90, 0, 4); squash = -0.16; },
    land: (e) => { burst(e.x + 17, e.y, '#8fb1d9', 9, 130, 20, 5); squash = Math.min(0.28, e.speed / 3800); if (e.speed > 900) shake.add(0.2); },
    cell: (e) => { burst(e.x, e.y, C.lime, 18, 230, 40); pulse(e.x, e.y, C.lime); say(e.x, e.y - 24, `+${10 * e.times}`, C.lime); },
    generator: (e) => { burst(e.x, e.y, C.cyan, 20, 240, 60); pulse(e.x, e.y, C.cyan, 80); say(e.x, e.y - 40, `+${5 * e.times}  ×${e.times}`, C.cyan, 30); },
    hit: (e) => { burst(e.x, e.y, C.orange, 14, 320, 60); stop.add(60); shake.add(0.28); say(e.x + 14, e.y - 44, `−${e.damage}`, C.cream, 28, 110); },
    kill: (e) => { burst(e.x, e.y, C.orange, 34, 420, 100, 6); burst(e.x, e.y, C.red, 14, 260, 80); stop.add(90); shake.add(0.5); pulse(e.x, e.y, C.orange, 100); say(e.x, e.y - 50, `−${e.damage}`, C.cream, 32); },
    parry: (e) => { burst(e.x, e.y, C.cyan, 26, 380, 40); stop.add(90); shake.add(0.35); pulse(e.x, e.y, C.cyan, 110); say(e.x, e.y - 50, 'PARRY', C.cyan, 34); },
    block: (e) => { burst(e.x, e.y, '#9fb6d2', 8, 180); shake.add(0.12); },
    hurt: (e) => { burst(e.x + 17, e.y + 20, C.red, 18, 280, 60); shake.add(0.5); },
    slam: (e) => { burst(e.x, e.y, '#8fb1d9', 16, 260, 40, 5); shake.add(0.16); },
    death: (e) => { burst(e.x + 17, Math.min(e.y + 20, 640), C.orange, 30, 360, 160, 6); shake.add(0.55); if (e.lost) say(e.x, Math.min(e.y, 560) - 40, `−${e.lost}`, C.red, 34); },
    bank: (e) => { say(e.x, e.y - 130, `✓ ${e.paid}`, C.lime, 40); burst(e.x, e.y - 88, C.lime, 24, 260, 60); },
    checkpoint: (e) => { pulse(e.x, e.y - 50, C.lime, 90); burst(e.x, e.y - 60, C.lime, 14, 160, 60); },
    win: (e) => { for (const c of [C.lime, C.cyan, C.orange]) burst(e.x, e.y, c, 30, 460, 160, 6); pulse(e.x, e.y, C.lime, 180); shake.add(0.3); },
  };
  return {
    shake, stop,
    get bits() { return bits; }, get floats() { return floats; }, get rings() { return ring; },
    get offset() { return offset; }, get clock() { return clock; }, get squash() { return squash; },
    take(events) { for (const e of events) { react[e.type]?.(e); audio?.(e); } },
    step(dt, now) {
      const live = stop.step(dt), s = live / 1000;
      clock += live;
      squash = damp(squash, 0, 14, live);
      for (const b of bits) { b.vy += 900 * s; b.x += b.vx * s; b.y += b.vy * s; b.life -= b.fade * s; }
      for (const f of floats) { f.y -= 58 * s; f.life -= 1.15 * s; }
      for (const r of ring) r.life -= 2.4 * s;
      bits = bits.filter((b) => b.life > 0).slice(-260);
      floats = floats.filter((f) => f.life > 0);
      ring = ring.filter((r) => r.life > 0);
      offset = shake.step(now, dt);
    },
  };
}

export function createCamera({ lookAhead = true } = {}) {
  const ahead = createLookAhead({ distance: 170 });
  let x = null, y = 0;
  return {
    step(g, dt, w, h) {
      const p = g.player, tx = p.x + p.w / 2 + (lookAhead ? ahead.step(p.vx, dt) : 0) - w * 0.42;
      const ty = Math.min(0, (p.y - 330) * 0.35);
      if (x === null || Math.abs(tx - x) > 900) { x = tx; y = ty; }
      x = damp(x, tx, 9, dt); y = damp(y, ty, 5, dt);
      x = Math.min(Math.max(0, x), Math.max(0, g.level.width - w));
      return { x, y: y + Math.max(0, 720 - h) * 0.72 };
    },
    clear() { x = null; ahead.clear(); },
  };
}

// ---------------------------------------------------------------- drawing helpers

const glow = (ctx, color, blur) => { ctx.shadowColor = color; ctx.shadowBlur = blur; };
const calm = (ctx) => { ctx.shadowBlur = 0; };
function box(ctx, x, y, w, h, r, fill, stroke, width = 2) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
}
function limb(ctx, points, color, width) {
  ctx.beginPath(); ctx.moveTo(...points[0]);
  for (const q of points.slice(1)) ctx.lineTo(...q);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
function text(ctx, value, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(value, x, y);
}

function backdrop(ctx, cam, w, h, clock) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#060a16'); sky.addColorStop(0.62, '#0d1a36'); sky.addColorStop(1, '#1b2338');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  const heat = ctx.createRadialGradient(w * 0.7, h * 1.05, 20, w * 0.7, h * 1.05, w * 0.7);
  heat.addColorStop(0, 'rgba(255,120,30,.20)'); heat.addColorStop(1, 'rgba(255,120,30,0)');
  ctx.fillStyle = heat; ctx.fillRect(0, 0, w, h);
  for (const [depth, color, base, step] of [[0.12, C.far, 0.42, 210], [0.28, C.mid, 0.62, 290]]) {
    const shift = cam.x * depth, first = Math.floor(shift / step) - 1;
    for (let i = first; i < first + w / step + 3; i += 1) {
      const r = createRng(i * 97 + Math.round(depth * 1000)), x = i * step - shift, bw = step * (0.45 + r.next() * 0.4);
      const top = h * base - r.next() * h * 0.24 - cam.y * depth;
      ctx.fillStyle = color; ctx.fillRect(x, top, bw, h);
      if (r.next() > 0.4) ctx.fillRect(x + bw * 0.2, top - 70, 22, 80);
      if (r.next() > 0.5) { ctx.fillRect(x + bw * 0.65, top - 34, 34, 40); ctx.fillRect(x + bw, top + 46, step - bw + 4, 12); }
      const warm = r.next() > 0.5;
      ctx.fillStyle = warm ? 'rgba(255,170,80,.5)' : 'rgba(85,230,255,.32)';
      for (let k = 0; k < 7; k += 1) if (r.next() > 0.45) ctx.fillRect(x + 14 + (k % 3) * 26, top + 24 + Math.floor(k / 3) * 34, 12, 7);
      if (warm && depth > 0.2) {
        ctx.globalAlpha = 0.35 + 0.25 * Math.sin(clock / 700 + i * 2); ctx.fillStyle = C.red;
        ctx.beginPath(); ctx.arc(x + bw * 0.2 + 11, top - 74, 3.5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
  }
}

function solid(ctx, s) {
  const thin = s.h < 40;
  box(ctx, s.x, s.y, s.w, thin ? s.h : s.h + 200, thin ? 5 : 3, C.steel, C.edge);
  ctx.save(); ctx.beginPath(); ctx.rect(s.x, s.y, s.w, thin ? s.h : s.h + 200); ctx.clip();
  ctx.fillStyle = '#365679'; ctx.fillRect(s.x, s.y, s.w, 7);
  if (thin) {
    ctx.fillStyle = '#e2a21c';
    for (let x = s.x - 10; x < s.x + s.w; x += 26) { ctx.beginPath(); ctx.moveTo(x, s.y + s.h); ctx.lineTo(x + 9, s.y + 10); ctx.lineTo(x + 20, s.y + 10); ctx.lineTo(x + 11, s.y + s.h); ctx.fill(); }
  } else {
    ctx.strokeStyle = 'rgba(79,119,168,.28)'; ctx.lineWidth = 2;
    for (let x = Math.ceil(s.x / 80) * 80; x < s.x + s.w; x += 80) { ctx.beginPath(); ctx.moveTo(x, s.y + 8); ctx.lineTo(x, s.y + 400); ctx.stroke(); }
    ctx.fillStyle = 'rgba(120,160,210,.35)';
    for (let x = Math.ceil(s.x / 80) * 80; x < s.x + s.w; x += 80) { ctx.fillRect(x - 12, s.y + 18, 4, 4); ctx.fillRect(x + 8, s.y + 18, 4, 4); }
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(s.x, s.y + 62, s.w, 400);
  }
  ctx.restore();
  ctx.fillStyle = C.line; ctx.fillRect(s.x + 2, s.y, s.w - 4, 2);
}

function robot(ctx, g, fx, x, ghost = false) {
  const p = g.player, t = fx.clock, run = p.grounded && Math.abs(p.vx) > 30, phase = x / 21;
  const hurt = g.now < p.hurtUntil && Math.floor(t / 70) % 2 === 0;
  ctx.save();
  if (ghost) ctx.globalAlpha = 0.25; else if (hurt) ctx.globalAlpha = 0.35;
  ctx.translate(x + p.w / 2, p.y + p.h);
  ctx.scale(p.face * (1 + fx.squash * 0.7), 1 - fx.squash);
  if (run) ctx.rotate(0.07);
  const bob = run ? Math.abs(Math.sin(phase)) * 3 : Math.sin(t / 420) * 1.2;
  // Legs. In the air they tuck on the way up and reach on the way down.
  for (const side of [Math.PI, 0]) {
    let foot = side ? -9 : 9, lift = 0;
    if (run) { foot = Math.sin(phase + side) * 17; lift = Math.max(0, Math.cos(phase + side)) * 12; }
    else if (!p.grounded) { foot = side ? -15 : 14; lift = p.vy < 0 ? (side ? 5 : 17) : (side ? 11 : 3); }
    const color = side ? '#8f3f0b' : C.deep;
    limb(ctx, [[side ? -5 : 5, -21 - bob], [(side ? -5 : 5) + foot * 0.35 + 7, -12 - lift * 0.6], [foot, -4 - lift]], color, 7);
    box(ctx, foot - 7, -6 - lift, 16, 7, 3, side ? '#a94f12' : C.orange);
  }
  // Body, visor, antenna.
  ctx.translate(0, -bob);
  limb(ctx, [[-10, -49], [-15, -62]], '#7d8ca3', 2.5);
  glow(ctx, C.lime, 10); ctx.fillStyle = C.lime; ctx.beginPath(); ctx.arc(-15, -63, 3, 0, TAU); ctx.fill(); calm(ctx);
  const shell = ctx.createLinearGradient(0, -52, 0, -18); shell.addColorStop(0, '#ffb04d'); shell.addColorStop(0.55, C.orange); shell.addColorStop(1, '#d9640f');
  box(ctx, -19, -51, 39, 32, 8, shell, '#6d2c05', 2);
  box(ctx, -15, -26, 22, 4, 2, 'rgba(90,35,5,.5)');
  box(ctx, -2, -44, 23, 14, 5, '#06202c');
  glow(ctx, C.cyan, 14); box(ctx, 2, -40, 17, 6, 3, C.cyan); calm(ctx);
  // Arm, blade, shield.
  const phaseName = g.swing;
  if (phaseName !== 'idle') {
    const k = g.swingProgress, a = phaseName === 'startup' ? -2.3 : -2.3 + Math.min(1, (k - 0.16) / 0.3) * 3.1;
    if (k > 0.16 && k < 0.72) {
      ctx.globalAlpha *= 1 - Math.max(0, (k - 0.45) / 0.27); glow(ctx, C.cyan, 18); ctx.strokeStyle = C.cyan;
      for (const [r, w] of [[52, 9], [43, 4]]) { ctx.lineWidth = w; ctx.beginPath(); ctx.arc(4, -30, r, Math.max(-2.3, a - 1.9), a); ctx.stroke(); }
      calm(ctx); ctx.globalAlpha = ghost ? 0.25 : 1;
    }
    const tip = [4 + Math.cos(a) * 50, -30 + Math.sin(a) * 50], hand = [4 + Math.cos(a) * 18, -30 + Math.sin(a) * 18];
    limb(ctx, [[0, -30], hand], C.deep, 7); limb(ctx, [hand, tip], C.cream, 4);
  } else if (p.guarding) {
    limb(ctx, [[0, -30], [17, -29]], C.deep, 7); glow(ctx, C.cyan, 16);
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(-6, -28, 38, -0.85, 0.85); ctx.stroke(); calm(ctx);
  } else {
    const swingArm = run ? Math.sin(phase) * 9 : 2;
    limb(ctx, [[-3, -29], [-5 - swingArm * 0.4, -21], [2 - swingArm, -15]], C.deep, 7);
  }
  ctx.restore();
}

function drone(ctx, d, g, fx) {
  if (d.dead) return;
  const phase = d.attack.phase(g.now), stunned = g.now < d.stunnedUntil, hot = phase === 'startup', t = fx.clock;
  const flash = d.hitAt && g.now - d.hitAt < 90, k = hot ? d.attack.progress(g.now) * 2.5 : 0;
  ctx.save(); ctx.translate(d.x, d.y + (stunned ? 0 : Math.sin(t / 260 + d.x) * 2)); ctx.scale(d.dir, 1);
  const lean = hot ? -10 * k : phase === 'active' ? 14 : 0;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 22, 4, 0, 0, TAU); ctx.fill();
  box(ctx, -18, -14, 36, 12, 6, '#1d2a3d', '#54708f');
  for (const x of [-10, 0, 10]) { ctx.fillStyle = '#54708f'; ctx.beginPath(); ctx.arc(x, -8, 3, 0, TAU); ctx.fill(); }
  ctx.translate(lean * 0.6, 0);
  box(ctx, -20, -46, 38, 32, 7, flash ? '#ffffff' : '#51647d', '#9ab4d1');
  const eye = stunned ? '#8ca3bd' : hot || phase === 'active' ? C.red : '#ffc247';
  glow(ctx, eye, 16); ctx.fillStyle = eye; ctx.beginPath(); ctx.arc(7, -31, hot ? 6 + k * 3 : 6, 0, TAU); ctx.fill(); calm(ctx);
  const reach = phase === 'active' ? 64 : hot ? 4 - 14 * k : 14, y = phase === 'active' ? -28 : hot ? -30 - 26 * k : -20;
  limb(ctx, [[8, -22], [16 + reach * 0.4, y + 4], [18 + reach, y]], '#7f98b5', 8);
  glow(ctx, hot || phase === 'active' ? C.red : '#000', hot || phase === 'active' ? 14 : 0);
  box(ctx, 14 + reach, y - 11, 14, 22, 4, hot || phase === 'active' ? C.red : '#9ab4d1'); calm(ctx);
  ctx.restore();
  if (hot) { glow(ctx, C.red, 14); text(ctx, '!', d.x, d.y - 78, 36, C.red, 'center', 900); calm(ctx); }
  if (stunned) for (let i = 0; i < 3; i += 1) { const a = t / 190 + (i * TAU) / 3; ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.arc(d.x + Math.cos(a) * 24, d.y - 60 + Math.sin(a) * 6, 3.5, 0, TAU); ctx.fill(); }
  const max = g.level.drones.find((o) => o.id === d.id).hp ?? 3, w = Math.max(42, max * 7);
  for (let i = 0; i < max; i += 1) box(ctx, d.x - w / 2 + (i * w) / max, d.y - 62, w / max - 2, 5, 1, i < d.hp ? C.orange : 'rgba(255,255,255,.14)');
}

function press(ctx, q) {
  const warn = q.state === 'warn', x = q.x;
  ctx.fillStyle = '#24384f'; ctx.fillRect(x + q.w / 2 - 13, -200, 26, q.y + 204);
  ctx.fillStyle = '#3b5674'; ctx.fillRect(x + q.w / 2 - 5, -200, 6, q.y + 204);
  if (warn || q.state === 'slam') {
    const beam = ctx.createLinearGradient(0, q.y + q.h, 0, 340); beam.addColorStop(0, 'rgba(255,69,87,.38)'); beam.addColorStop(1, 'rgba(255,69,87,.08)');
    ctx.fillStyle = beam; ctx.fillRect(x, q.y + q.h, q.w, Math.max(0, 340 - q.y - q.h));
  }
  box(ctx, x, q.y, q.w, q.h, 5, '#3d5470', '#7f9dbd');
  ctx.save(); ctx.beginPath(); ctx.rect(x + 2, q.y + q.h - 18, q.w - 4, 16); ctx.clip();
  for (let i = -20; i < q.w; i += 24) { ctx.fillStyle = '#ffc02e'; ctx.beginPath(); ctx.moveTo(x + i, q.y + q.h); ctx.lineTo(x + i + 12, q.y + q.h - 20); ctx.lineTo(x + i + 24, q.y + q.h - 20); ctx.lineTo(x + i + 12, q.y + q.h); ctx.fill(); }
  ctx.restore();
  const lamp = warn || q.state === 'slam' ? C.red : q.state === 'rise' ? C.lime : '#ffc247';
  glow(ctx, lamp, 14); box(ctx, x + q.w / 2 - 16, q.y + 13, 32, 9, 4, lamp); calm(ctx);
}

function pickups(ctx, g, fx) {
  const t = fx.clock;
  for (const c of g.level.cells ?? []) {
    if (g.taken.has(c.id)) continue;
    const y = c.y + Math.sin(t / 330 + c.x) * 5;
    ctx.save(); ctx.translate(c.x, y); glow(ctx, C.lime, 22);
    box(ctx, -10, -15, 20, 30, 5, '#1d3a12', C.lime, 3); calm(ctx);
    box(ctx, -4, -19, 8, 5, 1, C.lime);
    const n = Math.floor(t / 220) % 4; for (let i = 0; i < 3; i += 1) box(ctx, -5, 7 - i * 8, 10, 5, 1, i < n ? C.lime : 'rgba(200,255,46,.25)');
    ctx.restore();
  }
  for (const c of g.level.generators ?? []) {
    const lit = g.taken.has(c.id);
    box(ctx, c.x - 24, c.y - 12, 48, 12, 3, '#2b415c', '#54779f');
    box(ctx, c.x - 15, c.y - 48, 30, 38, 6, lit ? '#0c4353' : '#1b2a3f', lit ? C.cyan : '#4c6684');
    if (lit) glow(ctx, C.cyan, 24);
    limb(ctx, [[c.x + 4, c.y - 42], [c.x - 5, c.y - 28], [c.x + 5, c.y - 28], [c.x - 4, c.y - 15]], lit ? C.cyan : '#54708f', 4); calm(ctx);
  }
}

function stations(ctx, g, fx) {
  for (const c of g.level.checkpoints) {
    if (c.id === 'start') continue;
    const on = g.checkpoint === c.id, color = c.bank ? C.lime : C.cyan;
    box(ctx, c.x - 5, c.y - 74, 10, 74, 2, '#2d4564', '#54779f');
    box(ctx, c.x - 25, c.y - 106, 50, 36, 6, '#0b1a2b', on ? color : '#54779f', 3);
    if (on) glow(ctx, color, 16);
    if (c.bank) limb(ctx, [[c.x - 10, c.y - 88], [c.x - 2, c.y - 80], [c.x + 12, c.y - 96]], on ? color : '#54779f', 4);
    else limb(ctx, [[c.x - 7, c.y - 97], [c.x - 7, c.y - 79], [c.x + 9, c.y - 88], [c.x - 7, c.y - 97]], on ? color : '#54779f', 3);
    calm(ctx);
  }
  const q = g.level.gate;
  if (!q) return;
  const open = g.cells >= q.need, color = open ? C.lime : '#ff9b3d', a = 0.5 + 0.2 * Math.sin(fx.clock / 260);
  box(ctx, q.x - 74, q.y - 176, 148, 176, 12, '#263b55', '#5f82aa', 3);
  box(ctx, q.x - 50, q.y - 150, 100, 150, 6, '#08131f');
  const light = ctx.createLinearGradient(0, q.y - 150, 0, q.y); light.addColorStop(0, 'transparent'); light.addColorStop(1, color);
  ctx.globalAlpha = a; ctx.fillStyle = light; ctx.fillRect(q.x - 50, q.y - 150, 100, 150); ctx.globalAlpha = 1;
  glow(ctx, color, 18); box(ctx, q.x - 62, q.y - 130, 7, 90, 3, color); box(ctx, q.x + 55, q.y - 130, 7, 90, 3, color);
  for (let i = 0; i < 3; i += 1) {
    ctx.globalAlpha = open ? 0.35 + 0.65 * ((fx.clock / 300 + 3 - i) % 3 < 1) : 0.3;
    limb(ctx, [[q.x - 28 + i * 20, q.y - 96], [q.x - 14 + i * 20, q.y - 78], [q.x - 28 + i * 20, q.y - 60]], color, 5);
  }
  ctx.globalAlpha = 1; calm(ctx);
}

/** Draws the world at a camera position. No reads of the clock, so recordings are repeatable. */
export function drawWorld(ctx, g, fx, cam, { w, h, alpha = 1, ghost = null }) {
  backdrop(ctx, cam, w, h, fx.clock);
  ctx.save(); ctx.translate(-cam.x + fx.offset.x, -cam.y + fx.offset.y);
  const seen = (s) => s.x < cam.x + w + 80 && s.x + s.w > cam.x - 80;
  stations(ctx, g, fx);
  for (const s of g.level.solids) if (seen(s)) solid(ctx, s);
  for (const q of g.presses) press(ctx, q);
  pickups(ctx, g, fx);
  if (ghost) { ctx.save(); ctx.globalAlpha = 0.45; box(ctx, ghost.x - 2, ghost.y, 38, 36, 9, null, C.cyan, 2); box(ctx, ghost.x + 15, ghost.y + 9, 17, 6, 3, C.cyan); ctx.restore(); }
  for (const d of g.drones) drone(ctx, d, g, fx);
  if (g.status !== 'dead') robot(ctx, g, fx, g.player.x - (g.player.vx * (1 - alpha)) / 120);
  for (const r of fx.rings) { ctx.globalAlpha = r.life; ctx.strokeStyle = r.color; ctx.lineWidth = 5 * r.life; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * (1.05 - r.life * 0.8), 0, TAU); ctx.stroke(); }
  for (const b of fx.bits) { ctx.globalAlpha = Math.min(1, b.life * 1.6); ctx.fillStyle = b.color; ctx.fillRect(b.x - b.size / 2, b.y - b.size / 2, b.size, b.size); }
  for (const f of fx.floats) { ctx.globalAlpha = Math.min(1, f.life * 2); ctx.lineWidth = 6; ctx.strokeStyle = C.dark; ctx.font = `900 ${f.size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.strokeText(f.text, f.x, f.y); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** Icons and digits only, so the interface needs no translation. */
export function drawHud(ctx, g, { w }) {
  const panel = (x, y, pw) => box(ctx, x, y, pw, 52, 12, 'rgba(6,14,28,.78)', 'rgba(95,130,170,.5)');
  panel(24, 22, 158);
  for (let i = 0; i < 3; i += 1) box(ctx, 42 + i * 42, 37, 34, 22, 6, i < g.player.hp ? C.orange : 'rgba(255,255,255,.10)', i < g.player.hp ? '#ffc27a' : 'rgba(255,255,255,.2)');
  panel(198, 22, 118); box(ctx, 216, 34, 17, 27, 4, '#1d3a12', C.lime, 3); text(ctx, `${g.cells}/${g.level.cells.length}`, 300, 49, 30, C.cream, 'right');
  panel(w - 270, 22, 246);
  text(ctx, String(g.score), w - 44, 49, 34, C.lime, 'right', 800);
  if (g.pending) text(ctx, `+${g.pending}`, w - 250, 49, 28, '#ffb45e', 'left');
  if (g.comboLeft > 0) {
    text(ctx, `×${g.multiplier}`, w / 2, 48, 46, C.cyan, 'center', 900);
    box(ctx, w / 2 - 70, 76, 140, 6, 3, 'rgba(255,255,255,.14)'); box(ctx, w / 2 - 70, 76, 140 * g.comboLeft, 6, 3, C.cyan);
  }
}

/** One half of a comparison. */
export function drawPanel(ctx, g, fx, { x, y, w, h, on, input, verdict, id }) {
  const zoom = w / 620;
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.clip(); ctx.translate(x, y); ctx.scale(zoom, zoom);
  const vw = w / zoom, vh = h / zoom, focus = id === 'dedupe' ? 90 : id === 'variable' ? 40 : 60;
  drawWorld(ctx, g, fx, { x: focus, y: 372 - vh }, { w: vw, h: vh });
  ctx.restore();
  const color = on ? C.lime : C.red;
  box(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 13, null, verdict == null ? 'rgba(95,130,170,.55)' : color, 3);
  box(ctx, x + 16, y + 16, 82, 36, 9, color); text(ctx, on ? 'ON' : 'OFF', x + 57, y + 35, 25, C.dark, 'center', 900);
  const key = input.jump || input.attack, name = id === 'dedupe' ? 'J' : 'SPACE', kw = name.length > 1 ? 92 : 46;
  box(ctx, x + 108, y + 16, kw, 36, 9, key ? C.cream : 'rgba(6,14,28,.8)', key ? C.cream : 'rgba(140,170,205,.6)');
  text(ctx, name, x + 108 + kw / 2, y + 35, 21, key ? C.dark : '#9db6d2', 'center', 800);
  if (verdict != null) {
    const cx = x + w - 38, cy = y + 36;
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(cx, cy, 21, 0, TAU); ctx.fill();
    if (on) limb(ctx, [[cx - 9, cy + 1], [cx - 2, cy + 8], [cx + 10, cy - 7]], C.dark, 5);
    else { limb(ctx, [[cx - 8, cy - 8], [cx + 8, cy + 8]], C.dark, 5); limb(ctx, [[cx + 8, cy - 8], [cx - 8, cy + 8]], C.dark, 5); }
  }
}

/**
 * Factory. The whole game without a single line of drawing.
 * It runs in Node, so an agent can test the rules without a browser.
 */
import {
  createAttack, createBank, createBuffer, createCombo, createJump, createTokens, resolveContact,
} from '../skills/game-mechanics/scripts/kit.mjs';

export const HZ = 120;

export const TUNING = {
  run: 330, accelGround: 3200, accelAir: 2100,
  gravity: 2400, fallFactor: 1.5, jumpSpeed: 860, maxFall: 1100,
  coyoteMs: 100, bufferMs: 110,
  comboMs: 2000, comboMax: 5,
  parryMs: 110, hurtMs: 900, respawnMs: 420,
  press: { waitMs: 1300, warnMs: 550, slamMs: 110, holdMs: 220, riseMs: 320 },
  drone: { range: 150, reach: 84, startupMs: 620, activeMs: 110, recoveryMs: 850, stunMs: 1500 },
};

/** Every switch the lab can flip. All on is the finished game. */
export const DEFAULTS = {
  coyote: true, buffer: true, variable: true, fastFall: true, warn: true, tokens: true, dedupe: true,
};

const floor = (x, y, w, h = 200) => ({ x, y, w, h });
const cell = (id, x, y) => ({ id, x, y });

export const FACTORY = {
  id: 'factory-1', width: 4040, spawn: { x: 90, y: 500 },
  solids: [
    floor(-60, 560, 480), floor(420, 620, 130, 140), floor(550, 560, 370),
    floor(1080, 560, 580), floor(1800, 560, 900),
    floor(1320, 440, 130, 22), floor(1530, 340, 560, 22),
    floor(2810, 520, 110, 22), floor(3020, 470, 110, 22), floor(3230, 520, 110, 22),
    floor(3450, 560, 650), floor(-100, -400, 40, 1200), floor(4040, -400, 40, 1200),
  ],
  cells: [cell('low', 1725, 455), cell('high-1', 1640, 300), cell('high-2', 1960, 300), cell('high-3', 2040, 300)],
  generators: [cell('gen-1', 2865, 520), cell('gen-2', 3075, 470), cell('gen-3', 3285, 520)],
  presses: [{ id: 'press-1', x: 1760, y: 120, w: 92, h: 60, drop: 160, phase: 0 }],
  drones: [{ id: 'drone-1', x: 2440, y: 560, from: 2380, to: 2520 }, { id: 'drone-2', x: 2590, y: 560, from: 2550, to: 2660 }],
  checkpoints: [{ id: 'start', x: 90, y: 560 }, { id: 'fork', x: 1130, y: 560 }, { id: 'terminal', x: 2230, y: 560, bank: true }],
  gate: { x: 3760, y: 560, need: 1 }, pit: 860,
};

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const approach = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));

export function createGame({ level = FACTORY, options = {}, start = null } = {}) {
  const on = { ...DEFAULTS, ...options };
  const T = TUNING;
  const jump = createJump({
    coyoteMs: on.coyote ? T.coyoteMs : 0, bufferMs: on.buffer ? T.bufferMs : 0, variable: on.variable,
  });
  const swing = createAttack({ startupMs: 50, activeMs: 90, recoveryMs: 170, cancelMs: 60 });
  const queued = createBuffer({ windowMs: 140 });
  const combo = createCombo({ windowMs: T.comboMs, max: T.comboMax });
  const tokens = createTokens({ max: on.tokens ? 1 : 99, leaseMs: 2500 });
  let bank = createBank();
  let before = {};
  let guardAt = -Infinity;

  const g = {
    level, options: on, status: 'play', now: 0, elapsed: 0, deaths: 0, events: [],
    player: { x: 0, y: 0, w: 34, h: 52, vx: 0, vy: 0, face: 1, grounded: false, hp: 3, hurtUntil: 0, guarding: false },
    taken: new Set(), secured: new Set(), presses: [], drones: [], checkpoint: level.checkpoints[0].id, diedAt: 0,
    get cells() { return (level.cells ?? []).filter((c) => g.taken.has(c.id)).length; },
    get score() { return bank.secured; },
    get pending() { return bank.pending; },
    get swing() { return swing.phase(g.now); },
    get swingProgress() { return swing.progress(g.now); },
    get multiplier() { return combo.multiplier(g.now); },
    get comboLeft() { return combo.remaining(g.now); },
  };
  const emit = (type, data = {}) => g.events.push({ type, now: g.now, ...data });

  function resetActors() {
    g.drones = (level.drones ?? []).filter((d) => !g.secured.has(d.id)).map((d) => ({
      ...d, w: 46, h: 48, hp: d.hp ?? 3, dir: 1, stunnedUntil: 0, dead: false,
      attack: createAttack({ startupMs: T.drone.startupMs, activeMs: T.drone.activeMs, recoveryMs: T.drone.recoveryMs }),
    }));
    tokens.clear();
  }

  function place(point) {
    Object.assign(g.player, { x: point.x, y: point.y - g.player.h, vx: 0, vy: 0, face: 1, grounded: false, hp: 3, hurtUntil: 0, guarding: false });
    jump.clear(); swing.cancel(); queued.clear(); combo.clear(); guardAt = -Infinity;
  }

  function die(cause) {
    if (g.status !== 'play') return;
    g.status = 'dead'; g.diedAt = g.now; g.deaths += 1;
    emit('death', { cause, x: g.player.x, y: g.player.y, lost: bank.lose() });
  }

  function respawn() {
    // Only secured pickups survive. Everything else goes back into the world.
    g.taken = new Set(g.secured);
    resetActors();
    place(level.checkpoints.find((c) => c.id === g.checkpoint));
    g.status = 'play';
    emit('respawn');
  }

  function secure(txId, at) {
    const paid = bank.bank(txId);
    g.secured = new Set(g.taken);
    if (paid) emit('bank', { paid, x: at.x, y: at.y });
  }

  function moveAxis(axis, by) {
    const p = g.player, size = axis === 'x' ? 'w' : 'h';
    p[axis] += by;
    for (const s of level.solids) {
      if (!overlap(p, s)) continue;
      if (by > 0) { p[axis] = s[axis] - p[size]; if (axis === 'y') p.grounded = true; }
      else p[axis] = s[axis] + s[size];
      p[axis === 'x' ? 'vx' : 'vy'] = 0;
    }
  }

  function hurt(from, amount = 1) {
    const p = g.player;
    p.hp -= amount; p.hurtUntil = g.now + T.hurtMs;
    p.vx = 260 * Math.sign(p.x - from || 1); p.vy = -260;
    emit('hurt', { x: p.x, y: p.y });
    if (p.hp <= 0) die('drone');
  }

  function stepPlayer(input, dt) {
    const p = g.player, sec = dt / 1000;
    const pressed = (k) => !!input[k] && !before[k];
    const wasGrounded = p.grounded, fallSpeed = p.vy;

    p.guarding = !!input.guard && p.grounded && swing.phase(g.now) === 'idle';
    if (p.guarding && guardAt === -Infinity) guardAt = g.now;
    if (!p.guarding) guardAt = -Infinity;

    const want = p.guarding ? 0 : (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (want) p.face = want;
    p.vx = approach(p.vx, want * T.run, (p.grounded ? T.accelGround : T.accelAir) * sec);

    const r = jump.step({ now: g.now, grounded: p.grounded, pressed: pressed('jump'), held: !!input.jump });
    if (r.jump) { p.vy = -T.jumpSpeed; emit('jump', { x: p.x, y: p.y + p.h, late: !wasGrounded }); }
    if (r.cut && p.vy < 0) p.vy *= jump.cutFactor;
    p.vy = Math.min(T.maxFall, p.vy + T.gravity * (p.vy > 0 && on.fastFall ? T.fallFactor : 1) * sec);

    moveAxis('x', p.vx * sec);
    p.grounded = false;
    moveAxis('y', p.vy * sec);
    if (p.grounded && !wasGrounded && fallSpeed > 200) emit('land', { x: p.x, y: p.y + p.h, speed: fallSpeed });

    if (pressed('attack')) queued.press('attack', g.now);
    if (swing.phase(g.now) === 'idle' && queued.take('attack', g.now)) { swing.start(g.now); emit('swing'); }
  }

  function stepPresses() {
    const c = T.press, cycle = c.waitMs + c.warnMs + c.slamMs + c.holdMs + c.riseMs;
    g.presses = (level.presses ?? []).map((q) => {
      let t = (g.now + q.phase) % cycle, state = 'wait', k = 0;
      if (t >= c.waitMs) { t -= c.waitMs; state = 'warn'; }
      if (state === 'warn' && t >= c.warnMs) { t -= c.warnMs; state = 'slam'; k = Math.min(1, t / c.slamMs); }
      if (state === 'slam' && t >= c.slamMs) { t -= c.slamMs; state = 'hold'; k = 1; }
      if (state === 'hold' && t >= c.holdMs) { t -= c.holdMs; state = 'rise'; k = 1 - t / c.riseMs; }
      const old = g.presses.find((o) => o.id === q.id);
      if (state === 'hold' && old && old.state !== 'hold') emit('slam', { x: q.x + q.w / 2, y: q.y + q.h + q.drop });
      return { ...q, y: q.y + q.drop * k, state: on.warn || state !== 'warn' ? state : 'wait' };
    });
    for (const q of g.presses) if (['slam', 'hold'].includes(q.state) && overlap(g.player, q)) die('press');
  }

  function stepDrones(dt) {
    const p = g.player, c = T.drone, mid = p.x + p.w / 2;
    for (const d of g.drones) {
      if (d.dead) continue;
      const box = { x: d.x - d.w / 2, y: d.y - d.h, w: d.w, h: d.h };
      const blade = { x: p.face > 0 ? p.x + p.w - 6 : p.x - 58, y: p.y - 4, w: 64, h: p.h };
      const active = swing.phase(g.now) === 'active' && overlap(blade, box);
      if (active && (on.dedupe ? swing.hit(d.id, g.now) : true)) {
        const damage = g.now < d.stunnedUntil ? 2 : 1;
        d.hp -= damage; d.dead = d.hp <= 0; d.hitAt = g.now;
        emit(d.dead ? 'kill' : 'hit', { id: d.id, x: d.x, y: d.y - 26, damage });
        if (d.dead) { tokens.release(d.id); g.taken.add(d.id); bank.add(20 * combo.hit(d.id, g.now)); continue; }
      }
      if (d.dummy || g.now < d.stunnedUntil) continue;

      const phase = d.attack.phase(g.now), gap = mid - d.x;
      const near = Math.abs(gap) < c.range && Math.abs(p.y + p.h - d.y) < 60;
      if (phase === 'idle') {
        if (d.was === 'recovery') tokens.release(d.id);
        if (near) {
          d.dir = Math.sign(gap) || 1;
          if (g.now >= p.hurtUntil && tokens.acquire(d.id, g.now)) { d.attack.start(g.now); emit('warn', { id: d.id, x: d.x, y: d.y - 60 }); }
        } else {
          d.x += d.dir * 60 * dt / 1000;
          if (d.x > d.to) d.dir = -1;
          if (d.x < d.from) d.dir = 1;
        }
      }
      const arm = { x: d.dir > 0 ? d.x : d.x - c.reach, y: d.y - 46, w: c.reach, h: 40 };
      if (phase === 'active' && overlap(arm, p) && d.attack.hit('player', g.now)) {
        const result = resolveContact({ now: g.now, guardAt, guarding: p.guarding, invulnerable: g.now < p.hurtUntil, parryMs: T.parryMs });
        emit(result, { x: mid, y: p.y + 20 });
        if (result === 'parry') { d.attack.cancel(); d.stunnedUntil = g.now + c.stunMs; tokens.release(d.id); }
        if (result === 'block') p.vx = 220 * d.dir;
        if (result === 'hit') hurt(d.x);
      }
      d.was = phase;
    }
  }

  function stepWorld() {
    const p = g.player, mid = p.x + p.w / 2;
    for (const c of level.cells ?? []) {
      if (g.taken.has(c.id) || Math.abs(c.x - mid) > 34 || Math.abs(c.y - (p.y + 26)) > 44) continue;
      g.taken.add(c.id);
      const times = combo.hit(c.id, g.now);
      bank.add(10 * times);
      emit('cell', { x: c.x, y: c.y, times });
    }
    for (const c of level.generators ?? []) {
      if (g.taken.has(c.id) || !p.grounded || Math.abs(c.x - mid) > 50 || Math.abs(c.y - (p.y + p.h)) > 4) continue;
      g.taken.add(c.id);
      const times = combo.hit(c.id, g.now);
      bank.add(5 * times);
      emit('generator', { x: c.x, y: c.y - 30, times });
    }
    for (const c of level.checkpoints) {
      if (Math.abs(c.x - mid) > 40 || Math.abs(c.y - (p.y + p.h)) > 80) continue;
      if (c.bank && bank.pending) secure(`${c.id}:${g.now}`, c);
      if (g.checkpoint !== c.id && c.x > level.checkpoints.find((o) => o.id === g.checkpoint).x) { g.checkpoint = c.id; emit('checkpoint', { x: c.x, y: c.y }); }
    }
    if (level.gate && Math.abs(level.gate.x - mid) < 34 && p.grounded && g.cells >= level.gate.need) {
      secure('gate', level.gate);
      g.status = 'won';
      emit('win', { x: level.gate.x, y: level.gate.y - 60 });
    }
    if (p.y > level.pit) die('pit');
  }

  /** One tick. input: { left, right, jump, attack, guard } as held buttons. */
  g.step = (input, { dt = 1000 / HZ } = {}) => {
    g.now += dt;
    if (g.status === 'dead' && g.now - g.diedAt >= T.respawnMs) respawn();
    if (g.status === 'play') {
      g.elapsed += dt;
      stepPlayer(input, dt);
      stepPresses();
      if (g.status === 'play') stepDrones(dt);
      if (g.status === 'play') stepWorld();
    }
    before = { ...input };
  };
  /** Plain data for tests and logs. Two equal snapshots mean two equal games. */
  g.snapshot = () => ({
    status: g.status, x: g.player.x, y: g.player.y, hp: g.player.hp, cells: g.cells, score: g.score,
    pending: g.pending, deaths: g.deaths, checkpoint: g.checkpoint, elapsed: g.elapsed,
    drones: g.drones.map((d) => [d.x, d.hp]),
  });
  g.drain = () => g.events.splice(0);

  resetActors();
  place(start ?? { x: level.spawn.x, y: level.spawn.y + g.player.h });
  return g;
}

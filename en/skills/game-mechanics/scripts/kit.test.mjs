// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import * as kit from './kit.mjs';

const { equal, deepEqual, ok } = assert;

test('loop runs the same number of ticks at any display rate', () => {
  for (const fps of [30, 60, 120, 144]) {
    let ticks = 0;
    const loop = kit.createLoop({ update: () => { ticks += 1; } });
    for (let i = 0; i < fps * 10; i += 1) loop.frame(1000 / fps);
    ok(Math.abs(ticks - 1200) <= 1, `${fps} FPS ran ${ticks}`);
  }
});

test('loop drops a long stall and stops time on pause', () => {
  const loop = kit.createLoop({ update() {} });
  equal(loop.frame(60_000), 12);
  loop.pause();
  const before = loop.now;
  loop.frame(500);
  equal(loop.now, before);
});

test('rng is repeatable and restores from a saved state', () => {
  const a = kit.createRng(7), b = kit.createRng(7);
  deepEqual([a.next(), a.next()], [b.next(), b.next()]);
  const saved = a.state, expected = a.next();
  a.state = saved;
  equal(a.next(), expected);
});

const jumpAfterEdge = (ms) => {
  const j = kit.createJump();
  j.step({ now: 1000, grounded: true, pressed: false, held: false });
  return j.step({ now: 1000 + ms, grounded: false, pressed: true, held: true }).jump;
};
const jumpBeforeLanding = (ms) => {
  const j = kit.createJump();
  j.step({ now: 1000, grounded: false, pressed: true, held: true });
  return j.step({ now: 1000 + ms, grounded: true, pressed: false, held: true }).jump;
};

test('coyote time accepts 90 ms and rejects 100 and 110', () => {
  deepEqual([0, 90, 100, 110].map(jumpAfterEdge), [true, true, false, false]);
});

test('jump buffer accepts 60 ms and rejects 100 and 140', () => {
  deepEqual([60, 100, 140].map(jumpBeforeLanding), [true, false, false]);
});

test('zero windows still allow a normal jump', () => {
  const j = kit.createJump({ coyoteMs: 0, bufferMs: 0 });
  equal(j.step({ now: 5, grounded: true, pressed: true, held: true }).jump, true);
});

test('one press gives one jump and coyote does not grant a double jump', () => {
  const j = kit.createJump();
  equal(j.step({ now: 0, grounded: true, pressed: true, held: true }).jump, true);
  equal(j.step({ now: 8, grounded: false, pressed: false, held: true }).jump, false);
  equal(j.step({ now: 40, grounded: false, pressed: true, held: true }).jump, false);
});

test('release cuts the rise once, and a buffered tap becomes a short hop', () => {
  const j = kit.createJump();
  j.step({ now: 0, grounded: true, pressed: true, held: true });
  equal(j.step({ now: 50, grounded: false, pressed: false, held: false }).cut, true);
  equal(j.step({ now: 58, grounded: false, pressed: false, held: false }).cut, false);
  const tap = kit.createJump();
  tap.step({ now: 0, grounded: false, pressed: true, held: false });
  deepEqual(tap.step({ now: 50, grounded: true, pressed: false, held: false }), { jump: true, cut: true });
});

test('clear removes a stale press', () => {
  const j = kit.createJump();
  j.step({ now: 0, grounded: false, pressed: true, held: true });
  j.clear();
  equal(j.step({ now: 10, grounded: true, pressed: false, held: false }).jump, false);
});

test('action buffer fires once and expires', () => {
  const b = kit.createBuffer({ windowMs: 100 });
  b.press('attack', 0);
  equal(b.take('dodge', 10), false);
  equal(b.take('attack', 10), true);
  equal(b.take('attack', 11), false);
  b.press('attack', 20);
  equal(b.take('attack', 120), false);
});

test('sweep catches a thin wall that a fast object would skip', () => {
  const bullet = { x: 0, y: 0, w: 4, h: 4 };
  equal(kit.sweep(bullet, 100, 0, { x: 50, y: 0, w: 2, h: 4 }), 0.46);
  equal(kit.sweep(bullet, 100, 0, { x: 50, y: 10, w: 2, h: 4 }), null);
  equal(kit.sweep(bullet, 40, 0, { x: 50, y: 0, w: 2, h: 4 }), null);
  equal(kit.sweep(bullet, -100, 0, { x: 50, y: 0, w: 2, h: 4 }), null);
});

test('attack hits each target once at 30 and 120 ticks', () => {
  for (const hz of [30, 120]) {
    const attack = kit.createAttack({ startupMs: 60, activeMs: 90 });
    attack.start(0);
    let hits = 0;
    for (let i = 0; i <= hz; i += 1) for (const id of ['a', 'b']) hits += attack.hit(id, (i * 1000) / hz);
    equal(hits, 2, `${hz} Hz`);
  }
});

test('attack boundaries are half open and cancel ends the hit', () => {
  const a = kit.createAttack({ startupMs: 60, activeMs: 90, recoveryMs: 180, cancelMs: 90 });
  a.start(0);
  deepEqual([59, 60, 149, 150, 330].map(a.phase), ['startup', 'active', 'active', 'recovery', 'idle']);
  equal(a.start(100), false);
  equal(a.canCancel(239), false);
  equal(a.canCancel(240), true);
  equal(a.hit('x', 70, 0) && a.hit('x', 71, 1), true);
  a.cancel();
  equal(a.hit('y', 80), false);
});

test('contact has one result with a clear priority', () => {
  const at = (guardAt, extra) => kit.resolveContact({ now: 1000, guardAt, guarding: true, ...extra });
  equal(at(891), 'parry');
  equal(at(890), 'block');
  equal(at(891, { invulnerable: true }), 'miss');
  equal(kit.resolveContact({ now: 1000 }), 'hit');
});

test('tokens cap attackers and recover from a missing release', () => {
  const t = kit.createTokens({ max: 2, leaseMs: 1000 });
  deepEqual(['a', 'b', 'c'].map((id) => t.acquire(id, 0)), [true, true, false]);
  t.release('a');
  equal(t.acquire('c', 1), true);
  equal(t.count(1000), 1);
  equal(t.count(1001), 0);
});

test('combo grows at 1999 ms and resets at 2000', () => {
  for (const [gap, expected] of [[1999, 2], [2000, 1]]) {
    const c = kit.createCombo();
    c.hit('a', 0);
    equal(c.hit('b', gap), expected);
    equal(c.hit('b', gap), 0);
  }
});

test('bank keeps 40 on loss, 60 after banking and never 80', () => {
  const lost = kit.createBank({ secured: 40, pending: 20 });
  lost.lose();
  equal(lost.secured, 40);
  const safe = kit.createBank({ secured: 40, pending: 20 });
  safe.bank('t1'); safe.bank('t1');
  equal(safe.secured, 60);
  const reloaded = kit.createBank(safe.snapshot());
  reloaded.add(20);
  equal(reloaded.bank('t1'), 0);
  equal(reloaded.secured, 60);
});

test('timing limits are inclusive on both sides', () => {
  const g = (d) => kit.timingGrade(1000 + d, 1000).grade;
  deepEqual([-51, -50, 0, 50, 51, 121].map(g), ['good', 'perfect', 'perfect', 'perfect', 'good', 'miss']);
  equal(kit.timingGrade(1080, 1000, { assist: 2 }).grade, 'perfect');
});

test('pity pays by the limit even with the worst luck', () => {
  const p = kit.createPity({ chance: 0, limit: 4, rng: kit.createRng(1) });
  deepEqual([1, 2, 3, 4, 5].map(() => p.roll()), [false, false, false, true, false]);
});

test('damp matches across frame rates', () => {
  const run = (fps) => { let x = 0; for (let i = 0; i < fps; i += 1) x = kit.damp(x, 100, 5, 1000 / fps); return x; };
  ok(Math.abs(run(30) - run(144)) < 1e-9);
});

test('look ahead follows speed and settles at zero', () => {
  const c = kit.createLookAhead();
  for (let i = 0; i < 240; i += 1) c.step(300, 8);
  ok(c.offset > 135);
  for (let i = 0; i < 480; i += 1) c.step(0, 8);
  ok(Math.abs(c.offset) < 0.1);
});

test('hit stop takes the longest pause and shake can be switched off', () => {
  const h = kit.createHitStop();
  h.add(50); h.add(30);
  equal(h.step(20), 0);
  equal(h.step(40), 10);
  const s = kit.createShake({ strength: 0 });
  s.add(1);
  deepEqual(Object.values(s.step(10, 8)).map(Math.abs), [0, 0]);
});

test('ghost interpolates and refuses another track version', () => {
  const g = kit.createGhost({ track: 'factory-1' });
  g.record(0, 0, 0); g.record(20, 5, 5); g.record(50, 10, 20);
  deepEqual(g.at(25), { x: 5, y: 10 });
  deepEqual(g.at(999), { x: 10, y: 20 });
  equal(kit.createGhost({ track: 'factory-2' }).load(g.save()), false);
  equal(kit.createGhost({ track: 'factory-1' }).load(g.save()), true);
});

test('save migrates, fills defaults and preserves what it cannot read', () => {
  const s = kit.createSave({ version: 2, defaults: { cells: 0, best: null }, migrations: { 1: (d) => ({ cells: d.coins }) } });
  deepEqual(s.read('{"version":1,"data":{"coins":7}}').data, { cells: 7, best: null });
  equal(s.read(null).fresh, true);
  equal(s.read('{oops').reason, 'corrupt');
  const newer = s.read('{"version":9,"data":{}}');
  deepEqual([newer.reason, newer.text], ['newer', '{"version":9,"data":{}}']);
  deepEqual(s.read(s.write({ cells: 3, best: 9 })).data, { cells: 3, best: 9 });
});

test('replay gives the same outcome at 30, 60 and 144 FPS', () => {
  const create = () => {
    const jump = kit.createJump();
    const g = { y: 0, vy: 0, jumps: 0, was: false };
    g.step = (input, { now, dt }) => {
      const r = jump.step({ now, grounded: g.y === 0, pressed: !!input.jump && !g.was, held: !!input.jump });
      g.was = !!input.jump;
      if (r.jump) { g.vy = 860; g.jumps += 1; }
      if (r.cut && g.vy > 0) g.vy *= jump.cutFactor;
      g.vy -= 2400 * dt / 1000;
      g.y = Math.max(0, g.y + g.vy * dt / 1000);
    };
    return g;
  };
  const script = [{ tick: 5, input: { jump: true } }, { tick: 20, input: {} }, { tick: 80, input: { jump: true } }];
  const results = [30, 60, 144].map((fps) => { const { y, vy, jumps } = kit.replay({ create, script, ticks: 200, fps }); return { y, vy, jumps }; });
  deepEqual(results[0], results[1]);
  deepEqual(results[1], results[2]);
  equal(results[0].jumps, 2);
});

test('ground reported after takeoff gives no double jump and keeps the short hop', () => {
  const airborne = (lagTicks) => {
    const j = kit.createJump();
    j.step({ now: 0, grounded: true, pressed: true, held: true });
    for (let i = 1; i <= lagTicks; i += 1) j.step({ now: i * 16, grounded: true, pressed: false, held: true });
    return j;
  };
  equal(airborne(3).step({ now: 64, grounded: false, pressed: false, held: false }).cut, true);
  equal(airborne(3).step({ now: 64, grounded: false, pressed: true, held: true }).jump, false);
  equal(airborne(1).step({ now: 32, grounded: true, pressed: true, held: true }).jump, false);
});

test('a jump blocked by a low ceiling can be repeated, and landing restores the jump', () => {
  const j = kit.createJump();
  j.step({ now: 0, grounded: true, pressed: true, held: true });
  equal(j.step({ now: 200, grounded: true, pressed: true, held: true }).jump, true);
  j.step({ now: 208, grounded: false, pressed: false, held: true });
  equal(j.step({ now: 260, grounded: true, pressed: true, held: true }).jump, true);
});

test('input keeps a tap that starts and ends between two ticks', () => {
  const i = kit.createInput();
  i.press('jump'); i.release('jump');
  deepEqual([i.sample(), i.sample()], [{ jump: true }, {}]);
  i.press('right');
  deepEqual([i.sample(), i.sample()], [{ right: true }, { right: true }]);
  i.clear();
  deepEqual(i.sample(), {});
});

test('a very short active phase still lands once', () => {
  const a = kit.createAttack({ startupMs: 20, activeMs: 5, recoveryMs: 50, tickMs: 1000 / 60 });
  a.start(0);
  let hits = 0;
  for (let t = 0; t < 100; t += 1000 / 60) hits += a.hit('x', t);
  equal(hits, 1);
});

test('an attacker that keeps asking keeps its slot', () => {
  const t = kit.createTokens({ max: 1, leaseMs: 1000 });
  for (let now = 0; now <= 1200; now += 100) equal(t.acquire('a', now), true);
  equal(t.acquire('b', 1200), false);
});

test('a returning event counts again after forget', () => {
  const c = kit.createCombo();
  c.hit('drone', 0);
  c.forget('drone');
  equal(c.hit('drone', 9000), 1);
});

test('broken ghosts and frame times are refused quietly', () => {
  equal(kit.createGhost({ track: 't' }).load({ track: 't', samples: [null] }), false);
  const loop = kit.createLoop({ update() {} });
  loop.frame(NaN); loop.frame(20);
  equal(loop.tick, 2);
});

test('a failing migration returns the original text and nested options get defaults', () => {
  const broken = kit.createSave({ version: 2, migrations: { 1: (d) => ({ n: d.a.b }) } });
  const text = '{"version":1,"data":{}}', r = broken.read(text);
  deepEqual([r.ok, r.reason, r.text], [false, 'migration from 1 failed', text]);
  const s = kit.createSave({ version: 1, defaults: { options: { voice: 1, shake: 1 }, seen: [1] } });
  deepEqual(s.read('{"version":1,"data":{"options":{"voice":0},"seen":[]}}').data, { options: { voice: 0, shake: 1 }, seen: [] });
});

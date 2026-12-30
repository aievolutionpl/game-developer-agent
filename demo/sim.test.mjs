// Run with: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, HZ, FACTORY } from './sim.mjs';
import { createBot } from './bot.mjs';
import { replay } from '../skills/game-mechanics/scripts/kit.mjs';

function play(route, options, seconds = 60) {
  const g = createGame({ options }), bot = createBot(route), script = [];
  for (let i = 0; i < seconds * HZ && g.status !== 'won'; i += 1) {
    const input = bot(g);
    script.push({ tick: i, input });
    g.step(input);
  }
  return { g, script };
}
const run = (g, ticks, input = {}) => { for (let i = 0; i < ticks; i += 1) g.step(input); return g; };

test('both routes reach the gate without a death', () => {
  for (const [route, cells] of [['low', 1], ['high', 3]]) {
    const { g } = play(route);
    assert.deepEqual([g.status, g.cells, g.deaths], ['won', cells, 0], `${route} ${JSON.stringify(g.snapshot())}`);
  }
});

test('the risky route pays more', () => {
  assert.ok(play('high').g.score > play('low').g.score);
});

test('recorded inputs give an identical game at 30, 60 and 144 FPS', () => {
  const { g, script } = play('high');
  for (const fps of [30, 60, 144]) {
    const again = replay({ create: () => createGame(), script, ticks: script.length, fps });
    assert.deepEqual(again.snapshot(), g.snapshot());
  }
});

test('a fall returns unsecured cells and keeps secured score', () => {
  const g = createGame({ start: { x: 1700, y: 440 } });
  run(g, 20, {});
  assert.equal(g.cells, 1);
  assert.equal(g.pending, 10);
  run(g, 240);
  assert.deepEqual([g.deaths, g.cells, g.pending, g.score, g.status], [1, 0, 0, 0, 'play']);
});

test('the terminal banks once and the score survives a later fall', () => {
  const g = createGame({ start: { x: 1700, y: 440 } });
  run(g, 20);
  Object.assign(g.player, { x: 2215, y: 508, vx: 0, vy: 0 });
  run(g, 60);
  assert.deepEqual([g.score, g.pending], [10, 0]);
  Object.assign(g.player, { x: 2740, y: 700 });
  run(g, 120);
  assert.deepEqual([g.deaths, g.score, g.cells, g.checkpoint], [1, 10, 1, 'terminal']);
});

test('five deaths in a row leave no leftovers', () => {
  const g = createGame();
  const fresh = createGame().drones.length;
  for (let i = 0; i < 5; i += 1) { g.player.y = 2000; run(g, 80); }
  assert.deepEqual([g.deaths, g.pending, g.drones.length, g.status], [5, 0, fresh, 'play']);
});

test('one swing removes one point, and the switch shows the classic bug', () => {
  const level = { ...FACTORY, presses: [], drones: [{ id: 'd', x: 200, y: 560, from: 200, to: 200, hp: 50, dummy: true }] };
  const damage = (dedupe) => {
    const g = createGame({ level, options: { dedupe }, start: { x: 130, y: 560 } });
    run(g, 5); run(g, 60, { attack: true });
    return 50 - g.drones[0].hp;
  };
  assert.equal(damage(true), 1);
  assert.ok(damage(false) > 8);
});

test('a late guard parries, an early guard blocks, no guard hurts', () => {
  const level = { ...FACTORY, presses: [], drones: [{ id: 'd', x: 220, y: 560, from: 220, to: 220 }] };
  const outcome = (guardFrom) => {
    const g = createGame({ level, start: { x: 130, y: 560 } });
    for (let i = 0; i < 120; i += 1) g.step({ guard: g.now >= guardFrom });
    return g.events.map((e) => e.type).find((t) => ['parry', 'block', 'hit'].includes(t));
  };
  assert.deepEqual([outcome(600), outcome(100), outcome(Infinity)], ['parry', 'block', 'hit']);
});

test('only one drone attacks at a time', () => {
  const g = createGame({ start: { x: 2520, y: 560 } });
  let most = 0;
  for (let i = 0; i < 600; i += 1) {
    g.step({ guard: true });
    most = Math.max(most, g.drones.filter((d) => ['startup', 'active'].includes(d.attack.phase(g.now))).length);
  }
  assert.equal(most, 1);
});

test('a secured drone kill cannot be farmed by dying', () => {
  const g = createGame({ start: { x: 2380, y: 560 } });
  g.drones[0].hp = 1;
  run(g, 5); run(g, 40, { attack: true });
  assert.equal(g.pending, 20);
  Object.assign(g.player, { x: 2215, y: 508, vx: 0, vy: 0 });
  run(g, 5);
  g.player.y = 2000;
  run(g, 80);
  assert.deepEqual([g.score, g.drones.map((d) => d.id)], [20, ['drone-2']]);
});

test('every lab experiment fails without the rule and passes with it', async () => {
  const { EXPERIMENTS, createExperiment } = await import('./lab.mjs');
  for (const { id } of EXPERIMENTS) {
    const e = createExperiment(id);
    while (!e.done) e.step();
    assert.deepEqual(e.pair.map(e.passed), [false, true], id);
  }
});

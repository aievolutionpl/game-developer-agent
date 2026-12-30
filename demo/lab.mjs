/** Side by side experiments. Both games get the same inputs. One rule differs. */
import { createGame, HZ } from './sim.mjs';

const floor = (x, y, w, h = 200) => ({ x, y, w, h });
const base = { checkpoints: [{ id: 'start', x: -999, y: 300 }], pit: 520, width: 900 };
const ms = (n) => Math.round((n * HZ) / 1000);

/** Runs a reference game and lets `plan` press buttons, then returns the recorded inputs. */
function record(level, start, ticks, plan) {
  const g = createGame({ level, start }), script = [];
  for (let i = 0; i < ticks; i += 1) { const input = plan(g, i); script.push(input); g.step(input); }
  return script;
}

const gap = { ...base, id: 'lab-gap', solids: [floor(-80, 300, 400), floor(500, 300, 500)] };
const pillars = { ...base, id: 'lab-pillars', solids: [floor(-80, 300, 280), floor(352, 300, 74), floor(560, 300, 440)] };
const hop = { ...base, id: 'lab-hop', solids: [floor(-80, 300, 400), floor(372, 300, 106), floor(542, 300, 460)] };
const duel = {
  ...base, id: 'lab-duel', solids: [floor(-80, 300, 1100)],
  drones: [{ id: 'd', x: 440, y: 300, from: 440, to: 440, hp: 12, dummy: true }],
};

export const EXPERIMENTS = [
  {
    id: 'coyote', level: gap, start: { x: 40, y: 300 }, ticks: ms(1900),
    plan() {
      let left = 0;
      return (g, i) => {
        if (!left && !g.player.grounded && i > 20) left = i;
        const t = i - left;
        return { right: g.player.x < 580, jump: !!left && t >= ms(75) && t < ms(420) };
      };
    },
  },
  {
    id: 'buffer', level: pillars, start: { x: 20, y: 300 }, ticks: ms(2200),
    plan() {
      let first = false, early = 0;
      return (g, i) => {
        const p = g.player, right = p.x < 590;
        if (!first && p.x + p.w > 192) first = i;
        if (first && !early && p.vy > 0 && !p.grounded && p.y + p.h > 236) early = i;
        const jump = (first && i - first < ms(330)) || (early && i - early >= 0 && i - early < ms(420));
        return { right, jump: !!jump };
      };
    },
  },
  {
    id: 'variable', level: hop, start: { x: 40, y: 300 }, ticks: ms(2100),
    plan() {
      let at = 0;
      return (g, i) => {
        const p = g.player;
        if (!at && p.x + p.w > 312) at = i;
        const t = i - at, tap = (from) => t >= ms(from) && t < ms(from + 60);
        return { right: p.x < 580, jump: !!at && (tap(0) || tap(490)) };
      };
    },
  },
  {
    id: 'dedupe', level: duel, start: { x: 355, y: 300 }, ticks: ms(2100),
    plan: () => (g, i) => ({ attack: [ms(350), ms(850), ms(1350)].some((t) => i >= t && i < t + 6) }),
  },
];

export function createExperiment(id) {
  const e = EXPERIMENTS.find((x) => x.id === id);
  const script = record(e.level, e.start, e.ticks, e.plan());
  const make = (on) => createGame({ level: e.level, start: e.start, options: { [id]: on } });
  const pair = [make(false), make(true)];
  let tick = 0;
  return {
    id, pair, ticks: e.ticks,
    get input() { return script[Math.min(tick, script.length - 1)]; },
    get done() { return tick >= e.ticks; },
    step() {
      if (tick >= e.ticks) return;
      for (const g of pair) if (g.status === 'play') g.step(script[tick]);
      tick += 1;
    },
    /** True when the player survived and, for the duel, the target lost exactly one point per swing. */
    passed: (g) => g.status === 'play' && (id !== 'dedupe' || g.drones[0]?.hp === 9),
  };
}

/** A scripted player. Used by the tests, the attract mode and the README recordings. */
export function createBot(route = 'high') {
  let last = false;
  const hold = (input) => { last = !!input.jump; return input; };
  return (g) => {
    const p = g.player, foot = p.y + p.h, mid = p.x + p.w / 2;
    const input = { right: true };
    if (g.status !== 'play') return hold({});
    const ground = g.level.solids.find((s) => p.grounded && Math.abs(s.y - foot) < 1 && p.x + p.w > s.x && p.x < s.x + s.w);

    // Fight: wait for the strike, guard just in time, then answer.
    const foe = g.drones.find((d) => !d.dead && d.x > mid - 40 && d.x - mid < 190 && Math.abs(d.y - foot) < 60);
    if (foe) {
      const gap = foe.x - mid, state = foe.attack.phase(g.now);
      if (g.now < foe.stunnedUntil) return hold({ right: gap > 62, attack: gap <= 74 && g.swing === 'idle' && !g.botHeld && (g.botHeld = true) || (g.botHeld = false) });
      g.botHeld = false;
      if (state === 'startup') return hold({ guard: foe.attack.progress(g.now) * 1580 > 560 });
      if (state === 'active') return hold({ guard: true });
      return hold({ right: gap > 74 });
    }

    // Press: stand clear until it starts to rise.
    const press = g.presses.find((q) => q.x > p.x && q.x - (p.x + p.w) < 26 && foot > 300 && foot < 345);
    if (press && press.state !== 'rise' && !(press.state === 'wait' && (g.now % 2500) < 700)) return hold({});

    if (ground) {
      const edge = ground.x + ground.w - (p.x + p.w);
      const up = route === 'high' && ((mid > 1255 && mid < 1290 && foot > 550) || (mid > 1400 && mid < 1440 && foot < 445 && foot > 400));
      const step = g.level.solids.some((s) => s.y < foot - 4 && s.y > foot - 100 && s.x > p.x && s.x - (p.x + p.w) < 18);
      const drop = route === 'high' && ground.x === 1530; // Walk off here, the terminal is right below.
      if ((edge < 10 && foot < 610 && !drop) || up || step) input.jump = !last;
    } else input.jump = p.vy < 0;
    return hold(input);
  };
}

/**
 * Game mechanics kit. Plain JavaScript, no dependencies, no engine.
 *
 * Conventions shared by every module:
 * - `now` is SIMULATION time in ms. It stops on pause. Never pass Date.now().
 * - Windows are half open. A 100 ms window accepts 0 to 99.99 ms and rejects 100.
 *   timingGrade is the one exception. Its limits are inclusive.
 * - Modules decide outcomes. They never draw, play audio or read the keyboard.
 */

const EPS = 1e-6;
const NEVER = -Infinity;
const within = (elapsed, size) => elapsed >= -EPS && (Math.abs(elapsed) < EPS || elapsed < size - EPS);
const isPlain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ---------------------------------------------------------------- time

/** Fixed step loop. Feed it real frame time, it runs whole simulation ticks. */
export function createLoop({ hz = 120, update, render, maxSteps = 12 }) {
  const step = 1000 / hz;
  let acc = 0, tick = 0, paused = false;
  return {
    step,
    get tick() { return tick; },
    get now() { return tick * step; },
    get paused() { return paused; },
    pause() { paused = true; acc = 0; },
    resume() { paused = false; acc = 0; },
    /** Returns the number of ticks that ran. Time beyond maxSteps is dropped, not replayed. */
    frame(realMs) {
      let ran = 0;
      if (!paused) {
        acc += Number.isFinite(realMs) ? clamp(realMs, 0, step * maxSteps) : 0;
        while (acc >= step - EPS && !paused) {
          update({ tick, now: tick * step, dt: step });
          tick += 1; ran += 1; acc -= step;
        }
      }
      render?.({ alpha: clamp(acc / step, 0, 1), now: tick * step });
      return ran;
    },
  };
}

/** Seeded random numbers. Save `state` with the game so a reload cannot reroll. */
export function createRng(seed = 1) {
  let s = seed >>> 0;
  return {
    get state() { return s; },
    set state(v) { s = v >>> 0; },
    next() {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}

/**
 * Collects key events between ticks. A tap that starts and ends between two ticks still
 * counts as held for one tick, so a fast press is never lost.
 */
export function createInput() {
  const down = new Set(), tapped = new Set();
  return {
    press(name) { if (!down.has(name)) tapped.add(name); down.add(name); },
    release(name) { down.delete(name); },
    /** Call once per simulation tick. Returns { name: true } for every active button. */
    sample() {
      const now = {};
      for (const name of [...down, ...tapped]) now[name] = true;
      tapped.clear();
      return now;
    },
    /** Call on pause and on focus loss, or a key released elsewhere stays stuck. */
    clear() { down.clear(); tapped.clear(); },
  };
}

// ---------------------------------------------------------------- movement

/**
 * Coyote time, jump buffer and variable height behind one decision.
 * Call once per tick with `grounded` from the last collision pass.
 * `jump` means set the takeoff speed. `cut` means multiply upward speed by cutFactor.
 *
 * Many engines still report ground for a few ticks after takeoff. That contact is ignored until
 * the player has left the ground once, or until leaveMs passes, for example under a low ceiling.
 */
export function createJump({ coyoteMs = 100, bufferMs = 100, variable = true, cutFactor = 0.5, leaveMs = 150 } = {}) {
  let groundedAt = NEVER, pressedAt = NEVER, jumpedAt = NEVER, rising = false;
  return {
    cutFactor,
    step({ now, grounded, pressed, held }) {
      if (!grounded || !within(now - jumpedAt, leaveMs)) jumpedAt = NEVER;
      if (grounded && jumpedAt === NEVER) { groundedAt = now; rising = false; }
      if (pressed) pressedAt = now;
      const jump = within(now - pressedAt, bufferMs) && within(now - groundedAt, coyoteMs);
      if (jump) { pressedAt = NEVER; groundedAt = NEVER; jumpedAt = now; rising = true; }
      const cut = variable && rising && !held;
      if (cut) rising = false;
      return { jump, cut };
    },
    /** Call on death, restart, cutscene or any loss of control. */
    clear() { groundedAt = NEVER; pressedAt = NEVER; jumpedAt = NEVER; rising = false; },
  };
}

/** Remembers one recent command, such as an attack pressed during recovery. */
export function createBuffer({ windowMs = 120 } = {}) {
  let action = null, at = NEVER;
  return {
    press(name, now) { action = name; at = now; },
    /** Returns true once, then forgets. */
    take(name, now) {
      if (action !== name || !within(now - at, windowMs)) return false;
      action = null; at = NEVER;
      return true;
    },
    clear() { action = null; at = NEVER; },
  };
}

/** First contact of a moving box with a still box, 0 to 1, or null. Stops fast objects tunnelling. */
export function sweep(box, dx, dy, wall) {
  let enter = 0, leave = 1;
  for (const [pos, size, d] of [['x', 'w', dx], ['y', 'h', dy]]) {
    const near = wall[pos] - (box[pos] + box[size]);
    const far = wall[pos] + wall[size] - box[pos];
    if (d === 0) {
      if (near >= 0 || far <= 0) return null;
    } else {
      const a = near / d, b = far / d;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
    }
  }
  return enter < leave ? enter : null;
}

// ---------------------------------------------------------------- combat

/**
 * Startup, active, recovery. One hit per target per impulse, whatever the tick rate.
 * An active phase shorter than one tick could fall between two ticks and never hit, so it lasts
 * at least tickMs. Pass the real length of your tick if the game does not run at 120 Hz.
 */
export function createAttack({ startupMs = 60, activeMs: wantedMs = 90, recoveryMs = 180, cancelMs = 90, tickMs = 1000 / 120 } = {}) {
  const activeMs = Math.max(wantedMs, tickMs);
  let startedAt = NEVER;
  const hits = new Set();
  const total = startupMs + activeMs + recoveryMs;
  const phase = (now) => {
    const t = now - startedAt;
    if (t < -EPS || t >= total - EPS) return 'idle';
    if (t < startupMs - EPS) return 'startup';
    return t < startupMs + activeMs - EPS ? 'active' : 'recovery';
  };
  return {
    phase,
    progress: (now) => clamp((now - startedAt) / total, 0, 1),
    start(now) {
      if (phase(now) !== 'idle') return false;
      startedAt = now; hits.clear();
      return true;
    },
    /** True only for the first contact with this target. Bump `impulse` for a deliberate multi hit. */
    hit(target, now, impulse = 0) {
      const key = `${impulse}:${target}`;
      if (phase(now) !== 'active' || hits.has(key)) return false;
      hits.add(key);
      return true;
    },
    canCancel: (now) => phase(now) === 'recovery' && now - startedAt >= startupMs + activeMs + cancelMs - EPS,
    cancel() { startedAt = NEVER; hits.clear(); },
  };
}

/** One answer per contact. Invulnerable beats parry, parry beats block, block beats hit. */
export function resolveContact({ now, guardAt = NEVER, guarding = false, invulnerable = false, parryMs = 110 }) {
  if (invulnerable) return 'miss';
  if (guarding && within(now - guardAt, parryMs)) return 'parry';
  return guarding ? 'block' : 'hit';
}

/**
 * Limits how many enemies attack at once. The lease frees slots nobody released.
 * An attacker keeps its slot by calling acquire again on every tick of the attack.
 */
export function createTokens({ max = 2, leaseMs = 3000 } = {}) {
  const held = new Map();
  const sweepOld = (now) => { for (const [id, until] of held) if (now >= until - EPS) held.delete(id); };
  return {
    acquire(id, now) {
      sweepOld(now);
      if (!held.has(id) && held.size >= max) return false;
      held.set(id, now + leaseMs);
      return true;
    },
    release(id) { held.delete(id); },
    count(now) { sweepOld(now); return held.size; },
    clear() { held.clear(); },
  };
}

// ---------------------------------------------------------------- score and risk

/**
 * Chain multiplier. Repeated event ids are ignored, so one pickup never counts twice.
 * When something comes back, such as a respawned enemy, give it a new id or call forget(id).
 */
export function createCombo({ windowMs = 2000, max = 5 } = {}) {
  let count = 0, at = NEVER;
  const seen = new Set();
  const alive = (now) => count > 0 && within(now - at, windowMs);
  return {
    hit(id, now) {
      if (seen.has(id)) return 0;
      seen.add(id);
      count = alive(now) ? Math.min(max, count + 1) : 1;
      at = now;
      return count;
    },
    multiplier: (now) => (alive(now) ? count : 1),
    /** 1 right after a hit, 0 when the chain ends. Draw this, do not run a second timer. */
    remaining: (now) => (alive(now) ? clamp(1 - (now - at) / windowMs, 0, 1) : 0),
    forget(id) { seen.delete(id); },
    clear() { count = 0; at = NEVER; seen.clear(); },
  };
}

/** Push your luck. Pending points are at risk, secured points are not. */
export function createBank({ secured = 0, pending = 0, applied = [] } = {}) {
  const done = new Set(applied);
  return {
    get secured() { return secured; },
    get pending() { return pending; },
    add(points) { pending += points; },
    /** The same transaction id pays once, even after a reload. */
    bank(txId) {
      if (done.has(txId)) return 0;
      done.add(txId);
      const paid = pending;
      secured += paid; pending = 0;
      return paid;
    },
    lose() { const lost = pending; pending = 0; return lost; },
    snapshot: () => ({ secured, pending, applied: [...done] }),
  };
}

/** Compares input with a cue. Limits are inclusive. `offset` below 0 means early. */
export function timingGrade(inputMs, cueMs, { perfectMs = 50, goodMs = 120, assist = 1 } = {}) {
  const offset = inputMs - cueMs, distance = Math.abs(offset) - EPS;
  if (distance <= perfectMs * assist) return { grade: 'perfect', offset };
  return { grade: distance <= goodMs * assist ? 'good' : 'miss', offset };
}

/** Random bonus with a guaranteed ceiling. Tell the player what `limit` is. */
export function createPity({ chance = 0.1, limit = 10, rng, misses = 0 }) {
  return {
    get misses() { return misses; },
    get guaranteedIn() { return limit - misses; },
    roll() {
      const win = rng.next() < chance || misses + 1 >= limit;
      misses = win ? 0 : misses + 1;
      return win;
    },
  };
}

// ---------------------------------------------------------------- presentation

/** Smoothing that gives the same curve at 30 and 144 FPS. Lerp with a fixed factor does not. */
export const damp = (from, to, lambda, dtMs) => to + (from - to) * Math.exp((-lambda * dtMs) / 1000);

/** Camera offset in the direction of travel. Returns to zero when the player stops. */
export function createLookAhead({ distance = 140, fullSpeed = 300, minSpeed = 40, lambda = 4 } = {}) {
  let offset = 0;
  return {
    get offset() { return offset; },
    step(speed, dtMs) {
      const want = Math.abs(speed) < minSpeed ? 0 : distance * clamp(speed / fullSpeed, -1, 1);
      offset = damp(offset, want, lambda, dtMs);
      return offset;
    },
    clear() { offset = 0; },
  };
}

/** Screen shake from one 0 to 1 value. `strength` 0 switches it off for players who need that. */
export function createShake({ maxOffset = 14, decayPerSecond = 1.8, strength = 1 } = {}) {
  let trauma = 0;
  return {
    strength,
    get trauma() { return trauma; },
    add(amount) { trauma = clamp(trauma + amount, 0, 1); },
    step(now, dtMs) {
      trauma = Math.max(0, trauma - (decayPerSecond * dtMs) / 1000);
      const power = trauma * trauma * maxOffset * this.strength;
      return { x: power * Math.sin(now * 0.091 + 1.3), y: power * Math.sin(now * 0.117) };
    },
  };
}

/** Freezes poses after a confirmed hit. Overlapping hits take the longest pause, never the sum. */
export function createHitStop() {
  let left = 0;
  return {
    add(ms) { left = Math.max(left, ms); },
    /** Give it frame time, get back the time that animations may advance. */
    step(dtMs) { const used = Math.min(left, dtMs); left -= used; return dtMs - used; },
    get active() { return left > 0; },
  };
}

// ---------------------------------------------------------------- memory

/** Records your best run and plays it back by time, so frame rate does not matter. */
export function createGhost({ track, everyMs = 50 }) {
  let samples = [];
  return {
    record(now, x, y) {
      const last = samples.at(-1);
      if (!last || now - last[0] >= everyMs - EPS) samples.push([now, x, y]);
    },
    at(now) {
      if (!samples.length) return null;
      let i = samples.findIndex((s) => s[0] > now);
      if (i === 0) return { x: samples[0][1], y: samples[0][2] };
      if (i < 0) { const s = samples.at(-1); return { x: s[1], y: s[2] }; }
      const a = samples[i - 1], b = samples[i], k = (now - a[0]) / (b[0] - a[0]);
      return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k };
    },
    save: () => ({ track, samples: samples.slice() }),
    /** Refuses a recording made on a different version of the level. */
    load(data) {
      if (data?.track !== track || !Array.isArray(data.samples)) return false;
      if (!data.samples.every((s) => Array.isArray(s) && s.length === 3 && s.every(Number.isFinite))) return false;
      samples = data.samples.slice();
      return true;
    },
    clear() { samples = []; },
  };
}

/** Fills missing fields at every depth. Lists and values from the save win. */
const withDefaults = (base, data) => {
  if (!isPlain(base) || !isPlain(data)) return data === undefined ? structuredClone(base) : data;
  const out = { ...data };
  for (const key of Object.keys(base)) out[key] = withDefaults(base[key], data[key]);
  return out;
};

/** Versioned saves. On failure you get a reason and the untouched text, so nothing is overwritten. */
export function createSave({ version, migrations = {}, defaults = {} }) {
  return {
    write: (data) => JSON.stringify({ version, data }),
    read(text) {
      if (text == null) return { ok: true, fresh: true, data: structuredClone(defaults) };
      let saved;
      try { saved = JSON.parse(text); } catch { return { ok: false, reason: 'corrupt', text }; }
      if (!Number.isInteger(saved?.version) || saved.data == null) return { ok: false, reason: 'corrupt', text };
      if (saved.version > version) return { ok: false, reason: 'newer', text };
      let data = saved.data;
      for (let v = saved.version; v < version; v += 1) {
        if (!migrations[v]) return { ok: false, reason: `no migration from ${v}`, text };
        try { data = migrations[v](data); } catch (error) { return { ok: false, reason: `migration from ${v} failed`, error, text }; }
      }
      return { ok: true, fresh: false, data: withDefaults(defaults, data) };
    },
  };
}

// ---------------------------------------------------------------- evidence

/**
 * Plays a script of inputs against a fresh game at a chosen display rate.
 * script: [{ tick, input }] in tick order. An input stays held until the next entry.
 * Run it at 30, 60 and 144 and compare the results. They must match.
 */
export function replay({ create, script, ticks, hz = 120, fps = 60 }) {
  const game = create();
  let i = 0, input = {};
  const loop = createLoop({
    hz,
    maxSteps: hz,
    update: (time) => {
      if (time.tick >= ticks) return;
      while (i < script.length && script[i].tick <= time.tick) { input = script[i].input; i += 1; }
      game.step(input, time);
    },
  });
  while (loop.tick < ticks) loop.frame(1000 / fps);
  return game;
}

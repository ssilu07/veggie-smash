/** Plays levels headlessly through the real physics engine. */
import { createPhysicsWorld, getStrokeMaterial, FIXED_STEP } from '../src/physics.js';

export const IDLE_SECONDS = 10;
const HINT_SECONDS = 8;
const HINT_START_DELAY = 0.5;
const HINT_OFFSETS = [0, -12, 12];
// The game waits briefly after the last smash; an egg breaking then still loses.
const WIN_DELAY = 0.6;

/** Mirrors the win/lose rules of the event handlers in src/main.js. */
export function createGame(level) {
  const game = { failure: null };
  const physics = createPhysicsWorld({
    onVeggieSmash: (v) => physics.removeVeggie(v),
    onVeggieSoup: (v) => {
      v.inSoup = true;
      physics.removeVeggie(v);
    },
    onVeggieEscaped: () => {
      game.failure ??= 'escaped';
    },
    onEggCrack: (e) => {
      e.cracked = true;
      game.failure ??= 'egg broke';
    },
    onBombExplode: (b) => physics.triggerBombExplosion(b),
  });
  physics.loadLevel(level);
  game.physics = physics;
  return game;
}

/**
 * Returns 'win', a failure reason, or null if nothing was decided in time.
 * Runs the full time by default: some veggies creep almost invisibly, then fall.
 * `stopWhenStill` gives up early, which is fine when only searching for wins.
 */
export function simulate(game, seconds, { stopWhenStill = false } = {}) {
  const { physics } = game;
  let clearedFor = 0;
  let stillFor = 0;
  const steps = Math.round(seconds / FIXED_STEP);
  for (let i = 0; i < steps; i++) {
    physics.step(FIXED_STEP);
    if (game.failure) return game.failure;
    if (physics.entities.veggies.every((v) => v.smashed)) {
      clearedFor += FIXED_STEP;
      if (clearedFor >= WIN_DELAY) return 'win';
    } else if (stopWhenStill) {
      stillFor = physics.hasDynamicMotion() ? 0 : stillFor + FIXED_STEP;
      if (stillFor >= 0.7) return null;
    }
  }
  return null;
}

/** Walks the hint like a finger would: ink cost, blocked areas and all. */
export function traceHint(level, physics, material, offsetX) {
  const points = [];
  let ink = level.inkBudget;
  const visit = (x, y) => {
    if (physics.getBlockReason(x, y)) return true;
    const prev = points[points.length - 1];
    const cost = prev ? Math.hypot(x - prev.x, y - prev.y) * material.inkMult : 0;
    if (cost > ink) return false;
    ink -= cost;
    points.push({ x, y });
    return true;
  };
  const hint = level.hint.map((p) => ({ x: p.x + offsetX, y: p.y }));
  visit(hint[0].x, hint[0].y);
  for (let i = 1; i < hint.length; i++) {
    const a = hint[i - 1];
    const b = hint[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 5));
    for (let k = 1; k <= n; k++) {
      if (!visit(a.x + ((b.x - a.x) * k) / n, a.y + ((b.y - a.y) * k) / n)) return points;
    }
  }
  return points;
}

export function tryHint(level, offsetX, options) {
  const game = createGame(level);
  const early = simulate(game, HINT_START_DELAY);
  if (early) return early;
  const material = getStrokeMaterial(level.hintMaterial);
  const points = traceHint(level, game.physics, material, offsetX);
  if (points.length === 0) return 'hint is blocked';
  game.physics.createStrokeBody(points, 'steel', 0, material.id);
  return simulate(game, HINT_SECONDS, options) ?? 'veggies survived';
}

export function checkLevel(level) {
  const idle = simulate(createGame(level), IDLE_SECONDS);
  let hint = 'no hint';
  if (level.hint?.length >= 2) {
    // Report the exact trace's outcome unless a shifted one succeeds.
    const exact = tryHint(level, HINT_OFFSETS[0]);
    const cleared = exact === 'win' || HINT_OFFSETS.slice(1).some((dx) => tryHint(level, dx) === 'win');
    hint = cleared ? 'win' : exact;
  }
  return { id: level.id, idle, hint };
}

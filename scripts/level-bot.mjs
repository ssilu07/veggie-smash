/**
 * A so-so player used to measure difficulty. It aims roughly at a surviving
 * veggie, avoids dropping things on eggs, and keeps drawing until its ink is gone.
 */
import { getStrokeMaterial } from '../src/physics.js';
import { createGame, simulate, traceHint } from './level-sim.mjs';
import { MATERIALS } from './level-search.mjs';

export const MAX_INK = 650;
const MIN_INK = 25;
const MAX_STROKES = 8;

export function lineLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
  return total;
}

export const hintInk = (level) => lineLength(level.hint) * getStrokeMaterial(level.hintMaterial).inkMult;

function pickLine(entities, rand) {
  const between = (a, b) => a + (b - a) * rand();
  const alive = entities.veggies.filter((v) => !v.smashed && v.body).map((v) => v.body.position);
  if (!alive.length) return null;
  const eggs = entities.eggs.filter((e) => !e.cracked && e.body).map((e) => e.body.position);
  const ropes = entities.weights.filter((w) => w.rope);

  if (ropes.length && rand() < 0.45) {
    const { anchor, body } = ropes[Math.floor(rand() * ropes.length)];
    const y = between(anchor.y + 25, Math.max(anchor.y + 30, body.position.y - 35));
    const half = between(20, 60);
    return [{ x: anchor.x - half, y: y + between(-15, 15) }, { x: anchor.x + half, y: y + between(-15, 15) }];
  }

  const target = alive[Math.floor(rand() * alive.length)];
  // Something overhead? Then usually draw underneath it.
  const roofs = [
    ...entities.platforms.filter((p) => !p.broken).map((p) => ({ x: p.x, y: p.y + p.h / 2, half: p.w / 2 })),
    ...eggs.map((e) => ({ x: e.x, y: e.y + 18, half: 18 })),
  ].filter((r) => r.y < target.y - 90 && Math.abs(r.x - target.x) < r.half + 15);
  const roof = roofs.length ? Math.max(...roofs.map((r) => r.y)) : 0;
  const y = roof && rand() < 0.7
    ? between(roof + 25, Math.max(roof + 26, target.y - 50))
    : between(130, Math.max(140, Math.min(330, target.y - 80)));

  let x = target.x + between(-25, 25);
  if (rand() < 0.25) {
    const r = between(15, 30);
    return Array.from({ length: 13 }, (_, k) => ({ x: x + r * Math.sin((k / 6) * Math.PI), y: y - r * Math.cos((k / 6) * Math.PI) }));
  }
  let half = between(25, 80);
  if (alive.length > 1 && rand() < 0.35) {
    // One bar over everyone
    const xs = alive.map((v) => v.x);
    half = Math.min(170, (Math.max(...xs) - Math.min(...xs)) / 2 + between(10, 35));
    x = (Math.max(...xs) + Math.min(...xs)) / 2;
  }
  const tilt = rand() < 0.5 ? between(-0.4, 0.4) : 0;
  return [
    { x: x - half * Math.cos(tilt), y: y - half * Math.sin(tilt) },
    { x: x + half * Math.cos(tilt), y: y + half * Math.sin(tilt) },
  ];
}

function threatensEgg(line, eggs) {
  const from = Math.min(...line.map((p) => p.x)) - 20;
  const to = Math.max(...line.map((p) => p.x)) + 20;
  const top = Math.min(...line.map((p) => p.y));
  return eggs.some((e) => !e.cracked && e.body && e.body.position.y > top && e.body.position.x > from && e.body.position.x < to);
}

/** Plays once. Returns { result, used }: 'win' or why it lost, and the ink spent. */
export function playOnce(level, rand, budget = level.inkBudget) {
  const game = createGame(level);
  const { physics } = game;
  let used = 0;
  let result = simulate(game, 0.5);
  for (let k = 0; !result && k < MAX_STROKES && budget - used > MIN_INK; k++) {
    let line = null;
    for (let look = 0; look < 6; look++) {
      line = pickLine(physics.entities, rand);
      if (!line || !threatensEgg(line, physics.entities.eggs) || rand() < 0.1) break;
    }
    if (!line) break;
    const material = getStrokeMaterial(MATERIALS[Math.floor(rand() * rand() * 3)]);
    const hint = line.map((p) => ({ x: Math.max(14, Math.min(436, p.x)), y: Math.max(104, Math.min(780, p.y)) }));
    const points = traceHint({ inkBudget: budget - used, hint }, physics, material, 0);
    if (points.length < 2) continue;
    used += lineLength(points) * material.inkMult;
    physics.createStrokeBody(points, 'steel', 0, material.id);
    result = simulate(game, 6, { stopWhenStill: true });
  }
  return { result: result ?? simulate(game, 1.5) ?? 'ink', used };
}

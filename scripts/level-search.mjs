/** Shared by the level generator and the difficulty tuner: finds lines that clear a layout. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createPhysicsWorld, getStrokeMaterial, LIVELY } from '../src/physics.js';
import { tryHint } from './level-sim.mjs';

export const GENERATED_FILE = fileURLToPath(new URL('../src/generated-levels.js', import.meta.url));
export const DIFFICULTY_FILE = fileURLToPath(new URL('../src/difficulty.js', import.meta.url));
export const NO_GENERATED = 'export const GENERATED = [];\nexport const LIVELY_LEVELS = {};\n';
export const NO_DIFFICULTY = 'export const ORDER = {};\nexport const TUNING = [];\n';

export const MATERIALS = ['steel', 'anvil', 'bounce'];
const FLAG_BY_TYPE = { tomato: LIVELY.runner, onion: LIVELY.peel, chili: LIVELY.blast };
const LIVELY_FROM = { chili: 11, onion: 21, tomato: 31 };

// First appearance of each mechanic. Every world after that gets two of these levels.
export const DEBUT = { rope: 14, glass: 24, blades: 27, oilRamp: 34, oilShelf: 37, fan: 44, updraft: 47, lever: 54, twinRope: 57, hotChain: 64, towers: 67, trampoline: 74 };
const MAX_HINT_INK = 300;
const CANDIDATES = 24;
const ENOUGH_TRIES = 12;

export function seededRandom(seed) {
  let s = (seed * 48271 + 11) >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function signature(level) {
  const kinds = ['platforms', 'movingPlatforms', 'jellies', 'seesaws', 'crates', 'eggs', 'pots', 'bombs', 'weights', 'fans', 'blades', 'veggies'];
  const describe = (flip) => JSON.stringify(kinds.map((k) => (level[k] || [])
    .map((o) => [o.type || (o.glass ? 'g' : o.oil ? 'o' : ''), Math.round((flip ? 450 - o.x : o.x) / 20), Math.round(o.y / 20), Math.round((o.w || 0) / 20)].join())
    .sort()));
  return [describe(false), describe(true)].sort()[0];
}

export function livelyMask(level, id, chance = () => true) {
  let mask = 0;
  for (const v of level.veggies) {
    if (id >= (LIVELY_FROM[v.type] ?? Infinity) && chance(v.type)) mask |= FLAG_BY_TYPE[v.type];
  }
  return mask;
}

/** Lines a player might plausibly draw. */
function makeCandidates(level, rand) {
  const between = (a, b) => a + (b - a) * rand();
  const targets = [
    ...level.veggies.map((v) => v.x),
    ...(level.weights || []).flatMap((w) => [w.x, w.x]),
    ...(level.bombs || []).map((b) => b.x),
  ];
  const xs = level.veggies.map((v) => v.x);
  const spanFrom = Math.min(...xs);
  const spanTo = Math.max(...xs);
  const list = [];
  for (let i = 0; i < CANDIDATES; i++) {
    const material = Math.floor(rand() * rand() * 3); // mostly steel
    let cx = targets[Math.floor(rand() * targets.length)] + between(-34, 34);
    const cy = between(135, 250);
    const shape = rand();
    let points;
    if (shape < 0.55) {
      let half = between(28, 100);
      if (i % 3 === 0) {
        // One bar over everything
        half = Math.min(148, (spanTo - spanFrom) / 2 + between(5, 45));
        cx = (spanFrom + spanTo) / 2 + between(-12, 12);
      }
      const tilt = between(-0.35, 0.35) * (rand() < 0.5 ? 1 : 0);
      points = [
        { x: cx - half * Math.cos(tilt), y: cy - half * Math.sin(tilt) },
        { x: cx + half * Math.cos(tilt), y: cy + half * Math.sin(tilt) },
      ];
    } else if (shape < 0.8) {
      const r = between(17, 32);
      points = Array.from({ length: 17 }, (_, k) => ({
        x: cx + r * Math.sin((k / 16) * Math.PI * 2),
        y: cy - r * Math.cos((k / 16) * Math.PI * 2),
      }));
    } else {
      // Cap: wide top with two legs, good at trapping things
      const half = between(30, 70);
      const leg = between(25, 60);
      points = [{ x: cx - half, y: cy + leg }, { x: cx - half, y: cy }, { x: cx + half, y: cy }, { x: cx + half, y: cy + leg }];
    }
    if (points.some((p) => p.x < 18 || p.x > 432 || p.y < 102)) continue;
    points = points.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }));
    let length = 0;
    for (let k = 1; k < points.length; k++) length += Math.hypot(points[k].x - points[k - 1].x, points[k].y - points[k - 1].y);
    const ink = length * getStrokeMaterial(MATERIALS[material]).inkMult;
    if (ink <= MAX_HINT_INK) list.push({ points, material, ink });
  }
  return list;
}

/** Cheapest line that works even when drawn slightly off, plus how often random lines win. */
export function solve(level, rand) {
  const winners = [];
  let tries = 0;
  for (const c of makeCandidates(level, rand)) {
    if (tries >= ENOUGH_TRIES && winners.length) break;
    tries += 1;
    const attempt = { ...level, hint: c.points, hintMaterial: MATERIALS[c.material], inkBudget: 440 };
    if (tryHint(attempt, 0, { stopWhenStill: true }) === 'win') winners.push({ ...c, attempt });
  }
  winners.sort((a, b) => a.ink - b.ink);
  const best = winners.find(({ attempt }) => tryHint(attempt, 12) === 'win' || tryHint(attempt, -12) === 'win');
  return best && { points: best.points, material: best.material, winRate: winners.length / tries };
}

export function hasOverlap(level) {
  // Nothing may start inside something else
  const physics = createPhysicsWorld();
  physics.loadLevel({ ...level, veggies: [], eggs: [], bombs: [], crates: [], weights: [] });
  const round = [...level.veggies.map((v) => ({ ...v, r: v.type === 'pumpkin' ? 38 : 22 })), ...(level.eggs || []).map((e) => ({ ...e, r: 18 })), ...(level.bombs || []).map((b) => ({ ...b, r: 20 })), ...(level.crates || []).map((c) => ({ ...c, r: 23 })), ...(level.weights || [])];
  return round.some((o, i) => o.x < o.r + 4 || o.x > 446 - o.r
    || physics.getBlockReason(o.x, o.y, o.r - 2) === 'object'
    || round.some((p, j) => j > i && Math.hypot(o.x - p.x, o.y - p.y) < o.r + p.r - 2));
}

/** Imports src/levels.js with the given data files blanked, then restores them. */
export async function loadLevelsWithout(blanks) {
  const saved = blanks.map(([file]) => [file, readFileSync(file, 'utf8')]);
  try {
    for (const [file, text] of blanks) writeFileSync(file, text);
    return await import('../src/levels.js');
  } finally {
    for (const [file, text] of saved) writeFileSync(file, text);
  }
}

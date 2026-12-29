/**
 * Rebuilds src/generated-levels.js.
 *
 *   npm run generate:levels, then npm run tune:levels
 *
 * Replaces repeated layouts and boss levels with seeded ones from
 * src/level-builder.js, and decides which levels can have lively veggies.
 * A layout is only kept when nothing happens by itself and a found line clears
 * it with room for error. The result is deterministic.
 */
import os from 'node:os';
import { writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { buildLayout, placeCoin, isBossTemplate, TEMPLATE_IDS } from '../src/level-builder.js';
import { LIVELY } from '../src/physics.js';
import { IDLE_SECONDS, checkLevel, createGame, simulate } from './level-sim.mjs';
import {
  DEBUT, DIFFICULTY_FILE, GENERATED_FILE, NO_DIFFICULTY, NO_GENERATED,
  hasOverlap, livelyMask, loadLevelsWithout, seededRandom, signature, solve,
} from './level-search.mjs';

const EARLY_SLOTS = [4, 7];

function targetWinRate(id) {
  const step = (id - 1) % 10;
  if (step <= 1) return [0.15, 0.85];
  if (step === 8) return [0.02, 0.3];
  return [0.04, 0.6];
}

function generateLevel({ id, templates, style, salt }) {
  const [minRate, maxRate] = targetWinRate(id);
  for (let attempt = 0; attempt < 30; attempt++) {
    // Relax the difficulty target if this slot proves stubborn
    const relax = attempt > 6;
    const seed = id * 1000 + salt * 100 + attempt;
    const rand = seededRandom(seed);
    const template = templates[Math.floor(rand() * templates.length)];
    const layout = buildLayout(template, seed, style);
    const level = { id, ...layout };
    if (hasOverlap(level)) continue;
    level.lively = livelyMask(level, id, (type) => type !== 'onion' || rand() < 0.5);
    if (simulate(createGame(level), IDLE_SECONDS)) continue;
    const found = solve(level, rand);
    if (!found || (!relax && (found.winRate < minRate || found.winRate > maxRate))) continue;
    return {
      entry: [id, template, seed, found.material, level.lively, ...found.points.flatMap((p) => [p.x, p.y])],
      signature: signature(level),
    };
  }
  return { entry: null, id };
}

/** Largest set of personalities the level's own hint still beats. */
function findLively(level) {
  const full = livelyMask(level, level.id);
  if (!full) return 0;
  const subsets = [full, full & ~LIVELY.peel, full & ~LIVELY.runner, full & ~LIVELY.blast, LIVELY.blast, LIVELY.runner, LIVELY.peel]
    .filter((m, i, all) => m && (m & full) === m && all.indexOf(m) === i);
  for (const lively of subsets) {
    const result = checkLevel({ ...level, lively });
    if (!result.idle && result.hint === 'win') return lively;
  }
  return 0;
}

function profileTemplate({ template }) {
  const row = { template, overlap: 0, idle: 0, unsolved: 0, rates: [] };
  const start = performance.now();
  for (let seed = 1; seed <= 12; seed++) {
    const level = { id: 500, ...buildLayout(template, seed * 7919, 'wood') };
    level.lively = livelyMask(level, 500);
    if (hasOverlap(level)) row.overlap += 1;
    else if (simulate(createGame(level), IDLE_SECONDS)) row.idle += 1;
    else {
      const found = solve(level, seededRandom(seed));
      if (found) row.rates.push(+found.winRate.toFixed(2));
      else row.unsolved += 1;
    }
  }
  row.msPerSeed = Math.round((performance.now() - start) / 12);
  return row;
}

function runPool(kind, jobs) {
  const count = Math.max(1, Math.min(8, Math.floor((os.cpus().length * 2) / 3)));
  const shards = Array.from({ length: count }, (_, k) => jobs.filter((_, i) => i % count === k));
  return Promise.all(shards.map((shard) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { kind, jobs: shard } });
    worker.once('message', resolve);
    worker.once('error', reject);
  }))).then((parts) => parts.flat());
}

async function main() {
  // The hand-made levels on their own, in their original order
  const { LEVELS, WORLDS } = await loadLevelsWithout([[GENERATED_FILE, NO_GENERATED], [DIFFICULTY_FILE, NO_DIFFICULTY]]);

  const seen = new Set();
  const jobs = [];
  for (const level of LEVELS) {
    const key = signature(level);
    const { id } = level;
    const early = id <= 200 && id >= DEBUT.rope && EARLY_SLOTS.includes(id % 10);
    if (level.isBoss || early || (id > 200 && seen.has(key))) {
      const debut = Object.keys(DEBUT).find((t) => DEBUT[t] === id);
      const pool = TEMPLATE_IDS.filter((t) => isBossTemplate(t) === !!level.isBoss);
      const unlocked = pool.filter((t) => level.isBoss || DEBUT[t] <= id);
      const bossPool = id === 10 ? ['bossGuard'] : id < DEBUT.glass ? ['bossGuard', 'bossBomb', 'bossRope'] : unlocked;
      jobs.push({ id, style: WORLDS[level.world].material || 'wood', salt: 0, templates: debut ? [debut] : level.isBoss ? bossPool : unlocked });
    } else {
      seen.add(key);
    }
  }

  const entries = [];
  const failed = [];
  let queue = jobs;
  for (let round = 0; queue.length && round < 6; round++) {
    const results = (await runPool('generate', queue)).sort((a, b) => (a.entry?.[0] ?? a.id) - (b.entry?.[0] ?? b.id));
    const retry = [];
    for (const r of results) {
      const id = r.entry?.[0] ?? r.id;
      if (r.entry && !seen.has(r.signature)) {
        seen.add(r.signature);
        entries.push(r.entry);
      } else {
        retry.push({ ...jobs.find((j) => j.id === id), salt: round + 1 });
      }
    }
    queue = retry;
  }
  failed.push(...queue.map((j) => j.id));

  const replaced = new Set(entries.map((e) => e[0]));
  const lively = await runPool('lively', LEVELS.filter((l) => !replaced.has(l.id)));
  const livelyMap = Object.fromEntries(lively.filter(([, mask]) => mask).sort((a, b) => a[0] - b[0]));

  entries.sort((a, b) => a[0] - b[0]);
  writeFileSync(GENERATED_FILE, [
    '// Written by scripts/generate-levels.mjs. Do not edit by hand.',
    '// [level, template, seed, hint material, lively flags, hint x, y, x, y, ...]',
    `export const GENERATED = [\n${entries.map((e) => `  ${JSON.stringify(e)},`).join('\n')}\n];`,
    '',
    '// Hand-made levels whose veggies can be lively: level -> flags',
    `export const LIVELY_LEVELS = ${JSON.stringify(livelyMap)};`,
    '',
  ].join('\n'));

  const tally = {};
  for (const e of entries) tally[e[1]] = (tally[e[1]] || 0) + 1;
  console.log(`Generated ${entries.length} of ${jobs.length} levels`, tally);
  console.log(`Lively hand-made levels: ${Object.keys(livelyMap).length}`);
  console.log(`Distinct layouts: ${seen.size}`);
  if (failed.length) console.log(`Kept the original for: ${failed.join(', ')}`);
}

if (isMainThread && process.argv.includes('--profile')) {
  // How often each template yields a usable level, and what random lines win
  const jobs = TEMPLATE_IDS.map((template) => ({ template }));
  const rows = await runPool('profile', jobs);
  for (const row of rows.sort((a, b) => a.template.localeCompare(b.template))) console.log(JSON.stringify(row));
} else if (isMainThread) {
  await main();
} else {
  const { kind, jobs } = workerData;
  const tasks = { generate: generateLevel, profile: profileTemplate, lively: (l) => [l.id, findLively(l)] };
  parentPort.postMessage(jobs.map(tasks[kind]));
}

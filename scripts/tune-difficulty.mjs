/**
 * Fits the levels to a rising difficulty curve.
 *
 *   npm run tune:levels                 measure, reorder, refit; writes src/difficulty.js
 *                                       and swaps misfits in src/generated-levels.js
 *   npm run tune:levels -- --polish     only the last step: re-test, nudge the ink of outliers
 *   npm run check:difficulty            report how often the bot wins, change nothing
 *   npm run check:difficulty -- 30      the same with 30 plays per level
 *
 * Difficulty is the share of games that the bot in level-bot.mjs wins.
 */
import os from 'node:os';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { buildLayout, isBossTemplate, TEMPLATE_IDS } from '../src/level-builder.js';
import { IDLE_SECONDS, createGame, simulate } from './level-sim.mjs';
import { MAX_INK, hintInk, playOnce } from './level-bot.mjs';
import {
  DEBUT, DIFFICULTY_FILE, GENERATED_FILE, MATERIALS, NO_DIFFICULTY,
  hasOverlap, livelyMask, loadLevelsWithout, seededRandom, signature, solve,
} from './level-search.mjs';

const PLAYS = 24;
const POLISH_PLAYS = 48;
const TOLERANCE = 0.12;
const TRIES = 14;
const FIRST_REPLACEABLE = 14; // the opening levels teach the basics
const FIRST_REORDERED_WORLD = 8; // by then every mechanic has been introduced
// How each ten rises: easy start, a breather in the middle, then a climb to the boss
const WAVE = [0.12, 0.08, 0.03, -0.01, -0.04, 0.05, -0.03, -0.08, -0.13, -0.2];

export function targetFor(id) {
  if (Object.values(DEBUT).includes(id)) return 0.92;
  const base = 0.95 - 0.37 * (1 - Math.exp(-id / 300));
  return Math.min(0.97, base + WAVE[(id - 1) % 10]);
}

const random = (seed) => {
  const next = seededRandom(seed);
  for (let i = 0; i < 5; i++) next();
  return next;
};

function winRate(level, ink, plays, seed) {
  const rand = random(seed);
  let wins = 0;
  for (let i = 0; i < plays; i++) if (playOnce(level, rand, ink).result === 'win') wins += 1;
  return wins / plays;
}

/** Enough to trace the hint with room to spare; bosses give less room. */
function leastInk(level, slot) {
  const [slack, extra] = slot % 10 === 0 ? [1.18, 15] : [1.3, 25];
  return Math.max(120, Math.ceil(hintInk(level) * slack + extra));
}

/** Searches for the budget whose win rate comes closest to the target. */
function fitInk(level, slot, target, seed) {
  let best = null;
  const at = (ink) => {
    const rate = winRate(level, ink, PLAYS, seed);
    const miss = Math.abs(rate - target);
    if (!best || miss < best.miss - 1e-9) best = { ink, rate, miss };
    return rate;
  };
  let low = leastInk(level, slot);
  let high = Math.max(low, MAX_INK);
  if (at(low) >= target || at(high) <= target) return best;
  for (let i = 0; i < 4 && best.miss > 0.03; i++) {
    const middle = Math.round((low + high) / 2);
    if (at(middle) < target) low = middle;
    else high = middle;
  }
  return best;
}

function findReplacement({ id, target, templates, style, salt }) {
  const found = [];
  for (let attempt = 0; attempt < TRIES; attempt++) {
    const seed = id * 1000 + 500 + salt * 100 + attempt;
    const rand = seededRandom(seed);
    const template = templates[Math.floor(rand() * templates.length)];
    const level = { id, ...buildLayout(template, seed, style) };
    if (hasOverlap(level)) continue;
    level.lively = livelyMask(level, id, (type) => type !== 'onion' || rand() < 0.5);
    if (simulate(createGame(level), IDLE_SECONDS)) continue;
    const hint = solve(level, rand);
    if (!hint) continue;
    level.hint = hint.points;
    level.hintMaterial = MATERIALS[hint.material];
    // A quick look first; most misfits show in a few games
    if (winRate(level, leastInk(level, id), 10, seed) > target + 0.25) continue;
    const fit = fitInk(level, id, target, seed + 7);
    found.push({
      entry: [id, template, seed, hint.material, level.lively, ...hint.points.flatMap((p) => [p.x, p.y])],
      signature: signature(level), hintInk: hintInk(level), ...fit,
    });
    if (fit.miss <= 0.06) break;
  }
  return { id, found: found.sort((a, b) => a.miss - b.miss) };
}

const TASKS = {
  measure: ({ level }) => ({
    id: level.id,
    ease: winRate(level, leastInk(level, level.id), 14, level.id * 7919) + winRate(level, MAX_INK, 14, level.id * 7919),
  }),
  fit: ({ level, slot, target }) => ({ slot, hintInk: hintInk(level), ...fitInk(level, slot, target, slot * 7919 + 1) }),
  replace: findReplacement,
  polish: polishInk,
  report: ({ level, plays, seed = 3 }) => {
    const rand = random(level.id * 104729 + seed);
    const row = { id: level.id, wins: 0, three: 0, lost: {} };
    for (let i = 0; i < plays; i++) {
      const { result, used } = playOnce(level, rand);
      if (result === 'win') {
        row.wins += 1;
        if (level.inkBudget - used >= level.star3) row.three += 1;
      } else row.lost[result] = (row.lost[result] || 0) + 1;
    }
    return { ...row, rate: row.wins / plays };
  },
};

function runPool(kind, jobs) {
  // Leave a third of the cores free so the machine stays responsive.
  const count = Math.min(jobs.length, Math.max(1, Math.min(Number(process.env.WORKERS) || 8, Math.floor((os.cpus().length * 2) / 3))));
  const results = [];
  let next = 0;
  return Promise.all(Array.from({ length: count }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url));
    const feed = () => {
      if (next < jobs.length) worker.postMessage({ kind, job: jobs[next++] });
      else resolve(worker.terminate());
    };
    worker.on('message', (r) => {
      results.push(r);
      feed();
    });
    worker.once('error', reject);
    feed();
  }))).then(() => results);
}

/** Walks one level's ink up or down until a longer test agrees with the target. */
function polishInk({ level, target }) {
  const { id } = level;
  const seed = id * 6151 + 17;
  const least = leastInk(level, id);
  const first = { ink: level.inkBudget, rate: winRate(level, level.inkBudget, POLISH_PLAYS, seed) };
  let best = first;
  const step = first.rate < target ? 1.15 : 1 / 1.15;
  for (let i = 0, ink = first.ink; i < 6 && Math.abs(best.rate - target) > 0.08; i++) {
    ink = Math.round(Math.max(least, Math.min(MAX_INK, ink * step)));
    const rate = winRate(level, ink, POLISH_PLAYS, seed);
    if (Math.abs(rate - target) < Math.abs(best.rate - target)) best = { ink, rate };
    if (ink === least || ink === MAX_INK || (step > 1 ? rate >= target : rate <= target)) break;
  }
  return { id, ink: best.ink, hintInk: hintInk(level), changed: best !== first };
}

/** Stars reward finishing close to the hint's ink; the allowance tightens over time. */
function stars(ink, cost, id) {
  const allowed = Math.min(cost * (1.65 - 0.35 * Math.min(1, id / 500)) + 15, Math.max(cost * 1.12 + 10, ink * 0.8));
  const star3 = Math.max(15, Math.round(ink - allowed));
  return [Math.round(ink), star3, Math.max(8, Math.round(star3 * 0.5))];
}

async function tune() {
  const { LEVELS, WORLDS } = await loadLevelsWithout([[DIFFICULTY_FILE, NO_DIFFICULTY]]);
  const { GENERATED, LIVELY_LEVELS } = await import('../src/generated-levels.js');
  const debuts = new Set(Object.values(DEBUT));
  const ease = new Map((await runPool('measure', LEVELS.map((level) => ({ level })))).map((r) => [r.id, r.ease]));
  console.log('Measured every level');

  // Within a world, the harder a level is by nature, the later it comes
  const order = {};
  for (let world = FIRST_REORDERED_WORLD; world < WORLDS.length; world++) {
    const slots = Array.from({ length: 9 }, (_, i) => world * 10 + i + 1);
    const sources = [...slots].sort((a, b) => ease.get(b) - ease.get(a) || a - b);
    [...slots].sort((a, b) => targetFor(b) - targetFor(a)).forEach((slot, i) => {
      if (slot !== sources[i]) order[slot] = sources[i];
    });
  }

  const levelAt = (slot) => LEVELS[(order[slot] ?? slot) - 1];
  const fits = new Map((await runPool('fit', LEVELS.map(({ id: slot }) => ({ slot, level: levelAt(slot), target: targetFor(slot) }))))
    .map((f) => [f.slot, f]));
  const jobs = [];
  for (let slot = 1; slot <= LEVELS.length; slot++) {
    const fit = fits.get(slot);
    if (fit.miss <= TOLERANCE || slot < FIRST_REPLACEABLE) continue;
    const boss = slot % 10 === 0;
    const debut = Object.keys(DEBUT).find((t) => DEBUT[t] === slot);
    const bossPool = slot < DEBUT.glass ? ['bossGuard', 'bossBomb', 'bossRope'] : TEMPLATE_IDS.filter(isBossTemplate);
    const pool = boss ? bossPool : TEMPLATE_IDS.filter((t) => !isBossTemplate(t) && DEBUT[t] < slot);
    jobs.push({ id: slot, target: targetFor(slot), templates: debut ? [debut] : pool, style: WORLDS[Math.floor((slot - 1) / 10)].material || 'wood', salt: 0 });
  }
  console.log(`Reordered ${Object.keys(order).length}, ink alone does not fit ${jobs.length}`);

  const rows = new Map(GENERATED.map((g) => [g[0], g]));
  const lively = { ...LIVELY_LEVELS };
  const seen = new Set(LEVELS.map(signature));
  let replaced = 0;
  for (const { id: slot, found } of (await runPool('replace', jobs)).sort((a, b) => a.id - b.id)) {
    const pick = found.find((f) => !seen.has(f.signature));
    if (!pick || pick.miss >= fits.get(slot).miss) continue;
    // The slot's old level is dropped; the new one takes over its source number
    const source = order[slot] ?? slot;
    seen.add(pick.signature);
    rows.set(source, [source, ...pick.entry.slice(1)]);
    delete lively[source];
    fits.set(slot, pick);
    replaced += 1;
  }
  console.log(`Replaced ${replaced}`);

  const text = readFileSync(GENERATED_FILE, 'utf8');
  const head = text.slice(0, text.indexOf('export const GENERATED'));
  const list = [...rows.values()].sort((a, b) => a[0] - b[0]).map((e) => `  ${JSON.stringify(e)},`).join('\n');
  writeFileSync(GENERATED_FILE, `${head}export const GENERATED = [\n${list}\n];\n\n// Hand-made levels whose veggies can be lively: level -> flags\nexport const LIVELY_LEVELS = ${JSON.stringify(lively)};\n`);
  writeDifficulty(order, [...fits].sort((a, b) => a[0] - b[0]).map(([slot, f]) => stars(f.ink, f.hintInk, slot)));
}

function writeDifficulty(order, tuning) {
  writeFileSync(DIFFICULTY_FILE, [
    '// Written by scripts/tune-difficulty.mjs. Do not edit by hand.',
    '// Levels that trade places within their world: slot -> original level',
    `export const ORDER = ${JSON.stringify(order)};`,
    '',
    '// Per level: [ink, ink left for 3 stars, ink left for 2 stars]',
    `export const TUNING = [\n${tuning.map((t) => `  ${JSON.stringify(t)},`).join('\n')}\n];`,
    '',
  ].join('\n'));
}

/** Second opinion with new dice: levels that only looked right by luck get their ink adjusted. */
async function polish() {
  const { LEVELS } = await import('../src/levels.js');
  const { ORDER, TUNING } = await import('../src/difficulty.js');
  const rows = await runPool('report', LEVELS.map((level) => ({ level, plays: PLAYS, seed: 5 })));
  const off = rows.filter((r) => Math.abs(r.rate - targetFor(r.id)) > 0.18);
  const tuning = [...TUNING];
  const fixes = (await runPool('polish', off.map((r) => ({ level: LEVELS[r.id - 1], target: targetFor(r.id) })))).filter((f) => f.changed);
  for (const f of fixes) tuning[f.id - 1] = stars(f.ink, f.hintInk, f.id);
  writeDifficulty(ORDER, tuning);
  console.log(`Polished ${fixes.length} of ${off.length} doubtful levels`);
}

async function report(plays, jsonFile) {
  const { LEVELS } = await import('../src/levels.js');
  const rows = (await runPool('report', LEVELS.map((level) => ({ level, plays })))).sort((a, b) => a.id - b.id);
  if (jsonFile) writeFileSync(jsonFile, JSON.stringify(rows));
  const mean = (list, f) => list.reduce((s, r) => s + f(r), 0) / list.length;
  const show = (name, list) => console.log(name.padEnd(10), `win ${(100 * mean(list, (r) => r.rate)).toFixed(0)}%`.padEnd(9),
    `target ${(100 * mean(list, (r) => targetFor(r.id))).toFixed(0)}%`, ` 3 stars ${(100 * mean(list, (r) => r.three / plays)).toFixed(0)}%`);
  for (let i = 0; i < rows.length; i += 100) show(`${i + 1}-${i + 100}`, rows.slice(i, i + 100));
  for (let k = 1; k <= 10; k++) show(k === 10 ? 'bosses' : `${k}. in ten`, rows.filter((r) => (r.id - 1) % 10 === k - 1));
  const off = rows.filter((r) => Math.abs(r.rate - targetFor(r.id)) > 0.3);
  console.log(`More than 30 points off: ${off.length}`, off.map((r) => `${r.id}:${Math.round(r.rate * 100)}/${Math.round(targetFor(r.id) * 100)}`).join(' '));
}

if (!isMainThread) {
  parentPort.on('message', ({ kind, job }) => parentPort.postMessage(TASKS[kind](job)));
} else if (process.argv.includes('--report')) {
  const args = process.argv.slice(2).filter((a) => a !== '--report');
  await report(Number(args[0]) || 12, args[1]);
} else {
  if (!process.argv.includes('--polish')) await tune();
  // A new process, so the files just written are the ones that load
  if (process.argv.includes('--polish')) await polish();
  else execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--polish'], { stdio: 'inherit' });
}

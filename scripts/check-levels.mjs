/**
 * Plays every level through the real physics engine and reports broken ones.
 *
 *   npm run check:levels              all levels
 *   npm run check:levels -- 1-50      a range
 *   npm run check:levels -- 11,25,40  specific levels
 *   npm run check:levels -- --json    machine-readable output
 *
 * Checks:
 *   1. Frame rate: the same drop gives the same impact at 30-144 fps.
 *   2. Untouched:  a level must not win or lose by itself within 10 seconds.
 *   3. Hint:       tracing the hint as one stroke must clear the level
 *                  (exact, or shifted 12px left/right to allow for aiming).
 *
 * Exits 1 if anything fails. Reads level data only; never changes it.
 */
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createPhysicsWorld, FIXED_STEP } from '../src/physics.js';
import { checkLevel } from './level-sim.mjs';
import { LEVELS } from '../src/levels.js';

function impactAtFps(fps) {
  let impact = null;
  const physics = createPhysicsWorld({
    onVeggieSmash: (v, source, point, rel) => {
      impact ??= rel;
    },
  });
  physics.loadLevel({
    platforms: [{ x: 225, y: 615, w: 290, h: 26 }],
    veggies: [{ type: 'tomato', x: 225, y: 578 }],
  });
  // Drop at the same simulated time at every rate.
  for (let i = 0; i < 30; i++) physics.step(FIXED_STEP);
  physics.createStrokeBody([{ x: 170, y: 265 }, { x: 280, y: 265 }]);
  let frames = 0;
  while (impact === null && frames < fps * 4) {
    physics.step(1 / fps);
    frames += 1;
  }
  return { fps, impact, seconds: frames / fps };
}

function parseIds(args) {
  const known = new Set(LEVELS.map((l) => l.id));
  if (args.length === 0) return [...known];
  const ids = new Set();
  for (const part of args.join(',').split(',').filter(Boolean)) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!match) throw new Error(`Not a level or range: "${part}"`);
    const from = Number(match[1]);
    const to = Number(match[2] ?? from);
    for (let id = from; id <= to; id++) if (known.has(id)) ids.add(id);
  }
  if (ids.size === 0) throw new Error('No matching levels.');
  return [...ids];
}

function runWorker(ids) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { ids } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', (code) => reject(new Error(`Worker stopped early (exit ${code})`)));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes('--json');
  const ids = parseIds(args.filter((a) => a !== '--json'));

  const rates = [30, 60, 90, 120, 144].map(impactAtFps);
  const base = rates.find((r) => r.fps === 60);
  const rateOk = rates.every(
    (r) => r.impact !== null && Math.abs(r.impact - base.impact) < 1e-6 && Math.abs(r.seconds - base.seconds) < 0.05
  );

  // Leave a third of the cores free so the machine stays responsive.
  const count = Math.max(1, Math.min(8, Math.floor((os.cpus().length * 2) / 3), ids.length));
  const shards = Array.from({ length: count }, (_, k) => ids.filter((_, i) => i % count === k));
  const results = (await Promise.all(shards.map(runWorker))).flat().sort((a, b) => a.id - b.id);

  const selfWins = results.filter((r) => r.idle === 'win');
  const selfLosses = results.filter((r) => r.idle && r.idle !== 'win');
  const badHints = results.filter((r) => r.hint !== 'win');
  const ok = rateOk && !selfWins.length && !selfLosses.length && !badHints.length;

  if (json) {
    console.log(JSON.stringify({ ok, rateOk, rates, results }, null, 2));
  } else {
    const list = (rows) => (rows.length ? `\n    ${rows.map((r) => r.id).join(', ')}` : '');
    console.log(`Checked ${results.length} levels\n`);
    console.log(`${rateOk ? 'PASS' : 'FAIL'}  Same impact at every frame rate`);
    for (const r of rates) {
      console.log(`    ${String(r.fps).padStart(3)} fps: ${r.impact?.toFixed(2) ?? 'no hit'} after ${r.seconds.toFixed(2)}s`);
    }
    console.log(`${selfWins.length ? 'FAIL' : 'PASS'}  Win without playing: ${selfWins.length}${list(selfWins)}`);
    console.log(`${selfLosses.length ? 'FAIL' : 'PASS'}  Lose without playing: ${selfLosses.length}${list(selfLosses)}`);
    console.log(`${badHints.length ? 'FAIL' : 'PASS'}  Hint does not clear the level: ${badHints.length}${list(badHints)}`);
  }
  process.exitCode = ok ? 0 : 1;
}

if (isMainThread) {
  main().catch((err) => {
    console.error(err.message);
    process.exitCode = 2;
  });
} else {
  const wanted = new Set(workerData.ids);
  parentPort.postMessage(LEVELS.filter((l) => wanted.has(l.id)).map(checkLevel));
}

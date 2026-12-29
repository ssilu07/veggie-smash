/**
 * Confirms that repeating the same lines at the same steps repeats the run
 * exactly. The in-game replay depends on this.
 *
 *   npm run check:replay
 */
import { LEVELS } from '../src/levels.js';
import { createPhysicsWorld, FIXED_STEP } from '../src/physics.js';

const STEPS = 420;
const DRAW_AT = 47;

const log = [];
const physics = createPhysicsWorld({
  onBeforeStep: (step) => {
    if (step === DRAW_AT) physics.createStrokeBody(current.hint, 'steel', 0, current.hintMaterial);
  },
  onVeggieSmash: (v) => {
    log.push(`${physics.getStepCount()} ${v.type} ${v.body.position.x} ${v.body.position.y}`);
    physics.removeVeggie(v);
    // Scenery-only debris must not disturb the outcome
    if (addDebris) physics.spawnDebris({ x: 225, y: 300, vx: Math.random() * 200, vy: -100, w: 14, h: 10 });
  },
  onBombExplode: (b) => physics.triggerBombExplosion(b),
  onEggCrack: (e) => { e.cracked = true; },
});

let current;
let addDebris = false;
function run(level, debris) {
  current = level;
  addDebris = debris;
  log.length = 0;
  physics.loadLevel(level);
  for (let i = 0; i < STEPS; i++) physics.step(FIXED_STEP);
  return log.join('\n');
}

const sample = LEVELS.filter((l) => l.id % 9 === 0 || l.isBoss);
const broken = sample.filter((l) => run(l, false) !== run(l, true));
console.log(`${broken.length ? 'FAIL' : 'PASS'}  Replays match the original run: ${sample.length - broken.length}/${sample.length}`);
if (broken.length) console.log(`    ${broken.map((l) => l.id).join(', ')}`);
process.exitCode = broken.length ? 1 : 0;

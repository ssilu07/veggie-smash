import Matter from 'matter-js';

export const STAGE_W = 450;
export const STAGE_H = 800;
export const STROKE_WIDTH = 8;
export const STROKE_RADIUS = STROKE_WIDTH / 2;
export const STROKE_DENSITY = 0.0078;

// Physics always advances in steps of exactly this size. Matter velocities are
// per-step displacements, so impact thresholds only hold at one step length.
export const FIXED_STEP = 1 / 60;

export const STROKE_MATERIALS = {
  steel: {
    id: 'steel',
    label: 'STEEL',
    density: 0.0108,
    friction: 0.62,
    restitution: 0.15,
    inkMult: 1.0,
    widthScale: 1.0,
    overrideSkin: null,
  },
  anvil: {
    id: 'anvil',
    label: 'ANVIL',
    density: 0.0265,
    friction: 0.76,
    restitution: 0.05,
    inkMult: 1.6,
    widthScale: 1.14,
    overrideSkin: {
      id: 'tactical_anvil',
      base: '#2D3442',
      mid: '#151921',
      highlight: '#F5A623',
      outline: '#090B0F',
      glow: 'rgba(245, 166, 35, 0.45)',
      style: 'metal',
    },
  },
  bounce: {
    id: 'bounce',
    label: 'BOUNCE',
    density: 0.0044,
    friction: 0.22,
    restitution: 0.95,
    inkMult: 0.8,
    widthScale: 0.88,
    overrideSkin: {
      id: 'tactical_bounce',
      base: '#00E5B4',
      mid: '#009E82',
      highlight: '#B9FFF0',
      outline: '#091815',
      glow: 'rgba(0, 229, 180, 0.55)',
      style: 'neon',
    },
  },
};

export function getStrokeMaterial(id) {
  return STROKE_MATERIALS[id] || STROKE_MATERIALS.steel;
}

/**
 * Strict closed-loop circle detector for freehand player strokes.
 * Only snaps to a sphere when the drawing actually completes a full loop
 * and the ending touches/joins back near the starting point.
 */
export function detectClosedCircle(rawPoints) {
  if (!rawPoints || rawPoints.length < 12) return null;

  let pathLen = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
    if (i > 0) {
      pathLen += Math.hypot(p.x - rawPoints[i - 1].x, p.y - rawPoints[i - 1].y);
    }
  }
  if (pathLen < 86) return null;

  const bw = maxX - minX;
  const bh = maxY - minY;
  if (bw < 24 || bh < 24) return null;
  const aspect = Math.max(bw, bh) / Math.max(1, Math.min(bw, bh));
  if (aspect > 1.55) return null;

  // Use bounding-box center blended with centroid so uneven draw speed doesn't skew center
  let sumX = 0;
  let sumY = 0;
  for (const p of rawPoints) {
    sumX += p.x;
    sumY += p.y;
  }
  const cx = (sumX / rawPoints.length) * 0.4 + ((minX + maxX) * 0.5) * 0.6;
  const cy = (sumY / rawPoints.length) * 0.4 + ((minY + maxY) * 0.5) * 0.6;

  let sumR = 0;
  const radii = new Array(rawPoints.length);
  for (let i = 0; i < rawPoints.length; i++) {
    const r = Math.hypot(rawPoints[i].x - cx, rawPoints[i].y - cy);
    radii[i] = r;
    sumR += r;
  }
  const meanR = sumR / rawPoints.length;
  if (meanR < 14 || meanR > 88) return null;

  // End MUST actually meet/join near the starting point (strictly reject open arcs/halves)
  const first = rawPoints[0];
  const last = rawPoints[rawPoints.length - 1];
  const gapThreshold = Math.min(20, Math.max(11, meanR * 0.34));
  let endGap = Math.hypot(last.x - first.x, last.y - first.y);
  if (endGap > gapThreshold) {
    // Allow minor overshoot if one of the final few points touched the start point
    const tailStart = Math.max(Math.floor(rawPoints.length * 0.78), 3);
    let minTailDist = endGap;
    for (let i = tailStart; i < rawPoints.length; i++) {
      const d = Math.hypot(rawPoints[i].x - first.x, rawPoints[i].y - first.y);
      if (d < minTailDist) minTailDist = d;
    }
    if (minTailDist > gapThreshold) return null;
    endGap = minTailDist;
  }

  // Must actually trace ~full circumference (at least 86% of 2*PI*R)
  const circumference = Math.PI * 2 * meanR;
  if (pathLen < circumference * 0.86) return null;

  // Stricter radial circularity check
  let variance = 0;
  for (let i = 0; i < radii.length; i++) {
    const d = radii[i] - meanR;
    variance += d * d;
  }
  const stdDev = Math.sqrt(variance / radii.length);
  const cv = stdDev / meanR;
  if (cv > 0.25) return null;

  // Check continuous angular coverage AND verify all 4 quadrants + at least 7/8 octants visited
  let totalAngle = 0;
  const quadrants = [false, false, false, false];
  const octants = new Array(8).fill(false);
  for (let i = 0; i < rawPoints.length; i++) {
    const a = Math.atan2(rawPoints[i].y - cy, rawPoints[i].x - cx);
    const norm = a < 0 ? a + Math.PI * 2 : a;
    quadrants[Math.min(3, Math.floor((norm / (Math.PI * 2)) * 4))] = true;
    octants[Math.min(7, Math.floor((norm / (Math.PI * 2)) * 8))] = true;
    if (i > 0) {
      const a0 = Math.atan2(rawPoints[i - 1].y - cy, rawPoints[i - 1].x - cx);
      let da = a - a0;
      if (da > Math.PI) da -= Math.PI * 2;
      if (da < -Math.PI) da += Math.PI * 2;
      totalAngle += da;
    }
  }
  if (Math.abs(totalAngle) < Math.PI * 1.82) return null;
  if (!quadrants.every(Boolean)) return null;
  if (octants.filter(Boolean).length < 7) return null;

  const circularity = Math.max(0, Math.min(1, 1 - cv / 0.35));
  return {
    isCircle: true,
    cx,
    cy,
    radius: Math.max(15, Math.min(64, meanR)),
    circularity,
  };
}

const { Engine, World, Bodies, Body, Constraint, Events, Composite } = Matter;

// Debris is decoration: it lands on scenery but never touches gameplay bodies.
const CATEGORY_DEFAULT = 0x0001;
const CATEGORY_SCENERY = 0x0002;
const CATEGORY_DEBRIS = 0x0004;
const SCENERY_FILTER = { category: CATEGORY_DEFAULT | CATEGORY_SCENERY, mask: 0xffffffff, group: 0 };
const DEBRIS_FILTER = { category: CATEGORY_DEBRIS, mask: CATEGORY_SCENERY, group: 0 };
const MAX_DEBRIS = 44;

/** Bit flags for `level.lively`: which veggies show their personality. */
export const LIVELY = { runner: 1, peel: 2, blast: 4 };
const TRAITS = {
  tomato: { flag: LIVELY.runner, name: 'runner' },
  onion: { flag: LIVELY.peel, name: 'peel' },
  chili: { flag: LIVELY.blast, name: 'blast' },
};
export const VEGGIE_RADIUS = { tomato: 24, onion: 23, chili: 21, pumpkin: 38 };
const RUN_SPEED = 1.9;
const HURT_COOLDOWN = 0.32; // seconds between hits that can count on one veggie
const CHILI_BLAST_RADIUS = 105;
const FAN_WIDTH = 92;

/** The area a fan blows through, as a centred rectangle. */
export function getFanZone(f) {
  const half = 22 + f.range / 2;
  if (f.dir === 'up') return { x: f.x, y: f.y - half, w: FAN_WIDTH, h: f.range };
  const side = f.dir === 'left' ? -1 : 1;
  return { x: f.x + side * half, y: f.y, w: f.range, h: FAN_WIDTH };
}

function segmentsCross(a, b, c, d) {
  const side = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}

function distanceToSegment(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - dx * t, p.y - a.y - dy * t);
}

export function createPhysicsWorld(callbacks = {}) {
  const engine = Engine.create({
    positionIterations: 10,
    velocityIterations: 8,
    constraintIterations: 4,
  });
  engine.gravity.y = 1.18;

  const world = engine.world;
  const entities = {
    platforms: [],
    movingPlatforms: [],
    noDrawZones: [],
    jellies: [],
    seesaws: [],
    crates: [],
    veggies: [],
    eggs: [],
    pots: [],
    bombs: [],
    coins: [],
    strokes: [],
    debris: [],
    weights: [],
    fans: [],
    blades: [],
    sideWalls: [],
  };

  let pendingBlasts = [];
  let stepCount = 0;
  let simTime = 0;
  let accumulator = 0;
  let prevPoses = new Map(); // body -> pose before the latest fixed step
  let defaultMaterial = 'wood';

  function resolveSurfaceMaterial(metaA, metaB) {
    if (metaA?.kind === 'crate' || metaB?.kind === 'crate') return 'crate';
    const raw =
      (metaA?.kind === 'platform' || metaA?.kind === 'moving' ? metaA.style : null) ||
      (metaB?.kind === 'platform' || metaB?.kind === 'moving' ? metaB.style : null) ||
      defaultMaterial ||
      'wood';
    if (raw === 'grill' || raw === 'brass') return 'grill';
    if (raw === 'marble' || raw === 'ice') return 'marble';
    return 'wood';
  }

  // Invisible soft side guide walls far outside visible corners? Better: subtle side walls at edges
  // so veggies don't accidentally bounce horizontally out off-screen unless intended,
  // while open bottom lets eggs/veggies fall into the abyss.
  const leftWall = Bodies.rectangle(-18, STAGE_H / 2 - 80, 36, STAGE_H + 400, {
    isStatic: true,
    restitution: 0.25,
    friction: 0.25,
    label: 'boundary',
  });
  const rightWall = Bodies.rectangle(STAGE_W + 18, STAGE_H / 2 - 80, 36, STAGE_H + 400, {
    isStatic: true,
    restitution: 0.25,
    friction: 0.25,
    label: 'boundary',
  });
  entities.sideWalls.push(leftWall, rightWall);
  World.add(world, [leftWall, rightWall]);

  function getRootBody(body) {
    return body.parent && body.parent !== body ? body.parent : body;
  }

  function isHeavyImpactBody(meta) {
    return meta && (meta.kind === 'stroke' || meta.kind === 'crate' || meta.kind === 'bomb' || meta.kind === 'seesaw' || meta.kind === 'weight');
  }

  /** Average of the points where two bodies actually touch. */
  function getContactPoint(pair, bodyA, bodyB) {
    const count = pair.contactCount || 0;
    if (count === 0) {
      return { x: (bodyA.position.x + bodyB.position.x) / 2, y: (bodyA.position.y + bodyB.position.y) / 2 };
    }
    let x = 0;
    let y = 0;
    for (let i = 0; i < count; i++) {
      x += pair.contacts[i].vertex.x;
      y += pair.contacts[i].vertex.y;
    }
    return { x: x / count, y: y / count };
  }

  /** Closing speed at the contact point, so a swinging tip hits as hard as it looks. */
  function relativeSpeed(a, b, point) {
    const velocityAt = (body) => {
      const spin = body.isStatic ? 0 : body.angularVelocity;
      return {
        x: body.velocity.x - spin * (point.y - body.position.y),
        y: body.velocity.y + spin * (point.x - body.position.x),
      };
    };
    const va = velocityAt(a);
    const vb = velocityAt(b);
    return Math.hypot(va.x - vb.x, va.y - vb.y);
  }

  function handlePairCollision(pair, isActive = false) {
    const bodyA = getRootBody(pair.bodyA);
    const bodyB = getRootBody(pair.bodyB);
    const metaA = bodyA.plugin?.meta;
    const metaB = bodyB.plugin?.meta;

    if (!metaA && !metaB) return;
    if (metaA?.kind === 'debris' || metaB?.kind === 'debris') return;

    // Coin pickup sensor check
    if (metaA?.kind === 'coin' && !metaA.collected && metaB && metaB.kind !== 'platform') {
      collectCoin(metaA);
      return;
    }
    if (metaB?.kind === 'coin' && !metaB.collected && metaA && metaA.kind !== 'platform') {
      collectCoin(metaB);
      return;
    }

    // Soup pot sensor check
    if (metaA?.kind === 'potSensor' && metaB?.kind === 'veggie' && !metaB.smashed) {
      callbacks.onVeggieSoup?.(metaB, metaA.pot);
      return;
    }
    if (metaB?.kind === 'potSensor' && metaA?.kind === 'veggie' && !metaA.smashed) {
      callbacks.onVeggieSoup?.(metaA, metaB.pot);
      return;
    }

    const impactPoint = getContactPoint(pair, bodyA, bodyB);
    const rel = relativeSpeed(bodyA, bodyB, impactPoint);

    // Surface normal, oriented to point from B to A
    const n = pair.collision.normal;
    const facing = pair.collision.parentA === bodyA ? 1 : -1;
    const normalA = { x: n.x * facing, y: n.y * facing };
    const normalB = { x: -normalA.x, y: -normalA.y };

    // Soft bodies flatten when they land; platforms give a little under weight
    if (!isActive && rel > 1.3 && simTime > 0.3) {
      for (const [meta, other, body] of [[metaA, metaB, bodyA], [metaB, metaA, bodyB]]) {
        if (meta?.kind === 'veggie' || meta?.kind === 'egg') {
          meta.squashVel = Math.max(meta.squashVel || 0, Math.min(9, rel * 1.5));
        }
        if (other?.kind === 'platform' && !body.isStatic) {
          other.dipVel = Math.max(other.dipVel || 0, Math.min(90, rel * body.mass * 3.2));
        }
      }
    }

    // Blades cut whatever soft thing touches them
    for (const [blade, meta, normal] of [[metaA, metaB, normalB], [metaB, metaA, normalA]]) {
      if (blade?.kind !== 'blade') continue;
      if (meta?.kind === 'veggie' && !meta.smashed) {
        strikeVeggie(meta, 'blade', impactPoint, Math.max(rel, 5), normal, 3);
        return;
      }
      if (meta?.kind === 'egg' && !meta.cracked) {
        callbacks.onEggCrack?.(meta, impactPoint, normal);
        return;
      }
    }

    // Glass gives way under a solid hit
    if (!isActive && simTime > 0.38) {
      if (metaA?.glass && isHeavyImpactBody(metaB) && rel >= 3) breakGlass(metaA, impactPoint);
      if (metaB?.glass && isHeavyImpactBody(metaA) && rel >= 3) breakGlass(metaB, impactPoint);
    }

    // Jelly bounce feedback
    if (!isActive) {
      if (metaA?.kind === 'jelly' && bodyB && !bodyB.isStatic && rel > 1.2) {
        triggerJellyBounce(metaA, bodyB, Math.min(1, rel / 9));
      } else if (metaB?.kind === 'jelly' && bodyA && !bodyA.isStatic && rel > 1.2) {
        triggerJellyBounce(metaB, bodyA, Math.min(1, rel / 9));
      }
    }

    // Material pair-aware impact audio (single event per pair — zero double-thuds!)
    if (!isActive && rel > 1.55) {
      const aCrate = metaA?.kind === 'crate';
      const bCrate = metaB?.kind === 'crate';
      const aStroke = metaA?.kind === 'stroke';
      const bStroke = metaB?.kind === 'stroke';
      const aSolid = aStroke || aCrate || metaA?.kind === 'seesaw';
      const bSolid = bStroke || bCrate || metaB?.kind === 'seesaw';
      const intensity = Math.min(1, Math.max(0.16, rel / 8.8));

      // Visual elastic feedback for BOUNCE player drawings
      if (aStroke && metaA.materialId === 'bounce' && !bodyB.isStatic && rel > 1.1) {
        metaA.bounceFlash = 1;
        callbacks.onBounceStrokeHit?.(metaA, bodyB, intensity, impactPoint);
      } else if (bStroke && metaB.materialId === 'bounce' && !bodyA.isStatic && rel > 1.1) {
        metaB.bounceFlash = 1;
        callbacks.onBounceStrokeHit?.(metaB, bodyA, intensity, impactPoint);
      }

      // Resolve both stroke material and surface material for pair-aware synthesis
      const strokeMat = aStroke && bStroke
        ? (metaA.materialId === 'anvil' || metaB.materialId === 'anvil'
          ? 'anvil'
          : metaA.materialId === 'bounce' || metaB.materialId === 'bounce'
            ? 'bounce'
            : metaA.materialId)
        : (aStroke ? metaA.materialId : bStroke ? metaB.materialId : null);
      const surfaceMat = resolveSurfaceMaterial(metaA, metaB);

      if (callbacks.onMaterialImpact && (aSolid || bSolid || strokeMat)) {
        callbacks.onMaterialImpact(strokeMat, surfaceMat, intensity, impactPoint);
      } else if (strokeMat && callbacks.onStrokeMaterialHit) {
        callbacks.onStrokeMaterialHit(strokeMat, intensity, impactPoint, surfaceMat);
      } else if (aCrate || bCrate) {
        callbacks.onCrateClatter?.(intensity, impactPoint);
      } else if (aSolid || bSolid) {
        if (callbacks.onMaterialThud) {
          callbacks.onMaterialThud(surfaceMat, intensity, impactPoint);
        } else {
          callbacks.onWoodThud?.(intensity, impactPoint);
        }
      }
    }

    // Multi-stage crate damage & shatter
    if (!isActive && simTime > 0.38) {
      if (metaA?.kind === 'crate' && !metaA.shattered && rel >= 3.5 && isHeavyImpactBody(metaB)) {
        damageCrate(metaA, rel >= 6.4 || (metaB?.kind === 'stroke' && metaB.materialId === 'anvil') ? 2 : 1, impactPoint, normalA);
      }
      if (metaB?.kind === 'crate' && !metaB.shattered && rel >= 3.5 && isHeavyImpactBody(metaA)) {
        damageCrate(metaB, rel >= 6.4 || (metaA?.kind === 'stroke' && metaA.materialId === 'anvil') ? 2 : 1, impactPoint, normalB);
      }
    }

    // Bomb detonation check (uses 0.12s pre-blast fuse warning, immune to spawn settle)
    if (simTime > 0.38) {
      if (metaA?.kind === 'bomb' && !metaA.exploded && !metaA.armed) {
        const thresh = isHeavyImpactBody(metaB) ? 3.0 : 3.7;
        if (rel >= thresh) {
          armBomb(metaA, 0.12);
        }
      }
      if (metaB?.kind === 'bomb' && !metaB.exploded && !metaB.armed) {
        const thresh = isHeavyImpactBody(metaA) ? 3.0 : 3.7;
        if (rel >= thresh) {
          armBomb(metaB, 0.12);
        }
      }
    }

    // Egg hairline crack warning & shatter check (fragile good character)
    if (metaA?.kind === 'egg' && !metaA.cracked) {
      const thresh = isActive ? 2.4 : (isHeavyImpactBody(metaB) ? 2.0 : 2.55);
      if (rel >= thresh) {
        callbacks.onEggCrack?.(metaA, impactPoint, normalA);
      } else if (!isActive && !metaA.hairlineCracked && rel >= 1.15 && simTime > 0.3) {
        metaA.hairlineCracked = true;
        metaA.wobble = 0.85;
        callbacks.onEggWarn?.(metaA, impactPoint);
      } else if (isActive && metaB?.kind === 'stroke') {
        // Gentle crush check if heavy stroke presses down on egg
        const strokeMass = bodyB.mass || 1;
        if (strokeMass > 1.2 && bodyB.position.y < bodyA.position.y - 6 && Math.abs(bodyB.velocity.y) < 0.8) {
          metaA.crushTimer = (metaA.crushTimer || 0) + 1;
          if (metaA.crushTimer === 12 && !metaA.hairlineCracked) {
            metaA.hairlineCracked = true;
            callbacks.onEggWarn?.(metaA, impactPoint);
          }
          if (metaA.crushTimer > 28) {
            callbacks.onEggCrack?.(metaA, impactPoint, normalA);
          }
        }
      }
    }
    if (metaB?.kind === 'egg' && !metaB.cracked) {
      const thresh = isActive ? 2.4 : (isHeavyImpactBody(metaA) ? 2.0 : 2.55);
      if (rel >= thresh) {
        callbacks.onEggCrack?.(metaB, impactPoint, normalB);
      } else if (!isActive && !metaB.hairlineCracked && rel >= 1.15 && simTime > 0.3) {
        metaB.hairlineCracked = true;
        metaB.wobble = 0.85;
        callbacks.onEggWarn?.(metaB, impactPoint);
      } else if (isActive && metaA?.kind === 'stroke') {
        const strokeMass = bodyA.mass || 1;
        if (strokeMass > 1.2 && bodyA.position.y < bodyB.position.y - 6 && Math.abs(bodyA.velocity.y) < 0.8) {
          metaB.crushTimer = (metaB.crushTimer || 0) + 1;
          if (metaB.crushTimer === 12 && !metaB.hairlineCracked) {
            metaB.hairlineCracked = true;
            callbacks.onEggWarn?.(metaB, impactPoint);
          }
          if (metaB.crushTimer > 28) {
            callbacks.onEggCrack?.(metaB, impactPoint, normalB);
          }
        }
      }
    }

    // Veggie smash check (both collisionStart and collisionActive for pinning/crushing)
    if (metaA?.kind === 'veggie' && !metaA.smashed) {
      checkVeggieHit(metaA, bodyA, metaB, bodyB, rel, isActive, impactPoint, normalA);
    }
    if (metaB?.kind === 'veggie' && !metaB.smashed) {
      checkVeggieHit(metaB, bodyB, metaA, bodyA, rel, isActive, impactPoint, normalB);
    }
  }

  function breakGlass(pane, impactPoint) {
    if (pane.broken) return;
    pane.broken = true;
    World.remove(world, pane.body);
    callbacks.onGlassBreak?.(pane, impactPoint);
  }

  /** Every hit hard enough to smash goes through here; tough veggies survive the first ones. */
  function strikeVeggie(veggie, source, impactPoint, rel, normal, damage = 1) {
    if (veggie.smashed || simTime < (veggie.safeUntil || 0)) return;
    veggie.hp -= damage;
    if (veggie.hp <= 0) {
      callbacks.onVeggieSmash?.(veggie, source, impactPoint, rel, normal);
      return;
    }
    veggie.safeUntil = simTime + HURT_COOLDOWN;
    veggie.crushAccum = 0;
    veggie.hitFlash = 0.09;
    veggie.wobble = 1;
    callbacks.onVeggieHurt?.(veggie, impactPoint, normal);
  }

  /** A popped chili shoves its neighbours and lights any bomb it reaches. */
  function chiliBlast({ x, y }) {
    for (const body of Composite.allBodies(world)) {
      if (body.isStatic || body.isSensor) continue;
      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > CHILI_BLAST_RADIUS) continue;
      const meta = body.plugin?.meta;
      const lightness = Math.min(1, 2.6 / Math.max(0.4, body.mass));
      const push = 8 * (1 - dist / CHILI_BLAST_RADIUS) * lightness * (meta?.kind === 'egg' ? 0.3 : 1);
      Body.setVelocity(body, {
        x: body.velocity.x + (dx / dist) * push,
        y: body.velocity.y + (dy / dist) * push - push * 0.35,
      });
      if (meta?.kind === 'bomb') armBomb(meta, 0.12);
      if (meta?.kind === 'crate') damageCrate(meta, 1, { ...body.position }, { x: dx / dist, y: dy / dist });
    }
    callbacks.onChiliBlast?.(x, y, CHILI_BLAST_RADIUS);
  }

  function isSupportedAt(x, y) {
    const rects = [
      ...entities.platforms.filter((p) => !p.broken),
      ...entities.movingPlatforms.map((m) => ({ ...m, angle: 0 })),
      ...entities.seesaws.map((s) => ({ x: s.body.position.x, y: s.body.position.y, w: s.w, h: s.h, angle: s.body.angle })),
      ...entities.crates
        .filter((c) => c.body)
        .map((c) => ({ x: c.body.position.x, y: c.body.position.y, w: c.w, h: c.h, angle: c.body.angle })),
    ];
    return rects.some((r) => pointInOrientedRect(x, y, r.x, r.y, r.w, r.h, r.angle || 0, 2));
  }

  /** Runners scoot away from danger but never step off a ledge. */
  function updateRunner(v, threat, dirToThreat) {
    v.running = 0;
    if (threat < 0.18 || Math.abs(v.body.velocity.y) > 0.8) return;
    const { x, y } = v.body.position;
    const centre = x < STAGE_W / 2 ? 1 : -1;
    const dir = Math.abs(dirToThreat) < 0.12 ? (v.runDir || centre) : -Math.sign(dirToThreat);
    v.runDir = dir;
    Body.setAngularVelocity(v.body, -Math.sin(v.body.angle) * 0.25);
    if (!isSupportedAt(x + dir * (v.radius + 10), y + v.radius + 5)) {
      Body.setVelocity(v.body, { x: v.body.velocity.x * 0.6, y: v.body.velocity.y });
      return;
    }
    v.running = dir;
    const target = dir * RUN_SPEED;
    Body.setVelocity(v.body, { x: v.body.velocity.x + (target - v.body.velocity.x) * 0.3, y: v.body.velocity.y });
  }

  function blowFans() {
    for (const f of entities.fans) {
      const zone = f.zone;
      for (const body of Composite.allBodies(world)) {
        if (body.isStatic || body.isSensor) continue;
        const { x, y } = body.position;
        if (Math.abs(x - zone.x) > zone.w / 2 || Math.abs(y - zone.y) > zone.h / 2) continue;
        const force = body.mass * 0.001 * f.power;
        Body.applyForce(body, body.position, {
          x: f.dir === 'left' ? -force : f.dir === 'right' ? force : 0,
          y: f.dir === 'up' ? -force : 0,
        });
      }
    }
  }

  /** A moving line that crosses a rope cuts it. */
  function cutRopes() {
    for (const w of entities.weights) {
      if (!w.rope) continue;
      const a = w.rope.pointA;
      const b = w.body.position;
      for (const s of entities.strokes) {
        if (s.body.speed < 1.8) continue;
        let hit = false;
        if (s.shape === 'circle') {
          hit = distanceToSegment(s.body.position, a, b) < s.radius;
        } else {
          const cos = Math.cos(s.body.angle);
          const sin = Math.sin(s.body.angle);
          const pts = s.localPoints.map((p) => ({
            x: s.body.position.x + p.x * cos - p.y * sin,
            y: s.body.position.y + p.x * sin + p.y * cos,
          }));
          hit = pts.some((p, i) => i > 0 && segmentsCross(pts[i - 1], p, a, b));
        }
        if (!hit) continue;
        World.remove(world, w.rope);
        w.rope = null;
        callbacks.onRopeCut?.(w, { x: b.x + (a.x - b.x) * 0.3, y: b.y + (a.y - b.y) * 0.3 });
        break;
      }
    }
  }

  function damageCrate(crate, dmg, impactPoint, normal) {
    if (!crate || crate.shattered || !crate.body) return;
    crate.hp = (crate.hp ?? 2) - dmg;
    crate.hitFlash = 0.08;
    if (crate.hp <= 0) {
      crate.shattered = true;
      const cx = crate.body.position.x;
      const cy = crate.body.position.y;
      World.remove(world, crate.body);
      crate.body = null;
      callbacks.onCrateShatter?.(crate, { x: cx, y: cy }, normal);
    } else if (!crate.cracked) {
      crate.cracked = true;
      callbacks.onCrateCrack?.(crate, impactPoint, normal);
    }
  }

  function armBomb(bomb, delaySec = 0.12) {
    if (!bomb || bomb.exploded || bomb.armed) return;
    bomb.armed = true;
    bomb.fuseTimer = delaySec;
    bomb.fuseDuration = Math.max(0.08, delaySec);
    callbacks.onBombArm?.(bomb);
  }

  function checkVeggieHit(veggie, vBody, otherMeta, otherBody, rel, isActive, impactPoint, normal) {
    // Don't smash from tiny spawn settling on level geometry
    if (
      simTime < 0.42 &&
      (otherMeta?.kind === 'platform' ||
        otherMeta?.kind === 'moving' ||
        otherMeta?.kind === 'seesaw' ||
        otherMeta?.kind === 'crate' ||
        otherMeta?.kind === 'veggie')
    ) {
      return;
    }

    const heavy = isHeavyImpactBody(otherMeta);
    const isAnvil = otherMeta?.kind === 'stroke' && otherMeta.materialId === 'anvil';
    const isCircleBall = otherMeta?.kind === 'stroke' && otherMeta.shape === 'circle';
    const threshold = isAnvil ? 2.4 : isCircleBall ? 3.1 : heavy ? 3.3 : 5.0;

    if (rel >= threshold && !isActive) {
      veggie.wobble = 1;
      strikeVeggie(veggie, otherMeta?.kind || 'env', impactPoint, rel, normal, isAnvil ? 2 : 1);
      return;
    }

    // Bruise / graze feedback on moderate hit
    if (!isActive && rel >= 1.4 && rel < threshold) {
      veggie.wobble = Math.max(veggie.wobble || 0, 0.7);
      veggie.bruise = Math.min(1, (veggie.bruise || 0) + 0.35);
      veggie.hitFlash = 0.06;
    }

    // Pinning / crushing detection during collisionActive
    if (isActive && heavy && otherBody && !otherBody.isStatic) {
      if (rel >= (isAnvil ? 2.2 : 2.9)) {
        veggie.wobble = 1;
        strikeVeggie(veggie, otherMeta?.kind || 'stroke', impactPoint, rel, normal, isAnvil ? 2 : 1);
        return;
      }
      // Heavy object resting directly on top of veggie
      const dx = Math.abs(otherBody.position.x - vBody.position.x);
      const isAbove = otherBody.position.y < vBody.position.y - 6;
      if (isAbove && dx < 48 && otherBody.mass > 1.35) {
        veggie.crushAccum = (veggie.crushAccum || 0) + (isAnvil ? 2 : 1);
        veggie.crushRatio = Math.min(1, veggie.crushAccum / 12);
        veggie.wobble = Math.max(veggie.wobble || 0, 0.7 + veggie.crushRatio * 0.4);
        veggie.bruise = Math.max(veggie.bruise || 0, veggie.crushRatio);
        if (veggie.crushAccum === 4 || veggie.crushAccum === 8) {
          callbacks.onVeggieSqueak?.(veggie, veggie.crushRatio);
        }
        if (veggie.crushAccum >= 12) {
          strikeVeggie(veggie, 'crush', impactPoint, 2.5, { x: 0, y: 1 }, isAnvil ? 2 : 1);
        }
      }
    } else if (isActive && !heavy && rel >= 3.2) {
      strikeVeggie(veggie, 'env', impactPoint, rel, normal);
    }
  }

  function triggerJellyBounce(jelly, otherBody, intensity = 0.75) {
    jelly.bounceAnim = 1;
    // Give a playful elastic kick upward if object hits top surface
    if (otherBody.position.y < jelly.y + 8 && otherBody.velocity.y > -2.5) {
      const kickVy = Math.min(-7.8, -Math.abs(otherBody.velocity.y) * 1.15 - 3.6);
      Body.setVelocity(otherBody, {
        x: otherBody.velocity.x * 1.05,
        y: Math.max(-13.5, kickVy),
      });
    }
    callbacks.onJellyBounce?.(jelly, intensity);
  }

  function collectCoin(coin) {
    if (coin.collected) return;
    coin.collected = true;
    coin.collectAnim = 1;
    if (coin.body) {
      World.remove(world, coin.body);
      coin.body = null;
    }
    callbacks.onCoinCollect?.(coin);
  }

  Events.on(engine, 'collisionStart', (evt) => {
    for (const pair of evt.pairs) {
      handlePairCollision(pair, false);
    }
  });

  Events.on(engine, 'collisionActive', (evt) => {
    for (const pair of evt.pairs) {
      handlePairCollision(pair, true);
    }
  });

  function loadLevel(levelDef, alreadyCollectedIndices = [], worldMaterial = 'wood') {
    clearDynamicWorld();
    simTime = 0;
    stepCount = 0;
    accumulator = 0;
    prevPoses.clear();
    defaultMaterial = worldMaterial || 'wood';

    // No-draw hazard zones (block player ink)
    for (const z of levelDef.noDrawZones || []) {
      const angleRad = ((z.angle || 0) * Math.PI) / 180;
      entities.noDrawZones.push({
        kind: 'noDraw',
        x: z.x,
        y: z.y,
        w: z.w,
        h: z.h,
        angle: angleRad,
        pulse: 0,
      });
    }

    // Static platforms
    for (const p of levelDef.platforms || []) {
      const angleRad = ((p.angle || 0) * Math.PI) / 180;
      const body = Bodies.rectangle(p.x, p.y, p.w, p.h, {
        isStatic: true,
        angle: angleRad,
        friction: p.oil ? 0.001 : p.friction ?? 0.65,
        frictionStatic: p.oil ? 0 : 0.5,
        restitution: p.restitution ?? 0.12,
        chamfer: { radius: Math.min(8, p.h * 0.3) },
        label: 'platform',
      });
      const meta = {
        kind: 'platform',
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        angle: angleRad,
        style: p.style || defaultMaterial || 'wood',
        glass: !!p.glass,
        oil: !!p.oil,
        broken: false,
        body,
        dip: 0,
        dipVel: 0,
      };
      body.plugin = { meta };
      body.collisionFilter = { ...SCENERY_FILTER };
      entities.platforms.push(meta);
      World.add(world, body);
    }

    // Upright knives
    for (const b of levelDef.blades || []) {
      const h = b.h || 26;
      const body = Bodies.rectangle(b.x, b.y, b.w, h, { isStatic: true, friction: 0.5, label: 'blade' });
      const meta = { kind: 'blade', x: b.x, y: b.y, w: b.w, h, body, stains: 0 };
      body.plugin = { meta };
      body.collisionFilter = { ...SCENERY_FILTER };
      entities.blades.push(meta);
      World.add(world, body);
    }

    // Fans
    for (const f of levelDef.fans || []) {
      const body = Bodies.rectangle(f.x, f.y, 44, 44, { isStatic: true, chamfer: { radius: 10 }, label: 'fan' });
      const meta = {
        kind: 'fan',
        x: f.x,
        y: f.y,
        w: 44,
        h: 44,
        dir: f.dir,
        range: f.range,
        power: f.power,
        zone: getFanZone(f),
        body,
      };
      body.plugin = { meta };
      body.collisionFilter = { ...SCENERY_FILTER };
      entities.fans.push(meta);
      World.add(world, body);
    }

    // Weights hanging from ropes
    for (const w of levelDef.weights || []) {
      const radius = w.r || 22;
      const body = Bodies.circle(w.x, w.y, radius, {
        density: 0.0105,
        friction: 0.6,
        restitution: 0.06,
        label: 'weight',
      });
      const rope = Constraint.create({
        pointA: { x: w.x, y: w.anchorY },
        bodyB: body,
        length: w.y - w.anchorY,
        stiffness: 0.9,
        damping: 0.05,
      });
      const meta = { kind: 'weight', radius, body, rope, anchor: { x: w.x, y: w.anchorY } };
      body.plugin = { meta };
      entities.weights.push(meta);
      World.add(world, [body, rope]);
    }

    // Moving platforms
    for (const mp of levelDef.movingPlatforms || []) {
      const body = Bodies.rectangle(mp.x, mp.y, mp.w, mp.h, {
        isStatic: true,
        friction: 0.78,
        restitution: 0.1,
        chamfer: { radius: 8 },
        label: 'moving',
      });
      const meta = {
        kind: 'moving',
        baseX: mp.x,
        baseY: mp.y,
        x: mp.x,
        y: mp.y,
        w: mp.w,
        h: mp.h,
        rangeX: mp.rangeX ?? 0,
        rangeY: mp.rangeY ?? 0,
        speed: mp.speed ?? 1.5,
        phase: mp.phase ?? 0,
        isLip: !!mp.isLip,
        style: mp.style || defaultMaterial || 'wood',
        body,
        decals: [],
      };
      body.plugin = { meta };
      entities.movingPlatforms.push(meta);
      World.add(world, body);
    }

    // Bouncy jelly pads
    for (const j of levelDef.jellies || []) {
      const angleRad = ((j.angle || 0) * Math.PI) / 180;
      const body = Bodies.rectangle(j.x, j.y, j.w, j.h, {
        isStatic: true,
        angle: angleRad,
        restitution: 1.18,
        friction: 0.15,
        chamfer: { radius: 10 },
        label: 'jelly',
      });
      const meta = {
        kind: 'jelly',
        x: j.x,
        y: j.y,
        w: j.w,
        h: j.h,
        angle: angleRad,
        color: j.color || '#FF66C4',
        bounceAnim: 0,
        body,
      };
      body.plugin = { meta };
      body.collisionFilter = { ...SCENERY_FILTER };
      entities.jellies.push(meta);
      World.add(world, body);
    }

    // Seesaw planks with pivot constraint
    for (const s of levelDef.seesaws || []) {
      const plank = Bodies.rectangle(s.x, s.y, s.w, s.h || 16, {
        density: 0.0028,
        friction: 0.65,
        restitution: 0.1,
        chamfer: { radius: 6 },
        label: 'seesaw',
      });
      const pivot = Constraint.create({
        pointA: { x: s.x, y: s.y },
        bodyB: plank,
        pointB: { x: 0, y: 0 },
        stiffness: 1,
        length: 0,
      });
      const meta = {
        kind: 'seesaw',
        x: s.x,
        y: s.y,
        w: s.w,
        h: s.h || 16,
        body: plank,
        constraint: pivot,
      };
      plank.plugin = { meta };
      entities.seesaws.push(meta);
      World.add(world, [plank, pivot]);
    }

    // Dynamic wooden crates
    for (const c of levelDef.crates || []) {
      const w = c.w || 48;
      const h = c.h || 48;
      const body = Bodies.rectangle(c.x, c.y, w, h, {
        density: 0.0032,
        friction: 0.6,
        restitution: 0.08,
        chamfer: { radius: 5 },
        label: 'crate',
      });
      const meta = {
        kind: 'crate',
        w,
        h,
        hp: 2,
        maxHp: 2,
        cracked: false,
        shattered: false,
        hitFlash: 0,
        body,
      };
      body.plugin = { meta };
      entities.crates.push(meta);
      World.add(world, body);
    }

    // Bubbling Soup Pots
    for (const pot of levelDef.pots || []) {
      const w = pot.w || 104;
      const h = pot.h || 62;
      const wallT = 10;
      const bottom = Bodies.rectangle(pot.x, pot.y + h / 2 - wallT / 2, w - 12, wallT, {
        isStatic: true,
        label: 'potWall',
        friction: 0.5,
      });
      const leftRim = Bodies.rectangle(pot.x - w / 2 + wallT / 2, pot.y + 4, wallT, h - 10, {
        isStatic: true,
        label: 'potWall',
        friction: 0.35,
      });
      const rightRim = Bodies.rectangle(pot.x + w / 2 - wallT / 2, pot.y + 4, wallT, h - 10, {
        isStatic: true,
        label: 'potWall',
        friction: 0.35,
      });
      const sensor = Bodies.rectangle(pot.x, pot.y - 4, w - 26, h - 22, {
        isStatic: true,
        isSensor: true,
        label: 'potSensor',
      });
      const meta = {
        kind: 'pot',
        x: pot.x,
        y: pot.y,
        w,
        h,
        splashAnim: 0,
        bodies: [bottom, leftRim, rightRim, sensor],
      };
      sensor.plugin = { meta: { kind: 'potSensor', pot: meta } };
      bottom.plugin = { meta: { kind: 'platform', style: 'pot' } };
      leftRim.plugin = { meta: { kind: 'platform', style: 'pot' } };
      rightRim.plugin = { meta: { kind: 'platform', style: 'pot' } };
      entities.pots.push(meta);
      World.add(world, meta.bodies);
    }

    // Veggies (tomato, onion, chili)
    for (const v of levelDef.veggies || []) {
      const radius = VEGGIE_RADIUS[v.type] || VEGGIE_RADIUS.tomato;
      const trait = TRAITS[v.type] && (levelDef.lively || 0) & TRAITS[v.type].flag ? TRAITS[v.type].name : null;
      const hp = v.type === 'pumpkin' ? 3 : trait === 'peel' ? 2 : 1;
      const body = Bodies.circle(v.x, v.y, radius, {
        density: 0.0014,
        friction: 0.45,
        restitution: 0.24,
        label: 'veggie',
      });
      const meta = {
        kind: 'veggie',
        type: v.type || 'tomato',
        radius,
        trait,
        hp,
        maxHp: hp,
        smashed: false,
        inSoup: false,
        escaped: false,
        scared: 0,
        wobble: 0,
        squash: 0,
        squashVel: 0,
        bruise: 0,
        hitFlash: 0,
        crushAccum: 0,
        crushRatio: 0,
        threatX: 0,
        threatY: 0,
        lastGulpAt: -10,
        blinkOffset: Math.random() * 6.28,
        body,
      };
      body.plugin = { meta };
      entities.veggies.push(meta);
      World.add(world, body);
    }

    // Golden Eggs (fragile good characters)
    for (const e of levelDef.eggs || []) {
      const radius = 20;
      const body = Bodies.circle(e.x, e.y, radius, {
        density: 0.0013,
        friction: 0.52,
        restitution: 0.14,
        label: 'egg',
      });
      const meta = {
        kind: 'egg',
        radius,
        cracked: false,
        hairlineCracked: false,
        scared: 0,
        wobble: 0,
        crushTimer: 0,
        threatX: 0,
        threatY: 0,
        lastGulpAt: -10,
        blinkOffset: Math.random() * 6.28,
        body,
      };
      body.plugin = { meta };
      entities.eggs.push(meta);
      World.add(world, body);
    }

    // Spice Bombs
    for (const b of levelDef.bombs || []) {
      const radius = 21;
      const body = Bodies.circle(b.x, b.y, radius, {
        density: 0.0022,
        friction: 0.48,
        restitution: 0.25,
        label: 'bomb',
      });
      const meta = {
        kind: 'bomb',
        radius,
        exploded: false,
        armed: false,
        fuseTimer: 0,
        fuseDuration: 0.12,
        blastRadius: 140,
        pulseOffset: Math.random() * 6.28,
        body,
      };
      body.plugin = { meta };
      entities.bombs.push(meta);
      World.add(world, body);
    }

    // Bonus collectible coins
    (levelDef.coins || []).forEach((c, idx) => {
      const body = Bodies.circle(c.x, c.y, 16, {
        isStatic: true,
        isSensor: true,
        label: 'coin',
      });
      const meta = {
        kind: 'coin',
        index: idx,
        x: c.x,
        y: c.y,
        radius: 15,
        collected: false,
        alreadyOwned: alreadyCollectedIndices.includes(idx),
        collectAnim: 0,
        bobOffset: idx * 1.15,
        body,
      };
      body.plugin = { meta };
      entities.coins.push(meta);
      World.add(world, body);
    });
  }

  function clearDynamicWorld() {
    Composite.clear(world, false, true);
    entities.platforms = [];
    entities.movingPlatforms = [];
    entities.noDrawZones = [];
    entities.jellies = [];
    entities.seesaws = [];
    entities.crates = [];
    entities.veggies = [];
    entities.eggs = [];
    entities.pots = [];
    entities.bombs = [];
    entities.coins = [];
    entities.strokes = [];
    entities.debris = [];
    entities.weights = [];
    entities.fans = [];
    entities.blades = [];
    pendingBlasts = [];
    entities.sideWalls = [leftWall, rightWall];
    World.add(world, [leftWall, rightWall]);
  }

  function resamplePolyline(rawPoints, step = 15) {
    if (!rawPoints || rawPoints.length < 2) return rawPoints || [];
    const out = [{ x: rawPoints[0].x, y: rawPoints[0].y }];
    let acc = 0;
    for (let i = 1; i < rawPoints.length; i++) {
      const p0 = rawPoints[i - 1];
      const p1 = rawPoints[i];
      const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (segLen < 0.001) continue;
      let d = step - acc;
      while (d <= segLen) {
        const t = d / segLen;
        out.push({
          x: p0.x + (p1.x - p0.x) * t,
          y: p0.y + (p1.y - p0.y) * t,
        });
        d += step;
      }
      acc = segLen - (d - step);
    }
    const last = rawPoints[rawPoints.length - 1];
    const tail = out[out.length - 1];
    if (Math.hypot(last.x - tail.x, last.y - tail.y) > 4) {
      out.push({ x: last.x, y: last.y });
    }
    return out;
  }

  function createStrokeBody(rawPoints, skinId = 'steel', inkCost = 0, materialId = 'steel', options = {}) {
    const mat = getStrokeMaterial(materialId);
    const strokeW = STROKE_WIDTH * mat.widthScale;
    const strokeR = strokeW / 2;

    // Smart closed-loop circle snapping -> smooth heavy rolling sphere
    const circleInfo = !options.disableSnap ? detectClosedCircle(rawPoints) : null;
    if (circleInfo) {
      let r = circleInfo.radius;
      // Gently clamp radius if very close to stage edges
      r = Math.max(15, Math.min(r, circleInfo.cx - 8, STAGE_W - 8 - circleInfo.cx, circleInfo.cy - 96));
      const ballDensity = mat.id === 'anvil'
        ? mat.density * 1.15
        : mat.id === 'bounce'
          ? mat.density * 1.1
          : mat.density * 1.08;
      const ballRestitution = mat.id === 'bounce' ? 0.96 : mat.id === 'anvil' ? 0.08 : 0.24;
      const ballBody = Bodies.circle(circleInfo.cx, circleInfo.cy, r, {
        density: ballDensity,
        friction: mat.id === 'bounce' ? 0.25 : 0.52,
        restitution: ballRestitution,
        frictionAir: mat.id === 'anvil' ? 0.0025 : 0.004,
        label: 'stroke',
      });
      const meta = {
        kind: 'stroke',
        shape: 'circle',
        snapped: true,
        radius: r,
        skinId,
        materialId: mat.id,
        strokeWidth: strokeW,
        inkCost,
        localPoints: [],
        body: ballBody,
        createdAt: simTime,
        whistlePlayed: false,
        bounceFlash: 0,
      };
      ballBody.plugin = { meta };
      entities.strokes.push(meta);
      World.add(world, ballBody);
      return meta;
    }

    const pts = resamplePolyline(rawPoints, 15);
    if (pts.length === 0) return null;

    let parts = [];
    if (pts.length === 1) {
      parts = [
        Bodies.circle(pts[0].x, pts[0].y, strokeR, {
          density: mat.density,
          friction: mat.friction,
          restitution: mat.restitution,
        }),
      ];
    } else {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        if (len < 1) continue;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const angle = Math.atan2(dy, dx);
        const seg = Bodies.rectangle(mx, my, len + strokeW * 0.48, strokeW, {
          angle,
          chamfer: { radius: Math.min(strokeR * 0.85, (len + strokeW * 0.48) * 0.45) },
          density: mat.density,
          friction: mat.friction,
          restitution: mat.restitution,
        });
        parts.push(seg);
      }
      // Guarantee smooth rounded end caps
      parts.push(
        Bodies.circle(pts[0].x, pts[0].y, strokeR, {
          density: mat.density,
          friction: mat.friction,
          restitution: mat.restitution,
        }),
        Bodies.circle(pts[pts.length - 1].x, pts[pts.length - 1].y, strokeR, {
          density: mat.density,
          friction: mat.friction,
          restitution: mat.restitution,
        })
      );
    }

    if (parts.length === 0) return null;

    const compound = Body.create({
      parts,
      density: mat.density,
      friction: mat.friction,
      restitution: mat.restitution,
      frictionAir: mat.id === 'anvil' ? 0.004 : mat.id === 'bounce' ? 0.01 : 0.007,
      label: 'stroke',
    });

    const cx = compound.position.x;
    const cy = compound.position.y;
    const localPoints = pts.map((p) => ({ x: p.x - cx, y: p.y - cy }));

    const meta = {
      kind: 'stroke',
      shape: 'polyline',
      snapped: false,
      radius: 0,
      skinId,
      materialId: mat.id,
      strokeWidth: strokeW,
      inkCost,
      localPoints,
      body: compound,
      createdAt: simTime,
      whistlePlayed: false,
      bounceFlash: 0,
    };
    compound.plugin = { meta };
    entities.strokes.push(meta);
    World.add(world, compound);
    return meta;
  }

  /** Adds a tumbling piece. Velocity is in px per second. */
  function spawnDebris({ x, y, vx, vy, w, h, round = false, rot = 0, vrot = 0, life = 4 }) {
    const options = {
      density: 0.0008,
      friction: 0.4,
      frictionAir: 0.008,
      restitution: 0.38,
      angle: rot,
      collisionFilter: { ...DEBRIS_FILTER },
      label: 'debris',
    };
    const body = round
      ? Bodies.circle(x, y, w / 2, options)
      : Bodies.rectangle(x, y, w, h, { ...options, chamfer: { radius: Math.min(w, h) * 0.3 } });
    Body.setVelocity(body, { x: vx * FIXED_STEP, y: vy * FIXED_STEP });
    Body.setAngularVelocity(body, vrot * FIXED_STEP);
    const meta = { kind: 'debris', body, life, maxLife: life };
    body.plugin = { meta };
    entities.debris.push(meta);
    World.add(world, body);
    while (entities.debris.length > MAX_DEBRIS) removeDebris(entities.debris[0]);
    return meta;
  }

  function removeDebris(piece) {
    entities.debris = entities.debris.filter((d) => d !== piece);
    World.remove(world, piece.body);
    piece.life = 0;
  }

  /** Damped spring used for purely visual wobble. */
  function settleSpring(meta, posKey, velKey, stiffness, damping, dtSec) {
    const pos = meta[posKey] || 0;
    const vel = meta[velKey] || 0;
    if (pos === 0 && vel === 0) return;
    const nextVel = (vel - pos * stiffness * dtSec) * Math.exp(-damping * dtSec);
    meta[velKey] = nextVel;
    meta[posKey] = pos + nextVel * dtSec;
    if (Math.abs(meta[posKey]) < 0.002 && Math.abs(nextVel) < 0.02) {
      meta[posKey] = 0;
      meta[velKey] = 0;
    }
  }

  function removeVeggie(veggie) {
    if (!veggie || veggie.smashed) return;
    veggie.smashed = true;
    if (veggie.body) {
      if (veggie.trait === 'blast' && !veggie.inSoup) pendingBlasts.push({ ...veggie.body.position });
      World.remove(world, veggie.body);
      veggie.body = null;
    }
  }

  function triggerBombExplosion(bomb, blastRadius = 140, blastForce = 0.24) {
    if (!bomb || bomb.exploded) return { x: 0, y: 0 };
    bomb.exploded = true;
    const bx = bomb.body.position.x;
    const by = bomb.body.position.y;
    World.remove(world, bomb.body);
    bomb.body = null;

    // Apply radial impulse to dynamic bodies
    const allBodies = Composite.allBodies(world);
    for (const b of allBodies) {
      if (b.isStatic || b.isSensor) continue;
      const dx = b.position.x - bx;
      const dy = b.position.y - by;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.01 && dist < blastRadius) {
        const falloff = 1 - dist / blastRadius;
        const mag = blastForce * falloff * Math.min(3.5, Math.max(0.8, b.mass * 0.65));
        Body.applyForce(b, b.position, {
          x: (dx / dist) * mag,
          y: (dy / dist) * mag - 0.04 * falloff,
        });
      }
    }

    // Check nearby veggies, crates & eggs
    for (const v of entities.veggies) {
      if (v.smashed || !v.body) continue;
      const dx = v.body.position.x - bx;
      const dy = v.body.position.y - by;
      const dist = Math.hypot(dx, dy);
      if (dist < blastRadius * 0.88) {
        const len = dist || 1;
        strikeVeggie(v, 'bomb', { x: v.body.position.x, y: v.body.position.y }, 7.5, { x: dx / len, y: dy / len }, 2);
      }
    }

    for (const p of entities.platforms) {
      if (p.glass && pointInOrientedRect(bx, by, p.x, p.y, p.w, p.h, p.angle, blastRadius * 0.6)) {
        breakGlass(p, { x: Math.max(p.x - p.w / 2, Math.min(p.x + p.w / 2, bx)), y: p.y });
      }
    }

    for (const c of entities.crates) {
      if (c.shattered || !c.body) continue;
      const dx = c.body.position.x - bx;
      const dy = c.body.position.y - by;
      const dist = Math.hypot(dx, dy);
      if (dist < blastRadius * 0.82) {
        const len = dist || 1;
        damageCrate(c, 2, { x: c.body.position.x, y: c.body.position.y }, { x: dx / len, y: dy / len });
      }
    }

    for (const e of entities.eggs) {
      if (e.cracked || !e.body) continue;
      const dx = e.body.position.x - bx;
      const dy = e.body.position.y - by;
      const dist = Math.hypot(dx, dy);
      if (dist < blastRadius * 0.68) {
        const len = dist || 1;
        callbacks.onEggCrack?.(e, { x: e.body.position.x, y: e.body.position.y }, { x: dx / len, y: dy / len });
      }
    }

    // Chain-reaction bombs with crisp 85ms knock-on delay!
    for (const other of entities.bombs) {
      if (other.exploded || other.armed || !other.body) continue;
      const dist = Math.hypot(other.body.position.x - bx, other.body.position.y - by);
      if (dist < blastRadius * 0.85) {
        armBomb(other, 0.085);
      }
    }

    return { x: bx, y: by };
  }

  function rememberPoses() {
    prevPoses.clear();
    for (const body of Composite.allBodies(world)) {
      if (body.isStatic) continue;
      prevPoses.set(body, { x: body.position.x, y: body.position.y, angle: body.angle });
    }
    for (const mp of entities.movingPlatforms) {
      mp.prevX = mp.x;
      mp.prevY = mp.y;
    }
  }

  /**
   * Advance by a variable frame time using whole fixed steps.
   * Leftover time carries over to the next frame.
   */
  function step(dtSec) {
    accumulator += dtSec;
    while (accumulator >= FIXED_STEP - 1e-9) {
      accumulator = Math.max(0, accumulator - FIXED_STEP);
      callbacks.onBeforeStep?.(stepCount);
      rememberPoses();
      fixedStep(FIXED_STEP);
      stepCount += 1;
    }
  }

  /**
   * Run a draw callback with poses blended between the last two fixed steps, so
   * motion stays smooth on high-refresh screens and in slow motion.
   * True poses are restored afterwards; the simulation is never affected.
   */
  function withInterpolatedPoses(draw) {
    const alpha = Math.min(1, accumulator / FIXED_STEP);
    const mix = (from, to) => from + (to - from) * alpha;
    const saved = [];
    for (const [body, prev] of prevPoses) {
      const { x, y } = body.position;
      const angle = body.angle;
      saved.push(() => {
        body.position.x = x;
        body.position.y = y;
        body.angle = angle;
      });
      body.position.x = mix(prev.x, x);
      body.position.y = mix(prev.y, y);
      body.angle = mix(prev.angle, angle);
    }
    for (const mp of entities.movingPlatforms) {
      if (mp.prevX === undefined) continue;
      const { x, y } = mp;
      saved.push(() => {
        mp.x = x;
        mp.y = y;
      });
      mp.x = mix(mp.prevX, x);
      mp.y = mix(mp.prevY, y);
    }
    try {
      draw();
    } finally {
      for (const restore of saved) restore();
    }
  }

  function fixedStep(dtSec) {
    simTime += dtSec;

    // Update moving platforms smoothly and carry resting dynamic bodies
    for (const mp of entities.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      const offset = Math.sin(simTime * mp.speed + mp.phase);
      const nx = mp.baseX + mp.rangeX * offset;
      const ny = mp.baseY + mp.rangeY * offset;
      const dx = nx - prevX;
      const dy = ny - prevY;
      mp.x = nx;
      mp.y = ny;
      Body.setPosition(mp.body, { x: nx, y: ny });
      Body.setVelocity(mp.body, {
        x: dx / Math.max(0.008, dtSec) * (1 / 60),
        y: dy / Math.max(0.008, dtSec) * (1 / 60),
      });

      const riders = [
        ...entities.veggies.filter((v) => !v.smashed && !v.escaped && v.body),
        ...entities.eggs.filter((e) => !e.cracked && e.body),
        ...entities.bombs.filter((b) => !b.exploded && b.body),
        ...entities.crates.filter((c) => !c.shattered && c.body),
      ];
      const topY = prevY - mp.h / 2;
      for (const r of riders) {
        const rb = r.body;
        const halfH = r.radius || (r.h ? r.h / 2 : 20);
        const withinX = Math.abs(rb.position.x - prevX) <= mp.w / 2 + 4;
        const nearTop = Math.abs((rb.position.y + halfH) - topY) <= 8;
        if (withinX && nearTop && rb.velocity.y >= -1.2) {
          Body.translate(rb, { x: dx, y: dy });
        }
      }
    }

    blowFans();
    Engine.update(engine, dtSec * 1000);
    cutRopes();
    for (const blast of pendingBlasts.splice(0)) chiliBlast(blast);

    // Fall whistle for heavy fast-falling strokes (once per stroke) & flash decay
    for (const s of entities.strokes) {
      if (s.bounceFlash > 0) {
        s.bounceFlash = Math.max(0, s.bounceFlash - dtSec * 4.5);
      }
      if (s.whistlePlayed || !s.body) continue;
      const speed = Math.hypot(s.body.velocity.x, s.body.velocity.y);
      if (speed > 8.5) {
        s.whistlePlayed = true;
        callbacks.onFallWhistle?.(speed);
      }
    }

    for (const piece of [...entities.debris]) {
      piece.life -= dtSec;
      if (piece.life <= 0 || piece.body.position.y > STAGE_H + 60) removeDebris(piece);
    }
    for (const p of entities.platforms) settleSpring(p, 'dip', 'dipVel', 900, 14, dtSec);
    for (const v of entities.veggies) settleSpring(v, 'squash', 'squashVel', 520, 11, dtSec);
    for (const e of entities.eggs) settleSpring(e, 'squash', 'squashVel', 620, 13, dtSec);

    // Decay no-draw zone block pulse feedback
    for (const z of entities.noDrawZones) {
      if (z.pulse > 0) {
        z.pulse = Math.max(0, z.pulse - dtSec * 3.8);
      }
    }

    // Seesaw wooden creak when tilting rapidly
    for (const s of entities.seesaws) {
      if (!s.body) continue;
      const angSpeed = Math.abs(s.body.angularVelocity || 0);
      if (angSpeed > 0.08) {
        callbacks.onSeesawCreak?.(angSpeed);
      }
    }

    // Update armed bomb fuse countdowns
    for (const b of entities.bombs) {
      if (b.exploded || !b.armed || !b.body) continue;
      b.fuseTimer -= dtSec;
      if (b.fuseTimer <= 0) {
        callbacks.onBombExplode?.(b);
      }
    }

    // Update crate hit-flash decay
    for (const c of entities.crates) {
      if (c.shattered) continue;
      c.hitFlash = Math.max(0, (c.hitFlash || 0) - dtSec);
    }

    // Update veggie scared proximity, threat look-at & wobble decay
    for (const v of entities.veggies) {
      if (v.smashed || !v.body) continue;
      v.wobble = Math.max(0, v.wobble - dtSec * 3.5);
      v.hitFlash = Math.max(0, (v.hitFlash || 0) - dtSec);
      v.crushRatio = Math.max(0, (v.crushRatio || 0) - dtSec * 0.6);
      let threat = 0;
      let tx = 0;
      let ty = 0;
      const vx = v.body.position.x;
      const vy = v.body.position.y;
      for (const s of entities.strokes) {
        const speed = Math.hypot(s.body.velocity.x, s.body.velocity.y);
        if (speed < 0.7) continue;
        const dx = s.body.position.x - vx;
        const dy = s.body.position.y - vy;
        const dist = Math.hypot(dx, dy);
        if (dist < 155) {
          const score = (1 - dist / 155) * Math.min(1, speed / 2.8);
          if (score > threat) {
            threat = score;
            tx = dx / (dist || 1);
            ty = dy / (dist || 1);
          }
        }
      }
      for (const c of [...entities.crates, ...entities.weights]) {
        if (c.shattered || !c.body) continue;
        const speed = Math.hypot(c.body.velocity.x, c.body.velocity.y);
        if (speed < 1.1) continue;
        const dx = c.body.position.x - vx;
        const dy = c.body.position.y - vy;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          const score = 1 - dist / 120;
          if (score > threat) {
            threat = score;
            tx = dx / (dist || 1);
            ty = dy / (dist || 1);
          }
        }
      }
      for (const b of entities.bombs) {
        if (b.exploded || !b.body || !b.armed) continue;
        const dx = b.body.position.x - vx;
        const dy = b.body.position.y - vy;
        const dist = Math.hypot(dx, dy);
        if (dist < 160) {
          threat = 1;
          tx = dx / (dist || 1);
          ty = dy / (dist || 1);
        }
      }
      if (v.trait === 'runner') updateRunner(v, threat, tx);
      const prevScared = v.scared;
      v.scared = v.scared + (threat - v.scared) * Math.min(1, dtSec * 10);
      if (prevScared < 0.6 && v.scared >= 0.6 && simTime - (v.lastGulpAt ?? -10) >= 2.0) {
        v.lastGulpAt = simTime;
        callbacks.onVeggieGulp?.(v);
      }
      v.threatX = v.threatX + (tx - v.threatX) * Math.min(1, dtSec * 12);
      v.threatY = v.threatY + (ty - v.threatY) * Math.min(1, dtSec * 12);
    }

    // Update egg scared proximity & look-at
    for (const e of entities.eggs) {
      if (e.cracked || !e.body) continue;
      e.wobble = Math.max(0, (e.wobble || 0) - dtSec * 3.8);
      let threat = 0;
      let tx = 0;
      let ty = 0;
      for (const s of entities.strokes) {
        const speed = Math.hypot(s.body.velocity.x, s.body.velocity.y);
        if (speed < 0.9) continue;
        const dx = s.body.position.x - e.body.position.x;
        const dy = s.body.position.y - e.body.position.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const score = 1 - dist / 130;
          if (score > threat) {
            threat = score;
            tx = dx / (dist || 1);
            ty = dy / (dist || 1);
          }
        }
      }
      e.scared = e.scared + (threat - e.scared) * Math.min(1, dtSec * 10);
      e.threatX = e.threatX + (tx - e.threatX) * Math.min(1, dtSec * 12);
      e.threatY = e.threatY + (ty - e.threatY) * Math.min(1, dtSec * 12);
    }

    // Decay animations
    for (const j of entities.jellies) {
      j.bounceAnim = Math.max(0, j.bounceAnim - dtSec * 4.5);
    }
    for (const pot of entities.pots) {
      pot.splashAnim = Math.max(0, pot.splashAnim - dtSec * 3.0);
    }
    for (const c of entities.coins) {
      if (c.collectAnim > 0) {
        c.collectAnim = Math.max(0, c.collectAnim - dtSec * 3.0);
      }
    }

    // Out-of-bounds checks (falling off bottom = TARGET ESCAPED / FAIL, NEVER WIN!)
    for (const v of entities.veggies) {
      if (v.smashed || v.escaped || v.inSoup || !v.body) continue;
      if (v.body.position.y > STAGE_H + 55) {
        v.escaped = true;
        callbacks.onVeggieEscaped?.(v);
      }
    }
    for (const e of entities.eggs) {
      if (e.cracked || !e.body) continue;
      if (e.body.position.y > STAGE_H + 55) {
        callbacks.onEggCrack?.(e, { x: e.body.position.x, y: STAGE_H - 20 });
      }
    }
  }

  function pointInOrientedRect(px, py, rx, ry, rw, rh, angle, pad = 0) {
    const dx = px - rx;
    const dy = py - ry;
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const lx = dx * cos - dy * sin;
    const ly = dx * sin + dy * cos;
    return Math.abs(lx) <= rw / 2 + pad && Math.abs(ly) <= rh / 2 + pad;
  }

  function getNoDrawZoneAt(x, y, margin = 0) {
    for (const z of entities.noDrawZones) {
      if (pointInOrientedRect(x, y, z.x, z.y, z.w, z.h, z.angle || 0, margin)) {
        return z;
      }
    }
    return null;
  }

  function getBlockReason(x, y, margin = STROKE_RADIUS - 1) {
    if (x < 12 || x > STAGE_W - 12 || y < 12 || y > STAGE_H - 12) return 'bounds';

    const nz = getNoDrawZoneAt(x, y, 2);
    if (nz) {
      nz.pulse = 1;
      return 'nodraw';
    }

    for (const p of [...entities.platforms, ...entities.blades, ...entities.fans]) {
      if (!p.broken && pointInOrientedRect(x, y, p.x, p.y, p.w, p.h, p.angle || 0, margin)) return 'object';
    }
    for (const w of entities.weights) {
      if (Math.hypot(x - w.body.position.x, y - w.body.position.y) < w.radius + margin) return 'object';
    }
    for (const mp of entities.movingPlatforms) {
      if (pointInOrientedRect(x, y, mp.x, mp.y, mp.w, mp.h, 0, margin)) return 'object';
    }
    for (const j of entities.jellies) {
      if (pointInOrientedRect(x, y, j.x, j.y, j.w, j.h, j.angle, margin)) return 'object';
    }
    for (const s of entities.seesaws) {
      if (pointInOrientedRect(x, y, s.body.position.x, s.body.position.y, s.w, s.h, s.body.angle, margin)) return 'object';
    }
    for (const c of entities.crates) {
      if (c.shattered || !c.body) continue;
      if (pointInOrientedRect(x, y, c.body.position.x, c.body.position.y, c.w, c.h, c.body.angle, margin)) return 'object';
    }
    for (const v of entities.veggies) {
      if (v.smashed || !v.body) continue;
      if (Math.hypot(x - v.body.position.x, y - v.body.position.y) < v.radius + margin) return 'object';
    }
    for (const e of entities.eggs) {
      if (e.cracked || !e.body) continue;
      if (Math.hypot(x - e.body.position.x, y - e.body.position.y) < e.radius + margin) return 'object';
    }
    for (const b of entities.bombs) {
      if (b.exploded || !b.body) continue;
      if (Math.hypot(x - b.body.position.x, y - b.body.position.y) < b.radius + margin) return 'object';
    }
    for (const pot of entities.pots) {
      if (pointInOrientedRect(x, y, pot.x, pot.y, pot.w, pot.h, 0, margin - 2)) return 'object';
    }
    return null;
  }

  function isPointBlocked(x, y, margin = STROKE_RADIUS - 1) {
    return getBlockReason(x, y, margin) !== null;
  }

  function hasDynamicMotion() {
    for (const s of entities.strokes) {
      if (s.body && (s.body.speed > 0.32 || Math.abs(s.body.angularVelocity || 0) > 0.035)) return true;
    }
    for (const v of entities.veggies) {
      if (!v.smashed && !v.escaped && v.body && v.body.speed > 0.32) return true;
    }
    for (const e of entities.eggs) {
      if (!e.cracked && e.body && e.body.speed > 0.32) return true;
    }
    for (const b of entities.bombs) {
      if (!b.exploded && b.body && (b.armed || b.body.speed > 0.32)) return true;
    }
    for (const c of entities.crates) {
      if (!c.shattered && c.body && c.body.speed > 0.32) return true;
    }
    for (const s of entities.seesaws) {
      if (s.body && Math.abs(s.body.angularVelocity || 0) > 0.035) return true;
    }
    for (const w of entities.weights) {
      if (w.body.speed > 0.32) return true;
    }
    return false;
  }

  function undoLastStroke() {
    if (entities.strokes.length === 0) return 0;
    const last = entities.strokes.pop();
    if (last.body) {
      World.remove(world, last.body);
    }
    return last.inkCost || 0;
  }

  return {
    engine,
    world,
    entities,
    loadLevel,
    clearDynamicWorld,
    createStrokeBody,
    undoLastStroke,
    removeVeggie,
    spawnDebris,
    triggerBombExplosion,
    step,
    withInterpolatedPoses,
    getBlockReason,
    getNoDrawZoneAt,
    isPointBlocked,
    hasDynamicMotion,
    getSimTime: () => simTime,
    getStepCount: () => stepCount,
  };
}

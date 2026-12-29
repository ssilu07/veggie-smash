/**
 * Seeded layouts for the newer mechanics (ropes, glass, knives, oil, fans) and
 * the pumpkin bosses. The same template and seed always give the same level;
 * scripts/generate-levels.mjs picks the ones that are proven beatable and
 * stores them in generated-levels.js.
 */

const RADIUS = { tomato: 24, onion: 23, chili: 21, pumpkin: 38 };
const FLOOR_H = 26;
const SHELF_H = 22;

function createRandom(seed) {
  let s = (seed * 2654435761) >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    int: (min, max) => min + Math.floor(next() * (max - min + 1)),
    chance: (p) => next() < p,
    pick: (arr) => arr[Math.floor(next() * arr.length)],
  };
}

/** Small helper that places things relative to a surface. */
function createKit(r, style) {
  const L = { platforms: [], veggies: [] };
  const add = (key, item) => {
    (L[key] ??= []).push(item);
    return item;
  };
  const surface = (x, y, w, h, extra) => add('platforms', { x, y, w, h, style, ...extra });
  const kit = {
    L,
    floor(x, y, w, { lips = true } = {}) {
      const f = surface(x, y, w, FLOOR_H);
      if (lips) {
        for (const side of [-1, 1]) surface(x + side * (w / 2 - 6), y - FLOOR_H / 2 - 9, 12, 22);
      }
      return f;
    },
    shelf: (x, y, w, extra) => surface(x, y, w, SHELF_H, extra),
    veggie(on, x, type = r.pick(['tomato', 'onion', 'chili'])) {
      return add('veggies', { type, x, y: on.y - on.h / 2 - RADIUS[type] - 1 });
    },
    egg: (on, x) => add('eggs', { x, y: on.y - on.h / 2 - 21 }),
    bomb: (on, x) => add('bombs', { x, y: on.y - on.h / 2 - 22 }),
    crate: (on, x) => add('crates', { x, y: on.y - on.h / 2 - 25, w: 46, h: 48 }),
    blades: (on, x, w) => add('blades', { x, y: on.y - on.h / 2 - 12, w, h: 24 }),
    weight: (x, y, radius = 22) => add('weights', { x, y, r: radius, anchorY: 100 }),
    fan: (x, y, dir, range, power) => add('fans', { x, y, dir, range, power }),
    seesaw: (x, y, w) => add('seesaws', { x, y, w, h: 16 }),
    jelly: (x, y, w, angle) => add('jellies', { x, y, w, h: 22, angle, color: r.pick(['#FF6EC7', '#2EE5B5', '#6FD3FF', '#B388FF']) }),
    /** A little side perch with an egg to protect. */
    eggPerch(side) {
      const x = side < 0 ? r.int(52, 72) : r.int(378, 398);
      const perch = surface(x, r.int(330, 430), 74, SHELF_H);
      for (const s of [-1, 1]) surface(x + s * 32, perch.y - 18, 10, 18);
      kit.egg(perch, x);
    },
  };
  return kit;
}

const TEMPLATES = {
  rope: {
    name: 'Rope Drop',
    build(k, r) {
      const x = r.int(140, 310);
      const floor = k.floor(225, r.int(615, 660), r.int(310, 390));
      const gap = r.int(48, 58);
      const n = r.int(2, 3);
      for (let i = 0; i < n; i++) k.veggie(floor, x + (i - (n - 1) / 2) * gap);
      k.weight(x + r.int(-14, 14), r.int(270, 380), r.int(21, 27));
      if (r.chance(0.35)) k.eggPerch(x > 225 ? -1 : 1);
    },
  },
  twinRope: {
    name: 'Twin Weights',
    build(k, r) {
      const floor = k.floor(225, r.int(620, 660), r.int(340, 390));
      const spread = r.int(68, 104);
      for (const side of [-1, 1]) {
        k.veggie(floor, 225 + side * spread);
        k.weight(225 + side * (spread + r.int(-8, 8)), r.int(270, 390), r.int(20, 25));
      }
      if (r.chance(0.5)) k.veggie(floor, 225);
    },
  },
  glass: {
    name: 'Glass Floor',
    build(k, r) {
      const x = r.int(165, 285);
      const w = r.int(130, 210);
      const floor = k.floor(225, r.int(625, 660), 390);
      const pane = k.shelf(x, r.int(400, 480), w, { glass: true });
      const gap = r.int(50, 64);
      k.veggie(pane, x - gap / 2);
      k.veggie(pane, x + gap / 2);
      k.blades(floor, x, w + r.int(10, 40));
      const edge = x > 225 ? 70 : 380;
      if (Math.abs(edge - x) > w / 2 + 46) k.veggie(floor, edge);
      if (r.chance(0.4)) k.eggPerch(x > 225 ? -1 : 1);
    },
  },
  blades: {
    name: 'Knife Edge',
    build(k, r) {
      const x = r.int(150, 300);
      const floor = k.floor(225, r.int(630, 660), 390);
      const w = r.int(120, 170);
      const shelf = k.shelf(x, r.int(400, 500), w);
      const n = w > 145 ? 3 : 2;
      for (let i = 0; i < n; i++) k.veggie(shelf, x + (i - (n - 1) / 2) * 50);
      k.blades(floor, x - w / 2 - r.int(10, 30), 90);
      k.blades(floor, x + w / 2 + r.int(10, 30), 90);
    },
  },
  oilRamp: {
    name: 'Oil Slide',
    build(k, r) {
      const side = r.pick([-1, 1]);
      const angle = r.int(13, 24);
      k.shelf(225 - side * r.int(85, 110), r.int(360, 430), r.int(180, 230), { angle: side * angle, oil: true });
      const floor = k.floor(225, r.int(620, 660), r.int(330, 390));
      const start = 225 + side * r.int(20, 50);
      const n = r.int(2, 3);
      for (let i = 0; i < n; i++) k.veggie(floor, start + side * i * 50);
      if (r.chance(0.35)) k.crate(floor, 225 - side * r.int(80, 120));
    },
  },
  oilShelf: {
    name: 'Slippery Shelf',
    build(k, r) {
      const x = r.int(160, 290);
      const w = r.int(130, 190);
      const shelf = k.shelf(x, r.int(390, 480), w, { oil: true });
      k.veggie(shelf, x - r.int(24, 34));
      k.veggie(shelf, x + r.int(24, 34));
      const floor = k.floor(225, r.int(630, 660), 390);
      k.blades(floor, x - w / 2 - 20, 80);
      k.blades(floor, x + w / 2 + 20, 80);
      if (r.chance(0.4)) k.veggie(floor, x, 'tomato');
    },
  },
  fan: {
    name: 'Windy Kitchen',
    build(k, r) {
      const side = r.pick([-1, 1]);
      const cx = 225 + side * r.int(40, 80);
      const floor = k.floor(225, r.int(630, 660), 390);
      k.shelf(cx + side * 16, r.int(380, 430), r.int(100, 140));
      k.veggie(floor, cx - r.int(24, 30));
      k.veggie(floor, cx + r.int(24, 30));
      k.fan(225 - side * 198, r.int(500, 530), side > 0 ? 'right' : 'left', r.int(180, 260), r.pick([0.8, 1, 1.2]));
      if (r.chance(0.4)) k.veggie(floor, 225 - side * r.int(80, 120));
    },
  },
  updraft: {
    name: 'Updraft',
    build(k, r) {
      const x = r.int(170, 280);
      k.fan(x, 650, 'up', r.int(180, 260), r.pick([0.8, 1.1, 1.4]));
      for (const side of [-1, 1]) {
        const w = r.int(100, 124);
        const sx = Math.max(w / 2 + 6, Math.min(444 - w / 2, x + side * (w / 2 + 36)));
        const ledge = k.floor(sx, r.int(560, 650), w);
        k.veggie(ledge, sx);
      }
    },
  },
  lever: {
    name: 'Lever Smash',
    build(k, r) {
      const w = r.int(160, 200);
      const side = r.pick([-1, 1]);
      const x = 225 + side * r.int(20, 50);
      const floor = k.floor(225, 655, 390);
      k.seesaw(x, r.int(552, 562), w);
      k.veggie(floor, x + side * (w / 2 - r.int(10, 24)));
      k.veggie(floor, x - side * (w / 2 + r.int(32, 46)));
      k.weight(x + side * (w / 2 - r.int(16, 30)), r.int(260, 350), r.int(20, 25));
    },
  },
  hotChain: {
    name: 'Hot Chain',
    build(k, r) {
      const floor = k.floor(225, r.int(620, 660), 390);
      const xs = [70, 122, 176, 230, 284, 338, 384].slice(r.int(0, 1), r.int(5, 6));
      const middle = r.int(1, xs.length - 2);
      xs.forEach((x, i) => {
        if (i === middle) k.bomb(floor, x);
        else if (Math.abs(i - middle) === 2) k.crate(floor, x);
        else k.veggie(floor, x, Math.abs(i - middle) === 1 ? 'chili' : r.pick(['tomato', 'onion']));
      });
    },
  },
  towers: {
    name: 'Scatter',
    build(k, r) {
      const special = r.pick(['glass', 'oil', 'none']);
      const columns = [r.int(100, 122), r.int(210, 240), r.int(328, 350)];
      const level = r.int(440, 580);
      columns.forEach((x, i) => {
        const w = r.int(84, 100);
        const y = level + r.int(-45, 45);
        const plain = special === 'none' || i !== 1;
        const base = plain ? k.floor(x, y, w) : k.shelf(x, Math.min(y, 520), w, { [special]: true });
        k.veggie(base, x);
        if (!plain && y < 540) k.blades(k.floor(x, 655, 110), x, 80);
      });
    },
  },
  trampoline: {
    name: 'Trampoline',
    build(k, r) {
      const side = r.pick([-1, 1]);
      k.jelly(225 - side * r.int(90, 120), r.int(500, 560), r.int(100, 130), side * r.int(16, 28));
      const floor = k.floor(225 + side * r.int(76, 90), r.int(600, 655), r.int(190, 220));
      k.veggie(floor, floor.x - 26);
      k.veggie(floor, floor.x + 26);
      k.shelf(floor.x, floor.y - r.int(150, 190), r.int(110, 150), { glass: r.chance(0.5) });
    },
  },

  bossRope: {
    name: 'Pumpkin King',
    boss: true,
    build(k, r) {
      const floor = k.floor(225, r.int(630, 655), 390);
      const x = r.int(190, 260);
      k.veggie(floor, x, 'pumpkin');
      k.weight(x + r.int(-16, 16), r.int(270, 360), r.int(24, 28));
      k.veggie(floor, x + r.pick([-1, 1]) * r.int(74, 100));
    },
  },
  bossGlass: {
    name: 'Pumpkin Pit',
    boss: true,
    build(k, r) {
      const floor = k.floor(225, r.int(635, 655), 390);
      const x = r.int(180, 270);
      const w = r.int(130, 170);
      const pane = k.shelf(x, r.int(420, 470), w, { glass: true });
      k.veggie(pane, x, 'pumpkin');
      k.blades(floor, x, w + 20);
      k.veggie(floor, x > 225 ? r.int(70, 78) : r.int(372, 380));
    },
  },
  bossBomb: {
    name: 'Pumpkin Boom',
    boss: true,
    build(k, r) {
      const floor = k.floor(225, r.int(630, 655), 390);
      const x = r.int(195, 255);
      k.veggie(floor, x, 'pumpkin');
      k.bomb(floor, x - r.int(62, 74));
      if (r.chance(0.6)) k.bomb(floor, x + r.int(62, 74));
      else k.veggie(floor, x + r.int(64, 90));
      k.crate(floor, r.chance(0.5) ? 70 : 380);
    },
  },
  bossGuard: {
    name: 'Pumpkin Guard',
    boss: true,
    build(k, r) {
      const floor = k.floor(225, r.int(630, 655), 390);
      const x = r.int(195, 255);
      k.veggie(floor, x, 'pumpkin');
      k.veggie(floor, x + r.pick([-1, 1]) * r.int(68, 100));
      if (r.chance(0.5)) k.eggPerch(r.pick([-1, 1]));
    },
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
export const isBossTemplate = (id) => !!TEMPLATES[id].boss;
export const getTemplateName = (id) => TEMPLATES[id].name;

export function buildLayout(templateId, seed, style) {
  const r = createRandom(seed);
  const kit = createKit(r, style);
  TEMPLATES[templateId].build(kit, r);
  return kit.L;
}

/** Puts the bonus coin under the hinted line, clear of everything solid. */
export function placeCoin(layout, hint) {
  const x = hint.reduce((sum, p) => sum + p.x, 0) / hint.length;
  const y = Math.max(...hint.map((p) => p.y));
  const solids = ['platforms', 'blades', 'fans', 'jellies', 'seesaws', 'crates', 'veggies', 'eggs', 'bombs', 'weights']
    .flatMap((key) => layout[key] || []);
  const isFree = (cy) => solids.every((s) => {
    const halfW = (s.w ?? 60) / 2 + 24;
    const halfH = (s.h ?? 60) / 2 + 24;
    return Math.abs(s.x - x) > halfW || Math.abs(s.y - cy) > halfH;
  });
  const cy = [90, 130, 60, 170, 45].map((d) => y + d).find(isFree);
  return cy === undefined ? [] : [{ x: Math.round(x), y: Math.round(cy) }];
}

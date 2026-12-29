/**
 * Veggie character art.
 *
 * Bodies never change shape, so each one is painted once at high resolution and
 * reused every frame. Only faces and limbs are drawn live.
 */

const SPRITE_SIZE = 104; // stage px, roomy enough for stems and tips
const SPRITE_SCALE = 4; // keeps edges crisp at high DPR and during the kill-cam zoom

const LOOKS = {
  tomato: { outline: '#5C0E17', limbs: ['#FF7468', '#B31B22'], mood: 'cheerful', faceY: 3 },
  onion: { outline: '#3F1450', limbs: ['#DDA0EC', '#74308A'], mood: 'teary', faceY: 4 },
  chili: { outline: '#64140A', limbs: ['#FF8F4A', '#B8260F'], mood: 'fierce', faceY: -1 },
  pumpkin: { outline: '#5E2A05', limbs: ['#FFB347', '#C25A08'], mood: 'fierce', faceY: 3 },
  egg: { outline: '#5E3B06', limbs: ['#FFE082', '#C48400'], mood: 'shy', faceY: 2 },
};

export function getVeggieLook(type) {
  return LOOKS[type] || LOOKS.tomato;
}

const spriteCache = new Map();

export function drawVeggieBody(ctx, type, r, peeled = false) {
  const key = peeled ? `${type}-peeled` : type;
  let sprite = spriteCache.get(key);
  if (!sprite) {
    sprite = document.createElement('canvas');
    sprite.width = SPRITE_SIZE * SPRITE_SCALE;
    sprite.height = SPRITE_SIZE * SPRITE_SCALE;
    const c = sprite.getContext('2d');
    c.scale(SPRITE_SCALE, SPRITE_SCALE);
    c.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    if (peeled) c.filter = 'saturate(0.5) brightness(1.35)';
    (PAINTERS[type] || PAINTERS.tomato)(c, r, getVeggieLook(type).outline);
    spriteCache.set(key, sprite);
  }
  ctx.drawImage(sprite, -SPRITE_SIZE / 2, -SPRITE_SIZE / 2, SPRITE_SIZE, SPRITE_SIZE);
}

function radial(c, x, y, r0, x1, y1, r1, stops) {
  const g = c.createRadialGradient(x, y, r0, x1, y1, r1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

/** Fill a body shape, paint details clipped inside it, then outline it. */
function paintBody(c, path, fill, outline, details) {
  c.fillStyle = fill;
  c.fill(path);
  c.save();
  c.clip(path);
  details();
  c.restore();
  c.strokeStyle = outline;
  c.lineWidth = 2.8;
  c.stroke(path);
}

function paintGloss(c, x, y, rx, ry, tilt) {
  c.fillStyle = 'rgba(255, 255, 255, 0.5)';
  c.beginPath();
  c.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = 'rgba(255, 255, 255, 0.95)';
  c.beginPath();
  c.ellipse(x - rx * 0.25, y - ry * 0.1, rx * 0.42, ry * 0.42, tilt, 0, Math.PI * 2);
  c.fill();
}

const PAINTERS = {
  pumpkin(c, r, outline) {
    const body = new Path2D();
    body.ellipse(0, r * 0.06, r * 1.04, r * 0.94, 0, 0, Math.PI * 2);
    const fill = radial(c, -r * 0.35, -r * 0.4, r * 0.1, 0, r * 0.1, r * 1.2, [
      [0, '#FFC46B'],
      [0.4, '#FF9726'],
      [0.8, '#EC6F0C'],
      [1, '#B84C05'],
    ]);
    paintBody(c, body, fill, outline, () => {
      c.strokeStyle = 'rgba(140, 52, 0, 0.4)';
      c.lineWidth = 3;
      for (const rx of [0.26, 0.62, 0.9]) {
        c.beginPath();
        c.ellipse(0, r * 0.06, r * rx, r * 0.96, 0, 0, Math.PI * 2);
        c.stroke();
      }
      paintGloss(c, -r * 0.58, -r * 0.42, r * 0.2, r * 0.12, -0.7);
    });

    const base = -r * 0.8;
    const crown = new Path2D();
    crown.moveTo(-16, base + 4);
    for (const [x, y] of [[-19, -11], [-9, -4], [0, -15], [9, -4], [19, -11], [16, 4]]) crown.lineTo(x, base + y);
    crown.closePath();
    c.fillStyle = '#FFD84A';
    c.fill(crown);
    c.strokeStyle = outline;
    c.lineWidth = 2.6;
    c.stroke(crown);
    c.fillStyle = '#E8364B';
    c.beginPath();
    c.arc(0, base - 1, 2.6, 0, Math.PI * 2);
    c.fill();
  },

  tomato(c, r, outline) {
    const body = new Path2D();
    body.moveTo(0, -r * 0.8);
    body.bezierCurveTo(r * 0.28, -r * 1.06, r * 0.92, -r * 0.98, r * 1.05, -r * 0.2);
    body.bezierCurveTo(r * 1.14, r * 0.5, r * 0.64, r * 1.02, 0, r * 1.02);
    body.bezierCurveTo(-r * 0.64, r * 1.02, -r * 1.14, r * 0.5, -r * 1.05, -r * 0.2);
    body.bezierCurveTo(-r * 0.92, -r * 0.98, -r * 0.28, -r * 1.06, 0, -r * 0.8);
    body.closePath();

    const fill = radial(c, -r * 0.35, -r * 0.45, r * 0.1, 0, r * 0.1, r * 1.25, [
      [0, '#FF8F80'],
      [0.35, '#FF4A45'],
      [0.75, '#E3202B'],
      [1, '#A80F20'],
    ]);
    paintBody(c, body, fill, outline, () => {
      // Plump lobes
      c.strokeStyle = 'rgba(130, 8, 24, 0.3)';
      c.lineWidth = 2.4;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * r * 0.1, -r * 0.8);
        c.bezierCurveTo(side * r * 0.72, -r * 0.66, side * r * 0.84, r * 0.3, side * r * 0.5, r);
        c.stroke();
      }
      // Warm light bouncing off the ground
      c.strokeStyle = 'rgba(255, 190, 150, 0.5)';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(0, 0, r * 0.86, Math.PI * 0.16, Math.PI * 0.42);
      c.stroke();
      paintGloss(c, -r * 0.6, -r * 0.5, r * 0.24, r * 0.14, -0.75);
    });

    // Leafy crown
    const top = -r * 0.82;
    const leaves = new Path2D();
    for (const [tx, ty, w] of [[-17, 7, 5], [-9.5, 12, 4.5], [9.5, 12, 4.5], [17, 7, 5], [0, 9, 4.5]]) {
      const len = Math.hypot(tx, ty);
      const nx = (-ty / len) * w;
      const ny = (tx / len) * w;
      leaves.moveTo(0, top - 2);
      leaves.quadraticCurveTo(tx * 0.5 + nx, top + ty * 0.3 + ny - 3, tx, top + ty);
      leaves.quadraticCurveTo(tx * 0.5 - nx, top + ty * 0.3 - ny - 1, 0, top - 2);
      leaves.closePath();
    }
    c.strokeStyle = '#0F4A26';
    c.lineWidth = 4;
    c.stroke(leaves);
    c.fillStyle = '#3CCB5A';
    c.fill(leaves);
    paintStalk(c, 0, top, 3, top - 8, 8, top - 10, 4.6);
  },

  onion(c, r, outline) {
    // Sprouting green shoots sit behind the bulb
    const tip = -r * 1.16;
    for (const [mx, my, ex, ey] of [[-3, tip - 9, -11, tip - 11], [2, tip - 10, 3, tip - 15], [6, tip - 5, 12, tip - 8]]) {
      paintStalk(c, 0, tip + 5, mx, my, ex, ey, 3.8);
    }

    const body = new Path2D();
    body.moveTo(0, tip);
    body.bezierCurveTo(r * 0.12, -r * 0.92, r * 0.42, -r * 0.84, r * 0.72, -r * 0.6);
    body.bezierCurveTo(r * 1.32, -r * 0.1, r * 1.12, r * 1.0, 0, r * 1.02);
    body.bezierCurveTo(-r * 1.12, r * 1.0, -r * 1.32, -r * 0.1, -r * 0.72, -r * 0.6);
    body.bezierCurveTo(-r * 0.42, -r * 0.84, -r * 0.12, -r * 0.92, 0, tip);
    body.closePath();

    const fill = radial(c, -r * 0.35, -r * 0.35, r * 0.1, 0, r * 0.15, r * 1.25, [
      [0, '#F6C6FF'],
      [0.35, '#D07BE6'],
      [0.75, '#A447C2'],
      [1, '#6E2490'],
    ]);
    paintBody(c, body, fill, outline, () => {
      // Papery skin stripes that follow the bulb
      for (const [bend, color, width] of [
        [1.18, 'rgba(94, 24, 122, 0.34)', 2.4],
        [0.74, 'rgba(255, 236, 255, 0.5)', 2.2],
        [0.3, 'rgba(94, 24, 122, 0.22)', 2],
      ]) {
        c.strokeStyle = color;
        c.lineWidth = width;
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(0, tip);
          c.bezierCurveTo(side * r * bend * 0.5, -r * 0.7, side * r * bend * 1.1, r * 0.2, side * r * bend * 0.35, r * 1.05);
          c.stroke();
        }
      }
      paintGloss(c, -r * 0.62, -r * 0.24, r * 0.13, r * 0.25, 0.5);
    });
  },

  chili(c, r, outline) {
    // A real pepper: broad shoulders tapering into a curled, pointed tip
    const body = new Path2D();
    body.moveTo(-r * 0.2, -r * 1.02);
    body.bezierCurveTo(-r * 0.95, -r * 1.08, -r * 1.12, -r * 0.3, -r * 0.92, r * 0.24);
    body.bezierCurveTo(-r * 0.7, r * 0.86, -r * 0.1, r * 1.12, r * 0.52, r * 1.02);
    body.bezierCurveTo(r * 1.08, r * 0.94, r * 1.46, r * 0.62, r * 1.6, r * 0.08);
    body.bezierCurveTo(r * 1.32, r * 0.42, r * 1.1, r * 0.5, r * 0.88, r * 0.42);
    body.bezierCurveTo(r * 0.98, r * 0.05, r * 1.06, -r * 0.42, r * 0.86, -r * 0.76);
    body.bezierCurveTo(r * 0.68, -r * 1.06, r * 0.2, -r * 1.06, -r * 0.2, -r * 1.02);
    body.closePath();

    const fill = c.createLinearGradient(-r, -r, r * 1.2, r);
    fill.addColorStop(0, '#FFB04A');
    fill.addColorStop(0.35, '#FF6A1F');
    fill.addColorStop(0.75, '#F0380F');
    fill.addColorStop(1, '#B51D08');
    paintBody(c, body, fill, outline, () => {
      c.strokeStyle = 'rgba(140, 20, 4, 0.32)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-r * 0.86, r * 0.3);
      c.bezierCurveTo(-r * 0.4, r * 0.98, r * 0.6, r * 1.02, r * 1.3, r * 0.52);
      c.stroke();
      paintGloss(c, -r * 0.66, -r * 0.56, r * 0.13, r * 0.26, 0.45);
    });

    // Green cap and hooked stalk
    const top = -r * 0.98;
    paintStalk(c, 0, top, 0, top - 11, 10, top - 13, 5.4);
    const cap = new Path2D();
    cap.moveTo(-r * 0.62, top + 5);
    cap.quadraticCurveTo(-r * 0.5, top - 6, 0, top - 5);
    cap.quadraticCurveTo(r * 0.5, top - 6, r * 0.62, top + 5);
    cap.quadraticCurveTo(r * 0.36, top + 2, r * 0.22, top + 7);
    cap.quadraticCurveTo(0, top + 2, -r * 0.22, top + 7);
    cap.quadraticCurveTo(-r * 0.36, top + 2, -r * 0.62, top + 5);
    cap.closePath();
    c.fillStyle = '#43C95C';
    c.fill(cap);
    c.strokeStyle = '#0F4A26';
    c.lineWidth = 2.2;
    c.stroke(cap);
  },
};

function paintStalk(c, x0, y0, mx, my, x1, y1, width) {
  const stalk = new Path2D();
  stalk.moveTo(x0, y0);
  stalk.quadraticCurveTo(mx, my, x1, y1);
  c.strokeStyle = '#0F4A26';
  c.lineWidth = width + 2.6;
  c.stroke(stalk);
  c.strokeStyle = '#4FD66A';
  c.lineWidth = width - 0.6;
  c.stroke(stalk);
}

/**
 * Expressive face. Calm characters show their own mood; everyone panics as
 * danger gets close.
 */
export function drawFace(ctx, { type, scared = 0, blinkOffset = 0, lookX = 0, lookY = 0, time = 0, watching = false, happy = false }) {
  const { outline, mood, faceY } = getVeggieLook(type);
  const panic = !happy && scared > 0.45;
  const uneasy = !happy && !panic && (watching || scared > 0.2);
  const y = faceY;
  const eyeX = 7.9;
  const eyeY = y - 3;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Cheeks
  ctx.fillStyle = type === 'egg' ? 'rgba(255, 128, 96, 0.45)' : 'rgba(255, 170, 190, 0.5)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 13, y + 5.5, 3.6, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const blinking = !panic && Math.sin(time * 1.7 + blinkOffset) > 0.965;
  if (happy) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * eyeX, eyeY + 2, 5, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  } else if (blinking) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * eyeX, eyeY - 1, 5, Math.PI * 0.15, Math.PI * 0.85);
      ctx.stroke();
    }
  } else {
    const grow = panic ? 1.14 : 1;
    const rx = 6.5 * grow;
    const ry = 7.6 * grow;
    const idleX = Math.sin(time * 1.1 + blinkOffset) * 0.6;
    const px = (panic || uneasy ? lookX : idleX) * 2.2;
    const py = panic || uneasy ? Math.min(lookY, watching ? -0.7 : 1) * 2.4 : 0.6;
    const pupil = panic ? 2.5 : 4.3;
    for (const side of [-1, 1]) {
      const ex = side * eyeX;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1C1524';
      ctx.beginPath();
      ctx.arc(ex + px - side * 0.7, eyeY + py, pupil, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + px - side * 0.7 - pupil * 0.32, eyeY + py - pupil * 0.38, pupil * 0.4, 0, Math.PI * 2);
      ctx.arc(ex + px - side * 0.7 + pupil * 0.4, eyeY + py + pupil * 0.42, pupil * 0.19, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Eyebrows
  if (!happy && (panic || uneasy || mood === 'fierce' || mood === 'teary')) {
    const fierce = mood === 'fierce' && !panic;
    const inner = fierce ? 3.2 : -2.4;
    const lift = panic ? 13 : 11;
    ctx.strokeStyle = outline;
    ctx.lineWidth = fierce ? 3.2 : 2.4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(side * 13, eyeY - lift + (fierce ? -1 : 2.2));
      ctx.lineTo(side * 4.2, eyeY - lift + inner + 1);
      ctx.stroke();
    }
  }

  drawMouth(ctx, y + 8, { outline, mood: happy ? 'cheerful' : mood, panic, uneasy, time, blinkOffset });

  // Onions cry; everyone sweats in a panic
  if (panic || (mood === 'teary' && !blinking && !happy)) {
    const t = (time * (panic ? 2.2 : 0.7) + blinkOffset) % 1;
    const side = panic ? 1 : -1;
    const dx = side * (panic ? 17 : 12.5);
    const dy = panic ? eyeY - 9 + t * 7 : eyeY + 5 + t * 9;
    ctx.globalAlpha *= 1 - t * t;
    ctx.fillStyle = '#7FD4FF';
    ctx.strokeStyle = '#1B6FB0';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(dx, dy - 4);
    ctx.quadraticCurveTo(dx + 4.4, dy + 2.4, dx, dy + 3.6);
    ctx.quadraticCurveTo(dx - 4.4, dy + 2.4, dx, dy - 4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawMouth(ctx, y, { outline, mood, panic, uneasy, time, blinkOffset }) {
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.1;
  if (panic) {
    // Open scream with a tongue
    const open = 5.4 + Math.sin(time * 24 + blinkOffset) * 0.7;
    ctx.fillStyle = '#5A1022';
    ctx.beginPath();
    ctx.ellipse(0, y + 2, 5.2, open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF7F98';
    ctx.beginPath();
    ctx.ellipse(0, y + open - 0.8, 3.4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, y + 2, 5.2, open, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (uneasy) {
    const wobble = Math.sin(time * 14 + blinkOffset) * 0.6;
    ctx.beginPath();
    ctx.moveTo(-5, y + wobble);
    ctx.quadraticCurveTo(-2.5, y - 2.4, 0, y);
    ctx.quadraticCurveTo(2.5, y + 2.4, 5, y - wobble);
    ctx.stroke();
  } else if (mood === 'fierce') {
    // Gritted grin
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-6, y - 1);
    ctx.quadraticCurveTo(0, y + 0.6, 6, y - 1);
    ctx.quadraticCurveTo(5, y + 4.6, 0, y + 4.6);
    ctx.quadraticCurveTo(-5, y + 4.6, -6, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (const x of [-2.4, 0, 2.4]) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 4.2);
    }
    ctx.stroke();
  } else if (mood === 'teary') {
    ctx.beginPath();
    ctx.arc(0, y + 4, 4, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  } else if (mood === 'shy') {
    ctx.beginPath();
    ctx.arc(0, y - 1.4, 3.6, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  } else {
    // Cheerful open smile
    ctx.fillStyle = '#5A1022';
    ctx.beginPath();
    ctx.moveTo(-5.4, y - 1);
    ctx.quadraticCurveTo(0, y + 0.8, 5.4, y - 1);
    ctx.quadraticCurveTo(4.4, y + 5.4, 0, y + 5.4);
    ctx.quadraticCurveTo(-4.4, y + 5.4, -5.4, y - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF7F98';
    ctx.beginPath();
    ctx.ellipse(0, y + 3.8, 2.6, 1.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Art for hanging weights, fans, knives, glass and oil. */

const OUTLINE = '#1E2430';

export function drawWeight(ctx, w) {
  const { x, y } = w.body.position;
  if (w.rope) {
    ctx.lineCap = 'round';
    for (const [color, width, dash] of [[OUTLINE, 6.5, []], ['#D9B27A', 3.6, []], ['#9A6B35', 3.6, [2, 6]]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(w.anchor.x, w.anchor.y);
      ctx.lineTo(x, y - w.radius);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  // Ceiling hook stays behind after the rope is cut
  ctx.fillStyle = '#6B7687';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(w.anchor.x - 15, w.anchor.y - 8, 30, 11, 4);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(w.rope ? Math.atan2(x - w.anchor.x, w.anchor.y - y) + Math.PI : w.body.angle);
  const r = w.radius;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -r, 5, 0, Math.PI * 2);
  ctx.stroke();
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, 2, 0, 0, r * 1.1);
  g.addColorStop(0, '#9AA6B8');
  g.addColorStop(0.45, '#566072');
  g.addColorStop(1, '#2A303C');
  ctx.fillStyle = g;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F5D9A0';
  ctx.font = '700 13px Fredoka, Nunito, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KG', 0, 1);
  ctx.restore();
}

export function drawFan(ctx, f, time) {
  const z = f.zone;
  // Streaks show where and how the air moves
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#6FB9E8';
  ctx.lineWidth = 3;
  const [dx, dy] = f.dir === 'up' ? [0, -1] : f.dir === 'left' ? [-1, 0] : [1, 0];
  for (let i = 0; i < 9; i++) {
    const t = (time * (0.45 + f.power * 0.25) + i * 0.37) % 1;
    const across = ((i * 0.618) % 1 - 0.5) * 74;
    const along = 24 + t * (f.range - 34);
    const x = f.x + dx * along + dy * across;
    const y = f.y + dy * along + dx * across;
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.55;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + dx * 22, y + dy * 22);
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.fillStyle = '#E9F3F8';
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(-f.w / 2, -f.h / 2, f.w, f.h, 11);
  ctx.fill();
  ctx.stroke();
  ctx.save();
  ctx.rotate(time * 16);
  ctx.fillStyle = '#3E9BE0';
  for (let i = 0; i < 3; i++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.ellipse(0, -8.5, 4.6, 8.5, 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 17.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = OUTLINE;
  ctx.beginPath();
  ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBlades(ctx, b) {
  const count = Math.max(2, Math.round(b.w / 17));
  const step = b.w / count;
  const bottom = b.h / 2;
  const top = -b.h / 2 - 3;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = OUTLINE;
  for (let i = 0; i < count; i++) {
    const x = -b.w / 2 + step * (i + 0.5);
    const g = ctx.createLinearGradient(x - step / 2, 0, x + step / 2, 0);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.5, '#DDE7EE');
    g.addColorStop(0.52, '#A5B5C3');
    g.addColorStop(1, '#8496A6');
    const knife = new Path2D();
    knife.moveTo(x - step * 0.4, bottom - 5);
    knife.quadraticCurveTo(x - step * 0.38, top + 9, x + step * 0.2, top);
    knife.lineTo(x + step * 0.4, bottom - 5);
    knife.closePath();
    ctx.fillStyle = g;
    ctx.lineWidth = 2.6;
    ctx.fill(knife);
    if (i < b.stains * 2) {
      ctx.save();
      ctx.clip(knife);
      ctx.fillStyle = b.stainColor || '#E63232';
      ctx.fillRect(x - step / 2, top, step, 11);
      ctx.restore();
    }
    ctx.stroke(knife);
  }
  ctx.fillStyle = '#5A3A22';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-b.w / 2 - 2, bottom - 7, b.w + 4, 8, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** Drawn in place of a normal platform; the caller has moved to its centre. */
export function drawGlassPane(ctx, p, time) {
  ctx.fillStyle = 'rgba(168, 226, 246, 0.5)';
  ctx.strokeStyle = '#3B7C97';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 5);
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  for (let x = -p.w / 2 + 12; x < p.w / 2; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x + 12, -p.h / 2);
    ctx.lineTo(x + 22, -p.h / 2);
    ctx.lineTo(x + 8, p.h / 2);
    ctx.lineTo(x - 2, p.h / 2);
    ctx.fill();
  }
  const shine = ((time * 0.35) % 1) * (p.w + 80) - p.w / 2 - 40;
  ctx.fillRect(shine, -p.h / 2, 7, p.h);
  ctx.restore();
  ctx.stroke();
}

export function drawOilCoat(ctx, p, time) {
  const top = -p.h / 2;
  ctx.fillStyle = '#F2B21B';
  ctx.strokeStyle = '#8A5A00';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-p.w / 2 + 3, top - 2);
  ctx.lineTo(p.w / 2 - 3, top - 2);
  const waves = Math.max(3, Math.round(p.w / 26));
  for (let i = waves; i > 0; i--) {
    const x1 = -p.w / 2 + 3 + ((p.w - 6) * (i - 1)) / waves;
    const x0 = -p.w / 2 + 3 + ((p.w - 6) * i) / waves;
    ctx.quadraticCurveTo((x0 + x1) / 2, top + (i % 2 ? 17 : 9), x1, top + 5);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  const glint = ((time * 0.3) % 1) * (p.w - 50) - p.w / 2 + 12;
  ctx.beginPath();
  ctx.roundRect(glint, top - 0.5, 26, 3, 1.5);
  ctx.fill();
}

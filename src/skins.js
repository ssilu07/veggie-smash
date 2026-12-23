export const BRUSH_SKINS = [
  {
    id: 'steel',
    name: 'Steel Blue',
    cost: 0,
    tag: 'DEFAULT',
    base: '#4C9AFF',
    mid: '#2E78E8',
    highlight: '#A9D2FF',
    outline: '#1E2430',
    glow: 'rgba(76, 154, 255, 0.28)',
    preview: 'linear-gradient(135deg, #A9D2FF 0%, #4C9AFF 45%, #2E78E8 100%)',
    style: 'glossy',
  },
  {
    id: 'wood',
    name: 'Classic Wood',
    cost: 120,
    tag: 'COZY',
    base: '#C68642',
    mid: '#9B5F26',
    highlight: '#E9B980',
    outline: '#1E2430',
    glow: 'rgba(198, 134, 66, 0.28)',
    preview: 'linear-gradient(135deg, #E9B980 0%, #C68642 50%, #8C511B 100%)',
    style: 'wood',
  },
  {
    id: 'gold',
    name: 'Golden Bar',
    cost: 250,
    tag: 'LUXE',
    base: '#FFD147',
    mid: '#E59F10',
    highlight: '#FFF3B0',
    outline: '#1E2430',
    glow: 'rgba(255, 209, 71, 0.48)',
    preview: 'linear-gradient(135deg, #FFF3B0 0%, #FFD147 45%, #D98A00 100%)',
    style: 'metal',
  },
  {
    id: 'mint',
    name: 'Neon Mint',
    cost: 400,
    tag: 'GLOW',
    base: '#2EE5B5',
    mid: '#0FA88A',
    highlight: '#B9FFE9',
    outline: '#1E2430',
    glow: 'rgba(46, 229, 181, 0.52)',
    preview: 'linear-gradient(135deg, #B9FFE9 0%, #2EE5B5 48%, #0FA88A 100%)',
    style: 'neon',
  },
  {
    id: 'lava',
    name: 'Lava Chili',
    cost: 600,
    tag: 'FIERY',
    base: '#FF5D3A',
    mid: '#C92519',
    highlight: '#FFC46B',
    outline: '#1E2430',
    glow: 'rgba(255, 93, 58, 0.52)',
    preview: 'linear-gradient(135deg, #FFC46B 0%, #FF5D3A 48%, #B71C1C 100%)',
    style: 'lava',
  },
  {
    id: 'rainbow',
    name: 'Rainbow Candy',
    cost: 900,
    tag: 'LEGEND',
    base: '#FF6EC7',
    mid: '#7C5CFF',
    highlight: '#FFFFFF',
    outline: '#1E2430',
    glow: 'rgba(255, 110, 199, 0.48)',
    preview: 'linear-gradient(90deg, #FF5E7E, #FFB84D, #FFE652, #4FE09B, #4CC2FF, #B06CFF)',
    style: 'rainbow',
  },
];

export function getSkinById(id) {
  return BRUSH_SKINS.find((s) => s.id === id) || BRUSH_SKINS[0];
}

function tracePolyline(ctx, points) {
  if (!points || points.length === 0) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  if (points.length === 1) {
    ctx.lineTo(points[0].x + 0.01, points[0].y);
    return;
  }
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i].x, points[i].y);
  }
}

export function renderStyledStroke(ctx, points, width, skin, time = 0, isPreview = false) {
  if (!points || points.length === 0) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (isPreview) {
    ctx.globalAlpha = 0.86;
  }

  // Outer glow for neon, gold, lava, rainbow
  if (skin.style === 'neon' || skin.style === 'lava' || skin.style === 'metal' || skin.style === 'rainbow') {
    ctx.save();
    ctx.shadowColor = skin.glow;
    ctx.shadowBlur = skin.style === 'neon' ? 16 : 11;
    tracePolyline(ctx, points);
    ctx.strokeStyle = skin.glow;
    ctx.lineWidth = width + 3.5;
    ctx.stroke();
    ctx.restore();
  }

  // Crisp cartoon outline (#1E2430)
  tracePolyline(ctx, points);
  ctx.strokeStyle = skin.outline;
  ctx.lineWidth = width + 3;
  ctx.stroke();

  // Main fill stroke
  tracePolyline(ctx, points);
  if (skin.style === 'rainbow' && points.length >= 1) {
    const first = points[0];
    const last = points[points.length - 1];
    const dx = last.x - first.x;
    const dy = last.y - first.y;
    const dist = Math.hypot(dx, dy);
    const gx = dist > 1 ? last.x : first.x + 80;
    const gy = dist > 1 ? last.y : first.y;
    const grad = ctx.createLinearGradient(first.x, first.y, gx, gy);
    const shift = (time * 0.4) % 1;
    const palette = ['#FF5E7E', '#FFB84D', '#FFE652', '#4FE09B', '#4CC2FF', '#B06CFF', '#FF5E7E'];
    for (let i = 0; i < palette.length; i++) {
      const idx = Math.floor((i + shift * 6) % 6);
      grad.addColorStop(i / (palette.length - 1), palette[idx]);
    }
    ctx.strokeStyle = grad;
  } else {
    ctx.strokeStyle = skin.base;
  }
  ctx.lineWidth = width;
  ctx.stroke();

  // Subtle shaded core / texture accent
  if (skin.style === 'wood') {
    ctx.save();
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = 2;
    tracePolyline(ctx, points);
    ctx.strokeStyle = 'rgba(110, 56, 15, 0.35)';
    ctx.lineWidth = width * 0.42;
    ctx.stroke();
    ctx.restore();
  } else if (skin.style === 'lava') {
    ctx.save();
    ctx.setLineDash([7, 10]);
    ctx.lineDashOffset = -time * 18;
    tracePolyline(ctx, points);
    ctx.strokeStyle = 'rgba(255, 224, 120, 0.65)';
    ctx.lineWidth = width * 0.34;
    ctx.stroke();
    ctx.restore();
  } else if (skin.style === 'metal') {
    tracePolyline(ctx, points);
    ctx.strokeStyle = 'rgba(170, 105, 0, 0.3)';
    ctx.lineWidth = width * 0.72;
    ctx.stroke();
  }

  // Glossy specular highlight ribbon
  ctx.save();
  ctx.translate(0, -width * 0.17);
  tracePolyline(ctx, points);
  ctx.strokeStyle = skin.style === 'rainbow' ? 'rgba(255,255,255,0.68)' : skin.highlight;
  ctx.globalAlpha = (isPreview ? 0.86 : 1) * (skin.style === 'neon' ? 0.8 : 0.62);
  ctx.lineWidth = Math.max(2.5, width * 0.28);
  ctx.stroke();
  ctx.restore();

  // Preview pencil dash ring
  if (isPreview) {
    ctx.save();
    ctx.setLineDash([5, 6]);
    tracePolyline(ctx, points);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

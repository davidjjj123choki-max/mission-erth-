import type { ElementSceneState } from '../types';

export interface SceneRenderCtx {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  time: number;       // smooth elapsed seconds (delta accumulated)
  t: number;          // smoothly damped stageParam 0..1
  state: ElementSceneState;
  isTitle: boolean;
}

let frameEyeShift = 0; // -1 left eye, +1 right eye, 0 mono 2D
let frameDepthPx = 14; // pixels per unit z-depth

export function setFrameStereo(eyeShift: number, depthPx: number): void {
  frameEyeShift = eyeShift;
  frameDepthPx = depthPx;
}

/** Returns horizontal parallax offset in CSS pixels for a given z-depth (-1 far .. +1 near). */
export function stereoShift(z: number): number {
  return -frameEyeShift * z * frameDepthPx;
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const k = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return k * k * (3 - 2 * k);
}

/** Deterministic pseudo-random 0..1 */
export function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function mixHex(hexA: string, hexB: string, t: number): string {
  const k = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * k);
  const g = Math.round(((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * k);
  const bl = Math.round((a & 255) + ((b & 255) - (a & 255)) * k);
  return `rgb(${r},${g},${bl})`;
}

export function drawSkyGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stops: [number, string][]
): void {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function drawGlowOrb(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  innerColor: string,
  outerColor: string
): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.45, outerColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawStarfield(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  count = 95,
  alpha = 0.85,
  maxYRatio = 0.72
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const zDepth = -1.0 + seeded(i * 13.7) * 0.65; // stars always sink DEEP behind the screen (-1.0..-0.35)
    const sx = (seeded(i * 3.17) * (w + 60) - 30) + stereoShift(zDepth);
    const sy = seeded(i * 7.41 + 1.2) * h * maxYRatio;
    const r = 0.65 + seeded(i * 11.3) * 1.95;
    const twinkle = 0.55 + 0.45 * Math.sin(time * (1.1 + seeded(i * 5.2) * 2.2) + i * 1.7);
    const warm = i % 11 === 0;
    const cool = i % 7 === 0;
    const rgb = warm ? '254, 240, 198' : cool ? '186, 230, 253' : '226, 240, 255';
    ctx.fillStyle = `rgba(${rgb}, ${(alpha * twinkle * (0.4 + seeded(i * 9.7) * 0.6)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSunWithRays(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number,
  color = '#fde047',
  glowAlpha = 0.48
): void {
  drawGlowOrb(ctx, x, y, r * 3.6, `rgba(254,240,138,${glowAlpha})`, `rgba(249,115,22,${glowAlpha * 0.35})`);

  // Soft rotating rays
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.09);
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const len = r * (1.65 + 0.35 * Math.sin(time * 1.8 + i * 1.3));
    ctx.save();
    ctx.rotate(a);
    const rg = ctx.createLinearGradient(r * 0.9, 0, len, 0);
    rg.addColorStop(0, `rgba(253, 224, 71, ${(glowAlpha * 0.45).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(r * 0.9, -r * 0.1);
    ctx.lineTo(len, 0);
    ctx.lineTo(r * 0.9, r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  const sg = ctx.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.1, x, y, r);
  sg.addColorStop(0, '#fffbeb');
  sg.addColorStop(0.55, color);
  sg.addColorStop(1, '#f59e0b');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawLayeredWaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseY: number,
  time: number,
  colors: string[],
  amp = 11,
  speed = 1.4
): void {
  const step = Math.max(12, Math.floor(w / 90));
  for (let li = 0; li < colors.length; li++) {
    const yOff = baseY + li * (amp * 1.9);
    const freq = 0.0075 + li * 0.0022;
    const layerAmp = amp * (1 - li * 0.1);
    const phase = time * (speed * (0.8 + li * 0.25)) + li * 1.9;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w + step; x += step) {
      const y =
        yOff +
        Math.sin(x * freq + phase) * layerAmp +
        Math.sin(x * freq * 2.1 - phase * 0.7) * (layerAmp * 0.35);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = colors[li];
    ctx.fill();

    // Subtle sunlit crest highlight
    ctx.beginPath();
    for (let x = 0; x <= w + step; x += step) {
      const y =
        yOff +
        Math.sin(x * freq + phase) * layerAmp +
        Math.sin(x * freq * 2.1 - phase * 0.7) * (layerAmp * 0.35);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = li === 0 ? 'rgba(186, 230, 253, 0.55)' : 'rgba(125, 211, 252, 0.18)';
    ctx.lineWidth = li === 0 ? 2.5 : 1.3;
    ctx.stroke();
  }
}

export function drawMountainRange(
  ctx: CanvasRenderingContext2D,
  w: number,
  baseY: number,
  peakHeight: number,
  seedOffset: number,
  fillTop: string,
  fillBot: string,
  snowRatio = 0.28,
  hEnd = baseY + 260
): void {
  const pts: { x: number; y: number }[] = [];
  const segs = 26;
  for (let i = 0; i <= segs; i++) {
    const px = (i / segs) * w;
    const ridge =
      0.5 +
      0.34 * Math.sin(i * 0.85 + seedOffset) +
      0.24 * Math.cos(i * 1.9 + seedOffset * 1.7) +
      0.16 * Math.sin(i * 3.1 + seedOffset * 0.6);
    const py = baseY - Math.max(0.08, ridge) * peakHeight;
    pts.push({ x: px, y: py });
  }

  const g = ctx.createLinearGradient(0, baseY - peakHeight, 0, baseY + 60);
  g.addColorStop(0, fillTop);
  g.addColorStop(1, fillBot);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, hEnd);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.lineTo(w, hEnd);
  ctx.closePath();
  ctx.fill();

  if (snowRatio > 0) {
    const snowLine = baseY - peakHeight * (1 - snowRatio);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, hEnd);
    for (const p of pts) ctx.lineTo(p.x, p.y);
    ctx.lineTo(w, hEnd);
    ctx.closePath();
    ctx.clip();

    const sg = ctx.createLinearGradient(0, baseY - peakHeight, 0, snowLine + 24);
    sg.addColorStop(0, 'rgba(248, 250, 252, 0.94)');
    sg.addColorStop(0.75, 'rgba(224, 242, 254, 0.78)');
    sg.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, baseY - peakHeight - 10, w, snowLine - (baseY - peakHeight) + 34);
    ctx.restore();
  }
}

export function drawStylizedCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  darkness = 0, // 0 bright white, 1 storm slate
  alpha = 1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const topCol = mixHex('#f8fafc', '#334155', darkness);
  const midCol = mixHex('#e2e8f0', '#1e293b', darkness);
  const botCol = mixHex('#94a3b8', '#0f172a', darkness);

  const puffs: [number, number, number][] = [
    [-58, 12, 32],
    [-26, -12, 42],
    [16, -20, 48],
    [54, -4, 38],
    [76, 16, 26],
    [-80, 22, 24],
    [0, 18, 36],
    [40, 22, 28],
  ];

  // Under shadow
  ctx.fillStyle = botCol;
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py + 7);
    ctx.arc(px, py + 7, pr * 0.96, 0, Math.PI * 2);
  }
  ctx.fill();

  // Soft body gradient
  const cg = ctx.createLinearGradient(0, -68, 0, 48);
  cg.addColorStop(0, topCol);
  cg.addColorStop(0.65, midCol);
  cg.addColorStop(1, botCol);
  ctx.fillStyle = cg;
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  }
  ctx.fill();

  // Highlight rim
  ctx.fillStyle = darkness > 0.5 ? 'rgba(148,163,184,0.18)' : 'rgba(255,255,255,0.65)';
  ctx.beginPath();
  ctx.arc(16, -28, 34, Math.PI * 1.05, Math.PI * 1.9);
  ctx.fill();

  ctx.restore();
}

export function drawPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  sway: number,
  health = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = mixHex('#57534e', '#78350f', health);
  ctx.fillRect(-3.5 * s, -16 * s, 7 * s, 18 * s);

  const c1 = mixHex('#64748b', '#14532d', health);
  const c2 = mixHex('#78716c', '#15803d', health);
  const c3 = mixHex('#94a3b8', '#22c55e', health);

  const tiers: [number, number, number, string][] = [
    [-14, 24, 28, c1],
    [-31, 20, 25, c2],
    [-46, 15, 22, c3],
  ];
  for (let i = 0; i < tiers.length; i++) {
    const [ty, halfW, height, col] = tiers[i];
    const ox = sway * (i + 1) * 2.2 * s;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(ox, (ty - height) * s);
    ctx.lineTo(-halfW * s + ox * 0.35, ty * s);
    ctx.lineTo(halfW * s + ox * 0.35, ty * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawWindTurbine(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  angle: number,
  glow = false
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Pole
  const pg = ctx.createLinearGradient(-4, 0, 4, 0);
  pg.addColorStop(0, '#cbd5e1');
  pg.addColorStop(0.5, '#f8fafc');
  pg.addColorStop(1, '#94a3b8');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(-2.2, -96);
  ctx.lineTo(2.2, -96);
  ctx.lineTo(4, 0);
  ctx.closePath();
  ctx.fill();

  // Rotor
  ctx.translate(0, -96);
  if (glow) {
    drawGlowOrb(ctx, 0, 0, 24, 'rgba(56,189,248,0.45)', 'rgba(16,185,129,0.18)');
  }
  ctx.rotate(angle);
  ctx.fillStyle = '#f8fafc';
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(46, -0.8);
    ctx.lineTo(46, 0.8);
    ctx.lineTo(0, 3.2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color = '#f8fafc',
  size = 15,
  align: CanvasTextAlign = 'center',
  withPlate = true
): void {
  ctx.save();
  ctx.font = `700 ${size}px "Exo 2", "Manrope", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';

  if (withPlate) {
    const metrics = ctx.measureText(text);
    const padX = 12;
    const bh = size + 12;
    const bw = metrics.width + padX * 2;
    const bx = align === 'center' ? x - bw / 2 : align === 'right' ? x - bw + padX : x - padX;
    const by = y - bh / 2;
    ctx.fillStyle = 'rgba(6, 16, 30, 0.84)';
    roundRectPath(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
    ctx.shadowBlur = 6;
  }

  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 0.5);
  ctx.restore();
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawCurvedArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 3,
  dashPhase?: number
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  if (dashPhase !== undefined) {
    ctx.setLineDash([12, 10]);
    ctx.lineDashOffset = -dashPhase;
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Arrow head tangent at t=1
  const dx = x2 - cx;
  const dy = y2 - cy;
  const ang = Math.atan2(dy, dx);
  const head = 10 + lineWidth;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.45) * head, y2 - Math.sin(ang - 0.45) * head);
  ctx.lineTo(x2 - Math.cos(ang + 0.45) * head, y2 - Math.sin(ang + 0.45) * head);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAuroraBand(
  ctx: CanvasRenderingContext2D,
  w: number,
  yBase: number,
  height: number,
  time: number,
  colorA = 'rgba(52, 211, 153, 0.36)',
  colorB = 'rgba(56, 189, 248, 0.28)'
): void {
  const cols = 42;
  const dx = w / cols;
  for (let i = 0; i < cols; i++) {
    const x = i * dx;
    const wave =
      Math.sin(i * 0.28 + time * 1.1) * 26 +
      Math.sin(i * 0.14 - time * 0.65) * 18;
    const ribbonH = height * (0.65 + 0.35 * Math.sin(i * 0.4 + time * 1.6));
    const g = ctx.createLinearGradient(0, yBase + wave - ribbonH, 0, yBase + wave + 20);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.55, i % 2 === 0 ? colorA : colorB);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, yBase + wave - ribbonH, dx + 2, ribbonH + 24);
  }
}

export function drawFireworkBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number, // 0..1
  radius: number,
  color: string
): void {
  if (progress <= 0 || progress >= 1) return;
  const alpha = 1 - Math.pow(progress, 1.8);
  const sparks = 20;
  ctx.save();
  for (let i = 0; i < sparks; i++) {
    const a = (i / sparks) * Math.PI * 2;
    const dist = radius * Math.pow(progress, 0.68);
    const px = cx + Math.cos(a) * dist;
    const py = cy + Math.sin(a) * dist + progress * progress * 48;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha * (0.75 + 0.25 * seeded(i * 4.3));
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1.2, 4.2 * (1 - progress * 0.65)), 0, Math.PI * 2);
    ctx.fill();
  }
  drawGlowOrb(ctx, cx, cy, radius * 0.4 * (1 - progress * 0.7), `rgba(255,255,255,${alpha * 0.55})`, color);
  ctx.restore();
}

export function drawEarthGlobe(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  time: number,
  tiltRad = 0,
  showAtmosphere = true
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (showAtmosphere) {
    drawGlowOrb(ctx, 0, 0, r * 1.56, 'rgba(56,189,248,0.42)', 'rgba(14,165,233,0.14)');
    drawGlowOrb(ctx, -r * 0.25, -r * 0.22, r * 1.22, 'rgba(186,230,253,0.22)', 'rgba(56,189,248,0)');
  }
  ctx.rotate(tiltRad);

  // Axis pole with polished metallic endpoints
  if (Math.abs(tiltRad) > 0.01) {
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.44);
    ctx.lineTo(0, r * 1.44);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(0, -r * 1.44, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, r * 1.44, 4, 0, Math.PI * 2); ctx.fill();
  }

  // Ocean sphere
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  const og = ctx.createRadialGradient(-r * 0.36, -r * 0.32, r * 0.08, r * 0.1, r * 0.08, r * 1.12);
  og.addColorStop(0, '#38bdf8');
  og.addColorStop(0.38, '#0284c7');
  og.addColorStop(0.75, '#075985');
  og.addColorStop(1, '#082038');
  ctx.fillStyle = og;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  // Subtle latitude/equator shimmer band
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
  ctx.lineWidth = 1.1;
  for (const ly of [-0.48, 0, 0.48]) {
    ctx.beginPath();
    ctx.ellipse(0, ly * r, r * 1.05, r * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Multi-biome stylized continents (forests + deserts + highlands!)
  const shift = ((time * 16) % (r * 2.8)) - r * 1.4;
  const continents: { x: number; y: number; rx: number; ry: number; rot: number; desert?: boolean; ridge?: boolean }[] = [
    { x: -0.62, y: -0.34, rx: 0.38, ry: 0.25, rot: 0.28, ridge: true },
    { x: -0.42, y: 0.16, rx: 0.24, ry: 0.32, rot: -0.18, ridge: true },
    { x: 0.18, y: -0.24, rx: 0.45, ry: 0.26, rot: 0.14, desert: true },
    { x: 0.34, y: 0.22, rx: 0.3, ry: 0.3, rot: -0.12, desert: true },
    { x: 0.88, y: -0.12, rx: 0.32, ry: 0.26, rot: 0.22, ridge: true },
    { x: -1.12, y: -0.14, rx: 0.34, ry: 0.24, rot: 0.12 },
  ];
  for (let rep = -1; rep <= 1; rep++) {
    const repX = rep * r * 2.8;
    for (const c of continents) {
      const lx = c.x * r + shift + repX;
      const ly = c.y * r;
      // Shallow turquoise coastal shelf glow
      ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, c.rx * r * 1.12, c.ry * r * 1.12, c.rot, 0, Math.PI * 2);
      ctx.fill();

      // Rich emerald/olive landmass gradient
      const lg = ctx.createLinearGradient(lx - c.rx * r, ly - c.ry * r, lx + c.rx * r, ly + c.ry * r);
      lg.addColorStop(0, '#4ade80');
      lg.addColorStop(0.55, '#16a34a');
      lg.addColorStop(1, '#14532d');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.ellipse(lx, ly, c.rx * r, c.ry * r, c.rot, 0, Math.PI * 2);
      ctx.fill();

      // Desert ochre belt
      if (c.desert) {
        const dg = ctx.createLinearGradient(lx - c.rx * r * 0.5, ly, lx + c.rx * r * 0.5, ly + c.ry * r * 0.4);
        dg.addColorStop(0, '#fcd34d');
        dg.addColorStop(1, '#d97706');
        ctx.fillStyle = dg;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(lx + c.rx * r * 0.1, ly - c.ry * r * 0.08, c.rx * r * 0.56, c.ry * r * 0.34, c.rot, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Stylized mountain ridge shadow strip
      if (c.ridge) {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.38)';
        ctx.beginPath();
        ctx.ellipse(lx - c.rx * r * 0.18, ly, c.rx * r * 0.18, c.ry * r * 0.52, c.rot + 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Drifting volumetric cloud bands
  const cShift = ((time * 24) % (r * 3.0)) - r * 1.5;
  for (let i = 0; i < 8; i++) {
    const cy2 = (-0.64 + i * 0.2) * r;
    const cx2 = (((i * 97) % (r * 2.2)) - r * 1.1) + cShift * 0.48;
    ctx.fillStyle = 'rgba(2, 6, 23, 0.16)';
    ctx.beginPath();
    ctx.ellipse(cx2 + 3, cy2 + 4, r * 0.38, r * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(248, 250, 252, 0.52)';
    ctx.beginPath();
    ctx.ellipse(cx2, cy2, r * 0.38, r * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp polar ice caps with cyan shadow
  ctx.fillStyle = 'rgba(241, 245, 249, 0.94)';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.92, r * 0.52, r * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, r * 0.92, r * 0.46, r * 0.15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft sunlight specular highlight + rich day/night terminator shadow
  const spec = ctx.createRadialGradient(-r * 0.42, -r * 0.38, r * 0.04, -r * 0.36, -r * 0.34, r * 0.62);
  spec.addColorStop(0, 'rgba(255,255,255,0.28)');
  spec.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = spec;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  const sh = ctx.createRadialGradient(-r * 0.44, -r * 0.28, r * 0.26, r * 0.12, r * 0.04, r * 1.18);
  sh.addColorStop(0, 'rgba(2,6,23,0)');
  sh.addColorStop(0.64, 'rgba(2,6,23,0.12)');
  sh.addColorStop(0.86, 'rgba(2,6,23,0.52)');
  sh.addColorStop(1, 'rgba(2,6,23,0.8)');
  ctx.fillStyle = sh;
  ctx.fillRect(-r, -r, r * 2, r * 2);

  ctx.restore();

  // Razor-sharp Fresnel atmosphere rim arc
  if (showAtmosphere) {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, r + 1.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

let anomalyDrawnThisFrame = false;
let suppressAnomalyThisFrame = false;

export function resetFrameOverlayFlags(suppressAnomaly = false): void {
  anomalyDrawnThisFrame = false;
  suppressAnomalyThisFrame = suppressAnomaly;
}

export function wasCryingDrawnThisFrame(): boolean {
  return anomalyDrawnThisFrame;
}

/**
 * Sleek AAA Sci-Fi (Subnautica / Stellaris) anomaly alert pulse.
 * Zero emojis, zero human/face avatars, zero center obstruction.
 */
export function drawCryingOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  message = ''
): void {
  if (suppressAnomalyThisFrame) return;
  anomalyDrawnThisFrame = true;

  const pulse = 0.45 + 0.35 * Math.sin(time * 7);
  ctx.save();

  // Subtle crimson-amber vignette edge glow (never blocks center animation)
  const edge = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.66);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(1, `rgba(225, 29, 72, ${(0.18 * pulse).toFixed(3)})`);
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);

  // Crisp holographic corner framing brackets
  const m = 28;
  const len = 34;
  ctx.strokeStyle = `rgba(251, 113, 133, ${(0.5 + 0.35 * pulse).toFixed(3)})`;
  ctx.lineWidth = 2.5;
  const corners: [number, number, number, number][] = [
    [m, m, 1, 1],
    [w - m, m, -1, 1],
    [m, h - m, 1, -1],
    [w - m, h - m, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * len, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * len);
    ctx.stroke();
  }

  // Optional clean bottom-left status tag (no emojis, no face avatar!)
  const cleanMsg = message.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]+/gu, '').trim();
  if (cleanMsg) {
    drawLabel(ctx, cleanMsg, w * 0.5, h * 0.88, '#fda4af', 13, 'center', true);
  }
  ctx.restore();
}

/**
 * Draws a pulsing 3D holographic latitude/longitude grid mesh & glowing
 * measurement callout lines (6378 km equatorial vs 6357 km polar) for the Geoid reveal.
 */
export function drawGeoidHologramOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  time: number,
  progress = 1
): void {
  const ease = Math.min(1, progress * 1.4);
  ctx.save();
  ctx.translate(cx, cy);

  // Expanding cyan radar scan rings
  for (let i = 0; i < 3; i++) {
    const rp = (time * 0.55 + i / 3) % 1;
    const rr = r * (1.06 + rp * 0.82);
    ctx.strokeStyle = `rgba(56, 189, 248, ${((1 - rp) * 0.42 * ease).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle volumetric light rays radiating behind the globe
  ctx.save();
  ctx.rotate(time * 0.14);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.rotate(ang);
    const rg = ctx.createLinearGradient(r * 0.9, 0, r * 2.15, 0);
    rg.addColorStop(0, `rgba(56, 189, 248, ${(0.18 * ease).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(r * 0.9, -6);
    ctx.lineTo(r * 2.15, -22);
    ctx.lineTo(r * 2.15, 22);
    ctx.lineTo(r * 0.9, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Pulsing 3D tilted lat/lon holographic wireframe grid over the globe
  ctx.save();
  ctx.rotate((23.5 * Math.PI) / 180);
  const gridAlpha = (0.38 + 0.2 * Math.sin(time * 4)) * ease;
  ctx.strokeStyle = `rgba(125, 211, 252, ${gridAlpha.toFixed(3)})`;
  ctx.lineWidth = 1.4;

  // Latitude parallels
  const lats = [-0.62, -0.32, 0, 0.32, 0.62];
  for (const ly of lats) {
    const rx = r * Math.sqrt(Math.max(0.05, 1 - ly * ly));
    ctx.beginPath();
    ctx.ellipse(0, ly * r, rx * 1.02, rx * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rotating longitude meridians
  for (let m = 0; m < 6; m++) {
    const phase = (time * 0.55 + (m / 6) * Math.PI) % Math.PI;
    const rx = r * Math.cos(phase);
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2, Math.abs(rx) * 1.02), r * 0.985, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Equatorial measurement caliper line (6378 km)
  ctx.strokeStyle = `rgba(52, 211, 153, ${(0.95 * ease).toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(r * 1.28, 0);
  ctx.stroke();
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(r * 1.28, 0, 4.5, 0, Math.PI * 2); ctx.fill();

  // Polar measurement caliper line (6357 km)
  ctx.strokeStyle = `rgba(251, 191, 36, ${(0.95 * ease).toFixed(3)})`;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -r * 1.16);
  ctx.stroke();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(0, -r * 1.16, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Clean horizontal sci-fi measurement plates (always upright & readable)
  drawLabel(ctx, 'R екв = 6378 км (+21 км)', r * 1.48, 34, '#6ee7b7', 14, 'left', true);
  drawLabel(ctx, 'R пол = 6357 км', r * 0.65, -r * 1.18, '#fde68a', 14, 'left', true);

  ctx.restore();
}

/** Calm, serene, non-spoiler sci-fi backdrop displayed while the student reads the question */
export function drawCalmMysteryScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  accentHex = '#38bdf8'
): void {
  drawSkyGradient(ctx, w, h, [[0, '#020712'], [0.5, '#071426'], [1, '#0b1e36']]);
  drawStarfield(ctx, w, h, time, 110, 0.55, 1);

  // Deep-space nebula accents (z = -0.8)
  const nebShift = stereoShift(-0.78);
  drawGlowOrb(ctx, w * 0.24 + nebShift, h * 0.26, Math.min(w, h) * 0.42, 'rgba(14,165,233,0.12)', 'rgba(2,6,23,0)');
  drawGlowOrb(ctx, w * 0.78 + nebShift, h * 0.34, Math.min(w, h) * 0.38, 'rgba(99,102,241,0.10)', 'rgba(2,6,23,0)');

  // Faint perspective horizon grid in deep Subnautica/Stellaris style (z = -0.45)
  ctx.save();
  const hy = h * 0.68;
  const gShift = stereoShift(-0.45);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 52 + gShift, hy);
    ctx.lineTo(w * 0.5 + i * 240 + gShift * 0.35, h);
    ctx.stroke();
  }
  for (let r = 0; r < 5; r++) {
    const yy = hy + ((r * r * 14) + ((time * 12) % 30));
    if (yy > h) continue;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.lineTo(w, yy);
    ctx.stroke();
  }
  ctx.restore();

  // Gentle breathing ambient halo centered in upper canvas (z = 0 focal plane)
  const cx = w * 0.5;
  const cy = h * 0.38;
  const pulse = 1 + Math.sin(time * 1.2) * 0.06;
  drawGlowOrb(ctx, cx, cy, 195 * pulse, 'rgba(56, 189, 248, 0.16)', 'rgba(14, 165, 233, 0)');

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = accentHex === '#f59e0b'
    ? 'rgba(245, 158, 11, 0.24)'
    : accentHex === '#10b981'
    ? 'rgba(16, 185, 129, 0.24)'
    : 'rgba(56, 189, 248, 0.24)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 152, 44, -0.18 + Math.sin(time * 0.25) * 0.05, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 96 * pulse, 0, Math.PI * 2);
  ctx.stroke();

  // Orbiting telemetry node dot slightly forward (z = +0.28)
  const a = time * 0.55;
  const nx = Math.cos(a) * 152 + stereoShift(0.28);
  const ny = Math.sin(a) * 44;
  drawGlowOrb(ctx, nx, ny, 14, 'rgba(224,242,254,0.88)', 'rgba(56,189,248,0)');
  ctx.restore();
}

/** Celebratory golden/cyan particles for correct reveals */
export function drawSparkleOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
): void {
  for (let i = 0; i < 24; i++) {
    const p = (time * 0.78 + seeded(i * 3.1)) % 1;
    const sx = w * (0.08 + seeded(i * 7.3) * 0.84);
    const sy = h * (0.12 + seeded(i * 5.9) * 0.62);
    const r = (3 + seeded(i) * 5.2) * Math.sin(p * Math.PI);
    if (r < 0.8) continue;
    drawGlowOrb(
      ctx,
      sx,
      sy,
      r * 3.4,
      i % 2 === 0 ? 'rgba(56,189,248,0.88)' : 'rgba(253,224,71,0.85)',
      'rgba(16,185,129,0)'
    );
  }
}

/** Stylized recognizable vector silhouette of Bulgaria */
export function drawBulgariaOutline(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  fill = 'rgba(16, 185, 129, 0.2)',
  stroke = '#34d399',
  flipUpsideDown = false
): void {
  const poly: [number, number][] = [
    [0.19, 0.34], [0.33, 0.29], [0.56, 0.28], [0.76, 0.25], [0.85, 0.36],
    [0.83, 0.58], [0.79, 0.71], [0.59, 0.76], [0.43, 0.74], [0.24, 0.69], [0.16, 0.54],
  ];
  ctx.save();
  if (flipUpsideDown) {
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(Math.PI);
    ctx.translate(-w * 0.5, -h * 0.5);
  }
  const trace = (ox = 0, oy = 0) => {
    ctx.beginPath();
    poly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(w * px + ox, h * py + oy) : ctx.lineTo(w * px + ox, h * py + oy)));
    ctx.closePath();
  };

  // 2.5D extruded relief cliff shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.65)';
  trace(6, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(6, 78, 59, 0.85)';
  trace(3, 7);
  ctx.fill();

  // Main rich relief gradient landmass
  const bg = ctx.createLinearGradient(w * 0.16, h * 0.25, w * 0.85, h * 0.76);
  bg.addColorStop(0, fill);
  bg.addColorStop(0.55, 'rgba(16, 185, 129, 0.34)');
  bg.addColorStop(1, 'rgba(5, 150, 105, 0.22)');
  ctx.fillStyle = bg;
  trace(0, 0);
  ctx.fill();

  // Stylized mountain spine ridges (Stara Planina & Rila/Rhodopes)
  ctx.save();
  trace(0, 0);
  ctx.clip();
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.2, h * 0.45);
  ctx.quadraticCurveTo(w * 0.5, h * 0.41, w * 0.78, h * 0.46);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.26, h * 0.62);
  ctx.quadraticCurveTo(w * 0.42, h * 0.67, w * 0.6, h * 0.69);
  ctx.stroke();
  ctx.restore();

  // Luminous crisp national contour border
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3.2;
  ctx.shadowColor = stroke;
  ctx.shadowBlur = 12;
  trace(0, 0);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();
}


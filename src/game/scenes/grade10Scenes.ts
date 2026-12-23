import {
  drawAuroraBand,
  drawCryingOverlay,
  drawCurvedArrow,
  drawEarthGlobe,
  drawFireworkBurst,
  drawGlowOrb,
  drawLabel,
  drawLayeredWaves,
  drawMountainRange,
  drawPineTree,
  drawSkyGradient,
  drawSparkleOverlay,
  drawStarfield,
  drawSunWithRays,
  drawWindTurbine,
  roundRectPath,
  seeded,
  type SceneRenderCtx,
} from './drawHelpers';

// ─────────────────────────────────────────────────────────────────────────────
// ДЕТАЙЛНА 2.5D РЕЛЕФНА КАРТА НА БЪЛГАРИЯ (100% Pure HTML5 2D Canvas)
// ─────────────────────────────────────────────────────────────────────────────

interface BgMapOpts {
  flip?: boolean;
  seaWest?: boolean;
  showPlains?: boolean;
  showMountains?: boolean;
  peakBoost?: number;        // 0..1 raises 2.5D peaks (Мусала, Вихрен, Ботев)
  misplaceMusala?: boolean;  // drops Musala onto Danube Plain
  flattenRelief?: boolean;
  hideBalkan?: boolean;
  highlightRivers?: 'none' | 'black_sea' | 'aegean' | 'all' | 'danube_flood';
  showBlackSea?: boolean;
  showRegions?: 'none' | 'all' | 'south' | 'north' | 'sw' | 'sc_se' | 'nw' | 'nc_ne';
  tint?: string;
  borderColor?: string;
  dim?: number; // 0..1
  time?: number;
  highlightHighways?: boolean;
}

// Accurate stylized polygon of Bulgaria inside viewport [0.14..0.84, 0.24..0.77]
const BG_POLY: [number, number][] = [
  [0.18, 0.30], // Видин (СЗ завой на Дунав)
  [0.24, 0.31], // Лом
  [0.32, 0.30], // Козлодуй / Оряхово
  [0.44, 0.28], // Никопол / Свищов
  [0.57, 0.27], // Русе
  [0.67, 0.23], // Силистра
  [0.77, 0.24], // Добруджа север
  [0.83, 0.28], // Шабла / Калиакра
  [0.80, 0.38], // Варна
  [0.78, 0.46], // Старопланински нос Емине
  [0.75, 0.56], // Бургаски залив
  [0.79, 0.65], // Странджа / Резово
  [0.66, 0.69], // Свиленград / Одрин
  [0.57, 0.74], // Източни Родопи
  [0.45, 0.76], // Средни Родопи
  [0.34, 0.73], // Западни Родопи
  [0.25, 0.74], // Петрич / Струма
  [0.19, 0.66], // Благоевград / Осогово
  [0.17, 0.54], // Кюстендил / Трън
  [0.15, 0.43], // Белоградчик
];

// Key geographic coordinates (normalized to canvas w, h)
const BG_PTS = {
  sofia: [0.27, 0.51] as [number, number],
  plovdiv: [0.46, 0.60] as [number, number],
  varna: [0.79, 0.38] as [number, number],
  burgas: [0.74, 0.55] as [number, number],
  ruse: [0.57, 0.29] as [number, number],
  vidin: [0.19, 0.32] as [number, number],
  kozloduy: [0.31, 0.32] as [number, number],
  vtarnovo: [0.54, 0.41] as [number, number],
  stzagora: [0.57, 0.57] as [number, number],
  maritsaEast: [0.61, 0.61] as [number, number],
  panagyurishte: [0.38, 0.53] as [number, number],
  kazanlak: [0.53, 0.50] as [number, number],
  dobrudzha: [0.74, 0.31] as [number, number],
  kaliakra: [0.83, 0.30] as [number, number],
  bansko: [0.29, 0.66] as [number, number],
  nesebar: [0.78, 0.50] as [number, number],
  sandanski: [0.26, 0.71] as [number, number],
  tran: [0.20, 0.48] as [number, number],
  srebarna: [0.66, 0.25] as [number, number],
  musala: [0.31, 0.60] as [number, number],
  vihren: [0.27, 0.67] as [number, number],
  botev: [0.46, 0.46] as [number, number],
};

function traceBgPoly(ctx: CanvasRenderingContext2D, w: number, h: number, ox = 0, oy = 0): void {
  ctx.beginPath();
  BG_POLY.forEach(([px, py], i) => {
    if (i === 0) ctx.moveTo(w * px + ox, h * py + oy);
    else ctx.lineTo(w * px + ox, h * py + oy);
  });
  ctx.closePath();
}

function draw25DPeak(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  halfW: number,
  height: number,
  snowRatio = 0.38,
  highlight = false,
  label?: string,
  labelColor = '#fef08a'
): void {
  if (height <= 2) return;
  // Ground shadow
  ctx.fillStyle = 'rgba(2,6,23,0.38)';
  ctx.beginPath();
  ctx.ellipse(x + halfW * 0.22, y + 3, halfW * 1.05, halfW * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sunlit left slope
  const lg = ctx.createLinearGradient(x - halfW, y, x, y - height);
  lg.addColorStop(0, '#475569');
  lg.addColorStop(0.65, '#94a3b8');
  lg.addColorStop(1, '#e2e8f0');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.lineTo(x - halfW, y);
  ctx.lineTo(x, y + halfW * 0.16);
  ctx.closePath();
  ctx.fill();

  // Shaded right slope
  const rg = ctx.createLinearGradient(x, y - height, x + halfW, y);
  rg.addColorStop(0, '#64748b');
  rg.addColorStop(1, '#1e293b');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.lineTo(x + halfW, y);
  ctx.lineTo(x, y + halfW * 0.16);
  ctx.closePath();
  ctx.fill();

  // Snow cap
  const sy = y - height * (1 - snowRatio);
  const sw = halfW * snowRatio;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  ctx.lineTo(x - sw, sy);
  ctx.lineTo(x - sw * 0.28, sy + 5);
  ctx.lineTo(x + sw * 0.22, sy - 3);
  ctx.lineTo(x + sw, sy + 2);
  ctx.closePath();
  ctx.fill();

  if (highlight) {
    drawGlowOrb(ctx, x, y - height, 20, 'rgba(253,224,71,0.75)', 'rgba(253,224,71,0)');
  }
  if (label) {
    drawLabel(ctx, label, x, y - height - 16, labelColor, 11, 'center', true);
  }
}

function drawBulgaria25DReliefMap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opts: BgMapOpts = {}
): void {
  const {
    flip = false,
    seaWest = false,
    showPlains = true,
    showMountains = true,
    peakBoost = 0,
    misplaceMusala = false,
    flattenRelief = false,
    hideBalkan = false,
    highlightRivers = 'none',
    showBlackSea = true,
    showRegions = 'none',
    tint,
    borderColor = '#34d399',
    dim = 0,
    time = 0,
    highlightHighways = false,
  } = opts;

  ctx.save();
  if (flip) {
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(Math.PI);
    ctx.translate(-w * 0.5, -h * 0.5);
  }

  // Black Sea animated water body on the east (or mistakenly on the west!)
  if (showBlackSea) {
    const sx = seaWest ? 0 : w * 0.74;
    const sw = w * 0.26;
    const sg = ctx.createLinearGradient(sx, 0, sx + sw, 0);
    if (seaWest) {
      sg.addColorStop(0, '#0284c7');
      sg.addColorStop(0.75, 'rgba(14,165,233,0.45)');
      sg.addColorStop(1, 'rgba(2,6,23,0)');
    } else {
      sg.addColorStop(0, 'rgba(2,6,23,0)');
      sg.addColorStop(0.25, 'rgba(14,165,233,0.45)');
      sg.addColorStop(1, '#0284c7');
    }
    ctx.fillStyle = sg;
    ctx.fillRect(sx, h * 0.16, sw, h * 0.62);

    // Subtle animated sea ripples
    ctx.strokeStyle = 'rgba(186,230,253,0.32)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 6; i++) {
      const wy = h * (0.24 + i * 0.08);
      const wx = (seaWest ? w * 0.03 : w * 0.84) + Math.sin(time * 1.4 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 18, wy - 4, wx + 36, wy);
      ctx.stroke();
    }
    if (seaWest) {
      drawLabel(ctx, 'Черно море (ГРЕШНО!)', w * 0.08, h * 0.48, '#fca5a5', 12);
    } else {
      drawLabel(ctx, 'Черно море', w * 0.9, h * 0.48, '#bae6fd', 13);
    }
  }

  // 2.5D Extruded rocky cliff wall & drop shadow
  ctx.fillStyle = 'rgba(2,6,23,0.72)';
  traceBgPoly(ctx, w, h, 8, 20);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  traceBgPoly(ctx, w, h, 4, 11);
  ctx.fill();
  ctx.fillStyle = '#0f3d33';
  traceBgPoly(ctx, w, h, 2, 5);
  ctx.fill();

  // Base terrain gradient
  const baseGrad = ctx.createLinearGradient(w * 0.15, h * 0.24, w * 0.83, h * 0.76);
  baseGrad.addColorStop(0, dim > 0.5 ? '#0f172a' : '#14532d');
  baseGrad.addColorStop(0.5, dim > 0.5 ? '#1e293b' : '#166534');
  baseGrad.addColorStop(1, dim > 0.5 ? '#0f172a' : '#064e3b');
  ctx.fillStyle = baseGrad;
  traceBgPoly(ctx, w, h, 0, 0);
  ctx.fill();

  // Clip interior features strictly to Bulgaria silhouette
  ctx.save();
  traceBgPoly(ctx, w, h, 0, 0);
  ctx.clip();

  // Painted plains: Дунавска равнина & Горнотракийска низина
  if (showPlains && dim < 0.75) {
    // Danube Plain (fertile golden-green north)
    const dp = ctx.createRadialGradient(w * 0.48, h * 0.34, 10, w * 0.48, h * 0.34, w * 0.28);
    dp.addColorStop(0, 'rgba(234,179,8,0.38)');
    dp.addColorStop(0.65, 'rgba(74,222,128,0.22)');
    dp.addColorStop(1, 'rgba(22,101,52,0)');
    ctx.fillStyle = dp;
    ctx.fillRect(w * 0.14, h * 0.22, w * 0.72, h * 0.22);

    // Upper Thracian Plain (warm fertile south-center)
    const tp = ctx.createRadialGradient(w * 0.52, h * 0.60, 8, w * 0.52, h * 0.60, w * 0.18);
    tp.addColorStop(0, 'rgba(251,191,36,0.34)');
    tp.addColorStop(0.7, 'rgba(34,197,94,0.18)');
    tp.addColorStop(1, 'rgba(6,78,59,0)');
    ctx.fillStyle = tp;
    ctx.fillRect(w * 0.34, h * 0.49, w * 0.38, h * 0.22);
  }

  // 6 Planning Regions (6-те района за планиране) colored overlay
  if (showRegions !== 'none') {
    const rActive = (id: string) =>
      showRegions === 'all' ||
      (showRegions === 'south' && ['sw', 'sc', 'se'].includes(id)) ||
      (showRegions === 'north' && ['nw', 'nc', 'ne'].includes(id)) ||
      (showRegions === 'sw' && id === 'sw') ||
      (showRegions === 'sc_se' && (id === 'sc' || id === 'se')) ||
      (showRegions === 'nw' && id === 'nw') ||
      (showRegions === 'nc_ne' && (id === 'nc' || id === 'ne'));

    const regions: { id: string; rect: [number, number, number, number]; color: string; label: string; lx: number; ly: number }[] = [
      { id: 'nw', rect: [0.14, 0.22, 0.28, 0.24], color: '#eab308', label: 'СЗ', lx: 0.29, ly: 0.37 },
      { id: 'nc', rect: [0.42, 0.22, 0.22, 0.24], color: '#38bdf8', label: 'СЦ', lx: 0.53, ly: 0.35 },
      { id: 'ne', rect: [0.64, 0.22, 0.22, 0.24], color: '#10b981', label: 'СИ', lx: 0.74, ly: 0.33 },
      { id: 'sw', rect: [0.14, 0.46, 0.23, 0.32], color: '#a855f7', label: 'ЮЗ', lx: 0.27, ly: 0.59 },
      { id: 'sc', rect: [0.37, 0.46, 0.22, 0.32], color: '#f59e0b', label: 'ЮЦ', lx: 0.48, ly: 0.63 },
      { id: 'se', rect: [0.59, 0.46, 0.27, 0.32], color: '#22c55e', label: 'ЮИ', lx: 0.70, ly: 0.58 },
    ];
    for (const r of regions) {
      const active = rActive(r.id);
      ctx.save();
      ctx.fillStyle = r.color;
      ctx.globalAlpha = active ? 0.34 : 0.08;
      ctx.fillRect(w * r.rect[0], h * r.rect[1], w * r.rect[2], h * r.rect[3]);
      ctx.globalAlpha = active ? 0.85 : 0.22;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = active ? 2.2 : 1;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(w * r.rect[0], h * r.rect[1], w * r.rect[2], h * r.rect[3]);
      ctx.restore();
    }
  }

  // Optional color tint overlay (e.g. red disaster or night dim)
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, w, h);
  }

  // Major Rivers inside Bulgaria
  const drawRiver = (pts: [number, number][], col: string, width: number, pulse: boolean) => {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = pulse ? width + Math.sin(time * 5) * 1.4 : width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (pulse) {
      ctx.shadowColor = col;
      ctx.shadowBlur = 12;
      ctx.setLineDash([12, 8]);
      ctx.lineDashOffset = -time * 38;
    }
    ctx.beginPath();
    pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(w * px, h * py) : ctx.lineTo(w * px, h * py)));
    ctx.stroke();
    ctx.restore();
  };

  // Danube border river (top)
  const danubePts: [number, number][] = [[0.18, 0.30], [0.27, 0.31], [0.40, 0.29], [0.55, 0.28], [0.68, 0.24]];
  drawRiver(
    highlightRivers === 'danube_flood' ? [...danubePts].reverse() : danubePts,
    highlightRivers === 'danube_flood' ? '#38bdf8' : highlightRivers === 'black_sea' || highlightRivers === 'all' ? '#7dd3fc' : 'rgba(56,189,248,0.68)',
    highlightRivers === 'danube_flood' ? 7 : highlightRivers === 'black_sea' || highlightRivers === 'all' ? 5.2 : 3.2,
    highlightRivers === 'black_sea' || highlightRivers === 'all' || highlightRivers === 'danube_flood'
  );
  // Iskar (flows north from Rila through Sofia to Danube -> Black Sea)
  drawRiver(
    [[0.31, 0.59], [0.27, 0.51], [0.30, 0.43], [0.36, 0.30]],
    highlightRivers === 'black_sea' || highlightRivers === 'all' ? '#38bdf8' : 'rgba(125,211,252,0.52)',
    highlightRivers === 'black_sea' || highlightRivers === 'all' ? 4.4 : 2.2,
    highlightRivers === 'black_sea' || highlightRivers === 'all'
  );
  // Maritsa (flows SE through Plovdiv -> Aegean Sea)
  drawRiver(
    [[0.33, 0.59], [0.46, 0.60], [0.58, 0.65], [0.67, 0.70]],
    highlightRivers === 'aegean' || highlightRivers === 'all' ? '#22d3ee' : 'rgba(34,211,238,0.5)',
    highlightRivers === 'aegean' || highlightRivers === 'all' ? 4.8 : 2.4,
    highlightRivers === 'aegean' || highlightRivers === 'all'
  );
  // Struma (flows south through SW -> Aegean Sea)
  drawRiver(
    [[0.23, 0.53], [0.22, 0.62], [0.25, 0.74]],
    highlightRivers === 'aegean' || highlightRivers === 'all' ? '#2dd4bf' : 'rgba(45,212,191,0.48)',
    highlightRivers === 'aegean' || highlightRivers === 'all' ? 4.4 : 2.2,
    highlightRivers === 'aegean' || highlightRivers === 'all'
  );
  // Arda (Rhodopes -> SE)
  drawRiver(
    [[0.46, 0.71], [0.56, 0.69], [0.66, 0.70]],
    highlightRivers === 'aegean' || highlightRivers === 'all' ? '#67e8f9' : 'rgba(103,232,249,0.42)',
    highlightRivers === 'aegean' || highlightRivers === 'all' ? 3.5 : 1.8,
    highlightRivers === 'aegean' || highlightRivers === 'all'
  );

  // Highways overlay (АМ Тракия, Хемус, Струма, Марица)
  if (highlightHighways) {
    const drawHwy = (pts: [number, number][], col: string) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.shadowColor = col;
      ctx.shadowBlur = 8;
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -time * 42;
      ctx.beginPath();
      pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(w * px, h * py) : ctx.lineTo(w * px, h * py)));
      ctx.stroke();
      ctx.restore();
    };
    drawHwy([[0.27, 0.51], [0.46, 0.60], [0.58, 0.57], [0.74, 0.55]], '#fbbf24'); // Тракия
    drawHwy([[0.27, 0.51], [0.42, 0.41], [0.56, 0.39], [0.79, 0.38]], '#38bdf8'); // Хемус
    drawHwy([[0.27, 0.51], [0.23, 0.62], [0.25, 0.74]], '#a3e635'); // Струма
    drawHwy([[0.48, 0.61], [0.66, 0.69]], '#f472b6'); // Марица
  }

  // 2.5D Mountain chains & peaks (drawn inside clip so they hug Bulgaria cleanly!)
  if (showMountains && !flattenRelief && dim < 0.8) {
    const k = 1 + peakBoost * 0.65;
    // Стара планина (Balkan Range spine)
    if (!hideBalkan) {
      const balkan: [number, number, number, number][] = [
        [0.21, 0.43, 28, 22], [0.27, 0.44, 30, 26], [0.34, 0.45, 32, 30],
        [0.41, 0.46, 34, 34], [0.46, 0.46, 36, 44], [0.53, 0.46, 32, 30],
        [0.60, 0.47, 28, 24], [0.67, 0.48, 24, 18], [0.73, 0.48, 20, 14],
      ];
      for (const [bx, by, hw, hh] of balkan) {
        draw25DPeak(ctx, w * bx, h * by, hw, hh * k, 0.34, peakBoost > 0.4 && bx === 0.46);
      }
    }
    // Родопите (Rhodope massif — broad green/slate domes)
    const rhodopes: [number, number, number, number][] = [
      [0.37, 0.71, 34, 28], [0.44, 0.72, 38, 32], [0.51, 0.71, 34, 26], [0.58, 0.70, 28, 20],
    ];
    for (const [rx, ry, hw, hh] of rhodopes) {
      draw25DPeak(ctx, w * rx, h * ry, hw, hh * k * 0.9, 0.18, false);
    }
    // Пирин (sharp alpine crest)
    draw25DPeak(ctx, w * 0.27, h * 0.67, 28, 48 * k, 0.46, peakBoost > 0.4);
    // Рила (highest massif)
    draw25DPeak(
      ctx,
      w * (misplaceMusala ? 0.43 : 0.31),
      h * (misplaceMusala ? 0.34 : 0.60),
      34,
      (misplaceMusala ? 68 : 54) * k,
      0.5,
      peakBoost > 0.4 || misplaceMusala
    );
  }

  ctx.restore(); // end Bulgaria clip

  // Luminous crisp national contour border
  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3.2;
  ctx.shadowColor = borderColor;
  ctx.shadowBlur = 12;
  traceBgPoly(ctx, w, h, 0, 0);
  ctx.stroke();
  ctx.restore();

  // Region badges on top of border clip
  if (showRegions !== 'none') {
    const badges: [string, number, number, string, boolean][] = [
      ['СЗ: Видин/Козлодуй', 0.28, 0.38, '#fde047', showRegions === 'all' || showRegions === 'north' || showRegions === 'nw'],
      ['СЦ: Русе/В. Търново', 0.52, 0.35, '#7dd3fc', showRegions === 'all' || showRegions === 'north' || showRegions === 'nc_ne'],
      ['СИ: Варна/Добрич', 0.74, 0.34, '#86efac', showRegions === 'all' || showRegions === 'north' || showRegions === 'nc_ne'],
      ['ЮЗ: София', 0.26, 0.56, '#d8b4fe', showRegions === 'all' || showRegions === 'south' || showRegions === 'sw'],
      ['ЮЦ: Пловдив', 0.47, 0.63, '#fcd34d', showRegions === 'all' || showRegions === 'south' || showRegions === 'sc_se'],
      ['ЮИ: Бургас/М-изток', 0.69, 0.59, '#86efac', showRegions === 'all' || showRegions === 'south' || showRegions === 'sc_se'],
    ];
    for (const [txt, bx, by, col, active] of badges) {
      if (active) drawLabel(ctx, txt, w * bx, h * by, col, 11, 'center', true);
    }
  }

  ctx.restore(); // end flip transform
}

function drawPin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  label?: string,
  radius = 7,
  pulseTime?: number
): void {
  const r = pulseTime !== undefined ? radius + Math.sin(pulseTime * 5) * 2.2 : radius;
  drawGlowOrb(ctx, x, y, r * 3.1, color, 'rgba(0,0,0,0)');
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (label) {
    drawLabel(ctx, label, x, y - r - 14, '#f8fafc', 11, 'center', true);
  }
}

function drawShipIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, alert = false): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = alert ? '#ef4444' : '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(18, 12);
  ctx.lineTo(-20, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(-12, -10, 18, 10);
  ctx.fillStyle = alert ? '#fca5a5' : '#fde047';
  ctx.fillRect(6, -16, 6, 16);
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.1 Географско положение, граници и големина
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Borders({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_bor_flipped' : 's10_bor_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.6, '#082f49'], [1, '#064e3b']]);

  if (eff === 's10_bor_flipped') {
    drawBulgaria25DReliefMap(ctx, w, h, { flip: true, borderColor: '#f43f5e', tint: 'rgba(244,63,94,0.2)', time });
    drawLabel(ctx, 'България е завъртяна наопаки!', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Обърнати посоки на света!');
  } else if (eff === 's10_bor_sea_west') {
    drawBulgaria25DReliefMap(ctx, w, h, { seaWest: true, borderColor: '#f59e0b', tint: 'rgba(245,158,11,0.16)', time });
    drawLabel(ctx, 'Черно море НЕ е на западната граница!', w * 0.5, h * 0.14, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Морето е на изток!');
  } else if (eff === 's10_bor_wrong_neighbors') {
    drawBulgaria25DReliefMap(ctx, w, h, { borderColor: '#fb7185', tint: 'rgba(225,29,72,0.16)', time });
    drawLabel(ctx, 'Гърция (ГРЕШНО)', w * 0.5, h * 0.19, '#fca5a5', 13);
    drawLabel(ctx, 'Румъния (ГРЕШНО)', w * 0.52, h * 0.82, '#fca5a5', 13);
    drawLabel(ctx, 'Разменени съседни държави!', w * 0.5, h * 0.12, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Провери петте съседки!');
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { borderColor: '#34d399', highlightHighways: true, time });
    drawLabel(ctx, 'Север: Румъния (р. Дунав)', w * 0.48, h * 0.19, '#e2e8f0', 13);
    drawLabel(ctx, 'Юг: Гърция и Турция', w * 0.5, h * 0.82, '#fde68a', 13);
    drawLabel(ctx, 'Запад: Сърбия и РСМ', w * 0.08, h * 0.52, '#cbd5e1', 12);
    drawLabel(ctx, '110 994 км² · Балкански кръстопът', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.2 Релеф на България (2.5D върхове: Мусала, Вихрен, Ботев)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Relief({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_rel_musala_plain' : 's10_rel_ok');
  drawSkyGradient(ctx, w, h, [[0, '#075985'], [0.55, '#0c4a6e'], [1, '#064e3b']]);
  drawSunWithRays(ctx, w * 0.12, h * 0.2, 36, time, '#fde047', 0.45);

  if (eff === 's10_rel_musala_plain') {
    drawBulgaria25DReliefMap(ctx, w, h, { misplaceMusala: true, peakBoost: 0.7, borderColor: '#f43f5e', tint: 'rgba(244,63,94,0.14)', time });
    drawLabel(ctx, 'Мусала (2925 м) смачка житните ниви в Дунавската равнина!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawLabel(ctx, 'МУСАЛА (грешно място!)', w * 0.43, h * 0.22, '#fca5a5', 12);
    drawCryingOverlay(ctx, w, h, time, 'Рила е на юг!');
  } else if (eff === 's10_rel_flat') {
    drawBulgaria25DReliefMap(ctx, w, h, { flattenRelief: true, borderColor: '#fbbf24', tint: 'rgba(251,191,36,0.15)', time });
    drawLabel(ctx, 'Изчезнаха планините — изравнен плосък релеф!', w * 0.5, h * 0.14, '#fde68a', 15);
    drawCryingOverlay(ctx, w, h, time, 'Над 1/3 е планински релеф!');
  } else if (eff === 's10_rel_no_balkan') {
    drawBulgaria25DReliefMap(ctx, w, h, { hideBalkan: true, peakBoost: 0.45, borderColor: '#fb7185', time });
    drawLabel(ctx, 'Без Стара планина северните ветрове нахлуват свободно!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawCurvedArrow(ctx, w * 0.45, h * 0.18, w * 0.46, h * 0.42, w * 0.48, h * 0.65, '#38bdf8', 4, time * 75);
    drawCryingOverlay(ctx, w, h, time, 'Липсва климатичната преграда!');
  } else {
    const rise = 0.72 + Math.sin(time * 2.2) * 0.1;
    drawBulgaria25DReliefMap(ctx, w, h, { peakBoost: rise, borderColor: '#34d399', time });
    drawLabel(ctx, 'Дунавска равнина', w * 0.49, h * 0.31, '#fde68a', 12);
    drawLabel(ctx, 'Стара планина · вр. Ботев (2376 м)', w * 0.46, h * 0.38, '#e2e8f0', 11);
    drawLabel(ctx, 'Горнотракийска низина', w * 0.58, h * 0.58, '#bef264', 11);
    drawLabel(ctx, 'Рила · Мусала (2925 м)', w * 0.30, h * 0.49, '#fef08a', 12);
    drawLabel(ctx, 'Пирин · Вихрен (2914 м)', w * 0.24, h * 0.62, '#bae6fd', 11);
    drawLabel(ctx, 'Родопите', w * 0.48, h * 0.76, '#cbd5e1', 12);
    drawLabel(ctx, '2.5D релефен профил на България', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.3 Полезни изкопаеми на България
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Minerals({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_min_empty' : 's10_min_ok');
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#1e293b']]);

  if (eff === 's10_min_empty') {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.75, borderColor: '#f43f5e', time });
    drawPin(ctx, w * 0.35, h * 0.48, '#94a3b8', 'Празна скала!', 8, time);
    drawLabel(ctx, 'Находището липсва тук — провери геоложката карта!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Няма руда!');
  } else if (eff === 's10_min_coal') {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.35, borderColor: '#f97316', time });
    drawPin(ctx, w * BG_PTS.maritsaEast[0], h * BG_PTS.maritsaEast[1], '#fb923c', 'Марица-изток (лигнитни въглища)', 11, time);
    drawLabel(ctx, 'Източномаришкият басейн дава най-много въглища!', w * 0.5, h * 0.14, '#fdba74', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_min_copper') {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.35, borderColor: '#f59e0b', time });
    drawPin(ctx, w * BG_PTS.panagyurishte[0], h * BG_PTS.panagyurishte[1], '#fbbf24', 'Панагюрище / Елаците (мед)', 10, time);
    drawLabel(ctx, 'Средногорието е сърцето на медодобива!', w * 0.5, h * 0.14, '#fde68a', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.25, borderColor: '#34d399', time });
    drawPin(ctx, w * BG_PTS.maritsaEast[0], h * BG_PTS.maritsaEast[1], '#fb923c', 'Марица-изток (въглища)', 9, time);
    drawPin(ctx, w * BG_PTS.panagyurishte[0], h * BG_PTS.panagyurishte[1], '#fbbf24', 'Панагюрище (мед)', 8, time);
    drawPin(ctx, w * 0.72, h * 0.35, '#e2e8f0', 'Провадия (сол)', 7, time);
    drawPin(ctx, w * 0.80, h * 0.30, '#38bdf8', 'Тюленово / шелф (нефт и газ)', 7, time);
    drawLabel(ctx, 'Карта на полезните изкопаеми на България', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.4 Климат на България (СЗ ветрове и Средиземноморско влияние от юг)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Climate({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_cli_hurricane' : 's10_cli_ok');
  drawSkyGradient(ctx, w, h, [[0, eff === 's10_cli_hurricane' ? '#3b0764' : '#075985'], [1, '#0c4a6e']]);
  drawBulgaria25DReliefMap(ctx, w, h, {
    peakBoost: 0.25,
    borderColor: eff === 's10_cli_hurricane' ? '#f43f5e' : '#38bdf8',
    tint: eff === 's10_cli_med_south' ? 'rgba(251,146,60,0.18)' : eff === 's10_cli_nw_wind' ? 'rgba(56,189,248,0.18)' : undefined,
    time,
  });

  if (eff === 's10_cli_hurricane') {
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.ellipse(w * BG_PTS.sofia[0] + Math.sin(time * 6) * 14, h * 0.34 + i * 20, 52 - i * 7, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawLabel(ctx, 'Тропически ураган НЕ може да се образува над София!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'България е в умерения пояс!');
  } else if (eff === 's10_cli_nw_wind') {
    for (let i = 0; i < 4; i++) {
      const sx = w * (0.14 + i * 0.11);
      drawCurvedArrow(ctx, sx, h * 0.18, sx + 40, h * 0.30, sx + 85, h * 0.42, '#7dd3fc', 3.5, time * 72 + i * 15);
    }
    drawPin(ctx, w * BG_PTS.tran[0], h * BG_PTS.tran[1], '#38bdf8', 'Трън (-38,3°C)', 7, time);
    drawLabel(ctx, 'Северозападните студени ветрове се спират от Стара планина!', w * 0.5, h * 0.12, '#bae6fd', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_cli_med_south') {
    for (let i = 0; i < 4; i++) {
      const sx = w * (0.28 + i * 0.14);
      drawCurvedArrow(ctx, sx, h * 0.84, sx - 12, h * 0.72, sx + 10, h * 0.62, '#fb923c', 3.5, time * 68 + i * 12);
    }
    drawPin(ctx, w * BG_PTS.sandanski[0], h * BG_PTS.sandanski[1], '#fb923c', 'Сандански (мека зима)', 8, time);
    drawLabel(ctx, 'Средиземноморско влияние от юг по Струма и Марица!', w * 0.5, h * 0.12, '#fdba74', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawCurvedArrow(ctx, w * 0.22, h * 0.18, w * 0.36, h * 0.30, w * 0.46, h * 0.41, '#7dd3fc', 3.5, time * 58);
    drawCurvedArrow(ctx, w * 0.55, h * 0.82, w * 0.48, h * 0.70, w * 0.44, h * 0.60, '#fb923c', 3.5, time * 55);
    drawCurvedArrow(ctx, w * 0.90, h * 0.44, w * 0.82, h * 0.44, w * 0.75, h * 0.46, '#2dd4bf', 3.0, time * 50);
    drawLabel(ctx, 'Климатична бариера: Стара планина · 4 сезона', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.5 Води на България (Дунав, Искър, Марица, Струма, Арда)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Waters({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_wat_danube_flood' : 's10_wat_ok');
  drawSkyGradient(ctx, w, h, [[0, '#021a30'], [1, '#0c4a6e']]);

  if (eff === 's10_wat_danube_flood') {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'danube_flood', borderColor: '#f43f5e', time });
    drawCurvedArrow(ctx, w * 0.66, h * 0.26, w * 0.44, h * 0.38, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#38bdf8', 5.5, time * 85);
    drawGlowOrb(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], 44, 'rgba(56,189,248,0.85)', 'rgba(0,0,0,0)');
    drawLabel(ctx, 'Дунав НЕ може да обърне посоката си нагоре към София!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Гравитацията води към морето!');
  } else if (eff === 's10_wat_black_sea') {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'black_sea', borderColor: '#38bdf8', time });
    drawLabel(ctx, 'р. Дунав', w * 0.48, h * 0.23, '#7dd3fc', 12);
    drawLabel(ctx, 'р. Искър (368 км)', w * 0.35, h * 0.42, '#bae6fd', 12);
    drawPin(ctx, w * 0.74, h * 0.57, '#38bdf8', 'Вая (Бургаско езеро)', 7, time);
    drawLabel(ctx, 'Черноморска отточна област: Дунав, Искър, Янтра, Камчия', w * 0.5, h * 0.12, '#7dd3fc', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_wat_aegean') {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'aegean', borderColor: '#2dd4bf', time });
    drawLabel(ctx, 'р. Марица', w * 0.52, h * 0.62, '#67e8f9', 12);
    drawLabel(ctx, 'р. Струма', w * 0.20, h * 0.65, '#5eead4', 12);
    drawLabel(ctx, 'р. Арда', w * 0.56, h * 0.73, '#99f6e4', 11);
    drawLabel(ctx, 'Беломорска (Егейска) област: Марица, Струма, Места, Арда', w * 0.5, h * 0.12, '#5eead4', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'all', borderColor: '#34d399', time });
    drawLabel(ctx, 'р. Дунав', w * 0.48, h * 0.23, '#7dd3fc', 12);
    drawLabel(ctx, 'р. Искър', w * 0.35, h * 0.41, '#bae6fd', 11);
    drawLabel(ctx, 'р. Марица', w * 0.53, h * 0.61, '#67e8f9', 12);
    drawLabel(ctx, 'р. Струма', w * 0.20, h * 0.66, '#5eead4', 11);
    drawLabel(ctx, 'Пълна хидрографска мрежа на България', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.6 Почви, растителност и височинни пояси
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Soils({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_soil_cactus' : 's10_soil_ok');
  drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#064e3b']]);

  if (eff === 's10_soil_cactus') {
    drawMountainRange(ctx, w, h * 0.78, h * 0.44, 1.9, '#e2e8f0', '#475569', 0.52, h);
    ctx.fillStyle = '#22c55e';
    roundRectPath(ctx, w * 0.485, h * 0.34, 24, 72, 10);
    ctx.fill();
    roundRectPath(ctx, w * 0.45, h * 0.40, 22, 14, 6);
    ctx.fill();
    roundRectPath(ctx, w * 0.50, h * 0.42, 22, 14, 6);
    ctx.fill();
    drawLabel(ctx, 'Пустинен кактус не оцелява в снега на Рила!', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Замръзнал кактус!');
  } else if (eff === 's10_soil_chernozem') {
    drawBulgaria25DReliefMap(ctx, w, h, { borderColor: '#facc15', time });
    drawGlowOrb(ctx, w * 0.48, h * 0.34, 90, 'rgba(120,53,15,0.68)', 'rgba(0,0,0,0)');
    drawLabel(ctx, 'Черноземи в Дунавската равнина (най-плодородни!)', w * 0.5, h * 0.14, '#fde047', 15);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#a16207', 'Смолници (Тракия)', 8, time);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_soil_erosion') {
    drawBulgaria25DReliefMap(ctx, w, h, { tint: 'rgba(180,83,9,0.34)', borderColor: '#f97316', time });
    drawLabel(ctx, 'Оголването на горите ускорява ерозията на почвата!', w * 0.5, h * 0.14, '#fdba74', 15);
    drawCryingOverlay(ctx, w, h, time, 'Защитавай хумусния слой!');
  } else {
    drawMountainRange(ctx, w, h * 0.78, h * 0.44, 1.85, '#64748b', '#14532d', 0.42, h);
    for (let i = 0; i < 8; i++) {
      drawPineTree(ctx, w * (0.14 + i * 0.1), h * 0.75, 0.95, Math.sin(time * 1.3 + i) * 0.4, 1);
    }
    drawLabel(ctx, 'Дъб', w * 0.22, h * 0.71, '#86efac', 12);
    drawLabel(ctx, 'Бук', w * 0.38, h * 0.58, '#4ade80', 12);
    drawLabel(ctx, 'Иглолистни', w * 0.54, h * 0.46, '#2dd4bf', 12);
    drawLabel(ctx, 'Алпийски пояс (еделвайс)', w * 0.68, h * 0.34, '#e2e8f0', 12);
    drawLabel(ctx, 'Височинна зоналност в Рила и Пирин', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.7 Национални паркове и защитени територии
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Parks({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_pk_logging' : 's10_pk_ok');
  drawSkyGradient(ctx, w, h, [[0, eff === 's10_pk_logging' ? '#451a03' : '#064e3b'], [1, '#0c4a6e']]);

  if (eff === 's10_pk_logging') {
    drawBulgaria25DReliefMap(ctx, w, h, { tint: 'rgba(225,29,72,0.2)', borderColor: '#f43f5e', peakBoost: 0.3, time });
    drawPin(ctx, w * BG_PTS.vihren[0], h * BG_PTS.vihren[1], '#ef4444', 'Сеч в Пирин!', 12, time);
    drawLabel(ctx, 'Незаконната сеч застрашава кафявата мечка и дивата коза!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Пазете националните паркове!');
  } else if (eff === 's10_pk_pollution') {
    drawBulgaria25DReliefMap(ctx, w, h, { tint: 'rgba(100,116,139,0.35)', borderColor: '#fb7185', time });
    drawPin(ctx, w * BG_PTS.srebarna[0], h * BG_PTS.srebarna[1], '#f97316', 'Застрашена Сребърна', 10, time);
    drawLabel(ctx, 'Замърсяването на влажните зони прогонва пеликаните!', w * 0.5, h * 0.14, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Опазвай резерватите!');
  } else if (eff === 's10_pk_invasive') {
    drawBulgaria25DReliefMap(ctx, w, h, { borderColor: '#fbbf24', peakBoost: 0.2, time });
    drawLabel(ctx, 'Отпадъците и шумът прогонват защитените видове!', w * 0.5, h * 0.14, '#fde68a', 15);
    drawCryingOverlay(ctx, w, h, time, 'Природата не е площадка за смет!');
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { peakBoost: 0.45, borderColor: '#34d399', time });
    drawPin(ctx, w * BG_PTS.musala[0], h * BG_PTS.musala[1], '#4ade80', 'НП Рила', 10, time);
    drawPin(ctx, w * BG_PTS.vihren[0], h * BG_PTS.vihren[1], '#22c55e', 'НП Пирин (ЮНЕСКО)', 9, time);
    drawPin(ctx, w * BG_PTS.botev[0], h * BG_PTS.botev[1], '#34d399', 'НП Централен Балкан', 10, time);
    drawPin(ctx, w * BG_PTS.srebarna[0], h * BG_PTS.srebarna[1], '#38bdf8', 'Резерват Сребърна (ЮНЕСКО)', 8, time);
    drawLabel(ctx, 'Трите национални парка и обекти на ЮНЕСКО', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.8 Население на България
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Pop({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_pop_one_city' : 's10_pop_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#083344']]);
  drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.25, borderColor: eff === 's10_pop_one_city' ? '#f43f5e' : '#38bdf8', time });

  if (eff === 's10_pop_one_city') {
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#ef4444', 'София (пренаселена!)', 24, time);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#475569', 'Празно', 4);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#475569', 'Празно', 4);
    drawLabel(ctx, 'Силната концентрация само в столицата обезлюдява регионите!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Нужен е регионален баланс!');
  } else if (eff === 's10_pop_empty_north') {
    ctx.fillStyle = 'rgba(244,63,94,0.25)';
    ctx.fillRect(w * 0.16, h * 0.24, w * 0.34, h * 0.18);
    drawPin(ctx, w * BG_PTS.vidin[0], h * BG_PTS.vidin[1], '#fb7185', 'СЗ: ниска гъстота', 7, time);
    drawLabel(ctx, 'Северозападът изпитва най-остър демографски спад!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Трябват инвестиции и работни места!');
  } else if (eff === 's10_pop_aging') {
    drawPin(ctx, w * 0.5, h * 0.45, '#f59e0b', 'Застаряваща структура', 14, time);
    drawLabel(ctx, 'Отрицателен естествен прираст и нарастваща средна възраст', w * 0.5, h * 0.13, '#fde68a', 15);
    drawCryingOverlay(ctx, w, h, time, 'Подкрепа за младите семейства!');
  } else {
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#fbbf24', 'София (~1,2 млн.)', 13, time);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#38bdf8', 'Пловдив (~330 хил.)', 10, time);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#34d399', 'Варна (~320 хил.)', 10, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#a78bfa', 'Бургас (~200 хил.)', 8, time);
    drawPin(ctx, w * BG_PTS.ruse[0], h * BG_PTS.ruse[1], '#7dd3fc', 'Русе (~130 хил.)', 7, time);
    drawLabel(ctx, 'Население на България: ~6,5 млн. · над 73% в градовете', w * 0.5, h * 0.12, '#86efac', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.9 Селищна мрежа на България
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Settlements({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_set_isolated' : 's10_set_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#07223d']]);
  drawBulgaria25DReliefMap(ctx, w, h, { highlightHighways: eff === 's10_set_ok', borderColor: eff === 's10_set_isolated' ? '#f43f5e' : '#38bdf8', time });

  if (eff === 's10_set_isolated') {
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#ef4444', 'София', 8);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#ef4444', 'Пловдив', 7);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#ef4444', 'Варна', 7);
    drawPin(ctx, w * BG_PTS.ruse[0], h * BG_PTS.ruse[1], '#ef4444', 'Русе', 7);
    drawLabel(ctx, 'Изолирани градове без бързи връзки губят растеж!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Прекъсната селищна мрежа!');
  } else if (eff === 's10_set_coast') {
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#38bdf8', 'Варна (Морска столица)', 11, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#0ea5e9', 'Бургас (Южно пристанище)', 10, time);
    drawLabel(ctx, 'Черноморските градски центрове: Варна и Бургас', w * 0.5, h * 0.12, '#7dd3fc', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_set_danube') {
    drawPin(ctx, w * BG_PTS.vidin[0], h * BG_PTS.vidin[1], '#fde047', 'Видин (Дунав мост 2)', 8, time);
    drawPin(ctx, w * BG_PTS.ruse[0], h * BG_PTS.ruse[1], '#fbbf24', 'Русе (Дунав мост)', 10, time);
    drawLabel(ctx, 'Дунавските градове свързват България с Централна Европа', w * 0.5, h * 0.12, '#fde68a', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#fde047', 'София', 9, time);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#fb923c', 'Пловдив', 8, time);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#38bdf8', 'Варна', 8, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#2dd4bf', 'Бургас', 8, time);
    drawPin(ctx, w * BG_PTS.ruse[0], h * BG_PTS.ruse[1], '#c084fc', 'Русе', 7, time);
    drawPin(ctx, w * BG_PTS.vtarnovo[0], h * BG_PTS.vtarnovo[1], '#4ade80', 'В. Търново', 7, time);
    drawLabel(ctx, 'Единна селищна мрежа: 28 области и 257 града', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.10 Държавно устройство и стопанство
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10GovEcon({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_gov_swap' : 's10_gov_ok');
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#0c4a6e']]);
  drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.3, borderColor: eff === 's10_gov_swap' || eff === 's10_gov_unbalanced' ? '#f43f5e' : '#34d399', time });

  if (eff === 's10_gov_swap') {
    drawLabel(ctx, 'Парламент <-> Министерски съвет (ОБЪРКАНИ!)', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Нарушено разделение на властите!');
  } else if (eff === 's10_gov_unbalanced') {
    drawLabel(ctx, 'Само един орган без съдебен контрол!', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Липсва баланс на властите!');
  } else if (eff === 's10_gov_slow_it') {
    drawLabel(ctx, 'Без услуги и ИТ икономиката изостава!', w * 0.5, h * 0.16, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Третичният сектор води БВП!');
  } else {
    // 3 crisp institutional pillars + Sofia IT ring
    const boxes: [string, string, number, string][] = [
      ['ЗАКОНОДАТЕЛНА', 'Народно събрание', 0.25, '#38bdf8'],
      ['ИЗПЪЛНИТЕЛНА', 'Министерски съвет', 0.50, '#34d399'],
      ['СЪДЕБНА', 'Независим съд', 0.75, '#c084fc'],
    ];
    for (const [t1, t2, rx, col] of boxes) {
      drawLabel(ctx, `${t1}: ${t2}`, w * rx, h * 0.18, col, 12, 'center', true);
    }
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#38bdf8', 'София · ИТ хъб', 10, time);
    drawLabel(ctx, 'Член на ЕС от 2007 г. · Парламентарна република', w * 0.5, h * 0.82, '#fde68a', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.11 Земеделие и хранително-вкусова промишленост
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Agri({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_ag_frozen_roses' : 's10_ag_ok');
  drawSkyGradient(ctx, w, h, [[0, eff === 's10_ag_frozen_roses' ? '#1e293b' : '#0284c7'], [1, '#064e3b']]);
  drawBulgaria25DReliefMap(ctx, w, h, { peakBoost: eff === 's10_ag_frozen_roses' ? 0.65 : 0.2, borderColor: eff === 's10_ag_frozen_roses' ? '#f43f5e' : '#facc15', time });

  if (eff === 's10_ag_frozen_roses') {
    drawPin(ctx, w * BG_PTS.musala[0], h * BG_PTS.musala[1], '#fb7185', 'Замръзнали рози на Мусала!', 11, time);
    drawLabel(ctx, 'Казанлъшката роза не вирее в алпийския мраз!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Розите са в Подбалканската долина!');
  } else if (eff === 's10_ag_dobrudzha') {
    drawPin(ctx, w * BG_PTS.dobrudzha[0], h * BG_PTS.dobrudzha[1], '#fde047', 'Добруджа: житницата (пшеница)', 11, time);
    drawLabel(ctx, 'Златната Добруджа дава хляба и слънчогледа на страната!', w * 0.5, h * 0.12, '#fde047', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_ag_thrace') {
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#a855f7', 'Тракия: грозде, ориз, зеленчуци', 11, time);
    drawLabel(ctx, 'Топлата Горнотракийска низина е градината на България!', w * 0.5, h * 0.12, '#d8b4fe', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawPin(ctx, w * BG_PTS.dobrudzha[0], h * BG_PTS.dobrudzha[1], '#fde047', 'Добруджа (пшеница)', 9, time);
    drawPin(ctx, w * BG_PTS.kazanlak[0], h * BG_PTS.kazanlak[1], '#fb7185', 'Казанлък (розово масло)', 9, time);
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#c084fc', 'Тракия (лозя и ориз)', 9, time);
    drawLabel(ctx, 'Специализация на земеделието по природни райони', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.12 Енергетика на България (Козлодуй, Марица-изток, ВЕЦ Арда, ВЕИ)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Energy({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_en_blackout' : 's10_en_ok');
  drawSkyGradient(ctx, w, h, [[0, eff === 's10_en_blackout' ? '#020617' : '#064e3b'], [1, eff === 's10_en_blackout' ? '#09090b' : '#0c4a6e']]);

  if (eff === 's10_en_blackout') {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.9, borderColor: '#334155', showBlackSea: false, time });
    drawLabel(ctx, 'Цяла България остана без електричество!', w * 0.5, h * 0.16, '#fca5a5', 18);
    drawCryingOverlay(ctx, w, h, time, 'Прекъснат енергиен микс!');
  } else if (eff === 's10_en_nuclear') {
    drawBulgaria25DReliefMap(ctx, w, h, { dim: 0.25, borderColor: '#38bdf8', time });
    drawPin(ctx, w * BG_PTS.kozloduy[0], h * BG_PTS.kozloduy[1], '#fde047', 'АЕЦ Козлодуй (р. Дунав)', 13, time);
    drawCurvedArrow(ctx, w * BG_PTS.kozloduy[0], h * BG_PTS.kozloduy[1], w * 0.35, h * 0.44, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#fde047', 3, time * 60);
    drawCurvedArrow(ctx, w * BG_PTS.kozloduy[0], h * BG_PTS.kozloduy[1], w * 0.50, h * 0.38, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#38bdf8', 2.8, time * 55);
    drawLabel(ctx, 'АЕЦ Козлодуй: стабилна базова мощност на р. Дунав', w * 0.5, h * 0.12, '#fde047', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_en_coal_soot') {
    drawBulgaria25DReliefMap(ctx, w, h, { tint: 'rgba(68,64,60,0.45)', borderColor: '#f97316', time });
    drawPin(ctx, w * BG_PTS.maritsaEast[0], h * BG_PTS.maritsaEast[1], '#f97316', 'ТЕЦ Марица-изток (сажди)', 12, time);
    drawLabel(ctx, 'Само лигнитни въглища без ВЕИ носят тежки емисии!', w * 0.5, h * 0.14, '#fdba74', 15);
    drawCryingOverlay(ctx, w, h, time, 'Нужен е зелен преход!');
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'aegean', borderColor: '#34d399', time });
    drawPin(ctx, w * BG_PTS.kozloduy[0], h * BG_PTS.kozloduy[1], '#fde047', 'АЕЦ Козлодуй', 9, time);
    drawPin(ctx, w * BG_PTS.maritsaEast[0], h * BG_PTS.maritsaEast[1], '#fb923c', 'Марица-изток', 8, time);
    drawPin(ctx, w * 0.54, h * 0.70, '#38bdf8', 'ВЕЦ каскада Арда', 8, time);
    drawWindTurbine(ctx, w * 0.80, h * 0.34, 0.45, time * 2.6, true);
    drawLabel(ctx, 'Калиакра (вятър)', w * 0.83, h * 0.24, '#7dd3fc', 10);
    drawLabel(ctx, 'Балансиран енергиен микс на България', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.13 Транспорт, автомагистрали и туризъм
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10Transport({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_tr_ski_beach' : 's10_tr_ok');
  drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#0c4a6e']]);

  if (eff === 's10_tr_ski_beach') {
    drawLayeredWaves(ctx, w, h, h * 0.70, time, ['#0ea5e9', '#0284c7'], 10, 1.5);
    drawLabel(ctx, 'СКИ НА ПЛАЖА!', w * 0.5 + Math.sin(time * 2.6) * 28, h * 0.58, '#fde047', 22);
    drawLabel(ctx, 'Зимните курорти са в планините, а морските — на Черноморието!', w * 0.5, h * 0.16, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Объркан туристически сезон!');
  } else if (eff === 's10_tr_highways') {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightHighways: true, borderColor: '#fbbf24', time });
    drawLabel(ctx, 'АМ Хемус (София–Варна)', w * 0.52, h * 0.35, '#7dd3fc', 11);
    drawLabel(ctx, 'АМ Тракия (София–Бургас)', w * 0.54, h * 0.56, '#fde047', 11);
    drawLabel(ctx, 'АМ Струма', w * 0.19, h * 0.63, '#bef264', 11);
    drawLabel(ctx, 'Ключовите автомагистрални коридори на България', w * 0.5, h * 0.12, '#fde047', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_tr_ports') {
    drawBulgaria25DReliefMap(ctx, w, h, { borderColor: '#38bdf8', time });
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#38bdf8', 'Пристанище Варна', 10, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#0ea5e9', 'Пристанище Бургас', 10, time);
    drawShipIcon(ctx, w * 0.89, h * 0.40, 0.72);
    drawShipIcon(ctx, w * 0.87, h * 0.58, 0.72);
    drawLabel(ctx, 'Морски врати на България: Варна и Бургас', w * 0.5, h * 0.12, '#7dd3fc', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { highlightHighways: true, borderColor: '#34d399', time });
    drawPin(ctx, w * BG_PTS.bansko[0], h * BG_PTS.bansko[1], '#e2e8f0', 'Банско (Пирин)', 8, time);
    drawPin(ctx, w * BG_PTS.nesebar[0], h * BG_PTS.nesebar[1], '#fde047', 'Несебър (ЮНЕСКО)', 8, time);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#38bdf8', 'Варна', 8, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#2dd4bf', 'Бургас', 8, time);
    drawLabel(ctx, 'Транспорт, пристанища и целогодишен туризъм', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.14 Южна България (ЮЗ, ЮЦ и ЮИ район за планиране)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10South({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_so_mismatch' : 's10_so_ok');
  drawSkyGradient(ctx, w, h, [[0, '#064e3b'], [1, '#0c4a6e']]);

  if (eff === 's10_so_mismatch') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'south', borderColor: '#f43f5e', time });
    drawPin(ctx, w * BG_PTS.musala[0], h * BG_PTS.musala[1], '#ef4444', 'Бургас в Рила?!', 11, time);
    drawLabel(ctx, 'Пристанище Бургас е в Югоизточния район край морето!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Объркани южни райони!');
  } else if (eff === 's10_so_sw') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'sw', peakBoost: 0.35, borderColor: '#c084fc', time });
    drawPin(ctx, w * BG_PTS.sofia[0], h * BG_PTS.sofia[1], '#c084fc', 'София (най-висок БВП)', 11, time);
    drawLabel(ctx, 'Югозападен район: София, Рила, Пирин и АМ Струма', w * 0.5, h * 0.12, '#d8b4fe', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_so_sc_se') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'sc_se', borderColor: '#fbbf24', time });
    drawPin(ctx, w * BG_PTS.plovdiv[0], h * BG_PTS.plovdiv[1], '#fbbf24', 'Пловдив (ЮЦ)', 10, time);
    drawPin(ctx, w * BG_PTS.burgas[0], h * BG_PTS.burgas[1], '#22c55e', 'Бургас (ЮИ)', 10, time);
    drawPin(ctx, w * BG_PTS.maritsaEast[0], h * BG_PTS.maritsaEast[1], '#fb923c', 'Марица-изток (ЮИ)', 8, time);
    drawLabel(ctx, 'Южен централен (Пловдив) и Югоизточен (Бургас / Ст. Загора)', w * 0.5, h * 0.12, '#fde68a', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'south', highlightHighways: true, borderColor: '#34d399', time });
    drawLabel(ctx, 'Трите южни района за планиране: ЮЗ · ЮЦ · ЮИ', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 10.15 Северна България (СЗ, СЦ и СИ район за планиране)
// ─────────────────────────────────────────────────────────────────────────────
export function renderS10North({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's10_no_ship_vidin' : 's10_no_ok');
  drawSkyGradient(ctx, w, h, [[0, '#021a30'], [1, '#0c4a6e']]);

  if (eff === 's10_no_ship_vidin') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'north', borderColor: '#f43f5e', time });
    drawShipIcon(ctx, w * BG_PTS.vidin[0] + 10, h * BG_PTS.vidin[1] - 6, 0.9, true);
    drawLabel(ctx, 'Океанският кораб от Варна заседна под Дунав мост 2!', w * 0.5, h * 0.13, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'По Дунав плават речни шлепове!');
  } else if (eff === 's10_no_nw') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'nw', borderColor: '#eab308', time });
    drawPin(ctx, w * BG_PTS.vidin[0], h * BG_PTS.vidin[1], '#fde047', 'Видин (Дунав мост 2)', 9, time);
    drawPin(ctx, w * BG_PTS.kozloduy[0], h * BG_PTS.kozloduy[1], '#fbbf24', 'АЕЦ Козлодуй', 10, time);
    drawLabel(ctx, 'Северозападен район: Видин, Враца, Плевен и Козлодуй', w * 0.5, h * 0.12, '#fde047', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's10_no_nc_ne') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'nc_ne', borderColor: '#38bdf8', time });
    drawPin(ctx, w * BG_PTS.ruse[0], h * BG_PTS.ruse[1], '#38bdf8', 'Русе (СЦ)', 9, time);
    drawPin(ctx, w * BG_PTS.vtarnovo[0], h * BG_PTS.vtarnovo[1], '#7dd3fc', 'В. Търново (СЦ)', 8, time);
    drawPin(ctx, w * BG_PTS.varna[0], h * BG_PTS.varna[1], '#34d399', 'Варна (СИ)', 10, time);
    drawLabel(ctx, 'Северен централен (Русе) и Североизточен (Варна / Добруджа)', w * 0.5, h * 0.12, '#7dd3fc', 15);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'all', highlightHighways: true, borderColor: '#34d399', time });
    drawLabel(ctx, 'Всички 6 района за планиране на България', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// ГОЛЕМИЯТ ФИНАЛ: 4K ЗАРЯ И ПАЗИТЕЛ НА БЪЛГАРИЯ И ЗЕМЯТА
// ─────────────────────────────────────────────────────────────────────────────
export function renderGrandFinale({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || 'gf_victory';
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.5, '#1e1b4b'], [1, '#083344']]);
  drawStarfield(ctx, w, h, time, 180, 0.95, 0.92);
  drawAuroraBand(ctx, w, h * 0.24, 140, time, 'rgba(52,211,153,0.45)', 'rgba(192,132,252,0.38)');

  if (eff === 'gf_earth_tilt') {
    drawEarthGlobe(ctx, w * 0.5, h * 0.52, Math.min(w, h) * 0.22, time * 1.4, (23.5 * Math.PI) / 180, true);
    drawLabel(ctx, '8. клас: Земята · ос 23,5° · геоид · озонов щит', w * 0.5, h * 0.14, '#7dd3fc', 18);
  } else if (eff === 'gf_world_unify') {
    drawEarthGlobe(ctx, w * 0.5, h * 0.52, Math.min(w, h) * 0.20, time * 1.2, (23.5 * Math.PI) / 180, true);
    drawSparkleOverlay(ctx, w, h, time);
    drawLabel(ctx, '9. клас: Свързаният свят · чиста енергия · устойчивост', w * 0.5, h * 0.14, '#fde047', 18);
  } else if (eff === 'gf_bg_shield') {
    drawBulgaria25DReliefMap(ctx, w, h, { showRegions: 'all', highlightHighways: true, highlightRivers: 'all', peakBoost: 0.5, borderColor: '#34d399', time });
    drawLabel(ctx, '10. клас: Пазител на природата и регионите на България', w * 0.5, h * 0.14, '#86efac', 18);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawEarthGlobe(ctx, w * 0.5, h * 0.52, Math.min(w, h) * 0.16, time * 1.3, (23.5 * Math.PI) / 180, true);
    drawBulgaria25DReliefMap(ctx, w, h, { highlightRivers: 'all', highlightHighways: true, borderColor: 'rgba(52,211,153,0.85)', dim: 0.25, time });
    const colors = ['#38bdf8', '#34d399', '#fbbf24', '#f43f5e', '#c084fc'];
    for (let i = 0; i < 8; i++) {
      const cycle = (time * 0.65 + i * 0.24) % 1.35;
      if (cycle < 1) {
        const fx = w * (0.1 + seeded(Math.floor(time * 0.65 + i) * 4.3 + i) * 0.8);
        const fy = h * (0.14 + seeded(Math.floor(time * 0.65 + i) * 8.1 + i) * 0.42);
        drawFireworkBurst(ctx, fx, fy, cycle, 108 + seeded(i) * 48, colors[i % colors.length]);
      }
    }
    drawLabel(ctx, 'ПАЗИТЕЛ НА БЪЛГАРИЯ И ЗЕМЯТА (8–10 КЛАС)', w * 0.5, h * 0.14, '#fef08a', 20);
  }
}

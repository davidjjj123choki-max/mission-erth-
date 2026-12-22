import {
  drawAuroraBand,
  drawCryingOverlay,
  drawCurvedArrow,
  drawEarthGlobe,
  drawGeoidHologramOverlay,
  drawGlowOrb,
  drawLabel,
  drawLayeredWaves,
  drawMountainRange,
  drawPineTree,
  drawSkyGradient,
  drawSparkleOverlay,
  drawStarfield,
  drawStylizedCloud,
  drawSunWithRays,
  lerp,
  mixHex,
  seeded,
  type SceneRenderCtx,
} from './drawHelpers';

// 8.1 Форма и размери на Земята (Плосък диск  / Куб  / Сфера  / Геоид )
export function renderS8Shape({ ctx, w, h, time, state, isTitle }: SceneRenderCtx): void {
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#071429'], [1, '#0c2340']]);
  drawStarfield(ctx, w, h, time, 140, 0.9, 1);

  const cx = w * 0.5;
  const cy = h * 0.46;
  const idx = isTitle ? 3 : state.stageIndex;

  // Orbiting accretion rocks
  for (let i = 0; i < 14; i++) {
    const a = time * (0.4 + seeded(i) * 0.4) + i * 0.9;
    const rx = cx + Math.cos(a) * (185 + seeded(i * 3) * 90);
    const ry = cy + Math.sin(a) * (95 + seeded(i * 2) * 55);
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(rx, ry, 3 + seeded(i) * 4.5, 0, Math.PI * 2); ctx.fill();
  }

  if (idx === 0) {
    // FLAT DISC — ocean water pouring off both edges!
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(cx, cy, 185, 34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.ellipse(cx, cy - 6, 155, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx - 185, cy, 370, 26);
    // Continuous twin waterfalls pouring off left & right edges into space!
    for (const side of [-1, 1]) {
      const edgeX = cx + side * 180;
      const wfGrad = ctx.createLinearGradient(edgeX, cy, edgeX + side * 38, h);
      wfGrad.addColorStop(0, 'rgba(56, 189, 248, 0.95)');
      wfGrad.addColorStop(0.45, 'rgba(14, 165, 233, 0.65)');
      wfGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.moveTo(edgeX - side * 14, cy);
      ctx.quadraticCurveTo(edgeX + side * 12, cy + 45, edgeX + side * 18, cy + 280);
      ctx.lineTo(edgeX + side * 46, cy + 280);
      ctx.quadraticCurveTo(edgeX + side * 36, cy + 42, edgeX + side * 6, cy);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 36; i++) {
      const p = (time * (0.75 + seeded(i) * 0.6) + seeded(i * 2.1)) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const sx = cx + side * (174 + p * 42 + Math.sin(time * 6 + i) * 6);
      const sy = cy + p * 270;
      ctx.fillStyle = `rgba(186,230,253,${((1 - p) * 0.9).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + p * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'ПЛОСЪК ДИСК: водата изтича в космоса', cx, cy - 82, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Критична загуба на океаните');
  } else if (idx === 1) {
    // CUBE EARTH — watertight 3D isometric solid with water pooling on faces
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(time * 0.8) * 0.08);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-100, -100, 200, 200);
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.beginPath(); ctx.moveTo(100, -100); ctx.lineTo(148, -132); ctx.lineTo(148, 68); ctx.lineTo(100, 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.ellipse(124, -16, 16, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.moveTo(-100, -100); ctx.lineTo(-52, -132); ctx.lineTo(148, -132); ctx.lineTo(100, -100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(24, -116, 42, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawLabel(ctx, 'КУБ: сухи ръбове, вода само в центъра', cx, cy - 165, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Неравномерно гравитационно поле');
  } else if (idx === 2) {
    // IDEAL SPHERE — water bulges at equator, poles dry desert
    drawEarthGlobe(ctx, cx, cy, 125, time, 0, true);
    ctx.strokeStyle = 'rgba(56,189,248,0.85)';
    ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(cx, cy, 148, 36, 0, 0, Math.PI * 2); ctx.stroke();
    drawLabel(ctx, 'Сух полюс', cx, cy - 148, '#fde047', 13);
    drawLabel(ctx, 'Водата се издува по екватора', cx, cy + 165, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Аномалия в полярните зони');
  } else {
    // TRUE GEOID — pulsing 3D holographic grid mesh + measurement callout lines!
    drawEarthGlobe(ctx, cx, cy, 134, time, (23.5 * Math.PI) / 180, true);
    drawGeoidHologramOverlay(ctx, cx, cy, 134, time, state.revealActive ? state.revealProgress : 1);
    drawSparkleOverlay(ctx, w, h, time);
    drawLabel(ctx, 'ГЕОИД — сплесната сфера при полюсите', cx, cy + 195, '#6ee7b7', 16);
  }
}

// 8.2 Движения на Земята
export function renderS8Motion({ ctx, w, h, time, state }: SceneRenderCtx): void {
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.5, '#071329'], [1, '#0c1f3d']]);
  drawStarfield(ctx, w, h, time, 140, 0.9, 1);

  const cx = w * 0.5;
  const cy = h * 0.46;
  const isExtreme = state.stageIndex === 1;
  const isZero = state.stageIndex === 0;
  const tilt = isZero ? 0 : isExtreme ? Math.PI / 2 : (23.5 * Math.PI) / 180;

  ctx.strokeStyle = 'rgba(56,189,248,0.3)';
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.ellipse(cx, cy, 320, 130, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  drawSunWithRays(ctx, cx, cy, 56, time, '#fde047', 0.62);

  const a = time * 0.45;
  const ex = cx + Math.cos(a) * 320;
  const ey = cy + Math.sin(a) * 130;
  drawEarthGlobe(ctx, ex, ey, 54, time * 1.4, tilt, true);

  if (isZero) {
    drawLabel(ctx, 'Наклон 0° — няма сезони!', cx, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Вечна есен!');
  } else if (isExtreme) {
    drawLabel(ctx, 'Наклон 90° — 6 мес. врящ ден / 6 мес. ледена нощ!', cx, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Екстремна жега/студ!');
  } else {
    drawSparkleOverlay(ctx, w, h, time);
    drawLabel(ctx, 'Наклон 23,5° — Лято · Есен · Зима · Пролет ', cx, h * 0.16, '#86efac', 16);
  }
}

// 8.3 Системата на Земята и геосферен строеж
export function renderS8Spheres({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const broken = state.stageIndex < 2;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, broken ? '#3b0a18' : '#082f49']]);
  drawStarfield(ctx, w, h, time, 90, 0.7, 1);

  const cx = w * 0.5;
  const cy = h * 0.46;
  const nodes = [
    { name: 'Атмосфера', x: cx - 180, y: cy - 85, col: '#38bdf8', alive: true },
    { name: 'Хидросфера', x: cx + 180, y: cy - 85, col: '#0ea5e9', alive: state.stageIndex !== 0 },
    { name: 'Литосфера', x: cx - 180, y: cy + 85, col: '#fb923c', alive: true },
    { name: 'Биосфера', x: cx + 180, y: cy + 85, col: '#34d399', alive: state.stageIndex === 2 },
  ];

  // Connecting web
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i]; const b = nodes[j];
      ctx.strokeStyle = a.alive && b.alive ? 'rgba(134,239,172,0.7)' : 'rgba(244,63,94,0.35)';
      ctx.lineWidth = a.alive && b.alive ? 3.5 : 2;
      if (!(a.alive && b.alive)) ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  for (const n of nodes) {
    drawGlowOrb(ctx, n.x, n.y, n.alive ? 54 : 38, n.alive ? n.col : '#ef4444', 'rgba(0,0,0,0)');
    ctx.fillStyle = n.alive ? n.col : '#475569';
    ctx.beginPath(); ctx.arc(n.x, n.y, 26, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, n.alive ? n.name : `${n.name} (СРИВ!)`, n.x, n.y + 44, n.alive ? '#f8fafc' : '#fca5a5', 14);
  }

  if (broken) {
    drawCryingOverlay(ctx, w, h, time, 'Геосистемата рухна!');
  } else {
    drawEarthGlobe(ctx, cx, cy, 48, time, 0, true);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.4 Атмосфера – състав и строеж
export function renderS8Atmosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const isFire = state.stageIndex === 0;
  const isSmog = state.stageIndex === 1;
  drawSkyGradient(ctx, w, h, [
    [0, isFire ? '#7f1d1d' : '#020617'],
    [0.5, isFire ? '#c2410c' : isSmog ? '#475569' : '#1e3a8a'],
    [1, isFire ? '#facc15' : isSmog ? '#78716c' : '#7dd3fc'],
  ]);
  if (!isFire && !isSmog) drawAuroraBand(ctx, w, h * 0.22, 85, time);

  if (isFire) {
    for (let i = 0; i < 24; i++) {
      const fx = w * seeded(i * 4.1);
      const fy = h * (0.4 + seeded(i * 2.3) * 0.45) - ((time * 90 + i * 35) % 140);
      drawGlowOrb(ctx, fx, fy, 42, 'rgba(254,240,138,0.85)', 'rgba(239,68,68,0.3)');
    }
    drawLabel(ctx, '100% КИСЛОРОД: планетата пламти!', w * 0.5, h * 0.2, '#fef08a', 18);
    drawCryingOverlay(ctx, w, h, time, 'Всичко гори!');
  } else if (isSmog) {
    drawMountainRange(ctx, w, h * 0.85, h * 0.2, 2.2, '#475569', '#1e293b', 0, h);
    drawLabel(ctx, 'ОЗОН ДО ЗЕМЯТА: животните кашлят!', w * 0.5, h * 0.25, '#fde047', 17);
    drawLabel(ctx, 'КЪХ-КЪХ! ', w * 0.3, h * 0.68, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Приземен смог!');
  } else {
    const layers = [
      { n: 'Термосфера (80–500 км)', y: 0.2 },
      { n: 'Мезосфера — Метеори (50–80 км)', y: 0.38 },
      { n: 'Стратосфера — Озонов слой O₃ (12–50 км)', y: 0.55 },
      { n: 'Тропосфера — Облаци (0–12 км)', y: 0.72 },
    ];
    for (const l of layers) {
      drawLabel(ctx, l.n, w * 0.22, h * l.y, '#e0f2fe', 14, 'left');
    }
    ctx.strokeStyle = 'rgba(52,211,153,0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, h * 0.54); ctx.quadraticCurveTo(w * 0.5, h * 0.49, w, h * 0.54); ctx.stroke();
    drawSparkleOverlay(ctx, w, h, time);
    drawLabel(ctx, '78% N₂ · 21% O₂ · 1% други ', w * 0.5, h * 0.12, '#86efac', 16);
  }
}

// 8.5 Топлинен режим в атмосферата
export function renderS8Heat({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const inverted = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [
    [0, inverted ? '#9a3412' : '#0c4a6e'],
    [0.6, inverted ? '#fbbf24' : '#38bdf8'],
    [1, inverted ? '#bae6fd' : '#fef3c7'],
  ]);
  drawSunWithRays(ctx, w * 0.22, h * 0.2, 52, time, '#fde047', 0.55);
  drawMountainRange(ctx, w, h * 0.82, h * 0.44, 1.8, inverted ? '#f97316' : '#475569', inverted ? '#38bdf8' : '#15803d', inverted ? 0 : 0.35, h);

  if (inverted) {
    drawLabel(ctx, 'Връх: +38°C (скиорите се топят!)', w * 0.5, h * 0.36, '#fef08a', 15);
    drawLabel(ctx, 'Град долу: -25°C (замръзна!)', w * 0.28, h * 0.72, '#bae6fd', 15);
    drawCryingOverlay(ctx, w, h, time, 'Обратна физика!');
  } else {
    drawLabel(ctx, 'Връх (3000 м): -2°C ', w * 0.5, h * 0.34, '#e0f2fe', 15);
    drawLabel(ctx, 'Равнина (0 м): +16°C ', w * 0.24, h * 0.72, '#fef08a', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.6 Изпарение, облаци, дъжд, сняг (розов захарен памук  / гигантска градушка )
export function renderS8WaterCycle({ ctx, w, h, time, state, isTitle }: SceneRenderCtx): void {
  const idx = isTitle ? 3 : state.stageIndex;
  const isCandy = idx === 1;
  const isHail = idx === 2;
  const isSnow = idx === 3;

  drawSkyGradient(ctx, w, h, [
    [0, isCandy ? '#831843' : isHail ? '#0f172a' : '#075985'],
    [0.5, isCandy ? '#f472b6' : isHail ? '#1e293b' : '#0284c7'],
    [1, isCandy ? '#fbcfe8' : '#7dd3fc'],
  ]);
  drawSunWithRays(ctx, w * 0.16, h * 0.22, 48, time, '#fde047', isHail ? 0.18 : 0.52);
  ctx.fillStyle = isCandy ? '#9d174d' : '#1e293b';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.62);
  ctx.quadraticCurveTo(w * 0.15, h * 0.5, w * 0.28, h * 0.58);
  ctx.quadraticCurveTo(w * 0.42, h * 0.42, w * 0.56, h * 0.57);
  ctx.quadraticCurveTo(w * 0.72, h * 0.44, w * 0.86, h * 0.56);
  ctx.quadraticCurveTo(w * 0.94, h * 0.52, w, h * 0.6);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  drawLayeredWaves(ctx, w, h, h * 0.73, time, ['#0ea5e9', '#0284c7', '#0369a1'], 11, 1.5);

  if (isCandy) {
    // Pink cotton candy cloud!
    drawGlowOrb(ctx, w * 0.5, h * 0.28, 120, 'rgba(244,114,182,0.85)', 'rgba(236,72,153,0)');
    ctx.fillStyle = '#f472b6';
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.arc(w * 0.5 + i * 38, h * 0.28 - (i % 2) * 18, 46, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(w * 0.5 - 6, h * 0.32, 12, 68);
    drawLabel(ctx, 'РОЗОВ ЗАХАРЕН ПАМУК вместо облак!', w * 0.5, h * 0.15, '#fbcfe8', 16);
    drawCryingOverlay(ctx, w, h, time, 'Не е облак!');
  } else if (isHail) {
    drawStylizedCloud(ctx, w * 0.5, h * 0.24, 1.35, 0.9, 0.98);
    // Giant hailstones crashing down!
    for (let i = 0; i < 12; i++) {
      const p = (time * (0.9 + seeded(i) * 0.5) + seeded(i * 4)) % 1;
      const hx = w * (0.25 + seeded(i * 7) * 0.5);
      const hy = lerp(h * 0.28, h * 0.74, p);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(hx, hy, 18 + (i % 3) * 7, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'ГИГАНТСКА ГРАДУШКА смачка колите!', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Олеле, колите!');
  } else {
    drawStylizedCloud(ctx, w * 0.36 + Math.sin(time * 0.35) * 18, h * 0.24, 0.95, 0.05, 0.94);
    drawStylizedCloud(ctx, w * 0.66 + Math.cos(time * 0.3) * 18, h * 0.22, 1.15, 0.35, 0.96);
    drawCurvedArrow(ctx, w * 0.24, h * 0.7, w * 0.26, h * 0.45, w * 0.32, h * 0.32, 'rgba(186,230,253,0.75)', 3, time * 42);
    drawCurvedArrow(ctx, w * 0.44, h * 0.21, w * 0.5, h * 0.14, w * 0.56, h * 0.2, 'rgba(226,232,240,0.75)', 3, time * 40);
    // Rain / snow
    for (let i = 0; i < 65; i++) {
      const p = (time * (isSnow ? 0.22 : 0.9) + seeded(i * 4.2)) % 1;
      const x = w * (0.52 + seeded(i * 6.3) * 0.32) + (isSnow ? Math.sin(time * 2 + i) * 18 : 0);
      const y = lerp(h * 0.29, h * 0.73, p);
      ctx.fillStyle = isSnow ? 'rgba(240,249,255,0.85)' : 'rgba(125,211,252,0.7)';
      ctx.beginPath(); ctx.arc(x, y, isSnow ? 4 : 2.5, 0, Math.PI * 2); ctx.fill();
    }
    if (!isTitle) {
      drawLabel(ctx, '1. Изпарение', w * 0.14, h * 0.44, '#bae6fd', 14);
      drawLabel(ctx, '2. Кондензация', w * 0.5, h * 0.12, '#e2e8f0', 14);
      drawLabel(ctx, isSnow ? '3. Сняг (0°C) ' : '3. Валежи', w * 0.75, h * 0.44, '#86efac', 14);
      if (isSnow) drawSparkleOverlay(ctx, w, h, time);
    }
  }
}

// 8.7 Ветрове и циркулация
export function renderS8Winds({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const chaos = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, chaos ? '#450a0a' : '#021a30'], [1, chaos ? '#1e293b' : '#075985']]);
  drawEarthGlobe(ctx, w * 0.5, h * 0.48, Math.min(w, h) * 0.2, time * 0.5, 0, true);

  if (chaos) {
    // Colliding tornadoes!
    const t1 = w * 0.32 + Math.sin(time * 5) * 65;
    const t2 = w * 0.68 - Math.sin(time * 5) * 65;
    for (const tx of [t1, t2]) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 6;
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.ellipse(tx, h * 0.34 + i * 24, 58 - i * 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
      }
    }
    drawLabel(ctx, 'БЕЗ КОРИОЛИС: торнадата се сблъскват!', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Торнаден хаос!');
  } else {
    for (let i = 0; i < 3; i++) {
      drawCurvedArrow(ctx, w * 0.2, h * (0.28 + i * 0.18), w * 0.48, h * (0.22 + i * 0.18), w * 0.78, h * (0.3 + i * 0.18), i === 1 ? '#fde047' : '#38bdf8', 3.4, time * 58 + i * 18);
    }
    drawLabel(ctx, 'Пасати и мусони (сила на Кориолис) ', w * 0.5, h * 0.16, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.8 Климатични пояси (сняг във Варна през юли )
export function renderS8Climate({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const snowJuly = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, snowJuly ? '#1e293b' : '#0284c7'], [1, snowJuly ? '#94a3b8' : '#fef3c7']]);
  drawLayeredWaves(ctx, w, h, h * 0.74, time, snowJuly ? ['#cbd5e1', '#64748b'] : ['#0ea5e9', '#0284c7'], 9, 1.5);

  if (snowJuly) {
    for (let i = 0; i < 80; i++) {
      const p = (time * 0.4 + seeded(i * 3)) % 1;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(w * seeded(i * 7), p * h * 0.8, 5, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'ВАРНА · ЮЛИ: -12°C и снежни преспи на плажа!', w * 0.5, h * 0.3, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Замръзнахме на плажа!');
  } else {
    drawSunWithRays(ctx, w * 0.75, h * 0.24, 58, time, '#fde047', 0.62);
    drawLabel(ctx, 'ВАРНА · ЮЛИ: +29°C  · Умерен климат ', w * 0.5, h * 0.3, '#fef08a', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.9 Световен океан (100% сол )
export function renderS8OceanSalt({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const salty = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [1, salty ? '#e2e8f0' : '#0284c7']]);
  drawLayeredWaves(ctx, w, h, h * 0.62, salty ? 0 : time, salty ? ['#f8fafc', '#e2e8f0', '#cbd5e1'] : ['#0ea5e9', '#0284c7', '#0369a1'], salty ? 3 : 11, 1.6);

  // Stylized ship
  const sx = w * 0.48 + (salty ? 0 : Math.sin(time * 0.9) * 45);
  const sy = h * 0.62 + (salty ? 0 : Math.sin(time * 2.2) * 6);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(sx - 56, sy); ctx.lineTo(sx + 56, sy); ctx.lineTo(sx + 40, sy + 24); ctx.lineTo(sx - 40, sy + 24); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 24, sy - 28, 48, 28);

  if (salty) {
    drawLabel(ctx, '100% СОЛ: океанът е гигантски солен кристал!', w * 0.5, h * 0.25, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Корабът заседна!');
  } else {
    drawLabel(ctx, 'Средна соленост 35‰  · Свободно плаване', w * 0.5, h * 0.25, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.10 Движения на океанската вода (замразена Европа )
export function renderS8OceanMove({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const frozen = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, frozen ? '#0f172a' : '#021526'], [1, frozen ? '#93c5fd' : '#0c4a6e']]);

  ctx.fillStyle = frozen ? '#e0f2fe' : '#15803d';
  ctx.beginPath(); ctx.ellipse(w * 0.78, h * 0.36, 175, 110, 0.1, 0, Math.PI * 2); ctx.fill();
  drawLabel(ctx, frozen ? 'ЕВРОПА (ЛЕД -30°C!)' : 'ЕВРОПА (Мек климат)', w * 0.78, h * 0.36, frozen ? '#0f172a' : '#fef08a', 15);

  if (frozen) {
    drawLabel(ctx, 'Гълфстрийм е СПРЯН — Европа замръзна!', w * 0.38, h * 0.45, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Всичко е лед!');
  } else {
    for (let i = 0; i < 3; i++) {
      drawCurvedArrow(ctx, w * 0.16, h * 0.65 + i * 16, w * 0.42, h * 0.34 + i * 14, w * 0.66, h * 0.28 + i * 12, '#f97316', 4, time * 64 + i * 15);
    }
    drawLabel(ctx, 'Топлото течение Гълфстрийм ', w * 0.4, h * 0.28, '#fdba74', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.11 Ледници, езера и карст
export function renderS8Glaciers({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const flood = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#bae6fd']]);
  drawMountainRange(ctx, w, h * 0.74, h * 0.36, 1.5, '#64748b', '#1e293b', flood ? 0.02 : 0.62, h);

  const seaY = flood ? h * 0.52 : h * 0.78;
  // Coastal city buildings
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * (0.64 + i * 0.06), h * 0.62 - (i % 2) * 30, 38, 180);
  }
  drawLayeredWaves(ctx, w, h, seaY, time, ['#0ea5e9', '#0284c7'], 10, 1.7);

  if (flood) {
    drawLabel(ctx, 'Всички ледници се стопиха — НАВОДНЕНИЕ!', w * 0.5, h * 0.24, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Градът потъва!');
  } else {
    drawLabel(ctx, 'Ледниците пазят 70% от сладката вода ', w * 0.5, h * 0.24, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.12 Реки и делти
export function renderS8Rivers({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const blocked = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#dcfce7']]);
  drawMountainRange(ctx, w * 0.5, h * 0.76, h * 0.4, 2.1, '#64748b', '#15803d', 0.42, h);

  if (blocked) {
    drawLayeredWaves(ctx, w, h, h * 0.56, time, ['#0284c7', '#0369a1'], 12, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(w * 0.74, h * 0.52, 28, h * 0.35);
    drawLabel(ctx, 'Устието е блокирано — ДОЛИНАТА Е НАВОДНЕНА!', w * 0.45, h * 0.26, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Реката преля!');
  } else {
    drawCurvedArrow(ctx, w * 0.22, h * 0.42, w * 0.46, h * 0.65, w * 0.84, h * 0.74, '#38bdf8', 7, time * 55);
    drawLayeredWaves(ctx, w, h, h * 0.76, time, ['#0ea5e9', '#0284c7'], 8, 1.5);
    drawLabel(ctx, 'Извор → Меандри → Делта ', w * 0.5, h * 0.24, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.13 Литосфера и вътрешен строеж
export function renderS8Lithosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eruption = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#1e293b']]);
  const cx = w * 0.5;
  const cy = h * 0.5;
  const rings: [number, string, string][] = [
    [168, '#475569', 'Земна кора'],
    [130, '#dc2626', 'Мантия'],
    [75, '#f97316', 'Външно ядро'],
    [38, '#fef08a', 'Вътрешно ядро'],
  ];
  for (const [r, col, label] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, label, cx + r + 52, cy - r * 0.35, '#f8fafc', 12);
  }
  if (eruption) {
    for (let i = 0; i < 20; i++) {
      const p = (time * 1.1 + seeded(i * 3)) % 1;
      drawGlowOrb(ctx, cx + (seeded(i) - 0.5) * 90 * p, cy - 130 - p * 180, 14, '#fef08a', '#ef4444');
    }
    drawLabel(ctx, 'БУМ! Магмен фонтан!', cx, h * 0.14, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Магма навсякъде!');
  } else {
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.14 Тектоника на плочите
export function renderS8Tectonics({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const pullApart = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [0.65, '#451a03'], [1, '#7f1d1d']]);
  const my = h * 0.66;
  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, my, w, h - my);

  const gap = pullApart ? 110 : 8;
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, my - 72, w * 0.5 - gap, 76);
  ctx.fillRect(w * 0.5 + gap, my - 72, w * 0.5, 76);

  if (pullApart) {
    drawLabel(ctx, 'Плочите се раздалечиха — лавов рифт!', w * 0.5, h * 0.25, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Пропаднахме в лава!');
  } else {
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(w * 0.34, my - 70); ctx.lineTo(w * 0.5, my - 255); ctx.lineTo(w * 0.66, my - 70); ctx.closePath(); ctx.fill();
    drawLabel(ctx, 'Сблъсъкът издигна Хималаите! ', w * 0.5, h * 0.2, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.15 Ендогенни и екзогенни процеси
export function renderS8Landforms({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const corked = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [1, '#fed7aa']]);
  // Volcano cone
  const vx = w * 0.42;
  const by = h * 0.78;
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.moveTo(vx - 140, by); ctx.lineTo(vx - 26, by - 210); ctx.lineTo(vx + 26, by - 210); ctx.lineTo(vx + 140, by); ctx.closePath(); ctx.fill();
  // Sand dunes on right
  ctx.fillStyle = '#d97706';
  ctx.beginPath(); ctx.moveTo(w * 0.58, h); ctx.quadraticCurveTo(w * 0.75, h * 0.56, w, h * 0.76); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

  if (corked) {
    // Cork flying high into space!
    const corkY = by - 240 - ((time * 180) % 240);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(vx - 22, corkY, 44, 34);
    drawLabel(ctx, 'ПОП! Запушеният вулкан гръмна като тапа!', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Хвърчаща тапа!');
  } else {
    drawGlowOrb(ctx, vx, by - 220, 48, '#fef08a', '#f97316');
    drawLabel(ctx, 'Вулкан (ендогенен)', vx, by + 28, '#fdba74', 14);
    drawLabel(ctx, 'Дюни (екзогенен)', w * 0.78, h * 0.72, '#fef08a', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.16 Педосфера, биосфера, природни зони
export function renderS8Biosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const health = state.stageIndex === 0 ? 0.15 : 1.0;
  drawSkyGradient(ctx, w, h, [[0, mixHex('#334155', '#0284c7', health)], [1, mixHex('#78716c', '#bbf7d0', health)]]);
  drawSunWithRays(ctx, w * 0.8, h * 0.22, 50, time, '#fde047', health * 0.55);
  ctx.fillStyle = mixHex('#57534e', '#15803d', health);
  ctx.fillRect(0, h * 0.7, w, h * 0.3);

  const count = health < 0.5 ? 3 : 12;
  for (let i = 0; i < count; i++) {
    drawPineTree(ctx, w * (0.08 + i * 0.075), h * 0.72, 1.0, Math.sin(time * 2 + i) * 0.6, health);
  }
  if (health < 0.5) {
    drawLabel(ctx, 'Обезлесяване и сив смог!', w * 0.5, h * 0.22, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Горите изчезнаха!');
  } else {
    drawLabel(ctx, 'Здрава почва · Биоми · Озонов щит ', w * 0.5, h * 0.22, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

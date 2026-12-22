import {
  drawAuroraBand,
  drawBulgariaOutline,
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
  seeded,
  type SceneRenderCtx,
} from './drawHelpers';

// 10.1 Граници и положение (България наопаки )
export function renderS10Borders({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const flipped = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#083344']]);
  drawBulgariaOutline(ctx, w, h, flipped ? 'rgba(244,63,94,0.22)' : 'rgba(16,185,129,0.24)', flipped ? '#f43f5e' : '#34d399', flipped);

  drawLabel(ctx, 'Румъния (Дунав)', w * 0.5, h * 0.2, '#e2e8f0', 14);
  drawLabel(ctx, 'Черно море', w * 0.9, h * 0.48, '#7dd3fc', 14);
  drawLabel(ctx, 'Гърция · Турция', w * 0.52, h * 0.82, '#fde68a', 14);
  drawLabel(ctx, 'Сърбия · РСМ', w * 0.09, h * 0.5, '#cbd5e1', 14);

  if (flipped) {
    drawLabel(ctx, 'БЪЛГАРИЯ Е НАОПАКИ — съседите се объркаха!', w * 0.5, h * 0.12, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Обърната карта!');
  } else {
    drawLabel(ctx, '110 994 км² · Кръстопът на Балканите ', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.2 Релеф на България (Мусала в Дунавската равнина )
export function renderS10Relief({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [0.6, '#7dd3fc'], [1, '#fef3c7']]);
  drawSunWithRays(ctx, w * 0.18, h * 0.22, 48, time, '#fde047', 0.55);
  const by = h * 0.76;

  // Black Sea on right
  ctx.save();
  ctx.beginPath(); ctx.rect(w * 0.84, by - 20, w * 0.16, h - by + 20); ctx.clip();
  drawLayeredWaves(ctx, w, h, by + 2, time, ['#0ea5e9', '#0284c7'], 6, 1.5);
  ctx.restore();

  const pts: [number, number][] = err
    ? [[0, by], [0.18, by - 310], [0.32, by - 32], [0.55, by - 160], [0.85, by], [0.87, by + 12]]
    : [[0, by + 12], [0.2, by - 46], [0.34, by - 190], [0.5, by - 38], [0.64, by - 310], [0.83, by - 45], [0.87, by + 10]];

  const pg = ctx.createLinearGradient(0, by - 310, 0, h);
  pg.addColorStop(0, '#f8fafc'); pg.addColorStop(0.3, '#64748b'); pg.addColorStop(0.6, '#15803d'); pg.addColorStop(1, '#064e3b');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.moveTo(0, h);
  for (const [rx, ry] of pts) ctx.lineTo(w * rx, ry);
  ctx.lineTo(w * 0.87, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();

  if (err) {
    // Flattened golden wheat stalks peeking under the giant misplaced peak
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const wx = w * (0.08 + i * 0.032);
      ctx.beginPath();
      ctx.moveTo(wx, by + 6);
      ctx.lineTo(wx - 22, by + 12);
      ctx.stroke();
    }
    drawLabel(ctx, 'МУСАЛА смачка житните ниви в Дунавската равнина!', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawLabel(ctx, 'Дунавска равнина', w * 0.18, by + 34, '#fde68a', 13);
    drawLabel(ctx, 'Черно море', w * 0.93, by - 22, '#bae6fd', 13);
    drawCryingOverlay(ctx, w, h, time, 'Житото се сплеска!');
  } else {
    drawLabel(ctx, 'Дунавска равнина', w * 0.18, by - 72, '#fde68a', 13);
    drawLabel(ctx, 'връх Мусала · 2925 м ', w * 0.64, by - 336, '#fef08a', 16);
    drawLabel(ctx, 'Стара планина', w * 0.34, by - 216, '#e2e8f0', 14);
    drawLabel(ctx, 'Черно море', w * 0.93, by - 22, '#bae6fd', 13);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.3 Полезни изкопаеми
export function renderS10Minerals({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#1e293b']]);
  drawBulgariaOutline(ctx, w, h, 'rgba(251,191,36,0.16)', '#fbbf24');
  if (err) {
    drawLabel(ctx, 'ТРАК-ТРАК! Ударихте само празен камък!', w * 0.5, h * 0.18, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Няма руда тук!');
  } else {
    drawGlowOrb(ctx, w * 0.58, h * 0.56, 30, '#fb923c', 'rgba(0,0,0,0)');
    drawLabel(ctx, 'Марица-изток (Въглища)', w * 0.6, h * 0.63, '#fef08a', 14);
    drawGlowOrb(ctx, w * 0.4, h * 0.5, 24, '#f97316', 'rgba(0,0,0,0)');
    drawLabel(ctx, 'Панагюрище (Мед)', w * 0.38, h * 0.43, '#fdba74', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.4 Климат на България (Ураган в София )
export function renderS10Climate({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, err ? '#3b0764' : '#075985'], [1, '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h);
  if (err) {
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 6;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.ellipse(w * 0.32 + Math.sin(time * 5) * 18, h * 0.34 + i * 24, 58 - i * 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawLabel(ctx, 'ТРОПИЧЕСКИ УРАГАН В СОФИЯ!', w * 0.5, h * 0.18, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Отвя ни чадърите!');
  } else {
    drawCurvedArrow(ctx, w * 0.25, h * 0.2, w * 0.36, h * 0.28, w * 0.46, h * 0.34, '#38bdf8', 3.5, time * 55);
    drawCurvedArrow(ctx, w * 0.58, h * 0.8, w * 0.52, h * 0.7, w * 0.48, h * 0.62, '#fb923c', 3.5, time * 52);
    drawLabel(ctx, 'Умерен + Средиземноморски климат ', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.5 Води на България (Дунав тече нагоре към София )
export function renderS10Waters({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#021a30'], [1, '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h);
  if (err) {
    drawCurvedArrow(ctx, w * 0.66, h * 0.28, w * 0.44, h * 0.42, w * 0.28, h * 0.54, '#38bdf8', 6, time * 80);
    drawGlowOrb(ctx, w * 0.28, h * 0.54, 48, 'rgba(56,189,248,0.85)', 'rgba(0,0,0,0)');
    drawLabel(ctx, 'ДУНАВ ОБЪРНА ПОСОКАТА И НАВОДНИ СОФИЯ!', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'София под вода!');
  } else {
    drawCurvedArrow(ctx, w * 0.28, h * 0.52, w * 0.34, h * 0.38, w * 0.42, h * 0.3, '#38bdf8', 4, time * 48);
    drawCurvedArrow(ctx, w * 0.36, h * 0.58, w * 0.52, h * 0.64, w * 0.65, h * 0.72, '#22d3ee', 4, time * 48);
    drawLabel(ctx, 'Искър → Дунав/Черно море · Марица → Егейско ', w * 0.5, h * 0.16, '#86efac', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.6 Почви и растителност (Кактуси на Рила )
export function renderS10Soils({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#e0f2fe']]);
  drawMountainRange(ctx, w, h * 0.78, h * 0.42, 1.9, '#64748b', '#15803d', 0.48, h);
  if (err) {
    // Cactus shivering on snowy peak!
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(w * 0.48, h * 0.32, 22, 70);
    ctx.fillRect(w * 0.44, h * 0.38, 18, 14);
    ctx.fillRect(w * 0.56, h * 0.4, 18, 14);
    drawLabel(ctx, 'Кактус трепери в снега на Рила!', w * 0.5, h * 0.18, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Замръзнал кактус!');
  } else {
    for (let i = 0; i < 8; i++) drawPineTree(ctx, w * (0.2 + i * 0.08), h * 0.72, 1.0, Math.sin(time + i) * 0.5, 1);
    drawLabel(ctx, 'Дъб → Бук → Иглолистни → Алпийски ливади ', w * 0.5, h * 0.18, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.7 Национални паркове (Сеч в Пирин → ядосани мечки )
export function renderS10Parks({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, err ? '#451a03' : '#064e3b'], [1, '#0c4a6e']]);
  drawMountainRange(ctx, w, h * 0.76, h * 0.34, 2.5, '#64748b', '#14532d', 0.4, h);
  if (err) {
    drawLabel(ctx, 'МЕЧКА', w * 0.38 + Math.sin(time * 8) * 18, h * 0.62, '#fbbf24', 24);
    drawLabel(ctx, 'СЕЧ В ПИРИН: дивите животни губят своя дом!', w * 0.5, h * 0.2, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Пазете парка!');
  } else {
    for (let i = 0; i < 9; i++) drawPineTree(ctx, w * (0.1 + i * 0.1), h * 0.76, 1.05, Math.sin(time * 1.6 + i) * 0.6, 1);
    drawLabel(ctx, 'НП Рила · НП Пирин · НП Централен Балкан ', w * 0.5, h * 0.2, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.8 Население на България
export function renderS10Pop({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#083344']]);
  drawBulgariaOutline(ctx, w, h);
  const hubs = [
    { n: 'София', x: 0.28, y: 0.54, r: err ? 44 : 18 },
    { n: 'Пловдив', x: 0.47, y: 0.61, r: err ? 3 : 12 },
    { n: 'Варна', x: 0.8, y: 0.39, r: err ? 3 : 12 },
    { n: 'Бургас', x: 0.77, y: 0.59, r: err ? 3 : 10 },
  ];
  for (const hb of hubs) {
    drawGlowOrb(ctx, w * hb.x, h * hb.y, hb.r * 2.2, '#fbbf24', 'rgba(0,0,0,0)');
    drawLabel(ctx, hb.n, w * hb.x, h * hb.y - 24, '#f8fafc', 13);
  }
  if (err) drawCryingOverlay(ctx, w, h, time, 'Всички в 1 град!');
  else drawSparkleOverlay(ctx, w, h, time);
}

// 10.9 Селищна мрежа на България
export function renderS10Settlements({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#07223d']]);
  drawBulgariaOutline(ctx, w, h);
  const pts: [number, number][] = [[0.28, 0.54], [0.47, 0.61], [0.77, 0.59], [0.8, 0.39], [0.59, 0.31]];
  if (!err) {
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]; const b = pts[(i + 1) % pts.length];
      drawCurvedArrow(ctx, w * a[0], h * a[1], w * (a[0] + b[0]) / 2, h * (a[1] + b[1]) / 2 - 22, w * b[0], h * b[1], '#38bdf8', 3, time * 48);
    }
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawCryingOverlay(ctx, w, h, time, 'Прекъснати пътища!');
  }
}

// 10.10 Държавно устройство и стопанство
export function renderS10GovEcon({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h);
  drawLabel(ctx, 'Народно събрание · Министерски съвет · Съд', w * 0.5, h * 0.2, err ? '#fca5a5' : '#86efac', 16);
  if (err) drawCryingOverlay(ctx, w, h, time, 'Объркани институции!');
  else drawSparkleOverlay(ctx, w, h, time);
}

// 10.11 Земеделие в България (Рози на Мусала )
export function renderS10Agri({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, err ? '#1e293b' : '#0284c7'], [1, err ? '#bae6fd' : '#fef3c7']]);
  if (err) {
    drawMountainRange(ctx, w, h * 0.78, h * 0.42, 1.5, '#f1f5f9', '#64748b', 0.65, h);
    drawLabel(ctx, 'РОЗИ', w * 0.5, h * 0.4, '#fb7185', 24);
    drawLabel(ctx, 'Казанлъшките рози замръзнаха на връх Мусала!', w * 0.5, h * 0.18, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Ледени рози!');
  } else {
    drawBulgariaOutline(ctx, w, h);
    drawLabel(ctx, 'Добруджа ', w * 0.72, h * 0.32, '#fde047', 15);
    drawLabel(ctx, 'Казанлък ', w * 0.52, h * 0.52, '#fb7185', 15);
    drawLabel(ctx, 'Тракия ', w * 0.48, h * 0.66, '#c084fc', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.12 Енергетика на България (Пълен мрак )
export function renderS10Energy({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const dark = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, dark ? '#020617' : '#064e3b'], [1, dark ? '#020617' : '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h, dark ? 'rgba(15,23,42,0.7)' : 'rgba(16,185,129,0.2)', dark ? '#334155' : '#34d399');
  if (dark) {
    drawLabel(ctx, 'ЦЯЛА БЪЛГАРИЯ ОСТАНА НА ТЪМНО!', w * 0.5, h * 0.22, '#fca5a5', 18);
    drawCryingOverlay(ctx, w, h, time, 'Няма ток!');
  } else {
    drawWindTurbine(ctx, w * 0.76, h * 0.46, 0.72, time * 2.5, true);
    drawLabel(ctx, 'АЕЦ Козлодуй', w * 0.28, h * 0.32, '#fde047', 14);
    drawLabel(ctx, 'ВЕЦ Арда · ТЕЦ Марица-изток', w * 0.55, h * 0.64, '#7dd3fc', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.13 Транспорт и туризъм (Ски на плажа )
export function renderS10Transport({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#fde68a']]);
  drawLayeredWaves(ctx, w, h, h * 0.72, time, ['#0ea5e9', '#0284c7'], 10, 1.5);
  if (err) {
    drawLabel(ctx, 'СКИ', w * 0.5 + Math.sin(time * 2) * 35, h * 0.64, '#38bdf8', 24);
    drawLabel(ctx, 'Скиорите се пуснаха право в пясъка на Слънчев бряг!', w * 0.5, h * 0.24, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Ски на плажа!');
  } else {
    drawBulgariaOutline(ctx, w, h);
    drawCurvedArrow(ctx, w * 0.28, h * 0.54, w * 0.54, h * 0.58, w * 0.78, h * 0.59, '#fbbf24', 4, time * 55);
    drawLabel(ctx, 'АМ „Тракия“ · АМ „Хемус“ · Банско · Несебър ', w * 0.5, h * 0.16, '#fef08a', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.14 Южна България
export function renderS10South({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#064e3b'], [1, '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h);
  if (err) drawCryingOverlay(ctx, w, h, time, 'Объркан южен регион!');
  else {
    drawLabel(ctx, 'ЮЗ: София', w * 0.28, h * 0.56, '#7dd3fc', 14);
    drawLabel(ctx, 'ЮЦ: Пловдив', w * 0.48, h * 0.64, '#fde047', 14);
    drawLabel(ctx, 'ЮИ: Бургас', w * 0.77, h * 0.61, '#86efac', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 10.15 Северна България (Кораб от Варна във Видин )
export function renderS10North({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#021a30'], [1, '#0c4a6e']]);
  drawBulgariaOutline(ctx, w, h);
  if (err) {
    drawLabel(ctx, 'КОРАБ', w * 0.24, h * 0.34, '#38bdf8', 24);
    drawLabel(ctx, 'Контейнеровозът от Варна заседна под Дунав мост 2 във Видин!', w * 0.5, h * 0.16, '#fca5a5', 15);
    drawCryingOverlay(ctx, w, h, time, 'Заседнал кораб!');
  } else {
    drawLabel(ctx, 'СЗ: Видин / Козлодуй', w * 0.28, h * 0.35, '#fde047', 13);
    drawLabel(ctx, 'СЦ: Русе / В. Търново', w * 0.56, h * 0.34, '#7dd3fc', 13);
    drawLabel(ctx, 'СИ: Варна', w * 0.8, h * 0.38, '#86efac', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// ГОЛЕМИЯТ ФИНАЛ: 4K ЗАРЯ И ПАЗИТЕЛ НА БЪЛГАРИЯ И ЗЕМЯТА
export function renderGrandFinale({ ctx, w, h, time }: SceneRenderCtx): void {
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.5, '#1e1b4b'], [1, '#083344']]);
  drawStarfield(ctx, w, h, time, 180, 0.95, 0.92);
  drawAuroraBand(ctx, w, h * 0.24, 140, time, 'rgba(52,211,153,0.45)', 'rgba(192,132,252,0.38)');
  drawEarthGlobe(ctx, w * 0.5, h * 0.52, Math.min(w, h) * 0.18, time * 1.3, (23.5 * Math.PI) / 180, true);
  drawBulgariaOutline(ctx, w, h, 'rgba(16,185,129,0.22)', 'rgba(52,211,153,0.75)');

  const colors = ['#38bdf8', '#34d399', '#fbbf24', '#f43f5e', '#c084fc'];
  for (let i = 0; i < 8; i++) {
    const cycle = (time * 0.65 + i * 0.24) % 1.35;
    if (cycle < 1) {
      const fx = w * (0.1 + seeded(Math.floor(time * 0.65 + i) * 4.3 + i) * 0.8);
      const fy = h * (0.14 + seeded(Math.floor(time * 0.65 + i) * 8.1 + i) * 0.42);
      drawFireworkBurst(ctx, fx, fy, cycle, 108 + seeded(i) * 48, colors[i % colors.length]);
    }
  }
  drawLabel(ctx, 'ПАЗИТЕЛ НА БЪЛГАРИЯ И ЗЕМЯТА (8–10 КЛАС) ', w * 0.5, h * 0.14, '#fef08a', 20);
}

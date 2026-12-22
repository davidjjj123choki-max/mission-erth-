import {
  drawCryingOverlay,
  drawCurvedArrow,
  drawEarthGlobe,
  drawGlowOrb,
  drawLabel,
  drawLayeredWaves,
  drawSkyGradient,
  drawSparkleOverlay,
  drawStarfield,
  drawWindTurbine,
  lerp,
  mixHex,
  roundRectPath,
  seeded,
  type SceneRenderCtx,
} from './drawHelpers';

// 9.1 Политическа карта (Айфеловата кула в Токио )
export function renderS9Polmap({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#0c2340']]);
  drawStarfield(ctx, w, h, time, 60, 0.4, 1);

  // Horizon ground line
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, h * 0.72, w, 3);

  // Authentic Eiffel tower vector silhouette
  const drawEiffel = (x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#fbbf24';
    ctx.fillStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    // Curved legs
    ctx.beginPath();
    ctx.moveTo(-42, 0);
    ctx.quadraticCurveTo(-18, -58, -10, -118);
    ctx.lineTo(-4, -172);
    ctx.moveTo(42, 0);
    ctx.quadraticCurveTo(18, -58, 10, -118);
    ctx.lineTo(4, -172);
    ctx.stroke();
    // Bottom arch
    ctx.beginPath();
    ctx.arc(0, 0, 22, Math.PI, 0);
    ctx.stroke();
    // Viewing decks
    ctx.fillRect(-30, -56, 60, 7);
    ctx.fillRect(-19, -116, 38, 6);
    ctx.fillRect(-10, -158, 20, 5);
    // Spire
    ctx.beginPath();
    ctx.moveTo(0, -172);
    ctx.lineTo(0, -210);
    ctx.stroke();
    // Subtle cross-bracing
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-25, -56); ctx.lineTo(15, -116);
    ctx.moveTo(25, -56); ctx.lineTo(-15, -116);
    ctx.moveTo(-14, -116); ctx.lineTo(7, -158);
    ctx.moveTo(14, -116); ctx.lineTo(-7, -158);
    ctx.stroke();
    ctx.restore();
  };

  // Paris Arc de Triomphe cue on left
  ctx.fillStyle = '#334155';
  ctx.fillRect(w * 0.34 - 44, h * 0.72 - 46, 88, 46);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(w * 0.34, h * 0.72, 18, Math.PI, 0);
  ctx.fill();

  // Mt Fuji silhouette on right
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(w * 0.62, h * 0.72);
  ctx.quadraticCurveTo(w * 0.7, h * 0.56, w * 0.74, h * 0.42);
  ctx.quadraticCurveTo(w * 0.78, h * 0.56, w * 0.86, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(w * 0.70, h * 0.52);
  ctx.lineTo(w * 0.74, h * 0.42);
  ctx.lineTo(w * 0.78, h * 0.52);
  ctx.lineTo(w * 0.76, h * 0.49);
  ctx.lineTo(w * 0.74, h * 0.53);
  ctx.lineTo(w * 0.72, h * 0.49);
  ctx.closePath();
  ctx.fill();

  drawLabel(ctx, 'ФРАНЦИЯ · Париж', w * 0.25, h * 0.77, '#7dd3fc', 15);
  drawLabel(ctx, 'ЯПОНИЯ · Токио', w * 0.74, h * 0.77, '#fda4af', 15);

  if (err) {
    drawEiffel(w * 0.74, h * 0.72);
    drawLabel(ctx, 'Айфеловата кула се телепортира в Токио!', w * 0.5, h * 0.2, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Грешна столица!');
  } else {
    drawEiffel(w * 0.20, h * 0.72);
    drawLabel(ctx, 'Всички столици и държави са на място! ', w * 0.5, h * 0.2, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.2 Форми на управление (Крал в република )
export function renderS9Gov({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#1e3a8a']]);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(w * 0.34, h * 0.48, w * 0.32, 120);
  ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.48); ctx.lineTo(w * 0.5, h * 0.34); ctx.lineTo(w * 0.68, h * 0.48); ctx.closePath(); ctx.fill();

  if (err) {
    // Giant bouncing crown on parliament
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.34); ctx.lineTo(w * 0.46, h * 0.24); ctx.lineTo(w * 0.5, h * 0.3);
    ctx.lineTo(w * 0.54, h * 0.24); ctx.lineTo(w * 0.56, h * 0.34); ctx.closePath(); ctx.fill();
    drawLabel(ctx, '„Искаме президент, не корона!“', w * 0.5, h * 0.74, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Забавен протест!');
  } else {
    drawLabel(ctx, 'Република (България) · Монархия (Япония, Испания) ', w * 0.5, h * 0.2, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.3 Международни организации (ООН, ЕС, НАТО)
export function renderS9Orgs({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#1e1b4b']]);
  drawEarthGlobe(ctx, w * 0.5, h * 0.49, 108, time, (23.5 * Math.PI) / 180, true);
  const orgs = [
    { name: 'ООН', col: '#38bdf8', off: 0 },
    { name: 'ЕС', col: '#fbbf24', off: 2.1 },
    { name: 'НАТО', col: '#34d399', off: 4.2 },
  ];
  for (const o of orgs) {
    const a = time * (err ? 1.8 : 0.45) + o.off;
    const x = w * 0.5 + Math.cos(a) * (err ? 140 : 250);
    const y = h * 0.49 + Math.sin(a) * 95;
    drawGlowOrb(ctx, x, y, 22, o.col, 'rgba(0,0,0,0)');
    drawLabel(ctx, err ? '??' : o.name, x, y - 22, o.col, 15);
  }
  if (err) drawCryingOverlay(ctx, w, h, time, 'Объркани съюзи!');
  else drawSparkleOverlay(ctx, w, h, time);
}

// 9.4 Брой и движение на населението (Пренаселен остров потъва )
export function renderS9PopMove({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const sink = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#0c4a6e']]);
  const sinkOffset = sink ? Math.sin(time * 2) * 8 + 45 : 0;
  ctx.fillStyle = '#15803d';
  ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.64 + sinkOffset, 150, 38, 0, 0, Math.PI * 2); ctx.fill();
  const dots = sink ? 65 : 14;
  for (let i = 0; i < dots; i++) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(w * 0.5 + (seeded(i * 3) - 0.5) * 230, h * 0.61 + sinkOffset - (seeded(i * 5) * (sink ? 40 : 12)), 5, 0, Math.PI * 2); ctx.fill();
  }
  drawLayeredWaves(ctx, w, h, h * 0.66, time, ['#0ea5e9', '#0284c7'], 10, 1.8);
  if (sink) {
    drawLabel(ctx, 'ПРЕНАСЕЛЕН ОСТРОВ — ПОТЪВА!', w * 0.5, h * 0.24, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Островът потъва!');
  } else {
    drawLabel(ctx, '8+ млрд. жители · Балансирано разпределение ', w * 0.5, h * 0.24, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.5 Възрастова структура (Обърната пирамида )
export function renderS9PopStruct({ ctx, w, h, time, state }: SceneRenderCtx): void {
  drawSkyGradient(ctx, w, h, [[0, '#061326'], [1, '#0c2340']]);
  const inverted = state.stageIndex === 0;
  const cx = w * 0.5;
  const baseY = h * 0.72;
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const widthVal = (inverted ? lerp(38, 220, f) : lerp(220, 62, f)) * (1 + Math.sin(time * 2 + i) * 0.03);
    const y = baseY - (i + 1) * 32;
    ctx.fillStyle = '#38bdf8';
    roundRectPath(ctx, cx - widthVal - 22, y, widthVal, 24, 5); ctx.fill();
    ctx.fillStyle = '#fb7185';
    roundRectPath(ctx, cx + 22, y, widthVal, 24, 5); ctx.fill();
  }
  if (inverted) {
    drawLabel(ctx, 'Празни училища! (Няма млади хора)', cx, h * 0.16, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Обърната пирамида!');
  } else {
    drawLabel(ctx, 'Балансирана възрастова пирамида ', cx, h * 0.16, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.6 Селища и урбанизация (Задръстване и смог )
export function renderS9Cities({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const jam = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, jam ? '#334155' : '#020617'], [1, jam ? '#78716c' : '#1e1b4b']]);
  for (let i = 0; i < 16; i++) {
    const bh = 120 + seeded(i * 4.1) * 240;
    ctx.fillStyle = jam ? '#1e293b' : '#0f172a';
    ctx.fillRect(i * (w / 16) + 4, h * 0.74 - bh, w / 16 - 8, bh);
  }
  if (jam) {
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(i * 98 + 20, h * 0.77, 54, 18);
    }
    drawLabel(ctx, 'Нула паркове и пътища — ЗАДРЪСТВАНЕ И СМОГ!', w * 0.5, h * 0.2, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Ужасен трафик!');
  } else {
    drawLabel(ctx, 'Умен зелен мегаград (57% градско население) ', w * 0.5, h * 0.2, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.7 Световно стопанство (Завод без ток )
export function renderS9Economy({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const blackout = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, blackout ? '#020617' : '#075985'], [1, blackout ? '#0f172a' : '#0f766e']]);
  ctx.fillStyle = '#334155';
  ctx.fillRect(w * 0.35, h * 0.52, w * 0.3, 140);
  if (blackout) {
    drawLabel(ctx, 'ТОКЪТ СПРЯ — ЦЯЛАТА МРЕЖА УГАСНА!', w * 0.5, h * 0.24, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Пълен мрак!');
  } else {
    drawCurvedArrow(ctx, w * 0.16, h * 0.55, w * 0.3, h * 0.38, w * 0.48, h * 0.5, '#fbbf24', 4, time * 55);
    drawCurvedArrow(ctx, w * 0.52, h * 0.5, w * 0.7, h * 0.38, w * 0.84, h * 0.55, '#34d399', 4, time * 55);
    drawLabel(ctx, 'Ресурси → Заводи → Услуги ', w * 0.5, h * 0.22, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.8 Първичен сектор (Банани в Сибир )
export function renderS9Primary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const siberia = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, siberia ? '#0f172a' : '#0284c7'], [1, siberia ? '#e0f2fe' : '#bbf7d0']]);
  ctx.fillStyle = siberia ? '#f1f5f9' : '#15803d';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  if (siberia) {
    // Frozen banana
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.55, 58, 0.2, 2.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.7)';
    ctx.lineWidth = 30;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.55, 58, 0.2, 2.3); ctx.stroke();
    drawLabel(ctx, 'Бананите замръзнаха в Сибир (-40°C)!', w * 0.5, h * 0.24, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Ледени банани!');
  } else {
    drawLabel(ctx, 'Пшеница в умерения пояс · Банани в тропиците ', w * 0.5, h * 0.24, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.9 Вторичен сектор (Въглищни сажди )
export function renderS9Secondary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const soot = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, mixHex('#0284c7', '#1e293b', soot ? 0.9 : 0)], [1, mixHex('#bbf7d0', '#44403c', soot ? 0.95 : 0)]]);
  ctx.fillStyle = soot ? '#292524' : '#15803d';
  ctx.fillRect(0, h * 0.74, w, h * 0.26);
  if (soot) {
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = 'rgba(15,23,42,0.75)';
      ctx.beginPath(); ctx.arc(w * seeded(i * 5), h * (0.2 + seeded(i * 3) * 0.48), 55, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'Всичко потъна в сажди!', w * 0.5, h * 0.2, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Мръсен въздух!');
  } else {
    drawWindTurbine(ctx, w * 0.3, h * 0.74, 1.0, time * 2.5, true);
    drawWindTurbine(ctx, w * 0.5, h * 0.74, 1.15, time * 2.8 + 1, true);
    drawWindTurbine(ctx, w * 0.7, h * 0.74, 0.95, time * 2.2 + 2, true);
    drawLabel(ctx, 'Чиста индустрия и ВЕИ ', w * 0.5, h * 0.18, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.10 Третичен сектор (Круизен кораб в Сахара )
export function renderS9Tertiary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const sand = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, sand ? '#c2410c' : '#021a30'], [1, sand ? '#fbbf24' : '#0369a1']]);
  if (sand) {
    ctx.fillStyle = '#d97706';
    ctx.beginPath(); ctx.moveTo(0, h * 0.65); ctx.quadraticCurveTo(w * 0.5, h * 0.52, w, h * 0.68); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
  } else {
    drawLayeredWaves(ctx, w, h, h * 0.64, time, ['#0ea5e9', '#0284c7'], 10, 1.6);
  }
  const sx = w * 0.5 + (sand ? 0 : Math.sin(time) * 80);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.moveTo(sx - 68, h * 0.62); ctx.lineTo(sx + 68, h * 0.62); ctx.lineTo(sx + 50, h * 0.67); ctx.lineTo(sx - 50, h * 0.67); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 35, h * 0.56, 70, 30);

  if (sand) {
    drawLabel(ctx, 'Круизният кораб заседна насред Сахара!', w * 0.5, h * 0.24, '#fef08a', 17);
    drawCryingOverlay(ctx, w, h, time, 'Няма вода тук!');
  } else {
    drawLabel(ctx, '80% от стоките пътуват по море ', w * 0.5, h * 0.24, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.11 Европа и Азия
export function renderS9EurAsia({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#1e3a8a']]);
  drawLabel(ctx, 'ЕВРОПА · Берлин / Париж', w * 0.28, h * 0.48, '#7dd3fc', 16);
  drawLabel(ctx, 'АЗИЯ · Токио / Шанхай', w * 0.72, h * 0.48, '#c084fc', 16);
  drawCurvedArrow(ctx, w * 0.28, h * 0.42, w * 0.5, h * 0.26, w * 0.72, h * 0.42, err ? '#ef4444' : '#34d399', 4, time * 55);
  if (err) drawCryingOverlay(ctx, w, h, time, 'Объркани континенти!');
  else drawSparkleOverlay(ctx, w, h, time);
}

// 9.12 Северна и Южна Америка
export function renderS9Americas({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#064e3b'], [1, '#0c4a6e']]);
  drawLabel(ctx, 'Сев. Америка · Силициева долина', w * 0.34, h * 0.36, '#7dd3fc', 16);
  drawLabel(ctx, 'Юж. Америка · Амазония и Анди', w * 0.64, h * 0.62, '#86efac', 16);
  if (err) drawCryingOverlay(ctx, w, h, time, 'Андите не са в Канада!');
  else drawSparkleOverlay(ctx, w, h, time);
}

// 9.13 Африка, Австралия (Пингвини в Сахара с вентилатори )
export function renderS9AfrAus({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const err = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, '#9a3412'], [0.6, '#fbbf24'], [1, '#0284c7']]);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, h * 0.68, w * 0.55, h * 0.32);
  drawLayeredWaves(ctx, w, h, h * 0.72, time, ['#06b6d4', '#0284c7'], 10, 1.5);
  if (err) {
    // Penguins with spinning fans in the Sahara!
    for (let i = 0; i < 3; i++) {
      const px = w * (0.18 + i * 0.12);
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(px, h * 0.62, 16, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(px, h * 0.64, 9, 17, 0, 0, Math.PI * 2); ctx.fill();
      drawWindTurbine(ctx, px + 26, h * 0.68, 0.35, time * 8 + i, true);
    }
    drawLabel(ctx, 'ПИНГВИНИ В САХАРА с вентилатори!', w * 0.5, h * 0.24, '#fef08a', 17);
    drawCryingOverlay(ctx, w, h, time, 'Много е топло!');
  } else {
    drawLabel(ctx, 'Сахара и Нил (Африка) · Рифове (Австралия) ', w * 0.5, h * 0.24, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.14 Глобални проблеми
export function renderS9Global({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const bad = state.stageIndex === 0;
  drawSkyGradient(ctx, w, h, [[0, bad ? '#450a0a' : '#022c22'], [1, bad ? '#78350f' : '#0c4a6e']]);
  drawEarthGlobe(ctx, w * 0.5, h * 0.48, 118, time, (23.5 * Math.PI) / 180, !bad);
  if (bad) {
    drawLabel(ctx, 'Климатична криза, отпадъци и изчерпване!', w * 0.5, h * 0.16, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Спасете Земята!');
  } else {
    drawLabel(ctx, 'Устойчиво развитие и чиста енергия ', w * 0.5, h * 0.16, '#86efac', 17);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

import {
  drawAuroraBand,
  drawCryingOverlay,
  drawCurvedArrow,
  drawEarthGlobe,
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
  drawWindTurbine,
  lerp,
  mixHex,
  roundRectPath,
  seeded,
  type SceneRenderCtx,
} from './drawHelpers';

function drawEiffelTower(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1, color = '#fbbf24'): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.quadraticCurveTo(-18, -58, -10, -118);
  ctx.lineTo(-4, -172);
  ctx.moveTo(42, 0);
  ctx.quadraticCurveTo(18, -58, 10, -118);
  ctx.lineTo(4, -172);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 22, Math.PI, 0);
  ctx.stroke();
  ctx.fillRect(-30, -56, 60, 7);
  ctx.fillRect(-19, -116, 38, 6);
  ctx.fillRect(-10, -158, 20, 5);
  ctx.beginPath();
  ctx.moveTo(0, -172);
  ctx.lineTo(0, -210);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-25, -56); ctx.lineTo(15, -116);
  ctx.moveTo(25, -56); ctx.lineTo(-15, -116);
  ctx.moveTo(-14, -116); ctx.lineTo(7, -158);
  ctx.moveTo(14, -116); ctx.lineTo(-7, -158);
  ctx.stroke();
  ctx.restore();
}

function drawMtFuji(ctx: CanvasRenderingContext2D, cx: number, baseY: number): void {
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.moveTo(cx - 120, baseY);
  ctx.quadraticCurveTo(cx - 42, baseY - 120, cx, baseY - 210);
  ctx.quadraticCurveTo(cx + 42, baseY - 120, cx + 120, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(cx - 38, baseY - 142);
  ctx.lineTo(cx, baseY - 210);
  ctx.lineTo(cx + 38, baseY - 142);
  ctx.lineTo(cx + 18, baseY - 156);
  ctx.lineTo(cx, baseY - 134);
  ctx.lineTo(cx - 18, baseY - 156);
  ctx.closePath();
  ctx.fill();
}

// 9.1 Политическа карта (s9_map_wrong_place | s9_map_split | s9_map_borderless | s9_map_ok)
export function renderS9Polmap({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_map_wrong_place' : 's9_map_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.6, '#0b1d36'], [1, '#0f2947']]);
  drawStarfield(ctx, w, h, time, 90, 0.55, 1);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, h * 0.72, w, 3);

  // Paris Arc de Triomphe silhouette
  ctx.fillStyle = '#334155';
  ctx.fillRect(w * 0.30 - 40, h * 0.72 - 46, 80, 46);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(w * 0.30, h * 0.72, 16, Math.PI, 0);
  ctx.fill();

  // Mt Fuji silhouette
  drawMtFuji(ctx, w * 0.74, h * 0.72);

  if (eff === 's9_map_wrong_place') {
    drawEiffelTower(ctx, w * 0.74, h * 0.72, 0.96, '#fbbf24');
    drawCurvedArrow(ctx, w * 0.22, h * 0.44, w * 0.48, h * 0.24, w * 0.71, h * 0.42, '#fb7185', 4, time * 55);
    drawLabel(ctx, 'ФРАНЦИЯ · Париж', w * 0.25, h * 0.78, '#7dd3fc', 15);
    drawLabel(ctx, 'ЯПОНИЯ · Токио', w * 0.74, h * 0.78, '#fda4af', 15);
    drawLabel(ctx, 'ГРЕШНО РАЗПОЛОЖЕНИЕ: Айфеловата кула се озова в Токио', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Объркани столици');
  } else if (eff === 's9_map_split') {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    for (let i = 0; i < 4; i++) {
      const x = w * (0.2 + i * 0.2);
      ctx.beginPath();
      ctx.moveTo(x, h * 0.22);
      ctx.lineTo(x + Math.sin(time * 2 + i) * 18, h * 0.72);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    drawEiffelTower(ctx, w * 0.45, h * 0.72, 0.72, '#fca5a5');
    drawLabel(ctx, 'НАКЪСАНИ ГРАНИЦИ: политическата карта загуби точност', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Спорни граници');
  } else if (eff === 's9_map_borderless') {
    ctx.globalAlpha = 0.28;
    drawEiffelTower(ctx, w * 0.22, h * 0.72, 0.85, '#94a3b8');
    ctx.globalAlpha = 1;
    drawLabel(ctx, '???', w * 0.25, h * 0.78, '#94a3b8', 16);
    drawLabel(ctx, '???', w * 0.74, h * 0.78, '#94a3b8', 16);
    drawLabel(ctx, 'ЛИПСВАЩИ ДЪРЖАВИ И СТОЛИЦИ: нечетлива карта', w * 0.5, h * 0.14, '#cbd5e1', 16);
    drawCryingOverlay(ctx, w, h, time, 'Без граници и легенда');
  } else {
    drawEiffelTower(ctx, w * 0.19, h * 0.72, 0.96, '#fbbf24');
    drawCurvedArrow(ctx, w * 0.24, h * 0.48, w * 0.48, h * 0.28, w * 0.69, h * 0.48, '#34d399', 3.5, time * 42);
    drawGlowOrb(ctx, w * 0.19, h * 0.72, 26, 'rgba(56,189,248,0.45)', 'rgba(56,189,248,0)');
    drawGlowOrb(ctx, w * 0.74, h * 0.72, 26, 'rgba(251,113,133,0.45)', 'rgba(251,113,133,0)');
    drawLabel(ctx, 'ФРАНЦИЯ · Париж', w * 0.24, h * 0.78, '#7dd3fc', 15);
    drawLabel(ctx, 'СОФИЯ · България (ЕС)', w * 0.48, h * 0.78, '#86efac', 14);
    drawLabel(ctx, 'ЯПОНИЯ · Токио', w * 0.74, h * 0.78, '#fda4af', 15);
    drawLabel(ctx, 'ПОЛИТИЧЕСКА КАРТА: ~195 независими държави и точни столици', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.2 Форми на държавно управление (s9_gov_crown_republic | s9_gov_unitary_chaos | s9_gov_abs_lock | s9_gov_ok)
export function renderS9Gov({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_gov_crown_republic' : 's9_gov_ok');
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [0.65, '#1e3a8a'], [1, '#0c4a6e']]);

  const cx = w * 0.5;
  const py = h * 0.48;
  // Classical parliament facade
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - 190, py, 380, 128);
  ctx.beginPath();
  ctx.moveTo(cx - 210, py);
  ctx.lineTo(cx, py - 88);
  ctx.lineTo(cx + 210, py);
  ctx.closePath();
  ctx.fill();
  // Columns
  ctx.fillStyle = '#94a3b8';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(cx - 165 + i * 62, py + 12, 18, 108);
  }
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - 220, py + 128, 440, 22);

  if (eff === 's9_gov_crown_republic') {
    const bounce = Math.abs(Math.sin(time * 4)) * 18;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(cx - 48, py - 92 - bounce);
    ctx.lineTo(cx - 34, py - 152 - bounce);
    ctx.lineTo(cx, py - 118 - bounce);
    ctx.lineTo(cx + 34, py - 152 - bounce);
    ctx.lineTo(cx + 48, py - 92 - bounce);
    ctx.closePath();
    ctx.fill();
    drawLabel(ctx, '„Искаме изборен парламент, не корона!“', cx, h * 0.8, '#fca5a5', 16);
    drawLabel(ctx, 'ОБЪРКАНА ФОРМА: монарх в парламентарна република', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Граждански протест');
  } else if (eff === 's9_gov_unitary_chaos') {
    const split = 26 + Math.sin(time * 2.5) * 10;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 60, py - 60);
    ctx.lineTo(cx - 50 + split * 0.1, py + 140);
    ctx.moveTo(cx + 60, py - 60);
    ctx.lineTo(cx + 50 - split * 0.1, py + 140);
    ctx.stroke();
    drawLabel(ctx, 'ПРОТИВОРЕЧИВИ ЗАКОНИ: федерация без единна конституция', cx, h * 0.14, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Разделено устройство');
  } else if (eff === 's9_gov_abs_lock') {
    // Dark bars blocking the parliament doors
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * 32, py + 8);
      ctx.lineTo(cx + i * 32, py + 128);
      ctx.stroke();
    }
    drawLabel(ctx, 'АБСОЛЮТНА ВЛАСТ: без свободен парламент и избори', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Ограничено представителство');
  } else {
    drawGlowOrb(ctx, cx, py - 102, 42, 'rgba(52,211,153,0.5)', 'rgba(52,211,153,0)');
    roundRectPath(ctx, w * 0.08, h * 0.78, w * 0.26, 46, 10);
    ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fill();
    roundRectPath(ctx, w * 0.37, h * 0.78, w * 0.26, 46, 10); ctx.fill();
    roundRectPath(ctx, w * 0.66, h * 0.78, w * 0.26, 46, 10); ctx.fill();
    drawLabel(ctx, 'Република (България)', w * 0.21, h * 0.815, '#86efac', 14);
    drawLabel(ctx, 'Конст. монархия (Япония)', w * 0.5, h * 0.815, '#fde047', 14);
    drawLabel(ctx, 'Федерация (Германия)', w * 0.79, h * 0.815, '#7dd3fc', 14);
    drawLabel(ctx, 'ФОРМИ НА УПРАВЛЕНИЕ И ДЪРЖАВНО УСТРОЙСТВО', cx, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.3 Международни организации (s9_org_chaos | s9_org_isolated | s9_org_mismatch | s9_org_ok)
export function renderS9Orgs({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_org_chaos' : 's9_org_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.6, '#0f172a'], [1, '#1e1b4b']]);
  drawStarfield(ctx, w, h, time, 110, 0.7, 1);

  const cx = w * 0.5;
  const cy = h * 0.5;
  drawEarthGlobe(ctx, cx, cy, 108, time * 0.45, (23.5 * Math.PI) / 180, eff !== 's9_org_isolated');

  const orgs = [
    { name: 'ООН · 193 държави', short: 'ООН', col: '#38bdf8', off: 0 },
    { name: 'ЕС · 27 държави', short: 'ЕС', col: '#fbbf24', off: (Math.PI * 2) / 3 },
    { name: 'НАТО · Сигурност', short: 'НАТО', col: '#34d399', off: (Math.PI * 4) / 3 },
  ];

  if (eff === 's9_org_chaos' || eff === 's9_org_mismatch') {
    for (const o of orgs) {
      const a = time * 1.9 + o.off;
      const x = cx + Math.cos(a) * 165;
      const y = cy + Math.sin(a * 1.4) * 105;
      drawGlowOrb(ctx, x, y, 24, '#ef4444', 'rgba(0,0,0,0)');
      drawLabel(ctx, eff === 's9_org_mismatch' ? `${o.short} ??` : '??', x, y - 24, '#fca5a5', 14);
    }
    drawLabel(ctx, eff === 's9_org_mismatch' ? 'РАЗМЕНЕНИ ФУНКЦИИ НА СЪЮЗИТЕ' : 'ДИПЛОМАТИЧЕСКИ ХАОС: нарушено сътрудничество', cx, h * 0.13, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Объркани международни съюзи');
  } else if (eff === 's9_org_isolated') {
    ctx.strokeStyle = 'rgba(248,113,113,0.7)';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 145, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'МЕЖДУНАРОДНА ИЗОЛАЦИЯ: прекъснати мостове и търговия', cx, h * 0.13, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Без съюзи и диалог');
  } else {
    // Harmonious glowing orbital network connecting UN, EU, NATO
    ctx.strokeStyle = 'rgba(56,189,248,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, 260, 106, 0, 0, Math.PI * 2); ctx.stroke();
    for (const o of orgs) {
      const a = time * 0.42 + o.off;
      const x = cx + Math.cos(a) * 260;
      const y = cy + Math.sin(a) * 106;
      ctx.strokeStyle = `${o.col}66`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.stroke();
      drawGlowOrb(ctx, x, y, 26, o.col, 'rgba(0,0,0,0)');
      drawLabel(ctx, o.name, x, y - 30, o.col, 13);
    }
    drawLabel(ctx, 'ГЛОБАЛНО СЪТРУДНИЧЕСТВО: мир, единен пазар и сигурност', cx, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.4 Миграции, гъстота и движение на населението (s9_pop_island_sink | s9_pop_desert_empty | s9_pop_brain_drain | s9_pop_balanced)
export function renderS9PopMove({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_pop_island_sink' : 's9_pop_balanced');
  drawSkyGradient(ctx, w, h, [[0, eff === 's9_pop_desert_empty' ? '#78350f' : '#075985'], [1, eff === 's9_pop_desert_empty' ? '#f59e0b' : '#0c4a6e']]);

  if (eff === 's9_pop_island_sink') {
    const sinkOffset = Math.sin(time * 2) * 8 + 46;
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.64 + sinkOffset, 152, 38, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 72; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#ef4444' : '#fbbf24';
      ctx.beginPath();
      ctx.arc(w * 0.5 + (seeded(i * 3) - 0.5) * 240, h * 0.61 + sinkOffset - seeded(i * 5) * 44, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLayeredWaves(ctx, w, h, h * 0.66, time, ['#0ea5e9', '#0284c7'], 10, 1.8);
    drawLabel(ctx, 'СВРЪХКОНЦЕНТРАЦИЯ: ресурсите и инфраструктурата не издържат', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Пренаселен район');
  } else if (eff === 's9_pop_desert_empty') {
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.moveTo(0, h * 0.68); ctx.quadraticCurveTo(w * 0.5, h * 0.54, w, h * 0.7); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    drawSunWithRays(ctx, w * 0.78, h * 0.24, 54, time, '#fde047', 0.7);
    drawLabel(ctx, 'ЕКСТРЕМНИ УСЛОВИЯ (Сахара / Антарктида): под 1 д./кв.км', w * 0.5, h * 0.16, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Рядко населен пояс');
  } else if (eff === 's9_pop_brain_drain') {
    // Stylized regions with strong outbound red migration arrows ("brain drain")
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, w * 0.12, h * 0.42, w * 0.26, h * 0.34, 16); ctx.fill();
    roundRectPath(ctx, w * 0.62, h * 0.42, w * 0.26, h * 0.34, 16); ctx.fill();
    for (let i = 0; i < 4; i++) {
      drawCurvedArrow(ctx, w * 0.36, h * (0.48 + i * 0.06), w * 0.5, h * (0.34 + i * 0.05), w * 0.64, h * (0.48 + i * 0.06), '#fb7185', 4, time * 72 + i * 16);
    }
    drawLabel(ctx, 'Изселване (емиграция)', w * 0.25, h * 0.58, '#fca5a5', 14);
    drawLabel(ctx, 'Заселване (имиграция)', w * 0.75, h * 0.58, '#7dd3fc', 14);
    drawLabel(ctx, '„ИЗТИЧАНЕ НА МОЗЪЦИ“: рязък отлив на млади специалисти', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Демографска загуба');
  } else {
    // Balanced global population distribution & glowing migration arcs
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(w * 0.22, h * 0.56, 128, 62, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.52, h * 0.46, 146, 70, 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.80, h * 0.58, 118, 60, -0.05, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 24; i++) {
      const gx = i < 8 ? w * 0.22 : i < 16 ? w * 0.52 : w * 0.80;
      const gy = i < 8 ? h * 0.56 : i < 16 ? h * 0.46 : h * 0.58;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(gx + (seeded(i * 4.1) - 0.5) * 140, gy + (seeded(i * 7.2) - 0.5) * 60, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    drawCurvedArrow(ctx, w * 0.28, h * 0.5, w * 0.4, h * 0.34, w * 0.46, h * 0.44, '#34d399', 3.2, time * 42);
    drawCurvedArrow(ctx, w * 0.58, h * 0.44, w * 0.68, h * 0.32, w * 0.76, h * 0.52, '#38bdf8', 3.2, time * 42);
    drawLayeredWaves(ctx, w, h, h * 0.72, time, ['#0ea5e9', '#0284c7'], 8, 1.4);
    drawLabel(ctx, '8+ МЛРД. ЖИТЕЛИ: гъсти равнини, брегове и балансирани миграции', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.5 Демография и възрастова пирамида (s9_pyr_expanding | s9_pyr_aging | s9_pyr_war_gap | s9_pyr_balanced)
export function renderS9PopStruct({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_pyr_aging' : 's9_pyr_balanced');
  drawSkyGradient(ctx, w, h, [[0, '#041226'], [0.6, '#0c2340'], [1, '#0f172a']]);

  const cx = w * 0.5;
  const baseY = h * 0.76;
  const rows = 9;
  const rowH = 26;
  const gapY = 33;

  // Age bracket guide labels
  drawLabel(ctx, 'МЪЖЕ', cx - 150, h * 0.26, '#7dd3fc', 13);
  drawLabel(ctx, 'ЖЕНИ', cx + 150, h * 0.26, '#fda4af', 13);
  drawLabel(ctx, '65+ г.', cx, baseY - (rows - 0.5) * gapY, '#e2e8f0', 11);
  drawLabel(ctx, '15–64 г.', cx, baseY - 4.5 * gapY, '#e2e8f0', 11);
  drawLabel(ctx, '0–14 г.', cx, baseY - 0.5 * gapY, '#e2e8f0', 11);

  for (let i = 0; i < rows; i++) {
    const f = i / (rows - 1); // 0 = youngest base, 1 = oldest apex
    let widthVal = 120;
    if (eff === 's9_pyr_expanding') {
      // Dramatically wide base, sharp narrow apex (high birth rate + low death rate)
      widthVal = lerp(260, 32, Math.pow(f, 0.75));
    } else if (eff === 's9_pyr_aging') {
      // Narrow base, wide bulging top (aging population, empty schools)
      widthVal = lerp(52, 224, Math.pow(f, 0.85));
    } else if (eff === 's9_pyr_war_gap') {
      // Deep notch in working-age cohorts
      const baseW = lerp(190, 56, f);
      const notch = f > 0.28 && f < 0.62 ? 0.42 : 1.0;
      widthVal = baseW * notch;
    } else {
      // Balanced demographic transition / beehive stationary pyramid
      widthVal = 175 * (1 - 0.55 * Math.pow(f, 2.2)) + (i === 0 ? -12 : 0);
    }

    const animW = widthVal * (1 + Math.sin(time * 2.2 + i * 0.5) * 0.025);
    const y = baseY - (i + 1) * gapY;

    const maleCol = eff === 's9_pyr_aging' && i <= 1 ? '#64748b' : '#38bdf8';
    const femCol = eff === 's9_pyr_aging' && i <= 1 ? '#94a3b8' : '#fb7185';
    ctx.fillStyle = maleCol;
    roundRectPath(ctx, cx - animW - 32, y, animW, rowH, 5);
    ctx.fill();
    ctx.fillStyle = femCol;
    roundRectPath(ctx, cx + 32, y, animW, rowH, 5);
    ctx.fill();
  }

  // Axis baseline
  ctx.strokeStyle = 'rgba(226,232,240,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 310, baseY + 4); ctx.lineTo(cx + 310, baseY + 4); ctx.stroke();

  if (eff === 's9_pyr_expanding') {
    drawLabel(ctx, 'РАСТЯЩА ПИРАМИДА: висока раждаемост и много младо население', cx, h * 0.13, '#86efac', 16);
    drawLabel(ctx, 'Широката основа е типична за Субсахарска Африка', cx, h * 0.85, '#bae6fd', 14);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_pyr_aging') {
    drawLabel(ctx, 'ЗАСТАРЯВАЩА ПИРАМИДА: тясна основа, широк връх', cx, h * 0.13, '#fca5a5', 16);
    drawLabel(ctx, 'Празни училища и натиск върху пенсионната система (Европа, Япония)', cx, h * 0.85, '#fecaca', 13);
    drawCryingOverlay(ctx, w, h, time, 'Демографско застаряване');
  } else if (eff === 's9_pyr_war_gap') {
    drawLabel(ctx, 'ДЕМОГРАФСКА ДУПКА: рязък недостиг на работоспособно население', cx, h * 0.13, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Свит трудов пазар');
  } else {
    drawLabel(ctx, 'СТАЦИОНАРЕН ПРЕХОД: балансирана възрастова структура', cx, h * 0.13, '#86efac', 16);
    drawLabel(ctx, 'Устойчиво съотношение между деца, работещи и възрастни', cx, h * 0.85, '#bae6fd', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.6 Урбанизация и мегаполиси (s9_city_congestion | s9_city_sprawl | s9_city_empty | s9_city_smart)
export function renderS9Cities({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_city_congestion' : 's9_city_smart');
  const bad = eff === 's9_city_congestion' || eff === 's9_city_sprawl';

  drawSkyGradient(ctx, w, h, [
    [0, eff === 's9_city_congestion' ? '#334155' : eff === 's9_city_sprawl' ? '#44403c' : '#020617'],
    [1, eff === 's9_city_congestion' ? '#78716c' : eff === 's9_city_sprawl' ? '#78350f' : '#0f2947'],
  ]);

  if (eff === 's9_city_empty') {
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 6; i++) {
      const bx = w * (0.14 + i * 0.13);
      ctx.fillRect(bx, h * 0.62 - (i % 2) * 18, 48, 92);
    }
    drawPineTree(ctx, w * 0.08, h * 0.72, 0.9, 0, 0.5);
    drawPineTree(ctx, w * 0.9, h * 0.72, 1.0, 0, 0.5);
    drawLabel(ctx, 'ОБЕЗЛЮДЕНИ СЕЛИЩА: празни сгради без млади хора и услуги', w * 0.5, h * 0.15, '#cbd5e1', 16);
    drawCryingOverlay(ctx, w, h, time, 'Упадък на селските райони');
    return;
  }

  // City skyline (2.5D towers)
  const count = eff === 's9_city_sprawl' ? 22 : 16;
  for (let i = 0; i < count; i++) {
    const bw = w / count - 6;
    const bh = eff === 's9_city_sprawl'
      ? 48 + seeded(i * 5.2) * 84
      : 110 + seeded(i * 4.1) * 230;
    const bx = i * (w / count) + 3;
    const by = h * 0.72 - bh;
    ctx.fillStyle = bad ? '#1e293b' : '#0f172a';
    ctx.fillRect(bx, by, bw, bh);

    // Glowing windows on smart city, dark muted towers on smog city
    if (!bad) {
      for (let wy = by + 16; wy < h * 0.7 - 10; wy += 22) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 16) {
          if (seeded(wx * 0.3 + wy * 0.1) > 0.25) {
            ctx.fillStyle = Math.sin(time * 2 + wx + wy) > 0.1 ? '#38bdf8' : '#34d399';
            ctx.fillRect(wx, wy, 7, 10);
          }
        }
      }
    }
  }

  // Road / transport artery layer
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, h * 0.72, w, h * 0.28);

  if (eff === 's9_city_congestion') {
    // Heavy smog clouds drifting over towers
    for (let i = 0; i < 10; i++) {
      const cx = (w * seeded(i * 4.7) + time * 18) % (w + 180) - 90;
      ctx.fillStyle = 'rgba(120,113,108,0.52)';
      ctx.beginPath(); ctx.arc(cx, h * (0.28 + seeded(i * 3.1) * 0.26), 62 + (i % 3) * 18, 0, Math.PI * 2); ctx.fill();
    }
    // Red glowing congestion zones and jammed cars
    const pulse = 0.55 + 0.45 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(239,68,68,${(pulse * 0.45).toFixed(2)})`;
    ctx.fillRect(0, h * 0.74, w, 46);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f97316';
      roundRectPath(ctx, i * 82 + 12, h * 0.77, 56, 20, 5); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(i * 82 + 60, h * 0.775, 6, 5);
    }
    drawLabel(ctx, 'ПРЕНАСЕЛВАНЕ БЕЗ ИНФРАСТРУКТУРА: червени задръствания и смог', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Транспортен колапс');
  } else if (eff === 's9_city_sprawl') {
    drawLabel(ctx, 'БЕЗКОНТРОЛНО РАЗРАСТВАНЕ: погълнати гори и дълги пътувания', w * 0.5, h * 0.14, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Прекомерен отпечатък');
  } else {
    // Smart green city: illuminated green transport arteries + moving electric transit lights + parks
    for (let lane = 0; lane < 3; lane++) {
      const ly = h * (0.76 + lane * 0.065);
      ctx.strokeStyle = lane === 1 ? '#38bdf8' : '#34d399';
      ctx.lineWidth = lane === 1 ? 6 : 4;
      ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(w, ly); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const tx = ((i * (w / 5) + time * (lane === 1 ? 190 : 120)) % (w + 80)) - 40;
        drawGlowOrb(ctx, tx, ly, 12, lane === 1 ? '#7dd3fc' : '#86efac', 'rgba(0,0,0,0)');
      }
    }
    // Urban park trees on base line
    for (let i = 0; i < 6; i++) {
      drawPineTree(ctx, w * (0.08 + i * 0.165), h * 0.72, 0.72, 0, 0.7);
    }
    drawAuroraBand(ctx, w, h * 0.18, 42, time);
    drawLabel(ctx, 'УМЕН ЗЕЛЕН МЕГАГРАД: електротранспорт, паркове и чист въздух', w * 0.5, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.7 Природни ресурси, стопанство и енергетика (s9_en_blackout | s9_en_soot | s9_en_waste | s9_en_renewable)
export function renderS9Economy({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_en_blackout' : 's9_en_renewable');

  if (eff === 's9_en_blackout') {
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#0f172a']]);
    // Power plant & factory silhouette completely dark!
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.16, h * 0.48, 175, 190);
    ctx.fillRect(w * 0.2, h * 0.32, 32, 160);
    ctx.fillRect(w * 0.28, h * 0.36, 32, 156);
    // Dark unlit city blocks
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(w * 0.58, h * 0.46, 72, 200);
    ctx.fillRect(w * 0.68, h * 0.38, 86, 208);
    ctx.fillRect(w * 0.79, h * 0.52, 70, 194);
    // Broken dashed power line
    ctx.strokeStyle = 'rgba(239,68,68,0.5)';
    ctx.setLineDash([10, 14]);
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w * 0.32, h * 0.54); ctx.lineTo(w * 0.58, h * 0.54); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'ИЗЧЕРПАНИ НЕФТ И ВЪГЛИЩА: електроцентралите угасват', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Енергийна криза (мрак)');
  } else if (eff === 's9_en_soot') {
    drawSkyGradient(ctx, w, h, [[0, '#1e293b'], [1, '#44403c']]);
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // Coal smokestacks belching black soot
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * 0.26, h * 0.42, 46, h * 0.3);
    ctx.fillRect(w * 0.36, h * 0.38, 46, h * 0.34);
    for (let i = 0; i < 16; i++) {
      const p = (time * 0.45 + seeded(i * 3.1)) % 1;
      ctx.fillStyle = `rgba(15,23,42,${((1 - p) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w * 0.34 + p * 220 + (seeded(i) - 0.5) * 80, h * 0.36 - p * 180, 28 + p * 54, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'САМО ВЪГЛИЩНИ ТЕЦ: тежки емисии и черен смог', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Замърсен въздух');
  } else if (eff === 's9_en_waste') {
    drawSkyGradient(ctx, w, h, [[0, '#3f3f46'], [1, '#78350f']]);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 3 === 0 ? '#78716c' : i % 3 === 1 ? '#b45309' : '#475569';
      roundRectPath(ctx, w * (0.08 + seeded(i * 5) * 0.82), h * (0.58 + seeded(i * 2.1) * 0.16), 34, 24, 4);
      ctx.fill();
    }
    drawLabel(ctx, 'ЛИНЕЙНА ИКОНОМИКА: изчерпани ресурси и планини от отпадъци', w * 0.5, h * 0.15, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Без рециклиране');
  } else {
    // 2.5D Renewable Energy Transition: Wind turbines + Solar park + Hydroelectric dam + glowing energy streams!
    drawSkyGradient(ctx, w, h, [[0, '#075985'], [0.55, '#0284c7'], [1, '#bbf7d0']]);
    drawSunWithRays(ctx, w * 0.52, h * 0.2, 48, time, '#fde047', 0.65);
    drawMountainRange(ctx, w * 0.5, h * 0.72, h * 0.36, 1.8, '#475569', '#15803d', 0.42, h);
    drawStylizedCloud(ctx, w * 0.2, h * 0.22, 0.85, 0.1, 0.9);

    // Green hills foreground
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    // Left: Spinning Wind Turbines
    drawWindTurbine(ctx, w * 0.14, h * 0.72, 1.0, time * 2.6, true);
    drawWindTurbine(ctx, w * 0.24, h * 0.72, 1.2, time * 2.9 + 1.1, true);
    drawWindTurbine(ctx, w * 0.34, h * 0.72, 0.95, time * 2.4 + 2.2, true);

    // Center: Solar Park (tilted glowing blue photovoltaic rows)
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const px = w * 0.42 + col * 52 + row * 12;
        const py = h * (0.76 + row * 0.065);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(px, py); ctx.lineTo(px + 38, py); ctx.lineTo(px + 44, py - 18); ctx.lineTo(px + 6, py - 18); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }

    // Right: Hydroelectric Dam (ВЕЦ) with flowing blue water cascade
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(w * 0.72, h * 0.56);
    ctx.lineTo(w * 0.88, h * 0.56);
    ctx.lineTo(w * 0.92, h * 0.76);
    ctx.lineTo(w * 0.68, h * 0.76);
    ctx.closePath(); ctx.fill();
    drawLayeredWaves(ctx, w * 0.26, h, h * 0.74, time, ['#38bdf8', '#0284c7'], 6, 2.2);

    // Flowing animated energy streams connecting wind, solar & hydro!
    drawCurvedArrow(ctx, w * 0.24, h * 0.58, w * 0.38, h * 0.42, w * 0.5, h * 0.68, '#fde047', 4, time * 64);
    drawCurvedArrow(ctx, w * 0.52, h * 0.68, w * 0.66, h * 0.44, w * 0.8, h * 0.56, '#34d399', 4, time * 64);

    drawLabel(ctx, 'Вятърни турбини', w * 0.22, h * 0.88, '#e0f2fe', 13);
    drawLabel(ctx, 'Соларен парк', w * 0.52, h * 0.88, '#fde047', 13);
    drawLabel(ctx, 'ВЕЦ (водна сила)', w * 0.8, h * 0.88, '#86efac', 13);
    drawLabel(ctx, 'ПРЕХОД КЪМ ВЕИ: чиста, възобновяема и свързана енергетика', w * 0.5, h * 0.11, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.8 Първичен сектор: Земеделие и добив (s9_prim_siberia | s9_prim_drought | s9_prim_overmine | s9_prim_ok)
export function renderS9Primary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_prim_siberia' : 's9_prim_ok');

  if (eff === 's9_prim_siberia') {
    drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#e0f2fe']]);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    // Frozen banana under ice shell
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.54, 58, 0.2, 2.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(186,230,253,0.75)';
    ctx.lineWidth = 32;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.54, 58, 0.2, 2.3); ctx.stroke();
    for (let i = 0; i < 42; i++) {
      const p = (time * 0.5 + seeded(i * 3.1)) % 1;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(w * seeded(i * 7.2), p * h * 0.82, 4, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'БАНАНИ В СИБИР (-40°C): тропичните култури замръзват мигновено', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Грешен климатичен пояс');
  } else if (eff === 's9_prim_drought') {
    drawSkyGradient(ctx, w, h, [[0, '#78350f'], [1, '#fde68a']]);
    drawSunWithRays(ctx, w * 0.76, h * 0.22, 52, time, '#fde047', 0.78);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) {
      const cx = w * (0.08 + i * 0.1);
      ctx.beginPath(); ctx.moveTo(cx, h * 0.72); ctx.lineTo(cx + 22, h * 0.86); ctx.lineTo(cx - 10, h * 0.96); ctx.stroke();
    }
    drawLabel(ctx, 'БЕЗ НАПОЯВАНЕ: пресушена реколта и напукана почва', w * 0.5, h * 0.16, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Аграрна суша');
  } else if (eff === 's9_prim_overmine') {
    drawSkyGradient(ctx, w, h, [[0, '#334155'], [1, '#78716c']]);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, h * 0.55, w, h * 0.45);
    // Stepped open-pit mine crater
    for (let step = 0; step < 5; step++) {
      ctx.fillStyle = step % 2 === 0 ? '#44403c' : '#292524';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.62 + step * 24, 240 - step * 36, 48 - step * 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'ПРЕКОМЕРЕН ОТКРИТ ДОБИВ: оголен релеф и прах', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Нарушени ландшафти');
  } else {
    // 3-zone agricultural panorama: Temperate Wheat | Monsoon Rice | Tropical Banana & Coffee
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [0.6, '#7dd3fc'], [1, '#dcfce7']]);
    drawSunWithRays(ctx, w * 0.5, h * 0.2, 46, time, '#fde047', 0.58);
    const belts: [string, string, string, string][] = [
      ['Умерен пояс', 'Пшеница и слънчоглед', '#ca8a04', '#fef08a'],
      ['Мусонна Азия', 'Оризови тераси', '#059669', '#86efac'],
      ['Тропичен пояс', 'Кафе, какао и банани', '#15803d', '#bbf7d0'],
    ];
    const bw = w / 3;
    belts.forEach(([title, crop, col, txt], i) => {
      const x0 = i * bw;
      ctx.fillStyle = col;
      ctx.fillRect(x0, h * 0.64, bw + 1, h * 0.36);
      // Stylized crop rows
      for (let r = 0; r < 6; r++) {
        const rx = x0 + 32 + r * ((bw - 64) / 5);
        const sway = Math.sin(time * 2 + i + r) * 4;
        ctx.strokeStyle = txt; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(rx, h * 0.72); ctx.quadraticCurveTo(rx + sway, h * 0.62, rx + sway * 1.5, h * 0.56); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, h * 0.34); ctx.lineTo(x0, h); ctx.stroke();
      drawLabel(ctx, title, x0 + bw * 0.5, h * 0.42, '#f8fafc', 15);
      drawLabel(ctx, crop, x0 + bw * 0.5, h * 0.82, txt, 13);
    });
    drawLabel(ctx, 'ПЪРВИЧЕН СЕКТОР: земеделски култури в точните климатични пояси', w * 0.5, h * 0.11, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.9 Вторичен сектор: Промишленост и енергетика (s9_sec_soot | s9_sec_stop | s9_sec_old | s9_sec_clean)
export function renderS9Secondary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_sec_soot' : 's9_sec_clean');

  if (eff === 's9_sec_soot') {
    drawSkyGradient(ctx, w, h, [[0, '#1e293b'], [1, '#44403c']]);
    ctx.fillStyle = '#292524';
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
    for (let i = 0; i < 16; i++) {
      const p = (time * 0.4 + seeded(i * 3.1)) % 1;
      ctx.fillStyle = `rgba(15,23,42,${((1 - p) * 0.82).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(w * seeded(i * 5) + p * 80, h * (0.2 + seeded(i * 3) * 0.48), 52, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#334155';
    ctx.fillRect(w * 0.3, h * 0.44, 52, h * 0.3);
    ctx.fillRect(w * 0.44, h * 0.4, 52, h * 0.34);
    drawLabel(ctx, 'САМО ВЪГЛИЩА: черни сажди покриват индустриалната зона', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Тежко замърсяване');
  } else if (eff === 's9_sec_stop') {
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#0f172a']]);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w * 0.24, h * 0.48, w * 0.52, h * 0.26);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4;
    ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.62); ctx.lineTo(w * 0.9, h * 0.62); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'СПРЯНА ПРОИЗВОДСТВЕНА ВЕРИГА: липса на суровини и ток', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Прекъсната индустрия');
  } else if (eff === 's9_sec_old') {
    drawSkyGradient(ctx, w, h, [[0, '#450a0a'], [1, '#7c2d12']]);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(0, h * 0.72, w, h * 0.28);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(w * 0.26, h * 0.44, 180, h * 0.28);
    drawGlowOrb(ctx, w * 0.46, h * 0.64, 52, '#f97316', 'rgba(234,88,12,0)');
    drawLabel(ctx, 'ОСТАРЯЛА МЕТАЛУРГИЯ: огромна енергоемкост без филтри', w * 0.5, h * 0.15, '#fdba74', 16);
    drawCryingOverlay(ctx, w, h, time, 'Високи въглеродни емисии');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [0.6, '#38bdf8'], [1, '#bbf7d0']]);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
    drawWindTurbine(ctx, w * 0.18, h * 0.74, 1.0, time * 2.5, true);
    drawWindTurbine(ctx, w * 0.30, h * 0.74, 1.15, time * 2.8 + 1, true);
    drawWindTurbine(ctx, w * 0.42, h * 0.74, 0.95, time * 2.3 + 2, true);
    // Clean automated high-tech plant silhouette
    ctx.fillStyle = '#0f172a';
    roundRectPath(ctx, w * 0.56, h * 0.5, w * 0.3, h * 0.24, 12); ctx.fill();
    ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2.5; ctx.stroke();
    // Glowing animated robotics line inside
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.6 + i * 0.062);
      const pulse = 0.5 + 0.5 * Math.sin(time * 4 + i);
      ctx.fillStyle = `rgba(56,189,248,${pulse.toFixed(2)})`;
      ctx.fillRect(rx, h * 0.58, 22, 18);
    }
    drawCurvedArrow(ctx, w * 0.36, h * 0.56, w * 0.46, h * 0.42, w * 0.56, h * 0.56, '#fde047', 4, time * 60);
    drawLabel(ctx, 'МОДЕРНО МАШИНОСТРОЕНЕ, РОБОТИКА И ЧИСТА ЕНЕРГИЯ', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.10 Транспорт и търговски коридори (s9_tr_suez_blocked | s9_tr_panama_blocked | s9_tr_ship_sahara | s9_tr_golden_corridors)
export function renderS9Tertiary({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_tr_suez_blocked' : 's9_tr_golden_corridors');

  if (eff === 's9_tr_ship_sahara') {
    drawSkyGradient(ctx, w, h, [[0, '#c2410c'], [1, '#fbbf24']]);
    ctx.fillStyle = '#d97706';
    ctx.beginPath(); ctx.moveTo(0, h * 0.65); ctx.quadraticCurveTo(w * 0.5, h * 0.52, w, h * 0.68); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    const sx = w * 0.5;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(sx - 68, h * 0.62); ctx.lineTo(sx + 68, h * 0.62); ctx.lineTo(sx + 50, h * 0.67); ctx.lineTo(sx - 50, h * 0.67); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 35, h * 0.56, 70, 30);
    drawLabel(ctx, 'ГРЕШЕН МАРШРУТ: круизният кораб заседна насред Сахара', w * 0.5, h * 0.18, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Тук няма воден коридор');
    return;
  }

  // Stylized 2.5D World Maritime & Trade Map!
  drawSkyGradient(ctx, w, h, [[0, '#021526'], [1, '#0c2d48']]);
  ctx.fillStyle = '#15803d';
  // Americas (left)
  ctx.beginPath(); ctx.ellipse(w * 0.16, h * 0.36, 72, 92, -0.15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(w * 0.22, h * 0.68, 52, 84, 0.12, 0, Math.PI * 2); ctx.fill();
  // Europe + Africa (center)
  ctx.beginPath(); ctx.ellipse(w * 0.50, h * 0.32, 72, 54, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a16207';
  ctx.beginPath(); ctx.ellipse(w * 0.52, h * 0.60, 68, 92, 0.05, 0, Math.PI * 2); ctx.fill();
  // Asia + Australia (right)
  ctx.fillStyle = '#15803d';
  ctx.beginPath(); ctx.ellipse(w * 0.78, h * 0.38, 126, 86, 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b45309';
  ctx.beginPath(); ctx.ellipse(w * 0.84, h * 0.74, 52, 34, 0.05, 0, Math.PI * 2); ctx.fill();

  const drawCargoShip = (x: number, y: number) => {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 9, y + 8); ctx.lineTo(x - 9, y + 8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x - 6, y - 6, 12, 6);
  };

  if (eff === 's9_tr_suez_blocked') {
    // Blocked Suez marker + LONG red detour curving all the way AROUND Africa!
    drawGlowOrb(ctx, w * 0.58, h * 0.44, 24, '#ef4444', 'rgba(239,68,68,0)');
    drawLabel(ctx, 'БЛОКИРАН СУЕЦ', w * 0.58, h * 0.39, '#fca5a5', 13);
    drawCurvedArrow(ctx, w * 0.44, h * 0.36, w * 0.36, h * 0.88, w * 0.72, h * 0.56, '#ef4444', 5, time * 72);
    const p = (time * 0.25) % 1;
    const sx = lerp(w * 0.38, w * 0.70, p);
    const sy = h * (0.48 + Math.sin(p * Math.PI) * 0.38);
    drawCargoShip(sx, sy);
    drawLabel(ctx, 'ЗАТВОРЕН СУЕЦКИ КАНАЛ: корабите заобикалят Африка (+14 дни)', w * 0.5, h * 0.11, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Почервенели вериги на доставки');
  } else if (eff === 's9_tr_panama_blocked') {
    // Blocked Panama marker + LONG red detour curving around South America (Cape Horn)!
    drawGlowOrb(ctx, w * 0.19, h * 0.52, 24, '#ef4444', 'rgba(239,68,68,0)');
    drawLabel(ctx, 'БЛОКИРАН ПАНАМА', w * 0.19, h * 0.46, '#fca5a5', 13);
    drawCurvedArrow(ctx, w * 0.28, h * 0.50, w * 0.24, h * 0.94, w * 0.08, h * 0.52, '#ef4444', 5, time * 72);
    const p = (time * 0.25) % 1;
    const sx = lerp(w * 0.29, w * 0.09, p);
    const sy = h * (0.52 + Math.sin(p * Math.PI) * 0.38);
    drawCargoShip(sx, sy);
    drawLabel(ctx, 'ЗАТВОРЕН ПАНАМСКИ КАНАЛ: заобикаляне на Южна Америка', w * 0.5, h * 0.11, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Скъп и забавен транспорт');
  } else {
    // Illuminated GOLDEN maritime, air & rail corridors!
    // Golden Maritime: Europe -> Suez -> Asia
    drawCurvedArrow(ctx, w * 0.44, h * 0.36, w * 0.58, h * 0.46, w * 0.72, h * 0.48, '#fbbf24', 4.5, time * 64);
    // Golden Maritime: Americas -> Panama -> Asia
    drawCurvedArrow(ctx, w * 0.36, h * 0.38, w * 0.20, h * 0.52, w * 0.08, h * 0.44, '#fbbf24', 4.0, time * 56);
    // Golden Air Corridor arc across northern hemisphere
    drawCurvedArrow(ctx, w * 0.18, h * 0.30, w * 0.48, h * 0.18, w * 0.78, h * 0.30, '#38bdf8', 3.5, time * 84);
    // Golden Trans-Eurasian Rail line
    drawCurvedArrow(ctx, w * 0.52, h * 0.30, w * 0.65, h * 0.34, w * 0.78, h * 0.38, '#34d399', 3.5, time * 54);
    drawCargoShip(lerp(w * 0.46, w * 0.70, (time * 0.28) % 1), h * 0.42);
    drawLabel(ctx, 'ЗЛАТНИ КОРИДОРИ: морски (80% стоки), въздушни и жп артерии', w * 0.5, h * 0.11, '#fde047', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.11 Европа и Азия (s9_ea_focus_europe | s9_ea_focus_asia | s9_ea_mismatch | s9_ea_ok)
export function renderS9EurAsia({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_ea_mismatch' : 's9_ea_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.6, '#0f172a'], [1, '#1e3a8a']]);

  if (eff === 's9_ea_focus_europe') {
    // Zoomed stylized Europe map panel: Finance + Auto industry + EU network
    drawGlowOrb(ctx, w * 0.5, h * 0.5, 220, 'rgba(56,189,248,0.22)', 'rgba(2,6,23,0)');
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.52, 230, 145, -0.08, 0, Math.PI * 2); ctx.fill();
    const hubs: [string, number, number, string][] = [
      ['Лондон · Финанси', w * 0.36, h * 0.42, '#fde047'],
      ['Берлин · Индустрия', w * 0.52, h * 0.46, '#34d399'],
      ['Париж · Услуги', w * 0.42, h * 0.56, '#7dd3fc'],
      ['София · ЕС коридор', w * 0.64, h * 0.58, '#86efac'],
    ];
    drawCurvedArrow(ctx, w * 0.36, h * 0.42, w * 0.44, h * 0.36, w * 0.52, h * 0.46, '#fde047', 3.5, time * 55);
    drawCurvedArrow(ctx, w * 0.52, h * 0.46, w * 0.58, h * 0.52, w * 0.64, h * 0.58, '#34d399', 3.5, time * 55);
    for (const [lbl, x, y, col] of hubs) {
      drawGlowOrb(ctx, x, y, 16, col, 'rgba(0,0,0,0)');
      drawLabel(ctx, lbl, x, y - 24, col, 13);
    }
    drawLabel(ctx, 'ФОКУС ЕВРОПА: финанси, индустрия, единни услуги и туризъм', w * 0.5, h * 0.13, '#7dd3fc', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_ea_focus_asia') {
    // Zoomed East Asia panel: High-tech, semiconductors, Shinkansen & ports
    drawGlowOrb(ctx, w * 0.5, h * 0.5, 220, 'rgba(192,132,252,0.22)', 'rgba(2,6,23,0)');
    ctx.fillStyle = '#3b0764';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.52, 240, 148, 0.08, 0, Math.PI * 2); ctx.fill();
    const hubs: [string, number, number, string][] = [
      ['Шанхай · Мегапристанище', w * 0.44, h * 0.46, '#38bdf8'],
      ['Токио · Роботика и влакове', w * 0.66, h * 0.42, '#c084fc'],
      ['Сингапур · Търговски хъб', w * 0.46, h * 0.64, '#34d399'],
      ['Сеул · Микрочипове', w * 0.58, h * 0.36, '#fde047'],
    ];
    drawCurvedArrow(ctx, w * 0.44, h * 0.46, w * 0.54, h * 0.32, w * 0.66, h * 0.42, '#c084fc', 3.5, time * 70);
    drawCurvedArrow(ctx, w * 0.44, h * 0.46, w * 0.44, h * 0.56, w * 0.46, h * 0.64, '#fde047', 3.5, time * 60);
    for (const [lbl, x, y, col] of hubs) {
      drawGlowOrb(ctx, x, y, 16, col, 'rgba(0,0,0,0)');
      drawLabel(ctx, lbl, x, y - 22, col, 13);
    }
    drawLabel(ctx, 'ФОКУС ИЗТОЧНА АЗИЯ: високи технологии, чипове и мегапристанища', w * 0.5, h * 0.13, '#e9d5ff', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_ea_mismatch') {
    drawLabel(ctx, 'Берлин (Азия??)', w * 0.3, h * 0.48, '#fca5a5', 16);
    drawLabel(ctx, 'Токио (Европа??)', w * 0.7, h * 0.48, '#fca5a5', 16);
    drawCurvedArrow(ctx, w * 0.3, h * 0.42, w * 0.5, h * 0.28, w * 0.7, h * 0.42, '#ef4444', 5, time * 60);
    drawLabel(ctx, 'ОБЪРКАНИ КОНТИНЕНТИ: Урал разделя Европа от Азия', w * 0.5, h * 0.15, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Грешен регион');
  } else {
    // Connected Eurasia across Ural border
    ctx.strokeStyle = 'rgba(253,224,71,0.6)'; ctx.setLineDash([8, 8]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.22); ctx.lineTo(w * 0.5, h * 0.8); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'пл. Урал', w * 0.5, h * 0.83, '#fde047', 13);
    drawLabel(ctx, 'ЕВРОПА · Индустрия и финанси', w * 0.27, h * 0.5, '#7dd3fc', 16);
    drawLabel(ctx, 'АЗИЯ · Високи технологии', w * 0.73, h * 0.5, '#c084fc', 16);
    drawCurvedArrow(ctx, w * 0.28, h * 0.42, w * 0.5, h * 0.26, w * 0.72, h * 0.42, '#34d399', 4, time * 55);
    drawLabel(ctx, 'ЕВРАЗИЯ: обединени икономически и търговски мостове', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.12 Северна и Южна Америка (s9_am_north_tech | s9_am_south_resources | s9_am_wrong | s9_am_ok)
export function renderS9Americas({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_am_wrong' : 's9_am_ok');
  drawSkyGradient(ctx, w, h, [[0, '#042f2e'], [0.6, '#064e3b'], [1, '#0c4a6e']]);

  if (eff === 's9_am_north_tech') {
    drawGlowOrb(ctx, w * 0.5, h * 0.48, 210, 'rgba(56,189,248,0.28)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.5, 220, 145, -0.1, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, 'Силициева долина · ИТ и AI', w * 0.36, h * 0.48, '#7dd3fc', 15);
    drawLabel(ctx, 'Ню Йорк · Финансов център', w * 0.64, h * 0.42, '#fde047', 15);
    drawCurvedArrow(ctx, w * 0.36, h * 0.44, w * 0.5, h * 0.28, w * 0.64, h * 0.4, '#38bdf8', 4, time * 72);
    drawLabel(ctx, 'ФОКУС СЕВЕРНА АМЕРИКА: иновации, софтуер и космически технологии', w * 0.5, h * 0.14, '#7dd3fc', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_am_south_resources') {
    drawGlowOrb(ctx, w * 0.5, h * 0.52, 210, 'rgba(52,211,153,0.24)', 'rgba(0,0,0,0)');
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.54, 155, 165, 0.12, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, 'Амазония · Екосистема и гори', w * 0.54, h * 0.44, '#86efac', 14);
    drawLabel(ctx, 'Анди · Мед и полезни изкопаеми', w * 0.38, h * 0.62, '#fde047', 14);
    drawCurvedArrow(ctx, w * 0.42, h * 0.6, w * 0.62, h * 0.48, w * 0.78, h * 0.36, '#fbbf24', 4, time * 58);
    drawLabel(ctx, 'ФОКУС ЮЖНА АМЕРИКА: суровини, мед, кафе и Амазония', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_am_wrong') {
    drawLabel(ctx, 'Андите в Канада??', w * 0.5, h * 0.44, '#fca5a5', 18);
    drawLabel(ctx, 'ГРЕШЕН КОНТИНЕНТ: Андите се издигат в Южна Америка', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Объркано полукълбо');
  } else {
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.ellipse(w * 0.32, h * 0.38, 128, 78, -0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(w * 0.64, h * 0.62, 128, 86, 0.1, 0, Math.PI * 2); ctx.fill();
    drawCurvedArrow(ctx, w * 0.36, h * 0.44, w * 0.48, h * 0.52, w * 0.6, h * 0.58, '#fde047', 4, time * 56);
    drawLabel(ctx, 'Сев. Америка · Технологии', w * 0.32, h * 0.38, '#7dd3fc', 15);
    drawLabel(ctx, 'Панамски канал', w * 0.48, h * 0.46, '#fde047', 12);
    drawLabel(ctx, 'Юж. Америка · Суровини и гори', w * 0.64, h * 0.62, '#86efac', 15);
    drawLabel(ctx, 'ДВЕТЕ АМЕРИКИ: свързани чрез Панамския канал', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.13 Африка, Австралия и Океания (s9_af_penguins | s9_af_focus_africa | s9_af_focus_australia | s9_af_ok)
export function renderS9AfrAus({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_af_penguins' : 's9_af_ok');

  if (eff === 's9_af_penguins') {
    drawSkyGradient(ctx, w, h, [[0, '#9a3412'], [0.6, '#fbbf24'], [1, '#b45309']]);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    for (let i = 0; i < 3; i++) {
      const px = w * (0.28 + i * 0.22);
      ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(px, h * 0.62, 18, 28, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(px, h * 0.64, 10, 18, 0, 0, Math.PI * 2); ctx.fill();
      drawWindTurbine(ctx, px + 34, h * 0.68, 0.38, time * 8 + i, true);
    }
    drawLabel(ctx, 'ПИНГВИНИ В САХАРА: грешна климатична и континентална зона', w * 0.5, h * 0.18, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Тук е +45°C');
  } else if (eff === 's9_af_focus_africa') {
    drawSkyGradient(ctx, w, h, [[0, '#451a03'], [0.55, '#92400e'], [1, '#0c4a6e']]);
    ctx.fillStyle = '#b45309';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.52, 180, 158, 0.05, 0, Math.PI * 2); ctx.fill();
    // Glowing Nile river line
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.54, h * 0.28); ctx.quadraticCurveTo(w * 0.56, h * 0.42, w * 0.52, h * 0.58); ctx.stroke();
    drawCurvedArrow(ctx, w * 0.46, h * 0.6, w * 0.32, h * 0.42, w * 0.18, h * 0.32, '#fde047', 4, time * 55);
    drawLabel(ctx, 'Сахара · Соларен потенциал', w * 0.42, h * 0.4, '#fef08a', 13);
    drawLabel(ctx, 'Нил', w * 0.58, h * 0.38, '#7dd3fc', 13);
    drawLabel(ctx, 'Суровини и редки метали', w * 0.5, h * 0.66, '#86efac', 14);
    drawLabel(ctx, 'ФОКУС АФРИКА: суровини, младо население и слънчева енергия', w * 0.5, h * 0.13, '#fde047', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else if (eff === 's9_af_focus_australia') {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#0c4a6e']]);
    ctx.fillStyle = '#c2410c';
    ctx.beginPath(); ctx.ellipse(w * 0.48, h * 0.54, 175, 118, 0.06, 0, Math.PI * 2); ctx.fill();
    // Great Barrier Reef arc
    ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(w * 0.62, h * 0.42, 74, -0.7, 0.9); ctx.stroke();
    drawLabel(ctx, 'Голям бариерен риф', w * 0.74, h * 0.38, '#99f6e4', 14);
    drawLabel(ctx, 'Аутбек · Руди и минерали', w * 0.46, h * 0.56, '#fde68a', 14);
    drawLabel(ctx, 'ФОКУС АВСТРАЛИЯ И ОКЕАНИЯ: рифове, добив и чиста природа', w * 0.5, h * 0.13, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#9a3412'], [0.6, '#fbbf24'], [1, '#0284c7']]);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, h * 0.68, w * 0.52, h * 0.32);
    drawLayeredWaves(ctx, w, h, h * 0.72, time, ['#06b6d4', '#0284c7'], 10, 1.5);
    drawLabel(ctx, 'Сахара, Нил и суровини (Африка) · Рифове (Австралия)', w * 0.5, h * 0.18, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 9.14 Глобални проблеми и устойчиво развитие (s9_gl_warming | s9_gl_plastic | s9_gl_linear | s9_gl_sustainable)
export function renderS9Global({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's9_gl_warming' : 's9_gl_sustainable');
  const bad = eff !== 's9_gl_sustainable';
  drawSkyGradient(ctx, w, h, [
    [0, eff === 's9_gl_warming' ? '#450a0a' : eff === 's9_gl_plastic' ? '#0f172a' : eff === 's9_gl_linear' ? '#44403c' : '#022c22'],
    [1, eff === 's9_gl_warming' ? '#9a3412' : eff === 's9_gl_plastic' ? '#1e3a8a' : eff === 's9_gl_linear' ? '#78350f' : '#0c4a6e'],
  ]);

  const cx = w * 0.5;
  const cy = h * 0.5;
  drawEarthGlobe(ctx, cx, cy, 122, time * 0.45, (23.5 * Math.PI) / 180, !bad);

  if (eff === 's9_gl_warming') {
    ctx.strokeStyle = 'rgba(239,68,68,0.65)';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(cx, cy, 146, 0, Math.PI * 2); ctx.stroke();
    drawLabel(ctx, 'ГЛОБАЛНО ЗАТОПЛЯНЕ: CO2 задържа топлината и топи ледовете', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Климатична криза');
  } else if (eff === 's9_gl_plastic') {
    for (let i = 0; i < 16; i++) {
      const a = i * 0.4 + time * 0.5;
      ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#fb923c';
      ctx.fillRect(cx + Math.cos(a) * 165, cy + Math.sin(a) * 105, 16, 10);
    }
    drawLabel(ctx, 'ПЛАСТМАСОВО ЗАМЪРСЯВАНЕ: милиони тонове в Световния океан', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Застрашени морски видове');
  } else if (eff === 's9_gl_linear') {
    drawLabel(ctx, 'ИЗЧЕРПВАНЕ НА РЕСУРСИТЕ: без рециклиране и кръгов модел', cx, h * 0.14, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Неустойчиво потребление');
  } else {
    // Glowing circular sustainability ring around Earth
    ctx.strokeStyle = 'rgba(52,211,153,0.75)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cx, cy, 152, 0, Math.PI * 2); ctx.stroke();
    drawCurvedArrow(ctx, cx - 140, cy - 60, cx, cy - 175, cx + 140, cy - 60, '#34d399', 4, time * 48);
    drawCurvedArrow(ctx, cx + 140, cy + 60, cx, cy + 175, cx - 140, cy + 60, '#38bdf8', 4, time * 48);
    drawLabel(ctx, 'УСТОЙЧИВО РАЗВИТИЕ: кръгова икономика, ВЕИ и чиста планета', cx, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

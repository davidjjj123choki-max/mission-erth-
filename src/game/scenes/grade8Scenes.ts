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

// 8.1 Земята в Слънчевата система (activeEffectId: s8_sys_close | s8_sys_far | s8_sys_asteroids | s8_sys_harmony)
export function renderS8Shape({ ctx, w, h, time, state, isTitle }: SceneRenderCtx): void {
  const eff = isTitle ? 's8_sys_harmony' : state.activeEffectId || (state.stageIndex === 0 ? 's8_sys_close' : state.stageIndex === 1 ? 's8_sys_far' : state.stageIndex === 2 ? 's8_sys_asteroids' : 's8_sys_harmony');
  const cx = w * 0.5;
  const cy = h * 0.47;
  const minD = Math.min(w, h);

  if (eff === 's8_sys_close') {
    // Earth pushed dangerously close to Sun: oceans boil into dense steam, crust blackens with lava cracks
    drawSkyGradient(ctx, w, h, [[0, '#1c0404'], [0.5, '#450a0a'], [1, '#7c2d12']]);
    drawStarfield(ctx, w, h, time, 90, 0.55, 0.8);
    drawSunWithRays(ctx, w * 0.14, cy, minD * 0.24, time * 1.4, '#fbbf24', 0.85);
    drawGlowOrb(ctx, w * 0.26, cy, minD * 0.46, 'rgba(249,115,22,0.45)', 'rgba(124,45,18,0)');

    const ex = cx + minD * 0.08;
    const er = minD * 0.18;

    // Dense rising steam plumes boiling off the surface
    for (let i = 0; i < 28; i++) {
      const p = (time * (0.45 + seeded(i) * 0.4) + seeded(i * 3.1)) % 1;
      const ang = -Math.PI * 0.9 + seeded(i * 5.2) * Math.PI * 1.8;
      const sx = ex + Math.cos(ang) * (er * 0.9 + p * 85);
      const sy = cy + Math.sin(ang) * (er * 0.85 + p * 65) - p * 42;
      ctx.fillStyle = `rgba(254,243,199,${((1 - p) * 0.52).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 10 + p * 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scorched blackened Earth with glowing magma fissures
    const scorch = ctx.createRadialGradient(ex - er * 0.3, cy - er * 0.2, er * 0.1, ex, cy, er);
    scorch.addColorStop(0, '#57534e');
    scorch.addColorStop(0.55, '#292524');
    scorch.addColorStop(1, '#0c0a09');
    ctx.fillStyle = scorch;
    ctx.beginPath();
    ctx.arc(ex, cy, er, 0, Math.PI * 2);
    ctx.fill();

    // Glowing molten cracks
    ctx.strokeStyle = 'rgba(251,146,60,0.92)';
    ctx.lineWidth = 3;
    for (let c = 0; c < 6; c++) {
      const a0 = c * 1.05 + Math.sin(time * 0.4) * 0.08;
      ctx.beginPath();
      ctx.moveTo(ex + Math.cos(a0) * er * 0.2, cy + Math.sin(a0) * er * 0.2);
      ctx.quadraticCurveTo(
        ex + Math.cos(a0 + 0.3) * er * 0.55,
        cy + Math.sin(a0 + 0.2) * er * 0.55,
        ex + Math.cos(a0 - 0.15) * er * 0.88,
        cy + Math.sin(a0 + 0.15) * er * 0.88
      );
      ctx.stroke();
    }
    // Blazing heat halo rim
    ctx.strokeStyle = 'rgba(249,115,22,0.8)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ex, cy, er + 3, 0, Math.PI * 2);
    ctx.stroke();

    drawLabel(ctx, 'ПРЕКАЛЕНО БЛИЗО ДО СЛЪНЦЕТО: +180°C', cx, h * 0.16, '#fdba74', 17);
    drawLabel(ctx, 'Океаните изкипяват в пара · кората почернява', ex, cy + er + 36, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Загуба на течната вода');
  } else if (eff === 's8_sys_far') {
    // Far beyond habitable zone: entire Earth frozen solid in thick glacial ice
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#0b1933'], [1, '#172554']]);
    drawStarfield(ctx, w, h, time, 180, 0.95, 1);
    drawSunWithRays(ctx, w * 0.12, h * 0.24, 18, time, '#fef3c7', 0.28);

    const er = minD * 0.19;
    drawGlowOrb(ctx, cx, cy, er * 2.1, 'rgba(125,211,252,0.22)', 'rgba(2,6,23,0)');

    // Frozen icy planet core
    const iceG = ctx.createRadialGradient(cx - er * 0.3, cy - er * 0.3, er * 0.1, cx, cy, er);
    iceG.addColorStop(0, '#f0f9ff');
    iceG.addColorStop(0.45, '#bae6fd');
    iceG.addColorStop(0.8, '#38bdf8');
    iceG.addColorStop(1, '#0c4a6e');
    ctx.fillStyle = iceG;
    ctx.beginPath();
    ctx.arc(cx, cy, er, 0, Math.PI * 2);
    ctx.fill();

    // Faceted glacial frost cracks & crystal ring
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = i * (Math.PI / 4) + time * 0.08;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * er * 0.25, cy + Math.sin(a) * er * 0.25);
      ctx.lineTo(cx + Math.cos(a + 0.22) * er * 0.65, cy + Math.sin(a + 0.18) * er * 0.65);
      ctx.lineTo(cx + Math.cos(a - 0.08) * er * 0.95, cy + Math.sin(a - 0.05) * er * 0.95);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(186,230,253,0.45)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, er * 1.48, er * 0.36, -0.22, 0, Math.PI * 2);
    ctx.stroke();

    // Floating crystalline ice flakes
    for (let i = 0; i < 24; i++) {
      const p = (time * 0.18 + seeded(i * 4.3)) % 1;
      const fx = w * seeded(i * 7.1);
      const fy = p * h;
      ctx.fillStyle = 'rgba(224,242,254,0.8)';
      ctx.beginPath();
      ctx.arc(fx, fy, 2 + (i % 3) * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'ПРЕКАЛЕНО ДАЛЕЧ ОТ СЛЪНЦЕТО: -95°C', cx, h * 0.16, '#bae6fd', 17);
    drawLabel(ctx, 'Планетата е скована в вечен лед', cx, cy + er + 38, '#e0f2fe', 14);
    drawCryingOverlay(ctx, w, h, time, 'Глобално заледяване');
  } else if (eff === 's8_sys_asteroids') {
    // Missing Jupiter gravitational shield -> asteroid bombardment!
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.6, '#1e1b2e'], [1, '#3b0a18']]);
    drawStarfield(ctx, w, h, time, 160, 0.85, 1);

    const ex = cx - minD * 0.08;
    const er = minD * 0.16;
    drawEarthGlobe(ctx, ex, cy, er, time, (23.5 * Math.PI) / 180, true);

    // Dashed empty silhouette where Jupiter should protect
    const jx = w * 0.82;
    const jy = cy - minD * 0.05;
    ctx.strokeStyle = 'rgba(251,191,36,0.5)';
    ctx.setLineDash([7, 7]);
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(jx, jy, minD * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'Липсва Юпитер', jx, jy, '#fde68a', 13);

    // Blazing asteroid swarm slamming inward from the asteroid belt
    for (let i = 0; i < 14; i++) {
      const p = (time * (0.65 + seeded(i) * 0.45) + seeded(i * 2.7)) % 1;
      const startX = w * 0.98;
      const startY = h * (0.14 + seeded(i * 5.9) * 0.72);
      const ax = lerp(startX, ex + (seeded(i * 8.1) - 0.5) * er * 1.1, p);
      const ay = lerp(startY, cy + (seeded(i * 3.3) - 0.5) * er * 1.1, p);

      // Fiery streak tail
      const tail = ctx.createLinearGradient(ax, ay, ax + 55, ay - (startY - cy) * 0.15);
      tail.addColorStop(0, 'rgba(251,146,60,0.9)');
      tail.addColorStop(1, 'rgba(239,68,68,0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(ax + 54, ay + (startY - cy) * 0.14);
      ctx.stroke();

      ctx.fillStyle = '#78716c';
      ctx.beginPath();
      ctx.arc(ax, ay, 5 + (i % 4) * 3, 0, Math.PI * 2);
      ctx.fill();

      // Glowing impact shockwave when nearing Earth
      if (p > 0.88) {
        const imp = (p - 0.88) / 0.12;
        ctx.strokeStyle = `rgba(254,240,138,${(1 - imp).toFixed(2)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ax, ay, imp * 38, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    drawLabel(ctx, 'БЕЗ ГРАВИТАЦИОННИЯ ЩИТ НА ЮПИТЕР', cx, h * 0.15, '#fca5a5', 17);
    drawLabel(ctx, 'Астероиди бомбардират Земята', ex, cy + er + 36, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Космическа бомбардировка');
  } else {
    // Harmonious Solar System with glowing elliptical orbits & habitable zone
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.5, '#071429'], [1, '#0c2340']]);
    drawStarfield(ctx, w, h, time, 180, 0.94, 1);

    // Subtle green habitable zone band around Earth's orbit
    ctx.strokeStyle = 'rgba(52,211,153,0.18)';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, minD * 0.34, minD * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawSunWithRays(ctx, cx, cy, minD * 0.085, time, '#fde047', 0.65);

    const planets: { name: string; rx: number; ry: number; speed: number; r: number; col: string; ring?: boolean; earth?: boolean }[] = [
      { name: 'Меркурий', rx: 0.15, ry: 0.072, speed: 1.05, r: 5.5, col: '#cbd5e1' },
      { name: 'Венера', rx: 0.24, ry: 0.112, speed: 0.78, r: 8.5, col: '#f59e0b' },
      { name: 'Земя', rx: 0.34, ry: 0.16, speed: 0.56, r: 12, col: '#38bdf8', earth: true },
      { name: 'Марс', rx: 0.44, ry: 0.205, speed: 0.44, r: 7.5, col: '#ef4444' },
      { name: 'Юпитер', rx: 0.57, ry: 0.268, speed: 0.28, r: 22, col: '#d97706' },
      { name: 'Сатурн', rx: 0.71, ry: 0.33, speed: 0.2, r: 17, col: '#eab308', ring: true },
    ];

    for (let i = 0; i < planets.length; i++) {
      const p = planets[i];
      const rx = minD * p.rx;
      const ry = minD * p.ry;
      ctx.strokeStyle = p.earth ? 'rgba(52,211,153,0.75)' : 'rgba(148,163,184,0.32)';
      ctx.lineWidth = p.earth ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();

      const a = time * p.speed + i * 1.15;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;

      if (p.earth) {
        drawGlowOrb(ctx, px, py, p.r * 2.5, 'rgba(52,211,153,0.5)', 'rgba(0,0,0,0)');
        drawEarthGlobe(ctx, px, py, p.r, time * 2, (23.5 * Math.PI) / 180, false);
        // Moon orbiting Earth
        const ma = time * 2.6;
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(px + Math.cos(ma) * 20, py + Math.sin(ma) * 12, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        if (p.ring) {
          ctx.strokeStyle = 'rgba(253,224,71,0.65)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(px, py, p.r * 1.85, p.r * 0.55, -0.25, 0, Math.PI * 2);
          ctx.stroke();
        }
        const pg = ctx.createRadialGradient(px - p.r * 0.3, py - p.r * 0.3, p.r * 0.1, px, py, p.r);
        pg.addColorStop(0, '#fef9c3');
        pg.addColorStop(0.5, p.col);
        pg.addColorStop(1, '#1e293b');
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!isTitle) {
        drawLabel(ctx, p.name, px, py - p.r - 12, p.earth ? '#6ee7b7' : '#e2e8f0', p.earth ? 13 : 11);
      }
    }

    if (!isTitle) {
      drawSparkleOverlay(ctx, w, h, time);
      drawLabel(ctx, 'ХАРМОНИЧНА СЛЪНЧЕВА СИСТЕМА: Обитаема зона (150 млн. км)', cx, h * 0.12, '#6ee7b7', 16);
    }
  }
}

// 8.2 Форма и размери на Земята (activeEffectId: s8_shape_cube | s8_shape_disc | s8_shape_giant | s8_shape_tiny | s8_shape_geoid)
export function renderS8Motion({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_shape_disc' : state.stageIndex === 1 ? 's8_shape_cube' : state.stageIndex === 2 ? 's8_shape_giant' : 's8_shape_geoid');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#071429'], [1, '#0c2340']]);
  drawStarfield(ctx, w, h, time, 160, 0.92, 1);

  const cx = w * 0.5;
  const cy = h * 0.46;
  const minD = Math.min(w, h);

  if (eff === 's8_shape_disc') {
    for (const side of [-1, 1]) {
      const edgeX = cx + side * 190;
      const wfGrad = ctx.createLinearGradient(edgeX, cy, edgeX + side * 42, h);
      wfGrad.addColorStop(0, 'rgba(125,211,252,0.96)');
      wfGrad.addColorStop(0.5, 'rgba(14,165,233,0.7)');
      wfGrad.addColorStop(1, 'rgba(56,189,248,0)');
      ctx.fillStyle = wfGrad;
      ctx.beginPath();
      ctx.moveTo(edgeX - side * 18, cy);
      ctx.quadraticCurveTo(edgeX + side * 18, cy + 52, edgeX + side * 24, cy + 310);
      ctx.lineTo(edgeX + side * 56, cy + 310);
      ctx.quadraticCurveTo(edgeX + side * 44, cy + 44, edgeX + side * 8, cy);
      ctx.closePath();
      ctx.fill();
    }
    const crustGrad = ctx.createLinearGradient(cx - 200, cy, cx + 200, cy + 62);
    crustGrad.addColorStop(0, '#334155');
    crustGrad.addColorStop(0.5, '#64748b');
    crustGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = crustGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 38, 198, 42, 0, 0, Math.PI);
    ctx.lineTo(cx - 198, cy);
    ctx.lineTo(cx + 198, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 198, 42, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 4, 168, 29, 0, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 36; i++) {
      const p = (time * (0.65 + seeded(i) * 0.5) + seeded(i * 2.1)) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      ctx.fillStyle = `rgba(186,230,253,${((1 - p) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(cx + side * (186 + p * 54), cy + p * 290, 2.5 + p * 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'ПЛОСЪК ДИСК: океаните изтичат в космоса', cx, cy - 92, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Критична загуба на океаните');
  } else if (eff === 's8_shape_cube') {
    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.rotate(Math.sin(time * 0.7) * 0.045);
    const S = 104;
    const dx = 66;
    const dy = -48;

    // Top face
    ctx.beginPath();
    ctx.moveTo(-S, -S); ctx.lineTo(-S + dx, -S + dy); ctx.lineTo(S + dx, -S + dy); ctx.lineTo(S, -S);
    ctx.closePath();
    ctx.fillStyle = '#22c55e';
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(dx * 0.5, -S + dy * 0.5, 52, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Front face
    ctx.fillStyle = '#15803d';
    ctx.fillRect(-S, -S, S * 2, S * 2);
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    // Right face
    ctx.beginPath();
    ctx.moveTo(S, -S); ctx.lineTo(S + dx, -S + dy); ctx.lineTo(S + dx, S + dy); ctx.lineTo(S, S);
    ctx.closePath();
    ctx.fillStyle = '#115e59';
    ctx.fill();

    // Water cascading down front edge
    for (let i = 0; i < 20; i++) {
      const p = (time * 0.9 + seeded(i * 3.4)) % 1;
      const wx = -65 + (i % 6) * 26;
      const wy = -S + p * (S * 2.5);
      ctx.fillStyle = `rgba(125,211,252,${((1 - p) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(wx, wy, 4 + p * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(186,230,253,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-S, -S); ctx.lineTo(S, -S); ctx.lineTo(S + dx, -S + dy);
    ctx.moveTo(S, -S); ctx.lineTo(S, S);
    ctx.stroke();
    ctx.restore();

    drawLabel(ctx, 'КУБ: водата се стича по ръбовете и се събира в центъра', cx, cy - 165, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Неравномерна гравитация');
  } else if (eff === 's8_shape_giant') {
    // Giant swollen Earth pulling in and swallowing the Moon!
    const gr = minD * 0.36;
    drawGlowOrb(ctx, cx, cy, gr * 1.45, 'rgba(244,63,94,0.3)', 'rgba(2,6,23,0)');
    drawEarthGlobe(ctx, cx, cy, gr, time * 0.55, 0.25, true);

    // Moon spiraling inward right into the edge of the giant planet
    const moonDist = gr * (0.98 + Math.sin(time * 2) * 0.08);
    const ma = -0.35 + Math.sin(time * 0.7) * 0.2;
    const mx = cx + Math.cos(ma) * moonDist;
    const my = cy + Math.sin(ma) * moonDist;
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251,146,60,0.9)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(mx, my, 28 + Math.sin(time * 6) * 4, 0, Math.PI * 2);
    ctx.stroke();

    drawLabel(ctx, 'ГИГАНТСКИ РАДИУС: Земята поглъща Луната', cx, h * 0.12, '#fca5a5', 17);
    drawLabel(ctx, 'Огромната гравитация смачква атмосферата', cx, h * 0.88, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Гравитационен колапс');
  } else if (eff === 's8_shape_tiny') {
    // Tiny asteroid-sized Earth losing its blue atmosphere into deep space
    const tr = minD * 0.065;
    for (let i = 0; i < 28; i++) {
      const p = (time * (0.5 + seeded(i) * 0.4) + seeded(i * 4.1)) % 1;
      const a = seeded(i * 9.3) * Math.PI * 2;
      const ax = cx + Math.cos(a) * (tr + p * 185);
      const ay = cy + Math.sin(a) * (tr + p * 150);
      ctx.fillStyle = `rgba(125,211,252,${((1 - p) * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ax, ay, 3 + p * 9, 0, Math.PI * 2);
      ctx.fill();
    }
    drawEarthGlobe(ctx, cx, cy, tr, time * 1.6, 0.2, false);
    drawLabel(ctx, 'МАЛЪК РАДИУС: атмосферата излита в космоса', cx, cy - 110, '#fca5a5', 16);
    drawLabel(ctx, 'Слабата гравитация не може да задържи въздуха', cx, cy + 120, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Загуба на атмосферата');
  } else {
    // True Geoid with glowing holographic laser measurement lines: 6378 km & 6357 km
    const r = Math.min(138, minD * 0.23);
    drawEarthGlobe(ctx, cx, cy, r, time, (23.5 * Math.PI) / 180, true);
    drawGeoidHologramOverlay(ctx, cx, cy, r, time, state.revealActive ? state.revealProgress : 1);

    // Laser equatorial radius line (6378 km)
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r * 1.06, cy);
    ctx.stroke();

    // Laser polar radius line (6357 km)
    ctx.strokeStyle = '#34d399';
    ctx.shadowColor = '#34d399';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - r * 0.96);
    ctx.stroke();
    ctx.restore();

    drawLabel(ctx, 'Екваториален: 6378 км', cx + r + 88, cy, '#38bdf8', 14);
    drawLabel(ctx, 'Полярен: 6357 км', cx, cy - r - 24, '#6ee7b7', 14);
    drawLabel(ctx, 'ГЕОИД · Разлика: 21 км · Обиколка: 40 075 км', cx, cy + r + 42, '#86efac', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.3 Околоосно въртене на Земята (activeEffectId: s8_rot_stop | s8_rot_fast | s8_rot_reverse | s8_rot_ok)
export function renderS8Spheres({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_rot_stop' : state.stageIndex === 1 ? 's8_rot_fast' : 's8_rot_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#071429'], [1, '#0c2340']]);
  drawStarfield(ctx, w, h, time, 150, 0.85, 1);

  const cx = w * 0.5;
  const cy = h * 0.47;
  const r = Math.min(138, Math.min(w, h) * 0.22);

  if (eff === 's8_rot_stop') {
    // Sunlit left half scorches red, dark right half freezes white-blue
    drawSunWithRays(ctx, w * 0.14, cy, 52, time, '#fb923c', 0.72);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.closePath();
    ctx.fillStyle = '#ea580c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fillStyle = '#0c4a6e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    ctx.restore();

    drawLabel(ctx, 'ДНЕВНА ПОЛОВИНА: +120°C (пепел)', cx - r - 18, cy, '#fdba74', 13, 'right');
    drawLabel(ctx, 'НОЩНА ПОЛОВИНА: -100°C (лед)', cx + r + 18, cy, '#bae6fd', 13, 'left');
    drawLabel(ctx, 'СПРЯЛО ВЪРТЕНЕ: вечен ден и вечна нощ', cx, h * 0.14, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Край на денонощния цикъл');
  } else if (eff === 's8_rot_fast') {
    // 10x faster spin: severely oblate bulging equator + super hurricanes
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1.36, 0.74);
    drawEarthGlobe(ctx, 0, 0, r, time * 8.5, 0, true);
    ctx.strokeStyle = 'rgba(248,250,252,0.75)';
    ctx.lineWidth = 5;
    for (let i = -2; i <= 2; i++) {
      const off = ((time * 16 + i * 35) % (r * 1.4)) - r * 0.7;
      ctx.beginPath();
      ctx.arc(off, i * 24, 16, 0, Math.PI * 1.65);
      ctx.stroke();
    }
    ctx.restore();
    drawLabel(ctx, '10x ПО-БЪРЗО ВЪРТЕНЕ: екваторът се издува', cx, h * 0.14, '#fca5a5', 17);
    drawLabel(ctx, 'Супер-урагани разкъсват атмосферата', cx, cy + r + 26, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Ураганни ветрове 1500 км/ч');
  } else if (eff === 's8_rot_reverse') {
    // Reverse rotation: Sun rises from the WEST!
    drawSunWithRays(ctx, w * 0.85, cy, 48, time, '#fde047', 0.65);
    drawEarthGlobe(ctx, cx, cy, r, -time * 1.8, (23.5 * Math.PI) / 180, true);
    drawCurvedArrow(ctx, cx + r * 0.8, cy - r * 1.08, cx, cy - r * 1.28, cx - r * 0.8, cy - r * 1.08, '#fb7185', 4, time * 58);
    drawLabel(ctx, 'ОБРАТНО ВЪРТЕНЕ: Слънцето изгрява от ЗАПАД', cx, h * 0.14, '#fca5a5', 16);
    drawLabel(ctx, 'Посоката на ветровете и теченията се обръща', cx, cy + r + 38, '#fecaca', 14);
    drawCryingOverlay(ctx, w, h, time, 'Обърнато денонощие');
  } else {
    // Correct 24h West->East rotation with smooth day/night terminator, glowing city lights & Coriolis deflection
    drawSunWithRays(ctx, w * 0.14, cy, 50, time, '#fde047', 0.62);
    drawEarthGlobe(ctx, cx, cy, r, time, (23.5 * Math.PI) / 180, true);

    // Night hemisphere shadow with golden glowing city lights
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(2,6,23,0.68)';
    ctx.beginPath();
    ctx.rect(cx, cy - r, r, r * 2);
    ctx.fill();
    for (let i = 0; i < 34; i++) {
      const lx = cx + 10 + seeded(i * 4.7) * (r - 18);
      const ly = cy - r * 0.72 + seeded(i * 8.1) * (r * 1.44);
      const tw = 0.55 + 0.45 * Math.sin(time * 3 + i);
      ctx.fillStyle = `rgba(253,224,71,${tw.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 2.1 + (i % 2) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Coriolis curved deflection arcs
    drawCurvedArrow(ctx, cx - r * 0.75, cy - r * 0.55, cx - r * 0.25, cy - r * 0.28, cx + r * 0.05, cy - r * 0.05, '#38bdf8', 3, time * 42);
    drawCurvedArrow(ctx, cx - r * 0.75, cy + r * 0.55, cx - r * 0.25, cy + r * 0.28, cx + r * 0.05, cy + r * 0.05, '#34d399', 3, time * 42);
    drawCurvedArrow(ctx, cx - r * 0.75, cy - r * 1.12, cx, cy - r * 1.32, cx + r * 0.75, cy - r * 1.12, '#6ee7b7', 3.5, time * 48);

    drawLabel(ctx, 'ЗАПАД -> ИЗТОК · 24 ч. · Ден/Нощ и Кориолис', cx, h * 0.14, '#86efac', 16);
    drawLabel(ctx, 'Градски светлини в нощното полукълбо', cx + r + 14, cy + r * 0.35, '#fde047', 12, 'left');
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.4 Орбитално движение и сезони (activeEffectId: s8_orb_tilt0 | s8_orb_tilt90 | s8_orb_tilt235)
export function renderS8Atmosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_orb_tilt0' : state.stageIndex === 1 ? 's8_orb_tilt90' : 's8_orb_tilt235');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.5, '#071329'], [1, '#0c1f3d']]);
  drawStarfield(ctx, w, h, time, 150, 0.9, 1);

  const cx = w * 0.5;
  const cy = h * 0.48;
  const rx = Math.min(310, w * 0.32);
  const ry = Math.min(130, h * 0.2);

  ctx.strokeStyle = 'rgba(56,189,248,0.38)';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  drawSunWithRays(ctx, cx, cy, 48, time, '#fde047', 0.65);

  if (eff === 's8_orb_tilt0') {
    const a = time * 0.5;
    const ex = cx + Math.cos(a) * rx;
    const ey = cy + Math.sin(a) * ry;
    drawEarthGlobe(ctx, ex, ey, 56, time * 1.4, 0, true);
    // Vertical axis line
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ex, ey - 76); ctx.lineTo(ex, ey + 76); ctx.stroke();
    // Icy caps
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath(); ctx.arc(ex, ey - 46, 22, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex, ey + 46, 22, 0, Math.PI * 2); ctx.fill();

    drawLabel(ctx, 'НАКЛОН 0°: няма сезони · вечно заледени полюси', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Без смяна на сезоните');
  } else if (eff === 's8_orb_tilt90') {
    const ex = cx + rx * 0.85;
    const ey = cy;
    drawEarthGlobe(ctx, ex, ey, 62, time * 1.2, Math.PI / 2, true);
    // Solar roasting beam hitting North Pole directly
    const beam = ctx.createLinearGradient(cx + 42, cy, ex - 45, ey);
    beam.addColorStop(0, 'rgba(253,224,71,0.55)');
    beam.addColorStop(1, 'rgba(249,115,22,0.18)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx + 30, cy - 32); ctx.lineTo(ex - 15, ey - 60); ctx.lineTo(ex - 15, ey + 60); ctx.lineTo(cx + 30, cy + 32);
    ctx.closePath();
    ctx.fill();

    drawLabel(ctx, 'НАКЛОН 90°: единият полюс прегаря 6 месеца под Слънцето', cx, h * 0.14, '#fca5a5', 16);
    drawLabel(ctx, '6 мес. жега', ex - 68, ey - 72, '#fdba74', 13);
    drawLabel(ctx, '6 мес. мрак', ex + 68, ey + 72, '#bae6fd', 13);
    drawCryingOverlay(ctx, w, h, time, 'Екстремен наклон на оста');
  } else {
    // 23.5 deg orbital seasons showing all 4 key equinox & solstice points with glowing rays
    const tilt = (23.5 * Math.PI) / 180;
    const pts: [number, string, string][] = [
      [0, '21 юни (Лято)', '#fde047'],
      [Math.PI * 0.5, '23 септ. (Есен)', '#fdba74'],
      [Math.PI, '21 дек. (Зима)', '#bae6fd'],
      [Math.PI * 1.5, '21 март (Пролет)', '#86efac'],
    ];
    for (const [ang, lbl, col] of pts) {
      const ex = cx + Math.cos(ang) * rx;
      const ey = cy + Math.sin(ang) * ry;
      ctx.strokeStyle = `${col}55`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
      drawEarthGlobe(ctx, ex, ey, 34, time * 1.2, tilt, true);
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ex - Math.sin(tilt) * 46, ey - Math.cos(tilt) * 46);
      ctx.lineTo(ex + Math.sin(tilt) * 46, ey + Math.cos(tilt) * 46);
      ctx.stroke();
      drawLabel(ctx, lbl, ex, ey + (ang === Math.PI * 1.5 ? -54 : 54), col, 12);
    }
    drawLabel(ctx, 'НАКЛОН 23,5°: равноденствия и слънцестоения', cx, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.5 Атмосфера и озонов слой (activeEffectId: s8_atm_uv | s8_atm_co2 | s8_atm_meteors | s8_atm_balanced)
export function renderS8Heat({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_atm_uv' : state.stageIndex === 1 ? 's8_atm_co2' : state.stageIndex === 2 ? 's8_atm_meteors' : 's8_atm_balanced');

  if (eff === 's8_atm_uv') {
    drawSkyGradient(ctx, w, h, [[0, '#2e1065'], [0.5, '#581c87'], [1, '#7f1d1d']]);
    drawMountainRange(ctx, w, h * 0.88, h * 0.22, 2.0, '#7c2d12', '#450a0a', 0, h);
    // Piercing purple/magenta UV beams slicing through fractured ozone gap
    ctx.strokeStyle = 'rgba(216,180,254,0.4)';
    ctx.setLineDash([14, 24]);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, h * 0.44); ctx.lineTo(w, h * 0.44); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 10; i++) {
      const bx = w * (0.1 + i * 0.088);
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(time * 4 + i));
      ctx.strokeStyle = `rgba(232,121,249,${pulse.toFixed(2)})`;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(bx - 30, 0);
      ctx.lineTo(bx + 18, h * 0.82);
      ctx.stroke();
      drawGlowOrb(ctx, bx + 18, h * 0.82, 26, 'rgba(249,115,22,0.8)', 'rgba(232,121,249,0)');
    }
    drawLabel(ctx, 'УНИЩОЖЕН ОЗОНОВ СЛОЙ: UV лъчи изгарят повърхността', w * 0.5, h * 0.16, '#f5d0fe', 16);
    drawCryingOverlay(ctx, w, h, time, 'Опасна UV радиация');
  } else if (eff === 's8_atm_co2') {
    drawSkyGradient(ctx, w, h, [[0, '#450a0a'], [0.55, '#9a3412'], [1, '#b45309']]);
    drawSunWithRays(ctx, w * 0.16, h * 0.18, 44, time, '#fbbf24', 0.6);
    // Heavy crimson CO2 dome trapping bounced heat rays
    ctx.strokeStyle = 'rgba(248,113,113,0.85)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.4);
    ctx.quadraticCurveTo(w * 0.5, h * 0.28, w, h * 0.4);
    ctx.stroke();
    // Melting glaciers into rising sea
    drawMountainRange(ctx, w * 0.72, h * 0.84, h * 0.28, 1.8, '#94a3b8', '#78350f', 0.16, h);
    drawLayeredWaves(ctx, w, h, h * 0.78, time, ['#f97316', '#dc2626'], 9, 1.8);
    // Trapped heat reflection arrows
    for (let i = 0; i < 4; i++) {
      const rx = w * (0.2 + i * 0.2);
      drawCurvedArrow(ctx, rx, h * 0.74, rx + 25, h * 0.46, rx + 65, h * 0.74, '#fca5a5', 3.5, time * 55 + i * 12);
    }
    drawLabel(ctx, '10x ПОВЕЧЕ CO2: червен парников ефект и топене на ледниците', w * 0.5, h * 0.14, '#fecaca', 16);
    drawCryingOverlay(ctx, w, h, time, 'Глобално прегряване');
  } else if (eff === 's8_atm_meteors') {
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.7, '#0f172a'], [1, '#1e293b']]);
    drawStarfield(ctx, w, h, time, 180, 0.9, 1);
    drawMountainRange(ctx, w, h * 0.86, h * 0.22, 2.0, '#475569', '#1e293b', 0, h);
    for (let i = 0; i < 9; i++) {
      const p = (time * (0.75 + seeded(i) * 0.5) + seeded(i * 3.1)) % 1;
      const sx = w * (0.12 + seeded(i * 5) * 0.8);
      const ex = sx - 130;
      const mx = lerp(sx, ex, p);
      const my = lerp(0, h * 0.82, p);
      ctx.strokeStyle = 'rgba(251,146,60,0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 42, my - 56); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(mx, my, 7, 0, Math.PI * 2); ctx.fill();
      if (p > 0.86) {
        drawGlowOrb(ctx, ex, h * 0.82, 42 * (p - 0.86) * 7, 'rgba(251,191,36,0.9)', 'rgba(239,68,68,0)');
      }
    }
    drawLabel(ctx, 'ИЗТЪНЕНА АТМОСФЕРА: метеорити удрят повърхността', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Без мезосферен щит');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.4, '#1e3a8a'], [0.75, '#0284c7'], [1, '#7dd3fc']]);
    drawAuroraBand(ctx, w, h * 0.18, 68, time);
    const layers: [string, number, string][] = [
      ['Термосфера (80–500 км) · Полярно сияние', 0.2, '#a78bfa'],
      ['Мезосфера (50–80 км) · Изгарят метеори', 0.36, '#7dd3fc'],
      ['Стратосфера (12–50 км) · Озонов щит O3 (20–30 км)', 0.53, '#34d399'],
      ['Тропосфера (0–12 км) · Облаци и време', 0.72, '#fef08a'],
    ];
    for (const [text, yf, col] of layers) {
      ctx.strokeStyle = `${col}99`;
      ctx.lineWidth = text.includes('Озонов') ? 6 : 2;
      ctx.beginPath();
      ctx.moveTo(0, h * yf);
      ctx.quadraticCurveTo(w * 0.5, h * (yf - 0.045), w, h * yf);
      ctx.stroke();
      drawLabel(ctx, text, w * 0.5, h * yf - 16, col, 14);
    }
    drawLabel(ctx, 'ЗАЩИТНА АТМОСФЕРА: 78% N2 · 21% O2 · 1% други', w * 0.5, h * 0.09, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.6 Ветрове и циклони (activeEffectId: s8_wind_chaos | s8_wind_nocor | s8_wind_high | s8_wind_cyclone | s8_wind_ok)
export function renderS8WaterCycle({ ctx, w, h, time, state, isTitle }: SceneRenderCtx): void {
  const eff = isTitle ? 's8_wind_cyclone' : state.activeEffectId || (state.stageIndex === 0 ? 's8_wind_chaos' : 's8_wind_cyclone');
  const cx = w * 0.5;
  const cy = h * 0.48;

  if (eff === 's8_wind_chaos' || eff === 's8_wind_nocor') {
    drawSkyGradient(ctx, w, h, [[0, '#450a0a'], [1, '#1e293b']]);
    drawEarthGlobe(ctx, cx, cy, Math.min(w, h) * 0.2, time * 0.5, 0, true);
    for (let i = 0; i < 8; i++) {
      const x1 = w * seeded(i * 3.2);
      const y1 = h * (0.25 + seeded(i * 5.1) * 0.5);
      const x2 = x1 + Math.cos(time * 3 + i) * 160;
      const y2 = y1 + Math.sin(time * 4 + i) * 110;
      drawCurvedArrow(ctx, x1, y1, (x1 + x2) * 0.5 + 30, (y1 + y2) * 0.5 - 30, x2, y2, i % 2 === 0 ? '#fb7185' : '#94a3b8', 3.5, time * 68);
    }
    drawLabel(ctx, 'ГРЕШНА ПОСОКА НА НАЛЯГАНЕТО: хаотични ветрове', cx, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Сблъскващи се вихри');
  } else if (eff === 's8_wind_high') {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [0.6, '#38bdf8'], [1, '#fef3c7']]);
    drawSunWithRays(ctx, cx, cy, 56, time, '#fde047', 0.65);
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + time * 0.5;
      const sx = cx + Math.cos(a) * 62;
      const sy = cy + Math.sin(a) * 62;
      const ex = cx + Math.cos(a - 0.55) * 195;
      const ey = cy + Math.sin(a - 0.55) * 145;
      drawCurvedArrow(ctx, sx, sy, (sx + ex) * 0.5, (sy + ey) * 0.5 - 24, ex, ey, '#fde68a', 3.2, time * 42);
    }
    drawLabel(ctx, 'АНТИЦИКЛОН (В): ясно време · низходящ въздух', cx, h * 0.14, '#fef08a', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    // Detailed 2D counterclockwise Northern Hemisphere cyclone!
    drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#072a45'], [1, '#0c4a6e']]);
    drawGlowOrb(ctx, cx, cy, Math.min(w, h) * 0.36, 'rgba(56,189,248,0.28)', 'rgba(2,6,23,0)');

    // Swirling counterclockwise cloud spiral arms
    ctx.save();
    ctx.translate(cx, cy);
    for (let arm = 0; arm < 5; arm++) {
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(224,242,254,0.82)' : 'rgba(56,189,248,0.65)';
      ctx.lineWidth = 10 - arm;
      ctx.beginPath();
      for (let s = 0; s < 32; s++) {
        const t = s / 31;
        const rad = 26 + t * Math.min(w, h) * 0.28;
        // Counterclockwise spin (negative angle progression with time)
        const ang = arm * ((Math.PI * 2) / 5) - time * 1.15 - t * 2.5;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad * 0.72;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    // Calm low-pressure eye
    ctx.fillStyle = '#0c4a6e';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    drawLabel(ctx, 'Н', cx, cy, '#fef08a', 20);
    // Inward counterclockwise flow arrows
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI * 0.5) - time * 0.6;
      const sx = cx + Math.cos(a) * 195;
      const sy = cy + Math.sin(a) * 140;
      const ex = cx + Math.cos(a - 0.65) * 90;
      const ey = cy + Math.sin(a - 0.65) * 68;
      drawCurvedArrow(ctx, sx, sy, (sx + ex) * 0.5 - Math.sin(a) * 28, (sy + ey) * 0.5 + Math.cos(a) * 20, ex, ey, '#34d399', 3.5, time * 55);
    }

    if (!isTitle) {
      drawLabel(ctx, 'ЦИКЛОН (Сев. полукълбо): обратно на часовниковата стрелка', cx, h * 0.13, '#86efac', 16);
      drawLabel(ctx, 'Топлият въздух се издига и образува спирални облаци', cx, h * 0.87, '#bae6fd', 14);
      drawSparkleOverlay(ctx, w, h, time);
    }
  }
}

// 8.7 Воден кръговрат и валежи (activeEffectId: s8_water_dry | s8_water_hail | s8_water_cycle_ok)
export function renderS8Winds({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_water_dry' : state.stageIndex === 1 ? 's8_water_hail' : 's8_water_cycle_ok');

  if (eff === 's8_water_dry') {
    drawSkyGradient(ctx, w, h, [[0, '#7c2d12'], [0.6, '#d97706'], [1, '#fef08a']]);
    drawSunWithRays(ctx, w * 0.22, h * 0.22, 62, time, '#fef08a', 0.8);
    drawMountainRange(ctx, w * 0.72, h * 0.84, h * 0.34, 1.9, '#92400e', '#78350f', 0, h);
    drawLayeredWaves(ctx, w, h, h * 0.78, time, ['#f59e0b', '#b45309'], 7, 1.1);
    for (let i = 0; i < 24; i++) {
      const p = (time * 0.5 + seeded(i * 3)) % 1;
      ctx.fillStyle = `rgba(254,243,199,${((1 - p) * 0.5).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w * (0.08 + seeded(i * 7) * 0.4), lerp(h * 0.76, h * 0.08, p), 8 + p * 16, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'БЕЗ КОНДЕНЗАЦИЯ: парата изчезва без облаци и дъжд', w * 0.5, h * 0.14, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Тежка суша над сушата');
  } else if (eff === 's8_water_hail') {
    drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [0.5, '#1e293b'], [1, '#334155']]);
    drawMountainRange(ctx, w * 0.72, h * 0.84, h * 0.36, 1.8, '#475569', '#1e293b', 0.3, h);
    drawLayeredWaves(ctx, w, h, h * 0.78, time, ['#0284c7', '#0369a1'], 10, 1.8);
    drawStylizedCloud(ctx, w * 0.5, h * 0.24, 1.4, 0.9, 0.98);
    // Giant hailstones slamming down
    for (let i = 0; i < 16; i++) {
      const p = (time * (0.95 + seeded(i) * 0.5) + seeded(i * 3.8)) % 1;
      const hx = w * (0.22 + seeded(i * 6.5) * 0.56);
      const hy = lerp(h * 0.28, h * 0.78, p);
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(hx, hy, 12 + (i % 3) * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawLabel(ctx, 'ГРЕШНА ТЕМПЕРАТУРА: парата замръзва в едра градушка', w * 0.5, h * 0.13, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Буря с градушка');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#075985'], [0.52, '#0284c7'], [1, '#bae6fd']]);
    drawSunWithRays(ctx, w * 0.16, h * 0.22, 50, time, '#fde047', 0.62);
    drawMountainRange(ctx, w * 0.78, h * 0.84, h * 0.42, 1.7, '#475569', '#15803d', 0.45, h);
    drawLayeredWaves(ctx, w, h, h * 0.76, time, ['#0ea5e9', '#0284c7', '#0369a1'], 10, 1.4);

    // Rising blue water droplets from ocean
    drawCurvedArrow(ctx, w * 0.22, h * 0.72, w * 0.26, h * 0.44, w * 0.36, h * 0.28, 'rgba(186,230,253,0.85)', 3.5, time * 42);
    for (let i = 0; i < 20; i++) {
      const p = (time * 0.45 + seeded(i * 4.1)) % 1;
      ctx.fillStyle = `rgba(125,211,252,${((1 - p) * 0.85).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(w * (0.14 + seeded(i * 5.2) * 0.25), lerp(h * 0.74, h * 0.3, p), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cumulonimbus relief cloud + crisp lightning bolt
    drawStylizedCloud(ctx, w * 0.42, h * 0.24, 1.0, 0.08, 0.96);
    drawStylizedCloud(ctx, w * 0.7, h * 0.23, 1.25, 0.55, 0.98);
    if (Math.sin(time * 7) > 0.72) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.29);
      ctx.lineTo(w * 0.69, h * 0.42);
      ctx.lineTo(w * 0.74, h * 0.44);
      ctx.lineTo(w * 0.7, h * 0.58);
      ctx.stroke();
    }
    // Rain pouring onto mountains
    for (let i = 0; i < 58; i++) {
      const p = (time * 0.95 + seeded(i * 4.2)) % 1;
      const rx = w * (0.58 + seeded(i * 6.1) * 0.28);
      const ry = lerp(h * 0.3, h * 0.75, p);
      ctx.strokeStyle = 'rgba(186,230,253,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 12); ctx.stroke();
    }
    drawLabel(ctx, '1. Изпарение', w * 0.16, h * 0.48, '#bae6fd', 14);
    drawLabel(ctx, '2. Кондензация', w * 0.52, h * 0.11, '#f8fafc', 14);
    drawLabel(ctx, '3. Купесто-дъждовни облаци и валеж', w * 0.78, h * 0.48, '#86efac', 14);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.8 Климатични пояси (activeEffectId: s8_clim_swapped | s8_clim_july_snow | s8_clim_zones)
export function renderS8Climate({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_clim_swapped' : 's8_clim_zones');
  const cx = w * 0.5;
  const cy = h * 0.48;
  const r = Math.min(156, Math.min(w, h) * 0.26);

  if (eff === 's8_clim_july_snow') {
    drawSkyGradient(ctx, w, h, [[0, '#1e293b'], [1, '#94a3b8']]);
    drawLayeredWaves(ctx, w, h, h * 0.74, time, ['#cbd5e1', '#64748b'], 9, 1.5);
    for (let i = 0; i < 80; i++) {
      const p = (time * 0.4 + seeded(i * 3)) % 1;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(w * seeded(i * 7), p * h * 0.8, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    drawLabel(ctx, 'ОБЪРНАТИ СЕЗОНИ: сняг във Варна през юли (-12°C)', cx, h * 0.22, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Климатична аномалия');
    return;
  }

  drawSkyGradient(ctx, w, h, [[0, '#020617'], [0.55, '#071429'], [1, '#0c2340']]);
  drawStarfield(ctx, w, h, time, 140, 0.85, 1);

  if (eff === 's8_clim_swapped') {
    // Swapped globe: Sahara buried in snow & equator dried out!
    drawEarthGlobe(ctx, cx, cy, r, time * 0.4, (23.5 * Math.PI) / 180, true);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    // Snow covering northern Sahara belt
    ctx.fillStyle = 'rgba(240,249,255,0.88)';
    ctx.fillRect(cx - r, cy - r * 0.56, r * 2, r * 0.34);
    // Dry cracked desert over the equator
    ctx.fillStyle = 'rgba(217,119,6,0.85)';
    ctx.fillRect(cx - r, cy - r * 0.16, r * 2, r * 0.32);
    ctx.restore();

    drawLabel(ctx, 'Сахара под сняг (-18°C)', cx - r - 18, cy - r * 0.38, '#e0f2fe', 13, 'right');
    drawLabel(ctx, 'Пресушен екватор (+48°C)', cx + r + 18, cy, '#fde68a', 13, 'left');
    drawLabel(ctx, 'ОБЪРНАТИ КЛИМАТИЧНИ ПОЯСИ', cx, h * 0.13, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Нарушена географска ширина');
  } else {
    // 2.5D globe with 4 crisp illuminated climate belts, temps & vegetation icons
    drawEarthGlobe(ctx, cx, cy, r, time * 0.35, (23.5 * Math.PI) / 180, true);
    const bands: [number, number, string, string, string][] = [
      [-1.0, -0.62, 'rgba(186,230,253,0.52)', 'Полярен · -18°C · Лед и тундра', '#e0f2fe'],
      [-0.62, -0.32, 'rgba(52,211,153,0.42)', 'Умерен · +14°C · Широколистни гори', '#86efac'],
      [-0.32, -0.1, 'rgba(251,191,36,0.45)', 'Тропичен · +34°C · Пустини и савани', '#fde047'],
      [-0.1, 0.18, 'rgba(16,185,129,0.5)', 'Екваториален · +27°C · Влажни гори', '#34d399'],
    ];

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    for (const [y1, y2, fill] of bands) {
      ctx.fillStyle = fill;
      ctx.fillRect(cx - r, cy + y1 * r, r * 2, (y2 - y1) * r);
    }
    ctx.restore();

    for (const [y1, y2, , lbl, col] of bands) {
      const ly = cy + ((y1 + y2) * 0.5) * r;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.85, ly);
      ctx.lineTo(cx + r + 24, ly);
      ctx.stroke();
      drawLabel(ctx, lbl, cx + r + 32, ly, col, 13, 'left');
    }

    // Small pine icon beside temperate belt
    drawPineTree(ctx, cx - r - 38, cy - r * 0.42, 0.48, 0, 1);

    drawLabel(ctx, 'КЛИМАТИЧНИ ПОЯСИ ПО ГЕОГРАФСКА ШИРИНА', cx, h * 0.12, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.9 Световен океан и соленост (activeEffectId: s8_ocean_crystal | s8_ocean_fresh | s8_ocean_acid | s8_ocean_ok)
export function renderS8OceanSalt({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_ocean_crystal' : 's8_ocean_ok');

  if (eff === 's8_ocean_crystal') {
    drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [1, '#e2e8f0']]);
    drawLayeredWaves(ctx, w, h, h * 0.62, 0, ['#f8fafc', '#e2e8f0', '#cbd5e1'], 3, 1.4);
    for (let i = 0; i < 16; i++) {
      const kx = w * (0.06 + i * 0.06);
      const ky = h * (0.64 + (i % 3) * 0.08);
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.moveTo(kx, ky - 28); ctx.lineTo(kx + 18, ky); ctx.lineTo(kx, ky + 18); ctx.lineTo(kx - 18, ky);
      ctx.closePath(); ctx.fill();
    }
    const sx = w * 0.48; const sy = h * 0.61;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(sx - 56, sy); ctx.lineTo(sx + 56, sy); ctx.lineTo(sx + 40, sy + 24); ctx.lineTo(sx - 40, sy + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 24, sy - 28, 48, 28);
    drawLabel(ctx, '100% СОЛ: океанът кристализира — корабите засядат', w * 0.5, h * 0.18, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Солен кристал');
  } else if (eff === 's8_ocean_fresh') {
    drawSkyGradient(ctx, w, h, [[0, '#1e3a8a'], [1, '#93c5fd']]);
    drawLayeredWaves(ctx, w, h, h * 0.6, time * 0.5, ['#38bdf8', '#0284c7'], 6, 1.2);
    // Low buoyancy ship sinking deep in freshwater
    const sx = w * 0.5; const sy = h * 0.66 + Math.sin(time * 2) * 3;
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.moveTo(sx - 54, sy); ctx.lineTo(sx + 54, sy); ctx.lineTo(sx + 38, sy + 28); ctx.lineTo(sx - 38, sy + 28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(sx - 20, sy - 16, 40, 16);
    drawLabel(ctx, '0‰ СОЛЕНОСТ: по-ниска плътност и лесно замръзване', w * 0.5, h * 0.18, '#bae6fd', 16);
    drawCryingOverlay(ctx, w, h, time, 'Липса на морски соли');
  } else if (eff === 's8_ocean_acid') {
    drawSkyGradient(ctx, w, h, [[0, '#1a2e05'], [1, '#365314']]);
    drawLayeredWaves(ctx, w, h, h * 0.62, time, ['#65a30d', '#3f6212'], 8, 1.5);
    for (let i = 0; i < 22; i++) {
      const p = (time * 0.6 + seeded(i * 4.2)) % 1;
      ctx.fillStyle = `rgba(190,242,100,${((1 - p) * 0.7).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(w * seeded(i * 8.1), lerp(h * 0.92, h * 0.62, p), 4 + (i % 3) * 3, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'ПОДКИСЕЛЕН ОКЕАН: избелване на кораловите рифове', w * 0.5, h * 0.18, '#bef264', 16);
    drawCryingOverlay(ctx, w, h, time, 'Загиваща морска фауна');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [0.6, '#38bdf8'], [1, '#0c4a6e']]);
    drawSunWithRays(ctx, w * 0.82, h * 0.2, 46, time, '#fde047', 0.55);
    drawLayeredWaves(ctx, w, h, h * 0.6, time, ['#0ea5e9', '#0284c7', '#0369a1'], 11, 1.6);
    // Coral reef silhouettes below waves
    for (let i = 0; i < 7; i++) {
      const cx = w * (0.12 + i * 0.13);
      ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fb923c';
      ctx.beginPath(); ctx.arc(cx, h * 0.86, 22 + (i % 3) * 10, Math.PI, 0); ctx.fill();
    }
    const sx = w * 0.48 + Math.sin(time * 0.9) * 45;
    const sy = h * 0.59 + Math.sin(time * 2.2) * 5;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.moveTo(sx - 56, sy); ctx.lineTo(sx + 56, sy); ctx.lineTo(sx + 40, sy + 24); ctx.lineTo(sx - 40, sy + 24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.fillRect(sx - 24, sy - 28, 48, 28);
    drawLabel(ctx, 'СВЕТОВЕН ОКЕАН: соленост 35‰ · 71% от планетата', w * 0.5, h * 0.16, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.10 Океански течения и движения (activeEffectId: s8_curr_stop | s8_curr_tsunami | s8_curr_cold_wall | s8_curr_ok)
export function renderS8OceanMove({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_curr_stop' : 's8_curr_ok');

  if (eff === 's8_curr_stop') {
    drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#60a5fa']]);
    // Frozen Western Europe glacier silhouette
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath(); ctx.ellipse(w * 0.72, h * 0.42, 190, 118, 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#93c5fd'; ctx.lineWidth = 4; ctx.stroke();
    // Broken dashed Gulf Stream line
    ctx.strokeStyle = 'rgba(248,113,113,0.45)';
    ctx.setLineDash([12, 14]);
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.14, h * 0.68); ctx.quadraticCurveTo(w * 0.36, h * 0.42, w * 0.52, h * 0.42); ctx.stroke();
    ctx.setLineDash([]);
    for (let i = 0; i < 45; i++) {
      const p = (time * 0.42 + seeded(i * 4.7)) % 1;
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(w * (0.45 + seeded(i * 3.1) * 0.52), p * h * 0.85, 3.8, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'ЗАПАДНА ЕВРОПА: -30°C (ЛЕД)', w * 0.72, h * 0.42, '#0f172a', 15);
    drawLabel(ctx, 'ГЪЛФСТРИЙМ Е СПРЯН — Европа замръзва', w * 0.42, h * 0.18, '#fca5a5', 17);
    drawCryingOverlay(ctx, w, h, time, 'Край на топлия пояс');
  } else if (eff === 's8_curr_tsunami') {
    drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [0.6, '#1e3a8a'], [1, '#0284c7']]);
    // Towering curling tsunami wave rushing toward coast
    const wx = w * (0.28 + (time * 0.16 % 0.35));
    ctx.fillStyle = '#0369a1';
    ctx.beginPath();
    ctx.moveTo(0, h); ctx.lineTo(0, h * 0.66);
    ctx.quadraticCurveTo(wx - 40, h * 0.62, wx, h * 0.28);
    ctx.quadraticCurveTo(wx + 95, h * 0.22, wx + 65, h * 0.46);
    ctx.quadraticCurveTo(wx + 12, h * 0.48, wx + 135, h * 0.78);
    ctx.lineTo(w, h * 0.78); ctx.lineTo(w, h);
    ctx.closePath(); ctx.fill();
    drawLabel(ctx, 'ПОДВОДНО ЗЕМЕТРЕСЕНИЕ: гигантска вълна цунами', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Крайбрежна заплаха');
  } else if (eff === 's8_curr_cold_wall') {
    drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [1, '#bae6fd']]);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(w * 0.62, h * 0.28, w * 0.38, h * 0.55);
    for (let i = 0; i < 3; i++) {
      drawCurvedArrow(ctx, w * 0.18 + i * 32, h * 0.22, w * 0.38 + i * 24, h * 0.52, w * 0.46 + i * 20, h * 0.78, '#38bdf8', 5, time * 58 + i * 14);
    }
    drawLabel(ctx, 'Студеното течение охлажда и изсушава брега', w * 0.48, h * 0.15, '#bae6fd', 16);
    drawSparkleOverlay(ctx, w, h, time);
  } else {
    // Pulsating warm RED and cold BLUE ocean currents across stylized Atlantic/World map!
    drawSkyGradient(ctx, w, h, [[0, '#021526'], [1, '#0c4a6e']]);
    // Stylized Americas (left) & Europe/Africa (right)
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(w * 0.16, h * 0.36, 95, 130, -0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.22, h * 0.7, 70, 95, 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(w * 0.78, h * 0.32, 115, 86, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a16207';
    ctx.beginPath(); ctx.ellipse(w * 0.78, h * 0.66, 95, 115, -0.05, 0, Math.PI * 2); ctx.fill();

    const pulseW = 4.2 + Math.sin(time * 3.5) * 1.6;
    // Warm RED currents (Gulf Stream & Brazil)
    drawCurvedArrow(ctx, w * 0.24, h * 0.54, w * 0.44, h * 0.3, w * 0.7, h * 0.28, '#ef4444', pulseW, time * 72);
    drawCurvedArrow(ctx, w * 0.26, h * 0.58, w * 0.46, h * 0.4, w * 0.66, h * 0.35, '#fb923c', pulseW * 0.85, time * 64);
    drawCurvedArrow(ctx, w * 0.3, h * 0.62, w * 0.36, h * 0.78, w * 0.3, h * 0.9, '#ef4444', pulseW * 0.75, time * 55);

    // Cold BLUE currents (Labrador, Canary, Benguela)
    drawCurvedArrow(ctx, w * 0.26, h * 0.14, w * 0.34, h * 0.26, w * 0.28, h * 0.42, '#38bdf8', pulseW, time * 68);
    drawCurvedArrow(ctx, w * 0.68, h * 0.4, w * 0.62, h * 0.54, w * 0.56, h * 0.66, '#0ea5e9', pulseW * 0.85, time * 60);
    drawCurvedArrow(ctx, w * 0.66, h * 0.86, w * 0.6, h * 0.72, w * 0.54, h * 0.62, '#38bdf8', pulseW * 0.85, time * 60);

    drawLabel(ctx, 'Гълфстрийм (топло)', w * 0.48, h * 0.25, '#fca5a5', 14);
    drawLabel(ctx, 'Лабрадорско (студено)', w * 0.38, h * 0.18, '#7dd3fc', 13);
    drawLabel(ctx, 'ПУЛСИРАЩИ ТОПЛИ (ЧЕРВЕНИ) И СТУДЕНИ (СИНИ) ТЕЧЕНИЯ', w * 0.5, h * 0.09, '#86efac', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.11 Ледници, езера и подземни води (activeEffectId: s8_glac_melt | s8_glac_dry | s8_glac_freeze | s8_glac_ok)
export function renderS8Glaciers({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_glac_melt' : 's8_glac_ok');

  if (eff === 's8_glac_melt') {
    drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#bae6fd']]);
    drawMountainRange(ctx, w, h * 0.76, h * 0.36, 1.5, '#64748b', '#1e293b', 0.02, h);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(w * (0.58 + i * 0.065), h * 0.58 - (i % 2) * 35, 38, 220);
    }
    drawLayeredWaves(ctx, w, h, h * 0.52, time, ['#0ea5e9', '#0284c7'], 12, 1.9);
    drawLabel(ctx, 'СТОПЕНИ ЛЕДНИЦИ: океанът залива крайбрежните градове', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Покачване на морското ниво');
  } else if (eff === 's8_glac_dry') {
    drawSkyGradient(ctx, w, h, [[0, '#451a03'], [1, '#92400e']]);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, h * 0.32, w, h * 0.68);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.62, w * 0.38, h * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, 'ПРЕСЪХНАЛ КАРСТ: изчезнали подземни води и извори', w * 0.5, h * 0.16, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Воден дефицит');
  } else if (eff === 's8_glac_freeze') {
    drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [1, '#cbd5e1']]);
    drawMountainRange(ctx, w, h * 0.84, h * 0.4, 1.6, '#bae6fd', '#64748b', 0.92, h);
    drawLabel(ctx, 'ЛЕДНИКОВА ЕПОХА: ледена покривка сковава континентите', w * 0.5, h * 0.16, '#e0f2fe', 16);
    drawCryingOverlay(ctx, w, h, time, 'Глобално сковаване');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#075985'], [1, '#bae6fd']]);
    drawMountainRange(ctx, w * 0.5, h * 0.72, h * 0.38, 1.5, '#64748b', '#1e293b', 0.64, h);
    // Deep Lake Baikal basin cutaway
    ctx.fillStyle = '#0369a1';
    ctx.beginPath(); ctx.moveTo(w * 0.52, h * 0.7); ctx.lineTo(w * 0.88, h * 0.7); ctx.lineTo(w * 0.74, h * 0.94); ctx.lineTo(w * 0.64, h * 0.94); ctx.closePath(); ctx.fill();
    drawLayeredWaves(ctx, w * 0.45, h, h * 0.7, time, ['#38bdf8', '#0284c7'], 6, 1.2);
    drawLabel(ctx, 'Алпийски ледник (70% сладка вода)', w * 0.24, h * 0.28, '#e0f2fe', 14);
    drawLabel(ctx, 'Тектонско езеро Байкал (1642 м)', w * 0.72, h * 0.84, '#bae6fd', 14);
    drawLabel(ctx, 'ВОДИ НА СУШАТА: ледници, езера и карстови пещери', w * 0.5, h * 0.11, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.12 Реки, градиент и делти (activeEffectId: s8_riv_uphill | s8_riv_dry | s8_riv_blocked | s8_riv_ok)
export function renderS8Rivers({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_riv_uphill' : state.stageIndex === 1 ? 's8_riv_dry' : 's8_riv_ok');

  if (eff === 's8_riv_uphill') {
    drawSkyGradient(ctx, w, h, [[0, '#3b0764'], [1, '#1e293b']]);
    drawMountainRange(ctx, w * 0.5, h * 0.82, h * 0.44, 1.9, '#475569', '#1e293b', 0.4, h);
    // Reverse glowing arrow forcing water UP the mountain!
    drawCurvedArrow(ctx, w * 0.84, h * 0.78, w * 0.52, h * 0.62, w * 0.22, h * 0.36, '#fb7185', 8, time * 72);
    drawLabel(ctx, 'ГРЕШЕН ГРАДИЕНТ: реката тече НАГОРЕ против гравитацията', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Невъзможен наклон');
  } else if (eff === 's8_riv_dry') {
    drawSkyGradient(ctx, w, h, [[0, '#78350f'], [1, '#fde68a']]);
    drawMountainRange(ctx, w * 0.5, h * 0.82, h * 0.4, 2.0, '#92400e', '#78350f', 0, h);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 10;
    ctx.setLineDash([18, 10]);
    ctx.beginPath(); ctx.moveTo(w * 0.2, h * 0.46); ctx.quadraticCurveTo(w * 0.48, h * 0.66, w * 0.84, h * 0.78); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'ПРЕСЪХНАЛА РЕКА: напукано корито без отток', w * 0.5, h * 0.16, '#fef08a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Пресушен басейн');
  } else if (eff === 's8_riv_blocked') {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#dcfce7']]);
    drawMountainRange(ctx, w * 0.5, h * 0.76, h * 0.4, 2.1, '#64748b', '#15803d', 0.42, h);
    drawLayeredWaves(ctx, w, h, h * 0.54, time, ['#0284c7', '#0369a1'], 12, 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(w * 0.74, h * 0.5, 30, h * 0.35);
    drawLabel(ctx, 'УСТИЕТО Е БЛОКИРАНО: долината е наводнена', w * 0.45, h * 0.18, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Преливаща река');
  } else {
    drawSkyGradient(ctx, w, h, [[0, '#0284c7'], [1, '#dcfce7']]);
    drawMountainRange(ctx, w * 0.5, h * 0.78, h * 0.42, 1.8, '#64748b', '#15803d', 0.45, h);
    // Smooth downhill curve with meanders and delta fan
    drawCurvedArrow(ctx, w * 0.2, h * 0.4, w * 0.46, h * 0.66, w * 0.78, h * 0.75, '#38bdf8', 7, time * 55);
    drawLayeredWaves(ctx, w, h, h * 0.77, time, ['#0ea5e9', '#0284c7'], 8, 1.4);
    drawLabel(ctx, 'Извор', w * 0.18, h * 0.34, '#e0f2fe', 13);
    drawLabel(ctx, 'Меандри', w * 0.48, h * 0.58, '#bae6fd', 13);
    drawLabel(ctx, 'Делта', w * 0.82, h * 0.68, '#86efac', 13);
    drawLabel(ctx, 'ЕСТЕСТВЕН РЕЧЕН ПРОФИЛ: гравитацията води водата към морето', w * 0.5, h * 0.12, '#86efac', 15);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.13 Вътрешен строеж на Земята и земетресения (activeEffectId: s8_lith_eruption | s8_lith_quake | s8_lith_cold | s8_lith_ok)
export function renderS8Lithosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_lith_eruption' : 's8_lith_ok');
  drawSkyGradient(ctx, w, h, [[0, '#020617'], [1, '#1e293b']]);
  const cx = w * 0.5;
  const cy = h * 0.5;

  if (eff === 's8_lith_quake') {
    // Seismic P & S waves radiating with live seismograph trace!
    drawMountainRange(ctx, w, h * 0.78, h * 0.2, 2.0, '#475569', '#1e293b', 0, h);
    const ex = cx; const ey = h * 0.72;
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.7 + i * 0.25) % 1;
      ctx.strokeStyle = `rgba(248,113,113,${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(ex, ey, p * 260, 0, Math.PI * 2); ctx.stroke();
    }
    // Live seismograph readout band
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) {
      const env = Math.exp(-Math.pow((x - cx) / 140, 2));
      const y = h * 0.24 + Math.sin(x * 0.14 - time * 12) * 38 * env;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    drawLabel(ctx, 'ХИПОЦЕНТЪР И СЕИЗМИЧНИ ВЪЛНИ (P и S)', cx, h * 0.12, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Земетръсни вълни');
    return;
  }

  const cold = eff === 's8_lith_cold';
  const rings: [number, string, string][] = [
    [166, '#475569', 'Земна кора (5–70 км)'],
    [128, cold ? '#334155' : '#dc2626', 'Мантия (2900 км)'],
    [76, cold ? '#475569' : '#f97316', 'Външно ядро (течно)'],
    [38, cold ? '#64748b' : '#fef08a', 'Вътрешно ядро (твърдо)'],
  ];
  for (const [r, col, label] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    drawLabel(ctx, label, cx + r + 16, cy - r * 0.36, '#f8fafc', 12, 'left');
  }

  if (eff === 's8_lith_eruption') {
    for (let i = 0; i < 20; i++) {
      const p = (time * 1.1 + seeded(i * 3)) % 1;
      drawGlowOrb(ctx, cx + (seeded(i) - 0.5) * 100 * p, cy - 130 - p * 180, 14, '#fef08a', '#ef4444');
    }
    drawLabel(ctx, 'МАГМЕН ФОНТАН: пробив през земната кора', cx, h * 0.11, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Свръхналягане');
  } else if (cold) {
    ctx.strokeStyle = 'rgba(148,163,184,0.4)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, 240, 190, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    drawLabel(ctx, 'ИЗСТИНАЛО ЯДРО: загуба на магнитното поле', cx, h * 0.11, '#bae6fd', 16);
    drawCryingOverlay(ctx, w, h, time, 'Изчезнал магнитен щит');
  } else {
    // Magnetic dipole shield arcs
    ctx.strokeStyle = 'rgba(56,189,248,0.55)';
    ctx.lineWidth = 2.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + s * 115, cy, 125, 195, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawLabel(ctx, 'ВЪТРЕШЕН СТРОЕЖ И МАГНИТЕН ЩИТ НА ЗЕМЯТА', cx, h * 0.1, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.14 Тектонски плочи (activeEffectId: s8_tec_himalaya | s8_tec_rift | s8_tec_subduction | s8_tec_transform)
export function renderS8Tectonics({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_tec_rift' : 's8_tec_himalaya');
  drawSkyGradient(ctx, w, h, [[0, '#0f172a'], [0.6, '#1e293b'], [1, '#7f1d1d']]);
  const my = h * 0.68;

  // Molten mantle layer beneath
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, my, w, h - my);

  if (eff === 's8_tec_rift') {
    // Divergent plates pulling apart -> glowing magma wells up creating mid-ocean ridge!
    const gap = 82 + Math.sin(time * 2) * 14;
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, my - 56, w * 0.5 - gap, 60);
    ctx.fillRect(w * 0.5 + gap, my - 56, w * 0.5, 60);
    // Ocean water above ridge
    drawLayeredWaves(ctx, w, h, my - 108, time, ['#0284c7', '#0369a1'], 7, 1.3);
    // Glowing magma plume rising into new oceanic ridge peaks
    const plume = ctx.createLinearGradient(w * 0.5, my + 20, w * 0.5, my - 98);
    plume.addColorStop(0, '#fef08a');
    plume.addColorStop(0.5, '#f97316');
    plume.addColorStop(1, '#dc2626');
    ctx.fillStyle = plume;
    ctx.beginPath();
    ctx.moveTo(w * 0.5 - gap + 8, my);
    ctx.lineTo(w * 0.5 - 24, my - 88);
    ctx.lineTo(w * 0.5, my - 104);
    ctx.lineTo(w * 0.5 + 24, my - 88);
    ctx.lineTo(w * 0.5 + gap - 8, my);
    ctx.closePath(); ctx.fill();
    drawLabel(ctx, 'РАЗДАЛЕЧАВАНЕ: магма извира и гради океански хребет', w * 0.5, h * 0.14, '#fdba74', 16);
    drawCurvedArrow(ctx, w * 0.36, my - 30, w * 0.28, my - 30, w * 0.18, my - 30, '#38bdf8', 4, time * 40);
    drawCurvedArrow(ctx, w * 0.64, my - 30, w * 0.72, my - 30, w * 0.82, my - 30, '#38bdf8', 4, time * 40);
  } else if (eff === 's8_tec_subduction') {
    // Oceanic plate plunges underneath continental plate -> relief volcano erupts lava & ash!
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, my - 115, w * 0.46, 75);
    // Subducting oceanic slab angling down into mantle
    ctx.save();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(0, my - 45); ctx.lineTo(w * 0.42, my - 45);
    ctx.lineTo(w * 0.62, my + 120); ctx.lineTo(w * 0.5, my + 120);
    ctx.lineTo(w * 0.36, my); ctx.lineTo(0, my);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Overriding continental plate
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(w * 0.42, my - 65); ctx.lineTo(w, my - 65);
    ctx.lineTo(w, my + 12); ctx.lineTo(w * 0.48, my + 12);
    ctx.closePath(); ctx.fill();
    // Erupting relief volcano on continental side!
    const vx = w * 0.68; const vy = my - 65;
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(vx - 110, vy); ctx.lineTo(vx - 22, vy - 185); ctx.lineTo(vx + 22, vy - 185); ctx.lineTo(vx + 110, vy); ctx.closePath(); ctx.fill();
    // Rising magma pipe + ash cloud + lava flow
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(vx - 40, my + 40); ctx.lineTo(vx, vy - 185); ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const p = (time * 0.7 + seeded(i * 3.1)) % 1;
      ctx.fillStyle = `rgba(148,163,184,${((1 - p) * 0.65).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(vx + (seeded(i) - 0.5) * 90 * p, vy - 190 - p * 145, 16 + p * 34, 0, Math.PI * 2); ctx.fill();
    }
    drawGlowOrb(ctx, vx, vy - 188, 36, '#fef08a', '#ea580c');
    drawLabel(ctx, 'СУБДУКЦИЯ: океанската плоча потъва и изригва вулкан', w * 0.5, h * 0.13, '#fca5a5', 16);
  } else if (eff === 's8_tec_transform') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, my - 72, w * 0.5 - 6, 76);
    ctx.fillRect(w * 0.5 + 6, my - 60, w * 0.5, 76);
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(w * 0.5, my - 95); ctx.lineTo(w * 0.5, my + 20); ctx.stroke();
    drawLabel(ctx, 'ТРАНСФОРМЕН РАЗЛОМ: хоризонтално плъзгане и земетресения', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Силно триене между плочи');
  } else {
    // Continental collision -> 2.5D crust folds up into towering snow-capped Himalayas!
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, my - 68, w * 0.5, 72);
    ctx.fillRect(w * 0.5, my - 68, w * 0.5, 72);
    // Folding mountain range peaks with snow caps
    const peaks: [number, number, number][] = [
      [w * 0.34, 155, 90],
      [w * 0.5, 250, 120],
      [w * 0.66, 175, 95],
    ];
    for (const [px, ph, pw] of peaks) {
      ctx.fillStyle = '#334155';
      ctx.beginPath(); ctx.moveTo(px - pw, my - 64); ctx.lineTo(px, my - 64 - ph); ctx.lineTo(px + pw, my - 64); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(px - pw * 0.36, my - 64 - ph * 0.62); ctx.lineTo(px, my - 64 - ph); ctx.lineTo(px + pw * 0.36, my - 64 - ph * 0.62); ctx.closePath(); ctx.fill();
    }
    drawCurvedArrow(ctx, w * 0.14, my - 30, w * 0.24, my - 30, w * 0.34, my - 30, '#34d399', 4, time * 40);
    drawCurvedArrow(ctx, w * 0.86, my - 30, w * 0.76, my - 30, w * 0.66, my - 30, '#34d399', 4, time * 40);
    drawLabel(ctx, 'СБЛЪСЪК НА КОНТИНЕНТАЛНИ ПЛОЧИ: нагъване на Хималаите', w * 0.5, h * 0.13, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.15 Вулкани, земетресения и екзогенни сили (activeEffectId: s8_land_volcano | s8_land_quake | s8_land_cork | s8_land_balanced)
export function renderS8Landforms({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_land_cork' : 's8_land_balanced');
  drawSkyGradient(ctx, w, h, [[0, eff === 's8_land_volcano' ? '#450a0a' : '#0c4a6e'], [1, eff === 's8_land_volcano' ? '#ea580c' : '#fed7aa']]);
  const vx = w * 0.42; const by = h * 0.8;

  // Volcano cone
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.moveTo(vx - 145, by); ctx.lineTo(vx - 26, by - 220); ctx.lineTo(vx + 26, by - 220); ctx.lineTo(vx + 145, by); ctx.closePath(); ctx.fill();
  // Sand dunes on right
  ctx.fillStyle = '#d97706';
  ctx.beginPath(); ctx.moveTo(w * 0.56, h); ctx.quadraticCurveTo(w * 0.74, h * 0.56, w, h * 0.76); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();

  if (eff === 's8_land_cork') {
    const corkY = by - 245 - ((time * 180) % 240);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(vx - 24, corkY, 48, 36);
    drawLabel(ctx, 'ЗАПУШЕН КРАТЕР: експлозивно изхвърляне на скали', w * 0.5, h * 0.14, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Натрупано налягане');
  } else if (eff === 's8_land_volcano') {
    drawGlowOrb(ctx, vx, by - 224, 64, '#fef08a', '#ea580c');
    // Flowing lava rivers down volcano flank
    ctx.strokeStyle = '#f97316'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(vx - 10, by - 216); ctx.quadraticCurveTo(vx - 45, by - 120, vx - 110, by); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vx + 12, by - 216); ctx.quadraticCurveTo(vx + 55, by - 130, vx + 95, by); ctx.stroke();
    for (let i = 0; i < 18; i++) {
      const p = (time * 0.8 + seeded(i * 3.1)) % 1;
      ctx.fillStyle = i % 3 === 0 ? '#fef08a' : `rgba(100,116,139,${((1 - p) * 0.72).toFixed(2)})`;
      ctx.beginPath(); ctx.arc(vx + (seeded(i) - 0.5) * 140 * p, by - 230 - p * 180, i % 3 === 0 ? 6 : 20 + p * 34, 0, Math.PI * 2); ctx.fill();
    }
    drawLabel(ctx, 'ИЗРИГВАНЕ НА ВУЛКАН: лава, бомби и пепелен облак', w * 0.5, h * 0.13, '#fdba74', 16);
  } else if (eff === 's8_land_quake') {
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.8 + i * 0.25) % 1;
      ctx.strokeStyle = `rgba(251,113,133,${(1 - p).toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(vx + 120, by - 20, p * 260, 0, Math.PI * 2); ctx.stroke();
    }
    drawLabel(ctx, 'ЗЕМЕТРЕСЕНИЕ: сеизмични вълни разцепват кората', w * 0.5, h * 0.13, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Сеизмична активност');
  } else {
    drawGlowOrb(ctx, vx, by - 224, 42, '#fef08a', '#f97316');
    drawLabel(ctx, 'Вулкан (ендогенен)', vx, by + 28, '#fdba74', 14);
    drawLabel(ctx, 'Пясъчни дюни (екзогенен)', w * 0.78, h * 0.74, '#fef08a', 14);
    drawLabel(ctx, 'ЕНДОГЕННИ И ЕКЗОГЕННИ СИЛИ В РАВНОВЕСИЕ', w * 0.5, h * 0.13, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}

// 8.16 Почви, биосфера и природни зони (activeEffectId: s8_bio_amazon_cut | s8_bio_smog | s8_bio_ok)
export function renderS8Biosphere({ ctx, w, h, time, state }: SceneRenderCtx): void {
  const eff = state.activeEffectId || (state.stageIndex === 0 ? 's8_bio_amazon_cut' : 's8_bio_ok');

  if (eff === 's8_bio_amazon_cut') {
    drawSkyGradient(ctx, w, h, [[0, '#78350f'], [0.6, '#d97706'], [1, '#fef08a']]);
    // Cracked desert floor replacing cut rainforest
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, h * 0.66, w, h * 0.34);
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const cx = w * (0.08 + i * 0.09);
      ctx.beginPath(); ctx.moveTo(cx, h * 0.7); ctx.lineTo(cx + 22, h * 0.84); ctx.lineTo(cx - 12, h * 0.94); ctx.stroke();
    }
    // Cut tree stumps on left
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(w * (0.06 + i * 0.09), h * 0.64, 24, 28);
    }
    drawLabel(ctx, 'ОБЕЗЛЕСЯВАНЕ НА АМАЗОНИЯ: джунглата става пустиня', w * 0.5, h * 0.16, '#fde68a', 16);
    drawCryingOverlay(ctx, w, h, time, 'Загуба на биоразнообразието');
  } else if (eff === 's8_bio_smog') {
    drawSkyGradient(ctx, w, h, [[0, '#334155'], [1, '#78716c']]);
    ctx.fillStyle = '#57534e';
    ctx.fillRect(0, h * 0.7, w, h * 0.3);
    for (let i = 0; i < 4; i++) {
      drawPineTree(ctx, w * (0.14 + i * 0.22), h * 0.72, 0.95, 0, 0.2);
    }
    drawLabel(ctx, 'ЗАМЪРСЯВАНЕ И СМОГ: ерозия на почвите', w * 0.5, h * 0.16, '#fca5a5', 16);
    drawCryingOverlay(ctx, w, h, time, 'Увредени екосистеми');
  } else {
    // 5-band layered 2.5D panorama: Rainforest | Savanna | Desert | Taiga | Tundra + soils & climate
    drawSkyGradient(ctx, w, h, [[0, '#0c4a6e'], [0.65, '#38bdf8'], [1, '#dcfce7']]);
    const zones: { name: string; info: string; bg: string; soil: string; col: string }[] = [
      { name: 'Екв. гора', info: '+27°C · 2500 мм', bg: '#15803d', soil: '#7c2d12', col: '#86efac' },
      { name: 'Савана', info: '+25°C · 900 мм', bg: '#65a30d', soil: '#a16207', col: '#bef264' },
      { name: 'Пустиня', info: '+36°C · 50 мм', bg: '#d97706', soil: '#b45309', col: '#fde68a' },
      { name: 'Тайга', info: '+2°C · 500 мм', bg: '#0f766e', soil: '#475569', col: '#99f6e4' },
      { name: 'Тундра', info: '-12°C · 250 мм', bg: '#cbd5e1', soil: '#334155', col: '#e0f2fe' },
    ];
    const zw = w / zones.length;
    zones.forEach((z, idx) => {
      const x0 = idx * zw;
      // Surface ground strip
      ctx.fillStyle = z.bg;
      ctx.fillRect(x0, h * 0.62, zw + 1, h * 0.2);
      // Distinct soil cross-section strip
      ctx.fillStyle = z.soil;
      ctx.fillRect(x0, h * 0.82, zw + 1, h * 0.18);
      // Vertical subtle divider
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, h * 0.26); ctx.lineTo(x0, h); ctx.stroke();

      const mx = x0 + zw * 0.5;
      // Stylized vegetation & animal silhouettes per biome
      if (idx === 0) {
        // Rainforest canopy + toucan dot
        ctx.fillStyle = '#14532d';
        ctx.beginPath(); ctx.arc(mx - 24, h * 0.52, 34, 0, Math.PI * 2); ctx.arc(mx + 22, h * 0.48, 38, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(mx + 10, h * 0.42, 6, 0, Math.PI * 2); ctx.fill();
      } else if (idx === 1) {
        // Savanna acacia + giraffe silhouette
        ctx.fillStyle = '#422006'; ctx.fillRect(mx - 28, h * 0.5, 8, 36);
        ctx.fillStyle = '#3f6212'; ctx.beginPath(); ctx.ellipse(mx - 24, h * 0.48, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ca8a04'; ctx.fillRect(mx + 20, h * 0.5, 8, 42); ctx.beginPath(); ctx.ellipse(mx + 16, h * 0.59, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
      } else if (idx === 2) {
        // Desert dune + cactus
        ctx.fillStyle = '#15803d'; ctx.fillRect(mx - 12, h * 0.49, 10, 42); ctx.fillRect(mx - 24, h * 0.55, 14, 8); ctx.fillRect(mx - 4, h * 0.53, 14, 8);
        ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.ellipse(mx + 28, h * 0.6, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
      } else if (idx === 3) {
        // Snowy taiga pines
        drawPineTree(ctx, mx - 24, h * 0.64, 0.72, 0, 1);
        drawPineTree(ctx, mx + 22, h * 0.64, 0.62, 0, 1);
      } else {
        // Tundra ice ridge + polar silhouette
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(mx, h * 0.6, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(x0 + 18, h * 0.62); ctx.lineTo(mx, h * 0.48); ctx.lineTo(x0 + zw - 18, h * 0.62); ctx.closePath(); ctx.fill();
      }
      drawLabel(ctx, z.name, mx, h * 0.34, z.col, 14);
      drawLabel(ctx, z.info, mx, h * 0.91, '#f8fafc', 11);
    });
    drawLabel(ctx, 'ПРИРОДНИ ЗОНИ, ПОЧВИ И БИОСФЕРА НА ЗЕМЯТА', w * 0.5, h * 0.14, '#86efac', 16);
    drawSparkleOverlay(ctx, w, h, time);
  }
}


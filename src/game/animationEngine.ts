import type { AnimationSceneKey, ElementSceneState, StereoMode } from './types';
import { ParticleSwarmEngine, getParticleThemeForScene } from './particleEngine';
import {
  drawCalmMysteryScene,
  drawCryingOverlay,
  drawGlowOrb,
  drawSparkleOverlay,
  resetFrameOverlayFlags,
  setFrameStereo,
  wasCryingDrawnThisFrame,
  type SceneRenderCtx,
} from './scenes/drawHelpers';
import {
  renderS8Atmosphere,
  renderS8Biosphere,
  renderS8Climate,
  renderS8Glaciers,
  renderS8Heat,
  renderS8Landforms,
  renderS8Lithosphere,
  renderS8Motion,
  renderS8OceanMove,
  renderS8OceanSalt,
  renderS8Rivers,
  renderS8Shape,
  renderS8Spheres,
  renderS8Tectonics,
  renderS8WaterCycle,
  renderS8Winds,
} from './scenes/grade8Scenes';
import {
  renderS9AfrAus,
  renderS9Americas,
  renderS9Cities,
  renderS9Economy,
  renderS9EurAsia,
  renderS9Global,
  renderS9Gov,
  renderS9Orgs,
  renderS9Polmap,
  renderS9PopMove,
  renderS9PopStruct,
  renderS9Primary,
  renderS9Secondary,
  renderS9Tertiary,
} from './scenes/grade9Scenes';
import {
  renderGrandFinale,
  renderS10Agri,
  renderS10Borders,
  renderS10Climate,
  renderS10Energy,
  renderS10GovEcon,
  renderS10Minerals,
  renderS10North,
  renderS10Parks,
  renderS10Pop,
  renderS10Relief,
  renderS10Settlements,
  renderS10Soils,
  renderS10South,
  renderS10Transport,
  renderS10Waters,
} from './scenes/grade10Scenes';

type SceneRenderer = (ctx: SceneRenderCtx) => void;

const SCENE_MAP: Record<AnimationSceneKey, SceneRenderer> = {
  s8_shape: renderS8Shape,
  s8_motion: renderS8Motion,
  s8_spheres: renderS8Spheres,
  s8_atmosphere: renderS8Atmosphere,
  s8_heat: renderS8Heat,
  s8_water_cycle: renderS8WaterCycle,
  s8_winds: renderS8Winds,
  s8_climate: renderS8Climate,
  s8_ocean_salt: renderS8OceanSalt,
  s8_ocean_move: renderS8OceanMove,
  s8_glaciers: renderS8Glaciers,
  s8_rivers: renderS8Rivers,
  s8_lithosphere: renderS8Lithosphere,
  s8_tectonics: renderS8Tectonics,
  s8_landforms: renderS8Landforms,
  s8_biosphere: renderS8Biosphere,
  s9_polmap: renderS9Polmap,
  s9_gov: renderS9Gov,
  s9_orgs: renderS9Orgs,
  s9_pop_move: renderS9PopMove,
  s9_pop_struct: renderS9PopStruct,
  s9_cities: renderS9Cities,
  s9_economy: renderS9Economy,
  s9_primary: renderS9Primary,
  s9_secondary: renderS9Secondary,
  s9_tertiary: renderS9Tertiary,
  s9_eur_asia: renderS9EurAsia,
  s9_americas: renderS9Americas,
  s9_afr_aus: renderS9AfrAus,
  s9_global: renderS9Global,
  s10_borders: renderS10Borders,
  s10_relief: renderS10Relief,
  s10_minerals: renderS10Minerals,
  s10_climate: renderS10Climate,
  s10_waters: renderS10Waters,
  s10_soils: renderS10Soils,
  s10_parks: renderS10Parks,
  s10_pop: renderS10Pop,
  s10_settlements: renderS10Settlements,
  s10_gov_econ: renderS10GovEcon,
  s10_agri: renderS10Agri,
  s10_energy: renderS10Energy,
  s10_transport: renderS10Transport,
  s10_south: renderS10South,
  s10_north: renderS10North,
  grand_finale: renderGrandFinale,
};

const MAX_BACKING_W = 3840;
const MAX_BACKING_H = 2160;

/**
 * Pure HTML5 2D Canvas engine (ZERO WebGL/Three.js!) supporting:
 * - Unlocked high-FPS 4K rendering
 * - 186+ spring/spiral morphing cosmic rocks & glowing particles
 * - Smooth cross-fade/scale morph between orbiting cloud & 2.5D illustrations
 * - Native Stereoscopic 3D modes for glasses: 2D / RealD Side-by-Side (Half-SBS) / Anaglyph (Red-Cyan)
 */
export class AnimationEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rafId: number | null = null;
  private disposed = false;

  // Offscreen canvases for ultra-fast GPU-composited Anaglyph Red/Cyan 3D
  private leftCanvas: HTMLCanvasElement;
  private leftCtx: CanvasRenderingContext2D;
  private rightCanvas: HTMLCanvasElement;
  private rightCtx: CanvasRenderingContext2D;
  // Offscreen canvas for smooth morphing cross-fade of focal 2.5D illustration
  private sceneCanvas: HTMLCanvasElement;
  private sceneCtx: CanvasRenderingContext2D;

  private cssW = 1280;
  private cssH = 720;
  private scaleX = 1;
  private scaleY = 1;

  private lastMs = 0;
  private elapsed = 0;
  private playing = true;
  private isTitle = true;
  private sceneKey: AnimationSceneKey = 's8_shape';
  private tLerp = 0;
  private morphSystem = new ParticleSwarmEngine(220, getParticleThemeForScene('s8_shape'));
  private lastStageKey = '';

  private state: ElementSceneState;
  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, initialState: ElementSceneState) {
    this.container = container;
    this.state = { ...initialState };
    this.tLerp = initialState.stageParam;

    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('data-testid', 'game-canvas');
    this.canvas.setAttribute('aria-label', 'Интерактивна 2D анимация по география');
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    container.innerHTML = '';
    container.appendChild(this.canvas);

    const ctx = this.canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D Canvas context unavailable');
    this.ctx = ctx;

    this.leftCanvas = document.createElement('canvas');
    this.leftCtx = this.leftCanvas.getContext('2d')!;
    this.rightCanvas = document.createElement('canvas');
    this.rightCtx = this.rightCanvas.getContext('2d')!;
    this.sceneCanvas = document.createElement('canvas');
    this.sceneCtx = this.sceneCanvas.getContext('2d')!;

    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(container);
    }

    this.lastMs = performance.now();
    this.loop(this.lastMs);
  }

  private handleResize = (): void => {
    if (this.disposed) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, Math.round(rect.width || window.innerWidth));
    const h = Math.max(240, Math.round(rect.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);

    let bufW = Math.round(w * dpr);
    let bufH = Math.round(h * dpr);
    if (bufW > MAX_BACKING_W) {
      const k = MAX_BACKING_W / bufW;
      bufW = MAX_BACKING_W;
      bufH = Math.round(bufH * k);
    }
    if (bufH > MAX_BACKING_H) {
      const k = MAX_BACKING_H / bufH;
      bufH = MAX_BACKING_H;
      bufW = Math.round(bufW * k);
    }

    this.cssW = w;
    this.cssH = h;
    this.canvas.width = bufW;
    this.canvas.height = bufH;
    this.scaleX = bufW / w;
    this.scaleY = bufH / h;

    // Match offscreen buffers for crisp zero-blur compositing
    this.leftCanvas.width = bufW;
    this.leftCanvas.height = bufH;
    this.rightCanvas.width = bufW;
    this.rightCanvas.height = bufH;
    this.sceneCanvas.width = bufW;
    this.sceneCanvas.height = bufH;
  };

  setScene(key: AnimationSceneKey): void {
    if (this.sceneKey !== key) {
      this.sceneKey = key;
      this.morphSystem.setTheme(getParticleThemeForScene(key));
    }
  }

  setState(next: ElementSceneState): void {
    this.state = { ...next };
  }

  setPlaying(playing: boolean): void {
    this.playing = playing;
  }

  setIsTitle(isTitle: boolean): void {
    this.isTitle = isTitle;
  }

  /** Renders one full eye perspective (-1 left, +1 right, 0 mono 2D). */
  private renderEye(
    targetCtx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    sx: number,
    sy: number,
    eyeShift: number,
    depthPx: number,
    isWrongReveal: boolean,
    shakeX: number,
    shakeY: number
  ): void {
    setFrameStereo(eyeShift, depthPx);

    const accent = this.sceneKey.startsWith('s9_')
      ? '#f59e0b'
      : this.sceneKey.startsWith('s10_')
      ? '#10b981'
      : '#38bdf8';

    targetCtx.save();
    targetCtx.setTransform(sx, 0, 0, sy, 0, 0);
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';

    if (shakeX !== 0 || shakeY !== 0) {
      targetCtx.translate(shakeX, shakeY);
    }

    // 1. Calm atmospheric deep-space base (with Z-depth parallax stars & nebula!)
    drawCalmMysteryScene(targetCtx, viewW, viewH, this.elapsed, accent);

    // 2. Back orbiting/spiraling cosmic rock layer (behind screen plane, z < 0)
    const morph = this.morphSystem.morphAlpha;
    this.morphSystem.drawLayer(
      targetCtx,
      viewW,
      viewH,
      this.elapsed,
      'back',
      eyeShift,
      depthPx,
      accent,
      this.state.revealKind
    );

    // 3. Smoothly cross-faded & spring-scaled 2.5D focal illustration (z = 0 plane!)
    if (morph > 0.015) {
      const eased = 1 - Math.pow(1 - morph, 3);
      const scale = 0.72 + eased * 0.28;
      resetFrameOverlayFlags(this.state.introActive || !this.state.revealActive);

      const sctx = this.sceneCtx;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, this.sceneCanvas.width, this.sceneCanvas.height);
      sctx.save();
      sctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
      sctx.translate(this.cssW * 0.5, this.cssH * 0.46);
      sctx.scale(scale, scale);
      sctx.translate(-this.cssW * 0.5, -this.cssH * 0.46);

      const renderer = SCENE_MAP[this.sceneKey] ?? renderS8Shape;
      renderer({
        ctx: sctx,
        w: this.cssW,
        h: this.cssH,
        time: this.elapsed,
        t: this.tLerp,
        state: this.state,
        isTitle: this.isTitle,
      });

      if (isWrongReveal && !this.isTitle && !wasCryingDrawnThisFrame()) {
        drawCryingOverlay(sctx, this.cssW, this.cssH, this.elapsed, '');
      }
      if (this.state.revealActive && this.state.revealKind === 'correct' && !this.isTitle) {
        drawSparkleOverlay(sctx, this.cssW, this.cssH, this.elapsed);
      }
      sctx.restore();

      targetCtx.save();
      targetCtx.globalAlpha = Math.min(1, Math.pow(morph, 1.35) * 1.12);
      // Draw focal scene fitted cleanly inside viewW x viewH
      targetCtx.drawImage(this.sceneCanvas, 0, 0, viewW, viewH);
      targetCtx.restore();

      // Expanding accretion shockwave ring during active rock-to-planet morph!
      if (morph > 0.08 && morph < 0.92) {
        const ringAlpha = Math.sin(morph * Math.PI) * 0.5;
        const ringR = Math.min(viewW, viewH) * (0.14 + morph * 0.24);
        targetCtx.save();
        targetCtx.strokeStyle =
          this.state.revealKind === 'wrong'
            ? `rgba(251, 113, 133, ${ringAlpha.toFixed(3)})`
            : `rgba(56, 189, 248, ${ringAlpha.toFixed(3)})`;
        targetCtx.lineWidth = 2.6;
        targetCtx.beginPath();
        targetCtx.arc(viewW * 0.5, viewH * 0.45, ringR, 0, Math.PI * 2);
        targetCtx.stroke();
        targetCtx.restore();
      }
    }

    // 4. Foreground orbiting/spiraling rocks & crystals (POP RIGHT OUT in front of 3D screen!)
    this.morphSystem.drawLayer(
      targetCtx,
      viewW,
      viewH,
      this.elapsed,
      'front',
      eyeShift,
      depthPx,
      accent,
      this.state.revealKind
    );

    // 5. Subtle cinematic story letterbox bars during Step 0 auto-playing intro
    if (this.state.introActive && !this.isTitle) {
      const barH = Math.round(viewH * 0.05);
      targetCtx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      targetCtx.fillRect(0, 0, viewW, barH);
      targetCtx.fillRect(0, viewH - barH, viewW, barH);
      const sweepX = viewW * this.state.introProgress;
      drawGlowOrb(targetCtx, sweepX, viewH * 0.5, 190, 'rgba(56,189,248,0.16)', 'rgba(251,191,36,0)');
    }

    targetCtx.restore();
  }

  private loop = (nowMs: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = (nowMs - this.lastMs) * 0.001;
    this.lastMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.0005, rawDt));

    if (this.playing) {
      this.elapsed += dt;
    }

    const damp = 1 - Math.exp(-dt * 5.2);
    this.tLerp += (this.state.stageParam - this.tLerp) * damp;

    // Smooth morph target: 1 when assembling illustration (Title / Intro / Reveal), 0 when calm reading!
    const showFullScene = this.isTitle || this.state.introActive || this.state.revealActive;
    const stageKey = `${this.sceneKey}_${this.state.activeEffectId || this.state.stageIndex}_${this.state.revealKind}`;
    if (stageKey !== this.lastStageKey && this.state.revealActive) {
      this.lastStageKey = stageKey;
      this.morphSystem.triggerPulse(1.0);
    }
    this.morphSystem.update(dt, showFullScene ? 1 : 0, this.state.revealActive ? 1.35 : 0.8);

    const isWrongReveal = this.state.revealActive && this.state.revealKind === 'wrong';
    const sinceMistakeMs = isWrongReveal ? Math.max(0, Date.now() - this.state.mistakeTimer) : 9999;
    const shakeAmp = sinceMistakeMs < 420 ? (1 - sinceMistakeMs / 420) * 7.5 : 0;
    const shakeX = shakeAmp > 0 ? Math.sin(this.elapsed * 58) * shakeAmp : 0;
    const shakeY = shakeAmp > 0 ? Math.cos(this.elapsed * 49) * shakeAmp * 0.55 : 0;

    const stereoMode: StereoMode = this.state.stereoMode ?? '2d';
    const sliderVal = Math.max(0, Math.min(100, this.state.stereoDepth ?? 55));
    const depthPx = (sliderVal / 100) * 28; // up to 28px parallax separation at 100%

    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (stereoMode === '2d') {
      this.renderEye(ctx, this.cssW, this.cssH, this.scaleX, this.scaleY, 0, 0, isWrongReveal, shakeX, shakeY);
    } else if (stereoMode === 'sbs') {
      // RealD 3D / 3D TV Side-by-Side Half-SBS:
      // Left eye in [0 .. width/2], Right eye in [width/2 .. width]!
      const halfBufW = Math.floor(this.canvas.width / 2);
      const halfCssW = this.cssW * 0.5;
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Left Eye
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, halfBufW, this.canvas.height);
      ctx.clip();
      this.renderEye(ctx, this.cssW, this.cssH, this.scaleX * 0.5, this.scaleY, -1, depthPx, isWrongReveal, shakeX, shakeY);
      ctx.restore();

      // Right Eye (shifted to right half of physical canvas)
      ctx.save();
      ctx.beginPath();
      ctx.rect(halfBufW, 0, this.canvas.width - halfBufW, this.canvas.height);
      ctx.clip();
      this.renderEye(
        this.rightCtx,
        this.cssW,
        this.cssH,
        this.scaleX,
        this.scaleY,
        +1,
        depthPx,
        isWrongReveal,
        shakeX,
        shakeY
      );
      ctx.drawImage(this.rightCanvas, halfBufW, 0, halfBufW, this.canvas.height);
      ctx.restore();

      // Crisp 1px divider line for Half-SBS alignment
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(halfBufW - 1, 0, 2, this.canvas.height);
      void halfCssW;
    } else {
      // Anaglyph 3D (Red / Cyan): GPU-fast additive channel compositing!
      this.renderEye(this.leftCtx, this.cssW, this.cssH, this.scaleX, this.scaleY, -1, depthPx, isWrongReveal, shakeX, shakeY);
      this.renderEye(this.rightCtx, this.cssW, this.cssH, this.scaleX, this.scaleY, +1, depthPx, isWrongReveal, shakeX, shakeY);

      // Filter Left eye to Red only
      this.leftCtx.save();
      this.leftCtx.setTransform(1, 0, 0, 1, 0, 0);
      this.leftCtx.globalCompositeOperation = 'multiply';
      this.leftCtx.fillStyle = '#ff0000';
      this.leftCtx.fillRect(0, 0, this.leftCanvas.width, this.leftCanvas.height);
      this.leftCtx.restore();

      // Filter Right eye to Cyan (Green + Blue) only
      this.rightCtx.save();
      this.rightCtx.setTransform(1, 0, 0, 1, 0, 0);
      this.rightCtx.globalCompositeOperation = 'multiply';
      this.rightCtx.fillStyle = '#00ffff';
      this.rightCtx.fillRect(0, 0, this.rightCanvas.width, this.rightCanvas.height);
      this.rightCtx.restore();

      // Composite Red + Cyan cleanly with additive 'lighter' blend!
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      ctx.drawImage(this.leftCanvas, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(this.rightCanvas, 0, 0);
      ctx.restore();
    }
  };

  dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
  }
}

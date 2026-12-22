import type { AnimationSceneKey, ElementSceneState } from './types';
import {
  drawCalmMysteryScene,
  drawCryingOverlay,
  drawGlowOrb,
  drawSparkleOverlay,
  resetFrameOverlayFlags,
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
  // Season 1: 8th Grade (16 unique scenes)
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
  // Season 2: 9th Grade (14 unique scenes)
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
  // Season 3: 10th Grade Bulgaria (15 unique scenes + grand finale)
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
 * Unlocked native high-FPS (60/120/144/180/240 Hz) 4K HiDPI 2D motion graphics engine.
 * Renders directly in normalized CSS coordinates after DPR scaling so every vector
 * stays razor-sharp on classroom Smart Boards and 4K projectors.
 */
export class AnimationEngine {
  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private rafId: number | null = null;
  private disposed = false;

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
    if (!ctx) {
      throw new Error('2D Canvas context unavailable');
    }
    this.ctx = ctx;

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
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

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
  };

  setScene(key: AnimationSceneKey): void {
    if (this.sceneKey !== key) {
      this.sceneKey = key;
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

    const ctx = this.ctx;
    ctx.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Subtle comic shake for 420ms on wrong reveal
    const isWrongReveal = this.state.revealActive && this.state.revealKind === 'wrong';
    const sinceMistakeMs = isWrongReveal ? Math.max(0, Date.now() - this.state.mistakeTimer) : 9999;
    const shakeAmp = sinceMistakeMs < 420 ? (1 - sinceMistakeMs / 420) * 8 : 0;
    const shakeX = shakeAmp > 0 ? Math.sin(this.elapsed * 58) * shakeAmp : 0;
    const shakeY = shakeAmp > 0 ? Math.cos(this.elapsed * 49) * shakeAmp * 0.55 : 0;

    ctx.save();
    if (shakeAmp > 0) {
      ctx.translate(shakeX, shakeY);
    }

    const showFullScene = this.isTitle || this.state.introActive || this.state.revealActive;
    resetFrameOverlayFlags(this.state.introActive || !this.state.revealActive);

    if (!showFullScene) {
      // Calm, atmospheric Subnautica/Stellaris backdrop while student reads (zero answer spoilers!)
      const accent = this.sceneKey.startsWith('s9_')
        ? '#f59e0b'
        : this.sceneKey.startsWith('s10_')
        ? '#10b981'
        : '#38bdf8';
      drawCalmMysteryScene(ctx, this.cssW, this.cssH, this.elapsed, accent);
    } else {
      const renderer = SCENE_MAP[this.sceneKey] ?? renderS8Shape;
      renderer({
        ctx,
        w: this.cssW,
        h: this.cssH,
        time: this.elapsed,
        t: this.tLerp,
        state: this.state,
        isTitle: this.isTitle,
      });

      // Guarantee sleek Sci-Fi anomaly brackets on ANY wrong reveal (zero emojis/avatars!)
      if (isWrongReveal && !this.isTitle && !wasCryingDrawnThisFrame()) {
        drawCryingOverlay(ctx, this.cssW, this.cssH, this.elapsed, '');
      }

      // Celebratory cyan/gold particles on correct reveal
      if (this.state.revealActive && this.state.revealKind === 'correct' && !this.isTitle) {
        drawSparkleOverlay(ctx, this.cssW, this.cssH, this.elapsed);
      }

      // Subtle Step 0 cinematic story bars during the 10-second auto-playing intro
      if (this.state.introActive && !this.isTitle) {
        const barH = Math.round(this.cssH * 0.05);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
        ctx.fillRect(0, 0, this.cssW, barH);
        ctx.fillRect(0, this.cssH - barH, this.cssW, barH);
        const sweepX = this.cssW * this.state.introProgress;
        drawGlowOrb(ctx, sweepX, this.cssH * 0.5, 190, 'rgba(56,189,248,0.16)', 'rgba(251,191,36,0)');
      }
    }

    ctx.restore();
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

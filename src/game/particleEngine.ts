import type { AnimationSceneKey, ParticleTheme } from './types';

export interface SwarmParticle {
  angle: number;
  orbitRx: number;
  orbitRy: number;
  orbitTilt: number;
  speed: number;
  zBase: number;
  size: number;
  spin: number;
  spinSpeed: number;
  seed: number;
  vertices: [number, number][];
  // Persistent normalized canvas coordinates (-1..1 offset around center) for smooth spring/lerp physics
  curX: number;
  curY: number;
  curZ: number;
  velX: number;
  velY: number;
  alpha: number;
}

function seeded(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Maps every lesson sceneKey to its physical themed particle swarm (zero abrupt spawning!). */
export function getParticleThemeForScene(sceneKey: AnimationSceneKey): ParticleTheme {
  switch (sceneKey) {
    case 's8_winds':
    case 's8_ocean_salt':
    case 's8_ocean_move':
    case 's8_rivers':
    case 's10_waters':
      return 'water';
    case 's8_heat':
    case 's8_water_cycle':
      return 'gas';
    case 's8_climate':
    case 's8_glaciers':
    case 's9_orgs':
    case 's9_pop_struct':
    case 's9_economy':
    case 's9_global':
    case 's10_energy':
    case 'grand_finale':
      return 'crystal';
    case 's9_cities':
      return 'gas';
    case 's9_tertiary':
      return 'water';
    case 's9_secondary':
      return 'crystal';
    default:
      return 'rock';
  }
}

/**
 * Universal 220-particle 2.5D Swarm Engine (100% pure HTML5 2D Canvas, 60 FPS).
 * Particles orbit in deep Z-space during calm reading, smoothly pull inward over ~1.5s
 * with damped spring/lerp physics when forming an illustration, and smoothly dissolve
 * back out on the next question without ever popping/respawning abruptly.
 */
export class ParticleSwarmEngine {
  readonly count: number;
  readonly particles: SwarmParticle[] = [];
  theme: ParticleTheme;
  morphAlpha = 0; // 0 = orbiting swarm, 1 = assembled 2.5D focal illustration
  private pulse = 0;
  private elapsed = 0;

  constructor(count = 220, initialTheme: ParticleTheme = 'rock') {
    this.count = Math.max(200, count);
    this.theme = initialTheme;

    for (let i = 0; i < this.count; i++) {
      const s = i * 1.73 + 11.4;
      const sides = 5 + Math.floor(seeded(s + 3) * 4);
      const vertices: [number, number][] = [];
      for (let v = 0; v < sides; v++) {
        const a = (v / sides) * Math.PI * 2;
        const rad = 0.65 + seeded(s + v * 5.7) * 0.45;
        vertices.push([Math.cos(a) * rad, Math.sin(a) * rad]);
      }

      const angle = seeded(s) * Math.PI * 2;
      const ringFactor = Math.pow(seeded(s + 1.3), 0.72);
      const orbitRx = 0.18 + ringFactor * 0.42;
      const orbitRy = 0.12 + ringFactor * 0.34;
      const zBase = -0.85 + seeded(s + 9.2) * 1.85; // back (-0.85) .. popping forward (+1.0)

      this.particles.push({
        angle,
        orbitRx,
        orbitRy,
        orbitTilt: (seeded(s + 4.1) - 0.5) * 0.55,
        speed: (0.14 + seeded(s + 6.4) * 0.28) * (i % 2 === 0 ? 1 : -1),
        zBase,
        size: 3.5 + seeded(s + 7.9) * 8.5,
        spin: seeded(s + 2.2) * Math.PI * 2,
        spinSpeed: (seeded(s + 8.5) - 0.5) * 1.4,
        seed: s,
        vertices,
        curX: Math.cos(angle) * orbitRx,
        curY: Math.sin(angle) * orbitRy,
        curZ: zBase,
        velX: 0,
        velY: 0,
        alpha: 0.75 + seeded(s + 12.1) * 0.25,
      });
    }
  }

  /** Smoothly switches visual theme by mutating existing particles (zero respawning!). */
  setTheme(nextTheme: ParticleTheme): void {
    this.theme = nextTheme;
  }

  /** Triggers a brief inward accretion shockwave when a student clicks an option. */
  triggerPulse(strength = 1): void {
    this.pulse = Math.max(this.pulse, Math.min(1.5, strength));
  }

  /**
   * Advances physics by dt seconds.
   * Reaches ~95%+ convergence over 1.5s (~90 frames at 60 FPS) in both assemble & dissolve directions.
   */
  update(dt: number, morphTarget: number, speedScale = 1): void {
    const clampedDt = Math.min(0.05, Math.max(0.0005, dt));
    this.elapsed += clampedDt * speedScale;

    // 1.5s smooth exponential curve (tau = 0.42s -> at t=1.5s, 1 - exp(-1.5/0.42) = 0.972)
    const rate = clampedDt / 0.42;
    const blend = 1 - Math.exp(-rate);
    this.morphAlpha += (morphTarget - this.morphAlpha) * blend;
    if (Math.abs(morphTarget - this.morphAlpha) < 0.0005) {
      this.morphAlpha = morphTarget;
    }

    this.pulse *= Math.exp(-clampedDt * 3.5);

    const kSpring = 26;
    const damping = Math.exp(-clampedDt * 8.2);
    const pull = this.morphAlpha;
    const t = this.elapsed;

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.angle += p.speed * clampedDt * (1 + pull * 1.45 + this.pulse * 2.1);
      p.spin += p.spinSpeed * clampedDt * (1 + pull * 1.2);

      const cosT = Math.cos(p.orbitTilt);
      const sinT = Math.sin(p.orbitTilt);
      const ox = Math.cos(p.angle) * p.orbitRx;
      const oy = Math.sin(p.angle) * p.orbitRy;
      const rotX = ox * cosT - oy * sinT;
      const rotY = ox * sinT + oy * cosT;

      // As morphAlpha -> 1, pull swarm inward onto the focal planetary shell!
      const radialScale = 1 - pull * 0.62 - this.pulse * 0.14 * Math.sin(p.seed + t * 4);
      const targetX = rotX * radialScale;
      const targetY = rotY * radialScale + Math.sin(t * 0.8 + p.seed) * 0.014 * (1 - pull);

      const ax = (targetX - p.curX) * kSpring;
      const ay = (targetY - p.curY) * kSpring;
      p.velX = (p.velX + ax * clampedDt) * damping;
      p.velY = (p.velY + ay * clampedDt) * damping;
      p.curX += p.velX * clampedDt;
      p.curY += p.velY * clampedDt;

      // Subtle Z oscillation for vivid 3D RealD / Anaglyph glasses separation
      p.curZ = p.zBase + Math.sin(p.angle + p.seed) * 0.18 * (1 - pull * 0.4);
    }
  }

  /** Renders either the back layer (z < 0) or foreground layer (z >= 0) with stereoscopic parallax. */
  drawLayer(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    layer: 'back' | 'front',
    eyeShift: number,
    depthPx: number,
    accentHex: string,
    revealKind: 'idle' | 'correct' | 'wrong'
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.46;
    const minDim = Math.min(w, h);
    const fadeDuringReveal = 1 - this.morphAlpha * 0.58;

    ctx.save();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const isFront = p.curZ >= 0;
      if ((layer === 'front') !== isFront) continue;

      const parallax = -eyeShift * p.curZ * depthPx;
      const sx = cx + p.curX * w + parallax;
      const sy = cy + p.curY * h;
      const depthScale = 0.62 + (p.curZ + 1) * 0.34;
      const r = p.size * (minDim / 720) * depthScale * (1 - this.morphAlpha * 0.25);

      const alpha = Math.max(0.08, p.alpha * fadeDuringReveal * (isFront ? 0.92 : 0.62));
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(p.spin);
      ctx.globalAlpha = alpha;

      const tint =
        revealKind === 'wrong' && this.morphAlpha > 0.25
          ? '#fb7185'
          : revealKind === 'correct' && this.morphAlpha > 0.25
          ? '#34d399'
          : accentHex;

      if (this.theme === 'water') {
        // Glossy 2D water droplet
        const g = ctx.createRadialGradient(-r * 0.28, -r * 0.32, r * 0.1, 0, 0, r * 1.15);
        g.addColorStop(0, '#e0f2fe');
        g.addColorStop(0.5, '#38bdf8');
        g.addColorStop(1, '#0369a1');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.25);
        ctx.bezierCurveTo(r * 0.95, -r * 0.25, r * 0.92, r * 0.95, 0, r * 1.05);
        ctx.bezierCurveTo(-r * 0.92, r * 0.95, -r * 0.95, -r * 0.25, 0, -r * 1.25);
        ctx.closePath();
        ctx.fill();
      } else if (this.theme === 'gas') {
        // Soft luminous gas molecule ring with glowing core
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.45);
        g.addColorStop(0, '#f0f9ff');
        g.addColorStop(0.42, tint);
        g.addColorStop(1, 'rgba(56,189,248,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,242,254,0.48)';
        ctx.lineWidth = Math.max(0.8, r * 0.12);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.stroke();
      } else if (this.theme === 'crystal') {
        // Faceted glowing crystal diamond
        ctx.fillStyle = i % 3 === 0 ? '#e0f2fe' : tint;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.28);
        ctx.lineTo(r * 0.78, 0);
        ctx.lineTo(0, r * 1.28);
        ctx.lineTo(-r * 0.78, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        // Detailed faceted cosmic rock asteroid
        ctx.fillStyle = i % 5 === 0 ? '#64748b' : i % 3 === 0 ? '#475569' : '#334155';
        ctx.beginPath();
        for (let v = 0; v < p.vertices.length; v++) {
          const [vx, vy] = p.vertices[v];
          if (v === 0) ctx.moveTo(vx * r, vy * r);
          else ctx.lineTo(vx * r, vy * r);
        }
        ctx.closePath();
        ctx.fill();

        // Sunlit rim highlight
        ctx.strokeStyle = i % 4 === 0 ? tint : 'rgba(186,230,253,0.42)';
        ctx.lineWidth = Math.max(0.8, r * 0.12);
        ctx.stroke();

        // Subtle glowing crater speck
        if (i % 6 === 0 && r > 4) {
          ctx.fillStyle = 'rgba(15,23,42,0.45)';
          ctx.beginPath();
          ctx.arc(r * 0.18, r * 0.12, r * 0.24, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Micro star glint on closest foreground particles
      if (isFront && i % 9 === 0 && time > 0) {
        const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time * 2.2 + p.seed));
        ctx.fillStyle = `rgba(255,255,255,${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(-r * 0.25, -r * 0.28, Math.max(1, r * 0.18), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    ctx.restore();
  }
}

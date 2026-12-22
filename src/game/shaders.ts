import * as THREE from 'three';

/**
 * AAA Custom GLSL Gerstner Ocean Shader with:
 * - Multi-directional Gerstner wave vertex displacement
 * - High-frequency multi-octave normal-mapped ripples
 * - Realistic Fresnel sky reflections
 * - Deep blue-to-turquoise depth absorption gradient
 * - Crisp dual-lobe sun specular sparkles
 * - Animated white frothy shoreline foam
 */
export function createOceanShaderMaterial(sunDirection: THREE.Vector3): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: sunDirection.clone().normalize() },
      uSunColor: { value: new THREE.Color(0xfff4e0) },
      uShallowColor: { value: new THREE.Color(0x1fd1d8) },
      uMidColor: { value: new THREE.Color(0x0d78b0) },
      uDeepColor: { value: new THREE.Color(0x083862) },
      uSkyHorizon: { value: new THREE.Color(0xe6cfb0) },
      uSkyZenith: { value: new THREE.Color(0x2e6cb0) },
      uFogColor: { value: new THREE.Color(0x9fbcd4) },
      uFogDensity: { value: 0.0019 },
      uHeightMap: { value: null },
      uHasHeightMap: { value: 0 },
      uStormFactor: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      uniform float uStormFactor;
      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vWaveHeight;

      vec3 gerstnerWave(vec2 dir, float steepness, float wavelength, vec3 p, inout vec3 tangent, inout vec3 binormal) {
        float k = 6.28318 / wavelength;
        float c = sqrt(9.8 / k);
        vec2 d = normalize(dir);
        float f = k * (dot(d, p.xz) - c * uTime * 0.95);
        float a = steepness / k;

        tangent += vec3(
          -d.x * d.x * (steepness * sin(f)),
          d.x * (steepness * cos(f)),
          -d.x * d.y * (steepness * sin(f))
        );
        binormal += vec3(
          -d.x * d.y * (steepness * sin(f)),
          d.y * (steepness * cos(f)),
          -d.y * d.y * (steepness * sin(f))
        );

        return vec3(d.x * (a * cos(f)), a * sin(f), d.y * (a * cos(f)));
      }

      void main() {
        vec3 basePos = (modelMatrix * vec4(position, 1.0)).xyz;
        vec3 tangent = vec3(1.0, 0.0, 0.0);
        vec3 binormal = vec3(0.0, 0.0, 1.0);

        float stormBoost = 1.0 + uStormFactor * 1.15;
        vec3 offset = vec3(0.0);
        offset += gerstnerWave(vec2(1.0, 0.35), 0.14 * stormBoost, 30.0, basePos, tangent, binormal);
        offset += gerstnerWave(vec2(-0.58, 0.81), 0.11 * stormBoost, 18.0, basePos, tangent, binormal);
        offset += gerstnerWave(vec2(0.28, -0.96), 0.085 * stormBoost, 10.5, basePos, tangent, binormal);
        offset += gerstnerWave(vec2(-0.88, -0.42), 0.065 * stormBoost, 6.2, basePos, tangent, binormal);
        offset += gerstnerWave(vec2(0.75, -0.66), 0.04 * stormBoost, 3.8, basePos, tangent, binormal);

        vec3 p = basePos + offset;
        vWorldPos = p;
        vNormal = normalize(cross(binormal, tangent));
        vWaveHeight = offset.y;

        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform vec3 uShallowColor;
      uniform vec3 uMidColor;
      uniform vec3 uDeepColor;
      uniform vec3 uSkyHorizon;
      uniform vec3 uSkyZenith;
      uniform vec3 uFogColor;
      uniform float uFogDensity;
      uniform sampler2D uHeightMap;
      uniform float uHasHeightMap;
      uniform float uStormFactor;

      varying vec3 vWorldPos;
      varying vec3 vNormal;
      varying float vWaveHeight;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += noise(p) * a;
          p = p * 2.07 + vec2(1.7, 9.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // High-frequency multi-octave ripple normal perturbation
        vec2 uvA = vWorldPos.xz * 0.24 + vec2(uTime * 0.14, uTime * 0.08);
        vec2 uvB = vWorldPos.xz * 0.58 - vec2(uTime * 0.18, uTime * 0.11);
        float eps = 0.18;
        float hC = fbm(uvA) * 0.65 + fbm(uvB) * 0.35;
        float hX = fbm(uvA + vec2(eps, 0.0)) * 0.65 + fbm(uvB + vec2(eps, 0.0)) * 0.35;
        float hZ = fbm(uvA + vec2(0.0, eps)) * 0.65 + fbm(uvB + vec2(0.0, eps)) * 0.35;
        vec3 rippleN = normalize(vec3((hC - hX) * 1.15, 1.0, (hC - hZ) * 1.15));
        vec3 N = normalize(vNormal + vec3(rippleN.x * 0.32, 0.0, rippleN.z * 0.32));

        vec3 V = normalize(cameraPosition - vWorldPos);
        vec3 L = normalize(uSunDir);
        vec3 H = normalize(L + V);
        vec3 R = reflect(-V, N);

        // Schlick Fresnel sky reflection
        float ndotv = max(dot(N, V), 0.0);
        float fresnel = 0.04 + 0.96 * pow(1.0 - ndotv, 4.6);

        // Accurate shoreline depth from baked 256x256 terrain heightmap
        float depth = 12.0;
        if (uHasHeightMap > 0.5) {
          vec2 mapUv = (vWorldPos.xz + 120.0) / 240.0;
          if (mapUv.x >= 0.0 && mapUv.x <= 1.0 && mapUv.y >= 0.0 && mapUv.y <= 1.0) {
            float terrainNorm = texture2D(uHeightMap, vec2(mapUv.x, 1.0 - mapUv.y)).r;
            float terrainH = terrainNorm * 45.0 - 15.0;
            depth = max(0.0, -terrainH);
          }
        }

        // Rich turquoise -> cerulean -> abyssal depth gradient
        float shallowBand = exp(-depth * 0.52);
        float midBand = exp(-depth * 0.14);
        vec3 waterColor = mix(uDeepColor, uMidColor, midBand);
        waterColor = mix(waterColor, uShallowColor, shallowBand * 0.85);

        // Subsurface scattering turquoise highlight on sunlit wave crests
        float sss = pow(max(dot(V, -L + N * 0.5), 0.0), 3.0) * smoothstep(0.0, 0.8, vWaveHeight + 0.25);
        waterColor += vec3(0.06, 0.36, 0.38) * sss * (1.0 - uStormFactor * 0.6);

        // Sky gradient reflection
        float skyGrad = smoothstep(0.0, 0.65, max(R.y, 0.0));
        vec3 reflColor = mix(uSkyHorizon, uSkyZenith, skyGrad);
        reflColor = mix(reflColor, uDeepColor * 1.35, uStormFactor * 0.62);

        vec3 color = mix(waterColor, reflColor, fresnel * 0.78);

        // Dual-lobe crisp specular sun sparkles
        float specTight = pow(max(dot(N, H), 0.0), 360.0);
        float specBroad = pow(max(dot(N, H), 0.0), 42.0);
        color += uSunColor * (specTight * 2.1 + specBroad * 0.18) * (1.0 - uStormFactor * 0.72);

        // Animated lacy white shoreline foam + whitecap crests
        float foamNoise = fbm(vWorldPos.xz * 0.85 + vec2(uTime * 0.3, -uTime * 0.22));
        float waveRing = sin(depth * 4.4 - uTime * 2.7 + foamNoise * 3.8) * 0.5 + 0.5;
        float shoreEdge = smoothstep(2.4, 0.08, depth) * (0.45 + 0.55 * waveRing) * smoothstep(0.28, 0.68, foamNoise + 0.18);
        float whitecap = smoothstep(0.68, 1.25, vWaveHeight + foamNoise * 0.42) * (0.18 + uStormFactor * 0.35);
        float foam = clamp(shoreEdge + whitecap, 0.0, 1.0);
        color = mix(color, vec3(0.92, 0.96, 1.0), foam * 0.72);

        // Exponential distance fog matching scene FogExp2
        float dist = length(cameraPosition - vWorldPos);
        float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * dist * dist);
        color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

        float alpha = clamp(0.86 + shallowBand * 0.08 + fresnel * 0.08, 0.84, 0.98);
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthWrite: true,
  });
}

export function createLavaShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        p.y += sin(p.x * 1.2 + uTime * 1.6) * cos(p.z * 1.1 - uTime * 1.3) * 0.18;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.2, 289.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0; float a = 0.5;
        for (int i = 0; i < 4; i++) { v += noise(p) * a; p *= 2.1; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = (vUv - 0.5) * 4.5;
        float n1 = fbm(uv + vec2(uTime * 0.16, -uTime * 0.11));
        float n2 = fbm(uv * 1.8 - vec2(uTime * 0.12, uTime * 0.14) + n1 * 1.2);
        float heat = smoothstep(0.28, 0.78, n2);

        vec3 crust = vec3(0.11, 0.03, 0.02);
        vec3 red = vec3(0.95, 0.22, 0.02);
        vec3 orange = vec3(1.35, 0.62, 0.08);
        vec3 whiteHot = vec3(1.75, 1.4, 0.65);

        vec3 col = mix(crust, red, smoothstep(0.15, 0.5, heat));
        col = mix(col, orange, smoothstep(0.45, 0.78, heat));
        col = mix(col, whiteHot, smoothstep(0.76, 0.96, heat));

        float r = length(vUv - 0.5);
        col *= 1.15 - smoothstep(0.32, 0.52, r) * 0.5;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

export function createOzoneShieldMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uColor: { value: new THREE.Color(0x38bdf8) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vNormal = normalize(normalMatrix * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;
      uniform vec3 uColor;
      varying vec3 vNormal;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        if (uOpacity <= 0.005) discard;
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - abs(dot(viewDir, normalize(vNormal))), 2.4);
        float hexBand = sin(vUv.y * 42.0 - uTime * 1.8) * 0.5 + 0.5;
        float shimmer = 0.7 + 0.3 * sin(vUv.x * 64.0 + uTime * 1.1) * hexBand;
        float alpha = clamp((fresnel * 0.78 + 0.06 * hexBand) * shimmer * uOpacity, 0.0, 0.65);
        vec3 col = mix(uColor, vec3(0.75, 0.96, 1.0), fresnel * 0.65);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export function createRainbowShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0.45 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      varying vec2 vUv;
      vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }
      void main() {
        float edgeFade = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float bandFade = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.8, vUv.y);
        vec3 col = hsv2rgb(vec3(mix(0.0, 0.76, vUv.y), 0.78, 1.0));
        gl_FragColor = vec4(col, edgeFade * bandFade * uOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

export const ColorGradeVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    uVignette: { value: 0.18 },
    uWarmth: { value: 0.042 },
    uSaturation: { value: 1.15 },
    uSharpness: { value: 0.34 },
    uAlarm: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uVignette;
    uniform float uWarmth;
    uniform float uSaturation;
    uniform float uSharpness;
    uniform float uAlarm;
    varying vec2 vUv;
    void main() {
      vec2 stepUv = vec2(1.0 / 1440.0, 1.0 / 900.0);
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 blur = (
        texture2D(tDiffuse, vUv + vec2(stepUv.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv - vec2(stepUv.x, 0.0)).rgb +
        texture2D(tDiffuse, vUv + vec2(0.0, stepUv.y)).rgb +
        texture2D(tDiffuse, vUv - vec2(0.0, stepUv.y)).rgb
      ) * 0.25;
      // Subtle DLSS-like crisp micro-sharpening on leaves, grass & water glints
      vec3 col = clamp(texel.rgb + (texel.rgb - blur) * uSharpness, 0.0, 1.5);

      // Gentle filmic S-curve contrast
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.16);

      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);
      // Golden-hour sunlight warmth in highlights, cool crisp sky shadows
      col.r += uWarmth * luma;
      col.g += uWarmth * 0.35 * luma;
      col.b += uWarmth * (0.45 - luma) * 0.6;

      vec2 centered = vUv - 0.5;
      float vig = 1.0 - dot(centered, centered) * (uVignette * 2.0);
      col *= clamp(vig, 0.68, 1.0);
      if (uAlarm > 0.01) {
        float rim = smoothstep(0.28, 0.68, length(centered));
        col = mix(col, vec3(0.85, 0.14, 0.1), rim * uAlarm * 0.32);
      }
      gl_FragColor = vec4(col, texel.a);
    }
  `,
};


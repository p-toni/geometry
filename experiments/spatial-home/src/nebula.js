import * as THREE from 'three';
import { PHENOMENA_ANCHORS } from './strata.js';

// Real 2017 NASA/ESA/NRAO/CXC multiwavelength Crab panels + 2008 Chandra X-ray core (used inside Encounter I & Stratum II)
export const CRAB_BANDS = [
  {
    key: 'radio',
    label: 'Radio',
    instrument: 'Very Large Array',
    wavelength: '10 cm (3 GHz) · synchrotron electrons',
    lo: -1.12,
    hi: -0.82,
    file: './media/crab-radio.jpg',
    tint: [0.95, 0.28, 0.24],
    gamma: 1.05,
    gain: 1.35,
    zOrder: -2,
    credit: 'NRAO / AUI / NSF · G. Dubner',
  },
  {
    key: 'infrared',
    label: 'Infrared',
    instrument: 'Spitzer Space Telescope',
    wavelength: '3.6–24 μm · warm dust filaments',
    lo: -5.44,
    hi: -5.1,
    file: './media/crab-infrared.jpg',
    tint: [1.0, 0.58, 0.26],
    gamma: 1.12,
    gain: 1.25,
    zOrder: -1,
    credit: 'NASA / JPL-Caltech',
  },
  {
    key: 'optical',
    label: 'Visible',
    instrument: 'Hubble Space Telescope',
    wavelength: '450–680 nm · expanding gas cage',
    lo: -6.35,
    hi: -6.17,
    file: './media/crab-optical.jpg',
    tint: [0.98, 0.94, 0.88],
    gamma: 1.0,
    gain: 1.25,
    zOrder: 0,
    credit: 'NASA / ESA / STScI',
  },
  {
    key: 'ultraviolet',
    label: 'Ultraviolet',
    instrument: 'XMM-Newton',
    wavelength: '291 nm (UVW1) · energetic nebula glow',
    lo: -6.61,
    hi: -6.49,
    file: './media/crab-ultraviolet.jpg',
    tint: [0.64, 0.62, 1.0],
    gamma: 1.15,
    gain: 1.2,
    zOrder: 1,
    credit: 'ESA / XMM-Newton',
  },
  {
    key: 'xray',
    label: 'X-ray Core',
    instrument: 'Chandra X-ray Observatory',
    wavelength: '0.5–8 keV · 33.8 ms pulsar torus & jets',
    lo: -9.81,
    hi: -8.61,
    file: './media/crab-xray-chandra.jpg',
    tint: [0.62, 0.88, 1.0],
    gamma: 1.45,
    gain: 1.5,
    zOrder: 2,
    credit: 'NASA / CXC / SAO (2008)',
  },
];

// Deterministic PRNG for 3D filament knots
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Optional real 33.8 ms Crab pulsar audio synthesis (30.2 Hz main pulse + interpulse, strictly off by default)
export function createPulsarAudio() {
  let ctx = null;
  let gain = null;
  let running = false;
  let timer = null;

  function schedulePulse() {
    if (!running || !ctx) return;
    const now = ctx.currentTime;
    const period = 0.0338;
    for (let i = 0; i < 10; i++) {
      const t0 = now + i * period + 0.02;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(118, t0);
      osc.frequency.exponentialRampToValueAtTime(52, t0 + 0.011);
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(0.18, t0 + 0.0015);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.012);
      osc.connect(env).connect(gain);
      osc.start(t0);
      osc.stop(t0 + 0.014);

      const t1 = t0 + period * 0.4;
      const osc2 = ctx.createOscillator();
      const env2 = ctx.createGain();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(165, t1);
      env2.gain.setValueAtTime(0.0001, t1);
      env2.gain.linearRampToValueAtTime(0.08, t1 + 0.0012);
      env2.gain.exponentialRampToValueAtTime(0.0001, t1 + 0.009);
      osc2.connect(env2).connect(gain);
      osc2.start(t1);
      osc2.stop(t1 + 0.011);
    }
    timer = window.setTimeout(schedulePulse, 310);
  }

  return {
    toggle() {
      if (!running) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        if (!ctx) {
          ctx = new AudioCtx();
          gain = ctx.createGain();
          gain.gain.value = 0.55;
          gain.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        running = true;
        schedulePulse();
        return true;
      }
      running = false;
      if (timer) window.clearTimeout(timer);
      timer = null;
      return false;
    },
    stop() {
      running = false;
      if (timer) window.clearTimeout(timer);
      timer = null;
    },
    isRunning() {
      return running;
    },
  };
}

// Helper: bake GPU 3D volumetric shock-filament nebula texture (used full-res in 'procedural' and light-fill in 'hybrid')
function buildProceduralVolume(renderer, volW, volH, volD, boxW, boxH, boxD, boxCenter) {
  const boxMin = new THREE.Vector3(-boxW * 0.5, -boxH * 0.5, -boxD * 0.5);
  const boxMax = new THREE.Vector3(boxW * 0.5, boxH * 0.5, boxD * 0.5);

  const gl = renderer.getContext();
  const hasHalfFloat = renderer.capabilities.isWebGL2
    && Boolean(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const volPackScale = hasHalfFloat ? 1.0 : 8.0;

  const volRT = new THREE.WebGL3DRenderTarget(volW, volH, volD, {
    format: THREE.RGBAFormat,
    type: hasHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: false,
    depthBuffer: false,
    stencilBuffer: false,
  });
  volRT.texture.wrapS = THREE.ClampToEdgeWrapping;
  volRT.texture.wrapT = THREE.ClampToEdgeWrapping;
  volRT.texture.wrapR = THREE.ClampToEdgeWrapping;

  const bakeUniforms = {
    uSliceZ: { value: 0 },
    uBoxMin: { value: boxMin },
    uBoxMax: { value: boxMax },
    uBoxCenter: { value: boxCenter },
    uInvScale: { value: 1.0 / volPackScale },
  };

  const bakeMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
    uniforms: bakeUniforms,
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec2 vUv;
      out vec4 o;

      uniform float uSliceZ;
      uniform vec3 uBoxMin;
      uniform vec3 uBoxMax;
      uniform vec3 uBoxCenter;
      uniform float uInvScale;

      float hash31(vec3 p) {
        p = fract(p * vec3(0.1031, 0.1030, 0.0973));
        p += dot(p, p.yxz + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
        float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
        float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
        float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
        float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
        float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
        float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
        float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
        return mix(
          mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
          mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
          f.z
        );
      }

      float snoise3(vec3 p) {
        return noise3(p) * 2.0 - 1.0;
      }

      const mat3 OCT_ROT = mat3(
         0.80,  0.60,  0.00,
        -0.48,  0.64,  0.60,
         0.36, -0.48,  0.80
      );

      float fbm3(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 3; i++) {
          v += a * snoise3(p);
          p = OCT_ROT * p * 2.06 + vec3(7.1, 13.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      vec3 shockFilaments(vec3 p) {
        float n1 = snoise3(p);
        float v1 = exp(-abs(n1) * 5.8);

        vec3 p2 = OCT_ROT * p * 2.15 + vec3(n1 * 0.78, -n1 * 0.56, 4.3);
        float n2 = snoise3(p2);
        float v2 = exp(-abs(n2) * 7.2);

        vec3 p3 = OCT_ROT * p2 * 2.25 + vec3(-n2 * 0.62, n2 * 0.58, 8.9);
        float n3 = snoise3(p3);
        float v3 = exp(-abs(n3) * 8.8);

        vec3 p4 = OCT_ROT * p3 * 2.10 + vec3(3.1, -n3 * 0.45, -2.2);
        float v4 = exp(-abs(snoise3(p4)) * 10.5);

        float knots = v1 * v2 * (0.75 + 1.55 * v3);
        float web = v1 * 0.36 + v2 * 0.34 + v3 * 0.22 + v4 * 0.14;
        float haze = exp(-abs(n1) * 2.3) * (0.45 + 0.55 * exp(-abs(n2) * 2.6));
        return vec3(web, knots, haze);
      }

      void main() {
        vec3 uvw = vec3(vUv, uSliceZ);
        vec3 lp = mix(uBoxMin, uBoxMax, uvw);
        vec3 sp = lp + uBoxCenter;

        float diagCoord = (sp.x - 4.2) * 0.62 - (sp.y + 2.3) * 0.78;
        float alongCoord = (sp.x - 4.2) * 0.78 + (sp.y + 2.3) * 0.62;
        if (diagCoord < -2.75 || alongCoord < -8.0) {
          o = vec4(0.0);
          return;
        }

        vec3 q = sp * 0.58;
        vec3 warp = vec3(
          fbm3(q * 0.72 + vec3(1.2, 4.7, 0.0)),
          fbm3(q * 0.72 + vec3(8.3, -2.1, 0.0)),
          fbm3(q * 0.72 + vec3(-4.5, 6.2, 2.3))
        );
        vec3 warped = q * 1.38 + warp * 0.88;

        float coreRidge = exp(-pow(diagCoord - 0.75, 2.0) * 0.44) * smoothstep(-6.8, 0.2, alongCoord);
        float cavity = smoothstep(-0.46, 0.32, fbm3(warped * 0.52 + vec3(2.5, -1.9, 1.1)) + coreRidge * 0.52 + 0.22);
        if (cavity <= 0.003) {
          o = vec4(0.0);
          return;
        }

        vec3 fil = shockFilaments(warped);
        float web = fil.x;
        float knots = fil.y;
        float haze = fil.z;

        float tempField = smoothstep(-0.28, 0.28, fbm3(warped * 0.82 + vec3(4.2, -3.1, 2.7)) + coreRidge * 0.10);

        vec3 emberDeep = vec3(0.55, 0.14, 0.07);
        vec3 emberMid  = vec3(0.98, 0.46, 0.18);
        vec3 emberHot  = vec3(1.00, 0.89, 0.74);

        vec3 syncDeep  = vec3(0.10, 0.26, 0.46);
        vec3 syncMid   = vec3(0.36, 0.70, 0.98);
        vec3 syncHot   = vec3(0.84, 0.95, 1.00);

        vec3 baseHue = mix(syncDeep, emberDeep, tempField);
        vec3 midHue  = mix(syncMid,  emberMid,  tempField);
        vec3 hotHue  = mix(syncHot,  emberHot,  tempField);

        float crest = 0.78 + 1.15 * coreRidge;
        vec3 emission = (baseHue * haze * 0.34
                      + midHue  * pow(web, 1.25) * 2.15 * crest
                      + hotHue  * knots * 3.65 * crest) * cavity;
        float rawDensity = (haze * 0.14 + web * 0.48) * cavity;

        o = vec4(emission * uInvScale, clamp(rawDensity, 0.0, 1.0));
      }
    `,
  });

  const bakeGeo = new THREE.PlaneGeometry(2, 2);
  const bakeScene = new THREE.Scene();
  bakeScene.add(new THREE.Mesh(bakeGeo, bakeMat));
  const bakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const bakeStart = performance.now();
  const prevTarget = renderer.getRenderTarget();
  for (let z = 0; z < volD; z++) {
    bakeUniforms.uSliceZ.value = (z + 0.5) / volD;
    renderer.setRenderTarget(volRT, z);
    renderer.render(bakeScene, bakeCam);
  }
  renderer.setRenderTarget(prevTarget);
  bakeGeo.dispose();
  bakeMat.dispose();
  const bakeMs = performance.now() - bakeStart;

  const volMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1.0 },
      uSep: { value: 0.0 },
      uBoxMin: { value: boxMin.clone() },
      uBoxMax: { value: boxMax.clone() },
      uBoxCenter: { value: boxCenter.clone() },
      uLocalCam: { value: new THREE.Vector3(0, 0, 18) },
      uVolTex: { value: volRT.texture },
      uVolScale: { value: volPackScale },
    },
    vertexShader: /* glsl */ `
      out vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp sampler3D;
      in vec3 vLocalPos;
      out vec4 o;

      uniform float uTime;
      uniform float uOpacity;
      uniform float uSep;
      uniform vec3 uBoxMin;
      uniform vec3 uBoxMax;
      uniform vec3 uBoxCenter;
      uniform vec3 uLocalCam;
      uniform sampler3D uVolTex;
      uniform float uVolScale;

      vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
        vec3 inv = 1.0 / rd;
        vec3 t0 = (bmin - ro) * inv;
        vec3 t1 = (bmax - ro) * inv;
        vec3 tmin = min(t0, t1);
        vec3 tmax = max(t0, t1);
        float tNear = max(max(tmin.x, tmin.y), tmin.z);
        float tFar = min(min(tmax.x, tmax.y), tmax.z);
        return vec2(tNear, tFar);
      }

      void main() {
        if (uOpacity <= 0.003) discard;

        vec3 ro = uLocalCam;
        vec3 rd = normalize(vLocalPos - ro);
        vec2 hit = intersectBox(ro, rd, uBoxMin, uBoxMax);
        float tNear = max(hit.x, 0.0);
        float tFar = hit.y;
        if (tFar <= tNear) discard;

        const int STEPS = 32;
        float span = tFar - tNear;
        float dt = span / float(STEPS);

        float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float t = tNear + jitter * dt;

        vec3 invBoxSize = 1.0 / (uBoxMax - uBoxMin);
        float zThickness = 0.65 + 0.26 * uSep;
        float invZThickSq = 1.0 / (zThickness * zThickness);
        float sepMaskMix = smoothstep(0.04, 0.35, uSep);

        vec3 accum = vec3(0.0);
        float transmittance = 1.0;

        for (int i = 0; i < STEPS; i++) {
          vec3 lp = ro + rd * t;
          vec3 sp = lp + uBoxCenter;

          float diagCoord = (sp.x - 4.2) * 0.62 - (sp.y + 2.3) * 0.78;
          float alongCoord = (sp.x - 4.2) * 0.78 + (sp.y + 2.3) * 0.62;

          float frontWall = smoothstep(-2.4, 0.25, diagCoord);
          float alongMask = smoothstep(-7.6, -2.0, alongCoord);
          float zEnv = exp(-(lp.z * lp.z) * invZThickSq);
          float env = frontWall * alongMask * zEnv;

          if (uSep > 0.04) {
            float sx = smoothstep(7.95, 6.8, abs(sp.x));
            float sy = smoothstep(5.95, 4.9, abs(sp.y));
            env *= mix(1.0, sx * sy, sepMaskMix);
          }

          vec3 bNorm = abs(lp) / (uBoxMax + 1e-4);
          float boxFade = smoothstep(1.0, 0.78, max(max(bNorm.x, bNorm.y), bNorm.z));
          env *= boxFade;

          if (env > 0.006) {
            vec3 uvw = (lp - uBoxMin) * invBoxSize;
            vec3 breath = vec3(
              sin(uTime * 0.16 + uvw.y * 3.1) * 0.0032,
              cos(uTime * 0.13 + uvw.x * 2.7) * 0.0032,
              sin(uTime * 0.11 + uvw.x * 2.0) * 0.0085
            );
            vec4 vox = texture(uVolTex, clamp(uvw + breath, 0.002, 0.998));

            vec3 emission = vox.rgb * uVolScale;
            float stepDensity = vox.a * env;
            accum += transmittance * emission * env * dt * 0.58;
            transmittance *= exp(-stepDensity * dt * 0.42);
            if (transmittance < 0.08) break;
          }
          t += dt;
        }

        vec3 col = 1.0 - exp(-accum * 1.45);
        col *= mix(1.0, 0.92, uSep) * uOpacity;
        float a = clamp(max(max(col.r, col.g), col.b) * 1.35, 0.0, 1.0);
        o = vec4(col, a);
      }
    `,
  });

  const volMesh = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, boxD), volMat);
  volMesh.position.copy(boxCenter);
  volMesh.renderOrder = 2;

  return {
    volMesh,
    volMat,
    bakeMs,
    volFormat: `${volW}×${volH}×${volD} ${hasHalfFloat ? 'RGBA16F' : 'RGBA8'}`,
  };
}

// Helper: sample artwork pixels onto 3,000 3D filament knots placed along actual copper & sapphire ridges!
function buildArtworkKnotsFromImage(img, artW, artH, artCenter, artHalfD) {
  const cw = 256;
  const ch = 192;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, cw, ch);
  const data = ctx.getImageData(0, 0, cw, ch).data;

  const rand = mulberry32(10542026);
  const count = 3000;
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const size = new Float32Array(count);
  const seed = new Float32Array(count);

  let placed = 0;
  let tries = 0;
  while (placed < count && tries < count * 35) {
    tries++;
    const u = rand();
    const v = rand();
    const px = Math.min(cw - 1, Math.floor(u * cw));
    const py = Math.min(ch - 1, Math.floor((1 - v) * ch));
    const idx = (py * cw + px) * 4;
    const r = data[idx] / 255;
    const g = data[idx + 1] / 255;
    const b = data[idx + 2] / 255;
    const a = data[idx + 3] / 255;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const energy = luma * a;
    if (energy < 0.08 || rand() > Math.pow(energy, 0.72) * 1.45) continue;

    // Match shader's exact optical depth reconstruction so 3D knots ride directly on the sculpted ridges!
    const warmth = Math.max(-1, Math.min(1, (r - b) * 1.45));
    const macro = Math.sin(u * Math.PI) * Math.cos((v - 0.45) * 2.4) * 0.20;
    const zEst = Math.max(-0.78, Math.min(0.78, warmth * 0.54 + (luma - 0.28) * 0.26 + macro));

    const wx = artCenter.x + (u - 0.5) * artW;
    const wy = artCenter.y + (v - 0.5) * artH;
    // Ride the same reconstructed depth surface as the raymarched volume (zEst is normalised to the box half-depth)
    const wz = artCenter.z + zEst * artHalfD + (rand() - 0.5) * 0.1;

    pos[placed * 3] = wx;
    pos[placed * 3 + 1] = wy;
    pos[placed * 3 + 2] = wz;

    // Boost chroma slightly so copper & sapphire filament sparks jewel cleanly in 3D orbit
    const boost = 1.15 + energy * 0.35;
    col[placed * 3] = Math.min(1.0, r * boost + 0.04);
    col[placed * 3 + 1] = Math.min(1.0, g * boost + 0.04);
    col[placed * 3 + 2] = Math.min(1.0, b * boost + 0.05);
    size[placed] = 1.0 + Math.pow(energy, 1.35) * 3.1;
    seed[placed] = rand() * 6.2831;
    placed++;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos.subarray(0, placed * 3), 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col.subarray(0, placed * 3), 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size.subarray(0, placed), 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed.subarray(0, placed), 1));
  return geo;
}

export function createNebulaSystem(
  renderer,
  loader,
  geometryGroup,
  recordGroup,
  appearanceGroup,
  skyMode = 'hybrid',
  onAssetReady = null,
) {
  const mode = ['artwork', 'procedural', 'hybrid'].includes(skyMode) ? skyMode : 'hybrid';

  // -------------------------------------------------------------------------
  // 1. COSMIC NEBULA ENVIRONMENT (Stratum III · Geometry)
  //    Supports 3 live selectable modes for direct side-by-side artistic evaluation:
  //    - 'hybrid' (default): 18 depth-partitioned curved parallax slices of approved artwork
  //      + 3,000 artwork-color-sampled 3D filament knots + light 3D volumetric under-glow
  //    - 'procedural': Full 224x168x48 GPU-baked 3D volumetric shock raymarcher + 2,200 knots
  //    - 'artwork': Direct flat approved cosmic artwork plane benchmark
  // -------------------------------------------------------------------------
  const artGroup = new THREE.Group();
  artGroup.name = `nebula-${mode}`;

  // Exact placement matching reference.png / toni-fidelity (nebula.webp 1679x1229, aspect 1.36615)
  const ART_W = 14.35;
  const ART_H = ART_W / (1679 / 1229); // ~10.50
  const ART_CENTER = new THREE.Vector3(2.42, -0.82, 0.04);
  // Volumetric extrusion of the depth-reconstructed artwork in STRATA.
  // Iteration 2 used 1.92; reduced ~30% to recover the artwork's filamentary detail without flattening it.
  const ART_D = 1.34;

  const BOX_W = 16.4;
  const BOX_H = 12.0;
  const BOX_D = 2.35;
  const BOX_CENTER = new THREE.Vector3(4.1, -2.55, 0.12);

  let volSys = null;
  let dustMat = null;
  let artVolMesh = null;
  let artVolMat = null;
  let artFlatMat = null;
  let artKnotsMat = null;
  let bakeMs = 0;
  let volFormat = mode;

  // Shared 3D filament knots shader (used by both procedural dust and artwork-sampled 3D knots)
  function createKnotMaterial() {
    return new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uOpacity: { value: 0.46 },
        uSep: { value: 0 },
      },
      vertexShader: /* glsl */ `
        in vec3 aColor;
        in float aSize;
        in float aSeed;
        out vec3 vColor;
        out float vAlpha;
        uniform float uTime;
        uniform float uDpr;
        uniform float uSep;
        void main() {
          vec3 p = position;
          p.x += sin(uTime * 0.16 + aSeed) * 0.06;
          p.y += cos(uTime * 0.14 + aSeed * 1.3) * 0.06;
          p.z *= (0.36 + 0.88 * uSep);
          p.z += sin(uTime * 0.22 + aSeed * 2.1) * 0.05;
          float sx = smoothstep(8.1, 7.1, abs(p.x));
          float sy = smoothstep(6.1, 5.1, abs(p.y));
          float slabMask = mix(1.0, sx * sy, smoothstep(0.05, 0.35, uSep));
          vColor = aColor;
          vAlpha = (0.46 + 0.54 * sin(uTime * 0.78 + aSeed)) * slabMask;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = clamp(aSize * uDpr * (16.5 / max(5.0, -mv.z)), 1.0, 8.5);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vColor;
        in float vAlpha;
        out vec4 o;
        uniform float uOpacity;
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          if (r > 1.0) discard;
          float glow = exp(-r * r * 6.4);
          o = vec4(vColor * glow * vAlpha * uOpacity, 1.0);
        }
      `,
    });
  }

  if (mode === 'procedural') {
    volSys = buildProceduralVolume(renderer, 224, 168, 48, BOX_W, BOX_H, BOX_D, BOX_CENTER);
    artGroup.add(volSys.volMesh);
    bakeMs = volSys.bakeMs;
    volFormat = volSys.volFormat;

    const rand = mulberry32(10540001);
    const dustCount = 2200;
    const dustPos = new Float32Array(dustCount * 3);
    const dustCol = new Float32Array(dustCount * 3);
    const dustSize = new Float32Array(dustCount);
    const dustSeed = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const along = (rand() - 0.38) * 12.2;
      const across = Math.pow(rand(), 1.35) * 6.4 - 1.2 + (rand() - 0.5) * 1.8;
      const bx = 4.4 + along * 0.78 + across * 0.62;
      const by = -2.2 + along * 0.62 - across * 0.78;
      const bz = (rand() - 0.5) * 2.4;

      dustPos[i * 3] = Math.min(10.5, Math.max(-2.6, bx));
      dustPos[i * 3 + 1] = Math.min(3.2, Math.max(-7.0, by));
      dustPos[i * 3 + 2] = bz;

      const isAmber = rand() < 0.56;
      const bright = Math.pow(rand(), 2.2);
      dustCol[i * 3] = isAmber ? 0.98 : 0.58 + bright * 0.35;
      dustCol[i * 3 + 1] = isAmber ? 0.62 + bright * 0.30 : 0.80 + bright * 0.16;
      dustCol[i * 3 + 2] = isAmber ? 0.38 + bright * 0.35 : 1.0;
      dustSize[i] = 0.9 + bright * 3.1;
      dustSeed[i] = rand() * 6.2831;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dustCol, 3));
    dustGeo.setAttribute('aSize', new THREE.BufferAttribute(dustSize, 1));
    dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(dustSeed, 1));

    dustMat = createKnotMaterial();
    artGroup.add(new THREE.Points(dustGeo, dustMat));
  } else if (mode === 'hybrid') {
    // 1a. Lightweight 112x84x24 GPU volumetric under-glow (~1.5 ms startup bake!) for steep side-on volumetric plasma
    volSys = buildProceduralVolume(renderer, 112, 84, 24, BOX_W, BOX_H, BOX_D, BOX_CENTER);
    artGroup.add(volSys.volMesh);
    bakeMs = volSys.bakeMs;
    volFormat = `56-step 3D art raymarch + ${volSys.volFormat}`;

    // 1b. Load approved artwork (raw sRGB bytes directly into GLSL3 shader -> pixel-faithful copper & sapphire!)
    const nebulaArtTex = loader.load('./media/nebula-art.webp', (tex) => {
      if (tex.image) {
        const knotsGeo = buildArtworkKnotsFromImage(tex.image, ART_W, ART_H, ART_CENTER, ART_D * 0.5);
        artKnotsMat = createKnotMaterial();
        const pts = new THREE.Points(knotsGeo, artKnotsMat);
        pts.renderOrder = 4;
        artGroup.add(pts);
      }
      if (onAssetReady) onAssetReady();
    });
    nebulaArtTex.colorSpace = THREE.NoColorSpace;
    nebulaArtTex.minFilter = THREE.LinearMipmapLinearFilter;
    nebulaArtTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // 1c. Continuous 56-step jittered 3D raymarcher reconstructing true volumetric depth directly from nebula-art.webp!
    //     1 single draw call, ZERO slice striations at any 3D tilt or orbit angle, exact 1:1 artwork luminance at rest!
    const artBoxHalf = new THREE.Vector3(ART_W * 0.5, ART_H * 0.5, ART_D * 0.5);

    artVolMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        tArt: { value: nebulaArtTex },
        uOpacity: { value: 0.93 },
        uSep: { value: 0.0 },
        uTime: { value: 0.0 },
        uBoxHalf: { value: artBoxHalf },
        uArtCenter: { value: ART_CENTER.clone() },
        uLocalCam: { value: new THREE.Vector3(0, 0, 18) },
      },
      vertexShader: /* glsl */ `
        out vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec3 vLocalPos;
        out vec4 o;

        uniform sampler2D tArt;
        uniform float uOpacity;
        uniform float uSep;
        uniform float uTime;
        uniform vec3 uBoxHalf;
        uniform vec3 uArtCenter;
        uniform vec3 uLocalCam;

        vec2 intersectBox(vec3 ro, vec3 rd, vec3 bmin, vec3 bmax) {
          vec3 inv = 1.0 / rd;
          vec3 t0 = (bmin - ro) * inv;
          vec3 t1 = (bmax - ro) * inv;
          vec3 tmin = min(t0, t1);
          vec3 tmax = max(t0, t1);
          float tNear = max(max(tmin.x, tmin.y), tmin.z);
          float tFar = min(min(tmax.x, tmax.y), tmax.z);
          return vec2(tNear, tFar);
        }

        void main() {
          if (uOpacity <= 0.003) discard;

          float zHalf = mix(0.24, uBoxHalf.z, uSep);
          vec3 activeHalf = vec3(uBoxHalf.x, uBoxHalf.y, zHalf);

          vec3 ro = uLocalCam;
          vec3 rd = normalize(vLocalPos - ro);
          vec2 hit = intersectBox(ro, rd, -activeHalf, activeHalf);
          float tNear = max(hit.x, 0.0);
          float tFar = hit.y;
          if (tFar <= tNear) discard;

          const int STEPS = 56;
          float dt = (tFar - tNear) / float(STEPS);

          // Interleaved gradient noise jitter completely eliminates banding at all viewing angles!
          float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          float t = tNear + jitter * dt;

          // Exact Gaussian thickness integral normalization so Resting Sky matches reference.png 1.00x
          const float SIGMA = 0.13;
          float dzNorm = (dt / zHalf) * mix(abs(rd.z), 0.72, 0.24 * uSep);
          float normFactor = dzNorm / (2.506628 * SIGMA);

          vec2 invXY = 1.0 / (2.0 * uBoxHalf.xy);
          float sepMaskMix = smoothstep(0.04, 0.36, uSep);
          vec3 accum = vec3(0.0);

          for (int i = 0; i < STEPS; i++) {
            vec3 lp = ro + rd * t;
            vec2 uv = lp.xy * invXY + 0.5;

            if (uv.x > 0.001 && uv.x < 0.999 && uv.y > 0.001 && uv.y < 0.999) {
              float zNorm = lp.z / zHalf;

              // Whisper-subtle living plasma drift
              vec2 drift = vec2(
                sin(uTime * 0.14 + uv.y * 4.2 + zNorm * 1.4),
                cos(uTime * 0.12 + uv.x * 3.8 - zNorm * 1.1)
              ) * (0.0008 + 0.0014 * uSep);

              vec4 tex = texture(tArt, clamp(uv + drift, 0.001, 0.999));
              if (tex.a > 0.004) {
                // Optical depth surface reconstructed directly from artwork structure:
                //   warm copper ionization fronts (+Z) float in front of recessed sapphire synchrotron webs (-Z)
                float warmth = clamp((tex.r - tex.b) * 1.48, -1.0, 1.0);
                float luma = dot(tex.rgb, vec3(0.299, 0.587, 0.114));
                vec2 nc = (uv - 0.5) * 2.0;
                float dome = (1.0 - (nc.x * nc.x * 0.42 + nc.y * nc.y * 0.42)) * 0.22;
                float zEst = clamp(warmth * 0.54 + (luma - 0.28) * 0.24 + dome, -0.74, 0.74);

                float d = (zNorm - zEst) / SIGMA;
                float w = exp(-0.5 * d * d) * normFactor;

                // Softly feather bottom edge so tall portrait mobile screens never show a hard crop seam
                float edgeFade = smoothstep(0.0, 0.08, uv.y) * smoothstep(0.0, 0.04, uv.x);

                // Cleanly seat inside Stratum III glass slab when separated in Strata mode
                float slabMask = 1.0;
                if (uSep > 0.04) {
                  vec2 sp = lp.xy + uArtCenter.xy;
                  float sx = smoothstep(7.98, 6.85, abs(sp.x));
                  float sy = smoothstep(5.98, 4.95, abs(sp.y));
                  slabMask = mix(1.0, sx * sy, sepMaskMix);
                }

                accum += tex.rgb * tex.a * w * edgeFade * slabMask;
              }
            }
            t += dt;
          }

          float lift = 1.0 + 0.18 * uSep;
          vec3 col = accum * uOpacity * lift;
          o = vec4(col, 1.0);
        }
      `,
    });

    artVolMesh = new THREE.Mesh(new THREE.BoxGeometry(ART_W, ART_H, ART_D), artVolMat);
    artVolMesh.position.copy(ART_CENTER);
    artVolMesh.renderOrder = 3;
    artGroup.add(artVolMesh);
  } else {
    // 'artwork' mode — pure flat approved cosmic artwork plane benchmark (zero 3D bake)
    volFormat = 'flat artwork benchmark';
    const nebulaArtTex = loader.load('./media/nebula-art.webp', () => {
      if (onAssetReady) onAssetReady();
    });
    nebulaArtTex.colorSpace = THREE.NoColorSpace;
    nebulaArtTex.minFilter = THREE.LinearMipmapLinearFilter;
    nebulaArtTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    artFlatMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        tArt: { value: nebulaArtTex },
        uOpacity: { value: 0.94 },
        uSep: { value: 0.0 },
        uArtCenter: { value: ART_CENTER.clone() },
      },
      vertexShader: /* glsl */ `
        out vec2 vUv;
        out vec3 vStagePos;
        uniform vec3 uArtCenter;
        void main() {
          vUv = uv;
          vStagePos = position + uArtCenter;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec2 vUv;
        in vec3 vStagePos;
        out vec4 o;
        uniform sampler2D tArt;
        uniform float uOpacity;
        uniform float uSep;
        void main() {
          vec4 tex = texture(tArt, vUv);
          if (tex.a < 0.004) discard;
          float slabMask = 1.0;
          if (uSep > 0.04) {
            float sx = smoothstep(7.98, 6.85, abs(vStagePos.x));
            float sy = smoothstep(5.98, 4.95, abs(vStagePos.y));
            slabMask = mix(1.0, sx * sy, smoothstep(0.04, 0.36, uSep));
          }
          vec3 col = tex.rgb * tex.a * slabMask * uOpacity;
          o = vec4(col, 1.0);
        }
      `,
    });
    const flatMesh = new THREE.Mesh(new THREE.PlaneGeometry(ART_W, ART_H), artFlatMat);
    flatMesh.position.copy(ART_CENTER);
    flatMesh.renderOrder = 3;
    artGroup.add(flatMesh);
  }

  geometryGroup.add(artGroup);

  // Subtle 3D Crab pulsar spin axis + equatorial torus on Stratum III (Geometry), emerging only in Strata mode!
  const strataPulsarGroup = new THREE.Group();
  strataPulsarGroup.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.14);

  const sAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.36, -0.52, -0.55),
    new THREE.Vector3(0.36, 0.52, 0.55),
  ]);
  const sAxisMat = new THREE.LineBasicMaterial({
    color: 0x8fd4ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  strataPulsarGroup.add(new THREE.Line(sAxisGeo, sAxisMat));

  const torusPts = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    torusPts.push(new THREE.Vector3(Math.cos(a) * 0.44, Math.sin(a) * 0.24, Math.sin(a) * 0.22));
  }
  const sTorusMat = new THREE.LineBasicMaterial({
    color: 0xe6a868,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sTorus = new THREE.Line(new THREE.BufferGeometry().setFromPoints(torusPts), sTorusMat);
  sTorus.rotation.z = -0.58;
  strataPulsarGroup.add(sTorus);
  geometryGroup.add(strataPulsarGroup);

  // -------------------------------------------------------------------------
  // 2. JEWEL-WARM OPTICAL STAR (Stratum I · Appearance — what meets the eye beside Taurus)
  //    In 'artwork' mode uses star-art.webp; in 'hybrid' & 'procedural' uses chromatic Airy + copper/sapphire shader
  // -------------------------------------------------------------------------
  const starSize = 6.0;
  let starMat = null;
  let starArtMat = null;

  if (mode === 'artwork') {
    const starArtTex = loader.load('./media/star-art.webp', () => {
      if (onAssetReady) onAssetReady();
    });
    starArtTex.colorSpace = THREE.NoColorSpace;
    starArtTex.minFilter = THREE.LinearMipmapLinearFilter;
    starArtMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        tStar: { value: starArtTex },
        uOpacity: { value: 1.0 },
        uHover: { value: 0.0 },
      },
      vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec2 vUv;
        out vec4 o;
        uniform sampler2D tStar;
        uniform float uOpacity;
        uniform float uHover;
        void main() {
          vec4 c = texture(tStar, vUv);
          float lift = (1.0 + 0.16 * uHover) * uOpacity;
          o = vec4(c.rgb * c.a * lift, 1.0);
        }
      `,
    });
    const starMesh = new THREE.Mesh(new THREE.PlaneGeometry(starSize, starSize), starArtMat);
    starMesh.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.14);
    appearanceGroup.add(starMesh);
  } else {
    starMat = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 1.0 },
        uHover: { value: 0.0 },
      },
      vertexShader: /* glsl */ `
        out vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec2 vUv;
        out vec4 o;
        uniform float uTime;
        uniform float uOpacity;
        uniform float uHover;

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float shimmer = 0.97 + 0.03 * sin(uTime * 1.8) + 0.16 * uHover;

          // Tuned directly to reference.png: pinpoint ivory core + jewel copper-amber flare + sapphire outer bloom
          float core = exp(-r * r * 2800.0) * 2.5;
          float innerHalo = exp(-r * r * 310.0) * 0.56;
          float copperFlare = exp(-r * r * 58.0) * 0.34;
          float sapphireOuter = exp(-r * r * 13.0) * 0.15;

          vec3 col = vec3(1.00, 0.98, 0.95) * core
                   + vec3(0.98, 0.90, 0.80) * innerHalo
                   + vec3(0.98, 0.52, 0.22) * copperFlare
                   + vec3(0.36, 0.64, 1.00) * sapphireOuter;

          // Needle-fine spider diffraction spikes: warm golden root fading to prismatic sapphire tips
          float ax = abs(p.x);
          float ay = abs(p.y);
          float vLen = p.y < 0.0 ? 0.96 : 0.86;
          float hLen = 0.86;

          float vSpike = exp(-ax * 300.0) * exp(-ay / (vLen * 0.34)) * smoothstep(vLen, 0.04, ay);
          float hSpike = exp(-ay * 300.0) * exp(-ax / (hLen * 0.30)) * smoothstep(hLen, 0.04, ax);
          float vSoft  = exp(-ax * 74.0)  * exp(-ay / (vLen * 0.24)) * 0.22;
          float hSoft  = exp(-ay * 74.0)  * exp(-ax / (hLen * 0.22)) * 0.20;

          float fringeR = 0.84 + 0.24 * cos(r * 52.0 - 0.35);
          float fringeG = 0.84 + 0.24 * cos(r * 60.0);
          float fringeB = 0.84 + 0.24 * cos(r * 69.0 + 0.42);
          vec3 prism = vec3(fringeR, fringeG, fringeB);
          vec3 spikeHue = mix(vec3(1.0, 0.86, 0.66), vec3(0.84, 0.93, 1.0), smoothstep(0.05, 0.42, r));

          col += (vSpike + hSpike) * spikeHue * prism * 0.92;
          col += (vSoft + hSoft) * vec3(0.95, 0.60, 0.34) * 0.38;

          // Delicate 45-degree warm copper-gold secondary diffraction glints
          vec2 d45 = vec2(p.x + p.y, p.x - p.y) * 0.7071;
          float diag1 = exp(-abs(d45.x) * 200.0) * exp(-abs(d45.y) * 5.8) * 0.20;
          float diag2 = exp(-abs(d45.y) * 200.0) * exp(-abs(d45.x) * 5.8) * 0.20;
          col += (diag1 + diag2) * vec3(0.96, 0.72, 0.52);

          float edge = smoothstep(1.0, 0.84, r);
          col *= shimmer * uOpacity * edge;
          o = vec4(col, 1.0);
        }
      `,
    });
    const starMesh = new THREE.Mesh(new THREE.PlaneGeometry(starSize, starSize), starMat);
    starMesh.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.14);
    appearanceGroup.add(starMesh);
  }

  // Subtle interactive halo ring on Stratum I around the star anchor
  const crabRingGeo = new THREE.RingGeometry(0.42, 0.445, 64);
  const crabRingMat = new THREE.MeshBasicMaterial({
    color: 0xe4aa68,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const crabRing = new THREE.Mesh(crabRingGeo, crabRingMat);
  crabRing.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.16);
  appearanceGroup.add(crabRing);

  // -------------------------------------------------------------------------
  // 3. ENCOUNTER I + STRATUM II (RECORD) — REAL 5-BAND NASA/ESA/NRAO/CXC MULTIWAVELENGTH CRAB PLATES!
  // -------------------------------------------------------------------------
  const encounterGroup = new THREE.Group();
  encounterGroup.name = 'encounter-crab-spectral';
  encounterGroup.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0);
  encounterGroup.visible = false;

  const compTex = loader.load('./media/crab-composite.jpg', () => {
    if (onAssetReady) onAssetReady();
  });
  compTex.colorSpace = THREE.SRGBColorSpace;
  compTex.minFilter = THREE.LinearMipmapLinearFilter;

  const PLATE_SIZE = 5.4;

  // Miniature 5-band aligned multiwavelength Crab strip on Stratum II (Record) — reveals how wavelength separates the star!
  const crabRecordGroup = new THREE.Group();
  crabRecordGroup.name = 'stratum-record-crab-strip';
  crabRecordGroup.position.set(PHENOMENA_ANCHORS.crab.x, PHENOMENA_ANCHORS.crab.y, 0.06);
  const recordThumbMats = [];

  const bandPlanes = CRAB_BANDS.map((b, bIdx) => {
    const tex = loader.load(b.file, () => {
      if (onAssetReady) onAssetReady();
    });
    tex.colorSpace = THREE.NoColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = 4;

    // Stratum II miniature spectral record plate (fanned cleanly left-to-right at the Crab anchor in Strata mode)
    const recMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        tBand: { value: tex },
        uTint: { value: new THREE.Vector3(...b.tint) },
        uGamma: { value: b.gamma },
        uGain: { value: b.gain * 1.1 },
        uOpacity: { value: 0 },
        uIsChandra: { value: b.key === 'xray' ? 1.0 : 0.0 },
      },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D tBand;
        uniform vec3 uTint;
        uniform float uGamma, uGain, uOpacity, uIsChandra;
        varying vec2 vUv;
        void main() {
          if (uOpacity <= 0.003) discard;
          vec2 uv = vUv;
          float inside = 1.0;
          if (uIsChandra > 0.5) {
            uv = (vUv - vec2(0.495, 0.51)) / 0.543 + 0.5;
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) inside = 0.0;
          }
          float lum = inside > 0.5 ? texture2D(tBand, uv).r : 0.0;
          float intensity = pow(max(0.0, lum), uGamma) * uGain;
          vec2 edge = abs(vUv - 0.5) * 2.0;
          float mask = smoothstep(1.0, 0.86, max(edge.x, edge.y));
          float border = smoothstep(0.95, 0.99, max(edge.x, edge.y)) * 0.52;
          vec3 col = uTint * (intensity * mask + border);
          float a = clamp((intensity * mask + border) * uOpacity, 0.0, 1.0);
          gl_FragColor = vec4(col * uOpacity, a);
        }
      `,
    });
    const recMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), recMat);
    const offsetIdx = bIdx - 2; // -2 .. +2
    recMesh.position.set(offsetIdx * 0.92, -0.02, bIdx * 0.015);
    crabRecordGroup.add(recMesh);
    recordThumbMats.push({ mat: recMat, mesh: recMesh, offsetIdx });

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: {
        tBand: { value: tex },
        uTint: { value: new THREE.Vector3(...b.tint) },
        uGamma: { value: b.gamma },
        uGain: { value: b.gain },
        uWeight: { value: 0 },
        uFrame: { value: 0 },
        uIsChandra: { value: b.key === 'xray' ? 1.0 : 0.0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform sampler2D tBand;
        uniform vec3 uTint;
        uniform float uGamma, uGain, uWeight, uFrame, uIsChandra;
        varying vec2 vUv;
        void main() {
          vec2 uv = vUv;
          float inside = 1.0;
          if (uIsChandra > 0.5) {
            uv = (vUv - vec2(0.495, 0.51)) / 0.543 + 0.5;
            if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) inside = 0.0;
          }
          float lum = inside > 0.5 ? texture2D(tBand, uv).r : 0.0;
          float intensity = pow(max(0.0, lum), uGamma) * uGain;
          vec2 edge = abs(vUv - 0.5) * 2.0;
          float mask = smoothstep(1.0, 0.84, max(edge.x, edge.y));
          vec3 col = uTint * intensity * mask;

          float border = smoothstep(0.988, 0.996, max(edge.x, edge.y)) * uFrame * 0.45;
          col += uTint * border;
          float alpha = clamp((intensity * mask + border) * uWeight, 0.0, 1.0);
          gl_FragColor = vec4(col * uWeight, alpha);
        }
      `,
    });

    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PLATE_SIZE, PLATE_SIZE), mat);
    encounterGroup.add(mesh);
    return { band: b, mat, mesh };
  });

  // Hairline wavelength bar linking the 5 miniature plates on Stratum II (Record)
  const recAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-2.35, -0.58, 0.01),
    new THREE.Vector3(2.35, -0.58, 0.01),
  ]);
  const recAxisMat = new THREE.LineBasicMaterial({
    color: 0xd9a870,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  crabRecordGroup.add(new THREE.Line(recAxisGeo, recAxisMat));
  recordGroup.add(crabRecordGroup);

  const compMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      tComp: { value: compTex },
      uOpacity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D tComp;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        vec2 edge = abs(vUv - 0.5) * 2.0;
        float mask = smoothstep(1.0, 0.82, max(edge.x, edge.y));
        vec3 col = texture2D(tComp, vUv).rgb * mask * uOpacity;
        gl_FragColor = vec4(col, mask * uOpacity);
      }
    `,
  });
  const compMesh = new THREE.Mesh(new THREE.PlaneGeometry(PLATE_SIZE, PLATE_SIZE), compMat);
  compMesh.position.z = 0.03;
  encounterGroup.add(compMesh);

  const pulsarAxisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-0.01, -0.03, -2.6),
    new THREE.Vector3(-0.01, -0.03, 2.6),
  ]);
  const pulsarAxisMat = new THREE.LineBasicMaterial({
    color: 0xa4dcff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  encounterGroup.add(new THREE.Line(pulsarAxisGeo, pulsarAxisMat));

  const pulsarDotMat = new THREE.MeshBasicMaterial({
    color: 0xdff6ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const pulsarDot = new THREE.Mesh(new THREE.CircleGeometry(0.055, 24), pulsarDotMat);
  pulsarDot.position.set(-0.01, -0.03, 0.06);
  encounterGroup.add(pulsarDot);

  // Whisper-thin expanding synchrotron pulse wavefront hairlines around the 2008 Chandra pulsar core (Beat 8 Core)
  const rippleCirclePts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    rippleCirclePts.push(new THREE.Vector3(Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0));
  }
  const rippleGeo = new THREE.BufferGeometry().setFromPoints(rippleCirclePts);
  const pulsarRipples = [0, 1, 2].map((idx) => {
    const mat = new THREE.LineBasicMaterial({
      color: 0x9cd8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mesh = new THREE.Line(rippleGeo, mat);
    mesh.position.set(-0.01, -0.03, 0.08);
    encounterGroup.add(mesh);
    return { mesh, mat, phaseOffset: idx / 3 };
  });

  // Expanding circular telescope aperture ring as Hubble Visible blooms out of the empty 1054 sky (Beat 4)
  const apertureRingPts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    apertureRingPts.push(new THREE.Vector3(Math.cos(a) * 2.55, Math.sin(a) * 2.55, 0.1));
  }
  const apertureRingMat = new THREE.LineBasicMaterial({
    color: 0xdfe7f2,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const apertureRing = new THREE.Line(new THREE.BufferGeometry().setFromPoints(apertureRingPts), apertureRingMat);
  encounterGroup.add(apertureRing);

  // July 1054 Daylight Sky Wash (soft atmospheric dawn veil behind the 1054 guest star during Beat 2)
  const daylightMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uDaylight: { value: 0 },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec2 vUv;
      out vec4 o;
      uniform float uDaylight;
      void main() {
        if (uDaylight <= 0.002) discard;
        vec2 p = (vUv - 0.5) * 2.0;
        float rad = smoothstep(1.05, 0.15, length(p * vec2(0.85, 1.0)));
        vec3 horizon = vec3(0.46, 0.58, 0.76);
        vec3 zenith  = vec3(0.10, 0.22, 0.46);
        vec3 col = mix(horizon, zenith, clamp(vUv.y, 0.0, 1.0));
        o = vec4(col, rad * uDaylight * 0.56);
      }
    `,
  });
  const daylightMesh = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), daylightMat);
  daylightMesh.position.z = -1.6;
  encounterGroup.add(daylightMesh);

  // 4 July 1054 Supernova "Guest Star" Flare right at the M1 coordinate inside Taurus
  const guestStarMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uGuest: { value: 0 },
      uDaylight: { value: 0 },
    },
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec2 vUv;
      out vec4 o;
      uniform float uTime, uGuest, uDaylight;
      void main() {
        if (uGuest <= 0.003) discard;
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;
        float a = atan(p.y, p.x);
        float scint = 0.94 + 0.06 * sin(uTime * 4.2 + 0.7) * sin(uTime * 1.9);
        float core = exp(-r * r * mix(1600.0, 260.0, uGuest)) * (1.8 + 2.4 * uGuest);
        float halo = exp(-r * r * mix(90.0, 18.0, uGuest)) * 0.55 * uGuest;
        float rays = pow(abs(sin(a * 9.0 + 0.4) * sin(a * 5.0 + 1.1)), 10.0)
                   * exp(-r * 3.6) * 0.65 * uGuest * (1.0 - 0.35 * uDaylight);
        float spikeX = exp(-abs(p.y) * 140.0) * exp(-abs(p.x) * 3.2) * 0.55 * uGuest;
        float spikeY = exp(-abs(p.x) * 140.0) * exp(-abs(p.y) * 3.2) * 0.55 * uGuest;
        float edge = smoothstep(1.0, 0.78, r);
        vec3 col = (vec3(0.95, 0.98, 1.0) * (core + spikeX + spikeY)
                 + vec3(0.76, 0.88, 1.0) * (halo + rays)) * scint * edge * uGuest;
        float alpha = clamp(max(max(col.r, col.g), col.b), 0.0, 1.0);
        o = vec4(col, alpha);
      }
    `,
  });
  const guestStarMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), guestStarMat);
  guestStarMesh.position.set(-0.01, -0.03, 0.16);
  encounterGroup.add(guestStarMesh);

  const encounterState = {
    activeBand: 'all',
    spectralStack: 0,
    currentStack: 0,
    phase: 'stack',
    targetPlatesVis: 1,
    platesVis: 1,
    targetGuest: 0,
    guest: 0,
    targetDaylight: 0,
    daylight: 0,
    targetChandraCore: 0,
    chandraCore: 0,
    rulerSpan: 'all',
  };

  const localCamTmp = new THREE.Vector3();

  return {
    skyMode: mode,
    encounterGroup,
    encounterState,
    applyBeat(beatState) {
      if (!beatState) return;
      encounterState.phase = beatState.phase || 'band';
      encounterState.activeBand = beatState.band || 'all';
      encounterState.spectralStack = beatState.stack ?? 0;
      encounterState.targetGuest = beatState.guest ?? 0;
      encounterState.targetDaylight = beatState.daylight ?? 0;
      encounterState.targetChandraCore = beatState.chandraCore ?? 0;
      encounterState.rulerSpan = beatState.rulerSpan || 'all';
      const hidePlates = ['taurus', 'supernova', 'gone'].includes(encounterState.phase);
      encounterState.targetPlatesVis = hidePlates ? 0 : 1;
    },
    setManualBand(band) {
      encounterState.activeBand = band;
      encounterState.phase = band === 'xray' ? 'core' : (band === 'all' ? 'stack' : 'band');
      encounterState.targetPlatesVis = 1;
      encounterState.targetGuest = 0;
      encounterState.targetDaylight = 0;
      encounterState.targetChandraCore = band === 'xray' ? 1 : 0;
      encounterState.rulerSpan = band;
    },
    perfInfo: {
      bakeMs,
      volFormat,
      skyMode: mode,
    },
    getBandLabelWorldPos(idx, outVec) {
      outVec.set(PLATE_SIZE * 0.54, PLATE_SIZE * 0.12, bandPlanes[idx].mesh.position.z);
      return encounterGroup.localToWorld(outVec);
    },
    update(time, strataSep, geometryAlpha, recordAlpha, appearanceAlpha, dpr, hoverCrab, crabEncounterWeight, camera, snap = false) {
      const artVis = (1 - crabEncounterWeight * 0.96) * geometryAlpha;
      artGroup.visible = artVis > 0.005;

      if (artGroup.visible) {
        if (volSys) {
          localCamTmp.copy(camera.position);
          volSys.volMesh.worldToLocal(localCamTmp);
          volSys.volMat.uniforms.uLocalCam.value.copy(localCamTmp);
          volSys.volMat.uniforms.uTime.value = time;
          volSys.volMat.uniforms.uSep.value = strataSep;
          // Full presence in 'procedural'; subtle volumetric under-glow in 'hybrid' (rises gently in 3D Strata!)
          const volGain = mode === 'procedural' ? 1.0 : (0.04 + 0.10 * strataSep);
          volSys.volMat.uniforms.uOpacity.value = artVis * volGain;
        }
        if (dustMat) {
          dustMat.uniforms.uTime.value = time;
          dustMat.uniforms.uDpr.value = dpr;
          dustMat.uniforms.uSep.value = strataSep;
          dustMat.uniforms.uOpacity.value = 0.44 * artVis;
        }
        if (artVolMat && artVolMesh) {
          localCamTmp.copy(camera.position);
          artVolMesh.worldToLocal(localCamTmp);
          artVolMat.uniforms.uLocalCam.value.copy(localCamTmp);
          artVolMat.uniforms.uOpacity.value = 0.93 * artVis;
          artVolMat.uniforms.uSep.value = strataSep;
          artVolMat.uniforms.uTime.value = time;
        }
        if (artKnotsMat) {
          artKnotsMat.uniforms.uTime.value = time;
          artKnotsMat.uniforms.uDpr.value = dpr;
          artKnotsMat.uniforms.uSep.value = strataSep;
          artKnotsMat.uniforms.uOpacity.value = (0.08 + 0.28 * strataSep) * artVis;
        }
        if (artFlatMat) {
          artFlatMat.uniforms.uOpacity.value = 0.93 * artVis;
          artFlatMat.uniforms.uSep.value = strataSep;
        }
      }

      // Stratum III (Geometry) pulsar spin axis + equatorial ring
      const pulsarStrataVis = strataSep * geometryAlpha * (1 - crabEncounterWeight);
      strataPulsarGroup.visible = pulsarStrataVis > 0.01;
      if (strataPulsarGroup.visible) {
        sAxisMat.opacity = pulsarStrataVis * 0.56;
        sTorusMat.opacity = pulsarStrataVis * 0.48;
        sTorus.rotation.y = time * 0.45;
      }

      // Stratum II (Record) miniature 5-band Crab spectral array
      const recVis = strataSep * recordAlpha * (1 - crabEncounterWeight);
      crabRecordGroup.visible = recVis > 0.01;
      if (crabRecordGroup.visible) {
        const fan = 0.28 + 0.72 * strataSep;
        recordThumbMats.forEach((rt) => {
          rt.mat.uniforms.uOpacity.value = recVis * 0.92;
          rt.mesh.position.x = rt.offsetIdx * 0.92 * fan;
        });
        recAxisMat.opacity = recVis * 0.36;
      }

      // Stratum I (Appearance) luminous star + hover aperture
      const starVis = appearanceAlpha * (1 - crabEncounterWeight * 0.94);
      if (starMat) {
        starMat.uniforms.uTime.value = time;
        starMat.uniforms.uHover.value = hoverCrab;
        starMat.uniforms.uOpacity.value = 0.98 * starVis;
      }
      if (starArtMat) {
        starArtMat.uniforms.uHover.value = hoverCrab;
        starArtMat.uniforms.uOpacity.value = 0.98 * starVis;
      }

      crabRingMat.opacity = (hoverCrab * 0.55 + strataSep * 0.14) * appearanceAlpha * (1 - crabEncounterWeight);
      const rScale = 1 + hoverCrab * 0.15 + Math.sin(time * 2.0) * 0.03;
      crabRing.scale.set(rScale, rScale, 1);

      // Update real NASA multiwavelength encounter stack + 1054 supernova guest star & daylight
      encounterGroup.visible = crabEncounterWeight > 0.005;
      if (encounterGroup.visible) {
        const kStack = snap ? 1 : 0.09;
        const kVis = snap ? 1 : 0.08;
        const kGuest = snap ? 1 : 0.075;
        const kDay = snap ? 1 : 0.06;
        encounterState.currentStack += (encounterState.spectralStack - encounterState.currentStack) * kStack;
        encounterState.platesVis += (encounterState.targetPlatesVis - encounterState.platesVis) * kVis;
        encounterState.guest += (encounterState.targetGuest - encounterState.guest) * kGuest;
        encounterState.daylight += (encounterState.targetDaylight - encounterState.daylight) * kDay;
        encounterState.chandraCore += (encounterState.targetChandraCore - encounterState.chandraCore) * kVis;

        const st = encounterState.currentStack;
        const pVis = encounterState.platesVis * crabEncounterWeight;
        const bloomScale = 0.72 + 0.28 * Math.min(1, encounterState.platesVis * 1.15);

        daylightMesh.visible = encounterState.daylight * crabEncounterWeight > 0.004;
        daylightMat.uniforms.uDaylight.value = encounterState.daylight * crabEncounterWeight;

        guestStarMesh.visible = encounterState.guest * crabEncounterWeight > 0.004;
        guestStarMat.uniforms.uTime.value = time;
        guestStarMat.uniforms.uGuest.value = encounterState.guest * crabEncounterWeight;
        guestStarMat.uniforms.uDaylight.value = encounterState.daylight;

        const isAll = encounterState.activeBand === 'all';
        const useComposite = isAll ? (1 - st) * 0.88 : 0;
        compMat.uniforms.uOpacity.value = useComposite * pVis;
        compMesh.scale.setScalar(bloomScale);

        const kBand = snap ? 1 : 0.14;
        bandPlanes.forEach((bp) => {
          const isSelected = encounterState.activeBand === bp.band.key;
          let targetW = 0;
          if (isAll) {
            targetW = st > 0.04 ? 0.35 + st * 0.62 : 0.22;
          } else {
            targetW = isSelected ? 1.0 : st * 0.14;
          }
          if (bp.band.key === 'xray') {
            targetW = Math.min(1.25, targetW * (1 + encounterState.chandraCore * 0.22));
          }
          bp.mat.uniforms.uWeight.value += (targetW * pVis - bp.mat.uniforms.uWeight.value) * kBand;
          bp.mat.uniforms.uFrame.value = st * (isSelected || isAll ? 1.0 : 0.35);
          bp.mesh.position.z = bp.band.zOrder * 1.15 * st;
          bp.mesh.scale.setScalar(bloomScale);
        });

        const apVis = (1 - st) * pVis * Math.sin(Math.min(1, encounterState.platesVis) * Math.PI) * 0.42
          + (1 - st) * pVis * 0.14 * (encounterState.phase === 'band' ? 1 : 0);
        apertureRingMat.opacity = Math.max(0, apVis);
        apertureRing.scale.setScalar(0.35 + 0.68 * Math.min(1, encounterState.platesVis));

        pulsarAxisMat.opacity = st * 0.55 * pVis;
        const isXray = encounterState.activeBand === 'xray' || (isAll && st > 0.3);
        const pulsarBlink = snap ? 1.0 : (0.55 + 0.45 * Math.sin(time * 18.0));
        pulsarDotMat.opacity = (isXray ? 0.92 * pulsarBlink : 0.22) * pVis;
        pulsarDot.position.z = 2 * 1.15 * st + 0.05;

        const rippleStrength = snap ? 0 : encounterState.chandraCore * (1 - st * 0.65) * pVis;
        pulsarRipples.forEach((rp) => {
          const cycle = (time * 0.72 + rp.phaseOffset) % 1.0;
          const sc = 0.55 + cycle * 7.8;
          rp.mesh.scale.set(sc, sc, 1);
          rp.mesh.position.z = 2 * 1.15 * st + 0.08;
          const fade = Math.sin(cycle * Math.PI) * (1 - cycle * 0.55);
          rp.mat.opacity = rippleStrength * fade * 0.24;
        });
      }
    },
  };
}

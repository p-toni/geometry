import * as THREE from 'three';
import { STARS, project } from '../lib/taurus.js';

export const STAGE_W = 16;
export const STAGE_H = 12;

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

export function createStarfield(renderer) {
  // -------------------------------------------------------------------------
  // 1. INFINITE 360° PROCEDURAL DEEP-SPACE SKY DOME — GPU-BAKED EQUIRECTANGULAR MAP
  //    Bakes 8-octave 3D fBM cosmic dust ONCE at startup into a 1024x512 render target,
  //    turning 8 fullscreen noise3() evals/pixel into 1 hardware texture fetch/frame!
  // -------------------------------------------------------------------------
  const domeGroup = new THREE.Group();
  domeGroup.name = 'infinite-cosmos-dome';

  const skyRT = new THREE.WebGLRenderTarget(1024, 512, {
    format: THREE.RGBAFormat,
    type: THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: false,
    depthBuffer: false,
    stencilBuffer: false,
  });
  skyRT.texture.wrapS = THREE.RepeatWrapping;
  skyRT.texture.wrapT = THREE.ClampToEdgeWrapping;

  const skyBakeMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    depthTest: false,
    depthWrite: false,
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

      float hash3(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 p) {
        vec3 i = floor(p);
        vec3 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float n000 = hash3(i + vec3(0, 0, 0));
        float n100 = hash3(i + vec3(1, 0, 0));
        float n010 = hash3(i + vec3(0, 1, 0));
        float n110 = hash3(i + vec3(1, 1, 0));
        float n001 = hash3(i + vec3(0, 0, 1));
        float n101 = hash3(i + vec3(1, 0, 1));
        float n011 = hash3(i + vec3(0, 1, 1));
        float n111 = hash3(i + vec3(1, 1, 1));
        return mix(
          mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
          mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
          f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise3(p);
          p = p * 2.05 + vec3(13.1, 7.4, 19.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Exact Three.js SphereGeometry UV -> unit sphere direction
        float phi = vUv.x * 6.28318530718;
        float theta = (1.0 - vUv.y) * 3.14159265359;
        float sinT = sin(theta);
        vec3 d = vec3(-cos(phi) * sinT, cos(theta), sin(phi) * sinT);

        // Subtle diagonal galactic dust lane & warm lower-right undertone (stored as additive dust RGB)
        float band = exp(-pow(dot(d, normalize(vec3(-0.42, 0.62, 0.66))), 2.0) * 6.0);
        float n1 = fbm(d * 3.2);
        float n2 = fbm(d * 7.5 + vec3(n1 * 1.4));
        float dust = smoothstep(0.32, 0.78, n1 * 0.65 + n2 * 0.35);

        vec3 dustCol = vec3(0.012, 0.016, 0.025) * dust * (0.45 + 0.85 * band);
        float lowerRight = smoothstep(-0.1, 0.85, dot(d, normalize(vec3(0.45, -0.35, -0.82))));
        dustCol += vec3(0.020, 0.013, 0.010) * lowerRight * dust;

        // Pack 4x brighter into 8-bit texture for crisp shadow gradation, unpack * 0.25 at render time
        o = vec4(clamp(dustCol * 4.0, 0.0, 1.0), 1.0);
      }
    `,
  });

  const skyBakeGeo = new THREE.PlaneGeometry(2, 2);
  const skyBakeScene = new THREE.Scene();
  skyBakeScene.add(new THREE.Mesh(skyBakeGeo, skyBakeMat));
  const skyBakeCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const skyBakeStart = performance.now();
  const prevTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(skyRT);
  renderer.render(skyBakeScene, skyBakeCam);
  renderer.setRenderTarget(prevTarget);
  skyBakeGeo.dispose();
  skyBakeMat.dispose();
  const skyBakeMs = performance.now() - skyBakeStart;

  const domeMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSkyTex: { value: skyRT.texture },
      uDustIntensity: { value: 1.0 },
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
      uniform sampler2D uSkyTex;
      uniform float uDustIntensity;
      void main() {
        vec3 baseVoid = vec3(0.017, 0.019, 0.026);
        vec3 dustCol = texture(uSkyTex, vUv).rgb * 0.25;
        o = vec4(baseVoid + dustCol * uDustIntensity, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(72, 48, 32), domeMat);
  domeGroup.add(skyDome);

  // 2,400 3D spherical deep-space stars wrapping the entire 360 deg sky at varying radii (26..64)
  const rand = mulberry32(20261209);
  const sphereCount = 2400;
  const sPos = new Float32Array(sphereCount * 3);
  const sCol = new Float32Array(sphereCount * 3);
  const sSize = new Float32Array(sphereCount);
  const sPhase = new Float32Array(sphereCount);

  for (let i = 0; i < sphereCount; i++) {
    // Uniform distribution on sphere
    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const sqrt1u = Math.sqrt(Math.max(0, 1 - u * u));
    const rad = 28 + rand() * 34;
    sPos[i * 3] = rad * sqrt1u * Math.cos(phi);
    sPos[i * 3 + 1] = rad * u;
    sPos[i * 3 + 2] = rad * sqrt1u * Math.sin(phi);

    // Realistic astronomical power-law brightness
    const mag = Math.pow(rand(), 3.4);
    sSize[i] = 1.45 + mag * 4.5;
    // Realistic subtle blackbody color temperatures (cool B/A ivory-blue to warm K pale amber)
    const temp = rand();
    if (temp < 0.25) {
      sCol[i * 3] = 0.78;
      sCol[i * 3 + 1] = 0.86;
      sCol[i * 3 + 2] = 1.0;
    } else if (temp < 0.72) {
      sCol[i * 3] = 0.95;
      sCol[i * 3 + 1] = 0.93;
      sCol[i * 3 + 2] = 0.90;
    } else {
      sCol[i * 3] = 1.0;
      sCol[i * 3 + 1] = 0.86;
      sCol[i * 3 + 2] = 0.72;
    }
    sPhase[i] = rand() * Math.PI * 2;
  }

  const domeStarGeo = new THREE.BufferGeometry();
  domeStarGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  domeStarGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3));
  domeStarGeo.setAttribute('aSize', new THREE.BufferAttribute(sSize, 1));
  domeStarGeo.setAttribute('aPhase', new THREE.BufferAttribute(sPhase, 1));

  const domeStarMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uOpacity: { value: 0.85 },
    },
    vertexShader: /* glsl */ `
      in float aSize;
      in vec3 aColor;
      in float aPhase;
      out vec3 vColor;
      out float vTwinkle;
      uniform float uTime;
      uniform float uDpr;
      void main() {
        vColor = aColor;
        vTwinkle = 0.82 + 0.18 * sin(uTime * 1.1 + aPhase);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * uDpr * (36.0 / max(12.0, -mv.z)), 1.35, 9.5);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vColor;
      in float vTwinkle;
      out vec4 o;
      uniform float uOpacity;
      void main() {
        vec2 d = gl_PointCoord - 0.5;
        float r = length(d) * 2.0;
        if (r > 1.0) discard;
        float core = exp(-r * r * 10.5);
        float halo = exp(-r * r * 3.0) * 0.30;
        float a = (core + halo) * vTwinkle * uOpacity;
        o = vec4(vColor * a, a);
      }
    `,
  });
  domeGroup.add(new THREE.Points(domeStarGeo, domeStarMat));

  // -------------------------------------------------------------------------
  // 2. STRATUM IV (FIELD) — REAL 48 J2000 TAURUS BRIGHT STARS + CONSTELLATION SIGHTLINES
  // -------------------------------------------------------------------------
  const fieldGroup = new THREE.Group();
  fieldGroup.name = 'stratum-field';

  const taurusRand = mulberry32(10540704);
  const realCount = STARS.length;
  const tPos = new Float32Array(realCount * 3);
  const tSize = new Float32Array(realCount);
  const tCol = new Float32Array(realCount * 3);
  const tPhase = new Float32Array(realCount);

  const scaleDeg = 0.28;
  STARS.forEach((star, i) => {
    const [, ra, dec, mag] = star;
    const [gx, gy] = project(ra, dec);
    tPos[i * 3] = 4.97 + gx * scaleDeg;
    tPos[i * 3 + 1] = 3.10 + gy * scaleDeg;
    tPos[i * 3 + 2] = 0.06 + (taurusRand() - 0.5) * 0.16;

    const brightness = Math.max(0.24, Math.min(1.0, (5.8 - mag) / 5.4));
    tSize[i] = 2.8 + brightness * 5.2;
    const isWarm = mag < 1.1;
    tCol[i * 3] = isWarm ? 1.0 : 0.88 + brightness * 0.1;
    tCol[i * 3 + 1] = isWarm ? 0.86 : 0.91 + brightness * 0.08;
    tCol[i * 3 + 2] = isWarm ? 0.72 : 1.0;
    tPhase[i] = taurusRand() * Math.PI * 2;
  });

  const taurusGeo = new THREE.BufferGeometry();
  taurusGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  taurusGeo.setAttribute('aSize', new THREE.BufferAttribute(tSize, 1));
  taurusGeo.setAttribute('aColor', new THREE.BufferAttribute(tCol, 3));
  taurusGeo.setAttribute('aPhase', new THREE.BufferAttribute(tPhase, 1));

  const taurusMat = domeStarMat.clone();
  taurusMat.uniforms = {
    uTime: { value: 0 },
    uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
    uOpacity: { value: 0.82 },
  };
  fieldGroup.add(new THREE.Points(taurusGeo, taurusMat));

  // Subtle Taurus horn guide lines (Aldebaran -> Elnath / zeta Tau) visible in Strata / Field isolation
  const byName = Object.fromEntries(STARS.map((s) => [s[0], s]));
  const hornPairs = [
    ['Aldebaran', 'γ Tau'],
    ['γ Tau', 'δ¹ Tau'],
    ['δ¹ Tau', 'ε Tau'],
    ['ε Tau', 'Elnath'],
    ['Aldebaran', 'ζ Tau'],
  ];
  const linePts = [];
  hornPairs.forEach(([aName, bName]) => {
    const sa = byName[aName];
    const sb = byName[bName];
    if (!sa || !sb) return;
    const [ax, ay] = project(sa[1], sa[2]);
    const [bx, by] = project(sb[1], sb[2]);
    linePts.push(4.97 + ax * scaleDeg, 3.10 + ay * scaleDeg, 0.05);
    linePts.push(4.97 + bx * scaleDeg, 3.10 + by * scaleDeg, 0.05);
  });
  const hornGeo = new THREE.BufferGeometry();
  hornGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePts, 3));
  const hornMat = new THREE.LineBasicMaterial({
    color: 0x8fb4d8,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  fieldGroup.add(new THREE.LineSegments(hornGeo, hornMat));

  // Named Taurus anchor positions (exact J2000 projections matching Stratum IV stars) for Encounter I Beats 1-3
  const taurusAnchors = ['Aldebaran', 'Elnath', 'ζ Tau'].map((name) => {
    const s = byName[name];
    const [gx, gy] = s ? project(s[1], s[2]) : [0, 0];
    return { name, localPos: new THREE.Vector3(4.97 + gx * scaleDeg, 3.10 + gy * scaleDeg, 0.08) };
  });

  return {
    domeGroup,
    group: fieldGroup,
    taurusAnchors,
    perfInfo: {
      bakeMs: skyBakeMs,
    },
    update(time, strataSep, fieldAlpha, dpr, isolatedIdx, rigEuler, taurusBoost = 0) {
      domeMat.uniforms.uDustIntensity.value = 1.0 - strataSep * 0.25;

      domeStarMat.uniforms.uTime.value = time;
      domeStarMat.uniforms.uDpr.value = dpr;
      domeStarMat.uniforms.uOpacity.value = 0.84;

      // Gently co-rotate the infinite cosmic dome with the user's orbit for parallax immersion
      domeGroup.rotation.set(rigEuler.x * 0.22, rigEuler.y * 0.28, rigEuler.z * 0.22);

      taurusMat.uniforms.uTime.value = time;
      taurusMat.uniforms.uDpr.value = dpr;
      taurusMat.uniforms.uOpacity.value = Math.min(1.0, (0.76 + 0.22 * strataSep) * fieldAlpha + taurusBoost * 0.48);

      const hornTarget = isolatedIdx === 3 ? 0.44 : Math.max(strataSep * 0.16, taurusBoost * 0.34);
      hornMat.opacity = Math.min(0.48, hornTarget * Math.max(fieldAlpha, taurusBoost));
    },
  };
}

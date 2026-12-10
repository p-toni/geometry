import * as THREE from 'three';
import { PHENOMENA_ANCHORS } from './strata.js';

// Exact Cu K-alpha fibre diffraction physics parameters (matching three-encounters/photo51)
// I(qR, qz) = sum_{a,b,j} f_a f_b J0(qR * rho) cos(qz * dz)
// NEVER loads or displays any uncleared archival photograph — 100% live GPU mathematics.
const LAMBDA = 1.5418; // Cu K-alpha, angstroms
const PITCH = 34.0;
const PER_TURN = 10.0;
const N_MAX = 30;
const FILM = 0.66;
const RT_SIZE = 512;

export const DIFFRACTION_PRESETS = [
  {
    id: 0,
    label: 'I · One atom',
    caption: 'A single scatterer casts a uniform glow in every direction — no structure yet.',
    n: 1, rP: 0, offset: 0.5, wA: 1, wB: 0, wBase: 0,
  },
  {
    id: 1,
    label: 'II · A column',
    caption: 'A periodic column gathers the scattered X-rays into horizontal layer lines.',
    n: 26, rP: 0, offset: 0.5, wA: 1, wB: 0, wBase: 0,
  },
  {
    id: 2,
    label: 'III · Single helix',
    caption: 'Coiling the column into a helix opens the layer lines into an unmistakable cross.',
    n: 30, rP: 9.5, offset: 0.5, wA: 1, wB: 0, wBase: 0,
  },
  {
    id: 3,
    label: 'IV · Two strands (½)',
    caption: 'A second strand half a turn away cancels every odd layer line cleanly.',
    n: 30, rP: 9.5, offset: 0.5, wA: 1, wB: 1, wBase: 0,
  },
  {
    id: 4,
    label: 'V · DNA B-form (⅜ + bases)',
    caption: 'Shifted to 3/8 of a turn with stacked bases inside: layer line 4 vanishes and the 3.4 Å meridional arcs appear.',
    n: 30, rP: 9.5, offset: 0.375, wA: 1, wB: 1, wBase: 1,
  },
];

export function createDiffractionSystem(renderer, appearanceGroup, recordGroup, geometryGroup) {
  // Check half-float support gracefully
  const gl = renderer.getContext();
  const hasHalfFloat = renderer.capabilities.isWebGL2 && Boolean(gl.getExtension('EXT_color_buffer_float'));
  const target = new THREE.WebGLRenderTarget(RT_SIZE, RT_SIZE, {
    type: hasHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    magFilter: THREE.LinearFilter,
    minFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });

  // Live physical parameters (start on Preset V — full DNA B-form double helix!)
  const params = {
    n: 30,
    rP: 9.5,
    offset: 0.375,
    wA: 1.0,
    wB: 1.0,
    wBase: 1.0,
    rBase: 3.6,
    filmMode: 0, // 0 = luminous silver-blue calculation, 1 = silver-halide film exposure
    targetFilmMode: 0,
    molVis: 1, // 0 = solo unexplained film on Beat 1 (no spoiler!), 1 = 3D scatterer + film side-by-side
    targetMolVis: 1,
    callout: 'none', // 'none' | 'layer4' | 'arc34'
    presetIdx: 4,
  };

  // Smooth interpolation targets so switching presets morphs BOTH the 3D helix and GPU Bessel shadow live!
  const targets = {
    n: params.n,
    rP: params.rP,
    offset: params.offset,
    wA: params.wA,
    wB: params.wB,
    wBase: params.wBase,
  };

  // -------------------------------------------------------------------------
  // 1. OFFSCREEN GPU BESSEL J0 INTEGRATOR (exact Abramowitz & Stegun 9.4.1 / 9.4.3)
  // -------------------------------------------------------------------------
  const physU = {
    uN: { value: 30 },
    uR: { value: new THREE.Vector4() },
    uPhi: { value: new THREE.Vector4() },
    uF: { value: new THREE.Vector4() },
    uK: { value: (2 * Math.PI) / LAMBDA },
    uFilm: { value: FILM },
  };
  const physScene = new THREE.Scene();
  const physCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const physQuad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms: physU,
      vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec2 vUv;
        out vec4 o;
        uniform float uN, uK, uFilm;
        uniform vec4 uR, uPhi, uF;
        const float RISE = ${(PITCH / PER_TURN).toFixed(4)};
        const float TWIST = ${((2 * Math.PI) / PER_TURN).toFixed(6)};

        float J0(float x) {
          x = abs(x);
          if (x < 3.0) {
            float y = (x / 3.0) * (x / 3.0);
            return 1.0 + y * (-2.2499997 + y * (1.2656208 + y * (-0.3163866 + y * (0.0444479 + y * (-0.0039444 + y * 0.00021)))));
          }
          float y = 3.0 / x;
          float f = 0.79788456 + y * (-0.00000077 + y * (-0.0055274 + y * (-0.00009512 + y * (0.00137237 + y * (-0.00072805 + y * 0.00014476)))));
          float th = x - 0.78539816 + y * (-0.04166397 + y * (-0.00003954 + y * (0.00262573 + y * (-0.00054125 + y * (-0.00029333 + y * 0.00013558)))));
          return f * cos(th) / sqrt(x);
        }

        void main() {
          vec2 X = vUv * uFilm;
          float L = sqrt(dot(X, X) + 1.0);
          float qz = uK * X.y / L;
          float qx = uK * X.x / L;
          float qb = uK * (1.0 / L - 1.0);
          float qR = sqrt(qx * qx + qb * qb);

          float I = 0.0;
          int n = int(uN + 0.5);
          for (int a = 0; a < 4; a++) {
            if (uF[a] <= 0.001) continue;
            for (int b = a; b < 4; b++) {
              if (uF[b] <= 0.001) continue;
              float ff = uF[a] * uF[b];
              float ra = uR[a], rb = uR[b];
              float dphi = uPhi[b] - uPhi[a];
              for (int j = (a == b ? 0 : 1 - n); j < n; j++) {
                float sig = 0.42 * float(n);
                float w = exp(-float(j * j) / (sig * sig + 0.01)) * (a == b && j == 0 ? 1.0 : 2.0);
                float ang = dphi + float(j) * TWIST;
                float rho = sqrt(max(0.0, ra * ra + rb * rb - 2.0 * ra * rb * cos(ang)));
                I += ff * w * J0(qR * rho) * cos(qz * float(j) * RISE);
              }
            }
          }
          float ftot = uF.x + uF.y + uF.z + uF.w;
          float norm = 0.0;
          for (int j = -${N_MAX - 1}; j <= ${N_MAX - 1}; j++) {
            int aj = j < 0 ? -j : j;
            if (aj < n) {
              float sig = 0.42 * float(n);
              norm += exp(-float(j * j) / (sig * sig + 0.01));
            }
          }
          I /= max(1e-4, norm * ftot * ftot);
          I *= exp(-qR * qR * 2.6 - qz * qz * 0.8);
          o = vec4(max(I, 0.0), qR, qz, 1.0);
        }
      `,
    }),
  );
  physQuad.frustumCulled = false;
  physScene.add(physQuad);

  let physKey = '';
  function computePhysicsIfDirty() {
    const rB = params.rBase * Math.min(1, params.rP / 9.0);
    const phiB = 2 * Math.PI * params.offset;
    physU.uN.value = Math.max(1, Math.round(params.n));
    physU.uR.value.set(params.rP, params.rP, rB, rB);
    physU.uPhi.value.set(0, phiB, 0.5, phiB - 0.5);
    physU.uF.value.set(params.wA, params.wB, params.wBase * 0.7, params.wBase * 0.7);

    const key = [
      physU.uN.value,
      ...physU.uR.value.toArray().map((v) => v.toFixed(3)),
      ...physU.uPhi.value.toArray().map((v) => v.toFixed(4)),
      ...physU.uF.value.toArray().map((v) => v.toFixed(3)),
    ].join('|');
    if (key === physKey) return;
    physKey = key;

    const prevTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(physScene, physCam);
    renderer.setRenderTarget(prevTarget);
  }

  // -------------------------------------------------------------------------
  // 2. DISPLAY SHADER (renders live GPU diffraction cleanly on both Sky & Encounter III!)
  // -------------------------------------------------------------------------
  function createDisplayMaterial() {
    return new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {
        tI: { value: target.texture },
        uFilm: { value: FILM },
        uOpacity: { value: 1.0 },
        uFilmMode: { value: 0.0 },
        uDisorder: { value: 0.08 },
        uHover: { value: 0.0 },
        uSkySoft: { value: 1.0 }, // 1.0 = ethereal cosmic artwork look; 0.0 = crisp scientific plate
      },
      vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        precision highp float;
        in vec2 vUv;
        out vec4 o;
        uniform sampler2D tI;
        uniform float uFilm, uOpacity, uFilmMode, uDisorder, uHover, uSkySoft;

        float sampleI(vec2 X) {
          vec2 a = abs(X) / uFilm;
          if (a.x > 1.0 || a.y > 1.0) return 0.0;
          return texture(tI, a).r;
        }
        float calc(vec2 X) {
          float s = 0.0, w = 0.0;
          for (int i = -3; i <= 3; i++) {
            float b = float(i) / 3.0 * uDisorder;
            float c = cos(b), sn = sin(b);
            float k = exp(-float(i * i) / 4.0);
            s += sampleI(mat2(c, -sn, sn, c) * X) * k;
            w += k;
          }
          return s / w;
        }
        float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

        void main() {
          vec2 d = (vUv - 0.5) * 2.0;
          float r = length(d);
          if (r > 1.0) discard;
          vec2 X = d * uFilm;
          float I = calc(X);

          // Luminous silver-blue calculation (higher log sensitivity in Encounter III so every layer-line spot & 3.4 A arc gleams)
          float logGain = mix(640.0, 220.0, uSkySoft);
          float lum = log(1.0 + I * logGain) / log(1.0 + logGain);
          // Subtle beam-stop attenuation on center blob in Encounter III so off-axis cross & missing 4th layer line stand out cleanly
          float encCenterDim = mix(smoothstep(0.018, 0.09, r) * 0.55 + 0.45, 1.0, uSkySoft);
          // Subtle Airy bullseye glow at center on the resting cosmic sky
          float bullseye = exp(-r * r * 120.0) * 0.55 + exp(-pow((r - 0.11) / 0.025, 2.0)) * 0.28;
          float skyLum = clamp(lum * mix(1.38, 1.12, uSkySoft) * encCenterDim + bullseye * uSkySoft * 0.55, 0.0, 1.0);
          float radialMask = smoothstep(1.0, 0.34, r);
          float encMask = smoothstep(1.0, 0.88, r);
          float mask = mix(encMask, radialMask, uSkySoft);

          vec3 calcCol = vec3(0.78, 0.88, 0.98) * skyLum * (1.0 + 0.18 * uHover);
          float calcAlpha = clamp(skyLum * 1.25 * mask, 0.0, 1.0);

          // Silver-halide photographic exposure mode (dark exposed spots on warm film paper)
          float q = length(texture(tI, abs(X) / uFilm).gb);
          float water = 0.42 * exp(-pow((q - 2.1) / 0.52, 2.0)) + 0.06 * exp(-q / 0.55);
          float E = I * 62.0 + water;
          E *= 0.86 + 0.28 * hash(vUv * 512.0);
          float density = 1.0 - exp(-E * 1.55);
          vec3 filmPaper = vec3(0.88, 0.87, 0.84);
          vec3 filmCol = filmPaper * (1.0 - 0.84 * density);
          float beamStop = smoothstep(0.04, 0.055, r);
          filmCol = mix(filmPaper * 1.02, filmCol, beamStop);

          vec3 col = mix(calcCol, filmCol, uFilmMode);
          float alpha = mix(calcAlpha, encMask * 0.96, uFilmMode) * uOpacity;
          o = vec4(col, alpha);
        }
      `,
    });
  }

  // Resting Sky / Strata live GPU diffraction cross on Stratum I (Appearance)
  const skyDiffMat = createDisplayMaterial();
  const skyDiffMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), skyDiffMat);
  skyDiffMesh.position.set(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0.12);
  appearanceGroup.add(skyDiffMesh);

  // -------------------------------------------------------------------------
  // 3. 3D HELICAL SCATTERER MOLECULE (sits on Stratum IV Matter AND enlarges in Encounter III!)
  // -------------------------------------------------------------------------
  function buildHelixModel(scaleFactor) {
    const grp = new THREE.Group();
    const sphere = new THREE.SphereGeometry(1, 18, 12);
    const defs = [
      { color: 0xf1ece2, size: 1.35 }, // Strand A phosphates (warm ivory)
      { color: 0xd99b6c, size: 1.35 }, // Strand B phosphates (copper-amber)
      { color: 0x7db8e8, size: 0.92 }, // Base A scatterers (synchrotron ice-blue)
      { color: 0x7db8e8, size: 0.92 }, // Base B scatterers
    ];
    const meshes = defs.map((d) => {
      const mat = new THREE.MeshBasicMaterial({
        color: d.color,
        transparent: true,
        opacity: 0.95,
      });
      const inst = new THREE.InstancedMesh(sphere, mat, N_MAX);
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      grp.add(inst);
      return { inst, mat, size: d.size };
    });

    const backbones = [0xf1ece2, 0xd99b6c].map((hex) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(260 * 3), 3));
      const mat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.55 });
      const line = new THREE.Line(geo, mat);
      grp.add(line);
      return { line, geo, mat };
    });

    const rungsGeo = new THREE.BufferGeometry();
    rungsGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N_MAX * 2 * 3), 3));
    const rungsMat = new THREE.LineBasicMaterial({ color: 0x7db8e8, transparent: true, opacity: 0.32 });
    const rungsLine = new THREE.LineSegments(rungsGeo, rungsMat);
    grp.add(rungsLine);

    const m4 = new THREE.Matrix4();
    function updateHelix(time, masterOpacity) {
      const count = Math.max(1, Math.round(params.n));
      const rB = params.rBase * Math.min(1, params.rP / 9.0);
      const phiB = 2 * Math.PI * params.offset;
      const phases = [0, phiB, 0.5, phiB - 0.5];
      const radii = [params.rP, params.rP, rB, rB];
      const weights = [params.wA, params.wB, params.wBase, params.wBase];
      const z0 = ((count - 1) * (PITCH / PER_TURN)) / 2;

      meshes.forEach((g, gi) => {
        const w = weights[gi];
        g.inst.visible = w > 0.01 && masterOpacity > 0.01;
        if (!g.inst.visible) return;
        g.inst.count = count;
        g.mat.opacity = Math.min(1, w) * masterOpacity;
        const s = g.size * scaleFactor * (0.65 + 0.35 * Math.min(1, w));
        for (let i = 0; i < count; i++) {
          const phi = phases[gi] + (i * 2 * Math.PI) / PER_TURN;
          const y = i * (PITCH / PER_TURN) - z0;
          m4.makeScale(s, s, s).setPosition(
            radii[gi] * Math.cos(phi) * scaleFactor,
            y * scaleFactor,
            radii[gi] * Math.sin(phi) * scaleFactor,
          );
          g.inst.setMatrixAt(i, m4);
        }
        g.inst.instanceMatrix.needsUpdate = true;
      });

      const len = (count - 1) * (PITCH / PER_TURN);
      backbones.forEach((bb, k) => {
        const w = weights[k];
        const show = w > 0.01 && params.rP > 0.6 && count > 2 && masterOpacity > 0.01;
        bb.line.visible = show;
        if (!show) return;
        const arr = bb.geo.attributes.position;
        for (let i = 0; i < 260; i++) {
          const y = (i / 259) * len - z0;
          const phi = phases[k] + (2 * Math.PI * (y + z0)) / PITCH;
          arr.setXYZ(i, params.rP * Math.cos(phi) * scaleFactor, y * scaleFactor, params.rP * Math.sin(phi) * scaleFactor);
        }
        arr.needsUpdate = true;
        bb.mat.opacity = 0.52 * Math.min(1, w) * masterOpacity;
      });

      const showRungs = params.wBase > 0.05 && params.rP > 2.0 && count > 2 && masterOpacity > 0.01;
      rungsLine.visible = showRungs;
      if (showRungs) {
        const rArr = rungsGeo.attributes.position;
        for (let i = 0; i < N_MAX; i++) {
          if (i < count) {
            const y = i * (PITCH / PER_TURN) - z0;
            const p0 = (i * 2 * Math.PI) / PER_TURN;
            const p1 = phiB + p0;
            rArr.setXYZ(i * 2, params.rP * Math.cos(p0) * scaleFactor, y * scaleFactor, params.rP * Math.sin(p0) * scaleFactor);
            rArr.setXYZ(i * 2 + 1, params.rP * Math.cos(p1) * scaleFactor, y * scaleFactor, params.rP * Math.sin(p1) * scaleFactor);
          } else {
            rArr.setXYZ(i * 2, 0, 0, 0);
            rArr.setXYZ(i * 2 + 1, 0, 0, 0);
          }
        }
        rArr.needsUpdate = true;
        rungsMat.opacity = 0.28 * params.wBase * masterOpacity;
      }

      grp.rotation.y = time * 0.34;
    }

    return { group: grp, updateHelix };
  }

  // Compact 3D helix resting on Stratum III (Geometry) directly below the diffraction shadow in Strata mode!
  const strataHelix = buildHelixModel(0.025);
  strataHelix.group.position.set(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0.42);
  geometryGroup.add(strataHelix.group);

  // Stratum II (Record) — Reciprocal-space Bragg measurement reticle (layer lines 1-3, dashed gap at l=4, 3.4 A meridional arcs!)
  const recordReticleGroup = new THREE.Group();
  recordReticleGroup.name = 'stratum-record-bragg-reticle';
  recordReticleGroup.position.set(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0.06);

  const retCirclePts = [];
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    retCirclePts.push(new THREE.Vector3(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0));
  }
  const retBlueMat = new THREE.LineBasicMaterial({
    color: 0x8bc2ee,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  recordReticleGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(retCirclePts), retBlueMat));

  // Layer lines l = +/- 1, 2, 3 + equatorial meridian ticks
  const layerPts = [
    new THREE.Vector3(-1.56, 0, 0), new THREE.Vector3(1.56, 0, 0),
    new THREE.Vector3(0, -1.56, 0), new THREE.Vector3(0, 1.56, 0),
  ];
  for (let l = 1; l <= 3; l++) {
    const y = l * 0.145;
    const xSpan = 0.25 + l * 0.22;
    layerPts.push(
      new THREE.Vector3(-xSpan, y, 0), new THREE.Vector3(xSpan, y, 0),
      new THREE.Vector3(-xSpan, -y, 0), new THREE.Vector3(xSpan, -y, 0),
    );
  }
  // Meridional 3.4 A arc ticks at top and bottom
  for (const sgn of [-1, 1]) {
    for (let s = 0; s < 16; s++) {
      const a0 = (Math.PI * 0.5) * sgn - 0.22 + (s / 16) * 0.44;
      const a1 = (Math.PI * 0.5) * sgn - 0.22 + ((s + 1) / 16) * 0.44;
      layerPts.push(
        new THREE.Vector3(Math.cos(a0) * 1.32, Math.sin(a0) * 1.32, 0.01),
        new THREE.Vector3(Math.cos(a1) * 1.32, Math.sin(a1) * 1.32, 0.01),
      );
    }
  }
  recordReticleGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(layerPts), retBlueMat));

  // Missing 4th layer line dashed copper-amber indicator (l = +/- 4)
  const l4Pts = [];
  const y4 = 4 * 0.145;
  for (const sgn of [-1, 1]) {
    for (let seg = -5; seg <= 4; seg++) {
      const x0 = seg * 0.22;
      const x1 = x0 + 0.11;
      l4Pts.push(new THREE.Vector3(x0, y4 * sgn, 0.02), new THREE.Vector3(x1, y4 * sgn, 0.02));
    }
  }
  const retAmberMat = new THREE.LineBasicMaterial({
    color: 0xe4aa68,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  recordReticleGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(l4Pts), retAmberMat));
  recordGroup.add(recordReticleGroup);

  // -------------------------------------------------------------------------
  // 4. ENCOUNTER III — FULL 3D MOLECULE + X-RAY BEAM + ENLARGED LIVE DIFFRACTION STAGE
  // -------------------------------------------------------------------------
  const encounterGroup = new THREE.Group();
  encounterGroup.name = 'encounter-photo51-3d';
  encounterGroup.position.set(PHENOMENA_ANCHORS.photo51.x, PHENOMENA_ANCHORS.photo51.y, 0);
  encounterGroup.visible = false;

  // 3D molecule on left (-2.15), enlarged live GPU diffraction screen on right (+1.45)
  const encHelix = buildHelixModel(0.036);
  encHelix.group.position.set(-2.05, 0.1, 0.4);
  encounterGroup.add(encHelix.group);

  const encDiffMat = createDisplayMaterial();
  encDiffMat.uniforms.uSkySoft.value = 0.0;
  const encDiffMesh = new THREE.Mesh(new THREE.PlaneGeometry(4.35, 4.35), encDiffMat);
  encDiffMesh.position.set(1.45, 0.1, 0.0);
  encounterGroup.add(encDiffMesh);

  // Subtle translucent circular camera aperture frame around the diffraction calculation (centered in local space so it slides with encDiffMesh!)
  const framePts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    framePts.push(new THREE.Vector3(Math.cos(a) * 2.18, Math.sin(a) * 2.18, 0.02));
  }
  const encFrameMat = new THREE.LineBasicMaterial({
    color: 0x9ec0de,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const encFrameLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(framePts), encFrameMat);
  encFrameLine.position.set(1.45, 0.1, 0.0);
  encounterGroup.add(encFrameLine);

  // Luminous Cu K-alpha X-ray scattering cone connecting the 3D helix to the diffraction film!
  const conePts = [
    new THREE.Vector3(-3.3, 0.1, 0.4), new THREE.Vector3(-2.05, 0.1, 0.4), // incident beam
    new THREE.Vector3(-2.05, 0.1, 0.4), new THREE.Vector3(1.45, 0.1, 0.0), // central transmitted axis
    new THREE.Vector3(-2.05, 0.1, 0.4), new THREE.Vector3(1.45, 1.9, 0.0), // upper scattered ray
    new THREE.Vector3(-2.05, 0.1, 0.4), new THREE.Vector3(1.45, -1.7, 0.0), // lower scattered ray
  ];
  const coneMat = new THREE.LineBasicMaterial({
    color: 0x7db8e8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  encounterGroup.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(conePts), coneMat));

  // Initial computation so the diffraction pattern is immediately ready on frame 1!
  computePhysicsIfDirty();

  return {
    encounterGroup,
    params,
    setPreset(idx) {
      const p = DIFFRACTION_PRESETS[idx];
      if (!p) return;
      params.presetIdx = idx;
      params.targetMolVis = 1;
      params.callout = 'none';
      targets.n = p.n;
      targets.rP = p.rP;
      targets.offset = p.offset;
      targets.wA = p.wA;
      targets.wB = p.wB;
      targets.wBase = p.wBase;
    },
    setOffset(val) {
      params.targetMolVis = 1;
      params.callout = Math.abs(val - 0.375) < 0.015 ? 'layer4' : 'none';
      targets.offset = val;
      if (targets.wB < 0.5) targets.wB = 1.0;
      if (targets.rP < 1.0) targets.rP = 9.5;
      if (targets.n < 10) targets.n = 30;
    },
    setRadius(val) {
      params.targetMolVis = 1;
      targets.rP = val;
      if (targets.n < 10) targets.n = 30;
    },
    setFilmMode(val) {
      params.targetFilmMode = val;
    },
    applyBeat(beatState) {
      if (!beatState) return;
      if (typeof beatState.preset === 'number') {
        const p = DIFFRACTION_PRESETS[beatState.preset];
        if (p) {
          params.presetIdx = beatState.preset;
          targets.n = p.n;
          targets.rP = p.rP;
          targets.offset = p.offset;
          targets.wA = p.wA;
          targets.wB = p.wB;
          targets.wBase = p.wBase;
        }
      }
      if (typeof beatState.offset === 'number') targets.offset = beatState.offset;
      if (typeof beatState.wBase === 'number') targets.wBase = beatState.wBase;
      if (typeof beatState.filmMode === 'number') params.targetFilmMode = beatState.filmMode;
      params.targetMolVis = beatState.hideMolecule ? 0 : 1;
      params.callout = beatState.callout || 'none';
    },
    getCalloutWorldPos(kind, outVec) {
      // Exact Bragg coordinates on the 4.35x4.35 flat film (FILM = 0.66, half-height = 2.175):
      //   l=4 layer line -> X_y = 0.1844 -> local y = +0.608 above film center (+0.1)
      //   3.4 A meridional arc -> X_y = 0.5086 -> local y = +1.676 above film center (+0.1)
      const filmX = encDiffMesh.position.x;
      if (kind === 'layer4') {
        outVec.set(filmX + 1.52, 0.1 + 0.608, 0.04);
      } else {
        outVec.set(filmX + 0.72, 0.1 + 1.676, 0.04);
      }
      return encounterGroup.localToWorld(outVec);
    },
    update(time, strataSep, appearanceAlpha, recordAlpha, geometryAlpha, hoverDiff, diffEncounterWeight, snap = false) {
      // Smoothly interpolate structural physics parameters so live morphing feels fluid & physical
      const k = snap ? 1 : 0.14;
      params.n += (targets.n - params.n) * k;
      params.rP += (targets.rP - params.rP) * k;
      params.offset += (targets.offset - params.offset) * k;
      params.wA += (targets.wA - params.wA) * k;
      params.wB += (targets.wB - params.wB) * k;
      params.wBase += (targets.wBase - params.wBase) * k;
      params.filmMode += (params.targetFilmMode - params.filmMode) * (snap ? 1 : 0.12);
      params.molVis += (params.targetMolVis - params.molVis) * (snap ? 1 : 0.095);

      computePhysicsIfDirty();

      // 1. Stratum I (Appearance) live diffraction shadow
      skyDiffMat.uniforms.uOpacity.value = 0.94 * appearanceAlpha * (1 - diffEncounterWeight);
      skyDiffMat.uniforms.uHover.value = hoverDiff;
      skyDiffMat.uniforms.uSkySoft.value = 1.0 - strataSep * 0.28;
      skyDiffMat.uniforms.uFilmMode.value = 0.0;

      // Stratum II (Record) reciprocal-space Bragg reticle
      const recVis = strataSep * recordAlpha * (1 - diffEncounterWeight);
      recordReticleGroup.visible = recVis > 0.01;
      if (recordReticleGroup.visible) {
        retBlueMat.opacity = recVis * 0.42;
        retAmberMat.opacity = recVis * 0.65;
      }

      // Stratum III (Geometry) rotating 3D double helix emerges when strata separate!
      strataHelix.updateHelix(time, strataSep * geometryAlpha * (1 - diffEncounterWeight));

      // 2. Encounter III: centered solo unexplained film on Beat 1 (molVis=0), slides right beside 3D molecule on Beats 2-8!
      encounterGroup.visible = diffEncounterWeight > 0.005;
      if (encounterGroup.visible) {
        const mv = params.molVis;
        const filmX = 1.45 * mv;
        encDiffMesh.position.x = filmX;
        encFrameLine.position.x = filmX;

        encHelix.group.visible = mv > 0.015;
        if (encHelix.group.visible) {
          encHelix.updateHelix(time, diffEncounterWeight * mv);
        }
        encDiffMat.uniforms.uOpacity.value = diffEncounterWeight;
        encDiffMat.uniforms.uFilmMode.value = params.filmMode;
        encDiffMat.uniforms.uHover.value = 0.15;
        encFrameMat.opacity = 0.32 * diffEncounterWeight;
        coneMat.opacity = 0.24 * diffEncounterWeight * mv;
      }
    },
  };
}

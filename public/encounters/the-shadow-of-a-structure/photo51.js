import * as THREE from 'three';
import { createScore, smooth } from '../lib/score.js';

// ---------- physics ----------
// Fibre diffraction from point scatterers, averaged over rotation about the fibre axis:
//   I(qR, qz) = sum_jk f_j f_k J0(qR * rho_jk) cos(qz * dz_jk)
// Scatterers sit on helical groups; pairs within a group pair depend only on the index difference,
// so the double sum collapses to (groups^2) x (2N - 1) terms per film pixel. Units: angstroms.
const LAMBDA = 1.5418; // Cu K-alpha, the wavelength of the King's College tube
const PITCH = 34;
const PER_TURN = 10;
const N = 30; // three turns per molecule
const FILM = 0.66; // film half-width, in units of the sample-to-film distance
const RT = 512;

// The archival print: beam centre and the 3.4 A meridional arcs, measured in its pixels.
const PRINT = { w: 1580, h: 1788, cx: 765, cy: 857, arc: 527 };
// Photograph 51 is not cleared for publication. Until it is, this encounter never requests the
// print: the panels where it stood show the calculation, labelled as such, and the HUD links to
// the archival record. Set true only once rights are cleared and media/photo51-print.webp is placed.
const PRINT_CLEARED = false;
const PRINT_RECORD = 'https://digital.sciencehistory.org/works/mjir8wn';
const ARC_Y = Math.tan(2 * Math.asin(LAMBDA / (2 * 3.4))); // where 3.4 A lands on a flat film

const END = 142;
const CUES = [0, 15, 23, 29, 39, 51, 65, 72, 80, 90, 101, 114, 127];
const LABELS = ['Photograph 51', 'Not an image', 'A model', 'One atom', 'A column', 'A coil', 'Two strands', 'Three-eighths', 'Bases', 'Film', PRINT_CLEARED ? 'Beside it' : 'The calculation', 'What it fixed', 'End'];

const CAPTIONS = [
  { at: 3, until: 22.5, kind: 'slate', text: 'King’s College London · May 1952<br>Rosalind Franklin, Raymond Gosling' },
  { at: 5, until: 14, kind: 'line', text: 'Photograph 51. Sixty-two hours of X-rays through a fibre of DNA.' },
  { at: 15.5, until: 22.5, kind: 'line', text: 'No lens can focus X-rays into a picture of a molecule.<br>The film records only where they scattered.' },
  { at: 24, until: 28.5, kind: 'line', text: 'To read it, build something and see what it would scatter.' },
  { at: 29, until: 114, kind: 'slate', text: 'Calculated live · point scatterers · Cu Kα, 1.54 Å' },
  { at: 30, until: 38.5, kind: 'line', text: 'One atom scatters in every direction.' },
  { at: 40, until: 50.5, kind: 'line', text: 'A column of them, evenly spaced: the light gathers into lines.' },
  { at: 52, until: 64.5, kind: 'line', text: 'Twist the column into a coil, and the lines break into a cross.' },
  { at: 66, until: 71.5, kind: 'line', text: 'A second strand, half a turn along: every other line cancels.' },
  { at: 72.5, until: 79.5, kind: 'line', text: 'Move it to three-eighths of a turn. The lines return, but the fourth stays dark.' },
  { at: 81, until: 89.5, kind: 'line', text: 'Bases stacked inside, ten to a turn: dark bars at the top and bottom.' },
  { at: 91, until: 100.5, kind: 'line', text: 'Add water, disorder and silver grain.' },
  { at: 102, until: 113.5, kind: 'line', text: PRINT_CLEARED ? 'The photograph, and the calculation.' : 'The model, and what it would scatter. The photograph itself is not reproduced here.' },
  { at: 115, until: 126.5, kind: 'line', text: 'From patterns like these, Franklin read a helix, ten units to a turn,<br>and two strands three-eighths of a turn apart.' },
  { at: 128, until: 9999, kind: 'title', text: 'The shadow of a structure<small>The photograph did not show the molecule.<br>It ruled out most of the molecules it might have been.</small>', fade: 2 },
];

// ---------- renderer ----------
const canvas = document.querySelector('canvas.stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.autoClear = false;

const target = new THREE.WebGLRenderTarget(RT, RT, { type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });

// structure parameters, shared by the physics and the 3D model
const S = {
  n: 1, // scatterers per group
  rP: 0, // strand radius
  offset: 0.5, // second strand, fraction of a turn
  wA: 1, wB: 0, wBase: 0,
  rBase: 3.6,
};

const physU = {
  uN: { value: 1 },
  uR: { value: new THREE.Vector4() }, // radius per group: A, B, baseA, baseB
  uPhi: { value: new THREE.Vector4() }, // phase per group
  uF: { value: new THREE.Vector4() }, // weight per group
  uK: { value: (2 * Math.PI) / LAMBDA },
  uFilm: { value: FILM },
};
const physScene = new THREE.Scene();
const physQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: physU,
  vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    precision highp float;
    in vec2 vUv; out vec4 o;
    uniform float uN, uK, uFilm;
    uniform vec4 uR, uPhi, uF;
    const float RISE = ${(PITCH / PER_TURN).toFixed(4)};
    const float TWIST = ${((2 * Math.PI) / PER_TURN).toFixed(6)};

    // Abramowitz & Stegun 9.4.1 / 9.4.3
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
      // flat film perpendicular to the beam; fibre axis vertical
      vec2 X = vUv * uFilm;
      float L = sqrt(dot(X, X) + 1.0);
      float qz = uK * X.y / L;
      float qx = uK * X.x / L;
      float qb = uK * (1.0 / L - 1.0);
      float qR = sqrt(qx * qx + qb * qb);
      float q2 = qR * qR + qz * qz;

      float I = 0.0;
      int n = int(uN + 0.5);
      for (int a = 0; a < 4; a++) {
        if (uF[a] <= 0.0) continue;
        // the pair (a, b, j) scatters as (b, a, -j): sum b >= a, and j >= 0 when a == b
        for (int b = a; b < 4; b++) {
          if (uF[b] <= 0.0) continue;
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
      for (int j = -${N - 1}; j <= ${N - 1}; j++) { int aj = j < 0 ? -j : j; if (aj < n) { float sig = 0.42 * float(n); norm += exp(-float(j * j) / (sig * sig + 0.01)); } }
      I /= max(1e-4, norm * ftot * ftot);
      // each nucleotide is a cloud, not a point: smeared around the helix more than along it
      I *= exp(-qR * qR * 2.6 - qz * qz * 0.8);
      o = vec4(max(I, 0.0), qR, qz, 1.0);
    }`,
}));
physQuad.frustumCulled = false;
physScene.add(physQuad);
const physCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- film / display ----------
const printTex = PRINT_CLEARED
  ? new THREE.TextureLoader().load('../media/photo51-print.webp')
  : new THREE.DataTexture(new Uint8Array([230, 228, 223, 255]), 1, 1);
printTex.colorSpace = THREE.NoColorSpace;
const filmU = {
  tI: { value: target.texture },
  tPrint: { value: printTex },
  uRes: { value: new THREE.Vector2() },
  uRect: { value: new THREE.Vector4() }, // centre x, y, half-size (device px), unused
  uFilm: { value: FILM },
  uPhoto: { value: 0 }, // 0 luminous calculation, 1 photographic print
  uDisorder: { value: 0 },
  uWater: { value: 0 },
  uPrint: { value: 0 }, // the archival photograph
  uPrintRect: { value: new THREE.Vector4() },
  uAlpha: { value: 0 },
  uTime: { value: 0 },
  uArcY: { value: ARC_Y },
  uPrintGeo: { value: new THREE.Vector4(PRINT.cx / PRINT.w, PRINT.cy / PRINT.h, PRINT.arc / PRINT.w, PRINT.w / PRINT.h) },
  uGain: { value: 1 },
};
const filmQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: filmU,
  transparent: true,
  depthTest: false,
  depthWrite: false,
  vertexShader: 'out vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */ `
    precision highp float;
    in vec2 vUv; out vec4 o;
    uniform sampler2D tI, tPrint;
    uniform vec2 uRes;
    uniform vec4 uRect, uPrintRect, uPrintGeo;
    uniform float uFilm, uPhoto, uDisorder, uWater, uPrint, uAlpha, uTime, uArcY, uGain;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
    float vnoise(vec2 p) {
      vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
    }
    float sampleI(vec2 X) {
      vec2 a = abs(X) / uFilm;
      if (a.x > 1.0 || a.y > 1.0) return 0.0;
      return texture(tI, a).r;
    }
    float calc(vec2 X) {
      // fibres are never perfectly aligned: average over small tilts about the beam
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
    vec3 photograph(vec2 X) {
      // the archival print, scaled so its 3.4 A arcs land where the calculation puts them
      vec2 uv = vec2(uPrintGeo.x + X.x * uPrintGeo.z / uArcY, uPrintGeo.y - X.y * uPrintGeo.z * uPrintGeo.w / uArcY);
      if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.9);
      return texture(tPrint, vec2(uv.x, 1.0 - uv.y)).rgb;
    }
    void main() {
      vec2 px = vUv * uRes;
      vec2 d = (px - uRect.xy) / uRect.z;            // -1..1 across the panel
      if (abs(d.x) > 1.0 || abs(d.y) > 1.0) discard;
      vec2 X = d * uFilm;
      float r = length(X);
      float I = calc(X) * uGain;
      float q = length(texture(tI, abs(X) / uFilm).gb);

      // luminous: the calculation as numbers, log-scaled
      float lum = log(1.0 + I * 160.0) / log(161.0);
      vec3 calcCol = vec3(0.86, 0.9, 1.0) * lum;

      // photographic: exposure -> silver density -> print
      float water = uWater * (0.75 * exp(-pow((q - 2.1) / 0.5, 2.0)) + 0.08 * exp(-q / 0.55));
      float E = I * 55.0 + water;
      float grainField = vnoise(px * 0.55) * 0.6 + hash(px + floor(uTime * 0.0)) * 0.4;
      E *= 0.75 + 0.5 * grainField;
      float density = 1.0 - exp(-E * 1.6);
      vec3 paper = vec3(0.9, 0.895, 0.875);
      vec3 printCol = paper * (1.0 - 0.82 * density);
      float stop = smoothstep(0.03, 0.036, r);         // the beam stop leaves the centre unexposed
      printCol = mix(paper * 1.02, printCol, stop);
      float holder = smoothstep(0.66, 0.64, r);         // the circular camera aperture
      printCol = mix(paper * 0.97, printCol, mix(1.0, holder, uPhoto));

      vec3 col = mix(calcCol, printCol, uPhoto);
      col = mix(col, photograph(X), uPrint);
      float edge = smoothstep(1.0, 0.985, max(abs(d.x), abs(d.y)));
      o = vec4(col, uAlpha * edge);
    }`,
}));
filmQuad.frustumCulled = false;
const flat = new THREE.Scene();
flat.add(filmQuad);
const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

// ---------- the molecule ----------
const SCALE = 1 / 40; // world units per angstrom
const molScene = new THREE.Scene();
const molCam = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
molScene.add(new THREE.HemisphereLight(0xdfe6f0, 0x15130f, 1.6));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(-2, 3, 4);
molScene.add(key);
const molecule = new THREE.Group();
molScene.add(molecule);
const sphere = new THREE.SphereGeometry(1, 20, 14);
const groups = [
  { mat: new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.35, metalness: 0.4 }), size: 1.35 },
  { mat: new THREE.MeshStandardMaterial({ color: 0xe8e4da, roughness: 0.35, metalness: 0.4 }), size: 1.35 },
  { mat: new THREE.MeshStandardMaterial({ color: 0x7f8a96, roughness: 0.6, metalness: 0.1 }), size: 0.95 },
  { mat: new THREE.MeshStandardMaterial({ color: 0x7f8a96, roughness: 0.6, metalness: 0.1 }), size: 0.95 },
].map((g) => {
  const mesh = new THREE.InstancedMesh(sphere, g.mat.clone(), N);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.material.transparent = true;
  molecule.add(mesh);
  return { ...g, mesh };
});
const backbone = [0, 1].map(() => {
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(400 * 3), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xbdb8ac, transparent: true, opacity: 0 }));
  molecule.add(line);
  return line;
});

const groupPhase = () => [0, 2 * Math.PI * S.offset, 0.5, 2 * Math.PI * S.offset - 0.5];
const groupRadius = () => [S.rP, S.rP, S.rBase * Math.min(1, S.rP / 9), S.rBase * Math.min(1, S.rP / 9)];

function updateMolecule(t) {
  const phases = groupPhase();
  const radii = groupRadius();
  const weights = [S.wA, S.wB, S.wBase, S.wBase];
  const count = Math.max(1, Math.round(S.n));
  const m = new THREE.Matrix4();
  const z0 = ((count - 1) * (PITCH / PER_TURN)) / 2;
  groups.forEach((g, gi) => {
    const shown = weights[gi] > 0.01;
    g.mesh.visible = shown;
    if (!shown) return;
    g.mesh.count = count;
    g.mesh.material.opacity = Math.min(1, weights[gi]);
    const s = g.size * SCALE * (0.6 + 0.4 * Math.min(1, weights[gi]));
    for (let i = 0; i < count; i++) {
      const phi = phases[gi] + (i * 2 * Math.PI) / PER_TURN;
      const y = i * (PITCH / PER_TURN) - z0;
      m.makeScale(s, s, s).setPosition(radii[gi] * Math.cos(phi) * SCALE, y * SCALE, radii[gi] * Math.sin(phi) * SCALE);
      g.mesh.setMatrixAt(i, m);
    }
    g.mesh.instanceMatrix.needsUpdate = true;
  });
  backbone.forEach((line, k) => {
    const a = line.geometry.attributes.position;
    const len = (count - 1) * (PITCH / PER_TURN);
    for (let i = 0; i < 400; i++) {
      const y = (i / 399) * len - z0;
      const phi = phases[k] + (2 * Math.PI * (y + z0)) / PITCH;
      a.setXYZ(i, S.rP * Math.cos(phi) * SCALE, y * SCALE, S.rP * Math.sin(phi) * SCALE);
    }
    a.needsUpdate = true;
    line.material.opacity = 0.55 * Math.min(1, weights[k]) * smooth(1, 4, S.rP) * smooth(3, 10, count);
  });
  molecule.rotation.y = t * 0.25;
}

// the pattern depends only on the structure: recompute it only when the structure changes
let physKey = '';
function updatePhysics() {
  physU.uN.value = Math.max(1, Math.round(S.n));
  physU.uR.value.set(...groupRadius());
  physU.uPhi.value.set(...groupPhase());
  physU.uF.value.set(S.wA, S.wB, S.wBase * 0.7, S.wBase * 0.7);
  const key = [physU.uN.value, ...physU.uR.value.toArray(), ...physU.uPhi.value.toArray(),
    ...physU.uF.value.toArray()].join();
  if (key === physKey) return;
  physKey = key;
  renderer.setRenderTarget(target);
  renderer.render(physScene, physCam);
  renderer.setRenderTarget(null);
}

// ---------- layout ----------
const view = { W: 1, H: 1, dpr: 1 };
function layout() {
  view.W = innerWidth;
  view.H = innerHeight;
  renderer.setSize(view.W, view.H, false);
  view.dpr = renderer.getPixelRatio();
  filmU.uRes.value.set(view.W * view.dpr, view.H * view.dpr);
  molCam.aspect = view.W / view.H;
  molCam.updateProjectionMatrix();
}
addEventListener('resize', layout);
layout();

// panel centres and sizes, CSS px. `split` 0 = film alone, centred and large; 1 = molecule | film.
function panels(split) {
  const { W, H } = view;
  const land = W / H > 1.05;
  const full = { x: W / 2, y: H * 0.46, s: Math.min(W, H * 0.82) * 0.46 };
  let film;
  let mol;
  if (land) {
    const s = Math.min(H * 0.34, W * 0.19);
    film = { x: W * 0.7, y: H * 0.45, s };
    mol = { x: W * 0.28, y: H * 0.45, h: H * 0.72 };
  } else {
    // two stacked panels, each with a tag beneath, clear of the slate and the caption
    const s = Math.min(W * 0.33, H * 0.15);
    film = { x: W * 0.5, y: H * 0.53, s };
    mol = { x: W * 0.5, y: H * 0.22, h: H * 0.32 };
  }
  const lerp = THREE.MathUtils.lerp;
  return {
    film: { x: lerp(full.x, film.x, split), y: lerp(full.y, film.y, split), s: lerp(full.s, film.s, split) },
    mol,
    land,
  };
}

const tags = { model: document.getElementById('tag-model'), film: document.getElementById('tag-film') };

// ---------- the score ----------
const OPENING_END = 25.5; // without the print: the calculated film fades out by here, the model fades in after
function story(real) {
  // Without the print, the opening shows what the finished model calculates, on film.
  const t = !PRINT_CLEARED && real < OPENING_END ? 100 : real;
  S.n = THREE.MathUtils.lerp(1, N, smooth(40, 47, t));
  S.rP = 9 * smooth(52, 60, t);
  S.wA = 1;
  S.wB = smooth(65.5, 68, t);
  S.offset = THREE.MathUtils.lerp(0.5, 0.375, smooth(72, 76.5, t));
  S.wBase = smooth(80.5, 85, t);
}

const score = createScore({
  cues: CUES,
  end: END,
  captions: CAPTIONS,
  labels: LABELS,
  render(t) {
    story(t);
    updatePhysics();
    updateMolecule(t);
    filmU.uTime.value = t;

    // the photograph first, alone; then the calculation takes the panel
    const split = smooth(23, 28.5, t);
    const P = panels(split);
    const dpr = view.dpr;
    filmU.uRect.value.set(P.film.x * dpr, (view.H - P.film.y) * dpr, P.film.s * dpr, 0);
    const printShown = PRINT_CLEARED ? 1 - smooth(23, 26, t) : 0;
    filmU.uPrint.value = printShown;
    filmU.uAlpha.value = smooth(2.5, 6, t);
    const film = !PRINT_CLEARED && t < OPENING_END ? 1 : smooth(91, 97, t);
    filmU.uPhoto.value = film;
    filmU.uDisorder.value = 0.09 * film;
    filmU.uWater.value = film;
    if (!PRINT_CLEARED) {
      filmU.uAlpha.value *= t < OPENING_END ? 1 - smooth(23, OPENING_END, t) : smooth(OPENING_END, 28, t);
    }
    filmU.uGain.value = 1;

    renderer.clear();

    // the molecule, framed in its panel
    const beside = PRINT_CLEARED ? smooth(101.5, 105, t) * (1 - smooth(125.5, 128.5, t)) : 0;
    const dim = 1 - 0.7 * smooth(127.5, 131, t);
    filmU.uAlpha.value *= dim;
    const molOn = smooth(27, 31, t) * (1 - beside) * dim;
    groups.forEach((g) => { g.mesh.material.opacity *= molOn; });
    backbone.forEach((l) => { l.material.opacity *= molOn; });
    const height = (N * PITCH) / PER_TURN * SCALE * 1.18;
    const dist = height / (2 * Math.tan(THREE.MathUtils.degToRad(molCam.fov / 2))) * (view.H / P.mol.h);
    molCam.position.set(0, 0, dist);
    molCam.lookAt(0, 0, 0);
    molCam.setViewOffset(view.W, view.H, -(P.mol.x - view.W / 2), -(P.mol.y - view.H / 2), view.W, view.H);
    if (molOn > 0.001) renderer.render(molScene, molCam);
    renderer.render(flat, flatCam);

    // a second panel: the archival print beside the calculation
    if (beside > 0.001) {
      const saved = filmU.uRect.value.clone();
      const mx = P.land ? P.mol.x : view.W / 2;
      const my = P.land ? P.film.y : P.film.y - 2 * P.film.s - 38;
      filmU.uRect.value.set(mx * dpr, (view.H - my) * dpr, P.film.s * dpr, 0);
      filmU.uPrint.value = 1;
      filmU.uAlpha.value = beside;
      renderer.render(flat, flatCam);
      filmU.uRect.value.copy(saved);
      filmU.uPrint.value = printShown;
      tags.model.textContent = 'calculated from the model';
      tags.film.textContent = 'Photograph 51, 1952';
      const below = (y) => `${y + P.film.s + 12}px`;
      tags.model.style.left = `${P.film.x}px`;
      tags.model.style.top = below(P.film.y);
      tags.film.style.left = `${mx}px`;
      tags.film.style.top = below(my);
      tags.model.style.opacity = tags.film.style.opacity = beside.toFixed(3);
    } else if (!PRINT_CLEARED && t < OPENING_END) {
      // The opening panel stands where the photograph would: say what it is, above it, where
      // no caption can cover it.
      tags.film.textContent = 'calculated from the model · not the photograph';
      tags.film.style.left = `${P.film.x}px`;
      tags.film.style.top = `${Math.max(8, P.film.y - P.film.s - 22)}px`;
      tags.film.style.opacity = filmU.uAlpha.value.toFixed(3);
      tags.model.style.opacity = '0';
    } else {
      tags.model.style.opacity = tags.film.style.opacity = '0';
    }
  },
});

if (!PRINT_CLEARED) {
  const record = document.createElement('a');
  record.href = PRINT_RECORD;
  record.target = '_blank';
  record.rel = 'noreferrer';
  record.textContent = 'Photograph 51, at the Science History Institute ↗';
  score.hud.extra.append(record);
}

import * as THREE from 'three';
import { createScore, smooth, windowed } from '../lib/score.js';
import { STARS, project } from '../lib/taurus.js';
import { julianDay, moons } from '../lib/jovian.js';

// ---------- the record ----------
// Jupiter on 7 January 1610, J2000 frame (Standish elements): RA 5h11m, Dec +22.5, in the horns of Taurus.
const JUPITER = { ra: 5.186, dec: 22.55 };
const JD0 = julianDay(1610, 1, 7, 17); // about an hour after sunset at Padua
const FIELD_RJ = 25; // the tube's field, in Jupiter radii (about 19 arcminutes across)
const SPAN_DAYS = 17;
const MOON_GAIN = [1.0, 0.85, 1.3, 0.72];

const NIGHTS = [
  { day: 7, at: 27, until: 38 },
  { day: 8, at: 38, until: 47 },
  { day: 9, at: 47, until: 52, clouds: true },
  { day: 10, at: 52, until: 60 },
  { day: 11, at: 60, until: 68 },
  { day: 12, at: 68, until: 75 },
  { day: 13, at: 75, until: 84 },
  { day: 14, at: 84, until: 87, clouds: true },
  { day: 15, at: 87, until: 96 },
].map((n) => ({ ...n, tau: n.day - 7, pos: moons(JD0 + n.day - 7) }));

const END = 162;
const CUES = [0, 12, 26.5, 38, 47, 52, 60, 68, 75, 84, 87, 96, 106, 118, 132, 146];
const LABELS = ['Padua', 'The tube', '7 Jan', '8 Jan', '9 Jan', '10 Jan', '11 Jan', '12 Jan', '13 Jan', '14 Jan', '15 Jan', 'The record', 'Waves', 'Circles', 'Edge-on', 'End'];

const CAPTIONS = [
  { at: -1, until: 12, kind: 'slate', text: 'Padua, January 1610 · the first hour of the night' },
  { at: 5, until: 11.5, kind: 'line', text: 'Among the stars, one light that does not twinkle.' },
  { at: 14, until: 24.5, kind: 'line', text: 'Two lenses, at either end of a tube.' },
  { at: 30, until: 37.5, kind: 'line', text: 'Beside the planet, three small stars in a line.' },
  { at: 35.5, until: 105.5, kind: 'slate', text: 'Reconstructed from Galileo’s record' },
  { at: 39.5, until: 43, kind: 'line', text: 'All three west. Closer together.' },
  { at: 43, until: 47, kind: 'line', text: 'If Jupiter alone had moved, the stars would still be as far apart.' },
  { at: 47.5, until: 51.5, kind: 'line', text: 'Clouds.' },
  { at: 53, until: 59.5, kind: 'line', text: 'Only two. Both to the east.' },
  { at: 61, until: 67.5, kind: 'line', text: 'Two again, at new distances.' },
  { at: 69, until: 74.5, kind: 'line', text: 'Within three hours, one light becomes two.' },
  { at: 76.5, until: 83.5, kind: 'line', text: 'Four.' },
  { at: 84.5, until: 86.8, kind: 'line', text: 'Clouds.' },
  { at: 88, until: 95.5, kind: 'line', text: 'All four to the west, in a line.' },
  { at: 97, until: 101.5, kind: 'line', text: 'Follow one light across the nights.' },
  { at: 105.5, until: 145.5, kind: 'slate', text: 'Computed paths' },
  { at: 107, until: 117.5, kind: 'line', text: 'Look from above.' },
  { at: 119, until: 131.5, kind: 'line', text: 'Four moons, each on its own circle around Jupiter.' },
  { at: 133, until: 145.5, kind: 'quote', text: '“…three stars in the heavens moving about Jupiter, as Venus and Mercury round the sun.”<small>Galileo, Sidereus Nuncius, 1610 · his conclusion of 11 January</small>' },
  { at: 147, until: 9999, kind: 'title', text: 'Four points of light<small>Jupiter was a centre of motion, too.</small>', fade: 2 },
];

// ---------- renderer ----------
const canvas = document.querySelector('canvas.stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const view = { W: 1, H: 1, dpr: 1, eye: { x: 0, y: 0, r: 1 }, paper: { x: 0, y: 0, h: 1 } };
const flat = new THREE.Scene();
const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const GLSL_NOISE = /* glsl */ `
  float hash(vec2 p) { vec3 p3 = fract(p.xyx * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
`;

function fullscreen(fragmentShader, uniforms, extra = {}) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: 'out vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader,
      ...extra,
    }),
  );
  m.frustumCulled = false;
  return m;
}

// ---------- the night sky (and the dark room) ----------
const skyU = { uRes: { value: new THREE.Vector2() }, uRoom: { value: 0 }, uTime: { value: 0 } };
flat.add(fullscreen(/* glsl */ `
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform vec2 uRes; uniform float uRoom, uTime;
  ${GLSL_NOISE}
  void main() {
    vec3 night = mix(vec3(0.055, 0.06, 0.09), vec3(0.008, 0.01, 0.022), pow(vUv.y, 0.6));
    vec3 room = vec3(0.018, 0.013, 0.009) * (0.8 + 0.4 * (uRoom > 0.0 ? fbm(vUv * vec2(uRes.x / uRes.y, 1.0) * 3.0) : 0.5));
    vec3 c = mix(night, room, uRoom);
    c += (hash(vUv * uRes + fract(uTime)) - 0.5) * 0.012;
    o = vec4(c, 1.0);
  }`, skyU, { transparent: false }));

const starU = {
  uRes: skyU.uRes, uTime: skyU.uTime, uDegPerPx: { value: 0.05 }, uCenter: { value: new THREE.Vector2() },
  uVis: { value: 1 }, uDpr: { value: 1 }, uJup: { value: 1 },
};
const starPoints = (() => {
  const pos = [];
  const mag = [];
  const kind = [];
  for (const [, ra, dec, m] of STARS) {
    pos.push(...project(ra, dec, JUPITER.ra, JUPITER.dec), 0);
    mag.push(m);
    kind.push(0);
  }
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 700; i++) {
    pos.push((rnd() - 0.5) * 90, (rnd() - 0.5) * 70, 0);
    mag.push(5 + rnd() * 1.6);
    kind.push(0);
  }
  pos.push(0, 0, 0);
  mag.push(-2.4);
  kind.push(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aMag', new THREE.Float32BufferAttribute(mag, 1));
  g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  const p = new THREE.Points(g, new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: starU,
    transparent: true,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      in float aMag, aKind;
      uniform vec2 uRes, uCenter; uniform float uDegPerPx, uTime, uVis, uDpr, uJup;
      out float vA, vS, vSize, vK;
      void main() {
        vec2 px = (position.xy - uCenter) / uDegPerPx;
        gl_Position = vec4(px / (0.5 * uRes), 0.0, 1.0);
        float flux = pow(10.0, -0.4 * aMag);
        float seed = position.x * 13.1 + position.y * 7.7;
        float tw = aKind > 0.5 ? 1.0 : 1.0 + 0.45 * sin(uTime * (7.0 + mod(seed, 6.0)) + seed) * sin(uTime * 2.3 + seed * 1.7);
        vA = min(2.4, 0.03 + pow(flux, 0.6) * 3.0) * tw * uVis * (aKind > 0.5 ? uJup : 1.0);
        vS = (0.75 + 1.7 * pow(flux, 0.22)) * uDpr;
        vK = aKind;
        gl_PointSize = vS * 12.0;
        vSize = gl_PointSize;
        if (vA < 0.004) gl_PointSize = 0.0;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in float vA, vS, vSize, vK; out vec4 o;
      void main() {
        vec2 d = (gl_PointCoord - 0.5) * vSize;
        float r = length(d) / vS;
        float i = (exp(-0.5 * r * r) + 0.1 * exp(-r * 0.9)) * vA * smoothstep(0.5, 0.42, length(gl_PointCoord - 0.5));
        vec3 c = vK > 0.5 ? vec3(1.0, 0.95, 0.84) : vec3(0.92, 0.94, 1.0);
        o = vec4(c * i, 1.0);
      }`,
  }));
  p.frustumCulled = false;
  return p;
})();
flat.add(starPoints);

// ---------- the eyepiece ----------
const eyeU = {
  uRes: skyU.uRes, uTime: skyU.uTime,
  uC: { value: new THREE.Vector2() }, uR: { value: 1 }, uJr: { value: 10 },
  uM: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
  uCloud: { value: 0 }, uDay: { value: 0 }, uAlpha: { value: 0 }, uSeeing: { value: 1 },
};
const eyepiece = fullscreen(/* glsl */ `
  precision highp float;
  in vec2 vUv; out vec4 o;
  uniform vec2 uRes, uC; uniform float uR, uJr, uTime, uCloud, uDay, uAlpha, uSeeing;
  uniform vec4 uM[4];
  ${GLSL_NOISE}
  float scene(vec2 q) {
    float d = length(q) / uJr;
    float limb = sqrt(max(0.0, 1.0 - d * d));
    float disk = smoothstep(1.12, 0.86, d) * (0.62 + 0.38 * limb);
    float glare = exp(-d * 0.85) * 0.07 + exp(-d * d * 0.18) * 0.12;
    float v = disk * 1.25 + glare;
    float sig = max(1.4, uJr * 0.16);
    for (int i = 0; i < 4; i++) {
      vec2 m = uM[i].xy;
      float dd = length(q - m) / sig;
      v += uM[i].z * (exp(-0.5 * dd * dd) * 0.95 + exp(-dd * 0.7) * 0.08);
    }
    return v;
  }
  void main() {
    vec2 p = vUv * uRes;
    vec2 q0 = p - uC;
    float r = length(q0);
    if (uAlpha <= 0.0 || r > uR * 1.35) discard;
    vec2 jit = (vec2(noise(vec2(uTime * 4.1, 1.3)), noise(vec2(uTime * 3.7, 8.1))) - 0.5) * uSeeing * uJr * 0.28;
    vec2 q = q0 - jit;
    vec3 col;
    col.r = scene(q * 0.996);
    col.g = scene(q);
    col.b = scene(q * 1.006) * 0.92;
    col *= vec3(1.0, 0.96, 0.86);
    vec3 skyc = vec3(0.012, 0.016, 0.03) + uDay * vec3(0.55, 0.64, 0.8);
    col += skyc;
    float cl = uCloud > 0.0 ? smoothstep(0.42, 0.78, fbm(q0 / uR * 2.2 + vec2(uTime * 0.09, uTime * 0.02))) : 0.0;
    float cover = uCloud * (0.72 + 0.28 * cl);
    col = mix(col, vec3(0.075, 0.072, 0.085) * (0.7 + 0.6 * cl) + col * 0.06, cover);
    col *= mix(0.55, 1.0, 1.0 - pow(r / uR, 2.4));
    float mask = smoothstep(uR + 1.0, uR - 1.5, r);
    float rim = exp(-pow((r - uR) / 2.2, 2.0)) * 0.12;
    vec3 outside = vec3(0.016, 0.012, 0.009);
    vec3 c = mix(outside, col, mask) + vec3(0.9, 0.7, 0.45) * rim;
    float a = uAlpha * smoothstep(uR * 1.35, uR * 1.02, r);
    c += (hash(p + fract(uTime) * 61.0) - 0.5) * 0.02;
    o = vec4(c, a);
  }`, eyeU);
flat.add(eyepiece);

// ---------- the tube ----------
const tubeScene = new THREE.Scene();
const tubeCam = new THREE.PerspectiveCamera(32, 1, 0.0008, 20);
const tube = (() => {
  const L = 1.27;
  const g = new THREE.Group();
  const prof = [];
  const steps = 60;
  for (let i = 0; i <= steps; i++) {
    const z = (i / steps) * L;
    prof.push(new THREE.Vector2(0.021 + 0.011 * (i / steps), z));
  }
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 2048;
  const c = cv.getContext('2d');
  c.fillStyle = '#7a3e22';
  c.fillRect(0, 0, 256, 2048);
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = `rgba(${20 + Math.random() * 60},${8 + Math.random() * 20},${4 + Math.random() * 10},${Math.random() * 0.25})`;
    c.fillRect(Math.random() * 256, Math.random() * 2048, 1 + Math.random() * 3, 1 + Math.random() * 6);
  }
  const bands = [0.04, 0.1, 0.32, 0.36, 0.62, 0.66, 0.9, 0.96];
  for (const b of bands) {
    c.fillStyle = 'rgba(214,170,90,0.85)';
    c.fillRect(0, b * 2048, 256, 5);
    c.fillStyle = 'rgba(214,170,90,0.35)';
    for (let x = 0; x < 256; x += 16) c.fillRect(x + 4, b * 2048 + 10, 6, 6);
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  const lathe = new THREE.LatheGeometry(prof, 72);
  const body = new THREE.Mesh(lathe, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.0 }));
  const inside = new THREE.Mesh(lathe, new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec2 vUv; void main(){ float k = pow(vUv.y, 6.0); float ring = 0.85 + 0.15 * sin(vUv.y * 180.0); gl_FragColor = vec4(vec3(0.07, 0.055, 0.045) * (0.5 + 3.0 * k) * ring, 1.0); }',
  }));
  for (const m of [body, inside]) { m.rotation.x = Math.PI / 2; g.add(m); }
  const brass = new THREE.MeshStandardMaterial({ color: 0x9a7642, roughness: 0.45, metalness: 0.7 });
  const eyeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.0165, 0.0165, 0.07, 48, 1, true), brass);
  eyeTube.rotation.x = Math.PI / 2;
  eyeTube.position.z = -0.03;
  g.add(eyeTube);
  const eyeRing = new THREE.Mesh(new THREE.RingGeometry(0.009, 0.0168, 48), brass);
  eyeRing.position.z = -0.065;
  eyeRing.rotation.y = Math.PI;
  g.add(eyeRing);
  const lc = document.createElement('canvas');
  lc.width = lc.height = 512;
  const lg = lc.getContext('2d');
  const grd = lg.createRadialGradient(256, 256, 0, 256, 256, 256);
  grd.addColorStop(0, '#fff6e0');
  grd.addColorStop(0.012, '#ffe8c0');
  grd.addColorStop(0.03, 'rgba(60,70,100,1)');
  grd.addColorStop(0.2, '#0c1222');
  grd.addColorStop(1, '#05070d');
  lg.fillStyle = grd;
  lg.fillRect(0, 0, 512, 512);
  const lensTex = new THREE.CanvasTexture(lc);
  lensTex.colorSpace = THREE.SRGBColorSpace;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.0315, 64), new THREE.MeshBasicMaterial({ map: lensTex, side: THREE.DoubleSide, toneMapped: false }));
  lens.position.z = L - 0.004;
  g.add(lens);
  const cell = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.0035, 12, 64), brass);
  cell.position.z = L;
  g.add(cell);
  return { group: g, L };
})();
tubeScene.add(tube.group);
tubeScene.add(new THREE.HemisphereLight(0x6a7aa8, 0x2a1a10, 1.6));
const candle = new THREE.PointLight(0xffa860, 6, 5, 1.0);
candle.position.set(-0.45, -0.25, 0.1);
tubeScene.add(candle);
const moonlight = new THREE.DirectionalLight(0xb8c6ea, 2.4);
moonlight.position.set(1, 2, 1.5);
tubeScene.add(moonlight);

// ---------- the record, in three dimensions ----------
const deskScene = new THREE.Scene();
const deskCam = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
const record = new THREE.Group();
deskScene.add(record);
const PAPER_W = 0.72;
const SX = 0.27 / 26.5; // paper units per Jupiter radius
const KDAY = 0.76 / 8; // paper units per day
const yOf = (tau) => (4 - tau) * KDAY;

const paperCanvas = document.createElement('canvas');
paperCanvas.width = 900;
paperCanvas.height = 1250;
const paperTex = new THREE.CanvasTexture(paperCanvas);
paperTex.colorSpace = THREE.SRGBColorSpace;
paperTex.anisotropy = 8;
const paper = new THREE.Mesh(
  new THREE.PlaneGeometry(PAPER_W, 1),
  new THREE.MeshBasicMaterial({ map: paperTex, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
);
record.add(paper);

const paperGround = (() => {
  const c = document.createElement('canvas');
  c.width = paperCanvas.width;
  c.height = paperCanvas.height;
  const g = c.getContext('2d');
  g.fillStyle = '#e6d8b8';
  g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 26000; i++) {
    const v = Math.random();
    g.fillStyle = `rgba(${120 + v * 80},${95 + v * 60},${60 + v * 40},${Math.random() * 0.07})`;
    g.fillRect(Math.random() * c.width, Math.random() * c.height, 1 + Math.random() * 2, 1 + Math.random() * 9);
  }
  for (let i = 0; i < 5; i++) {
    const x = Math.random() * c.width;
    const y = Math.random() * c.height;
    const r = 6 + Math.random() * 40;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, 'rgba(150,100,50,0.10)');
    grd.addColorStop(1, 'rgba(150,100,50,0)');
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const edge = g.createRadialGradient(c.width / 2, c.height / 2, c.height * 0.3, c.width / 2, c.height / 2, c.height * 0.75);
  edge.addColorStop(0, 'rgba(90,60,30,0)');
  edge.addColorStop(1, 'rgba(90,60,30,0.28)');
  g.fillStyle = edge;
  g.fillRect(0, 0, c.width, c.height);
  return c;
})();

const toCanvas = (x, y) => [((x + PAPER_W / 2) / PAPER_W) * paperCanvas.width, (0.5 - y) * paperCanvas.height];
const INK = 'rgba(46,30,18,';

function visibleMoons(pos) {
  const seen = pos.filter((m) => Math.abs(m.x) > 1.6 && Math.abs(m.x) < FIELD_RJ);
  const merged = [];
  for (const m of seen.sort((a, b) => a.x - b.x)) {
    const last = merged[merged.length - 1];
    if (last && Math.abs(last.x - m.x) < 1.0) { last.x = (last.x + m.x) / 2; last.n += 1; }
    else merged.push({ x: m.x, n: 1 });
  }
  return merged;
}

function drawStar(g, x, y, r) {
  g.beginPath();
  for (let k = 0; k < 3; k++) {
    const a = (k * Math.PI) / 3 + 0.3;
    g.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
    g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  g.stroke();
}

let paperKey = '';
function drawPaper(t) {
  const alphas = NIGHTS.map((n) => Math.round(smooth(n.at + 2.2, n.at + 4.2, t) * 20) / 20);
  const head = Math.round(smooth(27, 29.5, t) * 20) / 20;
  const key = alphas.join(',') + head;
  if (key === paperKey) return;
  paperKey = key;
  const g = paperCanvas.getContext('2d');
  g.drawImage(paperGround, 0, 0);
  g.lineCap = 'round';
  g.textBaseline = 'middle';
  g.fillStyle = `${INK}${0.85 * head})`;
  g.font = 'italic 48px Junicode, Georgia, serif';
  const [hx, hy] = toCanvas(-0.27, 0.455);
  g.textAlign = 'left';
  g.fillText('Ori.', hx + 40, hy);
  g.textAlign = 'right';
  g.fillText('Occ.', toCanvas(0.3, 0)[0], hy);
  g.textAlign = 'center';
  g.font = 'italic 40px Junicode, Georgia, serif';
  g.fillText('Ianuarius 1610', toCanvas(0.03, 0)[0], toCanvas(0, 0.475)[1] - 6);
  NIGHTS.forEach((n, i) => {
    const a = alphas[i];
    if (a <= 0) return;
    const y = yOf(n.tau);
    const [, cy] = toCanvas(0, y);
    g.fillStyle = `${INK}${0.8 * a})`;
    g.strokeStyle = `${INK}${0.85 * a})`;
    g.font = 'italic 42px Junicode, Georgia, serif';
    g.textAlign = 'left';
    g.fillText(String(n.day), toCanvas(-0.335, 0)[0], cy);
    if (n.clouds) {
      g.font = 'italic 36px Junicode, Georgia, serif';
      g.textAlign = 'center';
      g.fillStyle = `${INK}${0.55 * a})`;
      g.fillText('clouds', toCanvas(0.03, 0)[0], cy);
      return;
    }
    const [jx] = toCanvas(0, y);
    g.lineWidth = 3.6;
    g.beginPath();
    g.arc(jx, cy, 14, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 3.2;
    for (const m of visibleMoons(n.pos)) drawStar(g, toCanvas(m.x * SX, 0)[0], cy, m.n > 1 ? 14 : 11);
  });
  paperTex.needsUpdate = true;
}

// ribbons: screen-space width lines through 3D points
const ribbonMat = (color, width) => new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
  uniforms: {
    uRes: skyU.uRes, uWidth: { value: width }, uColor: { value: new THREE.Color(color) },
    uOpacity: { value: 0 }, uProgress: { value: 0 }, uDpr: starU.uDpr,
  },
  vertexShader: /* glsl */ `
    in vec3 next; in float side; in float u;
    uniform vec2 uRes; uniform float uWidth, uDpr;
    out float vU; out float vSide;
    void main() {
      vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      vec4 b = projectionMatrix * modelViewMatrix * vec4(next, 1.0);
      vec2 sa = a.xy / a.w, sb = b.xy / b.w;
      vec2 dir = (sb - sa) * uRes;
      dir = length(dir) > 1e-5 ? normalize(dir) : vec2(1.0, 0.0);
      vec2 n = vec2(-dir.y, dir.x);
      a.xy += n * side * uWidth * uDpr / uRes * a.w;
      gl_Position = a;
      vU = u; vSide = side;
    }`,
  fragmentShader: /* glsl */ `
    precision highp float;
    in float vU; in float vSide; out vec4 o;
    uniform vec3 uColor; uniform float uOpacity, uProgress;
    void main() {
      if (vU > uProgress) discard;
      float edge = smoothstep(1.0, 0.2, abs(vSide));
      o = vec4(uColor, uOpacity * edge);
    }`,
});

function makeRibbon(n, material) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 2 * 3);
  const next = new Float32Array(n * 2 * 3);
  const side = new Float32Array(n * 2);
  const u = new Float32Array(n * 2);
  const idx = [];
  for (let i = 0; i < n; i++) {
    side[2 * i] = -1;
    side[2 * i + 1] = 1;
    u[2 * i] = u[2 * i + 1] = i / (n - 1);
    if (i < n - 1) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('next', new THREE.BufferAttribute(next, 3));
  g.setAttribute('side', new THREE.BufferAttribute(side, 1));
  g.setAttribute('u', new THREE.BufferAttribute(u, 1));
  g.setIndex(idx);
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false;
  return {
    mesh,
    set(points) {
      for (let i = 0; i < n; i++) {
        const p = points[i];
        const q = i < n - 1 ? points[i + 1] : [2 * p[0] - points[i - 1][0], 2 * p[1] - points[i - 1][1], 2 * p[2] - points[i - 1][2]];
        for (let s = 0; s < 2; s++) {
          pos.set(p, (2 * i + s) * 3);
          next.set(q, (2 * i + s) * 3);
        }
      }
      g.attributes.position.needsUpdate = true;
      g.attributes.next.needsUpdate = true;
    },
  };
}

const SAMPLES = 900;
const track = Array.from({ length: SAMPLES }, (_, i) => {
  const tau = (i / (SAMPLES - 1)) * SPAN_DAYS;
  return { tau, pos: moons(JD0 + tau) };
});
const curveMat = ribbonMat('#2e1e12', 1.3);
const leadMat = ribbonMat('#2e1e12', 1.3);
const axisMat = ribbonMat('#2e1e12', 1.2);
const curves = [curveMat, curveMat, curveMat, leadMat].map((material) => {
  const r = makeRibbon(SAMPLES, material);
  record.add(r.mesh);
  return r;
});
const axis = makeRibbon(SAMPLES, axisMat);
record.add(axis.mesh);

const jupiter = new THREE.Mesh(
  new THREE.SphereGeometry(SX, 48, 32),
  new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 } },
    transparent: true,
    vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN = normalize(normalMatrix * normal); vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uOpacity; varying vec3 vN; varying vec3 vP;
      void main() {
        float lat = vP.y / ${SX.toFixed(6)};
        float bands = 0.82 + 0.18 * sin(lat * 13.0) + 0.06 * sin(lat * 31.0);
        vec3 c = mix(vec3(0.78, 0.62, 0.45), vec3(0.96, 0.9, 0.8), bands - 0.6);
        float limb = pow(max(vN.z, 0.0), 0.45);
        gl_FragColor = vec4(c * (0.25 + 0.85 * limb), uOpacity);
      }`,
  }),
);
record.add(jupiter);

const moonDots = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)),
  new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uDpr: starU.uDpr },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: 'uniform float uDpr; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_PointSize = 14.0 * uDpr; }',
    fragmentShader: 'uniform float uOpacity; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; float i = exp(-r*r*9.0) + 0.25*exp(-r*r*2.5); gl_FragColor = vec4(vec3(1.0,0.95,0.85) * i * uOpacity, 1.0); }',
  }),
);
moonDots.frustumCulled = false;
record.add(moonDots);

// ---------- layout ----------
function layout() {
  const W = innerWidth;
  const H = innerHeight;
  const landscape = W / H > 1.05;
  view.W = W;
  view.H = H;
  view.landscape = landscape;
  if (landscape) {
    view.eye = { x: W * 0.37, y: H * 0.47, r: Math.min(H * 0.34, W * 0.27) };
    view.paper = { x: W * 0.79, y: H * 0.46, h: Math.min(H * 0.74, (W * 0.3) / PAPER_W) };
  } else {
    view.eye = { x: W * 0.5, y: H * 0.25, r: Math.min(H * 0.19, W * 0.4) };
    view.paper = { x: W * 0.5, y: H * 0.6, h: Math.min(H * 0.3, (W * 0.84) / PAPER_W) };
  }
  renderer.setSize(W, H, false);
  view.dpr = renderer.getPixelRatio();
  skyU.uRes.value.set(W * view.dpr, H * view.dpr);
  starU.uDpr.value = view.dpr;
  deskCam.aspect = W / H;
  deskCam.updateProjectionMatrix();
  tubeCam.aspect = W / H;
  tubeCam.updateProjectionMatrix();
}
addEventListener('resize', layout);
layout();

// ---------- camera poses for the record ----------
const tanHalf = Math.tan(THREE.MathUtils.degToRad(deskCam.fov / 2));
function pose(name, yc = 0) {
  const { W, H, paper: pp } = view;
  if (name === 'desk') {
    const D = H / pp.h / (2 * tanHalf);
    const hView = 2 * D * tanHalf;
    const x = -(pp.x - W / 2) * (hView / H);
    const y = (pp.y - H / 2) * (hView / H);
    return { pos: new THREE.Vector3(x, y, D), target: new THREE.Vector3(x, y, 0), up: new THREE.Vector3(0, 1, 0) };
  }
  const fit = view.landscape ? 0.86 : 0.62;
  const D = 1 / fit / (2 * tanHalf);
  if (name === 'page') return { pos: new THREE.Vector3(0, 0, D), target: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
  if (name === 'side') {
    const a = THREE.MathUtils.degToRad(72);
    return { pos: new THREE.Vector3(Math.sin(a) * D * 1.55, yc + D * 0.25, Math.cos(a) * D * 1.55), target: new THREE.Vector3(0, yc, 0), up: new THREE.Vector3(0, 1, 0) };
  }
  if (name === 'top') return { pos: new THREE.Vector3(0.0, D * 0.9, D * 0.18), target: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
  return { pos: new THREE.Vector3(0, 0.0, D * 0.95), target: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
}

function blendPose(a, b, k) {
  return {
    pos: a.pos.clone().lerp(b.pos, k),
    target: a.target.clone().lerp(b.target, k),
    up: a.up.clone().lerp(b.up, k).normalize(),
  };
}

// ---------- per-frame state ----------
const labels = document.getElementById('labels');
const labelEls = ['I', 'II', 'III', 'IV'].map((n) => {
  const s = document.createElement('span');
  s.textContent = n;
  labels.append(s);
  return s;
});
const clock = document.getElementById('clock');

function nightAt(t) {
  let n = NIGHTS[0];
  for (const night of NIGHTS) if (t >= night.at - 0.6) n = night;
  return n;
}

function eyepieceState(t) {
  const n = nightAt(t);
  const hours = THREE.MathUtils.lerp(0, 3, smooth(n.at, n.until, t));
  const pos = moons(JD0 + n.tau + hours / 24);
  const swap = windowed(t, n.at - 0.6, n.at + 1.4, 0.9);
  return { n, pos, swap };
}

function updateEyepiece(t) {
  const dpr = view.dpr;
  const toDesk = smooth(31, 34, t);
  const c = new THREE.Vector2(
    THREE.MathUtils.lerp(view.W / 2, view.eye.x, toDesk),
    THREE.MathUtils.lerp(view.H / 2, view.eye.y, toDesk),
  );
  const rFull = Math.min(view.W, view.H) * 0.42;
  const r = THREE.MathUtils.lerp(rFull, view.eye.r, toDesk);
  eyeU.uC.value.set(c.x * dpr, (view.H - c.y) * dpr);
  eyeU.uR.value = r * dpr;
  const jr = (r / FIELD_RJ) * dpr;
  eyeU.uJr.value = jr;
  eyeU.uAlpha.value = smooth(25.9, 26.7, t) * (1 - smooth(97, 102, t));
  const { n, pos, swap } = eyepieceState(t);
  eyeU.uDay.value = n.at > 30 ? swap * 0.85 : 0;
  eyeU.uCloud.value = n.clouds ? windowed(t, n.at - 0.3, n.until + 0.3, 1.0) : 0;
  pos.forEach((m, i) => {
    const hidden = smooth(1.3, 1.9, Math.abs(m.x));
    eyeU.uM.value[i].set(m.x * jr, m.y * jr, MOON_GAIN[i] * hidden * (1 - swap * 0.9), 0);
  });
}

function updateRecord(t) {
  const lift = smooth(107, 113.5, t);
  const flatten = smooth(119.5, 127, t);
  const tScale = 1 - flatten;
  const observed = 8 / SPAN_DAYS;
  const extension = smooth(110, 117, t) * (1 - observed);
  const lead = smooth(97.5, 101.5, t) * observed;
  const others = smooth(102, 106.5, t) * observed;
  const glow = smooth(106, 110.5, t);
  const sz = SX * lift;
  for (let k = 0; k < 4; k++) {
    curves[k].set(track.map(({ tau, pos }) => [pos[k].x * SX, yOf(tau) * tScale, pos[k].z * sz]));
  }
  axis.set(track.map(({ tau }) => [0, yOf(tau) * tScale, 0]));
  leadMat.uniforms.uProgress.value = lead + extension;
  curveMat.uniforms.uProgress.value = others + extension;
  axisMat.uniforms.uProgress.value = lead + extension;
  const ink = new THREE.Color('#2e1e12');
  const light = new THREE.Color('#f2d9a8');
  for (const mat of [leadMat, curveMat, axisMat]) {
    mat.uniforms.uColor.value.copy(ink).lerp(light, glow);
  }
  const opacity = 0.9 - 0.45 * smooth(128, 134, t);
  leadMat.uniforms.uOpacity.value = smooth(97.5, 98.5, t) * opacity;
  curveMat.uniforms.uOpacity.value = smooth(102, 103.5, t) * opacity;
  axisMat.uniforms.uOpacity.value = smooth(97.5, 98.5, t) * 0.45 * (1 - smooth(116, 120, t));
  leadMat.uniforms.uWidth.value = THREE.MathUtils.lerp(2.4, 2.2, smooth(102, 106.5, t));
  curveMat.uniforms.uWidth.value = THREE.MathUtils.lerp(1.8, 2.2, glow);

  paper.material.opacity = smooth(34, 36, t) * (1 - smooth(106, 110, t));
  drawPaper(t);

  const tauNow = 8 + Math.max(0, t - 121) * 0.9;
  const now = moons(JD0 + tauNow);
  const yNow = yOf(Math.min(tauNow, SPAN_DAYS)) * tScale;
  const attr = moonDots.geometry.attributes.position;
  now.forEach((m, i) => attr.setXYZ(i, m.x * SX, yNow, m.z * sz));
  attr.needsUpdate = true;
  moonDots.material.uniforms.uOpacity.value = smooth(112, 116, t);
  jupiter.position.set(0, yNow, 0);
  jupiter.material.uniforms.uOpacity.value = smooth(112, 116, t);
  jupiter.rotation.y = t * 0.4;

  let p = pose('desk');
  const page = pose('page');
  p = blendPose(p, page, smooth(96, 104, t));
  const yc = yOf(SPAN_DAYS / 2) * tScale;
  p = blendPose(p, pose('side', yc), smooth(107, 115, t));
  p = blendPose(p, pose('top'), smooth(118, 126.5, t));
  p = blendPose(p, pose('earth'), smooth(132, 140, t));
  deskCam.position.copy(p.pos);
  deskCam.up.copy(p.up);
  deskCam.lookAt(p.target);
  record.updateMatrixWorld();

  const show = smooth(124, 128, t) * (1 - smooth(140, 144, t));
  const v = new THREE.Vector3();
  labelEls.forEach((el, i) => {
    v.set(now[i].x * SX, yNow, now[i].z * sz).applyMatrix4(record.matrixWorld).project(deskCam);
    el.style.left = `${((v.x + 1) / 2) * view.W}px`;
    el.style.top = `${((1 - v.y) / 2) * view.H}px`;
    el.style.opacity = show.toFixed(3);
  });
  const clockOn = windowed(t, 122, 146, 1);
  clock.style.opacity = (clockOn * 0.9).toFixed(3);
  if (clockOn > 0) {
    const date = new Date(Date.UTC(2000, 0, 7 + Math.floor(tauNow)));
    clock.textContent = `${date.getUTCDate()} ${date.getUTCMonth() === 0 ? 'January' : 'February'} 1610`;
  }
}

function updateTube(t) {
  const L = tube.L;
  const dir = new THREE.Vector3(0.28, 0.5, 1).normalize();
  tube.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
  tube.group.updateMatrixWorld();
  const mid = dir.clone().multiplyScalar(L * 0.45);
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const start = mid.clone().add(side.clone().multiplyScalar(-1.35)).add(new THREE.Vector3(0, -0.35, -0.2));
  const behind = dir.clone().multiplyScalar(-0.42).add(side.clone().multiplyScalar(-0.22)).add(new THREE.Vector3(0, -0.05, 0));
  const entry = dir.clone().multiplyScalar(-0.16);
  const deep = dir.clone().multiplyScalar(L - 0.15);
  const approach = new THREE.CatmullRomCurve3([start, behind, entry]);
  const k1 = smooth(12, 21.5, t);
  const k2 = smooth(21.5, 26.6, t);
  if (k2 <= 0) {
    const e = k1 < 0.5 ? 2 * k1 * k1 : 1 - (-2 * k1 + 2) ** 2 / 2;
    tubeCam.position.copy(approach.getPoint(e));
    tubeCam.lookAt(mid.clone().lerp(dir.clone().multiplyScalar(L), smooth(0.4, 1.0, e)));
  } else {
    tubeCam.position.copy(entry.clone().lerp(deep, k2 * k2 * (3 - 2 * k2)));
    tubeCam.lookAt(dir.clone().multiplyScalar(L));
  }
  tubeCam.up.set(0, 1, 0);
  candle.intensity = 6 * (0.9 + 0.1 * Math.sin(t * 9.0) * Math.sin(t * 5.3));
}

// ---------- the score ----------
createScore({
  cues: CUES,
  end: END,
  captions: CAPTIONS,
  labels: LABELS,
  render(t) {
    skyU.uTime.value = t;
    const room = smooth(32.5, 36, t) * (1 - smooth(104, 110, t));
    skyU.uRoom.value = room;
    const span = THREE.MathUtils.lerp(34, 26, smooth(0, 12, t));
    starU.uDegPerPx.value = span / Math.sqrt(view.W * view.H * view.dpr * view.dpr);
    starU.uCenter.value.set(-2.5, 3.5).multiplyScalar(1 - smooth(4, 12, t));
    starU.uVis.value = (0.62 + 0.38 * smooth(0.5, 4, t)) * (1 - smooth(23, 26, t)) + 0.35 * smooth(108, 114, t);
    starU.uJup.value = 1 - smooth(106, 110, t);
    updateEyepiece(t);
    updateRecord(t);

    renderer.clear();
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.render(flat, flatCam);
    const tubeOn = t > 11 && t < 27.5;
    if (tubeOn) {
      updateTube(t);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      tube.group.visible = t < 26.75;
      renderer.clearDepth();
      renderer.render(tubeScene, tubeCam);
      renderer.toneMapping = THREE.NoToneMapping;
    }
    if (t > 26) {
      renderer.clearDepth();
      renderer.render(deskScene, deskCam);
    }
  },
});

import * as THREE from 'three';
import { createScore, smooth, windowed } from '../lib/score.js';
import { STARS, project } from '../lib/taurus.js';

// ---------- data ----------
// The 2017 NASA multiwavelength release: five aligned panels, ~9 arcminutes across, north up.
const PANEL_DEG = 9.0 / 60;
const PULSAR_UV = new THREE.Vector2(0.498, 0.494);
// Chandra 2008 (NASA/CXC/SAO) cropped and registered onto the panel frame by correlation.
const CHANDRA_RECT = new THREE.Vector3(0.495, 0.51, 0.543);

const BANDS = [
  // log10(metres) of the instrument band, approximate; tint is our assignment, not a colour anyone saw
  { key: 'optical', file: 'crab-optical.jpg', lo: -6.35, hi: -6.17, tint: [1.0, 0.95, 0.88], gamma: 1.0, gain: 1.25 },
  { key: 'infrared', file: 'crab-infrared.jpg', lo: -5.44, hi: -5.1, tint: [1.0, 0.52, 0.2], gamma: 1.15, gain: 1.2 },
  { key: 'radio', file: 'crab-radio.jpg', lo: -1.6, hi: -1.1, tint: [0.92, 0.14, 0.2], gamma: 1.1, gain: 1.35 },
  { key: 'ultraviolet', file: 'crab-ultraviolet.jpg', lo: -6.7, hi: -6.52, tint: [0.56, 0.52, 1.0], gamma: 1.2, gain: 1.15 },
  { key: 'xray', file: 'crab-xray.jpg', lo: -9.9, hi: -8.3, tint: [0.62, 0.86, 1.0], gamma: 1.5, gain: 0.95 },
  { key: 'chandra', file: 'crab-xray-chandra.jpg', lo: -9.9, hi: -8.3, tint: [0.62, 0.86, 1.0], gamma: 1.7, gain: 1.5 },
];
const EYE = { lo: Math.log10(380e-9), hi: Math.log10(750e-9) };

// Develop-in / develop-out windows for each band, seconds.
const WINDOWS = {
  optical: [33.5, 41, 50, 54], infrared: [51, 57, 62, 66], radio: [63, 69, 74, 78],
  ultraviolet: [75, 81, 86, 90], xray: [87, 93, 99, 103], chandra: [97, 102.5, 112, 116.5],
};
const COMPOSITE_IN = [112, 118.5];

const END = 140;
const CUES = [0, 10.5, 20.5, 31, 41, 51, 63, 75, 87, 98, 112, 127];
const LABELS = ['Taurus', '1054', 'Gone', 'Telescope', 'Visible', 'Infrared', 'Radio', 'Ultraviolet', 'X-ray', 'Core', 'Together', 'End'];

const CAPTIONS = [
  { at: 2.5, until: 10.6, kind: 'slate', text: 'The horns of Taurus · as the eye has them' },
  { at: 10.6, until: 13.6, kind: 'slate', text: '4 July 1054 · before dawn' },
  { at: 14.2, until: 20.6, kind: 'slate', text: 'July 1054 · in daylight' },
  { at: 13, until: 19.8, kind: 'line', text: 'A new star. For twenty-three days it could be seen in daylight.' },
  { at: 20.6, until: 30.5, kind: 'slate', text: '1054 – 1056' },
  { at: 22, until: 30, kind: 'line', text: 'It stayed in the night sky for six hundred and fifty-three days.<br>Then the eye lost it.' },
  { at: 32.5, until: 41, kind: 'line', text: 'Nine centuries later, through a telescope: what it left behind.' },
  { at: 38, until: 50.5, kind: 'slate', text: 'Hubble Space Telescope · visible light' },
  { at: 52, until: 62.5, kind: 'slate', text: 'Spitzer Space Telescope · infrared' },
  { at: 64, until: 74.5, kind: 'slate', text: 'Very Large Array · radio' },
  { at: 76, until: 86.5, kind: 'slate', text: 'XMM-Newton · ultraviolet' },
  { at: 88, until: 112, kind: 'slate', text: 'Chandra X-ray Observatory · X-rays' },
  { at: 41, until: 112, kind: 'note', text: 'Brightness: measured<br>Colour: assigned by us' },
  // Credits, as the 2017 release and the 2008 Chandra image give them; visible while each image is.
  { at: 38, until: 50.5, kind: 'credit', text: 'NASA/STScI · A. Loll et al.' },
  { at: 52, until: 62.5, kind: 'credit', text: 'NASA/JPL-Caltech · T. Temim et al.' },
  { at: 64, until: 74.5, kind: 'credit', text: 'G. Dubner et al. · NRAO/AUI/NSF · <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank">CC BY 4.0</a>' },
  { at: 76, until: 86.5, kind: 'credit', text: 'ESA/XMM-Newton' },
  { at: 88, until: 112, kind: 'credit', text: 'NASA/CXC/SAO · F. Seward et al.' },
  { at: 113, until: 9999, kind: 'credit', text: 'G. Dubner et al.; NRAO/AUI/NSF; A. Loll et al.; T. Temim et al.; F. Seward et al.; Chandra/CXC; Spitzer/JPL-Caltech; XMM-Newton/ESA; Hubble/STScI.<br>Registered, recoloured and blended for this page. Radio: <a href="https://creativecommons.org/licenses/by/4.0/" rel="license noopener" target="_blank">CC BY 4.0</a>.' },
  { at: 100.5, until: 111, kind: 'line', text: 'At its centre the collapsed core of the star seen in 1054<br>still turns, thirty times a second.' },
  { at: 113, until: 127, kind: 'slate', text: 'All five at once · colours as assigned by NASA' },
  { at: 113, until: 127, kind: 'note', text: 'VLA · Spitzer · Hubble<br>XMM-Newton · Chandra' },
  { at: 115.5, until: 126.5, kind: 'line', text: 'The eye takes in wavelengths within a factor of two.<br>The light in this picture spans a factor of hundreds of millions.' },
  { at: 128, until: 9999, kind: 'title', text: 'Beyond sight<small>It had been there all along.</small>', fade: 2 },
];

// ---------- renderer ----------
const canvas = document.querySelector('canvas.stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const loader = new THREE.TextureLoader();
function loadTex(file) {
  const tex = loader.load(`../media/${file}`);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 4;
  return tex;
}

const uniforms = {
  uRes: { value: new THREE.Vector2() },
  uCenter: { value: new THREE.Vector2() },
  uDegPerPx: { value: 1 },
  uAperture: { value: 0 },
  uSky: { value: new THREE.Vector3() },
  uDay: { value: 0 },
  uTime: { value: 0 },
  uPulsar: { value: PULSAR_UV },
  uPanelDeg: { value: PANEL_DEG },
  uChRect: { value: CHANDRA_RECT },
  tComp: { value: loadTex('crab-composite.jpg') },
  wComp: { value: 0 },
};
BANDS.forEach((b, i) => {
  uniforms[`t${i}`] = { value: loadTex(b.file) };
  uniforms[`w${i}`] = { value: 0 };
  uniforms[`k${i}`] = { value: new THREE.Vector4(...b.tint, 0) };
  uniforms[`g${i}`] = { value: new THREE.Vector2(b.gamma, b.gain) };
});

const bandSampling = BANDS.map((b, i) => {
  const uv = b.key === 'chandra' ? 'chUv' : 'uv';
  const inside = b.key === 'chandra' ? 'chIn' : 'pIn';
  return `
    if (w${i} > 0.002) {
      float I = pow(texture(t${i}, ${uv}).r, g${i}.x) * g${i}.y * ${inside};
      float Ib = textureLod(t${i}, ${uv}, 4.5).r * ${inside};
      float thr = 1.05 - 1.25 * w${i};
      float dev = smoothstep(thr - 0.12, thr + 0.05, Ib + 0.04) * smoothstep(0.0, 0.3, w${i});
      tele += k${i}.rgb * I * dev;
      glow += k${i}.rgb * textureLod(t${i}, ${uv}, 5.5).r * ${inside} * w${i};
    }`;
}).join('\n');

const quad = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      out vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec2 vUv;
      out vec4 outColor;
      uniform vec2 uRes, uCenter, uPulsar;
      uniform float uDegPerPx, uAperture, uDay, uTime, uPanelDeg, wComp;
      uniform vec3 uSky, uChRect;
      uniform sampler2D tComp;
      ${BANDS.map((_, i) => `uniform sampler2D t${i}; uniform float w${i}; uniform vec4 k${i}; uniform vec2 g${i};`).join('\n')}

      float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float edgeFade(vec2 uv, float m) {
        vec2 e = smoothstep(vec2(0.0), vec2(m), uv) * smoothstep(vec2(0.0), vec2(m), 1.0 - uv);
        return e.x * e.y;
      }

      void main() {
        vec2 px = vUv * uRes;
        vec2 sky = uCenter + (px - 0.5 * uRes) * uDegPerPx;        // degrees, x toward the west
        vec2 uv = uPulsar + sky / uPanelDeg;                          // panel coordinates, north up
        float pIn = edgeFade(uv, 0.03);
        vec2 chUv = (uv - uChRect.xy) / uChRect.z + 0.5;
        float chIn = edgeFade(chUv, 0.12);

        // the unaided sky: night, or the July dawn of 1054
        float h = vUv.y;
        vec3 night = mix(vec3(0.010, 0.013, 0.024), vec3(0.002, 0.003, 0.007), h);
        vec3 day = mix(vec3(0.66, 0.74, 0.86), vec3(0.20, 0.40, 0.74), pow(h, 0.7));
        vec3 eye = mix(night, day, uDay) + uSky;

        vec3 tele = vec3(0.0);
        vec3 glow = vec3(0.0);
        ${bandSampling}
        if (wComp > 0.002) {
          vec3 c = texture(tComp, uv).rgb * pIn;
          tele += c * wComp * 1.05;
          glow += textureLod(tComp, uv, 5.5).rgb * pIn * wComp * 0.6;
        }
        tele += glow * 0.32;
        tele = 1.0 - exp(-tele * 1.35);

        float r = length(px - 0.5 * uRes);
        float inside = smoothstep(uAperture, uAperture - 2.0 - 0.04 * uAperture, r);
        float rim = exp(-pow((r - uAperture) / 3.0, 2.0)) * step(1.0, uAperture) * (1.0 - step(0.98 * length(uRes), uAperture));
        vec3 col = mix(eye, tele, inside) + rim * 0.05;

        float vig = smoothstep(1.25, 0.35, length((vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0)));
        col *= mix(0.72, 1.0, vig);
        col += (hash(px + fract(uTime) * 97.0) - 0.5) * 0.018;
        outColor = vec4(max(col, 0.0), 1.0);
      }`,
  }),
);
quad.frustumCulled = false;
scene.add(quad);

// ---------- stars ----------
function starColor(name) {
  if (name === 'Aldebaran' || name === 'Betelgeuse') return [1.0, 0.74, 0.5];
  if (['Alcyone', 'Atlas', 'Electra', 'Maia', 'Merope', 'Taygeta', 'Pleione', 'Celaeno', 'Asterope', 'Elnath', 'Bellatrix', 'ζ Tau'].includes(name)) return [0.78, 0.86, 1.0];
  if (name === 'Capella') return [1.0, 0.92, 0.74];
  return [1.0, 0.96, 0.9];
}

function buildStars() {
  const pos = [];
  const mag = [];
  const col = [];
  const seed = [];
  const guest = [];
  for (const [name, ra, dec, m] of STARS) {
    pos.push(...project(ra, dec), 0);
    mag.push(m);
    col.push(...starColor(name));
    seed.push(Math.random() * 100);
    guest.push(0);
  }
  // fainter field stars at the naked-eye limit: positions are a seeded scatter, not catalogue
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 900; i++) {
    pos.push((rnd() - 0.5) * 80 + 8, (rnd() - 0.5) * 60, 0);
    mag.push(5.0 + Math.pow(rnd(), 0.6) * 1.6);
    const w = 0.85 + rnd() * 0.15;
    col.push(w, w, 1.0 - rnd() * 0.15);
    seed.push(rnd() * 100);
    guest.push(0);
  }
  pos.push(0, 0, 0);
  mag.push(-6);
  col.push(0.92, 0.95, 1.0);
  seed.push(3);
  guest.push(1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aMag', new THREE.Float32BufferAttribute(mag, 1));
  g.setAttribute('aCol', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  g.setAttribute('aGuest', new THREE.Float32BufferAttribute(guest, 1));
  return g;
}

const starUniforms = {
  uRes: uniforms.uRes,
  uCenter: uniforms.uCenter,
  uDegPerPx: uniforms.uDegPerPx,
  uAperture: uniforms.uAperture,
  uTime: uniforms.uTime,
  uVis: { value: 1 },
  uGuest: { value: 0 },
  uDpr: { value: 1 },
  uDay: uniforms.uDay,
};
const stars = new THREE.Points(
  buildStars(),
  new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: starUniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      in float aMag, aSeed, aGuest;
      in vec3 aCol;
      uniform vec2 uRes, uCenter;
      uniform float uDegPerPx, uAperture, uTime, uVis, uGuest, uDpr, uDay;
      out vec3 vCol;
      out float vAmp, vGuest, vSigma, vSize;
      void main() {
        vec2 px = (position.xy - uCenter) / uDegPerPx;
        gl_Position = vec4(px / (0.5 * uRes), 0.0, 1.0);
        float m = aMag;
        float on = 1.0;
        if (aGuest > 0.5) { m = mix(7.0, -6.0, uGuest); on = step(0.001, uGuest); }
        float flux = pow(10.0, -0.4 * m);
        float twinkle = 1.0 + 0.32 * sin(uTime * (6.0 + mod(aSeed, 5.0)) + aSeed) * sin(uTime * 1.7 + aSeed * 3.1);
        float vis = aGuest > 0.5 ? max(uVis, 0.85) : uVis;
        float inTele = smoothstep(uAperture - 30.0, uAperture + 10.0, length(px));
        vAmp = min(2.4, 0.03 + pow(flux, 0.6) * 3.0) * twinkle * vis * on * inTele;
        vSigma = (0.75 + 1.7 * pow(flux, 0.22)) * uDpr;
        if (aGuest > 0.5) {
          vAmp = (1.0 + 0.8 * uGuest) * vis * on * inTele;
          vSigma = (1.2 + 4.5 * uGuest * (1.0 - 0.55 * uDay)) * uDpr;
        }
        vCol = aCol;
        vGuest = aGuest * (1.0 - uDay);
        gl_PointSize = vSigma * (aGuest > 0.5 ? 26.0 : 12.0);
        vSize = gl_PointSize;
        if (vAmp < 0.004) gl_PointSize = 0.0;
      }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      in vec3 vCol;
      in float vAmp, vGuest, vSigma, vSize;
      out vec4 outColor;
      void main() {
        vec2 d = (gl_PointCoord - 0.5) * vSize;
        float r = length(d) / vSigma;
        float core = exp(-0.5 * r * r);
        float halo = exp(-r * 0.9) * 0.10;
        float a = atan(d.y, d.x);
        float rays = vGuest * pow(abs(sin(a * 13.0 + 0.6) * sin(a * 7.0 + 1.3)), 14.0) * exp(-r * 0.35) * 0.3;
        float edge = smoothstep(0.5, 0.42, length(gl_PointCoord - 0.5));
        float i = (core + halo + rays) * vAmp * edge;
        outColor = vec4(vCol * i, 1.0);
      }`,
  }),
);
stars.frustumCulled = false;
scene.add(stars);

// ---------- the spectrum ruler ----------
const ruler = document.getElementById('ruler');
const SVGNS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, parent = ruler) {
  const n = document.createElementNS(SVGNS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent.append(n);
  return n;
}
const rulerParts = (() => {
  const defs = svg('defs', {});
  const grad = svg('linearGradient', { id: 'vis', x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  // the visible band in the colours the eye does assign: short (violet) at left
  [['0', '#7b3cff'], ['0.2', '#2f6bff'], ['0.4', '#1fd0d6'], ['0.55', '#4ce04c'], ['0.72', '#f4e23c'], ['0.86', '#ff8a2a'], ['1', '#e0231e']]
    .forEach(([o, c]) => svg('stop', { offset: o, 'stop-color': c }, grad));
  const axis = svg('line', { y1: 30, y2: 30, stroke: 'rgba(238,235,228,0.35)', 'stroke-width': 1 });
  const ticks = [];
  for (let d = -12; d <= 1; d++) {
    const g = svg('g', {});
    const line = svg('line', { y1: 26, y2: 34, stroke: 'rgba(238,235,228,0.45)', 'stroke-width': 1 }, g);
    const names = { '-12': '1 pm', '-9': '1 nm', '-6': '1 µm', '-3': '1 mm', 0: '1 m' };
    const label = names[d] ? svg('text', { y: 56, 'text-anchor': 'middle' }, g) : null;
    if (label) label.textContent = names[d];
    ticks.push({ d, g, line, label });
  }
  const vis = svg('rect', { y: 27, height: 6, fill: 'url(#vis)' });
  const eyeLabel = svg('text', { y: 16, 'text-anchor': 'middle', class: 'eye' });
  eyeLabel.textContent = 'the eye';
  const bands = BANDS.filter((b) => b.key !== 'chandra').map(() => svg('rect', { y: 37, height: 2, fill: 'rgba(238,235,228,0.9)' }));
  const now = svg('rect', { y: 37, height: 3, fill: '#fff' });
  return { axis, ticks, vis, eyeLabel, bands, now };
})();

function drawRuler(t, weights) {
  const opacity = smooth(44, 47, t) * (1 - smooth(126, 128, t));
  ruler.style.opacity = opacity.toFixed(3);
  if (opacity <= 0) return;
  const W = ruler.getBoundingClientRect().width;
  // the domain grows as the instruments go further from the eye
  const reach = [
    [44, -6.9, -5.6], [55, -6.9, -4.7], [67, -7.2, -0.7], [79, -7.2, -0.7], [91, -10.4, -0.7], [118, -12, 1],
  ];
  let lo = reach[0][1];
  let hi = reach[0][2];
  for (let i = 1; i < reach.length; i++) {
    const k = smooth(reach[i - 1][0] + 2, reach[i][0], t);
    if (k > 0) {
      lo = THREE.MathUtils.lerp(reach[i - 1][1], reach[i][1], k);
      hi = THREE.MathUtils.lerp(reach[i - 1][2], reach[i][2], k);
    }
  }
  const x = (v) => ((v - lo) / (hi - lo)) * W;
  rulerParts.axis.setAttribute('x1', 0);
  rulerParts.axis.setAttribute('x2', W);
  for (const tk of rulerParts.ticks) {
    const px = x(tk.d);
    const shown = px >= -1 && px <= W + 1;
    tk.g.setAttribute('transform', `translate(${px.toFixed(1)},0)`);
    tk.g.style.opacity = shown ? '1' : '0';
  }
  const vx = x(EYE.lo);
  const vw = Math.max(1.5, x(EYE.hi) - vx);
  rulerParts.vis.setAttribute('x', vx.toFixed(1));
  rulerParts.vis.setAttribute('width', vw.toFixed(1));
  rulerParts.eyeLabel.setAttribute('x', (vx + vw / 2).toFixed(1));
  const all = smooth(116, 120, t);
  let cLo = 0;
  let cHi = 0;
  let sum = 0;
  BANDS.forEach((b, i) => {
    const w = weights[i];
    cLo += b.lo * w;
    cHi += b.hi * w;
    sum += w;
    if (i < rulerParts.bands.length) {
      const r = rulerParts.bands[i];
      r.setAttribute('x', x(b.lo).toFixed(1));
      r.setAttribute('width', Math.max(2, x(b.hi) - x(b.lo)).toFixed(1));
      r.style.opacity = (all * 0.8).toFixed(3);
    }
  });
  if (sum > 0.01) {
    const a = x(cLo / sum);
    const bx = x(cHi / sum);
    rulerParts.now.setAttribute('x', a.toFixed(1));
    rulerParts.now.setAttribute('width', Math.max(3, bx - a).toFixed(1));
  }
  rulerParts.now.style.opacity = (Math.min(1, sum) * (1 - all)).toFixed(3);
}

// ---------- the pulsar, as sound ----------
// The Crab pulsar's period is ~33.8 ms. One buffer = one rotation: main pulse and interpulse ~0.4 of a turn later.
let audio = null;
function startAudio() {
  const ctx = new AudioContext();
  const period = 0.0338;
  const n = Math.round(ctx.sampleRate * period);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const ph = i / n;
    const pulse = (c, w) => Math.exp(-((((ph - c + 1.5) % 1) - 0.5) ** 2) / (2 * w * w));
    d[i] = pulse(0.5, 0.012) + 0.55 * pulse(0.9, 0.016);
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(lp).connect(gain).connect(ctx.destination);
  src.start();
  audio = { ctx, gain };
}

// ---------- the score ----------
const counter = document.getElementById('counter');
const lerp = THREE.MathUtils.lerp;
const WIDE = new THREE.Vector2(11.5, 0.3);

function cameraAt(t) {
  // span = degrees across the geometric mean of the viewport's sides
  let span = lerp(31, 29, smooth(0, 10, t));
  const c = WIDE.clone();
  const settle = smooth(10, 16, t);
  span = lerp(span, 18, settle);
  c.lerp(new THREE.Vector2(3.5, -0.8), settle);
  const dive = smooth(31, 39.5, t);
  span = Math.exp(lerp(Math.log(span), Math.log(0.125), dive));
  c.multiplyScalar(1 - dive);
  span *= 1 - 0.1 * smooth(40, 98, t);
  const core = smooth(99, 109, t) * (1 - smooth(112, 119, t));
  span = Math.exp(lerp(Math.log(span), Math.log(0.034), core));
  span = lerp(span, 0.135, smooth(113, 120, t) * 0.6);
  return { c, span };
}

function guestAt(t) {
  const rise = smooth(11, 12.6, t);
  const fade = smooth(20, 28.5, t);
  return rise * Math.pow(1 - fade, 1.6);
}

function weightOf(key, t) {
  const [a, b, c, d] = WINDOWS[key];
  return smooth(a, b, t) * (1 - smooth(c, d, t));
}

function resize() {
  const w = innerWidth;
  const h = innerHeight;
  renderer.setSize(w, h, false);
  const dpr = renderer.getPixelRatio();
  uniforms.uRes.value.set(w * dpr, h * dpr);
  starUniforms.uDpr.value = dpr;
}
addEventListener('resize', resize);
resize();

const score = createScore({
  cues: CUES,
  end: END,
  captions: CAPTIONS,
  labels: LABELS,
  // The pulsar is heard only while the film plays: a pause, or a hidden tab, silences it.
  onPlaying(playing) {
    if (!audio || !soundOn) return;
    if (playing) audio.ctx.resume();
    else audio.ctx.suspend();
  },
  render(t) {
    const { c, span } = cameraAt(t);
    const res = uniforms.uRes.value;
    uniforms.uCenter.value.copy(c);
    uniforms.uDegPerPx.value = span / Math.sqrt(res.x * res.y);
    uniforms.uTime.value = t;

    const day = smooth(13, 16, t) * (1 - smooth(18.5, 21, t));
    uniforms.uDay.value = day;
    document.body.style.setProperty('--ink', day > 0.45 ? '#0d1420' : '#eeebe4');
    document.body.classList.toggle('daylight', day > 0.45);
    uniforms.uSky.value.set(0.01, 0.006, 0.0).multiplyScalar(smooth(10.5, 13, t) * (1 - day));
    starUniforms.uVis.value = smooth(1, 6, t) * (1 - day * 0.985) * (1 - smooth(36, 40, t));
    starUniforms.uGuest.value = guestAt(t);

    const diag = Math.hypot(res.x, res.y) * 0.5;
    uniforms.uAperture.value = smooth(34.5, 40.5, t) ** 1.6 * diag * 1.02;

    const weights = BANDS.map((b, i) => {
      const w = weightOf(b.key, t);
      uniforms[`w${i}`].value = w;
      return w;
    });
    uniforms.wComp.value = smooth(...COMPOSITE_IN, t) * (1 - 0.35 * smooth(127, 131, t));
    drawRuler(t, weights);

    const counting = windowed(t, 20.6, 30.4, 0.8);
    counter.style.opacity = counting.toFixed(3);
    if (counting > 0) counter.textContent = `day ${String(Math.round(lerp(23, 653, smooth(21, 28.5, t)))).padStart(3, '0')}`;

    if (audio) audio.gain.gain.setTargetAtTime(windowed(t, 99.5, 124, 2.5) * 0.45, audio.ctx.currentTime, 0.1);
    renderer.render(scene, camera);
  },
});

const sound = document.createElement('button');
sound.textContent = 'Sound off';
sound.setAttribute('aria-pressed', 'false');
let soundOn = false;
sound.onclick = () => {
  soundOn = !soundOn;
  if (!audio) startAudio();
  if (soundOn && score.state.playing) audio.ctx.resume();
  else audio.ctx.suspend();
  sound.textContent = soundOn ? 'Sound on' : 'Sound off';
  sound.setAttribute('aria-pressed', String(soundOn));
};
score.hud.extra.append(sound);

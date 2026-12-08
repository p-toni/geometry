// Fibre diffraction from helical point scatterers: the model Encounter III calculates, as a small
// WebGL2 painter for fragments. Units are angstroms; Cu K-alpha on flat film, fibre axis vertical.
//   I(qR, qz) = sum f_a f_b J0(qR * rho) cos(qz * dz), averaged over rotation about the fibre.
// No photograph is used here: every pixel is computed.

const LAMBDA = 1.5418;
const FILM = 0.66;

// The study's argument in five structures: a column, a coil, a second strand half a turn along,
// the strand moved to three-eighths, and the bases stacked inside.
export const STATES = [
  { n: 30, rP: 0, wB: 0, offset: 0.5, wBase: 0 },
  { n: 30, rP: 9, wB: 0, offset: 0.5, wBase: 0 },
  { n: 30, rP: 9, wB: 1, offset: 0.5, wBase: 0 },
  { n: 30, rP: 9, wB: 1, offset: 0.375, wBase: 0 },
  { n: 30, rP: 9, wB: 1, offset: 0.375, wBase: 1 },
];

export function mixStates(a, b, k) {
  const out = {};
  for (const key of Object.keys(a)) out[key] = a[key] + (b[key] - a[key]) * k;
  return out;
}

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform float uN, uK, uFilm, uMode, uWater, uFeather;
uniform vec4 uR, uPhi, uF;
const float RISE = 3.4;
const float TWIST = 0.6283185;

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
float hash(vec2 p) { vec3 p3 = fract(p.xyx * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }

void main() {
  vec2 d = vUv * 2.0 - 1.0;
  float r = length(d);
  if (r > 1.0) { o = vec4(0.0); return; }
  vec2 X = d * uFilm;
  float L = sqrt(dot(X, X) + 1.0);
  float qz = uK * X.y / L;
  float qx = uK * X.x / L;
  float qb = uK * (1.0 / L - 1.0);
  float qR = sqrt(qx * qx + qb * qb);

  int n = int(uN + 0.5);
  float sig = 0.42 * float(n);
  float I = 0.0;
  for (int a = 0; a < 4; a++) {
    if (uF[a] <= 0.0) continue;
    for (int b = a; b < 4; b++) {
      if (uF[b] <= 0.0) continue;
      float ff = uF[a] * uF[b];
      float ra = uR[a], rb = uR[b];
      float dphi = uPhi[b] - uPhi[a];
      for (int j = (a == b ? 0 : 1 - n); j < n; j++) {
        float w = exp(-float(j * j) / (sig * sig + 0.01)) * (a == b && j == 0 ? 1.0 : 2.0);
        float ang = dphi + float(j) * TWIST;
        float rho = sqrt(max(0.0, ra * ra + rb * rb - 2.0 * ra * rb * cos(ang)));
        I += ff * w * J0(qR * rho) * cos(qz * float(j) * RISE);
      }
    }
  }
  float norm = 0.0;
  for (int j = 1 - n; j < n; j++) norm += exp(-float(j * j) / (sig * sig + 0.01));
  float ftot = uF.x + uF.y + uF.z + uF.w;
  I = max(0.0, I / max(1e-4, norm * ftot * ftot));
  I *= exp(-qR * qR * 2.6 - qz * qz * 0.8);

  float edge = smoothstep(1.0, 1.0 - uFeather, r);
  if (uMode < 0.5) {
    // light: the calculation as numbers, log-scaled, for dark grounds
    float a = log(1.0 + I * 160.0) / log(161.0) * edge;
    o = vec4(vec3(0.86, 0.9, 1.0) * a, a);
    return;
  }
  // film: exposure to silver density, a negative like the photographs themselves
  float q = sqrt(qR * qR + qz * qz);
  float water = uWater * (0.75 * exp(-pow((q - 2.1) / 0.5, 2.0)) + 0.08 * exp(-q / 0.55));
  float E = (I * 55.0 + water) * (0.8 + 0.4 * hash(floor(vUv * 420.0)));
  float density = 1.0 - exp(-E * 1.6);
  vec3 film = vec3(0.93, 0.925, 0.905) * (1.0 - 0.84 * density);
  film = mix(vec3(0.95), film, smoothstep(0.045, 0.055, r));
  o = vec4(film * edge, edge);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`diffraction shader: ${gl.getShaderInfoLog(s)}`);
  return s;
}

/**
 * Paints diffraction patterns into a canvas.
 * @param {HTMLCanvasElement} canvas Target canvas; its pixel size sets the resolution.
 * @returns {{render: (state: object, look?: {mode?: 'film' | 'light', water?: number, feather?: number}) => void}}
 */
export function createDiffraction(canvas) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) throw new Error('diffraction: WebGL2 is not available');
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`diffraction link: ${gl.getProgramInfoLog(prog)}`);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  const u = (name) => gl.getUniformLocation(prog, name);
  const U = { n: u('uN'), k: u('uK'), film: u('uFilm'), mode: u('uMode'), water: u('uWater'), feather: u('uFeather'), r: u('uR'), phi: u('uPhi'), f: u('uF') };

  return {
    render(state, { mode = 'film', water = 0, feather = 0.035 } = {}) {
      const rBase = 3.6 * Math.min(1, state.rP / 9);
      const twoPiOff = 2 * Math.PI * state.offset;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(U.n, Math.max(1, Math.round(state.n)));
      gl.uniform1f(U.k, (2 * Math.PI) / LAMBDA);
      gl.uniform1f(U.film, FILM);
      gl.uniform1f(U.mode, mode === 'film' ? 1 : 0);
      gl.uniform1f(U.water, water);
      gl.uniform1f(U.feather, feather);
      gl.uniform4f(U.r, state.rP, state.rP, rBase, rBase);
      gl.uniform4f(U.phi, 0, twoPiOff, 0.5, twoPiOff - 0.5);
      gl.uniform4f(U.f, 1, state.wB, state.wBase * 0.7, state.wBase * 0.7);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

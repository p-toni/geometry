/**
 * The shadow of a structure, computed. Fibre diffraction from helical point scatterers — the
 * model Encounter III calculates (public/encounters/the-shadow-of-a-structure/photo51.js and
 * experiments/thesis-encounters/lib/diffraction.js) — for the structure consistent with
 * Photograph 51: a helix of pitch 34 Å, ten units to a turn, a second strand three-eighths of a
 * turn along, bases stacked inside. Cu Kα on flat film, fibre axis vertical. Units: ångströms.
 *
 *   I(qR, qz) = Σ f_a f_b J0(qR·ρ) cos(qz·Δz), averaged over rotation about the fibre.
 *
 * Reality sets the geometry: every spot and layer line is where this sum puts it. The look is
 * ours: the silver-blue light, the bloom and the way the outer lines dissolve into the dark are
 * artistic treatment, not data. Nothing here is, or imitates, a photograph.
 */

const LAMBDA = 1.5418;
const FILM = 0.66; // film half-width, in units of the sample-to-film distance

export type HelixState = { n: number; rP: number; wB: number; offset: number; wBase: number };

/** The last of Encounter III's five structures: the one Photograph 51 is consistent with. */
export const PHOTO51_STRUCTURE: HelixState = { n: 30, rP: 9, wB: 1, offset: 0.375, wBase: 1 };

/** How the computed intensity is shown. Artistic: none of it changes where anything falls. */
export type SkyLook = {
  /** Log gain: how far into the faint outer layer lines the eye is let. */
  gain: number;
  /** Radius (of the film disc) where the outer features have dissolved completely. */
  dissolve: number;
  /** How much of the very centre is held back, so it glows without swallowing the cross. */
  hold: number;
  /** The film disc's radius as a share of the canvas's half-height. */
  extent: number;
  /** Tone exponent: above 1 keeps the dark dark, so the pattern reads as light, not fog. */
  tone: number;
  /** A round glow at the centre, where the undiffracted beam would be. Light, not data. */
  glow: number;
};

// Fitted to the approved image's visual weight: its mean light, and the share of it in the centre.
export const SKY_LOOK: SkyLook = { gain: 200, dissolve: 2.2, hold: 0.85, extent: 0.76, tone: 1, glow: 1 };

const VERT = `#version 300 es
in vec2 aPos; out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

// The physics block is the study's own, line for line; only the last lines (the look) differ.
const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform float uN, uK, uFilm, uAspect, uGain, uDissolve, uHold, uExtent, uTone, uGlow;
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

void main() {
  vec2 d = (vUv * 2.0 - 1.0) * vec2(uAspect, 1.0) / uExtent;
  float r = length(d);
  if (r > 1.0) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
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

  // —— the look: artistic, and only this ——
  float a = pow(log(1.0 + I * uGain) / log(1.0 + uGain), uTone);
  a *= 1.0 - uHold * exp(-r * r / 0.004);          // a luminous centre that does not swallow the cross
  a *= smoothstep(uDissolve, uDissolve * 0.3, r);   // the outer lines dissolve into the dark
  a *= smoothstep(1.0, 0.82, r);                    // and the film's edge is never seen
  a = min(1.0, a + uGlow * exp(-r * r / 0.0009));    // the beam's own glow at the centre
  vec3 silver = mix(vec3(0.55, 0.66, 0.9), vec3(0.93, 0.96, 1.0), a);
  o = vec4(silver * a, 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('diffraction: could not create a shader');
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`diffraction shader: ${gl.getShaderInfoLog(shader) ?? 'no log'}`);
  }
  return shader;
}

/** Horizontal bands per painting: the sum is heavy, so it is spread over a few frames. */
const BANDS = 8;

export type DiffractionPainter = {
  /** Paint the pattern, a band per frame; resolves when the last band is drawn. */
  paint: (state?: HelixState, look?: SkyLook) => Promise<void>;
  dispose: () => void;
};

/**
 * A painter for one canvas, which must already have its pixel size. Throws if WebGL2 is not
 * available, so the caller can keep its still.
 */
export function createDiffraction(canvas: HTMLCanvasElement): DiffractionPainter {
  const gl = canvas.getContext('webgl2', {
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    antialias: false,
  });
  if (!gl) throw new Error('diffraction: WebGL2 is not available');
  const prog = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERT);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(prog, vertex);
  gl.attachShader(prog, fragment);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`diffraction link: ${gl.getProgramInfoLog(prog) ?? 'no log'}`);
  }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  const u = (name: string) => gl.getUniformLocation(prog, name);
  let painting = 0;

  const setUniforms = (state: HelixState, look: SkyLook) => {
    const rBase = 3.6 * Math.min(1, state.rP / 9);
    const twoPiOff = 2 * Math.PI * state.offset;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(u('uN'), Math.max(1, Math.round(state.n)));
    gl.uniform1f(u('uK'), (2 * Math.PI) / LAMBDA);
    gl.uniform1f(u('uFilm'), FILM);
    gl.uniform1f(u('uAspect'), canvas.width / canvas.height);
    gl.uniform1f(u('uGain'), look.gain);
    gl.uniform1f(u('uDissolve'), look.dissolve);
    gl.uniform1f(u('uHold'), look.hold);
    gl.uniform1f(u('uExtent'), look.extent);
    gl.uniform1f(u('uTone'), look.tone);
    gl.uniform1f(u('uGlow'), look.glow);
    gl.uniform4f(u('uR'), state.rP, state.rP, rBase, rBase);
    gl.uniform4f(u('uPhi'), 0, twoPiOff, 0.5, twoPiOff - 0.5);
    gl.uniform4f(u('uF'), 1, state.wB, state.wBase * 0.7, state.wBase * 0.7);
  };

  return {
    paint(state = PHOTO51_STRUCTURE, look = SKY_LOOK) {
      const id = ++painting;
      return new Promise((resolve) => {
        gl.viewport(0, 0, canvas.width, canvas.height);
        setUniforms(state, look);
        gl.enable(gl.SCISSOR_TEST);
        const band = Math.ceil(canvas.height / BANDS);
        let i = 0;
        const next = () => {
          if (id !== painting) return resolve(); // a newer painting has taken over
          gl.scissor(0, i * band, canvas.width, band);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          i += 1;
          if (i < BANDS) requestAnimationFrame(next);
          else {
            gl.disable(gl.SCISSOR_TEST);
            resolve();
          }
        };
        next();
      });
    },
    dispose() {
      painting += 1;
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}

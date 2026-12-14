import { useEffect, useRef } from 'react';

type Point = [x: number, y: number, depth: number];
type Trace = Point[];
const size = 135;

function curve(samples: number, point: (t: number) => Point): Trace {
  return Array.from({ length: samples }, (_, i) => point(i / (samples - 1)));
}

const tau = Math.PI * 2;
const { sin, cos } = Math;

// Sample in object space so the far side can move independently of the near side.
const marks = {
  // The intersections of three great circles give a sphere its coordinates.
  structure: [0, 1, 2].map(axis => curve(120, t => {
    const u = t * tau;
    const a = axis * Math.PI / 3 + .22;
    const x = .78 * cos(u);
    const y = .32 * sin(u);
    return [x * cos(a) - y * sin(a), y * cos(a) + x * sin(a), .72 * sin(u)];
  })),
  // A coil tightens and narrows along its axis.
  compression: [curve(420, t => {
    const u = tau * (3 * t + 3 * t * t);
    const radius = .74 - .61 * t;
    return [1.46 * t - .68 + .16 * radius * cos(u), radius * sin(u), radius * cos(u)];
  })],
  // A folded sheet seen along its ruling lines.
  representation: Array.from({ length: 6 }, (_, i) => curve(100, t => {
    const u = (t - .5) * Math.PI;
    const v = i / 5 - .5;
    return [.76 * sin(u) + .18 * v, .92 * v + .33 * sin(2 * u), .68 * cos(u) - .7 * v];
  })),
  // Each additional turn builds a wider foundation.
  construction: [curve(420, t => {
    const u = tau * 5 * t;
    const radius = .8 * (1 - t) + .035;
    return [radius * cos(u), 1.28 * t - .52 + .24 * radius * sin(u), radius * sin(u)];
  })],
  // Two wavefronts meet at a shared focus.
  contact: [-1, 1].flatMap(side => [0, 1, 2].map(i => curve(96, t => {
    const u = (t - .5) * 2.84;
    const radius = .79 - .23 * i;
    return [side * (.79 - radius * cos(u)), radius * sin(u), side * .48 * sin(u)];
  }))),
  // A diverging spiral, with new growth at the outer tips.
  discovery: [0, 1, 2].map(i => curve(144, t => {
    const angle = i * tau / 3 + 2.85 * t;
    const radius = .08 + .75 * t * t;
    return [radius * cos(angle), radius * sin(angle), .64 * sin(angle + t)];
  })),
} satisfies Record<string, Trace[]>;

export type ThesisMarkKind = keyof typeof marks;

function sample(traces: Trace[]) {
  const points: number[] = [];
  for (const trace of traces) {
    trace.forEach(([x, y, z], index) => {
      const tip = index === trace.length - 1;
      points.push(x, y, z, tip ? 1 : .5 + .35 * sin(index * .13 + z));
    });
  }
  return new Float32Array(points);
}

const vertex = `
attribute vec4 particle;
uniform vec2 eye;
varying float depth;
varying float spark;
mat2 turn(float a) {
  return mat2(cos(a), sin(a), -sin(a), cos(a));
}
void main() {
  vec3 p = particle.xyz;
  p.xz = turn(.42 * eye.x) * p.xz;
  p.yz = turn(.35 * eye.y) * p.yz;
  depth = p.z;
  spark = particle.w;
  gl_Position = vec4(p.xy * (1. + .08 * depth), 0., 1.);
  gl_PointSize = 10. + 2. * depth + 6. * step(.99, spark);
}
`;

const fragment = `
precision highp float;
uniform bool dark;
varying float depth;
varying float spark;
void main() {
  float r = length(gl_PointCoord * 2. - 1.);
  float core = 1. - smoothstep(.23, .55, r);
  float halo = .19 * (1. - smoothstep(.28, 1., r));
  float nearSide = smoothstep(-.55, .55, depth);
  vec3 copper = dark ? vec3(1., .59, .26) : vec3(.61, .25, .055);
  vec3 azure = dark ? vec3(.43, .73, 1.) : vec3(.055, .28, .51);
  vec3 tint = mix(azure, copper, nearSide);
  if (dark) tint = mix(tint, vec3(1., .95, .81), core * spark * .73);
  float alpha = (core * .8 + halo) * (.55 + .36 * nearSide + .09 * spark);
  gl_FragColor = vec4(tint * alpha, alpha);
}
`;

type Paint = (target: CanvasRenderingContext2D, kind: ThesisMarkKind, dark: boolean, x: number, y: number) => void;

function createRenderer(): Paint | undefined {
  const surface = document.createElement('canvas');
  surface.width = surface.height = size;
  const gl = surface.getContext('webgl', { alpha: true, antialias: false });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const location = gl.getAttribLocation(program, 'particle');
  gl.enableVertexAttribArray(location);
  const eye = gl.getUniformLocation(program, 'eye');
  const darkMode = gl.getUniformLocation(program, 'dark');
  const buffer = gl.createBuffer();
  if (!buffer) return;
  const points = Object.fromEntries(Object.entries(marks).map(([kind, traces]) => [kind, sample(traces)]));
  let uploaded: ThesisMarkKind | undefined;
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.vertexAttribPointer(location, 4, gl.FLOAT, false, 0, 0);
  return (target, kind, dark, x, y) => {
    const cloud = points[kind]!;
    if (uploaded !== kind) {
      gl.bufferData(gl.ARRAY_BUFFER, cloud, gl.STATIC_DRAW);
      uploaded = kind;
    }
    gl.uniform2f(eye, x, y);
    gl.uniform1i(darkMode, Number(dark));
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, cloud.length / 4);
    target.clearRect(0, 0, size, size);
    target.drawImage(surface, 0, 0);
  };
}

// Use one WebGL context for all six icons, including on mobile.
let renderer: Paint | null | undefined;

function fallback(target: CanvasRenderingContext2D, kind: ThesisMarkKind, dark: boolean) {
  target.clearRect(0, 0, size, size);
  target.lineWidth = 5;
  target.strokeStyle = dark ? '#e7be8b' : '#81522d';
  for (const trace of marks[kind]) {
    target.beginPath();
    trace.forEach(([x, y], index) => {
      const px = (x + 1) * size / 2;
      const py = (1 - y) * size / 2;
      if (index === 0) target.moveTo(px, py); else target.lineTo(px, py);
    });
    target.stroke();
  }
}

export function ThesisParticleMark({ kind, dark }: { kind: ThesisMarkKind; dark: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const target = canvas?.getContext('2d');
    const row = canvas?.closest('a');
    if (!target || !row) return;

    renderer ??= createRenderer() ?? null;
    const paint = renderer;
    if (!paint) {
      fallback(target, kind, dark);
      return;
    }

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let x = 0, y = 0, targetX = 0, targetY = 0, frame = 0;
    const draw = () => {
      frame = 0;
      x += (targetX - x) * .25;
      y += (targetY - y) * .25;
      paint(target, kind, dark, x, y);
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > .005) schedule();
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const shift = (nextX: number, nextY: number) => {
      targetX = (reduced.matches || document.documentElement.hasAttribute('data-paused')) ? 0 : nextX;
      targetY = (reduced.matches || document.documentElement.hasAttribute('data-paused')) ? 0 : nextY;
      schedule();
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = row.getBoundingClientRect();
      shift(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    };
    const focus = () => {
      if (row.matches(':focus-visible')) shift(.85, .45);
    };
    const rest = () => shift(0, 0);
    const leave = () => row.matches(':focus-visible') ? focus() : rest();
    const motionChange = () => {
      if ((reduced.matches || document.documentElement.hasAttribute('data-paused'))) x = y = 0;
      leave();
    };
    row.addEventListener('pointermove', move);
    row.addEventListener('pointerleave', leave);
    row.addEventListener('focus', focus);
    row.addEventListener('blur', rest);
    reduced.addEventListener('change', motionChange);
    window.addEventListener('motionchange', motionChange);
    draw();
    focus();
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener('pointermove', move);
      row.removeEventListener('pointerleave', leave);
      row.removeEventListener('focus', focus);
      row.removeEventListener('blur', rest);
      reduced.removeEventListener('change', motionChange);
      window.removeEventListener('motionchange', motionChange);
    };
  }, [dark, kind]);

  return <canvas ref={ref} width={size} height={size} className="nx-thesis-mark" aria-hidden="true" />;
}

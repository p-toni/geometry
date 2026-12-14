import { homePlay } from '../../data';
import { specimen } from './optics';
import { useEffect, useRef, useState } from 'react';
import optical from './crab-optical.jpg';
import vertex from './perspective.vert?raw';

const fragment = `
precision mediump float;
varying vec3 light;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float k=max(0.,1.-dot(d,d));
 gl_FragColor=vec4(light*k*k,1.);
}`;

// Each row is one family of samples. Render only while the camera or reading changes.
function instrument(canvas: HTMLCanvasElement, kind: string, initial: number, fail: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return fail();
  const program = gl.createProgram();
  if (!program) return fail();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return fail();
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return fail();
  }
  gl.useProgram(program);
  for (const [i, name] of ['shapeA', 'shapeB'].entries()) {
    gl.uniform1fv(gl.getUniformLocation(program, name + '[0]'), specimen(i, true));
  }
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const attr = gl.getAttribLocation(program, 'samplePoint');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const mode = ['index', 'jupiter', 'crab', 'diffraction', 'work', 'play', 'pair'].indexOf(kind);
  gl.uniform1i(gl.getUniformLocation(program, 'mode'), mode);
  const camera = gl.getUniformLocation(program, 'camera');
  const params = gl.getUniformLocation(program, 'params');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const target = [0, 0, initial, Number(canvas.dataset.shift)];
  const current = target.slice();
  let frame = 0,
    visible = false,
    done = false,
    count = 0;
  function schedule() {
    if (visible && !frame && !done && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw() {
    frame = 0;
    if (done || !visible || !gl || !count) return;
    let more = false;
    for (let i = 0; i < 4; i++) {
      const delta = target[i]! - current[i]!;
      if ((mode === 6 && i >= 2) || (reduced.matches || document.documentElement.hasAttribute('data-paused')) || Math.abs(delta) < 0.001) current[i] = target[i]!;
      else {
        current[i] = current[i]! + delta * 0.13;
        more = true;
      }
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform4f(camera, current[0]!, current[1]!, canvas.height / canvas.width, canvas.height / 440);
    gl.uniform2f(params, current[2]!, current[3]!);
    gl.drawArrays(gl.POINTS, 0, count);
    if (more) schedule();
  }
  function move(e?: PointerEvent) {
    if (e?.pointerType === 'touch' && e.target !== canvas) return;
    const rest = !e || (reduced.matches || document.documentElement.hasAttribute('data-paused'));
    target[0] = rest ? 0 : e.clientX / innerWidth - 0.5;
    target[1] = rest ? 0 : e.clientY / innerHeight - 0.5;
    schedule();
  }
  const size = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio, 1.8);
    canvas.width = Math.round(canvas.clientWidth * d);
    canvas.height = Math.round(canvas.clientHeight * d);
    schedule();
  });
  const view = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting;
    schedule();
  });
  const change = new MutationObserver(() => {
    target[2] = Number(canvas.dataset.value);
    target[3] = Number(canvas.dataset.shift);
    schedule();
  });
  function upload(p: Float32Array) {
    if (!gl || done) return;
    count = p.length / 4;
    gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW);
    schedule();
  }
  const img = new Image();
  if (mode === 2) {
    img.onload = () => {
      if (done) return;
      const side = 360;
      const c = document.createElement('canvas');
      c.width = c.height = side;
      const ctx = c.getContext('2d');
      if (!ctx) return fail();
      ctx.drawImage(img, 0, 0, side, side);
      const pixels = ctx.getImageData(0, 0, side, side).data;
      const cloud = [];
      for (let i = 0; i < side * side; i++) {
        const level = (pixels[4 * i]! + pixels[4 * i + 1]! + pixels[4 * i + 2]!) / 765;
        if (level > 0.012)
          cloud.push(
            (((i % side) / side - 0.5) * img.width) / img.height,
            0.5 - Math.floor(i / side) / side,
            level,
            1,
          );
      }
      upload(new Float32Array(cloud));
    };
    img.onerror = fail;
    img.src = optical;
  } else {
    const rows =
      mode === 0 ? 10 : mode === 4 ? 13 : mode === 5 ? homePlay().length : mode === 1 ? 3 : mode === 6 ? 2 : 1;
    gl.uniform1f(gl.getUniformLocation(program, 'rows'), rows);
    const per = mode === 1 ? 28000 : mode === 6 ? 44000 : mode === 3 ? 76000 : 9600;
    const points = new Float32Array(rows * per * 4);
    let seed = 37;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < rows * per; i++)
      points.set([random(), random(), random(), Math.floor(i / per)], 4 * i);
    upload(points);
  }
  function lost(e: Event) {
    e.preventDefault();
    fail();
  }
  function reset() {
    move();
  }
  view.observe(canvas);
  size.observe(canvas);
  change.observe(canvas, { attributes: true, attributeFilter: ['data-value', 'data-shift'] });
  canvas.addEventListener('pointercancel', reset);
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', reset);
  window.addEventListener('motionchange', reset);
  canvas.addEventListener('webglcontextlost', lost);
  return () => {
    done = true;
    cancelAnimationFrame(frame);
    img.onload = img.onerror = null;
    size.disconnect();
    view.disconnect();
    change.disconnect();
    canvas.removeEventListener('pointercancel', reset);
    window.removeEventListener('pointermove', move);
    document.removeEventListener('visibilitychange', schedule);
    reduced.removeEventListener('change', reset);
    window.removeEventListener('motionchange', reset);
    canvas.removeEventListener('webglcontextlost', lost);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);

  };
}
export function Perspective({
  kind,
  value,
  shift = 0,
  caption,
}: {
  kind: string;
  value: number;
  shift?: number;
  caption: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [failed, set] = useState(false);
  useEffect(() => {
    const node = canvas.current;
    if (node) return instrument(node, kind, Number(node.dataset.value), () => set(true));
  }, [kind]);
  if (failed)
    return ['crab', 'jupiter', 'diffraction', 'pair'].includes(kind) ? (
      <p role="status">The 3D view is unavailable in this browser.</p>
    ) : null;
  return (
    <figure className="perspective">
      <canvas ref={canvas} data-value={value} data-shift={shift} aria-hidden="true" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

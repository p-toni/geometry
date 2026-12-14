import { useNearViewport } from './useNearViewport';
import { useEffect, useRef, useState } from 'react';

const vertex = `precision highp float;
attribute vec4 samplePoint;
uniform vec4 camera;
uniform vec2 params;

uniform float rows;

varying vec3 light;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec4 s=samplePoint;
 float u=s.x*tau,row=s.w;
 vec3 p;
 float k=1.;
 float size=1.75+s.z;
 vec3 gold=vec3(1.,.51,.21),blue=vec3(.45,.73,1.);
 vec3 tint=gold;
 float pitch=.26;
 float t=rows>1.?row/(rows-1.):.5;
 float focus=exp(-4.*pow(abs(row-params.x),2.));
 float radius=(s.y>.82?1.:sqrt(fract(s.y/.82)))*(.70+.14*focus);
 float wave=sin(3.*u+row*.44+radius*4.);
 p=vec3(radius*cos(u),(.5-t)*1.35+.045*wave*radius,radius*sin(u));
 p.z+=focus*.24;
 p.x-=focus*.13;
 tint=mix(mix(blue,vec3(.74,.65,.55),t),gold,focus);
 k=(.26+.75*focus)*(.42+s.z)*(s.y>.82?.5:1.);
 p.xz=rot(camera.x*.61)*p.xz;
 p.yz=rot(pitch+camera.y*.42)*p.yz;
 p.xy=rot(-.16)*p.xy;
 float perspective=3.7/(3.7-p.z);

 gl_Position=vec4(p.xy*vec2(camera.z,1.)*perspective*.86,0.,1.);
 gl_PointSize=max(1.,size*camera.w*perspective);
 light=tint*k*perspective;
}
`;
const fragment = `
precision mediump float;
varying vec3 light;
void main(){
 vec2 d=gl_PointCoord*2.-1.;
 float k=max(0.,1.-dot(d,d));
 gl_FragColor=vec4(light*k*k, max(max(light.r,light.g),light.b)*k*k);
}`;

// Each row is one family of samples. Render only while the camera or reading changes.
function instrument(canvas: HTMLCanvasElement, initial: number, rows: number, fail: () => void) {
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
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const attr = gl.getAttribLocation(program, 'samplePoint');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.clearColor(0, 0, 0, 0);
  const camera = gl.getUniformLocation(program, 'camera');
  const params = gl.getUniformLocation(program, 'params');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const target = [0, 0, initial, 0];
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
      if ((reduced.matches || document.documentElement.hasAttribute('data-paused')) || Math.abs(delta) < 0.001) current[i] = target[i]!;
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
    target[3] = 0;
    schedule();
  });
  function upload(p: Float32Array) {
    if (!gl || done) return;
    count = p.length / 4;
    gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW);
    schedule();
  }
  const per = 9600;
  gl.uniform1f(gl.getUniformLocation(program, 'rows'), rows);
  const points = new Float32Array(rows * per * 4);
  let seed = 37;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < rows * per; i++)
    points.set([random(), random(), random(), Math.floor(i / per)], 4 * i);
  upload(points);
  function lost(e: Event) {
    e.preventDefault();
    fail();
  }
  function reset() {
    move();
  }
  view.observe(canvas);
  size.observe(canvas);
  change.observe(canvas, { attributes: true, attributeFilter: ['data-value'] });
  canvas.addEventListener('pointercancel', reset);
  window.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', reset);
  window.addEventListener('motionchange', reset);
  canvas.addEventListener('webglcontextlost', lost);
  return () => {
    done = true;
    cancelAnimationFrame(frame);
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

export function IndexField({ row, rows }: { row: number; rows: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useNearViewport(ref);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const canvas = ref.current;
    if (canvas) return instrument(canvas, Number(canvas.dataset.value), rows, () => setFailed(true));
  }, [rows, ready]);
  return failed ? null : <canvas className="nx-stack" ref={ref} data-value={row} aria-hidden="true" />;
}

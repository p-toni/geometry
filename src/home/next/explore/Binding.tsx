import { useNearViewport } from '../useNearViewport';
import { memo, useEffect, useRef } from 'react';

const width = 540, height = 240;
const { sin, cos, sqrt, PI } = Math;
const tau = 2 * PI;

// Coordinates in half-heights. Each sample carries its temperature and luminosity.
function sample(id: string) {
  let seed = 123;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const dust = () => random() + random() - 1;
  const points: number[] = [];
  function point(x: number, y: number, z: number, warm: number, power = 1) {
    points.push(x,y,z,warm,power * (.25 + random() ** 3 * 1.65));
  }
  for (let i = 0; i < 13500; i++) {
    const t = random(), angle = random() * tau;
    const u = 2*t - 1;
    switch (id) {
      case 'limit': {
        // A broad intake collapses onto the rim of a finite shell.
        if (i % 2) {
          const r = .72 * sqrt(1-u*u);
          point(1.02+r*cos(angle),.72*u,r*sin(angle),.94);
        } else {
          const r = (.83 - .77*t) * sqrt(random());
          point(-2+2.55*t,r*cos(angle)+.1*sin(t*tau),r*sin(angle),t,.35+.52*t);
        }
        break;
      }
      case 'ownership': {
        // Two tilted tori exchange filaments through their overlapping arcs.
        const side = i%2 ? 1 : -1;
        const tube = .14+.07*dust();
        const r = 1.02+tube*cos(angle);
        const a = t*tau;
        point(side*.81+r*cos(a),.51*r*sin(a)+tube*sin(angle)+side*.18*cos(a),
          side*.74*r*sin(a),side>0?1:0);
        break;
      }
      case 'cut': {
        // Remove a diagonal strip from a rippling, ruled sheet.
        const v = (i%32)/31 * 2 - 1;
        const x = 1.78*u+.22*v;
        const edge = x-.54*v;
        if (Math.abs(edge)<.28) break;
        point(x,.58*v+.24*sin(3.1*u+v)+.012*dust(),.6*v+.24*cos(3.1*u+v),
          Math.abs(edge)<.37?1:.06, Math.abs(edge)<.37?2:.85);
        break;
      }
      case 'gate': {
        const lane = (i%11)/5-1;
        const spread = u < 0 ? -u : .09*u;
        const r = .84*spread*(1+.32*sin(t*tau));
        point(1.97*u,lane*r+.024*dust()+.07*sin(t*tau),sin(lane*PI)*r,
          u>0?1:t,.55+.4*t);
        break;
      }
      case 'eyes': {
        // Tilt the sampling planes from edge-on to face-on.
        const k = i%5, tilt = .09+k*.26;
        const r = .73*(random()<.64 ? 1 : sqrt(random()))+.022*dust();
        point(-1.65+k*.75+r*cos(angle)*sin(tilt),r*sin(angle),
          r*cos(angle)*cos(tilt),k/4,.76);
        break;
      }
      case 'return': {
        // Successive impressions lose particles and precision.
        const k = i%8, age = k/7;
        if (random() < .64*age) break;
        const r = .71+.06*sin(3*angle)+dust()*(.03+.19*age);
        point(-1.59+.45*k+.32*r*cos(angle)+.14*age*dust(),r*sin(angle),
          r*cos(angle),1-age,1.55-1.2*age);
      }
    }
  }
  return new Float32Array(points);
}

const vertex = `
attribute vec3 position;
attribute vec2 ink;
uniform vec3 view;
varying vec2 light;
void main(){
  vec3 p=position;
  float yaw=view.x*.15+view.z*.09;
  float pitch=view.y*.18;
  p.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*p.xz;
  p.yz=mat2(cos(pitch),sin(pitch),-sin(pitch),cos(pitch))*p.yz;
  float scale=1.+p.z*.055;
  gl_Position=vec4(p.xy*vec2(240./540.,1.)*scale,0.,1.);
  gl_PointSize=(3.3+ink.y*1.6)*scale;
  light=vec2(ink.x,ink.y*(.55+.2*p.z)*(1.+.28*view.z));
}`;
const fragment = `
precision mediump float;
varying vec2 light;
void main(){
  vec2 d=2.*gl_PointCoord-1.;
  float r=dot(d,d);
  float a=(exp(-7.*r)+.10*exp(-2.*r))*light.y;
  vec3 color=mix(vec3(.38,.68,1.),vec3(1.,.59,.26),light.x);
  gl_FragColor=vec4(color*a,a);
}`;

// One shared WebGL surface. Each row retains its last frame while idle.
function createRenderer() {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  const gl = surface.getContext('webgl', { antialias:false });
  const program = gl?.createProgram();
  if (!gl || !program) return;
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  const view = gl.getUniformLocation(program,'view');
  const position = gl.getAttribLocation(program,'position');
  const ink = gl.getAttribLocation(program,'ink');
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(ink);
  const buffers = new Map<Float32Array,WebGLBuffer>();
  return (ctx: CanvasRenderingContext2D, points: Float32Array, x:number,y:number,hover:number) => {
    const buffer = buffers.get(points) || gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    if (!buffers.has(points)) {
      gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
      buffers.set(points,buffer);
    }
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,20,0);
    gl.vertexAttribPointer(ink,2,gl.FLOAT,false,20,12);
    gl.uniform3f(view,x,y,hover);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS,0,points.length/5);
    ctx.clearRect(0,0,width,height);
    ctx.drawImage(surface,0,0);
  };
}

let paint: ReturnType<typeof createRenderer> | null;
const clouds = new Map<string,Float32Array>();

export const Binding = memo(function Binding({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ready = useNearViewport(ref);
  useEffect(()=>{
    if (!ready) return;
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const points = clouds.get(id) || sample(id);
    clouds.set(id,points);
    if (paint === undefined) paint = createRenderer() || null;
    const render = paint;
    if (!render) {
      ctx.clearRect(0,0,width,height);
      for (let i=0;i<points.length;i+=5){
        ctx.fillStyle = points[i+3]>.5 ? '#ffb87899' : '#82baff99';
        ctx.fillRect(width/2+120*points[i],height/2-120*points[i+1],2,2);
      }
      return;
    }
    const row: HTMLElement = canvas.closest('a') || canvas;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const paused = () => reduced.matches || document.documentElement.hasAttribute('data-paused');
    let x=0,y=0,h=0,tx=0,ty=0,th=0,frame=0;
    function draw() {
      frame=0;
      x+=(tx-x)*.18;
      y+=(ty-y)*.18;
      h+=(th-h)*.18;
      render!(ctx!,points,x,y,h);
      if (Math.abs(x-tx)+Math.abs(y-ty)+Math.abs(h-th)>.005) schedule();
    }
    function schedule() {
      if (!frame) frame=requestAnimationFrame(draw);
    }
    function move(e:PointerEvent) {
      if (paused() || e.pointerType==='touch') return;
      const rect=row.getBoundingClientRect();
      tx=2*(e.clientX-rect.left)/rect.width-1;
      ty=1-2*(e.clientY-rect.top)/rect.height;
      th=1;
      schedule();
    }
    function rest() {
      tx=ty=th=0;
      if (paused()) x=y=h=0;
      else if (row.matches(':focus-visible')) th=1;
      schedule();
    }
    row.addEventListener('pointermove',move);
    row.addEventListener('pointerleave',rest);
    row.addEventListener('focus',rest);
    row.addEventListener('blur',rest);
    window.addEventListener('motionchange',rest);
    reduced.addEventListener('change',rest);
    draw();
    return ()=>{
      cancelAnimationFrame(frame);
      row.removeEventListener('pointermove',move);
      row.removeEventListener('pointerleave',rest);
      row.removeEventListener('focus',rest);
      row.removeEventListener('blur',rest);
      window.removeEventListener('motionchange',rest);
      reduced.removeEventListener('change',rest);
    };
  }, [id, ready]);
  return <canvas ref={ref} width={width} height={height} aria-hidden="true" className="nx-binding" />;
});

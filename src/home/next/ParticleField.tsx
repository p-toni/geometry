import { useEffect, useRef } from 'react';

const vertex = `
attribute vec3 origin;
attribute vec3 destination;
attribute vec4 particle;
uniform float controlY;
uniform vec2 viewport;
uniform vec2 eye;
uniform vec2 diameter;
uniform float dpr;
uniform float time;
uniform vec3 stage;
uniform vec2 textBand;
uniform vec3 dock;
uniform vec3 emphasis;
uniform vec3 action;
uniform bool dark;
varying vec3 tint;
varying float intensity;

mat2 spin(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

void main() {
  float group = particle.x;
  float seed = particle.y;
  float split = stage.x;
  float settle = stage.y;
  float disperse = stage.z;
  vec3 a = origin;
  a.xz = spin(time*.036 + eye.x*.21)*a.xz;
  a.yz = spin(.32 + eye.y*.18)*a.yz;
  a.xy = spin(.38)*a.xy;
  vec3 b = destination;
  float focus = group < -.5 ? emphasis.x : group > .5 ? emphasis.z : emphasis.y;
  float simplified = smoothstep(0.,1.,dock.z);
  float minimal = smoothstep(1.,2.,dock.z);
  float angle = seed*6.2831853;
  // At word resolution keep just a ring, crossed orbits and a radial star.
  vec3 symbol = vec3(cos(angle),sin(angle),0.);
  if (group < -.5) {
    symbol.y *= .52;
  } else if (group > .5) {
    float ray = floor(seed*12.)*.5235988;
    symbol = vec3(cos(ray),sin(ray),0.)*fract(seed*12.);
  } else {
    symbol.y *= .35;
    symbol.xy = spin(floor(fract(particle.z*19.)*3.)*1.0472)*symbol.xy;
  }
  b *= 1.+focus*group*.14;
  b.xz = spin(time*(.042+group*.009)+eye.x*.31)*b.xz;
  b.yz = spin(.24+eye.y*.25+emphasis.y*.72*(1.-abs(group)))*b.yz;
  b.xy = spin(.22-group*.13)*b.xy;

  b = mix(b,symbol*(1.+focus*group*.14),minimal);
  b.xy = spin(.16*action.x*group)*b.xy;

  // A slight delay across filaments keeps the three surfaces connected as they part.
  float morph = smoothstep(.0,1.,split + .12*sin(6.*origin.y)*split*(1.-split));
  vec3 p = mix(a,b,morph);
  p.xy = spin(.34*sin(split*3.14159)*group)*p.xy;
  float size = mix(diameter.x,diameter.y*(1.-settle*.16),split);
  vec2 center = vec2(group*diameter.y*1.22,group*diameter.y*.22*(1.-split))*split;

  float spacing = mix(1.,.77,action.x);
  center = mix(center,vec2(group*dock.x*spacing,dock.y),settle);
  size = mix(size,dock.x*.65,settle);
  vec2 pos = center + p.xy*.5*size*(1.+.045*p.z);
  // A few selected particles travel between neighbours, or drift out as stars.
  float bridge = action.y*smoothstep(.88,.96,seed);
  pos.x += bridge*dock.x*(fract(seed*381.+time*.16)-.5)*1.6;
  vec2 sky = vec2(fract(seed*123.72),fract(seed*257.45))-.5;
  pos += action.z*smoothstep(.87,1.,seed)*sky*dock.x*.95;
  pos = mix(pos,sky*viewport*1.1,disperse);
  gl_Position = vec4(2.*pos/viewport,0.,1.);

  float rim = pow(1.-min(1.,abs(p.z)),3.);
  float key = max(0.,dot(p,normalize(vec3(-.68,.72,.35))));
  float warmth = mix(smoothstep(-.72,.76,-a.x*.68+a.y*.54+.22*group),.5-.43*group,split);
  vec3 copper = dark ? vec3(1.,.56,.24) : vec3(.53,.22,.055);
  vec3 cobalt = dark ? vec3(.36,.67,1.) : vec3(.075,.25,.51);
  tint = mix(cobalt,copper,warmth);
  float star = smoothstep(.986,1.,seed);
  tint = mix(tint,dark ? vec3(1.,.94,.78) : vec3(.14,.13,.12),star*.78);
  float outside = smoothstep(textBand.y,textBand.y+66.,abs(pos.y-textBand.x));
  float contrast = mix(.30,1.,outside);
  float light = .27+.67*rim+.75*key*key+.24*p.z;
  float fade = (1.-.18*settle)*(1.-smoothstep(.0,.83,disperse));
  float dust = star*star*.5*(1.-.6*settle)*(1.-smoothstep(.65,1.,disperse));
  intensity = contrast*particle.z*(light*fade + dust)*(dark ? .80 : .69);
  // Lines retains whole rings, orbital bands and primary branches.
  float keep = mix(1.,particle.w,simplified);
  keep = mix(keep,step(fract(seed*971.),.13),minimal);
  float guard = smoothstep(13.,36.,abs(pos.y-controlY));
  intensity *= mix(.08,1.,guard);
  intensity *= mix(1.,keep,settle)*(1.+simplified*.72+focus*.94);
  gl_PointSize = dpr*(1.45+1.28*seed+3.1*star)*(1.-.18*split);
}`;

const fragment = `
precision mediump float;
varying vec3 tint;
varying float intensity;
void main() {
  vec2 d = 2.*gl_PointCoord-1.;
  float r = dot(d,d);
  float alpha = min(.97,(exp(-5.2*r)+.15*exp(-2.*r))*intensity);
  gl_FragColor = vec4(tint*alpha,alpha);
}`;

const { sin, cos, PI, sqrt } = Math;
const tau = PI*2;
type Point = [number, number, number];

// Pair each point on the opening sphere with one point on a daughter body.
function sampleShells() {
  let seed = 145;
  const rand = () => (seed = seed*16807 % 2147483647) / 2147483647;
  const noise = () => rand()+rand()-1;
  const points:number[] = [];
  let strand = 0;
  function emit(group:number, target:Point, power:number, primary:boolean) {
    const i = points.length/10;
    const lane = Math.floor(i/160);
    const t = (i%160)/160;
    if (!t) strand = .42+rand()**3;
    const latitude = Math.asin(1.96*((lane*.618034)%1)-.98);
    const u = lane*2.23 + t*(1.3+.72*sin(lane));
    const v = latitude + cos(latitude)*(.19*sin(2*u+latitude*5)+.055*sin(5*u-latitude*4)+.012*noise());
    const r = (lane%7===0 ? .74+.21*rand() : .988+.024*noise())+.014*sin(7*u+v*8);
    const spread = lane%6 ? .009 : .063;
    points.push(r*cos(v)*cos(u), r*sin(v), r*cos(v)*sin(u),
      target[0]+noise()*spread,target[1]+noise()*spread,target[2]+noise()*spread,
      group,rand(),power*strand*(.46+rand()**2),Number(primary));
  }

  // Compression: nested, tightly spaced parallels.
  for (let ring=0; ring<33; ring++) {
    const y = (ring-16)/16.5;
    const r = sqrt(1-y*y);
    for (let j=0; j<800*r; j++) {
      const u = tau*rand();
      emit(-1,[r*cos(u),y,r*sin(u)],ring%4===0 ? 1.55 : .81,ring%4===0);
    }
  }
  // Representation: intersecting orbital ribbons on differently inclined planes.
  for (let band=0; band<12; band++) {
    const angle = band*PI/12;
    for (let j=0; j<1700; j++) {
      const u = rand()*tau;
      const v = angle+.11*sin(3*u+angle)+.048*noise();
      const r = .92+.045*cos(4*u+angle)+.018*noise();
      const tilt = .86*sin(band*2.4);
      const x = r*cos(u)*cos(v), y = r*sin(u);
      emit(0,[x*cos(tilt)-y*sin(tilt),x*sin(tilt)+y*cos(tilt),r*cos(u)*sin(v)],1.05,band%3===0);
    }
  }
  // Construction: a radial tree, with new forks at each successive shell.
  function grow(start:Point, az:number, el:number, depth:number) {
    const length = [.32,.27,.21,.16,.12][depth];
    const end:Point = [start[0]+length*cos(az)*cos(el),start[1]+length*sin(el),start[2]+length*sin(az)*cos(el)];
    for (let j=0; j<32; j++) {
      const t = rand();
      const bend = .07*length*sin(t*PI);
      emit(1,[start[0]+(end[0]-start[0])*t+bend*sin(az),
        start[1]+(end[1]-start[1])*t+bend*cos(az),start[2]+(end[2]-start[2])*t],.65+depth*.23,depth<3);
    }
    if (depth===4) return;
    const axis = rand()*tau;
    for (const side of [-1,1]) grow(end,az+side*.58*cos(axis),el+side*.49*sin(axis),depth+1);
  }
  for (let i=0; i<21; i++) grow([0,0,0],i*2.4,Math.asin((i-10)/10.5),0);
  return new Float32Array(points);
}

let cloud: Float32Array | undefined;

export function ParticleField({ dark, scrollDriven = false }: { dark: boolean; scrollDriven?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: false });
    if (!canvas || !gl) return;
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    if (!program || !buffer) {
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      return;
    }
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
      gl.deleteBuffer(buffer);
      return;
    }
    const points = cloud ??= sampleShells();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    for (const [index, name] of ['origin', 'destination', 'particle'].entries()) {
      const location = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, index===2 ? 4 : 3, gl.FLOAT, false, 40, index * 12);
    }
    const viewport = gl.getUniformLocation(program, 'viewport');
    const diameter = gl.getUniformLocation(program, 'diameter');
    const dpr = gl.getUniformLocation(program, 'dpr');
    const eye = gl.getUniformLocation(program, 'eye');
    const stage = gl.getUniformLocation(program, 'stage');
    const time = gl.getUniformLocation(program, 'time');
    const textBand = gl.getUniformLocation(program, 'textBand');
    const journey = scrollDriven ? canvas.closest('.nx-journey') : null;
    const thesis = journey?.querySelector<HTMLElement>('#thesis');
    const slot = thesis?.querySelector<HTMLElement>('.nx-orbits');
    const controls = thesis?.querySelector<HTMLElement>('.nx-thesis__head');
    const controlY = gl.getUniformLocation(program,'controlY');
    const dock = gl.getUniformLocation(program,'dock');
    const emphasis = gl.getUniformLocation(program,'emphasis');
    const action = gl.getUniformLocation(program,'action');
    const response = [0,0,0,0,0,0];
    let level = 0;
    const statement = journey?.querySelector<HTMLElement>('.nx-purpose-statement');
    gl.uniform1i(gl.getUniformLocation(program, 'dark'), Number(dark));
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const paused = () => reduced.matches || document.documentElement.hasAttribute('data-paused');
    let cleared = false;
    let frame = 0, clock = 0, last = 0, visible = true;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    const ease = (value:number) => {
      const t = Math.min(1,Math.max(0,value));
      return t*t*(3-2*t);
    };
    function requestDraw() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function draw(now:number) {
      frame = 0;
      if (!gl || !canvas || !visible || document.hidden) return;
      const still = paused();
      const elapsed = now-last;
      if (!still && elapsed < 32 && Math.abs(targetX-x)+Math.abs(targetY-y)<.005) {
        requestDraw();
        return;
      }
      const height = canvas.clientHeight;
      const top = (thesis?.getBoundingClientRect().top ?? height*2)/height;
      const rect = slot?.getBoundingClientRect();
      const mid = rect ? rect.top + rect.height/2 : height*.5;
      const disperse = still ? Number(mid < -100) : ease((height*.18-mid)/(height*.18+110));
      if (disperse === 1) {
        if (!cleared) gl.clear(gl.COLOR_BUFFER_BIT);
        cleared = true;
        last = 0;
        return;
      }
      cleared = false;
      if (!still && last) clock += Math.min(elapsed,65)/1000;
      last = now;
      x += (targetX-x)*.16;
      y += (targetY-y)*.16;
      const split = still ? Number(top<.58) : ease((1.14-top)/.41);
      const settle = journey ? (still ? split : ease((.63-top)/.22)) : 0;
      const distance = rect ? Math.min(rect.width/3,rect.height*1.18) : 0;
      const claim = still ? null : thesis?.querySelector<HTMLElement>('.nx-line:focus-visible, .nx-line:hover');
      const selected = Number(claim?.dataset.claim ?? -1);
      response.forEach((value,i) => {
        response[i] = still ? 0 : value + (Number(i===selected)-value)*.17;
      });
      level += (Number(thesis?.dataset.level ?? 0)-level)*(still ? 1 : .18);
      const head = controls?.getBoundingClientRect();
      gl.uniform1f(controlY,head ? height*.5-head.top-head.height*.5 : height);
      gl.uniform3f(dock,distance,height*.5-mid,level*settle);
      gl.uniform3f(emphasis,response[1],response[2],response[3]);
      gl.uniform3f(action,response[0],response[4],response[5]);
      const text = statement?.getBoundingClientRect();
      gl.uniform2f(textBand, text ? height*.5-text.top-text.height*.5 : height, text ? text.height*.47 : height*.18);
      gl.uniform3f(stage,split,settle,disperse);
      gl.uniform1f(time,clock);
      gl.uniform2f(eye,x,y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS,0,points.length/10);
      if (!still) requestDraw();
    }
    function reset() {
      x = y = targetX = targetY = last = 0;
      requestDraw();
    }
    function resize() {
      if (!gl || !canvas?.parentElement) return;
      if (scrollDriven) canvas.style.setProperty('--journey-viewport-width', document.documentElement.clientWidth+'px');
      const ratio = Math.min(devicePixelRatio, 1.75);
      const w = Math.max(1,canvas.clientWidth), h = Math.max(1,canvas.clientHeight);
      if (canvas.width !== Math.round(w*ratio)) canvas.width = Math.round(w*ratio);
      if (canvas.height !== Math.round(h*ratio)) canvas.height = Math.round(h*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      const span = journey ? Math.min(w*.81,h*.57,550) : Math.min(w*.87,h*.86);
      gl.uniform2f(viewport,w,h);
      gl.uniform2f(diameter,span,Math.min(w*.26,h*.32,300));
      gl.uniform1f(dpr,ratio*Math.min(1,Math.max(.7,span/445)));
      requestDraw();
    }
    const visibility = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      last = 0;
      requestDraw();
    });
    visibility.observe(canvas);
    document.addEventListener('visibilitychange',reset);
    function point(event: PointerEvent) {
      if (cleared || (reduced.matches || document.documentElement.hasAttribute('data-paused')) || event.pointerType === 'touch') return;
      targetX = 2 * event.clientX / innerWidth - 1;
      targetY = 1 - 2 * event.clientY / innerHeight;
      requestDraw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if (slot) observer.observe(slot);
    const modes = new MutationObserver(requestDraw);
    if (thesis) modes.observe(thesis,{attributes:true,attributeFilter:['data-level']});
    window.addEventListener('resize', resize);
    if (journey) window.addEventListener('scroll', requestDraw, { passive: true });
    window.addEventListener('pointermove', point);
    document.documentElement.addEventListener('pointerleave', reset);
    reduced.addEventListener('change', reset);
    window.addEventListener('motionchange', reset);
    resize();
    return () => {
      observer.disconnect();
      modes.disconnect();
      visibility.disconnect();
      document.removeEventListener('visibilitychange',reset);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', requestDraw);
      window.removeEventListener('pointermove', point);
      document.documentElement.removeEventListener('pointerleave', reset);
      reduced.removeEventListener('change', reset);
      window.removeEventListener('motionchange', reset);
      cancelAnimationFrame(frame);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [dark, scrollDriven]);

  return <canvas ref={canvasRef} className="nx-particle-field" aria-hidden="true" />;
}

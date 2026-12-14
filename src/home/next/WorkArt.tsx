import { useEffect, useRef, useState } from 'react';
import { ParticleField } from './ParticleField';

const scenes = ['specter','authored','fiction','greenfield'];
const descriptions = [
  'A particle stream waits for a rotating gate to align.',
  'One illuminated route threads through a network of decisions.',
  'A lens separates one beam into two projections.',
  'A moving point changes the direction of a fan of trajectories.',
];

const vertex = `
attribute vec4 seed;
uniform float time, size;
uniform int scene;
uniform vec2 pointer;
varying vec2 light;
const float tau=6.2831853;
mat2 rotate(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
vec3 node(float col,float rank){
  float a=rank*tau/5.+col*.51;
  return vec3((col-2.)*.67,.82*cos(a),.83*sin(a));
}
void main(){
  float t=seed.x, a=seed.y*tau, r=sqrt(seed.z), phase=time*.48;
  float warmth=.1, power=.6;
  vec3 p;
  if(scene==0){
    float cycle=fract(phase*.32);
    float open=smoothstep(.19,.39,cycle)*(1.-smoothstep(.7,.95,cycle));
    if(seed.w<.37){
      float radius=.28+.74*r;
      p=vec3(.038*sin(a*6.+radius*14.-phase),radius*cos(a),radius*sin(a));
      p.xz=rotate(.21+.48*open)*p.xz;
      warmth=.96;
      power=seed.z>.94||seed.z<.04?1.45:.33;
    }else{
      float x=fract(t+phase*.32)*3.18-1.59;
      if(x>-.38 && x<.12)x=mix(-.28+.08*x,x,open);
      float spread=.075+.29*pow(abs(x)*.62,1.6);
      p=vec3(x,spread*r*cos(a)+.09*sin(5.*x-phase),spread*r*sin(a));
      warmth=smoothstep(-.2,.2,x);
      power=.48+.38*open;
    }
  }else if(scene==1){
    float col=floor(seed.y*4.);
    float rank=floor(seed.z*5.);
    float route=mod(col+1.,5.);
    float nextRank=mod(rank+step(.49,seed.w),5.);
    vec3 from=node(col,rank), to=node(col+1.,nextRank);
    bool chosen=rank==route && nextRank!=rank;
    p=mix(from,to,t);
    power=.13;
    if(chosen){
      warmth=1.;
      power=1.+1.7*exp(-30.*pow(abs(col+t-mod(phase,4.)),2.));
    }
    if(fract(seed.w*37.)<.24){
      p=t<.5?from:to;
      float u=seed.z*211.;
      p+=.067*vec3(cos(u),sin(u),sin(a*21.));
      power=chosen?1.6:.62;
    }
    p.yz=rotate(.22*sin(phase)+pointer.y*.29)*p.yz;
  }else if(scene==2){
    if(seed.w<.37){
      float radius=seed.z>.82?1.:r;
      p=vec3(.22*(1.-radius*radius)*sign(t-.5),radius*cos(a),radius*sin(a));
      p.xz=rotate(.49+.17*sin(phase))*p.xz;
      power=seed.z>.82?.84:.2;
      warmth=.54;
    }else{
      float x=t*3.1-1.55;
      float beam=seed.w<.69?1.:-1.;
      float rad=.035+max(0.,-x)*.23+max(0.,x)*.145;
      p=vec3(x,rad*r*cos(a)+beam*max(0.,x)*(.36+.13*sin(phase)),rad*r*sin(a));
      warmth=x<0.?.91:step(0.,beam);
      power=.36+.72*pow(.5+.5*cos(8.*x-4.*phase),7.);
    }
  }else{
    float pivot=.35*sin(phase)+pointer.x*.46;
    float x=3.1*t-1.55;
    float lane=floor(seed.y*19.)/9.-1.;
    float after=max(0.,x-pivot)/(1.55-pivot);
    float y=.19*sin(2.*x+phase);
    p=vec3(x,y+lane*pow(after,1.22)*.79,after*.44*sin(lane*6.));
    p.y+=.036*sin(6.*x+lane*4.)+.032*(r-.5);
    power=.29+.57*after;
    if(seed.w<.21){
      float radius=.19+.034*sin(phase*3.);
      p=vec3(pivot,.19*sin(2.*pivot+phase),0.)+radius*vec3(cos(a),sin(a),seed.z-.5);
      warmth=1.;
      power=.93;
    }else if(abs(lane)<.06){warmth=1.;power=1.2;}
  }
  p+=.026*vec3(sin(91.*a),sin(87.*a),cos(79.*a));
  p.xz=rotate(.13+pointer.x*.27+.08*sin(phase))*p.xz;
  p.yz=rotate(pointer.y*.26)*p.yz;
  p.xy=rotate(.12)*p.xy;
  float lens=5.8/(5.8-p.z);
  gl_Position=vec4(p.xy*vec2(.505,.7575)*lens,0.,1.);
  gl_PointSize=max(1.,size*lens*(1.1+1.1*r+2.3*step(.988,fract(seed.w*23.))));
  light=vec2(warmth,power*(.34+.67*fract(seed.z*77.))*lens);
}`;
const fragment = `
precision mediump float;
varying vec2 light;
void main(){
  vec2 d=2.*gl_PointCoord-1.;
  float alpha=light.y*(exp(-5.*dot(d,d))+.08*exp(-2.*dot(d,d)));
  gl_FragColor=vec4(mix(vec3(.36,.66,1.),vec3(1.,.57,.22),light.x)*alpha,alpha);
}`;

function Instrument({scene}:{scene:number}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const [failed,fail]=useState(false);
  useEffect(()=>{
    const canvas=ref.current;
    const gl=canvas?.getContext('webgl',{antialias:false});
    const program=gl?.createProgram();
    if(!canvas || !gl || !program){fail(true);return;}
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
      const shader=gl.createShader(kind);
      if(!shader) continue;
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
      gl.deleteProgram(program);
      fail(true);
      return;
    }
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    let seed=113;
    const points=Float32Array.from({length:27000*4},()=> (seed=seed*16807%2147483647)/2147483647);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'seed');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,4,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);
    gl.uniform1i(gl.getUniformLocation(program,'scene'),scene);
    const pointer=gl.getUniformLocation(program,'pointer');
    const size=gl.getUniformLocation(program,'size');
    const time=gl.getUniformLocation(program,'time');
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    let visible=false,frame=0,last=0,clock=3,x=0,y=0,tx=0,ty=0;
    const schedule=()=>{
      if(visible && !frame && !document.hidden) frame=requestAnimationFrame(draw);
    };
    const draw=(now:number)=>{
      frame=0;
      if(!visible || document.hidden)return;
      const still=media.matches || document.documentElement.hasAttribute('data-paused');
      if(!still && now-last<33){schedule();return;}
      if(!still) clock+=Math.min(60,now-last)*.001;
      last=now;
      x=still?0:x+.16*(tx-x);
      y=still?0:y+.16*(ty-y);
      gl.uniform2f(pointer,x,y);
      gl.uniform1f(time,clock);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS,0,points.length/4);
      if(!still)schedule();
    };
    const resize=new ResizeObserver(()=>{
      const ratio=Math.min(devicePixelRatio,2);
      canvas.width=Math.round(canvas.clientWidth*ratio);
      canvas.height=Math.round(canvas.clientHeight*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform1f(size,ratio*Math.max(.74,canvas.clientWidth/430));
      schedule();
    });
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});
    const move=(e:PointerEvent)=>{
      const b=canvas.getBoundingClientRect();
      tx=2*(e.clientX-b.left)/b.width-1;
      ty=1-2*(e.clientY-b.top)/b.height;
    };
    const rest=()=>{tx=ty=0;};
    resize.observe(canvas);
    view.observe(canvas);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerleave',rest);
    media.addEventListener('change',schedule);
    document.addEventListener('visibilitychange',schedule);
    window.addEventListener('motionchange',schedule);
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',rest);
      media.removeEventListener('change',schedule);
      document.removeEventListener('visibilitychange',schedule);
      window.removeEventListener('motionchange',schedule);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  },[scene]);
  return failed ? <small>{descriptions[scene]}</small> :
    <canvas className="studio-art" role="img" aria-label={descriptions[scene]} ref={ref}/>;
}

export function WorkArt({id,dark}:{id:string;dark:boolean}){
  if(id==='geometry')return <div className="studio-globe"><ParticleField dark={dark}/></div>;
  const scene=scenes.indexOf(id);
  return scene<0?null:<Instrument scene={scene}/>;
}

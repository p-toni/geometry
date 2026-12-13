precision highp float;
attribute vec4 samplePoint;
uniform vec4 camera;
uniform vec2 params;
uniform int mode;
uniform float rows;
uniform float shapeA[7],shapeB[7];
varying vec3 light;
const float tau=6.2831853;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 vec4 s=samplePoint;
 float u=s.x*tau,r=sqrt(s.y),row=s.w;
 vec3 p;
 float k=1.;
 float size=1.75+s.z;
 vec3 gold=vec3(1.,.51,.21),blue=vec3(.45,.73,1.);
 vec3 tint=gold;
 float pitch=.42;
 if(mode==6){
 // Use the same point positions as the numeric readout. Last sample band marks the cursor.
 bool marker=s.z>.982;
 float f=marker?params.x*.001:s.x*.5;
 float n=6.+mod(params.y,2.);
 vec2 field=vec2(0.);
 for(int i=0;i<7;i++){
   float x=row<.5?shapeA[i]:shapeB[i];
   float a=tau*f*x;
   if(float(i)<n)field+=vec2(cos(a),-sin(a))/n;
 }
 float split=step(4.,params.y);
 bool complexView=mod(params.y,4.)>=2.;
 vec2 trace=complexView?field*.64:vec2(dot(field,field)-.22,0.);
 float radius=marker?1.:min(1.,s.y*1.55);
 vec2 yz=trace*radius*(1.-split*.36);
 p=vec3((f-.25)*3.65,yz.x+(.5-row)*split*.80,yz.y);
 p.z+=.025*(s.z-.5);
 if(marker)p.yz+=.025*vec2(cos(u),sin(u));
 tint=row<.5?gold:blue;
 k=marker?.4:(radius==1.?.10:.036);
 pitch=complexView?.48:.05;
 }else if(mode==0||mode>=4){
 float t=rows>1.?row/(rows-1.):.5;
 float focus=exp(-4.*pow(abs(row-params.x),2.));
 float radius=(s.y>.82?1.:sqrt(fract(s.y/.82)))*(.70+.14*focus);
 float wave=sin(3.*u+row*.44+radius*4.);
 p=vec3(radius*cos(u),(.5-t)*1.35+.045*wave*radius,radius*sin(u));
 p.z+=focus*.24;
 p.x-=focus*.13;
 if(mode==4)p.xz=rot(row*.32)*vec2(p.x,p.z*.54);
 if(mode==5)p.xz*=.84+.15*sin(5.*u+row);
 pitch=.26;
 tint=mix(mix(blue,vec3(.74,.65,.55),t),gold,focus);
 k=(.26+.75*focus)*(.42+s.z)*(s.y>.82?.5:1.);
 }else if(mode==1){
 float focus=1.-smoothstep(0.,1.,abs(row-params.x));
 if(params.x>2.)focus=mix(focus,step(.1,abs(row-1.)),params.x-2.);
 float xx=1.02*r*cos(u),zz=r*sin(u);
 p=vec3(xx,(1.-row)*.61,zz);
 k=(s.y>.89?.43:.14)*(.85+focus);
 tint=mix(blue,gold,focus);
 if(row==1.){
 p.y+=.045*sin(6.*xx+zz)*cos(5.*zz)+.06*s.z;
 k*=1.14;
 }else if(s.z>.73){
 float count=row==0.?3.:2.;
 float n=floor(fract(s.z*71.)*(count+1.));
 float x=n==0.?0.:row==0.?.23*n:-.33*n;
 float radius=n==0.?.075:.021;
 p.xz=vec2(x,0.)+radius*vec2(cos(u),sin(u))*sqrt(1.-pow(abs(2.*s.y-1.),2.));
 p.y+=radius*(2.*s.y-1.);
 tint=mix(vec3(.25,.35,.55),gold,focus);
 k=(.22+focus*.54)*(n==0.?1.:.17);
 }
 pitch=.39;
 }else if(mode==2){
 float level=min(1.,s.z*params.x*.01);
 p=vec3(s.x*2.05,(level-.22)*.93,s.y*2.05);
 tint=mix(blue,gold,smoothstep(.08,.55,level));
 k=level*1.32;
 pitch=.72;
 }else{
 // Complex far-field amplitude of two equal point sources, normalised to unit peak.
 float f=(s.x-.5)*.25;
 float amplitude=cos(.5*tau*f*params.x);
 float phase=-tau*f*params.y;
 float radial=s.y>.5?1.:s.y*2.;
 p=vec3((s.x-.5)*1.94,.63*amplitude*radial*vec2(cos(phase),sin(phase)));
 p.z+=.012*(s.z-.5);
 tint=mix(blue,gold,.5+.5*amplitude);
 k=(s.y>.5?.085:.15)*(.45+s.z);
 pitch=.56;
 }
 p.xz=rot(camera.x*.61)*p.xz;
 p.yz=rot(pitch+camera.y*.42)*p.yz;
 p.xy=rot(-.16)*p.xy;
 float perspective=3.7/(3.7-p.z);
 float framing=mode==1?.82:mode==6?.86:1.;
 gl_Position=vec4(p.xy*vec2(camera.z,1.)*perspective*framing,0.,1.);
 gl_PointSize=max(1.,size*camera.w*perspective);
 light=tint*k*perspective;
}

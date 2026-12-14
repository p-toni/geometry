export const TSUBUYAKI_SOURCE =
  't=0;draw=_=>{t||createCanvas(w=400,w);background(8);stroke(255,34);' +
  'for(i=4e4;i--;)point(200+(q=34+sin((k=i%173/40-2.1)*3+(e=i/9515-2.1)*2-t)' +
  '*(d=mag(k,e))*19)*cos(c=d*d*2.1-t+i%2*3)+k*34,200+q*sin(c)*.8+e*34);' +
  't+=PI/240}//#つぶやきProcessing';

export const LANTERNS_SOURCE =
  't=0,draw=_=>{t||createCanvas(w=400,w);background(8);stroke(w,48);' +
  'for(t+=.017,i=3e4;i--;point(200+q*cos(c),200+q*sin(c/2)*.9+k*e*2*sin(d*2-t+m)))' +
  'm=i%5,k=(j=i/5)%96/7-7,e=j/864-5,d=mag(k,e),c=d/2-t+m*1.1+e/8,' +
  'q=62+m*12+d*5+k*sin(j/480-t/2+m)+12*sin(d*d*.07-t+m)}//#つぶやきProcessing';

export const FOLD_SOURCE =
  't=0,draw=_=>{t||createCanvas(w=400,w);background(9);stroke(w,64);' +
  'for(t+=PI/200,x=.2,y=.1,i=2e4;i--;point(246+q*x+10*sin(c),200+q*y*.82+7*cos(c/2)))' +
  'n=sin(1.73*y-t/7)-cos(1.21*x),y=sin(2.04*x)-cos(.88*y),x=n,' +
  'c=(d=mag(x,y))*d*.45-t/6,q=70+7/(d+.5)}//#つぶやきProcessing';

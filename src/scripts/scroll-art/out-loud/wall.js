import{score,STEP}from'./beat.js';
import{g,TAU,headPath,curls,HAIR,face,ROOM_PICS}from'./pics.js';
// Out Loud: the wall. Doors swing to a picture; shut doors rattle on the one (color 1) and on the bass (color 2).
const big=innerWidth>=900,C=big?208:144,I0=big?138:72,HALF=C/2,RAD=C/6.2831853,R=100,J0=50,N=C*R,$=q=>document.querySelector(q);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=$('#ol-wall'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)},hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const X=new Float32Array(N),Y=new Float32Array(N),H=new Float32Array(N);for(let j=0;j<R;j++)for(let i=0;i<C;i++){const n=j*C+i;X[n]=i-I0+.5;Y[n]=(j-J0)*2+1;H[n]=hash(n)}
const door=(x,y)=>(Math.round((y-1)/2)+J0)*C+Math.round(x-.5)+I0,ONE=door(.5,1),TWO=door(1.5,1),FAR=door(3.5,5);
const canyonZ=n=>-((n%C)%HALF+HALF*Math.floor(((n/C)|0)/50)),canyonY=n=>((((n/C)|0)%50)-25)*2+1;
// Pictures: drawn once on a small canvas, one sample per door. S is doors per picture unit: words use few, big doors.
const pc=document.createElement('canvas');pc.width=C*4;pc.height=R*8;const px=pc.getContext('2d',{willReadFrequently:true}),cache={};
function words(c,lines,w,h,gap=2){const tot=lines.length*h+(lines.length-1)*gap;lines.forEach((s,k)=>{c.save();c.font='900 20px Archivo,Arial,sans-serif';const m=c.measureText(s),a=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent;c.translate(0,-tot/2+k*(h+gap)+h/2);c.scale(w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),h/(a+d));c.fillText(s,(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,(a-d)/2);c.restore()})}
const P=ROOM_PICS({g,words,face,headPath,curls,HAIR});
Object.assign(P,{boy:c=>{c.translate(-17,-7);c.scale(40,40);face(c)},
 note:c=>{c.fillStyle=g(1);c.beginPath();c.moveTo(-20,-13);c.lineTo(20,-13);c.lineTo(20,13);c.lineTo(-20,13);c.fill();c.strokeStyle=g(.1);c.lineWidth=2;c.beginPath();c.moveTo(-20,-13);c.lineTo(0,4);c.lineTo(20,-13);c.stroke();c.fillStyle=g(.25);c.beginPath();c.moveTo(-17,13);c.lineTo(-4,2);c.lineTo(0,5);c.lineTo(4,2);c.lineTo(17,13);c.fill()},
 penny:c=>{c.fillStyle=g(1);c.beginPath();c.arc(0,0,20,0,TAU);c.fill();c.fillStyle=g(.12);c.beginPath();c.arc(0,0,16.4,0,TAU);c.fill();c.fillStyle=g(1);c.save();c.translate(-6.6,-1.5);c.scale(17,17);her(c);c.restore();function her(c){headPath(c);c.fill()}},
 half:c=>{c.fillStyle=g(1);c.beginPath();c.arc(0,0,21,0,TAU);c.fill()}});
const W=(k,...l)=>P[k]=c=>words(c,l,l[0].length<2?14:42,l.length>1?20:22,4);
W('OURS','OURS');W('BOTH','BOTH');W('STAY','STAY');W('NOT','NOT');W('YOUR','YOUR');W('JOB','JOB');W('HAHA','HA','HA');W('YES','YES');W('NICE','NICE');W('HOLD','HOLD');W('THISIS','THIS','IS IT');W('CALL','CALL');W('TELL','TELL','HER');W('SAYIT','SAY','IT');W('YOURS','YOURS');W('WHY','WHY','ME?');W('LOUD','OUT','LOUD');W('OUT','OUT');W('MAYBE','ME','?');
function I(name,S=1.42){const k=name+S;if(cache[k])return cache[k];px.setTransform(1,0,0,1,0,0);px.fillStyle='#000';px.fillRect(0,0,pc.width,pc.height);px.setTransform(4*S,0,0,4*S,I0*4,(R-J0)*8);px.fillStyle=px.strokeStyle='#fff';px.lineJoin=px.lineCap='round';px.textAlign='center';px.textBaseline='middle';px.save();P[name](px);px.restore();
 const d=px.getImageData(0,0,pc.width,pc.height).data,o=new Float32Array(N);for(let j=0;j<R;j++)for(let i=0;i<C;i++){let s=0;for(let b=0;b<8;b++)for(let a=0;a<4;a++)s+=d[(((R-1-j)*8+b)*pc.width+i*4+a)*4];o[j*C+i]=s/8160}return cache[k]=o}
const at=(name,x,y,S)=>{const i=Math.round(x*S-.5)+I0,j=Math.round((y*S-1)/2)+J0;return i<0||j<0||i>=C||j>=R?0:I(name,S)[j*C+i]};
const flame=(x,y,t,cx,by,w,h)=>{const H1=h*(.92+.08*Math.sin(t*6.3+cx)),q=(y-by)/H1;if(q<0||q>1)return 0;const sway=(Math.sin(y*.2-t*3.4+cx)*.6+Math.sin(y*.47-t*6.1)*.25)*q*q*w*.5,p=Math.pow(1-q,.85)*Math.min(1,.5+q*2.8),d=(x-cx-sway)/w,v=1-Math.abs(d)/(p+.01);return v<=0?0:cl(v*2.6)*(1-.6*Math.exp(-((d/.34)**2)-(((q-.13)/.17)**2)))};
const heart=(x,y)=>{const a=x/15.5,b=(y+1.5)/15,q=a*a+b*b-1;return q*q*q-a*a*b*b*b<0};

/* What the wall does on each slide. B: t clock, s seconds since it landed, bt beats since it landed, ch the phrase that is lit, k b h n hit envelopes. Set TT to color the light. */
let TT=0,ANSWERED=0;const BIG=.92,TWOL=[47,50],w1=n=>({S:BIG,fit:[47,34],...n}),pump=(v,B)=>v*(.86+.3*B.k);
const word=(name,from=0)=>w1({f:(n,x,y,B)=>B.ch<from?0:pump(I(name,BIG)[n],B)}),swap=(...l)=>w1({f:(n,x,y,B)=>{const k=l[Math.min(l.length-1,B.ch)];return k?pump(I(k,BIG)[n],B):0}});
const kit={hall:{L:1,at:[0,1,0],dist:13,lens:1.05,go:1},pic:(name,fit=[48,54],amt=.12)=>({S:1.1,fit,f:(n,x,y,B)=>{const v=I(name,1.1)[n];return v<.03?0:v*(1-amt+amt*2*B.k)}})};
const V={
title:{S:1,fit:[7,9],at:[1,1,0],yaw:-.16,f:()=>0,rate:2.2},
one:{S:1,fit:[4.6,5.8],at:[1,1,0],yaw:-.24,f:(n,x,y,B)=>n===ONE?1.2+.1*B.b:0,rate:2.6},
ours:word('OURS',1),
halves:{S:1,fit:[14,17],at:[0,1,0],f:(n,x,y,B)=>{if(x<0&&B.ch>=1){TT=1;return .1+(.55+.5*H[n])*B.o}if(x>0&&B.ch>=2){TT=2;return .1+(.55+.5*H[n])*B.b}return 0}},
both:{S:BIG,fit:[47,34],f:(n,x,y,B)=>{const v=I('BOTH',BIG)[n];if(B.ch<1||v<.04)return 0;TT=x<0?1:2;return v*(.6+.6*(x<0?B.o:B.b))}},
stay:word('STAY',2),
hall:{...kit.hall,f:(n,x,y,B)=>{const z=canyonZ(n),q=((-z-B.bt*7)%26+26)%26,k=Math.floor(-z/3)%3;TT=k;const on=q<5?1-q/7:0;return Math.max(on*(.7+.4*B.b),B.ch>=3&&H[n]<.4?.5+.3*B.o:0)}},
seq:{S:1,rate:0,fit:[34,34],f:(n,x,y,B)=>SEQ(n,x,y,B)},
notjob:swap(null,'NOT','YOUR','JOB'),
fire:{S:.9,fit:[46,52],f:(n,x,y,B)=>{const a=.8+.32*B.b;TT=H[n]<.3?2:0;return Math.max(flame(x,y,B.t,0,-23,15,40*a+6),flame(x,y,B.t+5,-10,-23,8,26*a),flame(x,y,B.t+2,11,-23,7.5,22*a)*.9)}},
options:{...kit.hall,f:(n,x,y,B)=>{const h=H[n];if(h>.26)return 0;TT=h<.09?1:h<.18?2:0;return ss(0,1,B.bt*.4-h*14)*(.62+.5*(h<.13?B.b:B.o))}},
close:{S:1,fit:[7,9],at:[1,1,0],yaw:-.12,rate:1.6,f:(n,x,y,B)=>{if(n===ONE)return 1.2+.1*B.b;TT=H[n]<.36?1:H[n]<.72?2:0;return B.ch<2||Math.hypot(x-.5,y-1)<9-B.cs*7+H[n]*1.5?.5+.35*(H[n]<.5?B.b:B.o)+.2*H[n]:0}},
pool:{S:1.1,fit:[50,54],f:(n,x,y,B)=>{if(y>=0)return at('boy',x*1.35,(y-15)*1.35,1.1);const d=-y;TT=0;return at('boy',(x+Math.sin(d*.8-B.t*3)*(.5+1.6*B.b)*cl(d/14))*1.35,(d-15)*1.35,1.1)*(.62+.3*B.b)}},
scope:{S:.8,fit:[50,40],f:(n,x,y,B)=>{const a=3+13*B.b,v=a*Math.sin(x*.24-B.t*7)*Math.exp(-((x/26)**2)),d=Math.abs(y-v);TT=d<2.4?0:2;return d<2.4?1.1:y<v?.12+.22*B.b*cl(1-d/16):0}},
nice:{...swap('HAHA','YES','NICE'),fit:TWOL},
echo:{S:.9,fit:[52,50],f:(n,x,y,B)=>{const r=Math.hypot(x,y),q=(B.t-B.ts)*26;const w=Math.exp(-(((r-q)/2.4)**2))*cl(1.3-q/40)+Math.exp(-(((r-q*.62)/2.2)**2))*.6*cl(1.2-q/40);TT=1;if(r<4.4){TT=0;return 1.1}return w}},
quiet:{S:1,fit:[4.6,5.8],at:[1,1,0],yaw:.16,rate:0,f:(n,x,y,B)=>n===TWO?(B.ch>=2?.5+.5*ss(0,2.5,B.cs):B.ch===1?.10:.05):0},
coin:{S:1,fit:[50,48],f:(n,x,y,B)=>{const z=[1,1.6,2.3][Math.min(2,B.ch)],c=Math.cos(B.t*3),w=Math.max(.4,Math.abs(c));return at('penny',x*z/w*(c<0?-1:1),y*z,1)}},
hold:word('HOLD',1),
thisis:{...word('THISIS',2),fit:TWOL},
heart:{S:1,fit:[46,50],f:(n,x,y,B)=>{const m=B.ch<1?0:cl(B.cs*.75-H[n]*.6-cl((18-y)/40)*.3);const h=heart(x,y)?.75+.3*B.k:0;if(m<=0)return h;const v=Math.abs(x)<15?Math.pow(.5+.5*Math.sin(y*.42-B.t*5+H[n]*30),7)*cl(1-(y+4)/34)*cl(1.6-m):0;return mix(h,v,cl(m*3))}},
note:{S:.9,fit:[50,46],f:(n,x,y,B)=>{const h=Math.min(1,B.cs*3),p=[-30,-12,0][Math.min(2,B.ch)],q=[-60,-30,-12][Math.min(2,B.ch)],X0=mix(q,p,1-(1-h)**3);return at('note',(x-X0)*1.6,(y+Math.sin(B.t*2)*1.2)*1.6,.9)}},
plead:{S:1,fit:[4.6,5.8],at:[1,1,0],yaw:-.12,rate:2,f:(n,x,y,B)=>{if(n===ONE||n===TWO){TT=2;return (.05+.42*B.b+.3*B.h)*(.35+.65*Math.abs(Math.sin(B.t*17+n)))}return 0}},
mend:{S:1,fit:[46,50],f:(n,x,y,B)=>{if(!heart(x,y))return 0;const q=cl(B.bt/13);TT=H[n]<.25?1:0;return H[n]<q*1.15?.72+.3*B.k*H[n]:0}},
call:w1({f:(n,x,y,B)=>{const v=I('CALL',BIG)[n],r=Math.sin(B.t*34)*.5*B.o;return pump(at('CALL',x+r*1.6,y,BIG),B)}}),
him:{S:1.1,fit:[48,58],f:(n,x,y,B)=>{const v=I('boy',1.1)[n];if(B.ch<1)return v;const m=cl(B.cc(1)*.5-H[n]*.9);if(B.ch>=3){TT=1;return v*Math.max(.0,cl(B.cs*1.1-H[n]))}return v*(1-m)}},
tell:{...word('TELL',2),fit:TWOL},
coat:{S:1.1,fit:[48,56],f:(n,x,y,B)=>B.ch<1?at('SAYIT',x*.95,y*.95,1.1):I('coat',1.1)[n]*(.85+.2*B.k)},
yours:word('YOURS',1),
stand:{S:1.1,fit:[48,60],f:(n,x,y,B)=>{const a=I('seat',1.1)[n],b=I('queen',1.1)[n];return B.ch<2?a:mix(a,b*(.85+.25*B.k),cl(B.cs*3.2-(y+26)/52*1.4))}},
two:{S:1,fit:[4.6,5.8],at:[1,1,0],yaw:.12,f:(n,x,y,B)=>n===ONE?(TT=1,B.ch>=1?1.15:.1):n===TWO?(TT=2,B.ch>=2?.12+.55*B.b:.05):0},
whyme:{...swap(null,'WHY'),fit:TWOL},
kneel:kit.pic('kneel',[53,54]),
one2:{S:1,fit:[4.6,5.8],at:[1,1,0],yaw:-.18,f:(n,x,y,B)=>n===ONE||(n===TWO&&B.ch>=2)?1.2+.1*B.b:0},
outloud:w1({fit:TWOL,one:1,rate:.35,f:(n,x,y,B)=>{if(B.ch<2){TT=H[n]<.5?1:2;return B.ch<1?0:Math.pow(.5+.5*Math.sin(y*.5-B.bt*3+x*.2),6)*.7*B.b}const v=I('LOUD',BIG)[n];if(v>.05)return v*(.95+.25*B.b);TT=H[n]<.5?1:2;return Math.abs(y)>19&&H[n]>.6?.8*(H[n]<.8?B.b:B.o):0}}),
purpose:{...kit.hall,go:1.4,f:(n,x,y,B)=>{if(n===PICKED)return 1.3;TT=H[n]<.5?1:2;return B.ch>=2?0:(H[n]>.55?.7*(H[n]<.8?B.b:B.o):0)}},
house:{S:1.1,fit:[52,58],f:(n,x,y,B)=>{const f=flame(x,y,B.t,0,-24,5,13+6*B.b);if(f>.1)TT=2;return Math.max(I('two',1.1)[n]*(.88+.16*B.k),f)}},
knock:{S:1,fit:[8,10],at:[1.5,2,0],yaw:-.1,rate:0,f:(n,x,y,B)=>n===FAR&&ANSWERED?(TT=1,1.15):0}};
const PICKED=(25*C)+HALF+Math.min(HALF-1,64);
// The wall as the drum machine: two bars across, low notes at the bottom, melody on top. Each note is a door that opens when it sounds.
let cells={},cellKey='';
function SEQ(n,x,y,B){const c=Math.floor(x)+16,r=Math.floor(y/2)+8;if(c<0||c>31||r<0||r>15)return 0;const e=cells[c*16+r];const d=B.step-c;if(!e){TT=0;return d>=0&&d<1?.10:0}TT=e[1];return d>=0&&d<9?.2+(1-Math.min(1,d/7))*.95*e[0]+.0:.2}
function fillSeq(sec,bar,m){const key=sec+(bar-bar%2);if(key===cellKey)return;cellKey=key;cells={};for(let q=0;q<2;q++)for(const e of score(sec,bar-bar%2+q,m)){const c=q*16+Math.floor(e.s+.01);let r=-1,t=0;if(e.i==='b'){r=e.p<33?0:e.p<36?1:e.p<39?2:3;t=2;for(let k=1;k<Math.min(3,e.l);k++)cells[(c+k)*16+r]=[.55,2]}else if(e.i==='k'){r=4;t=2}else if(e.i==='s')r=6;else if(e.i==='n'||e.i==='l'){r=7;t=1}else if(e.i==='h'){r=9;t=1}else if(e.i==='o'){r=10;t=1}else if(e.i==='e'||e.i==='y')r=e.p<76?12:e.p<80?13:e.p<83?14:15;if(r>=0)cells[c*16+r]=[Math.max(.5,e.v),t]}}

/* Pigments: wall, door, door's other face, light, light on the one, light on the bass */
const PAL={A:['#0a2457','#174a9e','#ff8a2b','#ffd9a0','#ffd400','#ff3b1f'],B:['#7a0f3a','#c42560','#ffe95c','#fff6a8','#37f0d2','#ffd21f'],C:['#0d0c14','#262238','#8f7bff','#f2eeff','#8f7bff','#ff4632'],D:['#1c1338','#174a9e','#ffd400','#fff4c8','#ffd400','#37f0d2']};
const DOOR2=[196,37,96];const lin=v=>Math.pow(v/255,2.2),hex=h=>[1,3,5].map(k=>lin(parseInt(h.slice(k,k+2),16)));for(const k in PAL)PAL[k]=PAL[k].map(hex);
export const WALL={};
if(gl){
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 nrm; layout(location=2) in vec3 uvk; layout(location=3) in float ang; layout(location=4) in float rnd; layout(location=5) in float tn;
uniform mat4 VP; uniform vec2 shift; uniform float fold,mx; uniform int LA,LB;
out vec3 vP,vN,vK; out float vA,vR; out vec2 vC; flat out float vT;
void place(int L,float i,float j,out vec3 o,out mat3 B){
 if(L==0){float x=i-${I0}.;float y=(j-50.)*2.; if(j<50.){float d=-y;float c=cos(fold),s=sin(fold);o=vec3(x,-d*c,d*s);B=mat3(vec3(1,0,0),vec3(0,c,-s),vec3(0,s,c));}else{o=vec3(x,y,0);B=mat3(1.);}}
 else if(L==1){float sd=i<${HALF}.?-1.:1.;float k=mod(i,${HALF}.);float z=-(k+${HALF}.*floor(j/50.));float y=(mod(j,50.)-25.)*2.;
  o=vec3(7.*sd,y,z-1.);B=mat3(vec3(0,0,1),vec3(0,1,0),vec3(-sd,0,0));}
 else{float a=i/${C}.*6.2831853;vec3 n=-vec3(cos(a),sin(a),0.);o=vec3(-n.xy*${RAD.toFixed(3)},-j*2.);B=mat3(vec3(-sin(a),cos(a),0.),vec3(0,0,-1),n);}}
void main(){float id=float(gl_InstanceID);float i=mod(id,${C}.),j=floor(id/${C}.);
 vec3 q=p,n=nrm; if(uvk.z>.5){float c=cos(abs(ang)),s=sin(abs(ang));vec3 h=vec3(.1,0,.02);q-=h;q=vec3(c*q.x-s*q.z*-1.*-1.,q.y,s*q.x+c*q.z)+h;n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);}
 if(uvk.z>.5&&ang<0.){q.x=1.-q.x;n.x=-n.x;} // the right half hinges on the right, so its gaps face the reader
 vec3 oa,ob;mat3 Ba,Bb;place(LA,i,j,oa,Ba);place(LB,i,j,ob,Bb);
 float m=smoothstep(0.,1.,clamp(mx*1.6-rnd*.6,0.,1.));
 vec3 w=mix(oa+Ba*q,ob+Bb*q,m);vN=normalize(mix(Ba*n,Bb*n,m)+1e-4);vP=w;vK=uvk;vA=abs(ang);vR=rnd;vC=vec2(q.x,q.z);vT=tn;
 gl_Position=VP*vec4(w,1.);gl_Position.xy+=shift*gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;
in vec3 vP,vN,vK; in float vA,vR; in vec2 vC; flat in float vT; out vec4 o;
uniform vec3 uC1,uC2,uP;uniform float two;
uniform vec3 uW,uO,uI,uG,eye; uniform float time,far; uniform vec3 fogc;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return max(d.x,d.y);}
void main(){float alt=step(.5,fract(vR*7.31))*two;vec3 cW=uW,cO=mix(uO,uP,alt),cI=uI,cG=vT<.5?uG:vT<1.5?uC1:uC2;vec2 u=vK.xy;vec3 V=normalize(eye-vP);vec3 N=normalize(vN);float px=max(fwidth(u.x),1e-4);float det=1.-smoothstep(.03,.10,px);
 vec3 L=normalize(vec3(-.45,.75,.7));float open=clamp(1.-cos(min(vA,1.57)),0.,1.);vec3 c;
 float wear=mix(1.,.80+.34*ns(u*vec2(9.,5.)+vR*40.)+.12*ns(u*60.+vR*9.),det)*(.92+.16*vR);
 if(vK.z<.5){ // wall cell with its doorway
  float d=box(u,vec2(.5,.93),vec2(.40,.86));
  if(d<0.){ // the light inside
   float side=smoothstep(0.,.10,u.x-.1)*smoothstep(0.,.07,.9-u.x)*smoothstep(0.,.10,1.79-u.y);
   float fl=.94+.06*sin(time*7.+vR*50.)*sin(time*3.1+vR*20.);
   vec3 inn=cG*(1.25-.35*u.y)*fl;c=mix(cW*.25,inn,mix(1.,.35+.65*side,det));c=mix(cW*.12,c,smoothstep(.0,.10,open));
  }else{float fr=1.-smoothstep(.0,.055,d);c=cW*wear*(.86+.14*N.y);c*=mix(1.,1.35,fr*det*step(u.x+u.y*.2,.8))*mix(1.,.72,fr*det*step(.8,u.x+u.y*.2));
   float sh=smoothstep(.0,.5,open)*smoothstep(.0,.10,.1-u.x+.02);c*=1.-.45*sh*det; c+=cG*(vT>.5?.9:.10)*sqrt(open)*exp(-max(d,0.)*(vT>.5?14.:9.))*step(.02,dot(cG,vec3(1.)));
   c*=mix(1.,.55+.45*smoothstep(.0,.06,u.y),det);}
 }else{ // the leaf
  float face=vK.z;vec3 base=face<1.5?cO:face<2.5?cI:mix(cO,cI,.35)*.7;vec2 q=vec2((u.x-.1)/.8,(u.y-.08)/1.72);
  float pan=1e3;for(int k=0;k<3;k++){float y0=k==0?.17:k==1?.50:.83;pan=min(pan,abs(box(q,vec2(.5,y0),vec2(.33,k==1?.13:.125))));}
  float inside=1.;float lit=.62+.55*max(dot(N,L),0.);
  float groove=(1.-smoothstep(.0,.030,pan))*det*step(face,2.5);c=base*wear*lit;c*=1.-.42*groove;
  float dd=min(min(box(q,vec2(.5,.17),vec2(.33,.125)),box(q,vec2(.5,.50),vec2(.33,.13))),box(q,vec2(.5,.83),vec2(.33,.125)));c*=mix(1.,dd<0.?1.13:1.,det*step(face,2.5));
  vec2 b=vec2(abs(q.x-.5)-.44,mod(q.y+.055,.11)-.055);float bo=length(b*vec2(.8,1.72));vec3 br=mix(cO,vec3(.95,.62,.22),.75);c=mix(c,br*(.6+.8*smoothstep(.02,.0,length(b*vec2(.8,1.72)+vec2(.006,-.006)))),(1.-smoothstep(.012,.017,bo))*det*step(face,1.5));
  float rg=abs(length((q-vec2(.86,.47))*vec2(.8,1.72))-.055);c=mix(c,br*1.25,(1.-smoothstep(.010,.016,rg))*det*step(face,1.5));
  if(face>1.5&&face<2.5)c+=cG*cI*.55*(1.-.5*q.x)*step(.03,dot(cG,vec3(1.)));
  if(face>2.5)c*=1.1;
 }
 float f=1.-exp(-pow(length(eye-vP)/far,2.));c=mix(c,fogc,f);
 c=pow(clamp(c,0.,1.),vec3(1./2.2));o=vec4(c+(h2(gl_FragCoord.xy)-.5)/255.,1.);}`;
const v=[];const quad=(a,b,c,d,n,k)=>{for(const q of[a,b,c,a,c,d])v.push(...q,...n,q[0],q[1],k)};
quad([0,0,0],[1,0,0],[1,2,0],[0,2,0],[0,0,1],0);
{const a=.1,b=.9,l=.07,h=1.79,z=.02,e=.075;quad([a,l,e],[b,l,e],[b,h,e],[a,h,e],[0,0,1],1);quad([b,l,z],[a,l,z],[a,h,z],[b,h,z],[0,0,-1],2);quad([b,l,e],[b,l,z],[b,h,z],[b,h,e],[1,0,0],3);quad([a,h,e],[b,h,e],[b,h,z],[a,h,z],[0,1,0],3);quad([a,l,z],[b,l,z],[b,l,e],[a,l,e],[0,-1,0],3)}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
function view(q,t){const d=Math.exp(q.ld),ya=q.yaw+q.back*Math.PI+(calm?0:.03*Math.sin(t*.4)),pi=q.pitch+(calm?0:.015*Math.sin(t*.31));const cp=Math.cos(pi),sp=Math.sin(pi),cy=Math.cos(ya),sy=Math.sin(ya);
 const F=[-sy*cp,-sp,-cy*cp],eye=[q.x-F[0]*d,q.y-F[1]*d,q.z-F[2]*d];let r=[cy,0,-sy],u=[r[1]*F[2]-r[2]*F[1],r[2]*F[0]-r[0]*F[2],r[0]*F[1]-r[1]*F[0]];
 const cr=Math.cos(q.roll),sr=Math.sin(q.roll),r2=r.map((v,k)=>v*cr+u[k]*sr),u2=u.map((v,k)=>u[k]*cr-r[k]*sr);r=r2;u=u2;
 const dt=a=>-(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2]),V=[r[0],u[0],-F[0],0,r[1],u[1],-F[1],0,r[2],u[2],-F[2],0,dt(r),dt(u),-dt(F),1];
 const n=Math.max(.05,Math.min(d*.04,1)),f=d+260,a=vw/vh;return{VP:mul([1/(q.tf*a),0,0,0,0,1/q.tf,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],V),eye,d}}
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const n of['VP','shift','fold','mx','LA','LB','uW','uO','uI','uG','uC1','uC2','uP','two','eye','time','far','fogc'])U[n]=gl.getUniformLocation(pr,n);
const buf=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);return b},inst=k=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,1,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(k,1)};
buf(new Float32Array(v),gl.STATIC_DRAW);for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,36,k*12)}
const A=new Float32Array(N),VV=new Float32Array(N),OUT=new Float32Array(N),TN=new Float32Array(N),kind=new Uint8Array(N),kt=new Float32Array(N),ka=new Float32Array(N);
const ab=buf(OUT,gl.DYNAMIC_DRAW);inst(3);buf(H,gl.STATIC_DRAW);inst(4);const tb=buf(TN,gl.DYNAMIC_DRAW);inst(5);gl.enable(gl.DEPTH_TEST);
const TF=Math.tan(.31);let vw=1,vh=1,wide=false,cap=2,slow=0,seen=0,vis=[],now=null,old=null,since=0,cam=null,cv0={},la=0,lb=0,mx=1,col=PAL.A.map(c=>c.slice()),two=0,ch=-1,chT=[],T=0;
const env={k:0,b:0,s:0,h:0,o:0,n:0};let ts=-9;
function size(){vw=innerWidth;vh=innerHeight;wide=vw>=900;const d=Math.min(devicePixelRatio||1,cap);cv.width=vw*d;cv.height=vh*d;gl.viewport(0,0,cv.width,cv.height);if(now)see()}
function camOf(s,h){const reg=WALL.center?[20,20,vw-20,vh-20]:wide?[Math.max(480,vw*.06+430),30,vw-24,vh-90]:[6,56,vw-6,Math.max(vh*.36,vh-h-96)],rw=reg[2]-reg[0],rh=reg[3]-reg[1],q=(s.fit||[4,4]).map(v=>s.fit&&s.fit[0]>12?v*s.S:v),dist=s.dist||vh/(2*TF*Math.min(rw/q[0],rh/q[1])),a=s.at||[0,0,0],free=s.L?.6:1;
 return{ld:Math.log(dist),x:a[0],y:a[1],z:a[2],yaw:s.yaw||0,pitch:s.pitch||0,roll:0,back:0,tf:s.dist?(s.lens||1):TF,sx:((reg[0]+reg[2])/vw-1)*free,sy:(1-(reg[1]+reg[3])/vh)*free}}
function see(){const s=now.v,q=now.cam=camOf(s,now.h);vis=[];if(s.L){for(let n=0;n<N;n++)if(canyonZ(n)>-60&&Math.abs(canyonY(n))<16)vis.push(n);return}const d=Math.exp(q.ld)*TF,ax=d*vw/vh;for(let n=0;n<N;n++)if(Math.abs(X[n]-q.x+q.sx*ax)<ax+1&&Math.abs(Y[n]-q.y+q.sy*d)<d+2)vis.push(n)}
Object.assign(WALL,{V,env,size,
 land(id,sec,h,snap){old=now;now={v:V[id],id,sec,h};since=0;ch=-1;chT=[];see();if(!cam||snap||calm)cam={...now.cam};const L=now.v.L||0;if(L!==lb){la=lb;lb=L;mx=calm?1:0}ANSWERED=0},
 chunk(i){ch=i;chT[i]=T},
 // A hit: shake some of the shut doors. k=1 the opening count, k=2 the bass, k=0 a hat's glint.
 hit(i,v=1,step=0){if(i==='one'){env.o=1;shake(1,.15,1.0,v)}else if(i==='b'){env.b=Math.max(env.b,v);shake(2,.12,1.12,v)}else if(i==='k'){env.k=Math.max(env.k,v);shake(2,.04,.8,v)}else if(i==='s'){env.s=v;if(v>.5)ts=T}else if(i==='h'){env.h=v;shake(3,.006,.4,v)}else if(i==='n'){env.n=v;env.h=1;shake(1,.03,.5,v)}else if(i==='w')shake(2,.6,.8,1)},
 tap(x,y){const d=Math.exp(cam.ld)*cam.tf,ax=d*vw/vh,wx=((x/vw*2-1)-cam.sx)*ax+cam.x,wy=((1-y/vh*2)-cam.sy)*d+cam.y;for(const n of vis)if(Math.hypot(X[n]-wx,(Y[n]-wy)*.7)<Math.max(.9,d*.16)){kind[n]=1;kt[n]=T;ka[n]=.7}},
 knock(n,a=.6){for(const q of[n,n-1,n+1]){kind[q]=n===FAR?1:2;kt[q]=T;ka[q]=q===n?a:a*.4}},
 answer(){ANSWERED=1},
 shut(){ANSWERED=0},
 frame});
function shake(k,p,amp,v){if(calm||!now)return;const r=now.v.rate??1;if(!r)return;let c=vis.length*p*r;c=c<3?3:c|0;if(k===3&&vis.length<400)return;for(let i=0;i<c;i++){const n=vis[Math.random()*vis.length|0];if(A[n]>.12)continue;kind[n]=k;kt[n]=T+Math.random()*.03;ka[n]=amp*(.6+.4*v)*(.7+.5*Math.random())}}
function frame(dt,step=0){T+=dt;since+=dt;for(const k in env)env[k]*=Math.exp(-dt*({k:9,b:3.6,s:7,h:14,o:3.2,n:7})[k]);if(!now)return;
 const s=now.v,B={t:T,s:since,bt:since/(STEP*4),ch,cs:T-(chT[ch]??T),cc:i=>T-(chT[i]??T),ts,k:env.k,b:env.b,o:env.o,h:Math.max(env.h*.4,env.n),step,bar:0},S=s.S||1,pv=old&&since<.2?old:null;
 mx=Math.min(1,mx+dt*2.2);const L=mx>.5?lb:la,near=!s.L&&s.fit[0]<18;
 for(let n=0;n<N;n++){TT=0;let w;if(pv&&since<H[n]*.17)w=-1;else w=s.f(n,L?X[n]:X[n]/S,L?Y[n]:Y[n]/S,B);
  if(w>=0){const tg=w<=0?0:w<1?Math.acos(1-w)*1.1:1.728+(w-1)*1.5;if(calm)A[n]=tg;else{const st=150*(.75+.5*H[n]);let ve=VV[n]+(st*(tg-A[n])-14.5*VV[n])*dt,an=A[n]+ve*dt;if(an<0){an=0;ve*=-.25}if(an>2.7){an=2.7;ve=0}A[n]=an;VV[n]=ve}if(w>.03)TN[n]=TT}
  let o=A[n];const k=kind[n];if(k){const q=T-kt[n];if(q>1.5)kind[n]=0;else if(q>=0){const r=ka[n]*(.35+.65*Math.abs(Math.sin(q*(k===2?15:19)+.5)))*Math.exp(-q*(k===2?2.9:3.5));if(o<.2){o=Math.max(o,r);TN[n]=k===3?0:k}else o+=r*.18}}OUT[n]=X[n]>1&&!L&&(near||k&&k<3)?-o-1e-4:o}
 const tc=now.cam,go=s.go?-6-34*(1-Math.cos(since*.42*s.go))*.5*1.6:0;if(calm)cam={...tc};else for(const k in tc){let v0=cv0[k]||0;const t=tc[k]+(k==='z'?go:0),a=100*(t-cam[k])-20*v0;v0+=a*dt;cam[k]+=v0*dt;cv0[k]=v0}
 const q={...cam};if(!calm){q.ld-=.035*env.k+.02*env.b;q.roll=.006*Math.sin(T*1.3)+.012*env.k*(now.sec==='B'?-1:1)}
 const pal=PAL[now.sec],e=calm?1:1-Math.exp(-dt*9);col=col.map((c,i)=>c.map((v,k)=>v+(pal[i][k]-v)*e));two+=((now.sec==='D'&&!(s.one&&ch>1)?1:0)-two)*e;
 const vv=view(q,T);gl.bindBuffer(gl.ARRAY_BUFFER,ab);gl.bufferSubData(gl.ARRAY_BUFFER,0,OUT);gl.bindBuffer(gl.ARRAY_BUFFER,tb);gl.bufferSubData(gl.ARRAY_BUFFER,0,TN);
 const fg=col[0].map(x=>x*.55);gl.clearColor(...fg.map(x=>Math.pow(x,1/2.2)),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(U.VP,false,vv.VP);gl.uniform2f(U.shift,q.sx,q.sy);gl.uniform1f(U.fold,0);gl.uniform1f(U.mx,la===lb?0:mx);gl.uniform1i(U.LA,la);gl.uniform1i(U.LB,lb);
 ['uW','uO','uI','uG','uC1','uC2'].forEach((k,i)=>gl.uniform3fv(U[k],col[i]));gl.uniform3fv(U.uP,DOOR2.map(lin));gl.uniform1f(U.two,two);gl.uniform3fv(U.eye,vv.eye);gl.uniform1f(U.time,calm?0:T);gl.uniform3fv(U.fogc,fg);gl.uniform1f(U.far,L?95:vv.d*2.8);
 gl.drawArraysInstanced(gl.TRIANGLES,0,v.length/9,N)}
size();addEventListener('resize',size)}
export{$,gl,calm,cl,ss,I,BIG,ONE,FAR,cache,fillSeq};

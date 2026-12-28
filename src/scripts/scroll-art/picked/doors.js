/* Picked: a wall of hinged doors, drawn in raw WebGL2. Every picture is a
   brightness field I(x,y); door n swings to acos(1 - I) on its own spring, so
   light through the opening is the drawing. The reader's scroll picks the
   card, `K` holds what the wall does at each one, and rooms.js holds the
   later rooms. The words are in cards.json and are set by the page itself. */
import { ROOM_PICS, ROOM_PAL, ROOM_K } from './rooms.js';

export function mount(){
// A wall of doors: 144 x 100 on a phone, 208 x 100 on a wide screen. Every picture is a brightness field I(x,y); each door swings to acos(1 - I).
const big=innerWidth>=900,C=big?208:144,I0=big?(window.__pickedMid?104:138):72,HALF=C/2,RAD=C/6.2831853,R=100,S=1.42,J0=60,N=C*R,TAU=Math.PI*2,$=q=>document.querySelector(q);
const cv=$('#pk-wall'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
if(!gl)return; // no WebGL2: the cards read on a plain wall
const dev={hold:false,center:null};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
const hash=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s)};
const X=new Float32Array(N),Y=new Float32Array(N),H=new Float32Array(N);
for(let j=0;j<R;j++)for(let i=0;i<C;i++){const n=j*C+i;X[n]=i-I0+.5;Y[n]=(j-J0)*2+1;H[n]=hash(n)}

/* ---------- pictures: drawn once on a small canvas, one sample per door ---------- */
const pc=document.createElement('canvas');pc.width=C*4;pc.height=R*8;const px=pc.getContext('2d',{willReadFrequently:true}),cache={};
function pic(name,draw){if(cache[name])return cache[name];px.setTransform(1,0,0,1,0,0);px.globalAlpha=1;px.filter='none';px.fillStyle='#000';px.fillRect(0,0,pc.width,pc.height);
 px.setTransform(4*S,0,0,4*S,I0*4,(R-J0)*8);px.fillStyle=px.strokeStyle='#fff';px.lineJoin=px.lineCap='round';px.textAlign='center';px.textBaseline='middle';draw(px);
 const d=px.getImageData(0,0,pc.width,pc.height).data,o=new Float32Array(N);
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){let s=0;for(let b=0;b<8;b++)for(let a=0;a<4;a++)s+=d[(((R-1-j)*8+b)*pc.width+i*4+a)*4];o[j*C+i]=s/8160}
 return cache[name]=o}
const g=v=>`rgb(${v*255|0},${v*255|0},${v*255|0})`;
function words(c,lines,w,h,gap=2){c.save();const tot=lines.length*h+(lines.length-1)*gap;lines.forEach((s,k)=>{c.save();c.font='900 20px Literata,Georgia,serif';const m=c.measureText(s),mh=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
  c.translate(0,-tot/2+k*(h+gap)+h/2);c.scale(w/m.width,h/mh);c.fillText(s,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);c.lineWidth=.35;c.stroke;c.restore()});c.restore()}
// A head in profile, facing +x, in a unit box about 1 tall.
function headPath(c){c.beginPath();c.moveTo(.10,.62);c.bezierCurveTo(.14,.48,-.03,.40,-.02,.16);c.bezierCurveTo(-.01,-.10,.18,-.27,.42,-.27);c.bezierCurveTo(.60,-.27,.70,-.18,.725,-.04);
 c.bezierCurveTo(.735,.02,.74,.05,.755,.09);c.lineTo(.845,.235);c.bezierCurveTo(.855,.262,.83,.275,.785,.278);c.bezierCurveTo(.782,.30,.80,.31,.808,.33);c.bezierCurveTo(.812,.35,.79,.355,.778,.362);c.bezierCurveTo(.80,.372,.805,.39,.793,.408);
 c.bezierCurveTo(.77,.425,.765,.44,.782,.465);c.bezierCurveTo(.795,.52,.755,.56,.69,.56);c.bezierCurveTo(.60,.555,.52,.52,.475,.55);c.bezierCurveTo(.45,.60,.47,.68,.54,.80);c.lineTo(.02,.80);c.closePath()}
function curls(c,v,list){for(const[x,y,r]of list){c.fillStyle=g(v);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle=g(v*.35);c.lineWidth=.022;c.beginPath();c.arc(x,y,r*.55,.6,5.2);c.stroke()}}
const HAIR=[[.62,-.17,.10],[.48,-.25,.11],[.32,-.25,.12],[.17,-.18,.12],[.06,-.05,.12],[.02,.10,.12],[.04,.25,.11],[.09,.39,.10],[.13,.51,.08],[.24,-.05,.13],[.42,-.10,.12],[.20,.13,.12],[.24,.30,.09],[.56,-.06,.075]];
function face(c,beard){headPath(c);const l=c.createLinearGradient(.1,0,.85,.1);l.addColorStop(0,g(.5));l.addColorStop(.6,g(.86));l.addColorStop(1,g(1));c.fillStyle=l;c.fill();
 c.fillStyle=g(.5);c.beginPath();c.moveTo(.475,.55);c.quadraticCurveTo(.62,.60,.70,.555);c.lineTo(.56,.80);c.lineTo(.46,.80);c.fill();
 c.fillStyle=g(.12);c.beginPath();c.ellipse(.65,.108,.066,.036,.1,0,TAU);c.fill();c.strokeStyle=g(.2);c.lineWidth=.04;c.beginPath();c.moveTo(.565,.03);c.quadraticCurveTo(.65,-.005,.73,.04);c.stroke();
 c.lineWidth=.032;c.beginPath();c.moveTo(.69,.362);c.lineTo(.785,.362);c.stroke();c.beginPath();c.arc(.75,.25,.04,.6,2.2);c.stroke();
 if(beard){c.fillStyle=g(.16);c.fillRect(-.05,.44,.62,.5)}
 if(beard)curls(c,.30,[[.70,.52,.085],[.60,.50,.09],[.50,.45,.09],[.42,.36,.085],[.72,.64,.09],[.60,.63,.10],[.48,.58,.10],[.66,.76,.09],[.54,.74,.10],[.62,.86,.075]]);
 curls(c,beard?.24:.28,HAIR)}
const P={
 one:c=>{},all:c=>{c.fillRect(-60,-70,120,140)},
 picked:c=>words(c,['PIC','KED'],41,23,3),copia:c=>words(c,['CO','PIA'],40,23,3),ianus:c=>words(c,['IAN','VS'],40,23,3),echo:c=>words(c,['EC','HO'],40,23,3),
 phone:c=>{c.fillStyle=g(.95);c.beginPath();c.roundRect(-15,-27,30,54,4);c.fill();c.fillStyle=g(.16);c.beginPath();c.roundRect(-13,-24,26,48,2);c.fill();
  c.fillStyle=g(.8);c.beginPath();c.ellipse(0,-6,5.4,7.6,0,0,TAU);c.fill();c.beginPath();c.moveTo(-12,24);c.quadraticCurveTo(-11,7,-3,5);c.lineTo(3,5);c.quadraticCurveTo(11,7,12,24);c.fill();
  c.fillStyle=g(.42);c.beginPath();c.moveTo(-6,-6);c.quadraticCurveTo(-7,-16,0,-16);c.quadraticCurveTo(7,-16,6,-6);c.quadraticCurveTo(8,4,7,8);c.lineTo(4.6,6);c.quadraticCurveTo(6,-8,0,-10);c.quadraticCurveTo(-6,-8,-4.6,6);c.lineTo(-7,8);c.quadraticCurveTo(-8,4,-6,-6);c.fill()},
 partners:c=>{[[-16.5,0,.34],[-5.5,1,.75],[5.5,2,1],[16.5,5,.3]].forEach(([x,n,v])=>{c.fillStyle=g(v);c.beginPath();c.arc(x,-5,3.2,0,TAU);c.fill();c.beginPath();c.moveTo(x-4.4,18);c.quadraticCurveTo(x-4.4,0,x,0);c.quadraticCurveTo(x+4.4,0,x+4.4,18);c.fill();
   c.fillStyle=g(.95);for(let k=0;k<n;k++)c.fillRect(x-1,-14-k*4,2,2.6)})},
 ceiling:c=>{const l=c.createLinearGradient(0,-4,0,40);l.addColorStop(0,g(.95));l.addColorStop(1,g(.05));c.fillStyle=l;c.fillRect(-60,-2,120,70);c.fillStyle=g(0);c.fillRect(-60,-70,120,66)},
 temple:c=>{c.beginPath();c.moveTo(-23,-9);c.lineTo(0,-23);c.lineTo(23,-9);c.fill();c.fillStyle=g(0);c.beginPath();c.moveTo(-14,-11);c.lineTo(0,-19);c.lineTo(14,-11);c.fill();c.fillStyle='#fff';c.fillRect(-22,-7,44,3);for(let k=0;k<6;k++){const l=c.createLinearGradient(-20.5+k*7.5,0,-17+k*7.5,0);l.addColorStop(0,g(1));l.addColorStop(1,g(.45));c.fillStyle=l;c.fillRect(-20.5+k*7.5,-3,3.5,20)}c.fillStyle='#fff';c.fillRect(-23,18,46,2.4);c.fillRect(-25,21.6,50,2.4)},
 boy:c=>{c.translate(-17,-7);c.scale(40,40);face(c)},
 moat:c=>{c.translate(-17,-7);c.scale(40,40);headPath(c);c.fill();c.lineWidth=.17;c.stroke();for(const[x,y,q]of HAIR){c.beginPath();c.arc(x,y,q+.085,0,TAU);c.fill()}},
 twins:c=>{for(const m of[1,-1]){c.save();c.scale(m,1);c.translate(-25,-9);c.scale(25,25);face(c);c.restore()}},
 flower:c=>{c.save();c.translate(0,-6);for(let k=0;k<6;k++){c.save();c.rotate(k*TAU/6+.26);const l=c.createLinearGradient(0,-4,0,-20);l.addColorStop(0,g(.55));l.addColorStop(1,g(.98));c.fillStyle=l;c.beginPath();c.moveTo(0,-3);c.bezierCurveTo(-10,-9,-7,-18,0,-21);c.bezierCurveTo(7,-18,10,-9,0,-3);c.fill();c.strokeStyle=g(.2);c.lineWidth=.8;c.stroke();c.restore()}
  c.fillStyle=g(.12);c.beginPath();c.arc(0,0,7,0,TAU);c.fill();c.fillStyle=g(1);for(let k=0;k<12;k++){c.beginPath();c.arc(Math.cos(k*TAU/12)*5.4,Math.sin(k*TAU/12)*5.4,1.5,0,TAU);c.fill()}c.beginPath();c.arc(0,0,2,0,TAU);c.fill();c.restore();
  c.strokeStyle=g(.6);c.lineWidth=2;c.beginPath();c.moveTo(0,15);c.quadraticCurveTo(2,30,-3,62);c.stroke()},
 hands:c=>{for(const s of[-1,1]){c.save();c.scale(s,1);c.translate(13,2);c.rotate(.14);c.fillStyle=g(.95);c.beginPath();c.roundRect(-5,-6,10,13,3);c.fill();[[-4,-17,2.2,12,-.10],[-1.4,-20,2.3,15,-.03],[1.4,-19,2.3,14,.04],[4,-16,2.1,11,.12]].forEach(([x,y,w,h,r])=>{c.save();c.translate(x,-5);c.rotate(r);c.beginPath();c.roundRect(-w/2,-h,w,h+2,1.1);c.fill();c.restore()});
   c.save();c.translate(-5,3);c.rotate(-.62);c.beginPath();c.roundRect(-1.3,-8,2.6,9,1.3);c.fill();c.restore();const l=c.createLinearGradient(0,5,0,34);l.addColorStop(0,g(.8));l.addColorStop(1,g(.1));c.fillStyle=l;c.beginPath();c.moveTo(-4,5);c.lineTo(4,5);c.lineTo(6,40);c.lineTo(-6,40);c.fill();c.restore()}},
 pool:c=>{const one=v=>{c.save();c.translate(1,-19);c.rotate(.92);c.scale(36,36);c.translate(-.45,-.2);face(c);c.restore()};c.save();c.beginPath();c.rect(-60,-70,120,69);c.clip();one();c.restore();c.save();c.scale(1,-1);c.beginPath();c.rect(-60,-70,120,69);c.clip();one();c.restore();c.fillStyle=g(.0);c.fillRect(-60,-1,120,2)},
 janus:c=>{c.strokeStyle=g(.95);c.lineWidth=1.7;c.beginPath();c.arc(0,0,27.4,0,TAU);c.stroke();c.fillStyle=g(.8);for(let k=0;k<44;k++){c.beginPath();c.arc(Math.cos(k*TAU/44)*24.6,Math.sin(k*TAU/44)*24.6,.75,0,TAU);c.fill()}
  c.save();c.beginPath();c.arc(0,0,23.4,0,TAU);c.clip();c.fillStyle=g(.2);c.fillRect(-9,-13,18,40);for(const s of[1,-1]){c.save();c.scale(s,1);c.translate(-1.4,-5.5);c.scale(27.5,27.5);face(c,true);c.restore()}
  const l=c.createLinearGradient(-9,0,9,0);l.addColorStop(0,g(.34));l.addColorStop(.5,g(.1));l.addColorStop(1,g(.34));c.fillStyle=l;c.beginPath();c.moveTo(-6,2);c.lineTo(6,2);c.lineTo(12,30);c.lineTo(-12,30);c.fill();c.restore()},
 passage:c=>{for(let k=0;k<6;k++){const s=Math.pow(.66,k),w=23*s,h=25*s;c.fillStyle=g(k%2?.08:.95);c.beginPath();c.moveTo(-w,h);c.lineTo(-w,-h*.45);c.arc(0,-h*.45,w,Math.PI,0);c.lineTo(w,h);c.fill()}},
 cave:c=>{const l=c.createRadialGradient(0,2,14,0,2,52);l.addColorStop(0,g(1));l.addColorStop(1,g(.42));c.fillStyle=l;c.fillRect(-60,-70,120,140);c.fillStyle=g(0);c.beginPath();c.moveTo(-25,40);c.bezierCurveTo(-26,22,-23,10,-19,3);c.bezierCurveTo(-17,-5,-10,-7,-7,-12);c.bezierCurveTo(-1,-17,6,-13,10,-8);c.bezierCurveTo(16,-5,17,4,20,9);c.bezierCurveTo(24,18,24,30,26,40);c.fill()},
 sit:c=>words(c,['SIT','TIBI','COPIA','NOSTRI'],41,11.5,2.6),
};
Object.assign(P,ROOM_PICS({g,words,face,headPath,curls,HAIR}));
const I=n=>cache[n]||pic(n,P[n]);
const cell=(x,y)=>(Math.round((y-1)/2)+J0)*C+Math.round(x-.5)+I0, ONE=cell(.5,1);

/* ---------- what each card shows ----------  f(n,x,y,t) -> brightness 0..1 */
let shut=0,saidAt=-99,saidPic=null;
const ring=(x,y,x0,y0,t,s=.42,v=5)=>{const r=Math.hypot(x-x0,y-y0);return Math.pow(.5+.5*Math.cos(r*s-t*v),6)*Math.exp(-r*.018)};
const still=n=>{let o;return i=>(o||(o=I(n)))[i]},live=(n,a=.16)=>{let o;return(i,x,y,t)=>{const v=(o||(o=I(n)))[i];return v*(1-a+a*Math.sin(x*.35+y*.22-t*1.6))}};
const W={fit:[46,50]};
const K={
'0.1':{p:'red',fit:[1.9,2.7],at:[.5,1,0],yaw:-.34,f:(n,x,y,t)=>n===ONE?1.25+.12*Math.sin(t*.8):0},
'0.2':{p:'red',fit:[13,16],at:[.5,1,0],yaw:-.2,f:(n,x,y,t)=>n===ONE?1.2:0},
'0.3':{p:'red',fit:[44,46],yaw:-.1,f:(n,x,y,t)=>n===ONE?1:H[n]>.93?.5+.4*Math.sin(t*.7+n):0},
'T':{p:'red',...W,f:live('picked',.1)},
'1.1':{p:'blue',fit:[40,58],f:(n,x,y,t)=>I('phone')[n]*(Math.abs(x)<13&&Math.abs(y)<24?.84+.16*Math.sin(t*9+y*.3)*Math.sin(t*2.3):1)},
'1.2':{p:'blue',...W,f:live('partners',.08)},
'1.3':{p:'blue',...W,f:(n,x,y,t)=>I('ceiling')[n]*(.7+.3*Math.sin(t*1.4+H[n]*6))},
'1.4':{p:'blue',fit:[20,24],at:[.5,1,0],yaw:.16,f:(n)=>n===ONE?1.1:0},
'1.5':{p:'blue',fit:[52,50],f:live('temple',.07)},
'2.0':{p:'pool',...W,f:live('copia',.12)},
'2.1':{p:'pool',fit:[48,50],f:(n,x,y,t)=>{const v=I('boy')[n];return I('moat')[n]>.2?v*1.05:Math.pow(.5+.5*Math.sin(t*1.1+H[n]*40),4)*.6}},
'2.2':{p:'pool',fit:[48,52],f:live('flower',.1)},
'2.3':{p:'pool',fit:[48,56],f:(n,x,y,t)=>I('hands')[n]*(.8+.2*Math.sin(y*.3-t*3))},
'2.4':{p:'pool',fit:[50,54],at:[-2,8,6],fold:.95,pitch:.26,f:(n,x,y,t)=>{const v=I('pool')[n];return y>0?v:cl(v*(.72+.4*Math.sin(Math.hypot(x*.8,y+4)*.55-t*2.6)))}},
'2.5':{p:'pool',fit:[60,64],f:(n,x,y,t)=>{const c=(t%9)/9;return c<.45?cl((c*3.4-H[n]*.6)*2):cl(1-(c-.45)*5+H[n]*.5)}},
'2.6':{p:'pool',...W,f:live('copia',.12)},
'2.7':{p:'pool',fit:[50,44],f:(n,x,y,t)=>{const w=13,q=((x+t*8)%w+w)%w-w/2+.75,e=Math.abs(q);if(e>5.4||y>13||y<-14)return 0;const v=mix(1,.73,cl((x+25)/50));
 const body=Math.hypot(q*1.0,(y-4)*.86)<3||(y<0&&e<4.4*Math.sqrt(cl((-y)/6)));return body?.12:v}},
'2.8':{p:'pool',fit:[48,52],f:(n,x,y,t)=>{const c=(t%11)/11,v=I('flower')[n];return v*(1-ss(H[n]*.62+.1,H[n]*.62+.2,c)*(1-ss(.92,1,c)))}},
'2.9':{p:'pool',fit:[54,34],f:(n,x,y,t)=>I('twins')[n]*(x>0?.22+.78*Math.pow(.5+.5*Math.sin(t*.55),1.5):1)},
'2.10':{p:'pool',fit:[34,38],at:[2,4,8],fold:1.15,pitch:.36,f:(n,x,y,t)=>{const v=I('pool')[n];return y>0?v*.9:cl(v*(.6+.5*Math.sin(Math.hypot(x*.8,y+4)*.7-t*3.2)))}},
'2.11':{p:'pool',L:1,at:[1.5,1,-10],dist:14,yaw:-.16,move:22,f:(n,x,y,t,k,u)=>{const z=canyonZ(n);const pick=n===PICK;return pick?1.25:cl(((z+118)-(t%14)*13+H[n]*7)*.12)*.68}},
'J.0':{p:'ianus',...W,f:live('ianus',.1)},
'J.1':{p:'ianus',fit:[57,58],f:live('janus',.05)},
'J.2':{p:'ianus',L:1,at:[0,1,-30],dist:20,roll:.2,yaw:.1,f:(n,x,y,t)=>{const z=canyonZ(n);return .4+.42*Math.sin(z*.16+canyonY(n)*.22+t*2.2)}},
'J.3':{p:'war',fit:[52,52],f:(n,x,y,t)=>I('passage')[n]*(1-shut)+(1-shut)*.0},
'J.4':{p:'war',L:2,at:[0,0,-24],dist:14,lens:1.0,f:(n,x,y,t)=>(1.05+.25*Math.sin(y*.3+x*.13+t*3)+.2*H[n])*(1-shut)},
'J.5':{p:'ianus',fit:[56,54],f:(n,x,y,t)=>{const v=I('cave')[n];return cl(v*(.75+.3*Math.sin(H[n]*30+t*1.8)))}},
'J.6':{p:'ianus',L:2,at:[0,0,-60],dist:30,back:1,f:(n,x,y,t)=>{const z=-(y+70)*1.4;return Math.pow(.5+.5*Math.sin(z*.13-t*2.4),4)}},
'J.7':{p:'shut',fit:[24,28],at:[.5,1,0],f:n=>n===ONE?.16:0},
'J.8':{p:'shut',fit:[2.2,3],at:[.3,1,0],yaw:.42,f:(n,x,y,t)=>n===ONE?.55+.35*Math.sin(t*.7):0},
'J.9':{p:'hearth',fit:[2.4,3],at:[.45,1,.1],yaw:.1,f:(n,x,y,t)=>n===ONE?1.0+.95*Math.sin(t*.6):0},
'J.10':{p:'hearth',fit:[3.6,4],at:[.2,1,.2],yaw:-.42,f:(n,x,y,t)=>n===ONE?1.55+.06*Math.sin(t*2):0},
'3.0':{p:'echo',...W,f:live('echo',.12)},
'3.1':{p:'echo',fit:[56,50],f:(n,x,y,t)=>cl(ring(x,y,-14,6,t)*1.1+ring(x,y,16,-4,t*.8+2)*.5)},
'3.2':{p:'echo',fit:[56,50],f:(n,x,y,t)=>{const v=I('boy')[n];return I('moat')[n]>.2?v:cl(ring(x,y,-34,0,t,.5,4)*1.1)}},
'3.3':{p:'echo',...W,f:(n,x,y,t)=>{const a=t-saidAt;return saidPic&&a<9?cl(saidPic[n]*ss(.9,1.6,a)*(1-ss(8,9,a))+ring(x,y,0,0,a,.4,6)*(a<1.4?1:0)):ring(x,y,0,0,t,.4,3.4)*.8}},
'3.4':{p:'echo',fit:[60,60],fold:1.35,pitch:.5,at:[0,-1,20],f:(n,x,y,t)=>{const c=(t%6)/3;return c<1?cl(ring(x,y,-17,-14,t,.55,7)*1.5*Math.exp(-Math.abs(x+17)*.02)):cl(ring(x,y,17,-26,t,.55,7)*1.5)}},
'3.5':{p:'echo',fit:[46,56],f:live('sit',.12)},
'3.6':{p:'echo',fit:[46,56],yaw:.0,f:(n,x,y,t)=>I('sit')[n]*(Math.sin(t*.8)>0?.10:1)},
'3.7':{p:'echo',fit:[70,60],f:(n,x,y,t)=>{const r=Math.hypot(x,y),w=((t*7)%56);return Math.exp(-Math.pow(r-w,2)*.35)*(1-w/62)}},
'3.8':{p:'echo',fit:[16,20],at:[.5,1,0],yaw:.2,f:(n,x,y,t)=>n===ONE?.8+.1*Math.sin(t):0},
'3.9':{p:'echo',fit:[60,52],f:(n,x,y,t)=>{const v=I('boy')[n];return I('moat')[n]>.2?v*.95:cl(ring(x,y,30,2,t,.5,4)*.7)}},
'3.12':{p:'styx',fit:[54,56],f:(n,x,y,t)=>{const k=n+Math.round(1.6*Math.sin(y*.55+t*1.5)+.9*Math.sin(y*1.3-t*2.1));if(I('moat')[k]>.2)return I('boy')[k];const w=Math.sin(y*.8+Math.sin(x*.12+t*.5)*2.2+t*1.1);return w>.86?(w-.86)*4.5:0}},
'3.10':{p:'pool',fit:[50,54],at:[-2,8,6],fold:.95,pitch:.26,f:(n,x,y,t)=>{const v=I('pool')[n];return y>0?v:cl(v*(.72+.4*Math.sin(Math.hypot(x*.8,y+4)*.55-t*2.6)))}},
};
const seg=n=>Math.floor(((n/C)|0)/50),canyonZ=n=>-((n%C)%HALF+HALF*seg(n)),canyonY=n=>((((n/C)|0)%50)-25)*2+1;
let PICK=0;for(let n=0;n<N;n++)if(n%C===HALF+24&&((n/C)|0)===26)PICK=n;

Object.assign(K,ROOM_K({I,H,cl,mix,ss,ring,cell,live,S,C,R,I0,J0,W,canyonZ,RND:hash}));

/* ---------- pigments: wall, street face, hearth face, light behind the door, light tint ---------- */
const PAL={
 red:['#74170f','#ad2c19','#f0a63a','#fff1cf'],blue:['#0d3a5c','#1a6594','#e9b45a','#e4f6ff'],pool:['#0a5257','#13808a','#f6cb35','#fffbe2'],
 ianus:['#84480a','#b97310','#8a1c10','#fff3bd'],war:['#5a0f0a','#8f1f13','#ff9a2e','#ffc24a'],shut:['#4a2a12','#70431c','#8e2a16','#120806'],
 hearth:['#1b3f5e','#2c6690','#e8541f','#ffc65a'],styx:['#221c45','#3a3170','#a98be0','#ece4ff'],echo:['#164a33','#26764f','#f08a5a','#f1ffd9']};
Object.assign(PAL,ROOM_PAL);const rgb=h=>[1,3,5].map(k=>Math.pow(parseInt(h.slice(k,k+2),16)/255,2.2));for(const k in PAL)PAL[k]=PAL[k].map(rgb);
const pal=(p,u)=>Array.isArray(p)?PAL[p[0]].map((c,i)=>c.map((v,k)=>mix(v,PAL[p[1]][i][k],ss(.14,.62,u)))):PAL[p];

/* ---------- renderer ---------- */
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 nrm; layout(location=2) in vec3 uvk; layout(location=3) in float ang; layout(location=4) in float rnd;
uniform mat4 VP; uniform vec2 shift; uniform float fold,mx; uniform int LA,LB;
out vec3 vP,vN,vK; out float vA,vR; out vec2 vC; flat out int vId;flat out int vB;
void place(int L,float i,float j,out vec3 o,out mat3 B){
 if(L==0){float x=i-${I0}.;float y=(j-60.)*2.; if(j<60.){float d=-y;float c=cos(fold),s=sin(fold);o=vec3(x,-d*c,d*s);B=mat3(vec3(1,0,0),vec3(0,c,-s),vec3(0,s,c));}else{o=vec3(x,y,0);B=mat3(1.);}}
 else if(L==1){float sd=i<${HALF}.?-1.:1.;float k=mod(i,${HALF}.);float z=-(k+${HALF}.*floor(j/50.));float y=(mod(j,50.)-25.)*2.;
  o=vec3(7.*sd,y,z-1.);B=mat3(vec3(0,0,1),vec3(0,1,0),vec3(-sd,0,0));}
 else{float a=i/${C}.*6.2831853;vec3 n=-vec3(cos(a),sin(a),0.);o=vec3(-n.xy*${RAD.toFixed(3)},-j*2.);B=mat3(vec3(-sin(a),cos(a),0.),vec3(0,0,-1),n);}}
void main(){float id=float(gl_InstanceID);float i=mod(id,${C}.),j=floor(id/${C}.);
 vec3 q=p,n=nrm; if(uvk.z>.5){float c=cos(ang),s=sin(ang);vec3 h=vec3(.1,0,.02);q-=h;q=vec3(c*q.x-s*q.z*-1.*-1.,q.y,s*q.x+c*q.z)+h;n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);}
 vec3 oa,ob;mat3 Ba,Bb;place(LA,i,j,oa,Ba);place(LB,i,j,ob,Bb);
 float m=smoothstep(0.,1.,clamp(mx*1.6-rnd*.6,0.,1.));
 vec3 w=mix(oa+Ba*q,ob+Bb*q,m);vN=normalize(mix(Ba*n,Bb*n,m)+1e-4);vP=w;vK=uvk;vA=ang;vR=rnd;vC=vec2(q.x,q.z);vId=gl_InstanceID;vB=clamp(int((36.-(j-60.)*2.)/18.),0,3);
 gl_Position=VP*vec4(w,1.);gl_Position.xy+=shift*gl_Position.w;}`;
const FS=`#version 300 es
precision highp float;
in vec3 vP,vN,vK; in float vA,vR; in vec2 vC; flat in int vId; flat in int vB; out vec4 o;
uniform float band;uniform vec3 BW[16];
uniform vec3 uW,uO,uI,uG,eye; uniform float time,far; uniform vec3 fogc;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,vec2 c,vec2 b){vec2 d=abs(p-c)-b;return max(d.x,d.y);}
void main(){vec3 cW=mix(uW,BW[vB*4],band),cO=mix(uO,BW[vB*4+1],band),cI=mix(uI,BW[vB*4+2],band),cG=mix(uG,BW[vB*4+3],band);vec2 u=vK.xy;vec3 V=normalize(eye-vP);vec3 N=normalize(vN);float px=max(fwidth(u.x),1e-4);float det=1.-smoothstep(.03,.10,px);
 vec3 L=normalize(vec3(-.45,.75,.7));float open=clamp(1.-cos(min(vA,1.57)),0.,1.);vec3 c;
 float wear=mix(1.,.80+.34*ns(u*vec2(9.,5.)+vR*40.)+.12*ns(u*60.+vR*9.),det)*(.92+.16*vR);
 if(vK.z<.5){ // wall cell with its doorway
  float d=box(u,vec2(.5,.93),vec2(.40,.86));
  if(d<0.){ // the light inside
   float side=smoothstep(0.,.10,u.x-.1)*smoothstep(0.,.07,.9-u.x)*smoothstep(0.,.10,1.79-u.y);
   float fl=.94+.06*sin(time*7.+vR*50.)*sin(time*3.1+vR*20.);
   vec3 inn=cG*(1.25-.35*u.y)*fl;c=mix(cW*.25,inn,mix(1.,.35+.65*side,det));c=mix(cW*.12,c,smoothstep(.0,.10,open));
  }else{float fr=1.-smoothstep(.0,.055,d);c=cW*wear*(.86+.14*N.y);c*=mix(1.,1.35,fr*det*step(u.x+u.y*.2,.8))*mix(1.,.72,fr*det*step(.8,u.x+u.y*.2));
   float sh=smoothstep(.0,.5,open)*smoothstep(.0,.10,.1-u.x+.02);c*=1.-.45*sh*det; c+=cG*.10*open*exp(-max(d,0.)*9.)*step(.02,dot(cG,vec3(1.)));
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
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(x);return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const U={};for(const n of['band','VP','shift','fold','mx','LA','LB','uW','uO','uI','uG','eye','time','far','fogc'])U[n]=gl.getUniformLocation(pr,n);
gl.uniform3fv(gl.getUniformLocation(pr,'BW[0]'),new Float32Array(['black','paper','gold','ios'].flatMap(k=>PAL[k].flat())));
const v=[];const quad=(a,b,c,d,n,k)=>{for(const q of[a,b,c,a,c,d])v.push(...q,...n,q[0],q[1],k)};
quad([0,0,0],[1,0,0],[1,2,0],[0,2,0],[0,0,1],0);
{const a=.1,b=.9,l=.07,h=1.79,z=.02,e=.075;quad([a,l,e],[b,l,e],[b,h,e],[a,h,e],[0,0,1],1);quad([b,l,z],[a,l,z],[a,h,z],[b,h,z],[0,0,-1],2);quad([b,l,e],[b,l,z],[b,h,z],[b,h,e],[1,0,0],3);quad([a,h,e],[b,h,e],[b,h,z],[a,h,z],[0,1,0],3);quad([a,l,z],[b,l,z],[b,l,e],[a,l,e],[0,-1,0],3)}
const buf=(d,u)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);return b};
buf(new Float32Array(v),gl.STATIC_DRAW);for(let k=0;k<3;k++){gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,36,k*12)}
const A=new Float32Array(N),VV=new Float32Array(N),ab=buf(A,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,1,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(3,1);
buf(H,gl.STATIC_DRAW);gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,1,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(4,1);gl.enable(gl.DEPTH_TEST);

const TF=Math.tan(.31);let vw=1,vh=1,wide=false,tops=[],cap=2,slow=0,seen=0;
const stops=[...document.querySelectorAll('.stop')],cards=stops.map(s=>s.querySelector('.card')),foot=$('.pk-foot'),ids=stops.map(s=>s.dataset.id);
function size(){vw=innerWidth;vh=innerHeight;wide=vw>=900;const d=Math.min(devicePixelRatio||1,cap);cv.width=vw*d;cv.height=vh*d;gl.viewport(0,0,cv.width,cv.height);cards.forEach((c,k)=>stops[k].style.setProperty('--h',c.offsetHeight+'px'));tops=stops.map(s=>[s.offsetTop,s.offsetHeight])}
function camOf(k){const s=K[ids[k]];const h=cards[k].offsetHeight;
 const reg=dev.center!==null?[vw*.04,vh*dev.center,vw*.96,vh*(1-dev.center)]:wide?[Math.max(460,vw*.05+440),40,vw-24,vh-30]:[8,44,vw-8,Math.max(vh*.34,vh-h-88)];
 const rw=reg[2]-reg[0],rh=reg[3]-reg[1],fit=(s.fit||[40,40]).map(v=>v>25?v*S:v);
 const dist=s.dist||vh/(2*TF*Math.min(rw/fit[0],rh/fit[1]));const at=s.at||[0,0,0];const free=s.L?(wide?.6:.7):1;
 return{ld:Math.log(dist),x:at[0],y:at[1],z:at[2],yaw:s.yaw||0,pitch:s.pitch||0,roll:s.roll||0,back:s.back||0,move:s.move||0,fold:s.fold||0,tf:s.dist?(s.lens||1.05):TF,sx:((reg[0]+reg[2])/vw-1)*free,sy:(1-(reg[1]+reg[3])/vh)*free}}
function mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o}
let VP=null,shiftXY=[0,0];
function view(q,t){const d=Math.exp(q.ld),ya=q.yaw+q.back*Math.PI+(calm?0:.03*Math.sin(t*.23)),pi=q.pitch+(calm?0:.015*Math.sin(t*.31));const cp=Math.cos(pi),sp=Math.sin(pi),cy=Math.cos(ya),sy=Math.sin(ya);
 const F=[-sy*cp,-sp,-cy*cp],eye=[q.x-F[0]*d,q.y-F[1]*d,q.z-F[2]*d];let r=[cy,0,-sy],u=[r[1]*F[2]-r[2]*F[1],r[2]*F[0]-r[0]*F[2],r[0]*F[1]-r[1]*F[0]];
 const cr=Math.cos(q.roll),sr=Math.sin(q.roll),r2=r.map((v,k)=>v*cr+u[k]*sr),u2=u.map((v,k)=>u[k]*cr-r[k]*sr);r=r2;u=u2;
 const dt=a=>-(a[0]*eye[0]+a[1]*eye[1]+a[2]*eye[2]),V=[r[0],u[0],-F[0],0,r[1],u[1],-F[1],0,r[2],u[2],-F[2],0,dt(r),dt(u),-dt(F),1];
 const n=Math.max(.05,Math.min(d*.04,1)),f=d+260,a=vw/vh;return{VP:mul([1/(q.tf*a),0,0,0,0,1/q.tf,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0],V),eye,d}}
function where(k,n,fo){if(k===1)return[n%C<HALF?-7:7,canyonY(n),canyonZ(n)-.5];if(k===2){const a=(n%C)/C*TAU;return[Math.cos(a)*RAD,Math.sin(a)*RAD,-((n/C)|0)*2-1]}const y=Y[n];return y<0?[X[n],y*Math.cos(fo),-y*Math.sin(fo)]:[X[n],y,0]}

/* ---------- one frame ---------- */
let T=0,last=0,ptr=null,shown=-1,shutT=0;const lp3=(a,b,t)=>[0,1,2].map(k=>mix(a[k],b[k],t));
function frame(dt){T+=dt;shut+=(shutT-shut)*Math.min(1,dt*5);
 const s=scrollY;let k=0;while(k<tops.length-1&&s>=tops[k+1][0]-vh*.62)k++;
 const start=k?tops[k][0]-vh*.62:0,end=k<tops.length-1?tops[k+1][0]-vh*.62:tops[k][0]+tops[k][1];const u=cl((s-start)/(end-start)),b=Math.min(k+1,ids.length-1),e=ss(.70,1,u);
 const a=K[ids[k]],z=K[ids[b]],ca=camOf(k),cz=camOf(b),q={};for(const n in ca)q[n]=mix(ca[n],cz[n],e);q.z-=mix(ca.move*u,cz.move*0,e);
 const vv=view(q,T);VP=vv.VP;shiftXY=[q.sx,q.sy];const fo=q.fold;
 let near=null;if(ptr&&T-ptr.t<.5){near=ptr}
 let open=0;const kk=62,cc=8.5,la=a.L||0,lb=z.L||0,L=e>.5?lb:la;
 for(let n=0;n<N;n++){let w=e<1?a.f(n,X[n]/S,Y[n]/S,T,k,u):0;if(e>0){const m=cl(e*1.7-H[n]*.7);if(m>0)w=mix(w,z.f(n,X[n]/S,Y[n]/S,T,b,0),m)}
  if(near){const p=where(L,n,fo),cw=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];if(cw>0){const sx=(VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12])/cw+q.sx-near.x,sy=((VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13])/cw+q.sy-near.y)*vh/vw;const r=sx*sx+sy*sy;if(r<.03)w=w+(1.1-w)*(1-r/.03)}}
  const tg=w<=0?0:w<1?Math.acos(1-w)*1.1:1.728+(w-1)*1.5;
  if(calm){A[n]=tg}else{const st=kk*(.7+.6*H[n]);let ve=VV[n]+(st*(tg-A[n])-cc*VV[n])*dt,an=A[n]+ve*dt;if(an<0){an=0;ve*=-.22}if(an>2.7){an=2.7;ve=0}A[n]=an;VV[n]=ve}
  if(A[n]>.5)open++}
 const pa=pal(a.p,u),pz=pal(z.p,0),col=pa.map((c,i)=>lp3(c,pz[i],e));
 gl.bindBuffer(gl.ARRAY_BUFFER,ab);gl.bufferSubData(gl.ARRAY_BUFFER,0,A);
 const fg=col[0].map(x=>x*.55);gl.clearColor(...fg.map(x=>Math.pow(x,1/2.2)),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(U.VP,false,VP);gl.uniform2f(U.shift,q.sx,q.sy);gl.uniform1f(U.fold,fo);gl.uniform1f(U.mx,la===lb?0:e);gl.uniform1i(U.LA,la);gl.uniform1i(U.LB,lb);
 gl.uniform3fv(U.uW,col[0]);gl.uniform3fv(U.uO,col[1]);gl.uniform3fv(U.uI,col[2]);gl.uniform3fv(U.uG,col[3]);gl.uniform3fv(U.eye,vv.eye);gl.uniform1f(U.time,calm?0:T);gl.uniform1f(U.band,mix(a.band||0,z.band||0,e));gl.uniform3fv(U.fogc,fg);gl.uniform1f(U.far,mix(la?150:vv.d*2.6,lb?150:vv.d*2.6,e));
 gl.drawArraysInstanced(gl.TRIANGLES,0,v.length/9,N);
 $('#pk-count').textContent=open.toLocaleString('en-US')+(open===1?' door open':' doors open');
 const now=e>.5?b:k;if(now!==shown){shown=now;document.body.dataset.room=stops[now].dataset.room;$('#pk-where').textContent=stops[now].dataset.name}
}
function loop(ms){const dt=Math.min(.033,(ms-last)/1000||.016);last=ms;if(!dev.hold&&scrollY<foot.offsetTop){frame(dt);if(++seen>30&&seen<=150){slow+=dt;if(seen===150&&slow/120>.026&&cap>1){cap=1;size()}}}requestAnimationFrame(loop)}
dev.step=(n,dt=1/60)=>{for(let k=0;k<n;k++)frame(dt)};dev.size=size;window.__picked=dev; // for scripts/og-scrollies.mjs and scripts/reels/picked.mjs
addEventListener('resize',size);addEventListener('pointermove',e=>{ptr={x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2,t:T}},{passive:true});addEventListener('touchmove',e=>{const q=e.touches[0];ptr={x:q.clientX/innerWidth*2-1,y:1-q.clientY/innerHeight*2,t:T}},{passive:true});
$('#pk-gates').onclick=e=>{shutT=shutT?0:1;e.target.textContent=shutT?'Open the gates':'Shut the gates'};
$('#pk-say').onsubmit=e=>{e.preventDefault();const w=$('#pk-line').value.trim().replace(/[.!?,;:]+$/,'').split(/\s+/).filter(Boolean);if(!w.length)return;const end=w.slice(-3).join(' ');$('#pk-back').textContent='“'+end+'.”';const l=w[w.length-1].toUpperCase().slice(0,12);delete cache.said;const wd=Math.min(43,l.length*8);saidPic=pic('said',c=>words(c,[l],wd,20));saidAt=T;$('#pk-line').blur()};
const boot=()=>{for(const k in cache)delete cache[k];size();const q=Object.keys(P);const warm=()=>{const s=performance.now();while(q.length&&performance.now()-s<6)I(q.shift());if(q.length)setTimeout(warm,60)};setTimeout(warm,900)};
size();requestAnimationFrame(loop);if(document.fonts)Promise.all(['900 20px Literata','500 18px Literata'].flatMap(f=>[document.fonts.load(f),document.fonts.load(f,'ΤΙΜΗ')])).then(boot,boot);
}

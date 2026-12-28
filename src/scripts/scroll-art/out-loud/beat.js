// Out Loud: the beat. 142 bpm, half-time, F minor. The form is A B A B C A B D, and every eight bars inside it are a b a b c a b d.
// Bars are 16 steps; C's are 14 (7/8). score(bar) returns the events; Kit plays them. The kit is a door: knocks, latches, hinges, slams.
export const BPM=142,STEP=60/BPM/4,CELL='ababcabd';
const hz=m=>440*Math.pow(2,(m-69)/12);
export const MEL={ // [step, midi, velocity]
 A:{a:[[0,72,1],[3,68,.7],[6,65,.8],[10,67,.7],[13,68,.6]],b:[[0,68,.95],[3,65,.7],[6,61,.8],[10,65,.7],[13,63,.6],[14.5,65,.45]],c:[[0,70,.9],[8/3,73,.7],[16/3,77,.9],[8,75,.8],[32/3,73,.7],[40/3,70,.7]],d:[[0,72,1],[2,70,.6],[3,67,.7],[6,64,.95],[8,60,.8],[14,64,.6],[15,67,.5]]},
 B:{a:[[0,84,.9],[6,82,.7],[8,80,.85],[12,75,.7]],b:[[0,82,.9],[6,79,.7],[8,75,.85],[14,77,.6]],c:[[0,80,.85],[4,77,.6],[8,85,.95],[11,84,.7],[14,80,.6]],d:[[0,79,.9],[4,82,.7],[6,76,.85],[8,79,.7],[10,82,.7],[12,84,.95]]},
 C:{a:[[0,65,.9],[4,72,.6],[8,68,.7],[11,67,.6]],b:[[0,65,.85],[4,68,.6],[8,72,.75],[11,75,.6]],c:[[0,73,.9],[4,70,.6],[8,65,.7],[11,67,.6]],d:[[0,64,.9],[4,67,.6],[8,72,.8]]}};
const CH={A:{a:[53,56,60,67],b:[49,56,60,65],c:[46,53,61,65],d:[48,52,58,67]},B:{a:[56,60,63,70],b:[51,58,62,67],c:[49,56,60,65],d:[48,52,58,64]},C:{a:[53,60,63,67],b:[49,56,60,65],c:[46,53,60,61],d:[48,53,55,60]}};
const LOW={ // 808: [step, midi, length in steps, glide]
 A:{a:[[0,29,6],[7,29,2.6],[10,32,3,1],[13,36,2.6,1]],b:[[0,37,2.6],[3,37,7],[11,32,2.6],[14,36,2,1]],c:[[0,34,5],[16/3,41,4.6,1],[32/3,37,5,1]],d:[[0,36,5.5],[6,40,2,1],[8,36,7.5,1]]},
 B:{a:[[0,32,5],[6,32,2],[8.5,39,3,1],[12,36,3.5,1]],b:[[0,39,3],[3,39,4.5],[8.5,34,3],[12,31,3.5,1]],c:[[0,37,5],[5,41,2.5,1],[8,37,4],[13,32,3,1]],d:[[0,36,7],[8,28,7.5,1]]},
 C:{a:[[0,29,9],[11,32,3,1]],b:[[0,37,9],[11,36,3,1]],c:[[0,34,9],[11,34,3]],d:[[0,36,12]]}};
const KICK={A:{a:[[0,1],[7,.75],[10,.95]],b:[[0,1],[3,.85],[11,.8],[14,.7]],c:[[0,1],[16/3,.85],[32/3,.9]],d:[[0,1],[2.5,.6],[3,.9]]},B:{a:[[0,1],[6,.8],[8.5,.6]],b:[[0,1],[3,.85],[12,.85]],c:[[0,1],[5,.8],[13,.8]],d:[[0,1],[8,.9]]},C:{a:[[0,.7],[1.3,.45]],b:[[0,.7],[1.3,.45]],c:[[0,.7],[1.3,.45]],d:[[0,.8]]}};
// Hat rolls: [start, length, how many, from pitch, to pitch]
const ROLL={A:{a:[[6,2,3,1,1.12],[14,2,4,1,1.3]],b:[[4,2,5,1.1,.95],[12,4,8,.9,1.25]],c:[[4,4,6,1,1.2],[12,4,9,1.3,.9]],d:[[12,4,16,.8,1.7]]},B:{a:[[3,1,2,1,1],[10,2,6,1,1.35]],b:[[7,1,3,1.1,1.1],[14,2,5,1.3,.9]],c:[[2,2,3,1,1.1],[6,2,5,1.2,1],[14,2,8,1,1.5]],d:[[8,4,7,1,1.2],[12,4,16,.7,1.8]]},C:{a:[],b:[[12,2,5,1,.8]],c:[],d:[[8,6,18,.7,1.6]]}};
export const CALL=[0,2,3,4,6],BITS=[10,12]; // the knock everybody knows. The last two never come, until the end.
const FULL={k:1,b:1,s:1,h:1,m:1,p:.6,n:1};
export function score(sec,bar,mix){ // sec: letter, bar: index within its section
 const c=CELL[bar%8],two=bar%16>7,L=sec==='C'?14:16,D=sec==='D',src=D?'A':sec,o=[],q={...FULL,...mix};
 const add=(s,i,v,x)=>{if(v>0&&s<L)o.push({s,i,v,...x})};
 for(const[s,v]of KICK[src][c])add(s,'k',v*q.k);
 for(const[s,m,l,gl]of LOW[src][c])add(s,'b',.95*q.b,{p:m,l,gl:!!gl});
 if(sec!=='C'){add(8,'s',1*q.s);
  if(c==='a')add(15,'s',.22*q.s);if(c==='b'){add(5,'s',.18*q.s);add(13,'s',.26*q.s)}if(c==='c'){add(8/3,'s',.16*q.s);add(40/3,'s',.3*q.s)}
  if(c==='d')for(let k=0;k<6;k++)add(12+k*4/6,'s',(.18+.11*k)*q.s)}
 else if(bar%16>7){add(8,'s',.7*q.s);if(c==='d')for(let k=0;k<5;k++)add(10+k*.8,'s',(.15+.12*k)*q.s)}
 const rl=ROLL[src][c].concat(two||D?[[sec==='C'?6:2,1,3,1.2,1.2]]:[]),inR=s=>rl.some(([a,l])=>s>=a-.01&&s<a+l-.01);
 const gap=src==='B'||D?1:2;
 if(!(c==='d'&&src==='A'&&!D)||1)for(let s=0;s<L;s+=c==='c'&&src==='A'?4/3:gap)if(!inR(s)&&!(c==='d'&&s>7&&s<12))add(s+(gap===1&&s%2?.12:0),'h',(s%4<.01?.8:s%2<.01?.55:.3)*q.h,{r:1});
 for(const[a,l,n,p0,p1]of rl)for(let k=0;k<n;k++)add(a+l*k/n,'h',(.35+.5*(p1>=p0?k/n:1-k/n*.6))*q.h,{r:p0+(p1-p0)*k/n});
 if(src==='B'||D)for(const s of c==='d'?[4]:[4,12])add(s+2,'o',.5*q.h);
 if(c==='d'){for(const s of CALL)add(s,'n',.95*q.n)}else{if(src==='A'){add(5,'n',.4*q.n);add(12,'n',.55*q.n)}add(L-2,'l',.6*q.n);if(two)add(3,'l',.4*q.n)}
 if(c==='c')add(0,'q',.5*q.n);
 if(bar%8===0)add(0,'x',.55*q.s*(bar%16?.8:1));
 const mel=(M,i,g)=>{for(const[s,m,v]of M[c])add(s,i,v*g*q.m,{p:m})};
 if(sec==='A')mel(MEL.A,'y',1);if(sec==='B'){mel(MEL.B,'e',.9);if(two)for(const[s,m]of MEL.A[c])add(s+2,'y',.32*q.m,{p:m-12})}
 if(sec==='C')mel(MEL.C,'f',1);if(D){mel(MEL.A,'y',.9);mel(MEL.B,'e',.62)}
 add(0,'p',.8*q.p,{c:src+c,l:L});
 return o.sort((a,b)=>a.s-b.s)}

export class Kit{ // works on a live or an offline context
 constructor(ctx){this.x=ctx;const G=(v,to)=>{const n=ctx.createGain();n.gain.value=v;if(to)n.connect(to);return n};
  const sh=ctx.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const v=(i/1024-1)*1.6;cv[i]=Math.tanh(v*1.15)*.93}sh.curve=cv;sh.oversample='2x';
  const cp=ctx.createDynamicsCompressor();cp.threshold.value=-8;cp.ratio.value=2.4;cp.attack.value=.004;cp.release.value=.14;const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=26;
  this.out=G(.86,ctx.destination);this.master=G(.66);this.master.connect(hp);hp.connect(cp);cp.connect(sh);sh.connect(this.out);
  this.drum=G(1,this.master);this.mus=G(1,this.master);this.low=G(.3,this.master);
  const ir=ctx.createBuffer(2,ctx.sampleRate*1.9|0,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let z=0;for(let i=0;i<d.length;i++){const t=i/ctx.sampleRate,w=Math.random()*2-1;z+=(w-z)*(.55*Math.exp(-t*1.6)+.06);d[i]=z*Math.exp(-t*3.1)*(t<.012?t/.012:1)*.55}}
  this.rev=ctx.createConvolver();this.rev.buffer=ir;const rg=G(.75,this.mus);this.rev.connect(rg);
  this.dly=ctx.createDelay(1);this.dly.delayTime.value=STEP*3;const dp=ctx.createBiquadFilter();dp.type='lowpass';dp.frequency.value=2600;const fb=G(.36);this.dly.connect(dp);dp.connect(fb);fb.connect(this.dly);dp.connect(G(.4,this.mus));
  // the 808: one voice that slides
  const o=this.o=ctx.createOscillator(),t=this.t=ctx.createOscillator();o.type='sine';t.type='triangle';this.bg=G(0);const ds=ctx.createWaveShaper(),dc=new Float32Array(1025);for(let i=0;i<1025;i++){const v=i/512-1;dc[i]=Math.tanh(v*2.3)*.92+.1*Math.sin(v*8)}ds.curve=dc;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2200;
  o.connect(G(.8,this.bg));t.connect(G(.16,this.bg));this.bg.connect(ds);ds.connect(lp);lp.connect(this.low);o.frequency.value=43;t.frequency.value=86;o.start();t.start();this.last=29;this.pc=Math.random}
 async load(){const sr=this.x.sampleRate,B=this.B={};
  const arr=(sec,f)=>{const b=this.x.createBuffer(1,sr*sec|0,sr),d=b.getChannelData(0);f(d,sr);return b};
  const off=async(sec,ch,f)=>{const c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(ch,sr*sec|0,sr);f(c);return c.startRendering()};
  const nz=(c,sec,ch=2)=>{const b=c.createBuffer(ch,sr*sec|0,sr);for(let k=0;k<ch;k++){const d=b.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=c.createBufferSource();s.buffer=b;return s};
  const fl=(c,type,f,q)=>{const n=c.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q||.7;return n},gn=(c,v=0)=>{const n=c.createGain();n.gain.value=v;return n},chain=(...a)=>a.reduce((p,n)=>(p.connect(n),n));
  B.k=arr(.42,(d,s)=>{let ph=0;for(let i=0;i<d.length;i++){const t=i/s,f=46+140*Math.exp(-t*34);ph+=f/s;d[i]=Math.tanh(1.9*Math.sin(ph*6.2832)*Math.exp(-t*9.5)*(1-Math.exp(-t*2500)))+(t<.004?(Math.random()*2-1)*.35*(1-t/.004):0)}});
  B.s=await off(.6,2,c=>{const n=nz(c,.6),g=gn(c),b=fl(c,'bandpass',1750,.8);for(const[t,a]of[[0,.75],[.011,.7],[.024,1]]){g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.12,t+.009)}g.gain.setValueAtTime(.95,.026);g.gain.exponentialRampToValueAtTime(.001,.24);chain(n,b,g,c.destination);
   const g2=gn(c);g2.gain.setValueAtTime(.4,.024);g2.gain.exponentialRampToValueAtTime(.001,.32);chain(n,fl(c,'highpass',5200),g2,c.destination);n.start();const o=c.createOscillator(),g3=gn(c);o.type='triangle';o.frequency.setValueAtTime(260,.02);o.frequency.exponentialRampToValueAtTime(175,.09);g3.gain.setValueAtTime(.7,.02);g3.gain.exponentialRampToValueAtTime(.001,.15);chain(o,g3,c.destination);o.start()});
  const hat=(dec,len)=>off(len,1,c=>{const m=gn(c,.17);for(const r of[2,3,4.16,5.43,6.79,8.21]){const o=c.createOscillator();o.type='square';o.frequency.value=41.5*r*1.9;o.connect(m);o.start()}const n=nz(c,len,1);chain(n,gn(c,.35),m);n.start();const g=gn(c);g.gain.setValueAtTime(.0,0);g.gain.linearRampToValueAtTime(1,.0012);g.gain.exponentialRampToValueAtTime(.001,dec);chain(m,fl(c,'bandpass',9800,.6),fl(c,'highpass',7200),g,gn(c,2.1),c.destination)});
  B.h=await hat(.06,.09);B.o=await hat(.34,.4);
  B.n=arr(.4,(d,s)=>{let z=0;for(let i=0;i<d.length;i++){const t=i/s;z+=((Math.random()*2-1)-z)*.18;d[i]=.75*Math.sin(6.2832*172*t)*Math.exp(-t*26)+.5*Math.sin(6.2832*398*t+1)*Math.exp(-t*42)+.3*Math.sin(6.2832*905*t)*Math.exp(-t*85)+z*2.2*Math.exp(-t*220)+(t>.02?0:0)}});
  B.l=arr(.16,(d,s)=>{for(let i=0;i<d.length;i++){const t=i/s,u=t-.032;const c=q=>q<0?0:((Math.random()*2-1)*.8*Math.exp(-q*900)+.45*Math.sin(6.2832*3150*q)*Math.exp(-q*160)+.3*Math.sin(6.2832*5230*q)*Math.exp(-q*210));d[i]=c(t)*.6+c(u)}});
  B.q=await off(.62,1,c=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(34,0);o.frequency.linearRampToValueAtTime(92,.3);o.frequency.linearRampToValueAtTime(58,.6);const g=gn(c);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(1,.12);g.gain.linearRampToValueAtTime(0,.6);for(const[f,q,a]of[[830,14,1],[1690,16,.8],[2840,14,.5]])chain(o,fl(c,'bandpass',f,q),gn(c,a),g);g.connect(c.destination);o.start()});
  B.w=await off(1.1,2,c=>{const o=c.createOscillator(),g=gn(c);o.frequency.setValueAtTime(120,0);o.frequency.exponentialRampToValueAtTime(36,.3);g.gain.setValueAtTime(1,0);g.gain.exponentialRampToValueAtTime(.001,.8);chain(o,g,c.destination);o.start();const n=nz(c,1),g2=gn(c);g2.gain.setValueAtTime(1.3,0);g2.gain.exponentialRampToValueAtTime(.001,.26);chain(n,fl(c,'lowpass',1100),g2,c.destination);n.start()});
  B.x=await off(1.8,2,c=>{const n=nz(c,1.8),g=gn(c);g.gain.setValueAtTime(.7,0);g.gain.exponentialRampToValueAtTime(.001,1.7);chain(n,fl(c,'highpass',4200),fl(c,'peaking',7600,1),g,c.destination);n.start()});
  B.z=await off(1.7,2,c=>{const n=nz(c,1.7),f=fl(c,'bandpass',400,1.4),g=gn(c);f.frequency.exponentialRampToValueAtTime(6500,1.6);g.gain.setValueAtTime(.001,0);g.gain.exponentialRampToValueAtTime(.8,1.6);g.gain.linearRampToValueAtTime(0,1.69);chain(n,f,g,c.destination);n.start()});
  const notes=(M,sh=0)=>[...new Set(Object.values(M).flatMap(a=>a.map(v=>v[1]+sh)))];
  for(const m of new Set([...notes(MEL.A),...notes(MEL.A,-12)]))B['y'+m]=arr(1.5,(d,s)=>{const f=hz(m),L=s/f,n=Math.floor(L),fr=L-n,b=new Float32Array(n+2);let z=0;for(let i=0;i<b.length;i++){z+=((Math.random()*2-1)-z)*.62;b[i]=z}const pk=Math.floor(n*.19);const c=b.slice();for(let i=0;i<b.length;i++)b[i]=c[i]-.85*c[(i+pk)%b.length];let p=0,lp=0;const loss=Math.pow(.001,1/(f*1.35));for(let i=0;i<d.length;i++){const j=(p+1)%(n+1),k=(p+2)%(n+1);const v=b[p];const nx=(b[j]*(1-fr*.5)+b[p]*fr*.5);lp=.62*nx+.38*lp;d[i]=v*Math.min(1,i/40)*1.25;b[p]=lp*loss*1.002;p=j}});
  for(const m of notes(MEL.B))B['e'+m]=arr(1.9,(d,s)=>{const f=hz(m);for(let i=0;i<d.length;i++){const t=i/s;d[i]=(Math.sin(6.2832*f*t+2.2*Math.exp(-t*7)*Math.sin(6.2832*f*3.51*t))*Math.exp(-t*2.6)*.6+Math.sin(6.2832*f*.5*t)*Math.exp(-t*4)*.35)*Math.min(1,i/60)*Math.min(1,(d.length-i)/2000)}});
  for(const m of notes(MEL.C))B['f'+m]=arr(2.4,(d,s)=>{const f=hz(m);for(let i=0;i<d.length;i++){const t=i/s;let v=0;for(let k=1;k<7;k++)v+=Math.sin(6.2832*f*k*(1+.0004*k*k)*t+k)*Math.exp(-t*(1.5+k*.9))*[0,.7,.34,.16,.1,.05,.03][k];d[i]=v*(1-Math.exp(-t*160))*Math.min(1,(d.length-i)/4000)}});
  for(const S of'ABC')for(const c of'abcd')B['p'+S+c]=await off(2.3,2,x=>{const f=fl(x,'lowpass',S==='C'?900:1300,.8),g=gn(x);f.frequency.linearRampToValueAtTime(S==='C'?420:620,2.2);g.gain.setValueAtTime(0,0);g.gain.linearRampToValueAtTime(.11,.14);g.gain.setValueAtTime(.11,1.5);g.gain.linearRampToValueAtTime(0,2.25);for(const m of CH[S][c])for(const[dt,pn]of[[-7,-.7],[6,.7],[0,0]]){const o=x.createOscillator();o.type='sawtooth';o.frequency.value=hz(m+(m<52?12:0));o.detune.value=dt;const p=x.createStereoPanner?x.createStereoPanner():gn(x,1);if(p.pan)p.pan.value=pn;chain(o,p,f);o.start()}chain(f,fl(x,'highpass',170),g,x.destination)});
  return this}
 shot(b,t,v,{r=1,pan=0,bus=this.drum,rev=0,dly=0}={}){if(!b)return;const x=this.x,s=x.createBufferSource(),g=x.createGain();s.buffer=b;s.playbackRate.value=r;g.gain.value=v;s.connect(g);let n=g;if(pan&&x.createStereoPanner){n=x.createStereoPanner();n.pan.value=pan;g.connect(n)}n.connect(bus);if(rev){const q=x.createGain();q.gain.value=rev;n.connect(q);q.connect(this.rev)}if(dly){const q=x.createGain();q.gain.value=dly;n.connect(q);q.connect(this.dly)}s.start(t);return s}
 play(e,t){const B=this.B,v=e.v,a=e.i;
  if(a==='k'){this.shot(B.k,t,.7*v);const g=this.mus.gain;g.setTargetAtTime(1-.55*v,t,.004);g.setTargetAtTime(1,t+.07,.1);return}
  if(a==='b'){const f=hz(e.p),o=this.o.frequency,h=this.t.frequency,g=this.bg.gain,d=e.l*STEP;o.cancelScheduledValues(t);h.cancelScheduledValues(t);g.cancelScheduledValues(t);
   if(e.gl){const p=hz(this.last);o.setValueAtTime(p,t);o.exponentialRampToValueAtTime(f,t+.085);h.setValueAtTime(p*2,t);h.exponentialRampToValueAtTime(f*2,t+.085);g.setTargetAtTime(.85*v,t,.006)}
   else{o.setValueAtTime(f*2.1,t);o.exponentialRampToValueAtTime(f,t+.045);h.setValueAtTime(f*3,t);h.exponentialRampToValueAtTime(f*2,t+.045);g.setTargetAtTime(.95*v,t,.0025)}
   g.setTargetAtTime(.32*v,t+.05,.2);g.setTargetAtTime(0,t+d,.022);this.last=e.p;return}
  if(a==='s')return this.shot(B.s,t,1.15*v,{rev:.18*v,r:v<.4?1.08:1});
  if(a==='h')return this.shot(B.h,t,.95*v,{r:e.r||1,pan:.22});if(a==='o')return this.shot(B.o,t,.6*v,{pan:-.2});
  if(a==='n')return this.shot(B.n,t,.95*v,{pan:e.far?.55:-.32,rev:e.far?.5:.13,r:e.far?.9:1});if(a==='l')return this.shot(B.l,t,.62*v,{pan:.45,rev:.12});
  if(a==='q')return this.shot(B.q,t,.5*v,{pan:.35,rev:.3});if(a==='w')return this.shot(B.w,t,.9*v,{rev:.4});if(a==='x')return this.shot(B.x,t,.3*v,{rev:.1});if(a==='z')return this.shot(B.z,t,.3*v,{bus:this.mus});
  if(a==='y')return this.shot(B['y'+e.p],t,.8*v,{bus:this.mus,rev:.22,dly:.3,pan:-.12});if(a==='e')return this.shot(B['e'+e.p],t,.42*v,{bus:this.mus,rev:.32,dly:.22,pan:.16});if(a==='f')return this.shot(B['f'+e.p],t,.6*v,{bus:this.mus,rev:.34,dly:.12});
  if(a==='p')return this.shot(B['p'+e.c],t,1.0*v,{bus:this.mus,r:1,rev:.15})}
 hush(t){this.bg.gain.cancelScheduledValues(t);this.bg.gain.setTargetAtTime(0,t,.012)}
}

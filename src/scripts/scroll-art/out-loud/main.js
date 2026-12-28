// Out Loud: the player. The reader's scroll picks a slide; the beat cuts to it on the next eighth note, so every swipe lands on the one.
// Play lets the song turn the slides. The same clock runs the doors with the sound off.
import{SAY,END,FORM}from'./say.js';
import{STEP,CALL,BITS,MEL,score,Kit}from'./beat.js';
import{$,gl,calm,cl,ss,I,BIG,ONE,FAR,cache,fillSeq,WALL}from'./wall.js';
const T0={x:0,b:4,at:0,t:'',v:'title',m:{}},ALL=[T0,...SAY,END],LAST=ALL.length-1;
const secs=[...document.querySelectorAll('.ol-s')],plates=secs.map(s=>s.firstElementChild),lines=secs.map(s=>[...s.querySelectorAll('.ol-c')]),forms=[...document.querySelectorAll('#ol-form button')],root=document.documentElement,foot=$('.ol-foot'),nav=$('.ol-nav');
// When each phrase lands: spread over the slide by length, on the quarter note.
for(const s of ALL){const L=FORM[s.x]==='C'?14:16,c=s.t?s.t.split('/'):[],w=c.map(t=>t.split(' ').length+2.5),tot=w.reduce((a,b)=>a+b,0);let k=0;s.L=L;s.when=c.map((_,i)=>{const at=i?Math.max(i*4,Math.round(k/tot*s.b*L*.9/4)*4):0;k+=w[i];return at});s.txt=c}
let ctx=null,K=null,on=false,ride=false,cur=-1,want=0,bar=null,cut=null,seen=0,vq=[],answered=0,lastTap=0,taps=0;
let held=false,T=0;const now=()=>held?T:performance.now();
const clock=()=>on&&ctx?ctx.currentTime:now()/1000,late=()=>on&&ctx?(ctx.outputLatency||ctx.baseLatency||.01):0;
const say=(t,e)=>vq.push([t,e]);
function mk(i,b,t0){const s=ALL[i],F=FORM[s.x];let ev;
 if(s.v==='title')ev=b%2?[]:[...CALL.map(q=>({s:q,i:'n',v:.95})),{s:0,i:'one',v:1}];
 else if(s.v==='knock')ev=b===0&&!seen?CALL.map(q=>({s:q+4,i:'n',v:1})):b===2&&!answered&&!taps?BITS.map(q=>({s:q-8,i:'n',v:.95,far:1})):[];
 else{ev=score(F,s.at+b,s.m);ev.push({s:0,i:'one',v:1});
  if(s.cut!=null){const at=s.when[s.cut],stay=s.v==='quiet';ev=ev.filter(e=>{const q=b*s.L+e.s;if(q<at&&!seen)return true;if(!stay)return seen?true:q>=(s.b-1)*s.L+8&&e.i==='h';return e.i==='p'||(e.i==='n'&&e.v<.5)||(seen||b===s.b-1)&&(e.i==='y'||e.i==='e')&&(e.v*=.6)});
   if(!stay&&!seen){for(let k=0;k<7;k++){const q=at+k*k*.32;if(Math.floor(q/s.L)===b)ev.push({s:q%s.L,i:k%2?'l':'w',v:1-k*.08})}if(b===s.b-1)ev.push({s:0,i:'z',v:1})}}
  if(ride&&b===s.b-1&&ALL[i+1]&&ALL[i+1].x!==s.x&&!(s.cut!=null))ev.push({s:0,i:'z',v:.8})}
 if(!seen)s.when.forEach((q,c)=>{if(Math.floor(q/s.L)===b)ev.push({s:q%s.L,i:'say',c})});
 ev.sort((a,b)=>a.s-b.s);return{i,b,t0,ev,n:0,L:s.L}}
function start(i,t){const s=ALL[i],F=FORM[s.x];if(K&&on)K.hush(t);cut=null;seen=0;say(t,{i:'land',to:i});
 if(K&&on&&i&&i!==LAST){const p=ALL[cur];if(p&&p.x!==s.x)K.play({i:'w',v:.8},t);else K.play({i:'l',v:1},t)}
 cur=i;bar=mk(i,0,t)}
function tick(){const c=clock(),far=c+(document.hidden?0:.11);if(document.hidden&&!on)return;
 if(!bar||c-bar.t0>12)return start(want,c+.05);
 if(want!==cur&&cut===null&&!ride)cut=bar.t0+Math.ceil((c+.035-bar.t0)/(2*STEP))*2*STEP;
 for(let g=0;g<6;g++){
  while(bar.n<bar.ev.length){const e=bar.ev[bar.n],t=bar.t0+e.s*STEP;if(t>far||(cut!==null&&t>=cut-.001))break;if(K&&on&&e.i!=='say'&&e.i!=='one'&&t>c-.02)K.play(e,Math.max(t,c));say(t,e);bar.n++}
  const end=bar.t0+bar.L*STEP;
  if(cut!==null&&cut<=far&&cut<=end+.001){start(want,cut);continue}
  if(end>far)break;const s=ALL[bar.i];
  if(bar.b+1<s.b)bar=mk(bar.i,bar.b+1,end);
  else if(ride&&bar.i<LAST){want=bar.i+1;start(want,end)}
  else{if(ride)stop();seen=1;if(s.v==='knock')answered=1;bar=mk(bar.i,0,end)}}}
setInterval(()=>{if(!held)tick()},25);

/* The picture follows what has sounded. */
let lastF=0;
function loop(ms){const dt=Math.min(.034,(ms-lastF)/1000||.016);lastF=ms;tick();const c=clock()-late();vq.sort((a,b)=>a[0]-b[0]);
 while(vq.length&&vq[0][0]<=c){const[,e]=vq.shift();if(!('to' in e)&&e.i!=='say'&&c>0)WALL.hit&&WALL.hit(e.i,e.v,e.s);
  if(e.i==='land')land(e.to);else if(e.i==='say'){WALL.chunk&&WALL.chunk(e.c);lines[shown]?.[e.c]?.classList.add('on')}else if(e.i==='n'&&(ALL[shown].v==='knock'||ALL[shown].v==='title')){WALL.knock&&WALL.knock(e.far?FAR:ONE,.6);if(e.far&&e.s>3)setTimeout(()=>{answered=1;WALL.answer&&WALL.answer()},260)}}
 if(ride&&bar){const s=ALL[bar.i],left=bar.t0+(s.b-bar.b)*s.L*STEP-clock(),h=innerHeight;if(left<.6&&bar.i<LAST)scrollTo(0,secs[bar.i].offsetTop+(secs[bar.i+1].offsetTop-secs[bar.i].offsetTop)*ss(.6,.14,left));}
 const stp=bar?((bar.b%2)*bar.L+(c-bar.t0)/STEP):0;if(gl&&foot.getBoundingClientRect().top>1)WALL.frame(dt,stp);if(!held)requestAnimationFrame(loop)}
let shown=0;
function land(i){const s=ALL[i],F=FORM[s.x];shown=i;if(ride)scrollTo(0,secs[i].offsetTop);document.body.dataset.part=F;if(s.v==='seq')fillSeq(F,s.at,s.m);if(gl)WALL.land(s.v,F,plates[i].offsetHeight,i===0);lines[i].forEach(l=>l.classList.remove('on'));forms.forEach((b,x)=>b.setAttribute('aria-current',i>0&&x===s.x));if(i===LAST){answered=0;taps=0}}
const jump=i=>{const y=secs[i].offsetTop;root.classList.remove('glide');scrollTo({top:y,behavior:Math.abs(y-scrollY)>innerHeight*1.5||calm?'instant':'smooth'})};
addEventListener('scroll',()=>{if(ride)return;let b=0;secs.forEach((s,i)=>{if(s.offsetTop<=scrollY+innerHeight*.42)b=i});want=b;nav.classList.toggle('is-away',foot.getBoundingClientRect().top<innerHeight*.6)},{passive:true});
function play(){ride=true;root.classList.add('glide');$('#ol-ride').textContent='Pause';$('#ol-ride').setAttribute('aria-pressed',true);if(cur===LAST||cur<=0){want=1;scrollTo(0,secs[1].offsetTop);cut=null;start(1,clock()+.12)}}
function stop(){if(!ride)return;ride=false;$('#ol-ride').textContent='Play';$('#ol-ride').setAttribute('aria-pressed',false);want=cur;scrollTo(0,secs[cur].offsetTop);setTimeout(()=>root.classList.remove('glide'),60)}
async function sound(v){if(v===on)return;try{if(v){if(!ctx){if(navigator.audioSession)navigator.audioSession.type='playback';ctx=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});const r=ctx.resume();$('#ol-snd').textContent='Loading';K=await new Kit(ctx).load();await r}else await ctx.resume();const d=bar?now()/1000-bar.t0:0;on=true;vq=[];if(bar){const i=cur;seen=0;start(i<0?want:i,ctx.currentTime+.08)}}else{on=false;vq=[];await ctx.suspend();start(cur,now()/1000+.05)}}catch(e){console.warn(e);on=false;K=null;ctx=null}$('#ol-snd').textContent='Sound';$('#ol-snd').setAttribute('aria-pressed',on);$('#ol-snd').setAttribute('aria-label',on?'Sound is on':'Sound is off')}
$('#ol-go').onclick=async()=>{await sound(true);play()};$('#ol-hush').onclick=()=>{sound(false);jump(1)};
$('#ol-ride').onclick=async()=>{if(ride)return stop();if(!on&&cur<=0)await sound(true);play()};$('#ol-snd').onclick=()=>sound(!on);
forms.forEach(b=>b.onclick=()=>{const i=ALL.findIndex((s,k)=>k&&s.x==b.dataset.x);if(ride){want=i;scrollTo(0,secs[i].offsetTop);cut=null;start(i,clock()+.06)}else jump(i)});
for(const t of['wheel','touchmove'])addEventListener(t,()=>{if(ride)stop()},{passive:true});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target.closest('input,textarea,select,dialog,.ol-foot'))return;const k=e.key,d=k==='ArrowDown'||k==='PageDown'||k==='ArrowRight'?1:k==='ArrowUp'||k==='PageUp'||k==='ArrowLeft'?-1:0;if(d){const at=foot.getBoundingClientRect().top;if(at<innerHeight*.5&&!(d<0&&at>-8))return;e.preventDefault();stop();if(want+d>LAST)scrollTo({top:scrollY+at,behavior:calm?'instant':'smooth'});else jump(at<innerHeight*.5?LAST:cl(want+d,0,LAST))}else if(k===' '&&!e.target.closest('button,a')){e.preventDefault();$('#ol-ride').click()}});
document.addEventListener('visibilitychange',()=>{if(!ctx||!on)return;document.hidden?ctx.suspend():ctx.resume()});
// Knock on any door. On the last slide, stop knocking and something answers.
const rap=()=>{if(K&&on)K.play({i:'n',v:1},ctx.currentTime)};
secs.forEach(s=>s.addEventListener('pointerdown',e=>{if(e.target.closest('.ol-p'))return;WALL.tap&&WALL.tap(e.clientX,e.clientY);rap()}));
let quiet=0;$('#ol-kn').onclick=()=>{taps++;answered=0;WALL.shut&&WALL.shut();WALL.knock&&WALL.knock(ONE,.8);rap();clearTimeout(quiet);quiet=setTimeout(()=>{const t=clock()+.05;BITS.forEach((q,k)=>{const at=t+k*2*STEP;if(K&&on)K.play({i:'n',v:.95,far:1},at);setTimeout(()=>WALL.knock&&WALL.knock(FAR,.6),(50+k*2*STEP*1000))});setTimeout(()=>{answered=1;WALL.answer&&WALL.answer()},620)},1900)};
const go=()=>{for(const k in cache)delete cache[k];requestAnimationFrame(loop);if(gl){const q=SAY.map(s=>s.v);const warm=()=>{const w={ours:'OURS',both:'BOTH',stay:'STAY',hold:'HOLD',thisis:'THISIS',tell:'TELL',yours:'YOURS',outloud:'LOUD',nice:'HAHA',call:'CALL'}[q.shift()];if(w)I(w,BIG);if(q.length)setTimeout(warm,50)};setTimeout(warm,800)}};
(document.fonts?Promise.race([document.fonts.load('900 20px Archivo','OUT'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(go,go);
// For the share card and the previews (scripts/og-scrollies.mjs, scripts/reels/out-loud.mjs): stop the clock, cut to a picture, run it by hand.
window.__outloud={hold(){T=performance.now();held=true},go(v){want=ALL.findIndex(s=>s.v===v);scrollTo({top:secs[want].offsetTop,behavior:'instant'});start(want,clock())},step(n){for(let i=0;i<n;i++){T+=1000/60;loop(T)}},WALL};

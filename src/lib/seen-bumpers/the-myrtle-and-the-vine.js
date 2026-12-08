/* site: the bumpers' art (src/lib/seen-bumpers/the-myrtle-and-the-vine.js).
   Set into the page's own script by src/lib/seen.ts, just before its scroll
   loop, so each bumper is one more scene in the page's registry and is
   drawn with the page's own kit (voyS, twiceS and fifS are the stages the
   three big bumpers lead into). A bumper's scene takes its `p` from the
   scroll kit's `iw:bumper` event: every picture is a function of p, reads
   at any p in either direction, and is finished before the rest point.
   Under reduced motion the page draws on scroll only, and so do these. */
var BUMP={};
function bump(name,id,draw){ var s=scene(id,draw); BUMP[name]=s; return s; }
document.addEventListener('iw:bumper',function(e){ var s=BUMP[e.detail.name]; if(!s)return; s.p=e.detail.p; if(RM&&s.vis){ var f=fit(s.cv); s.draw(f[0],f[1],f[2],NOW,s); } });

/* ---------- into The crossing: the view pulls back from the quay under
   London until the whole Atlantic is in the frame. It ends on the first
   frame of the voyage's own stage. ---------- */
bump('the-crossing','#bmCrossCv',function(x,w,h,T,s){
  var e=ease(seg(s.p,.12,.68)), hz=h*.52, Z=lerp(2.6,1,e), i;
  var ax=w*.82, ay=hz, px0=lerp(w*.56,ax,e), py0=lerp(h*.5,ay,e);
  x.save(); x.translate(px0,py0); x.scale(Z,Z); x.translate(-ax,-ay);
  voyS.draw(x,w,h,T,{p:0});
  /* London up close: the lit town along the shore and the tavern under the
     lamp, which thin away to the one lamp the stage keeps. */
  var A=1-seg(e,.3,.78), lx=w*.9, ly=hz-h*.045;
  if(A>0){ x.globalAlpha=A; x.save(); x.translate(w*.845,ly+1); x.scale(.2,.2); skyline(x,w*.78,0,h*.2,5,'#120a14',true,T); spire(x,w*.1,0,h*.42,'#120a14'); x.restore();
    x.save(); x.translate(lx,ly+1); x.scale(.26,.26); tavern(x,0,0,Math.min(w*.3,150),h*.17,T,true); x.restore(); x.globalAlpha=1; }
  /* The tune goes aboard: notes leave the tavern and cross to the ship. */
  var sc=clamp(w/420,.8,1.3), sx=w*.75, sy=hz+h*.12-40*sc;
  for(i=0;i<6;i++){ var u=seg(e,.02+i*.07,.4+i*.07), m=1-u, qx=m*m*lx+2*m*u*((lx+sx)/2)+u*u*sx, qy=m*m*(ly-h*.03)+2*m*u*(hz-h*.2)+u*u*sy;
    note(x,qx+Math.sin(T*2+i)*1.2,qy+Math.cos(T*1.7+i)*1.2,.42,CANDLE,Math.sin(PI*u)); }
  for(i=0;i<3;i++){ var r=((T*.12+i/3)%1); note(x,lx+Math.sin(r*7+i)*3,ly-h*.035-r*h*.05,.34,CANDLE,Math.sin(PI*r)*.8*A*(1-seg(e,0,.25))); }
  x.restore();
});

/* ---------- into One tune, four coats: the sea, which the voyage drew
   from the melody, stills and stands up as the melody's ridge of hills. ---------- */
bump('sea-to-hills','#bmHillsCv',function(x,w,h,T,s){
  var e=ease(seg(s.p,.04,.92)), B=h*.93, Tp=h*.2, r, px, g;
  var Y=function(b){return lerp(B,Tp,(contAt(b)-60)/19)};
  if(e>0){ x.globalAlpha=e; g=x.createLinearGradient(0,Tp,0,B); g.addColorStop(0,hexA('#8a2f5c',.95)); g.addColorStop(1,'rgba(12,4,9,.9)'); x.fillStyle=g;
    x.beginPath(); x.moveTo(0,h); for(px=0;px<=w;px+=4)x.lineTo(px,lerp(h*.86,Y(px/w*TOTAL),e)); x.lineTo(w,h); x.closePath(); x.fill(); x.globalAlpha=1; }
  for(r=0;r<7;r++){ var wy=h*(.2+r*.105); x.strokeStyle='rgba('+Math.round(lerp(205,241,e))+','+Math.round(lerp(215,230,e))+','+Math.round(lerp(240,210,e))+','+lerp(.2+r*.05,.5,e)*(r===6?1:1-e*.85)+')'; x.lineWidth=lerp(1+r*.14,1.4,e); x.beginPath();
    for(px=0;px<=w;px+=4){ var y0=wy-(contAt(px/w*TOTAL*(.85-r*.08)+T*(.8+r*.45)+r*13)-69)*(.5+r*.17), yy=lerp(y0,Y(px/w*TOTAL),e); if(px)x.lineTo(px,yy); else x.moveTo(px,yy); } x.stroke(); }
});

/* ---------- into The same night, twice: one night over London, mirrored in
   the river; the reflection clears and it is Fort McHenry under the same
   sky. It ends on the first frame of the stage. ---------- */
bump('the-same-night','#bmTwiceCv',function(x,w,h,T,s){
  twiceS.draw(x,w,h,T,{p:0});
  var a=1-ease(seg(s.p,.2,.68)); if(a<=0)return;
  var hb=h/2, d=s.cv.width/w, src=hb-26, yy;
  x.save(); x.beginPath(); x.rect(0,hb+1,w,hb); x.clip();
  x.globalAlpha=a; x.fillStyle='#090c20'; x.fillRect(0,hb,w,hb);
  for(yy=0;yy<hb*.66;yy+=3){ var sy=Math.max(0,src-3-yy), dx=Math.sin(yy/9+T*1.6)*(1.2+yy*.03);
    x.globalAlpha=a*.72*(1-yy/(hb*.66)); x.drawImage(s.cv,0,sy*d,w*d,3*d,dx,hb+yy,w,3.5); }
  x.globalAlpha=a; for(yy=0;yy<5;yy++){ x.strokeStyle='rgba(205,215,240,'+(.1+yy*.03)+')'; x.lineWidth=1; x.beginPath(); for(var px=0;px<=w;px+=6){ var ry=hb+12+yy*hb*.18+Math.sin(px/34+T*.7+yy*2)*2; if(px)x.lineTo(px,ry); else x.moveTo(px,ry); } x.stroke(); }
  x.restore();
});

/* ---------- into Fifteen: the company the last chorus joined hand in hand
   stands as a ring of fifteen lights; the garland lets go, six rise and
   nine settle, and the roll is ready to be called. It ends on the first
   frame of the stage. ---------- */
bump('fifteen','#bmFifCv',function(x,w,h,T,s){
  var e=ease(seg(s.p,.16,.58)), L=seg(s.p,.58,.68), G=1-seg(e,.02,.4), i, a, pts=[];
  fifS.draw(x,w,h,T,{p:0});
  if(L>=1)return;
  x.globalAlpha=1-L; x.fillStyle=BG; x.fillRect(0,0,w,h); x.globalAlpha=1;
  var cx=w/2, cy=h*.5, Rg=Math.min(w*.4,h*.4), spx=w*.3, spy=h*.088;
  for(i=0;i<15;i++){ var hm; if(i<6)hm=[w*(.2+.3*(i%3)),h*(i<3?.13:.36)]; else{ var j=i-6; hm=[w*.5+((j%3)-1)*spx,h*.75+(Math.floor(j/3)-1)*spy]; }
    a=-PI/2+(i+.5)/15*TAU+T*.05; pts.push([lerp(cx+Math.cos(a)*Rg,hm[0],e),lerp(cy+Math.sin(a)*Rg*.92,hm[1],e)]); }
  if(G>0){ x.globalAlpha=G*.85; x.strokeStyle=CANDLE; x.lineWidth=1.6; x.beginPath();
    for(i=0;i<=15;i++){ var q=pts[i%15], o=pts[(i+14)%15]; if(i)x.quadraticCurveTo((o[0]+q[0])/2+(cx-(o[0]+q[0])/2)*-.06,(o[1]+q[1])/2+(cy-(o[1]+q[1])/2)*-.06,q[0],q[1]); else x.moveTo(q[0],q[1]); } x.stroke();
    for(i=0;i<15;i++){ var q2=pts[i], n2=pts[(i+1)%15], mx=(q2[0]+n2[0])/2, my=(q2[1]+n2[1])/2, tg=Math.atan2(n2[1]-q2[1],n2[0]-q2[0]), sw=Math.sin(T*1.5+i)*.08;
      leaf(x,mx,my,tg+.8+sw,11,3.6,i%2?MYRTLE:VINE); leaf(x,mx,my,tg+PI-.8+sw,11,3.6,i%2?MYRTLE2:'#8a5ab0'); }
    x.globalAlpha=1; }
  for(i=0;i<15;i++){ x.globalAlpha=(1-L)*(i<6?1:lerp(1,.35,e)); glowAt(x,CANDLE,pts[i][0],pts[i][1],26,.6); x.fillStyle=CANDLE; star(x,pts[i][0],pts[i][1],lerp(7.5,i<6?8:6.5,e)); }
  x.globalAlpha=1;
});


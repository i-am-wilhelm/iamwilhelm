/**
 * The mark in water: a gold M standing on the horizon, its reflection the W.
 *
 * A small WebGL picture, drawn off the page and laid into the Foyer's eye by
 * ./rotunda (which keeps the dome, the bronze band and the smoke). The waves
 * are a sum of sharpened sines in perspective; what the water shows is the
 * sky and the letter looked up through the wave's slope, so the W bends the
 * way a reflection does. Touches and a slow drip leave rings.
 *
 * The letter is Cormorant Garamond Bold, self-hosted, set once into a
 * texture: red is its shape, green its rounded height, which the shader
 * turns into the lit gold bevel.
 *
 * Returns null where WebGL is missing or its context is lost: ./rotunda then
 * draws the mark as it did before.
 */
const FONT_URL = '/fonts/cormorant-garamond-latin-700-normal.woff2';
/** The letter's height in the shader's units. */
const CAP = 0.615;

const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FS = /* glsl */ `
precision highp float;
uniform vec2 R; uniform vec3 EYE; uniform float T, DAY; uniform sampler2D L; uniform vec4 D[6];
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }
vec3 goldEnv(float y){ vec3 c=mix(vec3(.16,.075,.02),vec3(.74,.49,.14),smoothstep(-.7,.05,y)); c=mix(c,vec3(1.,.93,.62),smoothstep(.05,.38,y)); return mix(c,vec3(.84,.60,.22),smoothstep(.45,.95,y)); }
vec4 letter(vec2 p){
  vec2 u=p*.5+.5; if(u.x<0.||u.x>1.||u.y<0.||u.y>1.) return vec4(0);
  float e=1./256.; vec2 t=texture2D(L,u).rg;
  float gx=texture2D(L,u+vec2(e,0)).g-texture2D(L,u-vec2(e,0)).g, gy=texture2D(L,u+vec2(0,e)).g-texture2D(L,u-vec2(0,e)).g;
  vec2 n=-vec2(gx,gy)*5.5; float y=n.y*.75-n.x*.35+.12+p.y*.22+.16*sin(T*.55+p.x*2.2)+(fbm(p*vec2(9.,40.))-.5)*.10;
  return vec4(goldEnv(y)*1.08,t.r);
}
vec3 sky(vec2 p, bool refl){
  float y=max(p.y,0.);
  vec3 n=mix(vec3(.085,.115,.165),vec3(.020,.036,.066),smoothstep(0.,.85,y));
  float c=fbm(p*vec2(1.7,3.2)+vec2(T*.012,3.)); n+=vec3(.10,.07,.16)*pow(c,2.6)*1.5+vec3(.02,.10,.11)*pow(fbm(p*2.4+9.),3.)*1.6;
  n+=vec3(1.,.62,.26)*exp(-y*9.)*.34*(.55+.45*exp(-p.x*p.x*2.));
  if(!refl){ vec2 g=p*46.; vec2 i=floor(g); float s=h1(i); vec2 o=fract(g)-.5-.3*(vec2(h1(i+3.),h1(i+7.))-.5);
    n+=vec3(1.,.95,.85)*step(.955,s)*smoothstep(.16,.0,length(o))*(.55+.45*sin(T*(1.+s*2.)+s*90.))*smoothstep(.04,.25,y); }
  vec3 d=mix(vec3(.98,.90,.74),vec3(.50,.67,.80),smoothstep(0.,.95,y)); float cl=smoothstep(.45,.8,fbm(p*vec2(1.6,4.2)+vec2(T*.016,1.))); d=mix(d,vec3(1.,.97,.90),cl*.75); d+=vec3(.25,.16,.04)*exp(-y*7.);
  vec3 col=mix(n,d,DAY);
  vec4 l=letter(p); return mix(col,l.rgb,l.a);
}
float wave(vec2 q){
  float a=1.,f=1.,s=0.,w=0.,sp=.9; float ang=.3;
  for(int i=0;i<14;i++){ vec2 d=vec2(sin(ang),cos(ang)); float x=dot(d,q)*f+T*sp; float e=exp(sin(x)-1.); q-=d*e*cos(x)*a*.32; s+=e*a; w+=a; a*=.80; f*=1.19; sp*=1.07; ang+=2.37; }
  return s/w;
}
float rings(vec2 p){ float s=0.; for(int i=0;i<6;i++){ float a=T-D[i].z; if(a>0.&&a<5.){ vec2 q=(p-D[i].xy)*vec2(1.,2.6); float r=length(q)-a*.22; s+=sin(r*70.)*exp(-r*r*260.)*exp(-a*.9)*D[i].w; } } return s; }
void main(){
  /* p: the waterline is y=0, the eye is a circle at EYE.xy of radius EYE.z, one unit is the letter's height / 0.615 */
  vec2 p=((gl_FragCoord.xy/R)*2.-1.)*EYE.z+EYE.xy; float rr=length(p-EYE.xy)/EYE.z; vec3 col;
  if(p.y>0.) col=sky(p,false);
  else {
    float d=-p.y, z=1./(d*1.15+.055); vec2 q=vec2(p.x*z*2.7,z*3.7); float e=.03+z*.008;
    float h=wave(q), hx=wave(q+vec2(e,0))-h, hy=wave(q+vec2(0,e))-h; vec2 n=vec2(hx,hy)/e;
    vec2 ee=vec2(.004,0); float r0=rings(p); n+=vec2(rings(p+ee)-r0,rings(p+ee.yx)-r0)*.055/.004*.35;
    float far=smoothstep(.0,.35,d); n*=mix(.30,.92,far);
    vec2 s=vec2(p.x+n.x*(.020+.075*d), d*1.0+n.y*(.030+.12*d)); s.y=abs(s.y);
    vec3 re=sky(s,true); float F=.10+.90*pow(1.-clamp(d*.72+abs(n.y)*.22,0.,1.),2.4);
    vec3 deep=mix(mix(vec3(.022,.066,.088),vec3(.008,.024,.040),smoothstep(0.,1.,d)),mix(vec3(.24,.45,.52),vec3(.07,.21,.29),smoothstep(0.,1.,d)),DAY);
    deep+=mix(vec3(.02,.09,.10),vec3(.22,.36,.34),DAY)*smoothstep(.50,.80,h)*.55*(1.-d*.4);
    float la=letter(vec2(s.x,s.y)).a; col=mix(deep,re,clamp(F+la*.80*(1.-d*.45),0.,1.));
    float gl=pow(clamp(1.-abs(n.y*1.0+.30-d*.35)*1.6,0.,1.),16.)*exp(-pow(p.x+n.x*.25,2.)*mix(9.,5.,DAY)/(.12+d*.9));
    col+=mix(vec3(1.,.72,.34),vec3(1.,.96,.84),DAY)*gl*(.75*exp(-d*1.4));
    col+=vec3(1.,.8,.5)*max(r0,0.)*.10;
  }
  float hz=exp(-abs(p.y)*170.)+.35*exp(-abs(p.y)*26.); col+=mix(vec3(1.,.80,.48),vec3(1.,.95,.80),DAY)*hz*.85*(.35+.65*exp(-p.x*p.x*1.6))*mix(1.,.6,DAY);
  col*=1.-.42*smoothstep(.78,1.0,rr)*mix(1.,.45,DAY);
  gl_FragColor=vec4(col,1.);
}`;

export type MwFrame = {
  /** The eye, in CSS pixels of the stage. */
  cx: number; cy: number; r: number;
  /** The waterline and the letter's height, in the same pixels. */
  wl: number; cap: number;
  night: boolean; t: number; dpr: number; still: boolean;
};

export function makeMwWater(onReady: () => void) {
  const cv = document.createElement('canvas');
  let gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const sh = (g: WebGLRenderingContext, type: number, src: string) => {
    const s = g.createShader(type)!; g.shaderSource(s, src); g.compileShader(s); return s;
  };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['R', 'EYE', 'T', 'DAY', 'D'].map((k) => [k, gl!.getUniformLocation(pr, k)]));
  cv.addEventListener('webglcontextlost', () => { gl = null; onReady(); });

  let ready = false;
  const ink = () => {
    if (!gl) return;
    const c = document.createElement('canvas'); c.width = c.height = 1024;
    const x = c.getContext('2d')!;
    const put = (col: string) => { x.fillStyle = col; x.font = '700 500px "MW Cormorant"'; x.textAlign = 'center'; x.fillText('M', 512, 513); };
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.globalCompositeOperation = 'lighter';
    put('#f00');
    /* the rounded height: two soft copies, cast as shadows of a letter set off the canvas (Safari has no canvas filter) */
    const soft = (sigma: number, col: string) => { x.save(); x.shadowColor = col; x.shadowBlur = sigma * 2; x.shadowOffsetX = 3000; x.translate(-3000, 0); put('#000'); x.restore(); };
    soft(7, '#080'); soft(16, '#070');
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    ready = true; onReady();
  };
  new FontFace('MW Cormorant', `url(${FONT_URL})`, { weight: '700' }).load().then((f) => { document.fonts.add(f); ink(); }).catch(() => {});

  const drops = new Float32Array(24).fill(-99);
  let di = 0, last: MwFrame | null = null, day = -1, drip = 0, stirred = 0;
  const unit = (f: MwFrame) => f.cap / CAP;
  const ring = (x: number, y: number, k: number, t: number) => { drops.set([x, y, t, k], (di++ % 6) * 4); };

  return {
    /** A touch at (x, y), in the stage's pixels: a ring if it lands on the water. */
    touch(x: number, y: number, strength: number) {
      if (!last || last.still || y <= last.wl || Math.hypot(x - last.cx, y - last.cy) > last.r) return;
      if (strength < 1 && last.t - stirred < 0.14) return;
      stirred = last.t; ring((x - last.cx) / unit(last), (last.wl - y) / unit(last), strength, last.t);
    },
    /** The eye's square, painted; null until the letter is set, or if WebGL has gone. */
    paint(f: MwFrame) {
      if (!gl || !ready) return null;
      last = f;
      const px = Math.max(64, Math.min(1100, Math.round(f.r * 2 * f.dpr)));
      if (cv.width !== px) cv.width = cv.height = px;
      const goal = f.night ? 0 : 1;
      day = day < 0 || f.still ? goal : day + (goal - day) * 0.09;
      if (!f.still && f.t - drip > 6) { drip = f.t; ring(Math.sin(f.t * 7.3) * 0.55, -0.28 - 0.3 * Math.abs(Math.sin(f.t * 3.1)), 0.8, f.t); }
      const k = unit(f);
      gl.viewport(0, 0, px, px);
      gl.uniform2f(u.R, px, px); gl.uniform3f(u.EYE, 0, (f.wl - f.cy) / k, f.r / k);
      gl.uniform1f(u.T, f.still ? 6 : 6 + f.t); gl.uniform1f(u.DAY, day);
      const d = drops.slice(); for (let i = 2; i < 24; i += 4) d[i] += 6;
      gl.uniform4fv(u.D, d);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return cv;
    },
  };
}

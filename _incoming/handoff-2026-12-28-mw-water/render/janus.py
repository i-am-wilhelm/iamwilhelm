import json,numpy as np,cv2,sys
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
from svgelements import Path
J=json.load(open('/tmp/janus.json')); N=1440; K=N/240
def subs(d):
    out=[]
    for s in Path(d).as_subpaths():
        p=[]
        for g in Path(s):
            k=type(g).__name__
            if k=='Move': continue
            n=1 if k in('Line','Close') else 14
            for i in range(n+1): q=g.point(i/n); p.append((q.x,q.y))
        if len(p)>1: out.append(np.array(p,float))
    return out
def draw(im,d,w,mir=False,v=1.0):
    t=np.zeros((N,N),np.uint8)
    for p in subs(d):
        if mir: p=p.copy(); p[:,0]=240-p[:,0]
        cv2.polylines(t,[np.round(p*K*16).astype(np.int32)],False,255,max(1,int(w*K)),cv2.LINE_AA,4)
    return np.maximum(im,t/255.*v)
Z=lambda:np.zeros((N,N))
def fill(polys):
    t=np.zeros((N,N),np.uint8); cv2.fillPoly(t,[np.round(np.array(p)*K*16).astype(np.int32) for p in polys],255,cv2.LINE_AA,4); return t/255.
def chain(*ds): return np.concatenate([np.concatenate(subs(d)) for d in ds])
def rnd(m,r): d=edt(m>.5)/K; x=np.clip(d/r,0,1); return np.sqrt(1-(1-x)**2)
def curls_ridge(ds,w,mir): 
    b=Z(); 
    for d in ds: b=draw(b,d,w,mir)
    return gf(b,1.6)
def obverse():
    F,E,Y,S=(J[k] for k in('FACE','ELDER','YOUTH','SHARED'))
    h=Z()
    for mir in(False,True):
        b=chain(F['brow']); prof=chain(Y['profile']) if not mir else chain(E['lip'].split('M174.5')[0],E['beard'])
        # skull: from the crown over to the brow, down the profile, back along the neck to the middle
        skull=[(120,44.5),(126,44.8),(132,46),(138,48.5),(143.5,52),(148.5,56.3),(152,60)]
        poly=skull+list(map(tuple,b))+list(map(tuple,prof))+([(153,204),(120,210)] if not mir else [(143,160),(150,186),(153,204),(120,210)])
        p=np.array(poly); 
        if mir: p[:,0]=240-p[:,0]
        m=fill([p]); 
        if mir:
            be=chain(E['beard']); be=np.concatenate([be,[[146,120],[172,134]]]); be[:,0]=240-be[:,0]; m=np.maximum(m,fill([be])); nk=np.array([(140,150),(153,204),(120,210),(120,120)],float); nk[:,0]=240-nk[:,0]; m=np.maximum(m,fill([nk]))
        h=np.maximum(h,m)
    m=h; body=rnd(m,17)*1.0+rnd(m,40)*.55; H=gf(body,3)*(m>.02)*1.0
    H=gf(H,2)
    for mir in(False,True):
        H+= .30*curls_ridge([F['hair']],3.4,mir)*(1) - .10*curls_ridge([F['hair']],1.0,mir)
        H-= .20*gf(draw(Z(),F['hair'],1.1,mir),1.2)
        lv=Z()
        for p in subs(F['laurel']):
            q=p.copy(); 
            if mir: q[:,0]=240-q[:,0]
            lv=np.maximum(lv,fill([q]))
        H=np.maximum(H,H+.42*gf(rnd(lv,2.2),1.5)) - .16*gf(draw(Z(),F['laurel'],.6,mir),1)
        ey=[p for p in subs(F['eye'])][0].copy(); 
        if mir: ey[:,0]=240-ey[:,0]
        ball=fill([ey]); c=ey.mean(0); yy,xx=np.mgrid[0:N,0:N]/K
        sock=np.exp(-(((xx-c[0])/11)**2+((yy-c[1])/7)**2)); H-=.24*sock; H+=.34*gf(rnd(ball,2.2),1.5)
        H-=.30*np.exp(-(((xx-c[0]-(1.2 if not mir else -1.2))/1.3)**2+((yy-c[1])/1.3)**2))
        H+=.22*gf(draw(Z(),F['eye'],1.3,mir),1.2)
        H-=.24*gf(draw(Z(),F['nostril'],1.0,mir),1.3)
        H+=.24*gf(draw(Z(),F['ear'],2.2,mir),2.4)
        ck=(160,122) if not mir else (80,122); H+=.16*np.exp(-(((xx-ck[0])/9)**2+((yy-ck[1])/10)**2))
    H-=.26*gf(draw(Z(),Y['lips'],1.1),1.4); H-=.14*gf(draw(Z(),Y['jaw'],2.2),5)
    for d,w,v in((E['beard'],4.6,.34),(E['beardCurls'],4.0,.30),(E['moustache'],3.2,.30)):
        H+=v*gf(draw(Z(),d,w,True),2.2); H-=.22*gf(draw(Z(),d,1.0,True),1.1)
    H-=.12*gf(draw(Z(),S['seam'],1.6),3); H+=.16*gf(draw(Z(),S['crown'],2.2),2); H+=.22*gf(draw(Z(),S['bust'],2.2),2)
    return H
def reverse():
    P=J['PROW']; H=Z()
    ps=subs(P['hull']); m=fill([np.concatenate([[[52,104],[148,104],[160,102],[168,96],[172,85]],ps[3],ps[4],ps[5],[[52,151]]])]); m=np.maximum(m,fill([ps[2]])*0)
    H=.95*gf(rnd(m,12),2)+.3*gf(rnd(m,34),4)
    for k,w,v in(('hull',2.4,.40),('deck',2.0,.30),('eye',1.8,.34),('value',4.2,.85),('sea',2.4,.45)): H+=v*gf(draw(Z(),P[k],w),1.6)
    return H
def rim(H):
    yy,xx=np.mgrid[0:N,0:N]/K; r=np.hypot(xx-120,yy-120)
    H=H*(r<98)
    H=H+ .06*np.clip(1-(r/98)**2,0,1)*-1
    a=np.arctan2(yy-120,xx-120); beads=np.maximum(0,1-(((r-101.5)/1.9)**2+((((a*101.5/(2*np.pi*101.5/132))%1)-.5)*(2*np.pi*101.5/132)/1.9)**2)); H+=.9*np.sqrt(beads)
    t=draw(Z(),J['RIM']['ticks'],.75); H+=.42*gf(t,.9)
    e=np.clip((r-112.2)/1.6,0,1)*np.clip((119-r)/2.2,0,1); H+=1.15*np.sqrt(e)
    return H
for n,f in(('obverse',obverse),('reverse',reverse)):
    H=rim(f()); np.save(f'/tmp/{n}.npy',cv2.resize(H.astype(np.float32),(960,960),interpolation=cv2.INTER_AREA)); cv2.imwrite(f'/tmp/{n}.png',np.clip(H/H.max()*255,0,255).astype(np.uint8))

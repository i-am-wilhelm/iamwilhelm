import sys,re; sys.path.insert(0,'/home/claude/r')
from kit import *
src=open('/home/claude/canvas/project/Wheel.dc.html').read()
def js(block):
    out=[]
    for l in block.split('\n'):
        l=l.strip().rstrip(',').rstrip(';').rstrip(']').lstrip('[')
        if not l: continue
        e=re.sub(r'O\(([^)]*)\)',lambda m:repr(O(*[float(x) for x in m.group(1).split(',')])),l); out.append(e)
    return out
Z=[eval(x) for x in js(re.search(r'const Z = \[\n(.*?)\];',src,re.S).group(1))]
Pl=[eval('['+x+']') for x in js(re.search(r'const P = \[\n(.*?)\]\];',src,re.S).group(1))]
def marble(day):
    if day: return mat('mb',(.7,.62,.5),0,.5,.35,14,(1,.5,1),[(.28,(.40,.30,.19)),(.45,(.70,.58,.42)),(.6,(.80,.71,.56)),(.8,(.66,.55,.41))],1.5,dist=1.2)
    return mat('mb',(.2,.24,.32),0,.38,.3,14,(1,.5,1),[(.3,(.055,.07,.105)),(.47,(.16,.20,.28)),(.525,(.25,.29,.37)),(.57,(.16,.20,.28)),(.8,(.10,.13,.19))],1.3,coat=.25,dist=1.6)
def column(day):
    reset(340,1300,100,96,-.35 if not day else -.15,day); m=marble(day)
    H=10.2; F=20
    def f(u,v):
        a=u*2*math.pi; y=-H/2+v*H; R=1.0*(1-.13*v-.03*math.sin(math.pi*v)*-1)
        e=min(v,1-v)*H; k=min(1,max(0,(e-.12)/.35)); k=math.sqrt(1-(1-k)**2)
        c=abs(math.sin(a*F/2)); R*=1-.19*k*(c**.7)
        return (R*math.sin(a),y,R*math.cos(a))
    grid(f,F*24,120,m,True)
    def lat(prof):
        P=[]
        for a,b in zip(prof,prof[1:]): P+=[(a[0]+(b[0]-a[0])*t/4,a[1]+(b[1]-a[1])*t/4) for t in range(4)]
        P.append(prof[-1]); grid(lambda u,v:(P[round(v*(len(P)-1))][0]*math.sin(u*6.28319),P[round(v*(len(P)-1))][1],P[round(v*(len(P)-1))][0]*math.cos(u*6.28319)),160,len(P),m,True)
    tor=lambda y,h,r,b:[(r+b*math.sin(math.pi*i/10),y+h*i/10) for i in range(11)]
    t=H/2; lat(tor(-t-.42,.42,1.12,.2)); lat(tor(-t-.02,.18,1.0,.1))
    lat([(.88,t-.1),(.93,t),(.88,t+.02)]+tor(t+.03,.12,.9,.07)); lat([(.9,t+.14)]+[(.9+.42*math.sin(math.pi/2*i/8),t+.16+.34*i/8) for i in range(9)]+[(1.2,t+.52)])
    box(2.84,.36,2.84,(0,t+.7,0),m,.04); box(2.84,.44,2.84,(0,-t-.62,0),m,.05)
    light((-8,5,6),3,1500,(1,.86,.62) if not day else (1,.95,.84)); light((7,2,2.5),3,420,(.55,.72,1)); light((0,-7,5),3,60,(1,.75,.45)); render('column_'+('day' if day else 'night'))
def beam(day):
    reset(2880,150,100,64,.1,day); m=marble(day)
    for y,h,d in((.42,.5,1.2),(-.02,.36,.8),(-.42,.42,1.5)):
        x=-15
        while x<15: w=3.1; box(w-.012,h-.012,d,(x+w/2,y,0),m,.045); x+=w
    keys(1.5,9); light((-9,6,6),5,900,(1,.85,.6)); render('beam_'+('day' if day else 'night'))
def wood():
    reset(2264,176,100,80,-.45)
    w=mat('w',(.2,.1,.05),0,.33,.22,26,(.10,1.5,1),[(.22,(.035,.015,.007)),(.42,(.13,.055,.022)),(.52,(.20,.09,.036)),(.62,(.105,.043,.017)),(.8,(.25,.115,.048))],3.0,coat=.5,dist=2.6)
    box(22.62,1.74,.6,(0,0,-.2),w,.05); box(22.2,1.36,.3,(0,0,.17),w,.09,5); 
    light((-7,8,7),5,1500,(1,.88,.68)); light((9,5,6),4,700,(1,.9,.75)); light((0,3,12),6,120); render('drawer')
def pull():
    reset(320,170,100,128,.05); g=gold()
    def f(u,v):
        a=math.pi+u*math.pi; b=v*math.pi/2
        return (1.12*math.cos(a)*math.cos(b*.98),.42+.92*math.sin(a)*math.cos(b*.98)*1.0, .62*math.sin(b)**.9)
    o=grid(f,90,40,g); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.05
    stroke('M0.8 0H23.2',.1,(0,.42+1.2-1.2,.60),g,.0,1) if 0 else None
    # rolled lip along the open top edge
    cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.05; cu.bevel_resolution=4; sp=cu.splines.new('POLY'); sp.points.add(40)
    for i,p in enumerate(sp.points): t=i/40*math.pi; p.co=(-1.12*math.cos(t),.42,.62*math.sin(t)**.9,1)
    ob=bpy.data.objects.new('l',cu); bpy.context.scene.collection.objects.link(ob); cu.materials.append(g)
    for s in(-1,1):
        box(.34,.3,.07,(s*1.24,.33,.035),g,.03); lathez([(.075,.07),(.07,.11),(.0,.125)],goldlit(),40,(s*1.29,.33,0))
    keys(1.2,6); render('pull')
def holder():
    reset(660,150,100,96,0); g=gold()
    p=mat('p',(.86,.78,.62),0,.8,.12,40,ramp=[(.3,(.78,.68,.50)),(.7,(.90,.83,.68))],rscale=1.2)
    box(6.1,1.05,.04,(0,.05,.03),p,.005)
    for y in(.62,-.52): box(6.3,.13,.2,(0,y,.1),g,.05,4)
    for x in(-3.1,3.1): box(.13,1.27,.2,(x,.05,.1),g,.05,4)
    for x in(-2.96,2.96):
        for y in(.49,-.39): pass
    keys(1.05,7); render('holder')
def plate(name,m,edge):
    reset(720,240,100,110,.1); 
    box(7.16,2.36,.3,(0,0,0),edge,.10,5); box(6.84,2.04,.12,(0,0,.17),m,.05,4)
    keys(1.15,7); render(name)
def medals(dead):
    reset(1100,440,100,110,.12); 
    if dead: g=mat('s',(.36,.50,.62),1,.27,.12,9,roughvar=.1); l=mat('sl',(.85,.94,1),.7,.2); next(x for x in l.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Color'].default_value=(.7,.88,1,1); next(x for x in l.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Emission Strength'].default_value=.45
    else: g=gold(); l=goldlit()
    fld=mat('fld',(.045,.018,.005) if not dead else (.008,.022,.04),.6,.42,.25,8,roughvar=.12)
    for i,(n,_,d) in enumerate(Pl):
        x=-4.4+(i%5)*2.2; y=1.1-(i//5)*2.2
        pr=[(0,.10),(.55,.115),(.78,.15),(.81,.17),(.83,.27),(.87,.31),(.94,.31),(.985,.27),(1.0,.18),(1.0,0)]
        lathez(pr[:3],fld,200,(x,y,0)); lathez(pr[2:],g,200,(x,y,0))
        for k in range(48): 
            a=k/48*2*math.pi; bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.028,location=(x+.76*math.cos(a),y+.76*math.sin(a),.17)); bpy.context.object.data.materials.append(l)
        stroke(d,.053,(x,y,.155),l,.088,1.0)
    keys(1.15,6.5); render('medals_'+('silver' if dead else 'gold'))
def ring(day):
    reset(1480,1480,148,90,.15,day); b=mat('band',(.03,.015,.006),.65,.45,.35,5,ramp=[(.3,(.014,.007,.003) if not day else (.075,.032,.009)),(.55,(.042,.021,.008) if not day else (.15,.068,.018)),(.78,(.028,.019,.010) if not day else (.11,.052,.016))],rscale=2.2,roughvar=.12); g=gold(); l=goldlit(); steel=mat('st',(.30,.38,.50) if not day else (.80,.68,.46),1,.3,.1,8)
    k=.01; ASC=48.333
    lathez([(3.74,.02),(4.46,.02)],b,360)
    lathez([(4.40,.02),(4.41,.16),(4.45,.22),(4.52,.24),(4.58,.20),(4.62,.10),(4.62,-.1)],g,360)
    lathez([(3.80,.02),(3.79,.14),(3.76,.18),(3.70,.18),(3.67,.12)],g,360)
    lathez([(3.68,.12),(3.62,.10),(3.55,-.02),(3.50,-.22),(3.50,-.4)],steel,360)
    A=lambda lon: math.radians(180+lon-ASC)
    for i in range(12):
        a=A(i*30); o=box(.62,.045,.12,(4.1*math.cos(a),4.1*math.sin(a),.07),g,.015); o.rotation_euler=(0,0,a)
        a=A(i*30+15); stroke(Z[i],.0245,(4.06*math.cos(a),4.06*math.sin(a),.10),l,.045,1.2)
    for i in range(72):
        if i%6==0: continue
        a=A(i*5); L=.15 if i%2==0 else .09; r=4.39-L/2; o=box(L,.022,.07,(r*math.cos(a),r*math.sin(a),.045),g,.006,2); o.rotation_euler=(0,0,a)
    keys(1.15,9); render('ring_'+('day' if day else 'night'))
def frame():
    reset(1000,1000,100,96,0); g=gold(); 
    prof=[(5.0,0),(5.0,.35),(4.93,.5),(4.80,.56),(4.70,.50),(4.66,.36),(4.60,.34),(4.42,.30),(4.28,.40),(4.18,.46),(4.10,.40),(4.06,.2),(4.0,.16),(4.0,0)]
    P=[]
    for a,b in zip(prof,prof[1:]): P+=[(a[0]+(b[0]-a[0])*t/3,a[1]+(b[1]-a[1])*t/3) for t in range(3)]
    for q in range(4):
        def f(u,v,q=q):
            r,z=P[round(v*(len(P)-1))]; x=(u*2-1)*r; a=q*math.pi/2; return (x*math.cos(a)-r*math.sin(a),x*math.sin(a)+r*math.cos(a),z)
        o=grid(f,60,len(P),g)
    l=goldlit()
    for q in range(4):
        for i in range(47):
            x=-4.5+i*9/47+.09; a=q*math.pi/2; r=4.51; bpy.ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,radius=.075,location=(x*math.cos(a)-r*math.sin(a),x*math.sin(a)+r*math.cos(a),.33)); bpy.context.object.data.materials.append(l)
            for p in bpy.context.object.data.polygons: p.use_smooth=True
    keys(1.0,9); render('frame')
def wall(day):
    reset(1440,1000,100,48,-.1,day,False)
    m=mat('wl',(.1,.1,.1),0,.8,.55,7,ramp=[(.25,(.020,.024,.034) if not day else (.60,.52,.40)),(.5,(.042,.050,.068) if not day else (.76,.69,.57)),(.75,(.030,.036,.05) if not day else (.68,.60,.47))],rscale=1.6,detail=9)
    dk=mat('jt',(.006,.007,.01) if not day else (.36,.29,.2),0,.9); box(16,12,.1,(0,0,-.2),dk,0)
    random.seed(4); y=-5.4; r=0
    while y<5.6:
        x=-8.6+(r%2)*.9
        while x<8: w=1.86; o=box(w-.035,1.165,.4,(x+w/2,y+.6,random.uniform(-.03,.02)),m,.045); o.rotation_euler=(random.uniform(-.006,.006),random.uniform(-.006,.006),0); x+=w
        y+=1.2; r+=1
    light((-7,9,5),4,900 if not day else 1100,(1,.84,.6)); light((8,6,6),4,420,(.6,.75,1)); light((0,0,14),8,380); render('wall_'+('day' if day else 'night'))
def arch(day):
    reset(1160,1320,100,110,.1,day); 
    s=mat('as',(.2,.16,.12),0,.75,.6,6,ramp=[(.3,(.085,.066,.045) if not day else (.50,.40,.27)),(.55,(.21,.165,.115) if not day else (.76,.66,.50)),(.8,(.13,.10,.07) if not day else (.62,.52,.38))],rscale=1.5,detail=9)
    dk=mat('v',(.004,.005,.009),0,.9); cy=.6
    for k in range(11):
        a0=math.pi-k*math.pi/11-.008; a1=math.pi-(k+1)*math.pi/11+.008; kk=k==5; ro=5.85 if kk else 5.3; ri=3.92 if kk else 4.05; d=.75 if kk else .5
        me=bpy.data.meshes.new('vs'); N=8; v=[];f=[]
        for z in(-.6,d):
            for r in(ri,ro):
                for i in range(N+1): a=a0+(a1-a0)*i/N; v.append((r*math.cos(a),cy+r*math.sin(a),z))
        n=N+1; idx=lambda z,r,i:(z*2+r)*n+i
        for i in range(N):
            f+=[(idx(1,0,i),idx(1,0,i+1),idx(1,1,i+1),idx(1,1,i)),(idx(1,1,i),idx(1,1,i+1),idx(0,1,i+1),idx(0,1,i)),(idx(0,0,i),idx(0,0,i+1),idx(1,0,i+1),idx(1,0,i))]
        f+=[(idx(0,0,0),idx(1,0,0),idx(1,1,0),idx(0,1,0)),(idx(0,0,N),idx(0,1,N),idx(1,1,N),idx(1,0,N))]
        me.from_pydata(v,[],f); me.update(); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); add(me,'vs',s,False,.05,3)
    for q in(-1,1):
        box(1.75,.5,1.4,(q*4.68,cy-.26,0),s,.06)
        for i in range(3): box(1.25,1.6,1.1,(q*4.68,cy-1.33-i*1.63,-.05),s,.05)
    box(11.3,.55,1.7,(0,cy-5.7,.1),s,.06)
    # night inside the arch
    me=bpy.data.meshes.new('in'); v=[(4.1*math.cos(t*math.pi/40),cy+4.1*math.sin(t*math.pi/40),-.7) for t in range(41)]+[(-4.1,cy-5.5,-.7),(4.1,cy-5.5,-.7)]; me.from_pydata(v,[],[tuple(range(43))]); add(me,'in',dk,False)
    g=gold(); l=goldlit(); C=(0,cy-.1,.2)
    lathez([(0,.10),(2.0,.12),(2.95,.17),(3.02,.20),(3.06,.36),(3.16,.44),(3.38,.46),(3.52,.40),(3.60,.26),(3.60,-.2)],g,360,C)
    for k in range(120): 
        a=k/120*2*math.pi; o=box(.13,.05,.1,(C[0]+3.27*math.cos(a),C[1]+3.27*math.sin(a),C[2]+.46),l,.015,2); o.rotation_euler=(0,0,a)
    for k in range(72):
        a=k/72*2*math.pi; L=.26 if k%6 else .5; r=2.88-L/2; o=box(L,.045,.08,(r*math.cos(a),C[1]+r*math.sin(a),C[2]+.19),l,.015,2); o.rotation_euler=(0,0,a)
    # relief: sun rising on water
    n=64; pr=[]
    def dome(u,v): a=u*math.pi; r=1.25*v; return (r*math.cos(a),C[1]+r*math.sin(a),C[2]+.14+.34*math.sqrt(max(0,1-v*v)))
    grid(dome,n,24,l)
    stroke('M-9 12H33',.1,(0,C[1],C[2]+.17),l,.06,1)
    for a in(15,45,75,105,135,165):
        t=math.radians(a); o=box(.5,.11,.12,(1.72*math.cos(t),C[1]+1.72*math.sin(t),C[2]+.2),l,.045); o.rotation_euler=(0,0,t)
    for w,y in((3.2,-.42),(2.4,-.84),(1.6,-1.26),(.8,-1.68)):
        cu=bpy.data.curves.new('wv','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.055; cu.bevel_resolution=4; cu.use_fill_caps=True; sp=cu.splines.new('POLY'); sp.points.add(80)
        for i,p in enumerate(sp.points): x=-w/2+w*i/80; p.co=(x,C[1]+y+.09*math.sin(x*2*math.pi/.8),C[2]+.17,1)
        o=bpy.data.objects.new('wv',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(l)
    keys(1.15,10); light((-6,7,8),3,900,(1,.85,.6)); render('arch_'+('day' if day else 'night'))
J=dict(cn=lambda:column(0),cd=lambda:column(1),bn=lambda:beam(0),bd=lambda:beam(1),wood=wood,pull=pull,holder=holder,
 pg=lambda:plate('plate_gold',brushed(),gold()) ,pb=lambda:plate('plate_bronze',bronze(),gold()),mg=lambda:medals(0),ms=lambda:medals(1),rn=lambda:ring(0),rd=lambda:ring(1),frame=frame,wn=lambda:wall(0),wd=lambda:wall(1),an=lambda:arch(0),ad=lambda:arch(1))
import time
for a in sys.argv[1:]:
    t=time.time()
    if a in('pg','pb'):
        reset(720,240,100,110,.1); e=gold(); m=brushed() if a=='pg' else bronze()
        box(7.16,2.36,.3,(0,0,0),e,.10,5); box(6.84,2.04,.12,(0,0,.17),m,.05,4); keys(1.15,7); render('plate_gold' if a=='pg' else 'plate_bronze')
    else: J[a]()
    print('DONE',a,round(time.time()-t,1),flush=True)

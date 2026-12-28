import sys; sys.path.insert(0,'/home/claude/r')
from kit import *
import numpy as np
def coin(n):
    H=np.load(f'/tmp/{n}.npy'); m=len(H); reset(900,900,100,110,.05)
    dark=mat('field',(1.0,.60,.17),1,.26,.09,7,roughvar=.1)
    # patina gathers in the low places
    nt=dark.node_tree; b=next(x for x in nt.nodes if x.type=='BSDF_PRINCIPLED'); ao=nt.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.28; rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.30; rp.color_ramp.elements[0].color=(.13,.045,.008,1); rp.color_ramp.elements[1].position=.92; rp.color_ramp.elements[1].color=(1,.64,.20,1); nt.links.new(ao.outputs['AO'],rp.inputs[0]); nt.links.new(rp.outputs[0],b.inputs['Base Color'])
    s=8.9/240; g=240/m; idx=-np.ones((m,m),int); yy,xx=np.mgrid[0:m,0:m]; X=(xx+.5)*g-120; Y=(yy+.5)*g-120; ok=np.hypot(X,Y)<119.2
    idx[ok]=np.arange(ok.sum()); v=np.stack([X[ok]*s,-Y[ok]*s,H[ok]*.24],1)
    a,b2,c,d=idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]; q=(a>=0)&(b2>=0)&(c>=0)&(d>=0); f=np.stack([a[q],d[q],c[q],b2[q]],1)
    me=bpy.data.meshes.new('c'); me.from_pydata(v.tolist(),[],f.tolist()); me.update(); add(me,'c',dark)
    lathez([(4.38,.0),(4.42,.06),(4.44,.0),(4.44,-.4)],gold(),300)
    light((-7,7,4.2),2.6,900,(1,.93,.8)); light((7,1,5),4,150,(.75,.85,1)); light((0,-4,12),6,160,(1,.95,.88)); render('janus_'+n)
AW,AH=4.0,5.4   # opening
def archpts(w,h,n=40): r=w/2; return [(-r,-h/2)]+[(r*math.cos(math.pi-math.pi*i/n),h/2-r+r*math.sin(math.pi-math.pi*i/n)) for i in range(n+1)]+[(r,-h/2)]
def slab(w,h,d,z,m,bev=.05,cy=0):
    P=archpts(w,h); me=bpy.data.meshes.new('s'); n=len(P); v=[(x,y+cy,z) for x,y in P]+[(x,y+cy,z+d) for x,y in P]
    f=[tuple(range(n,2*n))[::-1],tuple(range(n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); return add(me,'s',m,True,bev,4)
def leaf(kind):
    reset(480,640,110,96,-.05 if kind=='wood' else -.1); g=gold()
    if kind=='wood': m=mat('w',(.2,.1,.05),0,.36,.2,14,(3.2,.22,1),[(.22,(.04,.016,.007)),(.42,(.15,.062,.024)),(.55,(.22,.098,.038)),(.68,(.12,.048,.019)),(.82,(.27,.125,.05))],2.6,coat=.45,dist=2.0)
    else: m=mat('gl',(1,.62,.19),1,.30,.16,10,(3,.3,1),roughvar=.08)
    slab(AW,AH,.3,0,m,.07)
    for w,h,cy in((2.7,2.3,.95),):
        slab(w,h,.10,.28,g if kind=='wood' else goldlit(),.04,cy); slab(w-.22,h-.22,.10,.30,m,.05,cy); slab(w-.8,h-.8,.12,.36,m,.09,cy)
    for d in((2.7,1.65,.10,g if kind=='wood' else goldlit()),(2.48,1.43,.12,m),(1.9,.86,.22,m)): box(d[0],d[1],d[2],(0,-1.55,.33),d[3],.05,4)
    for y in(1.6,-2.0): box(.95,.26,.08,(-1.5,y,.34),g,.03)
    lathez([(0,.62),(.14,.60),(.23,.5),(.24,.4),(.13,.32),(.12,.26),(.27,.2),(.29,.05)],goldlit(),80,(1.5,-.42,.3))
    keys(1.1,8); render('leaf_'+kind)
def surround(day):
    reset(660,820,110,96,.15 if not day else .0,day)
    s=mat('as',(.2,.16,.12),0,.72,.5,6,ramp=[(.3,(.085,.078,.075) if not day else (.52,.43,.30)),(.55,(.20,.18,.165) if not day else (.78,.68,.53)),(.8,(.13,.12,.115) if not day else (.64,.54,.40))],rscale=1.6,detail=9); g=gold()
    r=AW/2+.06; top=AH/2-AW/2; ky=0
    for k in range(9):
        a0=math.pi-k*math.pi/9-.012; a1=math.pi-(k+1)*math.pi/9+.012; kk=k==4; ro=r+(.95 if kk else .68); ri=r-(.0); d=.62 if kk else .42; N=8; v=[];f=[]
        for z in(-.3,d):
            for R in(ri,ro):
                for i in range(N+1): a=a0+(a1-a0)*i/N; v.append((R*math.cos(a),top+R*math.sin(a),z))
        n=N+1; ix=lambda z,q,i:(z*2+q)*n+i
        for i in range(N): f+=[(ix(1,0,i),ix(1,0,i+1),ix(1,1,i+1),ix(1,1,i)),(ix(1,1,i),ix(1,1,i+1),ix(0,1,i+1),ix(0,1,i)),(ix(0,0,i),ix(0,0,i+1),ix(1,0,i+1),ix(1,0,i))]
        f+=[(ix(0,0,0),ix(1,0,0),ix(1,1,0),ix(0,1,0)),(ix(0,0,N),ix(0,1,N),ix(1,1,N),ix(1,0,N))]
        me=bpy.data.meshes.new('v'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); add(me,'v',s,False,.05,3)
    H=AH-AW/2
    for q in(-1,1):
        for i in range(3): box(.68,H/3-.03,.72,(q*(r+.34),top-H/3*(i+.5),.06),s,.045)
        box(.86,.2,.95,(q*(r+.34),top,.1),s,.04)
    box(AW+2.0,.3,1.3,(0,-AH/2-.15,.15),s,.05)
    keys(1.15,8); render('surround_'+('day' if day else 'night'))
def seal():
    reset(300,300,140,120,.05); g=gold(); fld=mat('f',(.9,.52,.14),1,.32,.2,9,roughvar=.1)
    lathez([(0,.08),(.6,.09),(.76,.13)],fld,160); lathez([(.76,.13),(.80,.26),(.85,.31),(.93,.31),(.98,.26),(1,.16),(1,0)],g,200)
    for k in range(44): 
        a=k/44*2*math.pi; bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=.028,location=(.71*math.cos(a),.71*math.sin(a),.13)); bpy.context.object.data.materials.append(goldlit() if k==0 else bpy.data.materials['goldlit'])
    keys(1.15,5); render('seal')
import time
for a in sys.argv[1:]:
    t=time.time(); {'o':lambda:coin('obverse'),'r':lambda:coin('reverse'),'lw':lambda:leaf('wood'),'lg':lambda:leaf('gold'),'sn':lambda:surround(0),'sd':lambda:surround(1),'seal':seal}[a](); print('DONE',a,round(time.time()-t,1),flush=True)

import sys; sys.path.insert(0,'/home/claude/r')
from kit import *
reset(1160,1040,100,110,-.25,False); cy=-.6
s=mat('as',(.2,.16,.12),0,.75,.6,6,ramp=[(.3,(.075,.06,.042)),(.55,(.17,.135,.095)),(.8,(.11,.088,.062))],rscale=1.5,detail=9); dk=mat('v',(.010,.009,.010),0,.95)
for k in range(11):
    a0=math.pi-k*math.pi/11-.008; a1=math.pi-(k+1)*math.pi/11+.008; kk=k==5; ro=5.75 if kk else 5.25; ri=3.92 if kk else 4.05; d=.75 if kk else .5; N=8; v=[];f=[]
    for z in(-.6,d):
        for r in(ri,ro):
            for i in range(N+1): a=a0+(a1-a0)*i/N; v.append((r*math.cos(a),cy+r*math.sin(a),z))
    n=N+1; ix=lambda z,r,i:(z*2+r)*n+i
    for i in range(N): f+=[(ix(1,0,i),ix(1,0,i+1),ix(1,1,i+1),ix(1,1,i)),(ix(1,1,i),ix(1,1,i+1),ix(0,1,i+1),ix(0,1,i)),(ix(0,0,i),ix(0,0,i+1),ix(1,0,i+1),ix(1,0,i))]
    f+=[(ix(0,0,0),ix(1,0,0),ix(1,1,0),ix(0,1,0)),(ix(0,0,N),ix(0,1,N),ix(1,1,N),ix(1,0,N))]
    me=bpy.data.meshes.new('v'); me.from_pydata(v,[],f); bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); add(me,'v',s,False,.05,3)
for q in(-1,1):
    box(1.7,.42,1.4,(q*4.65,cy-.21,0),s,.06)
    for i in range(2): box(1.2,1.68,1.1,(q*4.65,cy-1.28-i*1.71,-.05),s,.05)
box(11.3,.5,1.7,(0,cy-4.1,.1),s,.06)
me=bpy.data.meshes.new('in'); v=[(4.1*math.cos(t*math.pi/40),cy+4.1*math.sin(t*math.pi/40),-.7) for t in range(41)]+[(-4.1,cy-3.9,-.7),(4.1,cy-3.9,-.7)]; me.from_pydata(v,[],[tuple(range(43))]); add(me,'in',dk,False)
keys(1.15,10); light((-6,7,8),3,900,(1,.85,.6)); render('niche')

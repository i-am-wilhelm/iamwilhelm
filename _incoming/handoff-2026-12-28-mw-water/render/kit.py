import bpy, bmesh, math, sys, random
from svgelements import Path
from mathutils import Vector
OUT='/home/claude/r/out/'
def reset(w,h,ppu,samples=72,exposure=0,day=False,transparent=True,tilt=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    s.cycles.max_bounces=5; s.cycles.adaptive_threshold=.03
    s.render.threads_mode='AUTO'; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    s.view_settings.view_transform='Standard'; s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h)/ppu; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    o.location=(0,-math.sin(tilt)*40,math.cos(tilt)*40); o.rotation_euler=(tilt,0,0)
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; n=W.node_tree; bg=n.nodes['Background'] if 'Background' in n.nodes else n.nodes.new('ShaderNodeBackground')
    if not any(x.type=='OUTPUT_WORLD' for x in n.nodes):
        ou=n.nodes.new('ShaderNodeOutputWorld'); n.links.new(bg.outputs[0],ou.inputs[0])
    tc=n.nodes.new('ShaderNodeTexCoord'); sp=n.nodes.new('ShaderNodeSeparateXYZ'); mr=n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=-1; mr.inputs[2].default_value=1
    r=n.nodes.new('ShaderNodeValToRGB'); n.links.new(tc.outputs['Generated'],sp.inputs[0]); n.links.new(sp.outputs[1],mr.inputs[0]); n.links.new(mr.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],bg.inputs[0])
    st=[(0,(.03,.022,.015)),(.38,(.07,.05,.03)),(.49,(.30,.25,.19)),(.56,(.75,.68,.55)),(.66,(1.5,1.38,1.15)),(.74,(.55,.5,.42)),(1,(.9,.88,.85))]
    e=r.color_ramp.elements
    while len(e)>1: e.remove(e[-1])
    e[0].position=0; e[0].color=(*st[0][1],1)
    for p,c in st[1:]: q=e.new(p); q.color=(*c,1)
    bg.inputs[1].default_value=.8 if day else .55
    return s
def light(loc,size,power,col=(1,1,1),aim=(0,0,0)):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=power; l.color=col; o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def keys(k=1,span=8):
    light((-span*.7,span,span),span*.5,span*span*14*k,(1,.93,.8)); light((span,span*.1,span*.7),span*.4,span*span*3.2*k,(.72,.84,1)); light((0,-span*.4,span*1.4),span*.6,span*span*2.2*k,(1,.95,.88))
def mat(name,col,metal=0,rough=.4,bump=.0,bscale=20,stretch=(1,1,1),ramp=None,rscale=3,coat=0,detail=6,aniso=0,dist=0,roughvar=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=next(x for x in n.nodes if x.type=='BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if coat: b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.18
    tc=n.nodes.new('ShaderNodeTexCoord'); mp=n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch; n.links.new(tc.outputs['Object'],mp.inputs[0])
    def noise(sc,d=detail,ds=0):
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=sc; t.inputs['Detail'].default_value=d; t.inputs['Distortion'].default_value=ds; n.links.new(mp.outputs[0],t.inputs['Vector']); return t
    if ramp:
        t=noise(rscale,8,dist); r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)>1: e.remove(e[-1])
        e[0].position=ramp[0][0]; e[0].color=(*ramp[0][1],1)
        for p,c in ramp[1:]: q=e.new(p); q.color=(*c,1)
        n.links.new(t.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Base Color'])
    if bump:
        t=noise(bscale); bp=n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=.05; n.links.new(t.outputs[0],bp.inputs['Height']); n.links.new(bp.outputs[0],b.inputs['Normal'])
    if roughvar:
        t=noise(bscale*.35); r=n.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value=max(.05,rough-roughvar); r.inputs[4].default_value=rough+roughvar; n.links.new(t.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],b.inputs['Roughness'])
    return m
def gold(): return mat('gold',(1.0,.62,.18),1,.24,.10,9,roughvar=.1)
def goldlit():
    m=mat('goldlit',(1.0,.74,.32),1,.2,.05,9); b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value=(1,.66,.24,1); b.inputs['Emission Strength'].default_value=.42; return m
def brushed(): return mat('brushed',(1.0,.63,.20),1,.27,.13,14,(.12,3,3),roughvar=.08)
def bronze(day=False): return mat('bronze',(.30,.17,.07),1,.42,.35,5,ramp=[(.3,(.10,.055,.025) if not day else (.42,.24,.085)),(.55,(.30,.17,.07) if not day else (.72,.43,.15)),(.75,(.20,.17,.10) if not day else (.60,.38,.15))],rscale=2.2,roughvar=.12)
def add(me,name,m,smooth=True,bevel=0,seg=3):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.data.materials.append(m)
    if smooth:
        for p in me.polygons: p.use_smooth=True
    if bevel:
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=seg; b.limit_method='ANGLE'; b.harden_normals=True
    return o
def box(w,h,d,loc,m,bevel=.03,seg=3):
    me=bpy.data.meshes.new('b'); x,y,z=w/2,h/2,d/2
    v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.update()
    o=add(me,'box',m,True,bevel,seg); o.location=loc; return o
def grid(f,nu,nv,m,closeu=False,name='g'):
    v=[f(i/(nu if closeu else nu-1),j/(nv-1)) for j in range(nv) for i in range(nu)]
    q=[]
    for j in range(nv-1):
        for i in range(nu if closeu else nu-1): a=j*nu+i; b=j*nu+(i+1)%nu; q.append((a,b,b+nu,a+nu))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],q); me.validate(); me.update(); return add(me,name,m)
def lathez(prof,m,n=256,loc=(0,0,0)):
    # profile [(r,z)] around Z
    P=[]
    for a,b in zip(prof,prof[1:]):
        P+= [(a[0]+(b[0]-a[0])*t/6,a[1]+(b[1]-a[1])*t/6) for t in range(6)]
    P.append(prof[-1])
    o=grid(lambda u,v:(P[round(v*(len(P)-1))][0]*math.cos(u*2*math.pi),P[round(v*(len(P)-1))][0]*math.sin(u*2*math.pi),P[round(v*(len(P)-1))][1]),n,len(P),m,True); o.location=loc; return o
def stroke(d,scale,loc,m,r=.09,flat=.8,rot=0):
    cu=bpy.data.curves.new('s','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=4; cu.use_fill_caps=True
    for sub in Path(d).as_subpaths():
        pts=[]
        for g in Path(sub):
            k=type(g).__name__
            if k=='Move': continue
            N=1 if k in('Line','Close') else 20
            if k=='Close' and g.start==g.end: continue
            for i in range(N+1):
                p=g.point(i/N); q=(float((p.x-12)*scale),float(-(p.y-12)*scale))
                if not pts or abs(q[0]-pts[-1][0])+abs(q[1]-pts[-1][1])>1e-4: pts.append(q)
        if len(pts)<2: continue
        cyc=abs(pts[0][0]-pts[-1][0])+abs(pts[0][1]-pts[-1][1])<1e-3
        if cyc: pts=pts[:-1]
        sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=bool(cyc)
        for a,q in zip(sp.points,pts): a.co=(*q,0,1)
    o=bpy.data.objects.new('s',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); o.location=loc; o.scale=(1,1,flat); o.rotation_euler=(0,0,rot); return o
def catcher(z=0,s=60):
    bpy.ops.mesh.primitive_plane_add(size=s,location=(0,0,z)); bpy.context.object.is_shadow_catcher=True
def render(name): bpy.context.scene.render.filepath=OUT+name+'.png'; bpy.ops.render.render(write_still=True)
O=lambda x,y,r:f'M{x-r} {y}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0'

# Blender kit for the game's models. Everything is written in the game's own frame: x forward, y up, z to the right, metres.
import bpy,bmesh,math,os,json,sys
import numpy as np
from mathutils import Vector,Matrix,Euler
TAU=math.pi*2
def B(p):return (p[0],-p[2],p[1])           # game -> Blender
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.world=bpy.data.worlds.new('w');return s
BMIN=[.2]
GR={}                                        # group name -> list of objects
class Grp:
    def __init__(s,n):s.n=n;GR[n]=s.o=[]
CUR=[None]
def group(n):
    if n not in GR:GR[n]=[]
    CUR[0]=n
MX=[Matrix.Identity(4)]                      # current frame, in game coordinates
class at:
    def __init__(s,x=0,y=0,z=0,ry=0,rz=0,rx=0):s.m=Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(rx,4,'X')
    def __enter__(s):MX.append(MX[-1]@s.m)
    def __exit__(s,*a):MX.pop()
class mirror:
    def __enter__(s):MX.append(MX[-1]@Matrix.Scale(-1,4,(0,0,1)))
    def __exit__(s,*a):MX.pop()
def sides(f):
    f()
    with mirror():f()
def mk(name,V,F,mat,smooth=35,bevel=0,seg=1,normals=None):
    m=MX[-1];me=bpy.data.meshes.new(name);me.from_pydata([B(m@Vector(v)) for v in V],[],F);me.update()
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bevel:
        E=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>math.radians(30)]
        bmesh.ops.bevel(bm,geom=E,offset=bevel,segments=seg,profile=.6,affect='EDGES',clamp_overlap=True)
    bm.to_mesh(me);bm.free()
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);me.materials.append(MAT(mat))
    for p in me.polygons:p.use_smooth=True
    if smooth is not None:me.set_sharp_from_angle(angle=math.radians(smooth))
    GR[CUR[0]].append(o);return o
def box(mat,l,h,w,x,y,z,ry=0,rz=0,rx=0,b=.012,seg=1,taper=1):
    with at(x,y,z,ry,rz,rx):
        X,Y,Z=l/2,h/2,w/2;t=taper
        V=[(-X,-Y,-Z),(X,-Y,-Z),(X,-Y,Z),(-X,-Y,Z),(-X*t,Y,-Z*t),(X*t,Y,-Z*t),(X*t,Y,Z*t),(-X*t,Y,Z*t)]
        return mk('box',V,[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],mat,bevel=min(b,min(l,h,w)*.3) if b and max(l,h,w)>=BMIN[0] else 0,seg=seg)
def prism(mat,P,z0,z1,b=.01,seg=1):            # side outline [[x,y],..] pushed from z0 to z1
    n=len(P);V=[(x,y,z0) for x,y in P]+[(x,y,z1) for x,y in P]
    return mk('prism',V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat,bevel=b,seg=seg)
def lathe(mat,c,ax,P,n=20,b=0,smooth=35,a0=0,cap=True):       # [[along,radius],..] round an axis through c
    V=[];F=[]
    def pt(a,r,u):
        co,si=math.cos(u)*r,math.sin(u)*r
        return {'x':(c[0]+a,c[1]+co,c[2]+si),'y':(c[0]+si,c[1]+a,c[2]+co),'z':(c[0]+co,c[1]+si,c[2]+a)}[ax]
    rows=[]
    for a,r in P:
        if r<1e-5:rows.append([len(V)]);V.append(pt(a,0,0))
        else:rows.append(list(range(len(V),len(V)+n)));V+= [pt(a,r,a0+j/n*TAU) for j in range(n)]
    for A,Q in zip(rows,rows[1:]):
        for j in range(n):
            k=(j+1)%n
            if len(A)==1 and len(Q)==1:break
            if len(A)==1:F.append((A[0],Q[j],Q[k]))
            elif len(Q)==1:F.append((A[j],A[k],Q[0]))
            else:F.append((A[j],A[k],Q[k],Q[j]))
    for R in(rows[0],rows[-1]) if cap else ():
        if len(R)>1:F.append(tuple(R))
    return mk('lathe',V,F,mat,bevel=b,smooth=smooth)
def tube(mat,L,r,n=7,cap=True,flat=None):
    P=[Vector(p) for p in L];R=[];U=None
    rr=r if isinstance(r,(list,tuple)) else [r]*len(P)
    for i,p in enumerate(P):
        a=(p-P[i-1]).normalized() if i else None;b=(P[i+1]-p).normalized() if i<len(P)-1 else None
        T=((a+b) if a and b else (a or b)).normalized()
        if U is None or abs(U.dot(T))>.95:U=Vector((0,1,0)) if abs(T.y)<.9 else Vector((1,0,0))
        u=(U-T*U.dot(T)).normalized();w=T.cross(u);U=u
        R.append([p+u*math.cos(j/n*TAU)*rr[i]*(flat or 1)+w*math.sin(j/n*TAU)*rr[i] for j in range(n)])
    V=[q for r_ in R for q in r_];F=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(R)-1) for j in range(n)]
    if cap:F+= [tuple(range(n)),tuple(range((len(R)-1)*n,len(R)*n))]
    return mk('tube',V,F,mat,smooth=50)
def grid(mat,f,nu,nv,smooth=60,thick=0):          # surface from f(u,v)->(x,y,z)
    V=[f(i/nu,j/nv) for i in range(nu+1) for j in range(nv+1)];k=nv+1
    F=[(i*k+j,(i+1)*k+j,(i+1)*k+j+1,i*k+j+1) for i in range(nu) for j in range(nv)]
    o=mk('grid',V,F,mat,smooth=smooth)
    if thick:
        m=o.modifiers.new('s','SOLIDIFY');m.thickness=thick;app(o)
    return o
def app(o):
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    for m in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=m.name)
# ---------- cast shapes: distance fields melted together, then thinned out with their true normals kept ----------
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def rbox(X,Y,Z,c,h,r):
    q=[np.abs(P-c[i])-(h[i]-r) for i,P in enumerate((X,Y,Z))]
    return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def cyl(P,Q,A,p,q,r,a0,a1):d=np.sqrt((P-p)**2+(Q-q)**2)-r;return np.maximum(d,np.maximum(a0-A,A-a1))
def ellip(X,Y,Z,c,h):
    k=np.sqrt(((X-c[0])/h[0])**2+((Y-c[1])/h[1])**2+((Z-c[2])/h[2])**2);return (k-1)*min(h)
def cast(mat,f,lo,hi,tris,h=.016,name='cast'):
    from skimage.measure import marching_cubes
    ax=[np.arange(lo[i]-2*h,hi[i]+3*h,h,dtype=np.float32) for i in range(3)];X,Y,Z=np.meshgrid(*ax,indexing='ij');D=f(X,Y,Z)
    V,F,N,_=marching_cubes(D,0,spacing=(h,h,h));V+=np.array([a[0] for a in ax])
    m=MX[-1];me=bpy.data.meshes.new(name);me.from_pydata([B(m@Vector(v)) for v in V.tolist()],[],F.tolist());me.update()
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True);bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    hi_=bpy.data.objects.new(name+'_hi',me);bpy.context.scene.collection.objects.link(hi_)
    lo_=hi_.copy();lo_.data=me.copy();lo_.name=name;bpy.context.scene.collection.objects.link(lo_);lo_.data.materials.append(MAT(mat))
    d=lo_.modifiers.new('d','DECIMATE');d.ratio=tris/len(me.polygons)
    t=lo_.modifiers.new('n','DATA_TRANSFER');t.object=hi_;t.use_loop_data=True;t.data_types_loops={'CUSTOM_NORMAL'};t.loop_mapping='POLYINTERP_NEAREST'
    app(lo_);bpy.data.objects.remove(hi_);GR[CUR[0]].append(lo_);return lo_
# ---------- surfaces ----------
def lin(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
class N:
    """small helper to write node trees as formulas"""
    def __init__(s,t):s.t=t
    def n(s,k,**p):
        q=s.t.nodes.new('ShaderNode'+k)
        for a,b in p.items():setattr(q,a,b)
        return q
    def put(s,i,v):
        if hasattr(v,'links') or isinstance(v,bpy.types.NodeSocket):s.t.links.new(v,i)
        else:i.default_value=v
    def m(s,op,a,b=0,c=0):
        q=s.n('Math',operation=op);s.put(q.inputs[0],a);s.put(q.inputs[1],b);s.put(q.inputs[2],c);return q.outputs[0]
    def mul(s,a,b):return s.m('MULTIPLY',a,b)
    def add(s,a,b):return s.m('ADD',a,b)
    def sub(s,a,b):return s.m('SUBTRACT',a,b)
    def sat(s,a):return s.m('MINIMUM',s.m('MAXIMUM',a,0),1)
    def mx(s,a,b):return s.m('MAXIMUM',a,b)
    def st(s,a,b,x):                      # smoothstep
        q=s.n('MapRange',interpolation_type='SMOOTHSTEP');s.put(q.inputs[0],x);q.inputs[1].default_value=a;q.inputs[2].default_value=b
        if a>b:q.inputs[1].default_value=b;q.inputs[2].default_value=a;q.inputs[3].default_value=1;q.inputs[4].default_value=0
        return q.outputs[0]
    def mix(s,a,b,f):
        q=s.n('Mix',data_type='RGBA');s.put(q.inputs[0],f);s.put(q.inputs[6],a);s.put(q.inputs[7],b);return q.outputs[2]
    def tint(s,a,f):
        q=s.n('VectorMath',operation='SCALE');s.put(q.inputs[0],a[:3] if isinstance(a,tuple) else a);s.put(q.inputs[3],f);return q.outputs[0]
    def pos(s):
        if not hasattr(s,'_g'):s._g=s.n('NewGeometry');s._x=s.n('SeparateXYZ');s.t.links.new(s._g.outputs['Position'],s._x.inputs[0]);s._n=s.n('SeparateXYZ');s.t.links.new(s._g.outputs['Normal'],s._n.inputs[0])
        return s._g.outputs['Position']
    def xyz(s,i):s.pos();return s._x.outputs[i]
    def nrm(s,i):s.pos();return s._n.outputs[i]
    def noise(s,sc,d=3,r=.55,sx=1,sy=1,sz=1,off=0,out=0):
        m=s.n('Mapping');s.put(m.inputs[0],s.pos());m.inputs[3].default_value=(sx,sy,sz);m.inputs[1].default_value=(off,off*.7,off*1.3)
        q=s.n('TexNoise');s.put(q.inputs['Vector'],m.outputs[0]);q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=d;q.inputs['Roughness'].default_value=r;return q.outputs[out]
    def ao(s,d,inside=False):
        q=s.n('AmbientOcclusion',samples=3,inside=inside);q.inputs['Distance'].default_value=d;return q.outputs[1]
    def edge(s,r=.02):
        b=s.n('Bevel',samples=3);b.inputs[0].default_value=r;s.pos();d=s.n('VectorMath',operation='DOT_PRODUCT');s.t.links.new(b.outputs[0],d.inputs[0]);s.t.links.new(s._g.outputs['Normal'],d.inputs[1]);return s.sat(s.mul(s.sub(1,d.outputs[1]),4))
    def img(s,path,vec):
        q=s.n('TexImage',extension='CLIP');q.image=bpy.data.images.load(path,check_existing=True);s.put(q.inputs[0],vec);return q
MATS={};MDEF={}
def MAT(n):
    if n in MATS:return MATS[n]
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;t.nodes.clear();k=N(t);col,ro,me,h=MDEF[n](k)
    MATS[n]=m;m['x']=1;out=k.n('OutputMaterial');k.out=out;em=k.n('Emission');bs=k.n('BsdfPrincipled')
    bp=k.n('Bump');bp.inputs['Strength'].default_value=1;bp.inputs['Distance'].default_value=1;k.put(bp.inputs['Height'],h);t.links.new(bp.outputs[0],bs.inputs['Normal'])
    cb=k.n('CombineColor');k.put(cb.inputs[0],1.0);k.put(cb.inputs[1],ro);k.put(cb.inputs[2],me)
    img=k.n('TexImage');img.name='BAKE';k.col=k.tint(col,1.0);k.orm=cb.outputs[0];k.em=em;k.bs=bs;k.img=img;m_K[n]=k;return m
m_K={}
def wire(mode):
    for n,k in m_K.items():
        t=k.t
        if mode=='look':
            t.links.new(k.col,k.bs.inputs['Base Color']);sp=k.n('SeparateColor');t.links.new(k.orm,sp.inputs[0]);t.links.new(sp.outputs[1],k.bs.inputs['Roughness']);t.links.new(sp.outputs[2],k.bs.inputs['Metallic']);t.links.new(k.bs.outputs[0],k.out.inputs[0])
        elif mode=='ao':
            if not hasattr(k,'df'):k.df=k.n('BsdfDiffuse')
            t.links.new(k.df.outputs[0],k.out.inputs[0])
        elif mode=='normal':t.links.new(k.bs.outputs[0],k.out.inputs[0])
        else:t.links.new(k.col if mode=='color' else k.orm,k.em.inputs[0]);t.links.new(k.em.outputs[0],k.out.inputs[0])
def join(name):
    L=GR[name];bpy.ops.object.select_all(action='DESELECT')
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=name;GR[name]=[o];return o
def unwrap(objs,margin=.003,scale={}):
    for o in objs:
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        if not o.data.uv_layers:o.data.uv_layers.new(name='UVMap')
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.002,area_weight=.2,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        f=scale.get(o.name,1)
        if f!=1:
            uv=o.data.uv_layers.active.data;a=np.empty(len(uv)*2,np.float32);uv.foreach_get('uv',a);a*=f;uv.foreach_set('uv',a)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=margin,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
def bake(objs,res,out,ao_dist=1.2,samples=12,aos=48,final=None):
    s=bpy.context.scene;s.render.bake.margin=8;s.render.bake.use_clear=False;IM={}
    if s.world:s.world.light_settings.distance=ao_dist
    for mode in('color','orm','normal','ao'):
        im=bpy.data.images.new(mode,res,res,float_buffer=False);im.colorspace_settings.name='sRGB' if mode=='color' else 'Non-Color';IM[mode]=im
        for k in m_K.values():
            k.img.image=im;k.t.nodes.active=k.img
        wire(mode);import time;t0=time.time()
        s.cycles.samples=aos if mode=='ao' else 2 if mode=='normal' else samples
        bpy.ops.object.select_all(action='DESELECT')
        for o in objs:o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.bake(type={'normal':'NORMAL','ao':'AO'}.get(mode,'EMIT'))
        im.filepath_raw=out+'_'+mode+'.png';im.file_format='PNG';im.save();print('baked',mode,round(time.time()-t0),flush=True)
    from PIL import Image
    A={m:Image.open(out+'_'+m+'.png').convert('RGB') for m in IM}
    f=final or res
    if f!=res:A={m:a.resize((f,f),Image.LANCZOS) for m,a in A.items()}
    ao=np.asarray(A['ao'].convert('L'),np.float32)/255;c=np.asarray(A['color'],np.float32)*(0.62+.38*ao)[...,None];Image.fromarray(np.clip(c,0,255).astype('uint8')).save(out+'_c.jpg',quality=90)
    g=np.asarray(A['orm']).copy();g[...,0]=(ao*255).astype('uint8');Image.fromarray(g).save(out+'_o.jpg',quality=88);A['normal'].save(out+'_n.jpg',quality=92)
def gmat(out):            # final textured material for the export
    m=bpy.data.materials.new(os.path.basename(out));m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF']
    def I(f,cs):q=t.nodes.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f,check_existing=False);q.image.colorspace_settings.name=cs;return q
    t.links.new(I(out+'_c.jpg','sRGB').outputs[0],b.inputs['Base Color']);o=I(out+'_o.jpg','Non-Color');sp=t.nodes.new('ShaderNodeSeparateColor');t.links.new(o.outputs[0],sp.inputs[0]);t.links.new(sp.outputs[1],b.inputs['Roughness']);t.links.new(sp.outputs[2],b.inputs['Metallic'])
    n=t.nodes.new('ShaderNodeNormalMap');t.links.new(I(out+'_n.jpg','Non-Color').outputs[0],n.inputs[1]);t.links.new(n.outputs[0],b.inputs['Normal'])
    return m
def export(path,objs,m):
    for o in objs:
        me=o.data
        if me.get('done'):continue
        me.materials.clear();me.materials.append(m);me['done']=1
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=path,use_selection=True,export_image_format='AUTO',export_yup=True,export_apply=False)
def tris(o):return sum(len(p.vertices)-2 for p in o.data.polygons)
def view(path,cam,tgt,res=(1200,800),fov=28,samples=32,sun=(-.45,-.5,.75)):
    wire('look');s=bpy.context.scene;c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);c.angle=math.radians(fov);o.location=B(cam);d=Vector(B(tgt))-o.location;o.rotation_euler=d.to_track_quat('-Z','Y').to_euler();s.camera=o
    l=bpy.data.lights.new('l','SUN');l.energy=4;l.angle=.03;lo=bpy.data.objects.new('l',l);s.collection.objects.link(lo);lo.rotation_euler=Vector(sun).to_track_quat('Z','Y').to_euler()
    s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.75,.82,.95,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.8
    s.render.resolution_x,s.render.resolution_y=res;s.cycles.samples=samples;s.cycles.use_denoising=False;s.render.filepath=path;s.view_settings.view_transform='AgX';bpy.ops.render.render(write_still=True);bpy.data.objects.remove(o);bpy.data.objects.remove(lo)

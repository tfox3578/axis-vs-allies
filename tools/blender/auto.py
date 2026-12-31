# landmarks of the later maps: the shapes come from the game's own kit (lm.json, exported in the page), here they get welded, bevelled, window
# surrounds, real surfaces and a baked picture with relief. python auto.py look|bake <set>
import sys,json,base64,colorsys
A_=sys.argv[:];sys.argv=['x','dutch','look']
SRC=open('/home/claude/blender/town5.py').read().split("D=bk.MDEF\nNEW=")[0] if "D=bk.MDEF\nNEW=" in open('/home/claude/blender/town5.py').read() else open('/home/claude/blender/town5.py').read().split("NEW=('britain'")[0]
exec(SRC);import numpy as np,bmesh
SETS={'l_dc':(['m3_capitol','m3_whitehouse','m3_lincoln','m3_obelisk','m3_jefferson'],3072),'l_dc2':(['m4_pentagon','m3_office0','m3_office1','m3_office2'],3072),
 'l_asia':(['m3_pagoda','m3_torii','m3_keep','m3_diet','m3_junk','m7_stupa'],2048),
 'l_ldn':(['m5_parliament','m5_stpaul','m5_tower','m5_palace','m5_battersea'],3072),'l_ldn2':(['m5_terrace0','m5_terrace1','m5_terrace2'],2048),
 'l_rome':(['m5_colosseum','m5_stpeter','m5_vittoriano','m5_angelo','m5_eur'],3072),'l_rome2':(['m5_palazzo0','m5_palazzo1','m5_palazzo2','m5_wall0','m5_wall1'],2048),
 'l_base':(['m3_hangar0','m4_barrack0','m4_barrack1','m4_store0','m4_tower','m4_tank','m3_fctower'],2048),
 'l_misc':(['m6_martello','m6_light','m6_radar','m6_stave','m6_boat','m6_mill'],2048),'l_misc2':(['m7_temple','m7_fort','m7_mission','m7_baobab','m7_pump','m7_barn','m7_cactus'],2048)}
MODE,WH=A_[1],A_[2];J=json.load(open('/home/claude/blender/lm.json'));D=bk.MDEF
hx=lambda h:[int(h[i:i+2],16)/255 for i in(1,3,5)]
def ton(h,f):return '#'+''.join('%02x'%max(0,min(255,int(v*255*f))) for v in hx(h))
def glass(k):c=k.mix(lin('#141a1e'),lin('#4a5a62'),k.mul(k.st(.4,.72,k.noise(1.4,3)),.8));return c,.16,0,0
def bark(col):
    def f(k):n=k.noise(1.4,6,.7,1,1,.25);C=lin(col);c=k.mix(k.tint(C,.55),k.tint(C,1.25),k.st(.3,.7,n));return c,.95,0,k.mul(n,.09)
    return f
def mdef(q):
    if '|' not in q:
        if q[0]!='#':return solid('#4b4a47',.7)
        r,g,b=hx(q);h,l,s=colorsys.rgb_to_hls(r,g,b)
        return glass if l<.23 and s<.35 else solid(q,.8,sc=5)
    t,c=q.split('|')
    if t=='brick':return stone((c,ton(c,1.16),ton(c,.84)),brick=True,mort='#a89c88')
    if t=='stone':return stone((c,ton(c,1.07),ton(c,.92)),1.5,mort=ton(c,.72))
    if t=='plaster':return adobe(c,.06,.8)
    if t=='plasterb':return adobe(c,.45)
    if t=='board':return planks(c,.2,'h')
    if t=='log':return bark(c)
    if t=='slate':return slate(c)
    if t=='tile':return pantile(c)
    if t=='iron':return ironr(c,.35)
    if t=='thatch':return thatch(c)
    if t=='tar':return flat(c,ton(c,1.35))
    return solid(c,.85,sc=4)
_md=mdef
def mdef(q):
    f=_md(q);t=q.split('|')[0]
    if t in('stone','brick'):
        g=flat(q.split('|')[1],ton(q.split('|')[1],.7))
        def h(k):
            a,b=f(k),g(k);u=k.st(.62,.8,k.nrm(2));return k.mix(a[0],b[0],u),.93,0,k.mul(a[3],k.sub(1,u))
        return h
    return f
G={}
def comps(P):
    # connected pieces of a triangle list
    key={};par=list(range(len(P)//3))
    def fd(i):
        while par[i]!=i:par[i]=par[par[i]];i=par[i]
        return i
    for t in range(len(P)//3):
        for j in range(3):
            v=tuple(np.round(P[t*3+j],2))
            if v in key:par[fd(t)]=fd(key[v])
            else:key[v]=t
    C={}
    for t in range(len(P)//3):C.setdefault(fd(t),[]).append(t)
    return [P[[i for t in c for i in(t*3,t*3+1,t*3+2)]] for c in C.values()]
for n in SETS[WH][0]:
    group(n);tot=sum(len(v) for v in J[n].values())//9;extra=[]
    for q,T in J[n].items():
        if q not in D:D[q]=mdef(q)
        P=np.array(T,np.float32).reshape(-1,3)
        if D[q] is glass:
            for c in comps(P):
                lo,hi=c.min(0),c.max(0);d=hi-lo
                if len(c)==36 and .45<d[1]<4 and min(d[0],d[2])<.5 and .4<max(d[0],d[2])<3.4:extra.append((lo,hi))
        me=bpy.data.meshes.new(n);V=[B(Vector(p)) for p in P.tolist()];me.from_pydata(V,[],[(i,i+1,i+2) for i in range(0,len(V),3)]);me.update()
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.004);bmesh.ops.dissolve_degenerate(bm,edges=bm.edges,dist=.003);bmesh.ops.dissolve_limit(bm,angle_limit=math.radians(.6),verts=bm.verts,edges=bm.edges);bm.to_mesh(me);bm.free()
        o=bpy.data.objects.new(n,me);bpy.context.scene.collection.objects.link(o);me.materials.append(MAT(q))
        if tot<5200 and D[q] is not glass and not q.startswith(('thatch','log')):
            m=o.modifiers.new('b','BEVEL');m.width=.045;m.segments=1;m.limit_method='ANGLE';m.angle_limit=math.radians(46);m.use_clamp_overlap=True;app(o)
        for p in o.data.polygons:p.use_smooth=True
        o.data.set_sharp_from_angle(angle=math.radians(36));GR[n].append(o)
    # sills and heads round the windows
    if extra and len(extra)<420:
        for lo,hi in extra:
            d=hi-lo;c=(lo+hi)/2;ax=0 if d[0]>d[2] else 2;w=d[ax]+.3;t=min(d[0],d[2])+.22
            for y,h in((lo[1]-.07,.14),(hi[1]+.07,.14)):box('quoin',w if ax==0 else t,h,t if ax==0 else w,c[0],y,c[2],b=0)
    G[n]=join(n);bpy.context.view_layer.objects.active=G[n];G[n].select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
print('TRIS',{n:tris(o) for n,o in G.items()},flush=True)
OUT='/home/claude/blender/out/'
L=list(G.values())
if MODE=='look':
    x=0;big=max(max(o.dimensions[0],o.dimensions[1]) for o in L);nc=3
    for i,o in enumerate(L):o.location=((i%nc-1)*big*1.12,-(i//nc)*big*1.0,0)
    nr=(len(L)-1)//nc+1;w=big*nc;view('/tmp/blt/au_%s.png'%WH,(w*.35,w*.62+nr*big*.4,w*.78+nr*big*.3),(0,2,big*(nr-1)*.5),(1500,1000),44,8);sys.exit()
res=SETS[WH][1]
for i,o in enumerate(L):o.location=(i*110,0,0)
bpy.context.view_layer.update();unwrap(L,margin=.0012);bake(L,res,OUT+WH,1.6,3,20);d={}
for n,o in G.items():
    me=o.data;me.calc_loop_triangles();P=[];NN=[];U=[];uv=me.uv_layers.active.data
    for t in me.loop_triangles:
        for li,vi in zip(t.loops,t.vertices):
            c=me.vertices[vi].co;q=me.corner_normals[li].vector;P+=[c.x,c.z,-c.y];NN+=[q.x,q.z,-q.y];U+=[uv[li].uv[0],uv[li].uv[1]]
    P=np.array(P,np.float32).reshape(-1,3);NN=np.array(NN,np.float32).reshape(-1,3);U=np.array(U,np.float32).reshape(-1,2);s=float(np.abs(P).max());key=np.concatenate([np.round(P/s*32767),np.round(NN*127),np.round(np.clip(U,0,1)*65535)],1).astype(np.int64);uq,ix=np.unique(key,axis=0,return_inverse=True);b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    d[n]={'s':s,'t':0,'p':b(uq[:,:3],'<i2'),'n':b(uq[:,3:6],'i1'),'u':b(uq[:,6:8],'<u2'),'i':b(ix.reshape(-1),'<u4' if len(uq)>65535 else '<u2'),'w':1 if len(uq)>65535 else 0}
os.makedirs(OUT+'m2b',exist_ok=True);open(OUT+'m2b/'+WH+'.js','w').write('window.M2BD='+json.dumps({'tex':[WH],'geo':d})+';')
from PIL import Image
for x in 'cn':Image.open(OUT+WH+'_'+x+'.jpg').save(OUT+'m2b/'+WH+'_'+x+'.webp',quality=84,method=6)
print('SET DONE',WH,flush=True)

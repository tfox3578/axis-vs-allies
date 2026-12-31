# The stone front of the world map's banner: two temple fronts, an arch, a stretch of wall and a plaque. 1 unit = 100 px on screen. All of it modelled here
import bpy,math,sys,random
from mathutils import Vector
OUT='/tmp/uib/';S=2
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=int(sys.argv[2]) if len(sys.argv)>2 else 48;s.cycles.use_denoising=True;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.render.image_settings.color_mode='RGBA';s.cycles.max_bounces=3
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.80,.86,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.62
    for rot,e,a,c in(((math.radians(52),0,math.radians(-38)),3.4,.06,(1,.95,.86)),((math.radians(70),0,math.radians(55)),.35,.5,(.8,.88,1))):
        l=bpy.data.lights.new('s','SUN');l.energy=e;l.angle=a;l.color=c;o=bpy.data.objects.new('s',l);o.rotation_euler=rot;s.collection.objects.link(o)
def stone(name='stone',a=(.60,.575,.51),b=(.43,.41,.36),scale=1.6):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];P.inputs['Roughness'].default_value=.86
    tc=n.new('ShaderNodeNewGeometry');N=n.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=scale;N.inputs['Detail'].default_value=9;N.inputs['Roughness'].default_value=.62;l.new(tc.outputs['Position'],N.inputs['Vector'])
    R=n.new('ShaderNodeValToRGB');R.color_ramp.elements[0].position=.36;R.color_ramp.elements[1].position=.66;R.color_ramp.elements[0].color=(*b,1);R.color_ramp.elements[1].color=(*a,1);l.new(N.outputs['Fac'],R.inputs[0])
    AO=n.new('ShaderNodeAmbientOcclusion');AO.inputs['Distance'].default_value=.16;AO.samples=8;p=n.new('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=1.7;l.new(AO.outputs['AO'],p.inputs[0])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['A'].default_value=(.10,.085,.06,1);l.new(p.outputs[0],mx.inputs['Factor']);l.new(R.outputs[0],mx.inputs['B']);l.new(mx.outputs['Result'],P.inputs['Base Color'])
    F=n.new('ShaderNodeTexNoise');F.inputs['Scale'].default_value=34;F.inputs['Detail'].default_value=6;l.new(tc.outputs['Position'],F.inputs['Vector']);B=n.new('ShaderNodeBump');B.inputs['Strength'].default_value=.22;B.inputs['Distance'].default_value=.02;l.new(F.outputs['Fac'],B.inputs['Height']);l.new(B.outputs[0],P.inputs['Normal']);return m
def wood():
    m=bpy.data.materials.new('wood');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];P.inputs['Roughness'].default_value=.38
    g=n.new('ShaderNodeNewGeometry');v=n.new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(16,16,1.1);l.new(g.outputs['Position'],v.inputs[0]);N=n.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=2.2;N.inputs['Detail'].default_value=8;l.new(v.outputs[0],N.inputs['Vector'])
    R=n.new('ShaderNodeValToRGB');e=R.color_ramp.elements;e[0].position=.33;e[1].position=.7;e[0].color=(.028,.008,.004,1);e[1].color=(.115,.034,.016,1);l.new(N.outputs['Fac'],R.inputs[0]);l.new(R.outputs[0],P.inputs['Base Color']);return m
def flat(c,r=.5,met=0):
    m=bpy.data.materials.new('f');m.use_nodes=True;P=m.node_tree.nodes['Principled BSDF'];P.inputs['Base Color'].default_value=(*c,1);P.inputs['Roughness'].default_value=r;P.inputs['Metallic'].default_value=met;return m
def put(o,m,bev=.012):
    o.data.materials.clear();o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2;b.limit_method='ANGLE'
    return o
def box(m,x0,x1,z0,z1,d0,d1,bev=.012):   # d: how far it stands out toward the viewer
    bpy.ops.mesh.primitive_cube_add(size=1,location=((x0+x1)/2,-(d0+d1)/2,(z0+z1)/2));o=bpy.context.object;o.scale=(x1-x0,abs(d1-d0),z1-z0);bpy.ops.object.transform_apply(location=False,scale=True);return put(o,m,bev)
def poly(m,P,d0,d1,bev=.01):   # an outline in x,z pushed out from d0 to d1
    me=bpy.data.meshes.new('p');n=len(P);V=[(x,-d0,z) for x,z in P]+[(x,-d1,z) for x,z in P];F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n+0,(i+1)%n+n,i+n) for i in range(n)];me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('p',me);bpy.context.scene.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False);return put(o,m,bev)
def lathe(m,x,d,prof,seg=48,flute=0):   # prof: (radius, height); flutes cut into the shaft
    V=[];F=[];n=len(prof)
    for r,z in prof:
        for i in range(seg):
            a=i/seg*math.tau;q=r
            if flute and r<0:q=-r;q-=flute*max(0,math.sin(a*16))**.7*1 if math.sin(a*16)>0 else 0
            else:q=abs(r)
            V.append((x+math.cos(a)*q,-d+math.sin(a)*q,z))
    for j in range(n-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new('l');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('l',me);bpy.context.scene.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=not flute
    return put(o,m,0)
def column(m,x,z0,z1,r=.105,d=.16):
    box(m,x-r*1.5,x+r*1.5,z0,z0+.07,0,d+r*1.5);lathe(m,x,d,[(r*1.42,z0+.07),(r*1.5,z0+.09),(r*1.42,z0+.115),(r*1.12,z0+.125),(r*1.12,z0+.14),(r*1.28,z0+.15),(r*1.3,z0+.165),(r*1.2,z0+.18),(r,z0+.19)])
    zs=[z0+.19+(z1-.17-z0-.19)*i/8 for i in range(9)];lathe(m,x,d,[(-(r*(1-.13*(i/8)**1.6)),z) for i,z in enumerate(zs)],seg=192,flute=.013)
    q=r*.87;lathe(m,x,d,[(q,z1-.17),(q*1.16,z1-.16),(q*1.16,z1-.145),(q,z1-.135),(q*1.35,z1-.09)])
    # scrolls of the capital
    for s in(-1,1):
        for rr,dd in((.062,.0),(.044,.012),(.024,.022)):
            bpy.ops.mesh.primitive_cylinder_add(radius=rr,depth=.03,location=(x+s*r*1.12,-(d+r*1.02+dd),z1-.098),rotation=(math.pi/2,0,0));put(bpy.context.object,m,.008)
    box(m,x-r*1.15,x+r*1.15,z1-.115,z1-.06,0,d+r*1.05,.01);box(m,x-r*1.5,x+r*1.5,z1-.05,z1,0,d+r*1.4,.01)
def beam(m,x0,x1,z,D=.34,dent=True):   # architrave, frieze, teeth and cornice: .30 high
    box(m,x0,x1,z,z+.055,0,D-.08,.006);box(m,x0,x1,z+.055,z+.07,0,D-.06,.004);box(m,x0,x1,z+.07,z+.17,0,D-.10,.006)
    if dent:
        n=int(round((x1-x0)/.05));w=(x1-x0)/n
        for i in range(n):box(m,x0+w*(i+.18),x0+w*(i+.82),z+.17,z+.205,0,D-.02,.003)
    box(m,x0,x1,z+.17,z+.205,0,D-.08,0);box(m,x0-.0,x1+.0,z+.205,z+.24,0,D+.05,.008);box(m,x0,x1,z+.24,z+.265,0,D+.085,.01);box(m,x0,x1,z+.265,z+.30,0,D+.12,.012)
def leaf(m,x,z,a,l,d,w=.36):
    P=[];N=7
    for i in range(N+1):t=i/N;P.append((t*l,math.sin(t*math.pi)**.8*l*w*.5))
    P+= [(p[0],-p[1]) for p in P[-2:0:-1]];c,s=math.cos(a),math.sin(a);poly(m,[(x+p*c-q*s,z+p*s+q*c) for p,q in P],d,d+.03,.006)
def laurel(m,cx,cz,r,d,a0,a1,l=.085,n=11,side=1):
    for i in range(n):
        t=i/(n-1);a=a0+(a1-a0)*t;x,z=cx+math.cos(a)*r,cz+math.sin(a)*r;h=a+math.pi/2*(1 if a1>a0 else -1);q=l*(1-.35*t)
        for s in(-.55,.55):leaf(m,x,z,h+s,q,d+(.012 if s>0 else 0))
    m_=m;pts=[(cx+math.cos(a0+(a1-a0)*i/24)*r,cz+math.sin(a0+(a1-a0)*i/24)*r) for i in range(25)];tube(m_,pts,.009,d+.02)
def tube(m,P,r,d):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=3;s=c.splines.new('POLY');s.points.add(len(P)-1)
    for q,p in zip(s.points,P):q.co=(p[0],-(d if len(p)==2 else p[2]),p[1],1)
    o=bpy.data.objects.new('c',c);bpy.context.scene.collection.objects.link(o);o.data.materials.append(m);return o
def star(m,cx,cz,r,d,h=.05):   # a faceted star
    V=[(cx,-(d+h),cz)];F=[]
    for i in range(10):a=math.pi/2+i*math.pi/5;q=r if i%2==0 else r*.40;V.append((cx+math.cos(a)*q,-d,cz+math.sin(a)*q))
    F=[(0,1+i,1+(i+1)%10) for i in range(10)];me=bpy.data.meshes.new('s');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('s',me);bpy.context.scene.collection.objects.link(o);put(o,m,0)
def ball(m,x,z,d,r,sx=1,sy=1,sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=40,ring_count=20,location=(x,-d,z));o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.shade_smooth();return put(o,m,0)
def pediment(m,m2,x0,x1,z,h,relief):
    c=(x0+x1)/2;D=.34;poly(m2,[(x0-.0,z),(x1+.0,z),(c,z+h+.0)],0,.12,0)
    L=math.hypot(c-x0,h);t=.062
    for s in(-1,1):
        xe=x0-.05 if s<0 else x1+.05;P=lambda k0,k1:[(xe,z+k0),(c,z+h+k0),(c,z+h+k1),(xe,z+k1)]
        poly(m,P(-.045,-.0),0,D-.02,.004);poly(m,P(.0,.03),0,D+.06,.006);poly(m,P(.03,.066),0,D+.12,.008)
        n=int(L/.055)
        for i in range(2,n-1):
            k=(i+.5)/n;x=xe+(c-xe)*k;zz=z+h*k-.045;box(m,x-.016,x+.016,zz-.03,zz+.004,0,D-.02,.003)
    relief(c,z)
def globe(m,c,z):
    r=.185;zz=z+.215;ball(m,c,zz,.10,r,1,.55,1)
    for k in(-.62,0,.62):
        q=r*math.sqrt(1-k*k);tube(m,[(c+math.cos(a)*q*1.01,zz+k*r,.10+abs(math.sin(a))*q*.57) for a in[math.pi*i/20 for i in range(21)]],.0055,0)
    for k in(-.7,0,.7):tube(m,[(c+math.sin(k)*math.cos(b)*r*1.01,zz+math.sin(b)*r*1.01,.10+math.cos(k)*math.cos(b)*r*.57) for b in[-math.pi/2+math.pi*i/20 for i in range(21)]],.0055,0)
    for s in(-1,1):
        for i in range(9):
            t=i/8;x=c+s*(.27+t*.62);zq=z+.075+.045*math.sin(t*3)+(.05*(1-t));h=(0 if s>0 else math.pi)+s*(.12-.2*t)
            for u in(-.6,.6):leaf(m,x,zq,h+u,.13*(1-.45*t),.12)
        tube(m,[(c+s*(.2+.8*i/12),z+.07+.045*math.sin(i/12*3)+.05*(1-i/12)) for i in range(13)],.009,.135)
def arms(m,c,z):   # a shield with a star over crossed rifles and laurel
    for s in(-1,1):
        a=math.radians(12.5);dx,dz=math.cos(a),math.sin(a);x0,z0=c-s*.62,z+.075
        P=lambda t,o:(x0+s*(dx*t)-s*dz*o,z0+dz*t+dx*o)
        poly(m,[P(0,-.045),P(.30,-.012),P(.72,-.010),P(.72,.022),P(.33,.026),P(.27,.030),P(0,.020)],.12,.165,.008);tube(m,[P(.7,.008),P(1.10,.008)],.0105,.145);tube(m,[P(1.10,-.004),P(1.24,.0)],.007,.145);poly(m,[P(.42,-.05),P(.50,-.05),P(.49,0),P(.41,0)],.12,.15,.004)
    sh=[(-.15,.19),(-.10,.205),(0,.19),(.10,.205),(.15,.19),(.155,.06),(.12,-.03),(.06,-.085),(0,-.115),(-.06,-.085),(-.12,-.03),(-.155,.06)];poly(m,[(c+x,z+.19+y) for x,y in sh],.13,.20,.014);poly(m,[(c+x*.80,z+.195+y*.80) for x,y in sh],.20,.212,.004);star(m,c,z+.235,.085,.212,.03)
    for s in(-1,1):
        for i in range(7):
            t=i/6;x=c+s*(.66+t*.36);h=(0 if s>0 else math.pi)
            for u in(-.55,.55):leaf(m,x,z+.05+.02*math.sin(t*3),h+u,.10*(1-.4*t),.12)
def shot(name,x0,x1,z0,z1):
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=max(x1-x0,z1-z0);o=bpy.data.objects.new('c',c);o.location=((x0+x1)/2,-20,(z0+z1)/2);o.rotation_euler=(math.pi/2,0,0);s.collection.objects.link(o);s.camera=o;s.render.resolution_x=round((x1-x0)*100*S);s.render.resolution_y=round((z1-z0)*100*S);s.render.filepath=OUT+name+'.png';bpy.ops.render.render(write_still=True);print('done',name,flush=True)
W=3.6;ZB=1.74
def temple(kind):
    reset();m=stone();m2=stone('back',(.47,.45,.40),(.33,.315,.28));dk=flat((.012,.011,.009),.8)
    box(m2,0,W,0,ZB,-.1,0,0);box(m,0,W,0,.10,0,.36);box(m,0,W,.10,.17,0,.31);
    if kind=='left':
        for x in(.17,.47,W-.47,W-.17):column(m,x,.17,ZB)
        for i in range(8):   # courses of the wall between the pairs
            for a,b in((0,.66),(W-.66,W)):box(m2,a,b,.17+i*.196,.17+i*.196+.186,0,.03,.008)
        box(m,.66,W-.66,.17,.30,0,.16);box(m,.66,W-.66,1.60,ZB,0,.10);box(dk,.70,W-.70,.31,1.59,0,.02,0)
    else:
        for x in(.17,W-.17):column(m,x,.17,ZB)
        box(dk,.34,W-.34,.17,ZB,0,.02,0)
    beam(m,-.0,W,ZB);pediment(m,m2,.02,W-.02,ZB+.30,.62,(lambda c,z:globe(m,c,z)) if kind=='left' else(lambda c,z:arms(m,c,z)));shot('wb_'+kind,0,W,0,2.80)
AW=1.76
def arch():
    reset();m=stone();m2=stone('back',(.44,.425,.385),(.30,.29,.26));wd=wood()
    r=.52;cx=AW/2;zc=.92
    # the wall round the opening: blocks cut to the curve
    pts=[(cx+math.cos(a)*r,zc+math.sin(a)*r) for a in[math.pi*i/28 for i in range(29)]]
    poly(m2,[(0,.17),(0,ZB),(cx,ZB)]+[p for p in pts if p[0]<=cx+1e-6]+[(cx-r,.17)],0,.12,0);poly(m2,[(cx,ZB),(AW,ZB),(AW,.17),(cx+r,.17)]+[p for p in pts if p[0]>=cx-1e-6],0,.12,0)
    for i in range(11):
        a0,a1=math.pi*i/11+.012,math.pi*(i+1)/11-.012
        if i==5:continue
        poly(m,[(cx+math.cos(a)*q,zc+math.sin(a)*q) for a,q in((a0,r),((a0+a1)/2,r),(a1,r),(a1,r+.13),((a0+a1)/2,r+.13),(a0,r+.13))],.1,.17,.008)
    for i in range(4):
        for s in(-1,1):x=cx+s*(r+.065);box(m,x-.065,x+.065,.17+i*.1875,.17+i*.1875+.18,.1,.17,.008)
    poly(m,[(cx-.075,zc+r-.05),(cx+.075,zc+r-.05),(cx+.115,zc+r+.24),(cx-.115,zc+r+.24)],.1,.26,.014)
    for i in range(7):
        for a,b in((0,cx-r-.14),(cx+r+.14,AW)):box(m2,a,b,.17+i*.224,.17+i*.224+.215,.1,.135,.008)
    # wooden panels in the opening
    box(wd,cx-r,cx+r,.17,zc+r,-.06,-.02,0)
    for i in range(6):box(wd,cx-r+i*(2*r/6)+.006,cx-r+(i+1)*(2*r/6)-.006,.17,zc+r,-.03,.0,.006)
    box(m,0,AW,0,.10,0,.36);box(m,0,AW,.10,.17,0,.31);beam(m,0,AW,ZB);shot('wb_arch',0,AW,0,2.10)
TW=1.0
def tile():
    reset();m=stone();wd=wood();box(wd,0,TW,.17,ZB,-.06,-.02,0)
    for i in range(5):box(wd,i*.2+.005,(i+1)*.2-.005,.17,ZB,-.03,.0,.006)
    box(m,0,TW,0,.10,0,.36,0);box(m,0,TW,.10,.17,0,.31,0)
    # no bevels at the ends, so that the lengths join without a seam
    D=.34
    for z0,z1,d in((0,.055,D-.08),(.055,.07,D-.06),(.07,.17,D-.10),(.17,.205,D-.08),(.205,.24,D+.05),(.24,.265,D+.085),(.265,.30,D+.12)):box(m,-1,TW+1,ZB+z0,ZB+z1,0,d,.006)
    for i in range(-3,23):box(m,i*.05+.009,i*.05+.041,ZB+.17,ZB+.205,0,D-.02,.003)
    shot('wb_tile',0,TW,0,2.10)
def col():
    reset();m=stone();column(m,.2,.17,ZB,r=.115);box(m,0,.4,0,.10,0,.40);box(m,0,.4,.10,.17,0,.35);beam(m,.0,.4,ZB,.38);shot('wb_col',0,.4,0,2.10)
def plaque():
    reset();m=stone('p',(.56,.545,.50),(.40,.385,.35));c=.62;box(m,.10,1.14,.10,1.0,0,.50,.02);box(m,.03,1.21,1.0,1.05,0,.56,.01);box(m,.0,1.24,1.05,1.12,0,.62,.014);box(m,.05,1.19,.04,.10,0,.56,.01);box(m,0.01,1.23,-.02,.04,0,.61,.012)
    d=flat((.05,.045,.035),.9);bpy.ops.mesh.primitive_torus_add(major_radius=.375,minor_radius=.022,major_segments=64,location=(c,-.50,.55),rotation=(math.pi/2,0,0));bpy.ops.object.shade_smooth();put(bpy.context.object,m,0)
    star(m,c,.565,.245,.50,.075);laurel(m,c,.55,.315,.495,-math.pi/2+.12,math.pi/2-.22,.105,12);laurel(m,c,.55,.315,.495,-math.pi/2-.12,-math.pi*1.5+.22,.105,12);shot('wb_plaque',0,1.24,0,1.14)
for k in sys.argv[1].split(','):{'left':lambda:temple('left'),'right':lambda:temple('right'),'arch':arch,'tile':tile,'col':col,'plaque':plaque}[k]()

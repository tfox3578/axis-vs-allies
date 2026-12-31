# Emblems for the command buttons, modelled and rendered for this game. x right, z up, d towards the viewer; every emblem lives in a box of -1..1
import bpy,bmesh,math,sys,os
from mathutils import Vector,Matrix
S=bpy.context.scene;pi=math.pi;cos,sin=math.cos,math.sin
def reset():
    for c in(bpy.data.objects,bpy.data.meshes,bpy.data.curves,bpy.data.materials,bpy.data.lights,bpy.data.cameras):
        for o in list(c):c.remove(o)
    MM.clear()
MM={}
def M(name,c=None,r=.4,m=0,e=0,n=.12):
    if name in MM:return MM[name]
    a=bpy.data.materials.new(name);a.use_nodes=True;N=a.node_tree.nodes;L=a.node_tree.links;P=N['Principled BSDF'];P.inputs['Roughness'].default_value=r;P.inputs['Metallic'].default_value=m
    t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5;t.inputs['Detail'].default_value=6;g=N.new('ShaderNodeNewGeometry');L.new(g.outputs['Position'],t.inputs['Vector'])
    R=N.new('ShaderNodeValToRGB');R.color_ramp.elements[0].position=.3;R.color_ramp.elements[1].position=.7;R.color_ramp.elements[0].color=(*[x*(1-n*3) for x in c],1);R.color_ramp.elements[1].color=(*[min(1,x*(1+n)) for x in c],1);L.new(t.outputs['Fac'],R.inputs[0])
    A=N.new('ShaderNodeAmbientOcclusion');A.inputs['Distance'].default_value=.18;A.samples=8;L.new(R.outputs[0],A.inputs['Color']);X=N.new('ShaderNodeMix');X.data_type='RGBA';X.inputs['A'].default_value=(*[x*.12 for x in c],1);L.new(A.outputs['AO'],X.inputs['Factor']);L.new(R.outputs[0],X.inputs['B']);L.new(X.outputs[2],P.inputs['Base Color'])
    if e:P.inputs['Emission Color'].default_value=(*c,1);P.inputs['Emission Strength'].default_value=e
    MM[name]=a;return a
st=lambda:M('st',(.62,.64,.65),.3,.9);dk=lambda:M('dk',(.09,.095,.09),.45,.5);br=lambda:M('br',(.85,.52,.14),.28,.95);go=lambda:M('go',(1,.62,.05),.3,.55);cu=lambda:M('cu',(.80,.30,.13),.35,.9)
ol=lambda:M('ol',(.20,.25,.085),.55,.05);ol2=lambda:M('ol2',(.29,.35,.13),.55,.05);wd=lambda:M('wd',(.42,.21,.075),.6);wl=lambda:M('wl',(.66,.42,.19),.6);pa=lambda:M('pa',(.93,.86,.66),.8,n=.04);red=lambda:M('red',(.80,.030,.018),.35);blu=lambda:M('blu',(.045,.12,.62),.5)
sb=lambda:M('sb',(.60,.48,.27),.9);co=lambda:M('co',(.46,.45,.41),.9);ru=lambda:M('ru',(.018,.018,.018),.7);wh=lambda:M('wh',(.92,.92,.88),.6,n=.03);gr=lambda:M('gr',(.05,.38,.06),.5);yl=lambda:M('yl',(1,.82,.05),.4);gl=lambda:M('gl',(.10,.30,.50),.08,.3)
f1=lambda:M('f1',(1,.10,.01),.6,0,1.1);f2=lambda:M('f2',(1,.42,.02),.6,0,1.6);f3=lambda:M('f3',(1,.85,.25),.6,0,2.2);ink=lambda:M('ink',(.05,.045,.05),.9)
def put(me,m,sm=0,bv=0,seg=2):
    o=bpy.data.objects.new('o',me);S.collection.objects.link(o);me.materials.append(m)
    if sm:
        for p in me.polygons:p.use_smooth=True
        d=o.modifiers.new('e','EDGE_SPLIT');d.split_angle=math.radians(sm)
    if bv:d=o.modifiers.new('b','BEVEL');d.width=bv;d.segments=seg;d.limit_method='ANGLE'
    return o
V=lambda x,z,d=0:Vector((x,-d,z))
def ext(m,P,d0,d1,bv=.025):   # a flat shape with thickness
    a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
    if a<0:P=P[::-1]
    n=len(P);me=bpy.data.meshes.new('m');me.from_pydata([V(x,z,d0) for x,z in P]+[V(x,z,d1) for x,z in P],[],[tuple(range(n,2*n)),tuple(range(n-1,-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]);me.update();return put(me,m,35,bv)
def box(m,x,z,d,w,h,t,a=0,bv=.03):
    c,s=cos(a),sin(a);return ext(m,[(x+u*c-v*s,z+u*s+v*c) for u,v in((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))],d-t/2,d+t/2,bv)
def turn(m,p,q,prof,n=40):   # turned round the line p to q. prof: (how far along 0..1, radius)
    p,q=V(*p),V(*q);ax=(q-p);u=ax.normalized().orthogonal().normalized();w=ax.normalized().cross(u);vs=[];fs=[]
    for t,r in prof:
        for i in range(n):a=i/n*2*pi;vs.append(p+ax*t+(u*cos(a)+w*sin(a))*max(r,.0005))
    for j in range(len(prof)-1):
        for i in range(n):fs.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    fs+=[tuple(range(n-1,-1,-1)),tuple(range((len(prof)-1)*n,len(prof)*n))];me=bpy.data.meshes.new('t');me.from_pydata(vs,[],fs);me.update();bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return put(me,m,32)
def cyl(m,p,q,r,r2=None):r2=r if r2 is None else r2;k=.04;return turn(m,p,q,[(0,r*.9),(k,r),(1-k,r2),(1,r2*.9)])
def ball(m,x,z,d,r,sx=1,sz=1,sd=1,a=0):
    me=bpy.data.meshes.new('b');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=32,v_segments=18,radius=r);bm.to_mesh(me);bm.free();o=put(me,m,60);o.matrix_world=Matrix.Translation(V(x,z,d))@Matrix.Rotation(-a,4,'Y')@Matrix.Diagonal((sx,sd,sz,1));return o
def tube(m,P,r,r2=None):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=5;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(P)-1)
    for i,p in enumerate(P):s.points[i].co=(*V(*p),1);s.points[i].radius=1 if r2 is None else 1+(r2/r-1)*i/(len(P)-1)
    o=bpy.data.objects.new('c',c);S.collection.objects.link(o);c.materials.append(m)
    for s in c.splines:s.use_smooth=True
    return o
def ring(m,x,z,d,R,r,tilt=0,az=0):
    P=[]
    for i in range(65):a=i/64*2*pi;u=cos(a)*R;v=sin(a)*R;P.append((x+u*cos(az)-v*cos(tilt)*sin(az),z+u*sin(az)+v*cos(tilt)*cos(az),d+v*sin(tilt)))
    return tube(m,P,r)
circ=lambda x,z,r,n=40:[(x+cos(i/n*2*pi)*r,z+sin(i/n*2*pi)*r) for i in range(n)]
rot=lambda P,x,z,a:[(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)) for u,v in P]
# ---- parts
def gear(m,x,z,d,r,n=12,a=0,t=.2):
    P=[]
    for i in range(n):
        for q,k in((-.30,.80),(-.20,1),(.20,1),(.30,.80)):b=a+(i+q)/n*2*pi;P.append((x+cos(b)*r*k,z+sin(b)*r*k))
    ext(m,P,d-t/2,d+t/2,.02);turn(m,(x,z,d),(x,z,d+t*.8),[(0,r*.62),(.9,r*.60),(.92,r*.50),(.75,r*.44),(.75,r*.24),(1,r*.22)]);turn(dk(),(x,z,d),(x,z,d+t*.86),[(0,r*.12),(1,r*.12)])
def shell(x,z,h,r,a=0,d=.1,tip=None,cs=None):
    ux,uz=-sin(a),cos(a);p=lambda t:(x+ux*(t-.5)*h,z+uz*(t-.5)*h,d);turn(cs or br(),p(0),p(.62),[(0,r*1.02),(.04,r*1.08),(.07,r*.92),(.10,r),(.95,r),(1,r*.93)]);turn(tip or cu(),p(.60),p(1),[(0,r*.90),(.25,r*.88),(.5,r*.70),(.75,r*.42),(.93,r*.14),(1,.01)])
def bomb(x,z,h,r,a=0,d=.1,m=None):
    m=m or ol2();ux,uz=-sin(a),cos(a);p=lambda t,o=0:(x+ux*(.5-t)*h+uz*o,z+uz*(.5-t)*h-ux*o,d);turn(m,p(0),p(1),[(0,r*.22),(.28,r*.30),(.45,r*.85),(.6,r),(.78,r*.95),(.90,r*.66),(.97,r*.3),(1,.01)]);turn(yl(),p(.50),p(.55),[(0,r*.96),(1,r*1.02)])
    for o in(-1,1):ext(m,[p(0,o*r*1.0)[:2],p(.20,o*r*1.0)[:2],p(.36,o*r*.3)[:2],p(.02,o*r*.1)[:2]],d-.02,d+.02,.006)
    ext(m,[p(0,-.03)[:2],p(0,.03)[:2],p(.36,.03)[:2],p(.36,-.03)[:2]],d,d+r*.95,.006)
def helmet(x,z,s,m=None,d=.2,net=0):
    m=m or ol2();turn(m,(x,z-.12*s,d),(x,z+.62*s,d),[(0,.86*s),(.05,.90*s),(.10,.80*s),(.22,.66*s),(.45,.62*s),(.68,.52*s),(.86,.34*s),(.96,.15*s),(1,.01)],56);tube(wd(),[(x-.52*s,z-.1*s,d+.3*s),(x-.36*s,z-.48*s,d+.42*s),(x,z-.62*s,d+.45*s),(x+.36*s,z-.48*s,d+.42*s),(x+.52*s,z-.1*s,d+.3*s)],.045*s)
def chev(x,z,w,d=.25,m=None,t=.15,h=.24):ext(m or go(),[(x-w,z),(x,z+h),(x+w,z),(x+w,z-t),(x,z+h-t),(x-w,z-t)],d,d+.10,.02)
def star(x,z,r,d,m,t=.16,k=.42):
    P=[(x+cos(pi/2+i*pi/5)*(r if i%2==0 else r*k),z+sin(pi/2+i*pi/5)*(r if i%2==0 else r*k)) for i in range(10)];me=bpy.data.meshes.new('s');me.from_pydata([V(*p,d) for p in P]+[V(x,z,d+t)],[],[(i,(i+1)%10,10) for i in range(10)]);me.update();put(me,m)
def crate(x,z,s,d=.2,a=0):
    box(wd(),x,z,d,s*1.7,s*1.7,.3,a,.01)
    for u,v,w,h in((0,.8,1.9,.32),(0,-.8,1.9,.32),(-.8,0,.32,1.4),(.8,0,.32,1.4)):q=rot([(u*s,v*s)],x,z,a)[0];box(wl(),*q,d+.18,w*s,h*s,.12,a,.015)
    box(wl(),x,z,d+.16,s*1.75,s*.26,.08,a+pi/4,.012)
def tank(x,z,s,m=None,d=.2,gun=0,plate=0):
    m=m or ol();q=lambda P:[(x+u*s,z+v*s) for u,v in P];ext(ru(),q([(-.82,-.42),(-.95,-.22),(-.80,-.05),(.80,-.05),(.96,-.20),(.78,-.42)]),d-.1,d+.22*s+.05,.03)
    if plate:
        for i in range(4):box(ol2(),x+(-.62+i*.415)*s,z-.14*s,d+.36,.385*s,.36*s,.05,0,.01)
    else:
        for i in range(5):turn(ol2(),(x+(-.62+i*.31)*s,z-.26*s,d+.2*s),(x+(-.62+i*.31)*s,z-.26*s,d+.34*s),[(0,.135*s),(.8,.135*s),(.85,.08*s),(1,.05*s)],24)
    ext(m,q([(-.92,-.06),(-.88,.14),(.55,.16),(.92,.02),(.94,-.08)]),d-.15,d+.26*s,.03);ext(m,q([(-.48,.14),(-.42,.44),(-.2,.52),(.22,.50),(.36,.36),(.40,.14)]),d-.08,d+.2*s,.05);cyl(m,(x+.3*s,z+.33*s,d+.06),(x+1.12*s,z+(.36+gun)*s,d+.06),.055*s);cyl(m,(x+1.06*s,z+(.355+gun)*s,d+.06),(x+1.2*s,z+(.365+gun)*s,d+.06),.08*s);box(m,x-.12*s,z+.54*s,d+.05,.26*s,.08*s,.2,0,.02)
def plane(x,z,s,a=0,m=None,d=.2,b=0):
    m=m or ol2();q=lambda P:rot([(u*s,v*s) for u,v in P],x,z,a);g=lambda u,v,e=0:(*q([(u,v)])[0],d+e);turn(m,g(0,-.92),g(0,.92),[(0,.03*s),(.15,.06*s),(.45,.12*s),(.72,.15*s),(.90,.13*s),(.97,.08*s),(1,.03*s)],28)
    ext(m,q([(-1,.10),(-.92,.30),(-.2,.42),(.2,.42),(.92,.30),(1,.10),(.86,.05),(.2,.02),(-.2,.02),(-.86,.05)]),d-.05,d+.03,.02);ext(m,q([(-.36,-.86),(-.32,-.70),(0,-.64),(.32,-.70),(.36,-.86),(0,-.92)]),d-.03,d+.03,.015);ball(gl(),*g(0,.12,.13*s),.10*s,.8,1.8,.7,a)
    if b:
        for u in(-.45,.45):turn(m,g(u,.10),g(u,.60),[(0,.04*s),(.4,.10*s),(.9,.10*s),(1,.05*s)],20)
    ext(st(),q([(-.36,.93),(.36,.93),(.36,.955),(-.36,.955)]),d,d+.03,.005)
    for u in(-.66,.66):ext(wh(),circ(*q([(u,.20)])[0],.09*s,20),d+.03,d+.045,.003);ext(blu(),circ(*q([(u,.20)])[0],.055*s,20),d+.045,d+.055,.002)
def flame(x,z,s,d=.2):
    for m,k,e,o in((f1(),1,0,0),(f2(),.68,.08,-.10),(f3(),.38,.16,-.2)):
        P=[(0,1.05),(.12,.62),(.36,.38),(.40,.72),(.62,.28),(.60,-.18),(.38,-.52),(0,-.62),(-.38,-.52),(-.60,-.18),(-.56,.20),(-.34,.52),(-.28,.24)];ext(m,[(x+u*s*k,z+(v*k+o)*s) for u,v in P],d+e,d+e+.10,.05)
def bag(x,z,d=.2,w=.36,a=0):ball(sb(),x,z,d,w,1,.52,.75,a)
def shovel(x,z,h,a=0,d=.3):
    q=lambda u,v,e=0:(*rot([(u*h,v*h)],x,z,a)[0],d+e);cyl(wl(),q(0,-.05),q(0,.42),.045);tube(wl(),[q(-.10,.46),q(-.09,.38),q(0,.35),q(.09,.38),q(.10,.46)],.028);cyl(wl(),q(-.11,.47),q(.11,.47),.04);ext(st(),[q(*p)[:2] for p in((-.15,-.12),(-.16,-.34),(-.09,-.48),(0,-.54),(.09,-.48),(.16,-.34),(.15,-.12),(.05,-.08),(-.05,-.08))],d-.03,d+.04,.02)
def coin(x,z,d,r=.16):turn(go(),(x,z,d),(x+.02,z+.05,d+.05),[(0,r),(.7,r),(.8,r*.8),(1,r*.78)],28)
def stack(x,z,n,r=.27,d=.2):
    for i in range(n):turn(go(),(x+(.02 if i%2 else -.015),z+i*.105,d),(x+(.02 if i%2 else -.015),z+i*.105+.092,d+.035),[(0,r*.94),(.12,r),(.88,r),(1,r*.93),(1,r*.75)],36)
def note(x,z,a,d,w=.95,h=.5):ext(gr(),rot([(-w/2,-h/2),(-w/6,-h/2+.05),(w/6,-h/2-.04),(w/2,-h/2),(w/2,h/2),(w/6,h/2-.04),(-w/6,h/2+.05),(-w/2,h/2)],x,z,a),d,d+.03,.008);ext(M('gn',(.35,.70,.28),.6),rot([(-w/2+.06,-h/2+.06),(w/2-.06,-h/2+.06),(w/2-.06,h/2-.06),(-w/2+.06,h/2-.06)],x,z,a),d+.028,d+.034,0);ext(gr(),circ(x,z,.14,24),d+.034,d+.045,.003)
def flag(x,z,s,m,d=.2,tail=1):   # pole and a cloth that ripples
    cyl(st(),(x,z-.95*s,d),(x-.16*s,z+.92*s,d),.045*s);ball(br(),x-.165*s,z+.96*s,d,.085*s);nx,nz=22,10;vs=[];fs=[]
    for i in range(nx+1):
        for j in range(nz+1):
            u=i/nx;v=j/nz;w=1.18-(.30*(1-abs(2*v-1)) if tail else 0);X=x-.13*s+u*w*s;Z=z+.86*s-v*.78*s-(1-0)*u*.05*s+.075*s*sin(u*6.5+.4)*(.3+u);vs.append(V(X+v*.065*s,Z,d+.10*sin(u*6.5+v*.8)*(u**.6)))
    for i in range(nx):
        for j in range(nz):a=i*(nz+1)+j;fs.append((a,a+1,a+nz+2,a+nz+1))
    me=bpy.data.meshes.new('f');me.from_pydata(vs,[],fs);me.update();o=put(me,m,80);k=o.modifiers.new('s','SOLIDIFY');k.thickness=.02
def arrow(m,P,w,d,hw=2.1,hl=.42,t=.12):   # a broad arrow along a path
    L=[];R=[];n=len(P)
    for i,p in enumerate(P):
        a=P[max(0,i-1)];b=P[min(n-1,i+1)];dx,dz=b[0]-a[0],b[1]-a[1];q=math.hypot(dx,dz);nx,nz=-dz/q,dx/q;k=w*(.55+.45*i/(n-1));L.append((p[0]+nx*k,p[1]+nz*k));R.append((p[0]-nx*k,p[1]-nz*k))
    ex,ez=P[-1];ext(m,L+[(ex+nx*w*hw,ez+nz*w*hw),(ex+dx/q*hl,ez+dz/q*hl),(ex-nx*w*hw,ez-nz*w*hw)]+R[::-1],d,d+t,.035)
def burst(x,z,s,d=.2):
    for m,k,e,n in((red(),1,0,11),(M('or',(1,.36,.02),.5,e=.25),.74,.08,10),(yl(),.46,.16,9)):ext(m,[(x+cos(i/n*pi+.2)*s*k*(1 if i%2==0 else .60),z+sin(i/n*pi+.2)*s*k*(1 if i%2==0 else .60)) for i in range(2*n)],d+e,d+e+.09,.02)
def X_(x,z,s,d=.5):box(red(),x,z,d,s*2,s*.5,.12,pi/4,.03);box(red(),x,z,d+.01,s*2,s*.5,.12,-pi/4,.03)
def howitzer(x,z,s,a=.5,L=1.25,d=.2):
    c,n=cos(a),sin(a);p=lambda t,o=0:(x+c*t*s-n*o*s,z+n*t*s+c*o*s,d+.1);cyl(ol(),p(-.35),p(L),.085*s,.06*s);cyl(ol(),p(L-.02),p(L+.16),.10*s);cyl(ol2(),p(-.42),p(.30),.135*s);cyl(ol2(),p(-.1,-.17),p(.55,-.17),.06*s);ext(ol2(),[(x+.05*s,z-.30*s),(x+.22*s,z+.40*s),(x+.32*s,z+.40*s),(x+.20*s,z-.32*s)],d-.35,d+.3,.02);tube(ol(),[(x,z-.12*s,d+.2),(x-.55*s,z-.42*s,d+.26),(x-1.0*s,z-.52*s,d+.3)],.07*s)
    turn(ru(),(x+.05*s,z-.22*s,d+.28),(x+.05*s,z-.22*s,d+.42),[(0,.34*s),(1,.34*s)]);turn(ol2(),(x+.05*s,z-.22*s,d+.4),(x+.05*s,z-.22*s,d+.46),[(0,.25*s),(.6,.24*s),(.7,.10*s),(1,.08*s)])
def rifle(x,z,s,a,d=.25,m=None):
    q=lambda P:rot([(u*s,v*s) for u,v in P],x,z,a);g=lambda u,v,e=0:(*q([(u,v)])[0],d+e);ext(m or wd(),q([(-1,-.24),(-1.02,.02),(-.55,.05),(-.40,.10),(.45,.08),(.45,-.02),(-.12,-.05),(-.34,-.07),(-.42,-.20),(-.50,-.18),(-.52,-.06)]),d-.06,d+.07,.03);cyl(dk(),g(-.2,.10),g(1.04,.09),.034*s);box(dk(),*g(-.16,.09)[:2],d+.03,.40*s,.11*s,.12,a,.015);cyl(st(),g(-.24,.08,.1),g(-.26,-.04,.18),.022*s);box(dk(),*g(.98,.14)[:2],d,.03*s,.09*s,.03,a,.004);tube(dk(),[g(-.36,-.05),g(-.32,-.15),g(-.2,-.15),g(-.16,-.05)],.014*s)
def truck(x,z,s,d=.2,ht=0):
    q=lambda P:[(x+u*s,z+v*s) for u,v in P];ext(ol(),q([(-1,-.12),(-1,.10),(.12,.10),(.12,-.12)]),d-.2,d+.25,.02);ext(sb() if not ht else ol(),q([(-1,.08),(-1,.5),(-.86,.62),(-.02,.62),(.10,.5),(.10,.08)] if not ht else [(-1,.08),(-1.02,.36),(.12,.36),(.12,.08)]),d-.15,d+.2,.05);ext(ol2(),q([(.12,-.14),(.12,.46),(.44,.46),(.56,.14),(.94,.10),(1,-.02),(1,-.16)]),d-.2,d+.24,.04);ext(gl(),q([(.20,.18),(.20,.38),(.40,.38),(.48,.18)]),d+.2,d+.255,.01)
    W=[(.68,)] if ht else [(-.72,),(-.34,),(.68,)]
    for w in W:turn(ru(),(x+w[0]*s,z-.24*s,d+.12),(x+w[0]*s,z-.24*s,d+.32),[(0,.20*s),(.1,.22*s),(.9,.22*s),(1,.19*s)]);turn(ol2(),(x+w[0]*s,z-.24*s,d+.3),(x+w[0]*s,z-.24*s,d+.35),[(0,.12*s),(1,.07*s)])
    if ht:
        ext(ru(),q([(-.92,-.42),(-1,-.24),(-.88,-.06),(-.1,-.06),(.04,-.22),(-.12,-.42)]),d,d+.28,.03)
        for i in range(4):turn(ol2(),(x+(-.8+i*.22)*s,z-.25*s,d+.26),(x+(-.8+i*.22)*s,z-.25*s,d+.36),[(0,.10*s),(1,.07*s)],20)
def sheet(x,z,w,h,a,d,lines=5):
    ext(pa(),rot([(-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2)],x,z,a),d,d+.02,.004)
    for i in range(lines):q=rot([(-w*.08 if i%2 else 0,h*.22-i*h*.135)],x,z,a)[0];box(ink(),*q,d+.02,w*(.60 if i%2 else .74),h*.030,.012,a,0)
I={}
def ic(f):I[f.__name__.strip('_')]=f;return f
@ic
def recruit():star(0,-.02,1.02,.0,st(),.12,.46);star(0,-.02,.80,.13,go(),.26,.42)
@ic
def rally():flag(-.42,.02,1.0,blu());arrow(yl(),[(.70,-.22),(.38,-.56)],.085,.35,2.3,.26,.08)
@ic
def ralx():flag(-.42,.02,1.0,blu());X_(.42,-.52,.36)
@ic
def tech():gear(st(),-.34,.28,.1,.66,14,.05);gear(st(),.46,-.42,.32,.54,12,.1)
@ic
def report():ext(wd(),rot([(-.62,-.88),(.62,-.88),(.62,.80),(-.62,.80)],0,-.04,.2),.0,.10,.04);sheet(.02,-.12,1.04,1.38,.2,.11,7);box(st(),-.17,.74,.22,.62,.20,.14,.2,.05);ring(st(),-.20,.90,.22,.12,.04)
@ic
def pack():arrow(red(),[(-.72+.0*i,-.86+.13*i) for i in range(7)]+[(-.72+.52*(1-cos(t)),-.02+.60*sin(t)) for t in[pi/2*k/9 for k in range(1,10)]]+[(.02,.58)],.20,.05,1.8,.52,.14);crate(.38,-.42,.46,.3)
@ic
def sell():note(-.25,.30,.35,.0,1.25,.68);note(.28,.18,-.28,.08,1.25,.68);note(0,-.05,.06,.16,1.25,.68);[coin(*p) for p in((-.62,-.55,.35,.24),(-.10,-.42,.40,.24),(.42,-.62,.42,.24),(.66,-.18,.36,.22),(.08,-.78,.5,.22))]
@ic
def regs():helmet(-.50,.32,.52,d=.0);helmet(.50,.32,.52,d=.0);helmet(0,-.10,.66,d=.45);box(red(),0,-.82,.5,1.8,.22,.1,0,.03)
@ic
def advinf():helmet(0,.22,.95);chev(0,-.62,.62,.6);chev(0,-.90,.62,.6)
@ic
def advarm():tank(-.08,.30,.86);chev(0,-.55,.62,.6);chev(0,-.84,.62,.6)
@ic
def superch():
    ring(st(),0,0,.2,.88,.10)
    for i in range(9):a=i/9*2*pi;ext(st(),rot([(.10,-.06),(.40,-.20),(.80,-.16),(.80,.08),(.40,.02),(.10,.08)],0,0,a),.08+.0*i,.16,.02)
    turn(cu(),(0,0,.1),(0,0,.5),[(0,.24),(.5,.22),(.85,.12),(1,.02)])
@ic
def airsup():
    for s in(-1,1):
        for i in range(4):ext(go(),[(s*.10,-.30-i*.13),(s*(.98-i*.17),.06-i*.17),(s*(.96-i*.17),-.08-i*.17),(s*.10,-.44-i*.13)],.0+i*.03,.08+i*.03,.02)
    plane(0,.18,.80,0,d=.35)
@ic
def ammoprod():gear(st(),.32,.30,.0,.62);shell(-.52,-.10,1.55,.21,d=.35);shell(-.02,-.22,1.35,.21,d=.45);shell(.48,-.34,1.10,.21,d=.5)
def barrel(x,z,s,d,m):turn(m,(x,z-.72*s,d),(x,z+.72*s,d+.18*s),[(0,.50*s),(.02,.54*s),(.05,.50*s),(.30,.50*s),(.33,.545*s),(.36,.50*s),(.63,.50*s),(.66,.545*s),(.69,.50*s),(.95,.50*s),(.98,.54*s),(1,.50*s),(1,.44*s),(.985,.43*s)],48)
@ic
def oilprod():gear(st(),.36,.34,.0,.60);barrel(-.28,-.10,1.05,.35,red());ball(M('oil',(.008,.007,.006),.06),.48,-.62,.6,.17,1,1,1);turn(M('oil'),(.48,-.56,.6),(.48,-.12,.6),[(0,.16),(.4,.09),(.8,.03),(1,.004)])
@ic
def conscr():sheet(-.22,.05,1.15,1.6,.12,.0,6);turn(red(),(-.42,-.52,.06),(-.42,-.52,.14),[(0,.18),(.8,.17),(1,.12)]);helmet(.40,-.22,.62,d=.4)
@ic
def constr():shovel(.0,.0,1.9,.72,.25);q=lambda u,v:rot([(u,v)],0,0,-.72)[0];cyl(wl(),(*q(0,-.85),.42),(*q(0,.62),.42),.06);box(st(),*q(0,.62),.45,.66,.26,.26,-.72,.04)
@ic
def diesel():
    box(ol(),-.05,-.28,.2,1.35,.70,.5,0,.05);box(st(),-.05,-.70,.2,1.15,.18,.42,0,.03)
    for i in range(4):cyl(st(),(-.55+i*.33,.05,.25),(-.55+i*.33,.52,.25),.13);tube(cu(),[(-.55+i*.33,.5,.3),(-.55+i*.33,.68,.34),(-.42+i*.33,.76,.32)],.035)
    tube(cu(),[(-.7,.78,.3),(.62,.78,.3),(.82,.6,.3)],.075);turn(dk(),(.74,-.30,.3),(.84,-.30,.3),[(0,.34),(1,.34)]);turn(st(),(-.05,-.28,.45),(-.05,-.28,.52),[(0,.20),(.6,.2),(.7,.12),(1,.1)])
@ic
def entr():shovel(.18,.12,1.75,-.28,.0);[bag(*p) for p in((-.55,-.66,.4,.36),(.10,-.68,.45,.38),(.70,-.66,.4,.34),(-.22,-.38,.4,.36),(.46,-.38,.42,.34),(-.72,-.36,.3,.26))]
@ic
def forage():
    ball(M('bread',(.62,.30,.09),.7),-.18,-.12,.2,.72,1.05,.60,.7,.25)
    for i in range(4):q=rot([(-.45+i*.30,.16)],-.18,-.02,.25)[0];box(M('crust',(.90,.66,.34),.9),*q,.66,.07,.34,.06,-.35,.02)
    ball(red(),.50,-.46,.7,.36,1,.95,1);tube(wd(),[(.50,-.14,.7),(.56,.06,.72)],.03);ext(gr(),rot([(0,0),(.14,.09),(.32,0),(.14,-.09)],.56,.02,.3),.72,.76,.01)
@ic
def garand():rifle(-.02,.10,.96,.72);[shell(.18+i*.19,-.56,.62,.075,0,.4) for i in range(4)];box(dk(),.46,-.78,.5,.80,.16,.1,0,.02)
@ic
def gyro():ring(br(),0,.08,.2,.80,.055);ring(st(),0,.08,.2,.68,.045,1.1,.2);turn(st(),(-.10,-.24,.1),(.10,.40,.3),[(0,.05),(.42,.06),(.42,.50),(.45,.54),(.55,.54),(.58,.50),(.58,.06),(1,.05)]);cyl(br(),(-.20,-.62,.15),(.20,.78,.25),.04);turn(dk(),(0,-.95,.2),(0,-.70,.2),[(0,.44),(.4,.42),(1,.12)])
@ic
def atw():
    a=.7;p=lambda t,o=0:(cos(a)*t-sin(a)*o,sin(a)*t+cos(a)*o+.12,.2);cyl(ol(),p(-1.05),p(.72),.13);turn(ol(),p(-1.12),p(-.95),[(0,.21),(1,.13)]);turn(dk(),p(.66),p(.73),[(0,.15),(1,.15)]);box(dk(),*p(-.18,-.20)[:2],.25,.10,.30,.1,a,.02);box(dk(),*p(.14,-.20)[:2],.25,.10,.26,.1,a,.02);bomb(.42,-.52,1.02,.17,pi/2+.70+pi,.5)
@ic
def firectl():
    for s in(-1,1):turn(dk(),(s*.36,.52,.1),(s*.42,-.50,.45),[(0,.20),(.12,.22),(.2,.17),(.45,.20),(.55,.33),(.95,.36),(1,.33)]);turn(gl(),(s*.42,-.49,.45),(s*.424,-.54,.47),[(0,.29),(1,.24)]);turn(br(),(s*.42,-.44,.43),(s*.423,-.50,.45),[(0,.37),(1,.36)])
    box(dk(),0,.06,.25,.42,.14,.14,0,.03);cyl(br(),(0,.34,.2),(0,-.16,.35),.075)
@ic
def fort():
    ext(co(),[(-.95,-.42),(-.72,.36),(.72,.36),(.95,-.42)],-.2,.35,.04);ext(co(),[(-.84,.32),(-.72,.56),(.72,.56),(.84,.32)],-.2,.46,.04);box(M('hole',(.004,.004,.004),1),0,.04,.34,.95,.20,.06,0,.01);cyl(dk(),(.02,.03,.3),(.10,-.02,.95),.05);[bag(-.72+i*.48,-.62,.55,.29) for i in range(4)];[bag(-.48+i*.48,-.44,.5,.27) for i in range(3)]
@ic
def logis():truck(-.02,-.22,.92);arrow(yl(),[(-.75,.62),(.40,.62)],.09,.2,2.3,.32,.08)
@ic
def mguns():
    a=.12;p=lambda t,o=0,e=0:(cos(a)*t-sin(a)*o-.05,sin(a)*t+cos(a)*o+.22,.3+e);cyl(dk(),p(.2),p(1.0),.035);cyl(ol(),p(-.05),p(.72),.12);box(dk(),*p(-.32)[:2],.3,.62,.26,.22,a,.03);box(wd(),*p(-.72,-.08)[:2],.3,.12,.34,.12,a,.03);box(ol2(),*p(-.25,-.34)[:2],.5,.36,.32,.2,a,.02);[shell(*p(-.12+i*.0-.05*i,-.10-.05*i)[:2],.26,.03,pi/2,.5+.02*i) for i in range(3)]
    for q in((-.70,-.85,.5),(.62,-.85,.5),(.10,-.72,-.3)):cyl(ol(),(-.05,.02,.25),q,.05)
@ic
def mortars():cyl(ol(),(-.30,-.66,.1),(.36,.78,.3),.155);turn(ol2(),(.33,.71,.3),(.37,.80,.3),[(0,.19),(1,.18)]);box(ol2(),-.36,-.78,.15,.72,.16,.5,0,.03);[cyl(st(),(.22,.42,.35),q,.05) for q in((.72,-.80,.5),(.34,-.82,.7))];cyl(st(),(.44,-.50,.55),(.68,-.50,.45),.03);bomb(-.62,.40,.72,.15,.0,.4)
@ic
def irecon():box(dk(),0,-.08,.2,1.62,1.02,.4,0,.09);box(st(),0,.46,.2,1.0,.18,.34,0,.05);turn(st(),(.05,-.10,.4),(.05,-.10,.72),[(0,.44),(.5,.44),(.55,.40),(1,.40),(1,.32),(.8,.30)]);turn(gl(),(.05,-.10,.6),(.05,-.10,.70),[(0,.30),(.6,.24),(1,.06)]);cyl(red(),(-.58,.50,.2),(-.58,.66,.2),.10);box(gl(),.60,.24,.41,.26,.20,.04,0,.02);tube(wd(),[(-.8,.3,.2),(-.72,.78,.1),(0,.98,.0),(.72,.78,.1),(.8,.3,.2)],.04)
@ic
def payload():box(ol(),0,.80,.1,1.5,.18,.3,0,.04);[cyl(st(),(x,.76,.2),(x,.55,.2),.04) for x in(-.5,.02,.54)];bomb(-.50,-.05,1.35,.23,0,.2);bomb(.54,-.05,1.35,.23,0,.2);bomb(.02,-.16,1.5,.26,0,.5)
@ic
def longr():
    howitzer(-.36,-.40,.74,.78);arrow(yl(),[(-.02+.86*u,.42+1.35*u*(1-u)*1.25-.42*u*u) for u in[i/14 for i in range(15)]],.045,.3,3.2,.30,.07);burst(.72,-.52,.34,.3)
@ic
def marks():
    for i,(r,m) in enumerate(((.92,wh()),(.72,red()),(.52,wh()),(.32,red()),(.13,yl()))):turn(m,(0,0,i*.03),(0,0,i*.03+.06),[(0,r),(.8,r),(1,r*.985)],64)
    for x,z in((.05,.08),(-.16,-.05),(.14,-.18),(.30,.34)):turn(M('hole',(.004,.004,.004),1),(x,z,.15),(x,z,.215),[(0,.055),(1,.055)],16)
def wrench(x,z,s,a,d=.35):
    P=[(-.10,-.62),(.10,-.62),(.10,.42),(.30,.60),(.32,.88),(.14,1.0),(.14,.74),(0,.66),(-.14,.74),(-.14,1.0),(-.32,.88),(-.30,.60),(-.10,.42)];ext(st(),rot([(u*s,v*s) for u,v in P],x,z,a),d-.05,d+.10,.03);q=rot([(0,-.72*s)],x,z,a)[0];ring(st(),*q,d+.02,.17*s,.075*s)
@ic
def reliab():gear(dk(),.14,.12,.0,.78,14);wrench(-.05,-.05,1.0,.75,.35)
@ic
def mechprod():gear(st(),.30,.36,.0,.58);truck(-.02,-.36,.92,.35,1)
@ic
def surplus():stack(-.54,-.72,6);stack(.08,-.80,11,d=.35);stack(.62,-.72,4,d=.45);coin(.60,.30,.4,.27);coin(-.55,.30,.35,.24)
@ic
def napalm():flame(.02,-.22,1.0,.0);bomb(.0,.22,1.30,.23,.5,.5,M('na',(.50,.52,.50),.35,.7))
@ic
def panzerf():
    a=.75;p=lambda t,o=0:(cos(a)*t-sin(a)*o,sin(a)*t+cos(a)*o,.25);cyl(sb(),p(-1.12),p(.36),.105);turn(sb(),p(.30),p(1.18),[(0,.09),(.18,.12),(.38,.30),(.60,.31),(.85,.16),(.97,.07),(1,.01)]);box(dk(),*p(.10,.17)[:2],.3,.10,.26,.05,a,.01);[turn(red(),p(t),p(t+.05),[(0,.112),(1,.112)]) for t in(-.9,-.72)]
@ic
def plenty():
    box(wd(),0,0,.05,1.9,.34,.06,-.35,.02)
    for i in range(7):q=rot([(-.84+i*.28,.04)],0,0,-.35)[0];shell(*q,1.05,.105,-.35,.2)
@ic
def prox():shell(-.18,-.12,1.62,.30,-.0,.2,st(),ol2());turn(red(),(-.18,.42,.2),(-.18,.72,.2),[(0,.10),(.3,.13),(1,.02)]);[tube(yl(),[(-.18+cos(t)*r,.60+sin(t)*r*.9,.25) for t in[-.75+1.5*k/16 for k in range(17)]],.045) for r in(.42,.66,.90)]
@ic
def schurz():tank(-.10,-.08,.92,plate=1);chev(0,.62,.40,.3)
@ic
def seal():turn(ol2(),(-.86,-.06,.2),(.86,-.06,.2),[(0,.06),(.05,.30),(.14,.46),(.5,.50),(.86,.46),(.95,.30),(1,.06)],48);[turn(dk(),(x-.05,-.06,.2),(x+.05,-.06,.2),[(0,.505),(1,.505)]) for x in(-.42,.42)];cyl(st(),(0,.40,.25),(0,.62,.25),.12);ext(wh(),circ(0,-.16,.30),.66,.74,.01);box(red(),.0,-.16,.77,.40,.14,.06,0,.02);box(red(),.0,-.16,.772,.14,.40,.06,0,.02)
@ic
def special():
    q=lambda u,v:rot([(u,v)],.02,-.08,-.55)[0];ext(st(),[q(*p) for p in((-.10,.10),(-.10,-.70),(0,-.98),(.10,-.70),(.10,.10))],.15,.22,.03);box(br(),*q(0,.14),.2,.52,.12,.16,-.55,.04);cyl(wd(),(*q(0,.18),.2),(*q(0,.68),.2),.085);ball(br(),*q(0,.74),.2,.12);ball(red(),-.28,.42,.5,.52,1.1,.48,.8,.22);box(ink(),-.32,.22,.72,.92,.12,.3,.22,.04);star(-.52,.34,.17,.93,go(),.06)
@ic
def tankprod():gear(st(),.10,.38,.0,.62,14);tank(-.10,-.42,.88,d=.35)
@ic
def sahar():
    tube(wd(),[(-1,.10,-.1),(-.6,.12,.2),(0,.14,.3),(.6,.12,.2),(1,.10,-.1)],.10)
    for s in(-1,1):turn(dk(),(s*.42,0,.2),(s*.42,0,.5),[(0,.42),(.7,.42),(1,.37)]);turn(M('am',(.75,.36,.05),.08,.2),(s*.42,0,.46),(s*.42,0,.54),[(0,.33),(.5,.30),(1,.10)])
    box(st(),0,.02,.4,.16,.10,.1,0,.02);ball(sb(),0,-.92,.0,.9,1.1,.32,.6)
@ic
def folg():
    turn(wh(),(0,.05,.2),(0,.88,.25),[(0,.88),(.10,.90),(.35,.82),(.62,.62),(.85,.34),(1,.02)],16)
    for i in range(5):x=-.84+i*.42;cyl(sb(),(x,.06,.45),(x*.08,-.52,.35),.014)
    ball(ol2(),0,-.86,.35,.17,.8,1.3,.8);ball(ol(),0,-.56,.35,.12)
@ic
def g9053():howitzer(-.42,-.34,.70,1.0,1.55);chev(.62,-.30,.30,.4);chev(.62,-.58,.30,.4)
@ic
def serie5():plane(.06,.06,.86,-.70,d=.3);[box(yl(),-.72+i*.20,-.44-i*.17,.2,.5,.055,.04,pi/2-.70,.01) for i in range(3)]
@ic
def bombe():plane(0,-.18,.72,0,d=.3,b=1);plane(-.62,.52,.36,0,d=.35);plane(.62,.52,.36,0,d=.35)
@ic
def scout():plane(-.12,.10,.74,.5,d=.2);ring(br(),.42,-.42,.6,.36,.06);turn(gl(),(.42,-.42,.5),(.42,-.42,.56),[(0,.34),(1,.33)]);cyl(wd(),(.66,-.68,.6),(.90,-.92,.6),.08)
@ic
def ask():turn(go(),(-.15,.15,.1),(-.15,.18,.24),[(0,.66),(.7,.66),(.8,.55),(1,.54)],48);star(-.15,.16,.38,.24,go(),.08);arrow(gr(),[(.75,-.55),(.12,-.72)],.12,.4,2.2,.36)
@ic
def give():turn(go(),(-.15,.15,.1),(-.15,.18,.24),[(0,.66),(.7,.66),(.8,.55),(1,.54)],48);star(-.15,.16,.38,.24,go(),.08);arrow(red(),[(-.45,-.72),(.35,-.62)],.12,.4,2.2,.40)
@ic
def fast():
    turn(br(),(0,-.06,.0),(0,-.06,.24),[(0,.78),(.8,.80),(1,.74),(1,.68),(.7,.66)],56);turn(wh(),(0,-.06,.1),(0,-.06,.26),[(0,.68),(1,.68)],56);cyl(br(),(0,.70,.1),(0,.92,.1),.11);[box(ink(),cos(k*pi/6)*.56,-.06+sin(k*pi/6)*.56,.27,.14,.05,.03,k*pi/6,0) for k in range(12)];box(red(),.14,.12,.31,.52,.08,.03,.92,.01);ball(dk(),0,-.06,.32,.08)
sk=lambda:M('sk',(.80,.50,.31),.55,n=.05)
@ic
def move():
    le=M('le',(.20,.085,.03),.4);ext(le,[(-.42,.92),(.26,.92),(.24,.30),(.34,-.06),(.86,-.30),(.94,-.52),(.92,-.64),(-.46,-.64),(-.48,-.30),(-.38,.2)],-.12,.30,.10);ext(ru(),[(-.50,-.62),(.96,-.62),(.96,-.80),(.10,-.80),(.02,-.74),(-.12,-.74),(-.14,-.88),(-.50,-.88)],-.15,.34,.03);box(M('le2',(.33,.16,.06),.5),-.08,.84,.1,.74,.16,.46,0,.04)
    for i in range(5):tube(pa(),[(.02+i*.075,.42-i*.16,.33),(.24+i*.095,.50-i*.155,.30)],.028)
    for i in range(3):box(yl(),-.80,.30-i*.32,.1,.36-.06*i,.07,.06,0,.02)
@ic
def amove():
    ring(red(),0,0,.1,.66,.10);ring(dk(),0,0,.05,.66,.135)
    for i in range(4):a=i*pi/2;box(red(),cos(a)*.66,sin(a)*.66,.22,.56,.13,.12,a,.03)
    ball(yl(),0,0,.2,.10)
@ic
def run():
    o=ol2();ball(sk(),.30,.60,.2,.17);helmet(.31,.66,.27,d=.22);tube(o,[(.20,.36,.2),(.02,.02,.2),(-.06,-.10,.2)],.20);tube(o,[(.16,.34,.38),(-.22,.24,.45),(-.36,-.04,.45)],.085);ball(sk(),-.38,-.10,.45,.09);tube(o,[(.24,.34,.05),(.52,.12,.15),(.78,.28,.2)],.085);ball(sk(),.82,.31,.2,.09);tube(o,[(-.04,-.10,.3),(.36,-.22,.4),(.28,-.62,.35)],.115);box(dk(),.36,-.72,.4,.36,.15,.2,.0,.05);tube(o,[(-.06,-.12,.05),(-.36,-.44,.05),(-.78,-.40,.0)],.11);box(dk(),-.90,-.30,.05,.15,.36,.2,.0,.05)
    for i in range(3):box(yl(),-.80,.62-i*.24,.1,.44-.08*i,.06,.05,0,.02)
@ic
def stop():
    P=[(cos(pi/8+i*pi/4),sin(pi/8+i*pi/4)) for i in range(8)];ext(wh(),[(x*.98,z*.98) for x,z in P],0,.12,.03);ext(red(),[(x*.86,z*.86) for x,z in P],.10,.17,.02);ext(wh(),[(-.30,-.10),(-.26,-.42),(-.10,-.62),(.20,-.62),(.36,-.40),(.36,.02),(-.30,.02)],.18,.32,.05)
    for x,h in((-.225,.40),(-.045,.56),(.135,.52),(.30,.34)):cyl(wh(),(x,-.05,.25),(x,h,.25),.078)
    cyl(wh(),(-.24,-.34,.25),(-.52,-.02,.27),.085)
@ic
def all():
    for x,z,a,d in((.26,.02,-.28,.0),(-.24,-.10,.24,.22)):
        P=[]
        for cz,b in((.34,0),(-.34,pi)):P+=[(cos(b+i/14*pi)*.32,cz+sin(b+i/14*pi)*.32) for i in range(15)]
        ext(st(),rot(P,x,z,a),d,d+.10,.04);[box(dk(),*rot([(0,.12-i*.17)],x,z,a)[0],d+.11,.38-(i%2)*.1,.055,.03,a,.0) for i in range(4)];ring(st(),*rot([(0,.55)],x,z,a)[0],d+.1,.07,.025)
    for i in range(13):t=i/12*pi;ball(br(),.02+cos(t)*.52,.52+sin(t)*.42,-.05,.055)
@ic
def div():
    tube(yl(),[(-.52,.30,.0),(-.52,-.04,.0),(.52,-.04,.0),(.52,.30,.0)],.045);tube(yl(),[(0,-.04,.0),(0,-.4,.0)],.045)
    for x,z in((-.52,.52),(.52,.52),(0,-.52)):box(blu(),x,z,.1,.84,.58,.16,0,.03);[box(wh(),x,z,.20,.92,.06,.03,s*.60,0) for s in(-1,1)];[box(wh(),x,z+s*.27,.2,.84,.05,.04,0,0) for s in(-1,1)];[box(wh(),x+s*.40,z,.2,.05,.58,.04,0,0) for s in(-1,1)]
@ic
def guard():
    q=lambda k:[(-.80*k,.72*k),(-.40*k,.70*k),(0,.92*k),(.40*k,.70*k),(.80*k,.72*k),(.80*k,.05*k),(.56*k,-.50*k),(0,-.98*k),(-.56*k,-.50*k),(-.80*k,.05*k)];ext(st(),q(1),.0,.14,.05);ext(blu(),q(.80),.12,.22,.04);star(0,.02,.46,.22,go(),.14)
@ic
def explore():
    turn(br(),(0,-.10,.0),(0,-.10,.24),[(0,.78),(.8,.82),(1,.76),(1,.70),(.7,.68)],56);turn(pa(),(0,-.10,.1),(0,-.10,.26),[(0,.70),(1,.70)],56);cyl(br(),(0,.68,.1),(0,.80,.1),.10);ring(br(),0,.88,.1,.10,.035)
    for i in range(8):a=i*pi/4;box(ink(),cos(a)*.56,-.10+sin(a)*.56,.27,.16 if i%2==0 else .08,.05,.03,a,0)
    a=.9;n=lambda L,w:rot([(0,L),(w,0),(-w,0)],0,-.10,-a);ext(red(),n(.52,.12),.30,.38,.02);ext(st(),n(-.52,.12),.30,.38,.02);ball(br(),0,-.10,.38,.08)
@ic
def rout():flag(-.42,.0,1.0,wh(),tail=0);arrow(red(),[(.80,-.62),(.20,-.62)],.10,.35,2.2,.34,.08)
@ic
def disb():
    turn(st(),(0,-.86,.2),(0,.42,.2),[(0,.44),(.03,.46),(.97,.60),(1,.60)],36);turn(st(),(0,.44,.2),(0,.72,.2),[(0,.66),(.35,.68),(.5,.62),(.95,.30),(1,.05)],40);tube(st(),[(-.16,.70,.3),(-.12,.90,.3),(.12,.90,.3),(.16,.70,.3)],.05)
    for i in range(6):a=-pi/2+(i-2.5)*.42;cyl(dk(),(sin(a+pi/2)*.47,-.78,.2+cos(a+pi/2)*.47),(sin(a+pi/2)*.585,.34,.2+cos(a+pi/2)*.585),.035)
@ic
def ground():burst(.04,-.24,.88,.0);shell(-.34,.42,.95,.17,2.5,.6,cu(),ol2())
@ic
def fall():arrow(go(),[(.70,-.72)]+[(.14+.56*cos(t),-.20+.52*sin(t)) for t in[pi/2*k/10 for k in range(1,11)]]+[(-.26,.32)],.21,.05,2.0,.60,.18)
@ic
def team():
    ub=M('ub',(.22,.26,.40),.6);cyl(ol2(),(-1.0,.40,.1),(-.52,.14,.2),.25);cyl(ub,(1.0,.40,.1),(.52,.14,.2),.25);cyl(wh(),(-.56,.16,.2),(-.46,.10,.22),.235);cyl(wh(),(.56,.16,.2),(.46,.10,.22),.235);ball(sk(),-.20,-.02,.25,.30,1.35,.72,.7,-.45);ball(sk(),.20,-.02,.30,.30,1.35,.72,.7,.45)
    for i in range(4):tube(sk(),[(.20-i*.10,.12-i*.115,.52),(-.06-i*.09,.02-i*.12,.58),(-.24-i*.06,-.10-i*.10,.48)],.062)
    tube(sk(),[(-.28,.12,.5),(-.02,.24,.56),(.16,.20,.52)],.07)
@ic
def depH():arrow(yl(),[(0,.92),(0,.30)],.16,.3,2.1,.42,.12);crate(0,-.52,.42,.1);box(st(),0,-.96,.1,1.7,.10,.5,0,.03)
@ic
def depA():
    P=[(cos(t)*.52,.30+sin(t)*.52) for t in[-.45+(pi+.9)*i/24 for i in range(25)]];ext(red(),P+[(0,-.80)],.1,.34,.07);turn(wh(),(0,.30,.34),(0,.30,.42),[(0,.24),(.7,.23),(1,.18)]);ring(yl(),0,-.80,.0,.42,.045,1.15)
@ic
def skull():helmet(0,.10,.98,M('gh',(.16,.17,.16),.45),d=.2);X_(.50,-.56,.30,.8)
sg=lambda:M('sg',(.36,.42,.46),.45,.3);sea_=lambda:M('sea',(.03,.20,.42),.25)
def ship(k,x,z,s,d=.2):
    q=lambda P:[(x+u*s,z+v*s) for u,v in P];H={'cv':[(-1,.16),(1.06,.16),(.86,-.22),(-.84,-.22)]}.get(k,[(-1,.10),(-.2,.06),(.5,.08),(1.06,.20),(.86,-.22),(-.90,-.22)]);ext(sg(),q(H),d-.12,d+.16,.03);ext(M('hr',(.45,.05,.03),.6),q([(-.90,-.20),(.87,-.20),(.80,-.34),(-.82,-.34)]),d-.1,d+.13,.02)
    if k=='cv':box(wl(),x,z+.18*s,d+.05,2.08*s,.06*s,.5,0,.01);ext(sg(),q([(.12,.2),(.12,.48),(.26,.48),(.26,.68),(.44,.68),(.44,.48),(.58,.42),(.58,.2)]),d-.05,d+.12,.02);cyl(dk(),(x+.35*s,z+.66*s,d),(x+.35*s,z+1.0*s,d),.025*s);[plane(x+u*s,z+.30*s,.17*s,pi/2,d=d+.2) for u in(-.72,-.30)];return
    tw={'bb':[(-.30,.08),(-.26,.40),(-.12,.40),(-.08,.72),(.14,.72),(.20,.40),(.32,.38),(.34,.08)],'ca':[(-.30,.08),(-.26,.32),(-.02,.32),(.02,.56),(.18,.56),(.24,.30),(.30,.08)],'dd':[(-.10,.08),(-.06,.28),(.06,.28),(.08,.46),(.22,.46),(.28,.10)]}[k];ext(sg(),q(tw),d-.08,d+.1,.025)
    for u in {'bb':(-.18,),'ca':(-.18,-.42),'dd':(-.24,-.46)}[k]:cyl(dk(),(x+u*s,z+.06*s,d),(x+(u-.03)*s,z+(.62 if k=='bb' else .5)*s,d),.08*s)
    cyl(dk(),(x+.08*s,z+.4*s,d),(x+.08*s,z+(1.05 if k=='bb' else .85)*s,d),.022*s)
    for u,v,sd in {'bb':((.50,.16,1),(.66,.13,1),(-.62,.16,-1)),'ca':((.52,.14,1),(-.64,.14,-1)),'dd':((.52,.13,1),(-.74,.13,-1))}[k]:
        g=1 if k=='bb' else .72;box(sg(),x+u*s,z+(v+.04)*s,d+.05,.24*s*g,.15*s*g,.24,0,.03);cyl(sg(),(x+(u+sd*.1*g)*s,z+(v+.06)*s,d+.1),(x+(u+sd*.40*g)*s,z+(v+.14)*s,d+.1),.035*s*g)
def waves():[tube(sea_(),[(-.98+i*.07,-.52-j*.20+.05*sin(i*.9+j*2),.45+j*.1) for i in range(29)],.075) for j in range(2)]
@ic
def bb():ship('bb',0,-.12,.94);waves()
@ic
def cv():ship('cv',0,-.10,.94);waves()
@ic
def ca():ship('ca',0,-.10,.94);waves()
@ic
def dd():ship('dd',0,-.08,.90);waves()
def top(x,z,s,a=0,m=None):ext(m or sg(),rot([(-.20*s,-.8*s),(-.26*s,-.1*s),(-.18*s,.5*s),(0,1.0*s),(.18*s,.5*s),(.26*s,-.1*s),(.20*s,-.8*s)],x,z,a),.1,.22,.03);box(wl(),x,z,.24,.16*s,.55*s,.1,a,.02)
@ic
def screen():
    top(0,0,.52);[top(cos(pi/6+i*pi/3)*.74,sin(pi/6+i*pi/3)*.74,.26) for i in range(6)]
@ic
def line():[top(0,.62-i*.62,.33) for i in range(3)];arrow(yl(),[(.55,-.6),(.55,.35)],.07,.2,2.3,.30,.06)
@ic
def wide():[top((i-1)*.58,.0,.50) for i in range(3)];[arrow(yl(),[(s*.10,-.78),(s*.62,-.78)],.06,.2,2.3,.26,.06) for s in(-1,1)]
def torpedo(x,z,L,r,a,d=.3):
    p=lambda t:(x+cos(a)*(t-.5)*L,z+sin(a)*(t-.5)*L,d);turn(st(),p(0),p(.80),[(0,r*.25),(.16,r*.80),(.3,r),(1,r)]);turn(red(),p(.79),p(1),[(0,r),(.4,r*.92),(.8,r*.55),(1,.01)]);[box(br(),*p(.03)[:2],d,.12*L,2.1*r,.03,a+k,.005) for k in(0,)];turn(br(),p(-.03),p(.02),[(0,r*.7),(1,r*.7)],6)
@ic
def torp():torpedo(-.02,.16,1.9,.21,.32,.4);waves()
@ic
def strike():plane(-.10,.26,.78,-.5,d=.1);bomb(.46,-.46,.92,.17,.35,.6)
@ic
def dive():plane(-.18,.24,.80,-2.6,d=.1);bomb(.52,-.52,.80,.15,.55,.6);[box(yl(),-.70+i*.16,.90-i*.07,.1,.26,.05,.04,-1.05,.01) for i in range(2)]
@ic
def strafe():plane(-.20,.26,.80,-2.4,d=.1);[ext(yl(),rot([(-.03,-.14),(.03,-.14),(.0,.16)],.20+i*.17+k*.16,-.34-i*.18+k*.14,.75+pi),.3,.35,.004) for i in range(4) for k in(0,1)]
@ic
def cover():guard();plane(0,.02,.62,0,d=.5)
@ic
def sall():
    tube(st(),[(0,.62,.2),(0,-.80,.2)],.095);ring(st(),0,.74,.2,.16,.06);cyl(st(),(-.42,.40,.2),(.42,.40,.2),.075);tube(st(),[(sin(t)*.74,-.10-cos(t)*.72,.2) for t in[-1.25+2.5*i/20 for i in range(21)]],.095);[ext(st(),rot([(-.20,-.06),(.20,-.06),(0,.30)],s*.72,-.30,s*-.15),.1,.3,.03) for s in(-1,1)];tube(br(),[(.10+.16*sin(t*1.6),.70-t*.26,.42) for t in[i/3 for i in range(16)]],.045)
@ic
def add():box(yl(),0,0,.2,1.3,.38,.2,0,.05);box(yl(),0,0,.201,.38,1.3,.2,0,.05)
@ic
def lbomb():
    a=.42;p=lambda t,o=0:(-.62+cos(a)*t-sin(a)*o,-.36+sin(a)*t+cos(a)*o,.35);ext(sg(),[(-1,-.62),(-.98,-.12),(-.72,.14),(-.22,.10),(-.06,-.20),(-.06,-.62)],-.1,.30,.06);[cyl(sg(),p(.25,o),p(1.05,o),.085) for o in(-.02,.22)];burst(.62,.36,.42,.4);box(dk(),-.5,-.72,.1,1.2,.16,.5,0,.03)
def cam(n):
    reset();S.render.engine='CYCLES';S.cycles.samples=40;S.cycles.use_denoising=True;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=240;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard'
    I[n]();c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.32;o=bpy.data.objects.new('c',c);S.collection.objects.link(o);S.camera=o;o.location=(0,-9,1.9);o.rotation_euler=(Vector((0,-.2,0))-o.location).to_track_quat('-Z','Y').to_euler()
    for p,e,s,k in(((-4,-6,6),900,2.2,(1,.95,.85)),((5,-5,1),150,3,(.75,.88,1)),((0,3,6),420,2,(1,.95,.8))):l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=s;l.color=k;q=bpy.data.objects.new('l',l);S.collection.objects.link(q);q.location=p;q.rotation_euler=(-Vector(p)).to_track_quat('-Z','Y').to_euler()
    w=S.world or bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.60,.62,1);w.node_tree.nodes['Background'].inputs[1].default_value=.32
    S.render.filepath='/home/claude/blender/ui/ic/%s.png'%n;bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for n in(sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1]!='all' else I):
        try:cam(n)
        except Exception as e:print('FAIL',n,repr(e),flush=True)

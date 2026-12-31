# The battle bar's hardware: the housing of the round map, a leather strap with its buckle, a knob, and the steel rail over the middle. 1 unit = 100 px
import sys,math;A=sys.argv[:];sys.argv=['x','none',A[2] if len(A)>2 else '32']
src=open('/home/claude/blender/ui/stone.py').read();src=src[:src.index("for k in sys.argv[1]")];exec(src)
def metal(name,c,r=.38,wear=.5,edge=(.62,.62,.60),sc=7,met=1.0):   # steel or brass: scratches, dull patches, bright worn edges
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;P=n['Principled BSDF'];P.inputs['Metallic'].default_value=met
    g=n.new('ShaderNodeNewGeometry');N=n.new('ShaderNodeTexNoise');N.inputs['Scale'].default_value=sc;N.inputs['Detail'].default_value=10;N.inputs['Roughness'].default_value=.7;l.new(g.outputs['Position'],N.inputs['Vector'])
    R=n.new('ShaderNodeValToRGB');R.color_ramp.elements[0].position=.35;R.color_ramp.elements[1].position=.7;R.color_ramp.elements[0].color=(*[x*.45 for x in c],1);R.color_ramp.elements[1].color=(*c,1);l.new(N.outputs['Fac'],R.inputs[0])
    b=n.new('ShaderNodeBevel');b.inputs['Radius'].default_value=.025;v=n.new('ShaderNodeVectorMath');v.operation='DOT_PRODUCT';l.new(b.outputs[0],v.inputs[0]);l.new(g.outputs['Normal'],v.inputs[1]);E=n.new('ShaderNodeMapRange');E.inputs[1].default_value=.995;E.inputs[2].default_value=.80;l.new(v.outputs['Value'],E.inputs[0])
    w=n.new('ShaderNodeMath');w.operation='MULTIPLY';l.new(E.outputs[0],w.inputs[0]);l.new(N.outputs['Fac'],w.inputs[1]);w2=n.new('ShaderNodeMath');w2.operation='MULTIPLY';w2.inputs[1].default_value=2*wear;l.new(w.outputs[0],w2.inputs[0])
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs['B'].default_value=(*edge,1);l.new(w2.outputs[0],mx.inputs['Factor']);l.new(R.outputs[0],mx.inputs['A'])
    AO=n.new('ShaderNodeAmbientOcclusion');AO.inputs['Distance'].default_value=.12;AO.samples=8;a=n.new('ShaderNodeMix');a.data_type='RGBA';a.inputs['A'].default_value=(.015,.013,.010,1);l.new(AO.outputs['AO'],a.inputs['Factor']);l.new(mx.outputs['Result'],a.inputs['B']);l.new(a.outputs['Result'],P.inputs['Base Color'])
    q=n.new('ShaderNodeMapRange');q.inputs[3].default_value=r-.1;q.inputs[4].default_value=r+.25;l.new(N.outputs['Fac'],q.inputs[0]);l.new(q.outputs[0],P.inputs['Roughness'])
    f=n.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=60;l.new(g.outputs['Position'],f.inputs['Vector']);B=n.new('ShaderNodeBump');B.inputs['Strength'].default_value=.10;B.inputs['Distance'].default_value=.01;l.new(f.outputs['Fac'],B.inputs['Height']);l.new(B.outputs[0],P.inputs['Normal']);return m
def room():   # something for the metal to mirror: a bright window above, a dark floor
    w=bpy.context.scene.world;n=w.node_tree.nodes;l=w.node_tree.links;t=n.new('ShaderNodeTexCoord');s=n.new('ShaderNodeSeparateXYZ');l.new(t.outputs['Generated'],s.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.30;e[0].color=(.05,.05,.055,1);e[1].position=.78;e[1].color=(1.25,1.22,1.12,1);x=r.color_ramp.elements.new(.55);x.color=(.34,.35,.37,1);l.new(s.outputs['Z'],r.inputs[0]);l.new(r.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=.9
def ring(m,cx,cz,prof,seg=128):   # turned round the axis that points at the viewer. prof: (radius, how far out)
    V=[];F=[]
    for r,d in prof:
        for i in range(seg):a=i/seg*math.tau;V.append((cx+math.cos(a)*r,-d,cz+math.sin(a)*r))
    for j in range(len(prof)-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    me=bpy.data.meshes.new('r');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('r',me);bpy.context.scene.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    md=o.modifiers.new('e','EDGE_SPLIT');md.split_angle=math.radians(28);o.data.materials.append(m);return o
def screw(m,cx,cz,d,r=.05,a=.6):
    ring(m,cx,cz,[(0,d+.035),(r*.55,d+.033),(r*.9,d+.02),(r,d)],40);c,s=math.cos(a),math.sin(a);poly(flat((.02,.017,.01),.8),[(cx+x*c-y*s,cz+x*s+y*c) for x,y in((-r*.8,-r*.13),(r*.8,-r*.13),(r*.8,r*.13),(-r*.8,r*.13))],d+.02,d+.037,0)
def rrect(x0,x1,z0,z1,r,n=8):
    P=[]
    for cx,cz,a in((x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)):
        for i in range(n+1):t=math.radians(a+90*i/n);P.append((cx+math.cos(t)*r,cz+math.sin(t)*r))
    return P
def circ(cx,cz,r,n=96):return[(cx+math.cos(i/n*math.tau)*r,cz+math.sin(i/n*math.tau)*r) for i in range(n)]
KN=((.27,2.10),(2.29,2.10),(.27,.27),(2.29,.27))   # the four knob seats
def dial():
    reset();room();st=metal('st',(.30,.31,.31));dk=metal('dk',(.085,.088,.085),.5,.55,(.40,.40,.38));br=metal('br',(.62,.40,.12),.32,.4,(.95,.74,.34));cx,cz,R=1.28,1.20,.98
    # the plate, cut away in the middle: four corner pieces that follow the ring
    n=24
    for sx,sz in((-1,1),(1,1),(-1,-1),(1,-1)):
        X=0.02 if sx<0 else 2.54;Z=2.42 if sz>0 else -.02;Q=[(cx+sx*math.cos(t)*(R-.06),cz+sz*math.sin(t)*(R-.06)) for t in[math.pi/2*i/n for i in range(n+1)]]
        k=.22;P=Q+[(cx,Z)]+[(X-sx*k,Z)]+[(X,Z-sz*k)]+[(X,cz)];poly(dk,P,0,.10,.014)
    ring(st,cx,cz,[(R-.075,.02),(R-.075,.16),(R-.055,.20),(R-.03,.20),(R-.015,.17),(R+.015,.17),(R+.03,.21),(R+.10,.21),(R+.125,.18),(R+.13,.08)])
    ring(br,cx,cz,[(R-.115,.05),(R-.105,.13),(R-.085,.14),(R-.072,.10)])
    for i in range(6):a=math.radians(30+60*i);screw(br,cx+math.cos(a)*(R+.065),cz+math.sin(a)*(R+.065),.21,.052,i*1.3)
    rb=flat((.42,.025,.018),.35)
    tube(rb,[(.27,1.86,.16),(.20,1.72,.20),(.115,1.50,.22),(.10,1.2,.23),(.13,.92,.22),(.20,.68,.20),(.27,.50,.16)],.028,0)
    for zz in(1.55,.86):poly(st,rrect(.02,.20,zz-.035,zz+.035,.02),.1,.27,.006)
    for x,z in KN:
        ring(st,x,z,[(.235,.10),(.235,.16),(.215,.185),(.19,.185),(.178,.13)]);ring(dk,x,z,[(0,.12),(.18,.12)])
    # hole for the map: whatever lies inside the ring must stay clear, so nothing is built there
    shot('bb_dial',0,2.56,0,2.44)
def knob():
    reset();room();st=metal('st',(.46,.47,.46),.30);dk=flat((.018,.018,.016),.45);rd_=flat((.55,.03,.02),.4);c=.22
    ring(st,c,c,[(.205,0),(.205,.07),(.185,.10),(.16,.10),(.148,.06)]);ring(dk,c,c,[(0,.085),(.10,.08),(.145,.06)])
    for i in range(24):a=i/24*math.tau;poly(st,[(c+math.cos(a+s)*q,c+math.sin(a+s)*q) for s,q in((-.05,.200),(.05,.200),(.05,.216),(-.05,.216))],0,.07,.003)
    poly(rd_,[(c-.20,c-.03),(c-.165,c-.03),(c-.165,c+.03),(c-.20,c+.03)],.09,.112,.003);shot('bb_knob',0,.44,0,.44)
def strap():
    reset();room();br=metal('br',(.62,.40,.12),.32,.4,(.95,.74,.34));le=stone('le',(.105,.052,.022),(.045,.021,.010),6);st=metal('st',(.33,.34,.34));H=2.14
    poly(le,rrect(.03,.27,-.1,H+.1,.02),0,.05,.012);th=flat((.42,.30,.15),.7)
    for x in(.055,.245):
        for i in range(30):box(th,x-.006,x+.006,.02+i*.072,.02+i*.072+.045,.048,.056,0)
    for z in(1.62,.40):
        for a,b,c,d in((-.0,.30,z+.10,z+.145),(-.0,.30,z-.145,z-.10),(-.0,.045,z-.145,z+.145),(.255,.30,z-.145,z+.145)):box(br,a,b,c,d,.03,.10,.012)
        box(br,.13,.17,z-.14,z+.11,.06,.115,.012)
    for i in range(3):
        ring(flat((.01,.007,.004),.9),.15,.80+i*.17,[(0,.052),(.022,.053)],24)
    screw(st,.15,1.98,.05,.05,.7);screw(st,.15,.12,.05,.05,2);shot('bb_strap',0,.30,0,H)
def frame():   # corner and edge pieces of a panel, cut into nine by the page
    reset();room();st=metal('st',(.27,.28,.275));br=metal('br',(.62,.40,.12),.32,.4,(.95,.74,.34));W_=1.2;t=.085
    o=rrect(0,W_,0,W_,.07);i=rrect(t,W_-t,t,W_-t,.03);n=len(o)
    for k in range(n):
        j=(k+1)%n;poly(st,[o[k],o[j],i[j],i[k]],0,.09,0)
    ring_=[(a[0]*.5+b[0]*.5,a[1]*.5+b[1]*.5) for a,b in zip(o,i)];tube(st,ring_+[ring_[0]],.022,.09)
    for x,z in((.075,.075),(W_-.075,.075),(.075,W_-.075),(W_-.075,W_-.075)):screw(br,x,z,.09,.048,x*9+z)
    shot('bb_frame',0,W_,0,W_)
for k in A[1].split(','):{'dial':dial,'knob':knob,'strap':strap,'frame':frame}[k]()

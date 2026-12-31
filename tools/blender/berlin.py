# Berlin 1945: the flak tower, the street barricades, the hedgehog. python berlin.py look|bake
import sys;sys.path.insert(0,'/home/claude/blender')
MODE=sys.argv[1];WH=sys.argv[2] if len(sys.argv)>2 else '';sys.argv=[sys.argv[0]]
from bk import *
import bk,random,struct,base64
from PIL import Image
reset();R=random.Random(45)
def u(a,b):return R.uniform(a,b)
# ---------- surfaces ----------
def grime(k,c,s=1):
    # soot in hollows, streaks running down, pale dust on what faces up
    a=k.ao(.9);c=k.mix(c,lin('#1d1a17'),k.mul(k.st(.75,.15,a),.75*s))
    st=k.st(.5,.78,k.noise(1.1,5,.6,2.2,2.2,.13,3));c=k.mix(c,lin('#2a2622'),k.mul(st,.5*s));up=k.st(.55,.95,k.nrm(2));return k.mix(c,lin('#8d8578'),k.mul(k.mul(up,k.st(.35,.65,k.noise(1.7,4))),.45))
def conc(k):
    n=k.noise(.55,6,.62);c=k.mix(lin('#76736a'),lin('#9b968a'),k.st(.3,.7,n));z=k.xyz(2)
    bd=k.m('FRACT',k.m('DIVIDE',z,.62));ln=k.st(.05,.0,bd);c=k.mix(c,lin('#4c4942'),k.mul(ln,.55));li=k.m('FLOOR',k.m('DIVIDE',z,.62));w=k.n('TexWhiteNoise',noise_dimensions='1D');k.put(w.inputs[1] if len(w.inputs)>1 else w.inputs[0],li);c=k.tint(c,k.add(.84,k.mul(w.outputs[0],.3)))
    pk=k.st(.66,.73,k.noise(4.2,3,.5,off=9));c=k.mix(c,lin('#b3ab9c'),k.mul(pk,.65));sm=k.st(.44,.66,k.noise(.17,5,.62,1.3,1.3,.5,5));c=k.mix(c,lin('#282422'),k.mul(sm,.74));rs=k.st(.64,.8,k.noise(1.4,4,.6,3,3,.12,21));c=k.mix(c,lin('#6b4128'),k.mul(rs,.45));e=k.edge(.09);c=k.mix(c,lin('#b9b2a4'),k.mul(e,.55))
    return grime(k,c,.8),.95,0,k.add(k.mul(k.noise(7,5),.02),k.add(k.mul(ln,-.03),k.mul(pk,-.06)))
def raw(k):
    c=k.mix(lin('#8a8376'),lin('#b8b0a0'),k.st(.3,.7,k.noise(3,5,.7)));c=k.mix(c,lin('#5c554b'),k.st(.5,.75,k.noise(9,4,.6,off=3)));return grime(k,c,.6),1,0,k.mul(k.noise(5,6,.7),.16)
def rust(a='#5a3a28',b='#3a2c24',p=None,amt=.5):
    def f(k):
        n=k.noise(2.3,6,.65);c=k.mix(lin(b),lin(a),k.st(.3,.7,n));c=k.mix(c,lin('#8a5630'),k.mul(k.st(.6,.8,k.noise(7,4,.6,off=4)),.6));h=k.mul(k.noise(16,4),.006)
        if p:
            bh=k.n('TexVoronoi');k.put(bh.inputs['Vector'],k.pos());bh.inputs['Scale'].default_value=1.7;hl=k.mul(k.st(.075,.05,bh.outputs[0]),k.st(.45,.55,k.noise(.6,2,off=7)))
            m=k.st(amt-.08,amt+.05,k.add(k.mul(k.noise(1.5,6,.68,off=12),.75),k.mul(k.sub(1,k.edge(.05)),.25)));q=k.mix(lin(p),k.tint(lin(p),.6),k.st(.35,.75,k.noise(.9,4,off=2)));c=k.mix(c,q,m);c=k.mix(c,lin('#8a5a34'),k.mul(k.st(.16,.07,bh.outputs[0]),k.mul(k.st(.45,.55,k.noise(.6,2,off=7)),.7)));c=k.mix(c,lin('#0c0b0a'),hl);h=k.add(h,k.add(k.mul(m,.008),k.mul(hl,-.03)))
        return grime(k,c),.8,.15,h
    return f
def wood(a,b='#2c241c'):
    def f(k):
        g=k.noise(3,5,.7,.5,9,9);c=k.mix(k.tint(lin(a),.55),lin(a),k.st(.3,.7,g));c=k.mix(c,lin(b),k.mul(k.st(.5,.75,k.noise(.8,4,off=6)),.6));return grime(k,c),.9,0,k.mul(g,.02)
    return f
def solid(a,v=.35,h=.01,s=3):
    def f(k):c=k.mix(k.tint(lin(a),1-v),k.tint(lin(a),1+v),k.st(.25,.75,k.noise(s,5,.65)));return grime(k,c),.92,0,k.mul(k.noise(s*4,4),h)
    return f
MDEF.update(conc=conc,raw=raw,rebar=rust(),steel=rust('#4a4038','#2c2a28','#4d5048',.5),gun=rust('#4a4038','#2c2a28','#565a4e',.36),red=rust('#5f3b27','#2f231d','#7d2d22',.5),cream=rust('#5f3b27','#2f231d','#b9ab86',.49),grey=rust('#664029','#2a221e','#50544c',.57),feld=rust('#664029','#2a221e','#6e6848',.555),burnt=rust('#6a442c','#241e1a'),
 wood=wood('#7a6448'),wood2=wood('#5a4632'),door=wood('#6f7a68'),cloth=solid('#7a6e52',.3,.02,4),mattress=solid('#a49a84',.25,.03,2.5),bag=solid('#8f8262',.35,.03,7),sett=solid('#6e6c68',.4,.03,2),brick=solid('#744535',.4,.03,2.4),brick2=solid('#86604a',.4,.03,3),earth=solid('#5d5244',.35,.08,2),rub=solid('#26241f',.3,.01,6),dark=solid('#0f0e0d',.2,.0,3),glass=solid('#39444a',.5,.0,1))
# ---------- small things ----------
def lump(mat,x,y,z,r,sy=.6,n=1,sm=20,j=.28):
    bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1);V=[(v.co.x*r*(1+u(-j,j)),v.co.y*r*sy*(1+u(-j,j)),v.co.z*r*(1+u(-j,j))) for v in bm.verts];F=[[v.index for v in f.verts] for f in bm.faces];bm.free()
    with at(x,y,z,u(0,6)):return mk('l',V,F,mat,smooth=sm)
def brk(mat,x,y,z,s=1):box(mat,.62*s,.3*s,.34*s,x,y,z,u(0,6),u(-.5,.5),u(-.5,.5),b=.02)
def rail(P,m='rebar'):
    for a,b in zip(P,P[1:]):
        A=Vector(a);C=Vector(b);d=C-A;l=d.length;ry=-math.atan2(d.z,d.x);rz=math.asin(max(-1,min(1,d.y/l)));c=(A+C)/2
        with at(c.x,c.y,c.z,ry,rz):box(m,l,.03,.2,0,-.08,0,b=0);box(m,l,.15,.03,0,0,0,b=0);box(m,l,.05,.1,0,.09,0,b=.01)
def heap(l,w,h,mats,n,seed=0,bricks=26):
    # a long low mound of broken masonry
    f=lambda a,b:((a-.5)*l,max(-.1,h*max(0,1-abs(2*b-1)**1.7)*max(.45,1-abs(2*a-1)**6)*(.75+.5*((math.sin(a*9+seed)*math.cos(b*5+seed*2)+1)/2))),(b-.5)*w)
    grid('earth',f,14,8)
    for i in range(n):
        a,b=u(.04,.96),u(.1,.9);x,y,z=f(a,b);lump(R.choice(mats),x,y+.05,z,u(.22,.6),u(.45,.8))
    for i in range(bricks):
        a,b=u(.02,.98),u(.02,.98);x,y,z=f(a,b);brk(R.choice(['brick','brick2','brick','raw']),x,y+.12,z,u(.7,1.1))
def bag(x,y,z,ry=0,l=.8):box('bag',l,.25,.44,x,y,z,ry+u(-.12,.12),u(-.06,.06),u(-.06,.06),b=.1,seg=1,taper=.84)
def wheel(x,y,z,r=.48,w=.26,flat=0,rz=0,ry=0):
    with at(x,y,z,ry,rz):lathe('rub',(0,0,-w/2),'z',[[0,r*.62],[0,r*.94],[w*.25,r],[w*.75,r],[w,r*.94],[w,r*.62]],16,cap=False);lathe('burnt',(0,0,-w*.2),'z',[[0,.0],[0,r*.3],[w*.1,r*.34],[w*.25,r*.63],[w*.5,r*.63]],14)
def frame_window(m,x,y,z,l,h,t=.07,jag=1):
    box(m,l+t,t,t,x,y+h/2,z,b=0);box(m,l+t,t,t,x,y-h/2,z,b=0);box(m,t,h,t,x-l/2,y,z,b=0);box(m,t,h,t,x+l/2,y,z,b=0)
    if jag:
        for i in range(R.randint(1,3)):
            a=u(-l/2,l/2);mk('g',[(x+a,y-h/2,z),(x+min(l/2,a+u(.15,.5)),y-h/2,z),(x+a+u(-.1,.2),y-h/2+u(.15,h*.7),z)],[(0,1,2)],'glass',smooth=None)
exec(open('/home/claude/blender/concrete.py').read());MDEF['conc']=cnf()
# ---------- 1. the tower ----------
def cutters(L,mat):
    # L: list of (x,y,z,r,sy); one object of rough balls
    V=[];F=[]
    for x,y,z,r in L:
        bm=bmesh.new();bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1);o=len(V);k=[1+u(-.22,.22) for _ in range(len(bm.verts))];V+=[(x+v.co.x*r*q,y+v.co.y*r*q*.85,z+v.co.z*r*q) for v,q in zip(bm.verts,k)];F+=[[v.index+o for v in f.verts] for f in bm.faces];bm.free()
    g=CUR[0];group('_c');o=mk('cut',V,F,mat,smooth=None);GR['_c'].clear();CUR[0]=g;return o
def cut(o,c):
    m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';m.use_self=True;n0=len(o.data.polygons);bk0=o.data.copy()
    try:m.material_mode='TRANSFER'
    except Exception:pass
    app(o)
    if len(o.data.polygons)<n0*.8:print('BOOL LOST',o.name,n0,len(o.data.polygons),flush=True);o.data=bk0
    bpy.data.objects.remove(c)
    for p in o.data.polygons:p.use_smooth=True
    o.data.set_sharp_from_angle(angle=math.radians(30))
def twin128(x,y,z,yaw,el,dead=0):
    with at(x,y,z,yaw):
        lathe('gun',(0,0,0),'y',[[0,2.1],[.25,2.1],[.3,1.5],[.9,1.25],[1.1,.9],[1.1,0]],20);box('gun',3.2,.14,3.8,-.4,.75,0,b=.03)
        for s in(-1,1):prism('gun',[[-1.1,.8],[1,.8],[.55,2.5],[-.35,2.5]],s*1.05-.09,s*1.05+.09,b=.02);box('gun',.8,.55,.5,-1.5,1.1,s*1.55);lathe('steel',(-1.5,1.55,s*1.55),'z',[[-.03,.3],[.03,.3]],10)
        with at(.1,2.2,0,0,el):
            for s in(-1,1):
                box('gun',2.5,.62,.5,-.7,0,s*.5,b=.05);box('gun',1.9,.2,.34,1.1,.36,s*.5);box('gun',1.7,.18,.3,1.1,-.32,s*.5)
                lathe('gun',(.5,0,s*.5),'x',[[0,.25],[1.6,.24],[1.7,.19],[4.2,.15],[4.25,.17],[6.5,.12],[6.5,.08],[6.3,.0]],12)
            box('gun',.5,1.2,1.7,-.2,0,0,b=.05)
        if not dead:prism('gun',[[.7,.9],[1.1,.9],[1.7,3.3],[1.55,3.3]],-1.9,-1.25,b=.02);prism('gun',[[.7,.9],[1.1,.9],[1.7,3.1],[1.55,3.1]],1.25,1.9,b=.02)
        for i in range(5):lathe('steel',(-2.6-(i%3)*.32,0,-1.2+i*.5),'y',[[0,.14],[1,.13],[1.25,.06],[1.45,0]],8)
group('tower')
H=30;W=12.2
body=box('conc',W*2,H+2,W*2,0,H/2-1,0,b=.5,seg=1)
cl=[]
for f in range(4):                             # window slots on every face
    for j in range(5):
        for i in range(4):
            a=-7.4+i*4.93;y=4.2+j*4.6;cl.append((f,a,y,1.05 if (i+j)%3 else .7,1.5))
V=[];F=[]
for f,a,y,w,h in cl:
    c,s=[(0,1),(1,0),(0,-1),(-1,0)][f];o=len(V)
    for dx,dy,dz in[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]:
        out=W+dz*.95;q=a+dx*w*.62*(1.25 if dz>0 else 1);yy=y+dy*h*.55*(1.18 if dz>0 else 1);V.append((c*out+s*q,yy,s*out-c*q))
    F+=[(o,o+1,o+2,o+3),(o+4,o+7,o+6,o+5),(o,o+4,o+5,o+1),(o+1,o+5,o+6,o+2),(o+2,o+6,o+7,o+3),(o+3,o+7,o+4,o)]
group('_c');wc=mk('win',V,F,'dark',smooth=None);GR['_c'].clear();CUR[0]='tower';cut(body,wc)
hit=[]
for i in range(74):
    f=R.randrange(4);c,s=[(0,1),(1,0),(0,-1),(-1,0)][f];a=u(-11.5,11.5);y=u(1.5,H-2)
    hit.append((c*W+s*a,y,s*W-c*a,u(.3,1.0) if i%5 else u(1.1,1.9)))
for sx,sz,y,r in[(1,1,20,3.1),(-1,1,9,2.7),(1,-1,13.5,2.4),(-1,-1,22,2.3),(1,1,5,2.2),(-1,1,18,1.9)]:hit.append((sx*W,y,sz*W,r))
cut(body,cutters(hit,'raw'))
for x,y,z,r in hit:                             # bent bars in the bigger holes
    if r<.85:continue
    n=Vector((x if abs(abs(x)-W)<.1 else 0,0,z if abs(abs(z)-W)<.1 else 0)).normalized();t=Vector((-n.z,0,n.x))
    for i in range(int(r*4)):
        p=Vector((x,y,z))+t*u(-r,r)*.7+Vector((0,u(-r,r)*.7,0))-n*r*.45;e=p+n*u(.4,1.0)*r+Vector((u(-.3,.3),u(-.8,.1),u(-.3,.3)));tube('rebar',[p,p+n*r*.5,e],.045,4,cap=False)
for f,a,y,w,h in cl:                             # shutters, some hanging, and a sill
    c,s=[(0,1),(1,0),(0,-1),(-1,0)][f]
    with at(c*(W+.02)+s*a,y,s*(W+.02)-c*a,-math.atan2(s,c)):
        box('conc',.34,.16,w*1.7,.1,-h*.72,0,b=.03);q=R.random()
        if q<.3:box('steel',.07,h*1.3,w*.72,.2,0,-w*1.1,u(-.5,.1),0,0,b=.01)
        if q<.16:box('steel',.07,h*1.3,w*.72,.3,-.15,w*1.05,.4,0,u(-.3,.3),b=.01)
def band(y0,y1,r0,r1,holes):                     # a square ring of concrete
    o=[]
    for f in range(4):
        with at(0,0,0,f*math.pi/2):box('conc',(r1-r0),(y1-y0),r1*2,(r0+r1)/2,(y0+y1)/2,0,b=.12)
g0=len(GR['tower']);band(23.4,24.4,W-.3,W+3.3,0)
for f in range(4):                             # corbels and parapet of the gallery
    with at(0,0,0,f*math.pi/2):
        for i in range(7):
            z=-12+i*4;prism('conc',[[W-.2,20.6],[W+.5,21],[W+3,23.4],[W-.2,23.4]],z-.4,z+.4,b=.06)
        seg=[(-15.4,-9.2),(-8.6,-1.8),(-.4,6.2),(7.4,15.4)] if f%2 else [(-15.4,-4.5),(-2.8,3.4),(4.1,10.2),(11.8,15.4)]
        for a,b in seg:
            h=u(1.0,1.5);n=max(2,int((b-a)/1.6));P=[[a,24.3]]+[[a+(b-a)*i/n,24.4+h*(1 if 0<i<n else u(.3,1))+u(-.25,.05)] for i in range(n+1)]+[[b,24.3]]
            with at(W+3.0,0,0,math.pi/2):prism('conc',[[-p[0],p[1]] for p in P],-.22,.22,b=.03)
        for i in range(R.randint(2,4)):lump('raw',W+u(.8,2.6),24.5,u(-11,11),u(.25,.55))
        # a light gun in the middle of the gallery
        if f!=2:
            with at(W+1.6,24.4,[2.4,-5.6,0,9][f],u(-.3,.3)):
                lathe('gun',(0,0,0),'y',[[0,.9],[.12,.9],[.2,.4],[.8,.3],[.8,0]],12);prism('gun',[[.2,.4],[.32,.4],[.5,1.7],[.38,1.7]],-.8,.8,b=.02)
                with at(0,1,0,0,.5):box('gun',1.2,.24,.24,0,0,0);[tube('gun',[(.5,0,z),(2.5,0,z)],.05,6) for z in((-.2,.2) if f else (0,))];box('gun',.5,.3,.12,0,.26,.2)
box('conc',W*2+1.4,1.3,W*2+1.4,0,H+.2,0,b=.2)
nest=[(1,1),(1,-1),(-1,1),(-1,-1)]
for q,(sx,sz) in enumerate(nest):                 # the round gun stands
    x,z=sx*(W-1.4),sz*(W-1.4);o=lathe('conc',(x,H-6.2,z),'y',[[0,3.2],[1.4,5.0],[5.6,5.9],[8.7,5.9],[8.7,5.15],[7.1,5.15],[7.1,0]],24,b=.0,smooth=30)
    C=[(x+math.cos(a)*5.6,H+2.6,z+math.sin(a)*5.6,u(.55,1.3)) for a in[u(0,6.28) for _ in range(4)]]+[(x+math.cos(a)*5.9,H-u(1,4),z+math.sin(a)*5.9,u(.4,.9)) for a in[math.atan2(sz,sx)+u(-1.2,1.2) for _ in range(3)]];cut(o,cutters(C,'raw'))
    for a in range(10):                          # ammunition lockers round the wall
        t=a/10*TAU+.2
        if R.random()<.7:
            with at(x+math.cos(t)*4.6,H+.9,z+math.sin(t)*4.6,-t):box('steel',.7,.9,1.7,0,.45,0,b=.04);box('steel',.72,.06,1.76,0,.93,0,b=.01)
    twin128(x,H+.9,z,-math.atan2(sz,sx)+[.3,-.5,.2,1.1][q],[.75,.5,.95,.12][q],q==3)
# fire control on the roof
b2=box('conc',8,3.4,8,0,H+2.5,0,b=.2);cut(b2,cutters([(4,H+3.8,3.6,1.5),(-4,H+2.6,-1,.8),(1,H+4.2,-4,.9)],'raw'));box('conc',8.8,.4,8.8,0,H+4.4,0,b=.08)
box('dark',.1,2,1.2,4.02,H+1.9,-1,b=0);lathe('conc',(-1,H+4.6,.6),'y',[[0,2.5],[1.5,2.5],[1.5,2.2],[.3,2.2],[.3,0]],20)
with at(-1,H+5.6,.6,.5):lathe('gun',(0,-1,0),'y',[[0,.5],[.9,.3],[1.0,0]],12);tube('gun',[(0,.2,-3),(0,.2,3)],.24,10);[lathe('gun',(0,.2,s*2.9),'z',[[-.25,.32],[.25,.32]],10) for s in(-1,1)];box('gun',.7,.6,.9,0,.2,0)
tube('steel',[(2.8,H+4.5,-2.8),(2.9,H+9,-2.7),(3.6,H+11.6,-2)],[.13,.08,.04],6)
for i in range(3):tube('steel',[(2.9,H+7.2+i*.9,-3.7+i*.2),(2.9+i*.1,H+7.2+i*.9,-1.7-i*.2)],.04,4)
for i in range(9):
    a=-3.8+i*.95
    if i not in(3,4):tube('steel',[(a,H+4.6,-4.2),(a+u(-.1,.1),H+5.7,-4.25)],.035,4)
tube('steel',[(-3.8,H+5.6,-4.2),(-1.2,H+5.5,-4.3),(-1,H+4.9,-4.6)],.035,4);tube('steel',[(.9,H+5.6,-4.2),(3.8,H+5.65,-4.2)],.035,4)
with at(-7.5,H+.8,3.4,.6):                       # a hoist
    lathe('steel',(0,0,0),'y',[[0,.5],[.3,.5],[.35,.2],[3,.2]],8);tube('steel',[(0,3,0),(4.6,4.6,0)],.14,6);tube('steel',[(0,1.2,0),(2.3,3.8,0)],.08,5);tube('rebar',[(4.6,4.6,0),(4.65,1.6,0)],.03,4)
for i in range(26):lump('raw',u(-9,9),H+.85,u(-9,9),u(.15,.45))
# the way in, its blast wall, and what has come down round the foot
with at(W,0,0):
    box('conc',1.6,5.4,7.4,.5,2.7,0,b=.15);box('dark',.2,4,4.4,1.3,2,0,b=0);box('steel',.16,3.9,2.1,1.5,1.95,-1.12,b=.02);box('steel',.16,3.9,2.1,1.95,1.95,1.7,-.55,b=.02)
    for y in(.7,1.95,3.2):box('steel',.08,.16,2,1.62,y,-1.12,b=0)
    bw=box('conc',1,3.4,8,5.6,1.6,-1,b=.12);cut(bw,cutters([(5.6,3.2,2.6,1.1),(6.1,1.7,-3,.6)],'raw'))
    for j in range(3):
        for i in range(6-j):bag(4.4+u(-.1,.1),.15+j*.24,3.4+(i+j*.5)*.82,math.pi/2)
for f in range(4):
    c,s=[(0,1),(1,0),(0,-1),(-1,0)][f]
    for i in range(46):
        a=u(-14,14);d=abs(u(0,1))**1.6*4.4+.2
        if f==1 and abs(a)<6:continue
        lump(R.choice(['raw','conc','raw','brick']),c*(W+d)+s*a,u(-.1,.25),s*(W+d)-c*a,u(.25,1.15)*(1.2-d*.15),.6)
for i in range(20):tube('steel',[(W+.08,2+i*1.05,-9.6),(W+.4,2+i*1.05,-9.6),(W+.4,2+i*1.05,-9),(W+.08,2+i*1.05,-9)],.035,4,cap=False)
# ---------- 2. the barricades: pieces to be set end to end along x ----------
SET=['sett','raw','sett','brick']
def bogie(x):
    box('burnt',2.6,.35,1.5,x,.55,0)
    for e in(-.85,.85):
        for s in(-1,1):wheel(x+e,.42,s*.72,.42,.12)
        tube('burnt',[(x+e,.42,-.8),(x+e,.42,.8)],.06,6)
group('b_tram')                                  # a tram thrown across the street and filled with paving stones
heap(11,4.6,.8,SET,22,1,30)
with at(0,.55,0,.05,.02,.26):
    bogie(-2.6);bogie(2.6);box('burnt',10,.3,2.1,0,.95,0)
    for s in(-1,1):
        box('red',10.2,.95,.07,0,1.55,s*1.12,b=.01);box('cream',10.2,.12,.09,0,2.06,s*1.13,b=.01);box('cream',10.2,.34,.08,0,3.1,s*1.12,b=.01)
        for i in range(8):box('cream',.13,.95,.09,-4.9+i*1.4,2.52,s*1.12,0,u(-.03,.03),0,b=.01)
        for i in range(7):
            if R.random()<.75:frame_window('cream',-4.2+i*1.4,2.55,s*1.1,1.15,.78,.05)
        for i in range(5):box('burnt',u(.5,1.1),u(.3,.6),.09,u(-4.5,4.5),1.5,s*1.125,b=0)
    for e in(-1,1):
        prism('red',[[-1.1,1.1],[1.1,1.1],[1.1,2.05],[-1.1,2.05]],0,.07,b=.01).data.transform(Matrix.Identity(4)) if 0 else None
        with at(e*5.1,0,0,math.pi/2):box('red',2.2,.95,.08,0,1.55,0,b=.01);frame_window('cream',-.55,2.55,0,.95,.9,.06);frame_window('cream',.55,2.55,0,.95,.9,.06);lathe('steel',(0,1.65,.08*e),'z',[[0,.17],[.1*e,.14],[.1*e,0]],12)
    rf=grid('cream',lambda a,b:((a-.5)*10.5,3.28+.34*math.sin(b*math.pi)+(-.35 if .55<a<.75 and b>.5 else 0),(b-.5)*2.5),16,8,thick=.05)
    box('burnt',4.4,.25,.9,-.6,3.75,0,b=.04);tube('steel',[(-.6,3.9,0),(.6,4.7,.2),(.2,5.1,.5)],.05,5);tube('steel',[(.2,5.1,-.6),(.2,5.1,1.4)],.05,5)
    for i in range(16):lump(R.choice(SET),u(-4.6,4.6),1.35,u(-.8,.8),u(.25,.5))
    for i in range(6):box('wood2',.9,.08,.45,u(-4,4),1.75,u(-.6,.6),u(0,3),u(-.4,.4),u(-.4,.4))
for i in range(11):bag(-4.6+i*.84,.66,2.0+u(-.06,.06));bag(-4.2+i*.84,.66,2.4+u(-.06,.06));
for i in range(10):bag(-4.1+i*.84,.9,1.95+u(-.1,.1))
group('b_truck')                                 # a burnt-out lorry with its load of rubble
heap(7.4,4.4,.75,['raw','brick','sett'],16,2,34)
with at(.2,.35,0,.18,-.05,-.12):
    for s in(-1,1):box('burnt',6.2,.2,.12,-.1,.78,s*.42,b=.01)
    wheel(2.2,.4,.95,.48,.26);wheel(2.1,.42,-.98,.48,.26,ry=.35);wheel(-1.7,.42,1.0,.48,.42);box('burnt',.9,.2,2,-1.7,.55,0)
    prism('feld',[[1.15,.95],[3.1,.95],[3.1,1.75],[2.95,1.9],[1.15,2.0]],-.62,.62,b=.05,seg=2);box('burnt',.08,.8,1,3.12,1.4,0,b=.01)
    for i in range(7):box('burnt',.05,.7,.05,3.17,1.4,-.42+i*.14,b=0)
    for s in(-1,1):
        o=grid('feld',lambda a,b,s=s:(1.25+a*2.0,1.02+.5*math.sin(a*math.pi*.92)+(.0),s*(.62+b*.48)),8,3,thick=.04);lathe('burnt',(2.95,1.62,s*.72),'x',[[0,.0],[0,.12],[.14,.17],[.18,.15],[.18,0]],10)
    box('feld',1.5,.95,.06,.45,1.45,1.0,b=.01);box('feld',1.5,.95,.06,.45,1.45,-1.0,b=.01);box('feld',.06,.95,2,1.18,1.45,0,b=.01);box('feld',.06,1.9,2,-.3,1.9,0,b=.01)
    for s in(-1,1):box('feld',.07,1.0,.07,1.1,2.4,s*.97,0,.2,b=0);frame_window('feld',.42,2.35,s*1.0,1.3,.7,.06)
    frame_window('feld',0,0,0,.1,.1,.01,0);box('feld',1.75,.06,2.1,.3,2.85,0,0,-.05,.08,b=.02)
    with at(.1,1.9,1.35,-.9):box('feld',.06,.9,1.0,0,-.3,.5,b=.02)
    box('wood',3.4,.1,2.2,-2.1,1.15,0,b=.01)
    for i in range(3):
        for s in(-1,1):
            if not(s>0 and i==2):box('wood',3.4,.2,.06,-2.1,1.35+i*.24,s*1.1,0,u(-.03,.03),u(-.05,.05),b=.01)
    box('wood',.06,.7,2.2,-3.8,1.5,0,0,.25,b=.01)
    for i in range(4):tube('burnt',[(-3.5+i*1,1.2,-1.08),(-3.5+i*1,2.4,-1.05),(-3.45+i*1+u(-.2,.2),2.75,-.6),(-3.4+i*1+u(-.3,.3),2.8,.1)],.035,5)
    for i in range(18):lump(R.choice(['raw','brick','sett','brick2']),u(-3.5,-.7),1.45,u(-.8,.8),u(.22,.45))
for i in range(8):bag(-3+i*.83,.6,1.95);bag(-2.7+i*.8,.6,2.35);bag(-2.6+i*.8,.84,2.1)
group('b_house')                                 # what the houses gave: beds, doors, a wardrobe, a cart, beams
heap(6.6,4.2,1.15,['brick','raw','sett','brick2'],20,3,40)
box('door',2.0,.07,.9,-1.6,1.55,.7,.4,.55,.25);box('door',2.0,.07,.9,1.9,1.5,-.6,2.6,.5,-.2);box('door',2.05,.07,.92,.4,1.7,1.0,1.2,.2,.9)
with at(-.6,1.45,-.5,.5,.25,.35):box('wood2',1.3,2.0,.6,0,.4,0,b=.03);box('wood',.6,1.8,.04,-.32,.4,.32,b=.01);box('wood',.6,1.8,.04,.7,.4,.6,-.9,b=.01);box('dark',.55,1.7,.02,.32,.4,.31,b=0)
with at(1.3,1.35,.9,-.5,.35,-.5):                 # an iron bed on its side
    for e in(-1,1):
        tube('burnt',[(e,0,-.45),(e,.95,-.45),(e,1.05,-.3),(e,1.05,.3),(e,.95,.45),(e,0,.45)],.03,6)
        for i in range(4):tube('burnt',[(e,.2,-.3+i*.2),(e,1.03,-.3+i*.2)],.016,4)
    for s in(-1,1):box('burnt',2,.06,.04,0,.42,s*.44,b=0)
    box('mattress',1.8,.2,.85,.05,.55,0,b=.08,seg=2)
for i in range(7):
    a=u(0,3.1);x=u(-2.4,2.4);z=u(-1,1);y=u(1.0,1.7);l=u(2.4,4.2);tl=u(-.35,.35);box(R.choice(['wood','wood2']),l,.17,.2,x,y,z,a,tl,0,b=.02)
with at(-2.4,1.0,1.1,.7,0,1.1):wheel(0,0,0,.6,.1);box('wood',2.0,.08,1.1,.9,.35,.1,b=.01);[box('wood',2,.3,.05,.9,.52,.1+s*.55,b=.01) for s in(-1,1)]
with at(.2,1.9,-1.1,1,.3,.2):box('wood2',1.4,.05,.8,0,.4,0);[box('wood2',.06,.75,.06,a*.6,0,b*.33,b=0) for a in(-1,1) for b in(-1,1)]
with at(2.6,1.0,-1.2,.3,1.2):box('cloth',1.7,.45,.8,0,0,0,b=.12,seg=2);box('cloth',1.7,.7,.25,0,.4,-.35,b=.1,seg=2)
group('b_stone')                                 # paving stones laid up in a wall, tram rails driven in between
heap(6.2,3.8,.6,['sett','raw'],10,4,12)
for j in range(6):
    n=9-(j>4)*2
    for i in range(n):
        for z in(-.42,.36):
            if j==5 and R.random()<.4:continue
            box('sett',u(.5,.66),.3,u(.56,.72),-2.75+(i+(j%2)*.45+(j>4))*.64+u(-.03,.03),.45+j*.3,z+u(-.06,.06),u(-.09,.09),u(-.06,.06),u(-.06,.06),b=.05)
for i in range(7):x=-2.6+i*.88;rail([(x,.1,1.5),(x+u(-.2,.2),2.6+u(-.3,.4),-1.15)])
for i in range(6):bag(-2.1+i*.83,2.3,.0);bag(-1.8+i*.8,2.3,.42)
rail([(-3,1.6,.95),(3,1.75,.9)])
for i in range(4):
    x=-2.4+i*1.6
    tube('steel',[(x+math.cos(t)*.35+t*.05,1.1+math.sin(t)*.38,1.6) for t in[a*.55 for a in range(24)]],.012,3,cap=False)
group('b_car')                                   # a burnt car, oil drums, a poster column on its side
heap(6.4,3.9,.55,['brick','raw','sett'],14,5,30)
with at(-.6,.3,.1,.22,.03,.08):
    for x,z in((-1.2,.65),(1.2,.65),(-1.2,-.65)):wheel(x,.3,z,.33,.17)
    P=[[-2,.35],[2,.35],[2.02,.75],[1.75,.95],[.75,1.02],[.35,1.5],[-.75,1.55],[-1.5,1.05],[-2,.85]];o=prism('grey',P,-.72,.72,b=.12,seg=2)
    group('_c');c=box('dark',1.6,.42,3,-.2,1.27,0,b=0,taper=.72);GR['_c'].clear();CUR[0]='b_car';cut(o,c);group('_c');c=box('dark',2.1,.7,1.25,-.25,1.05,0,b=0,taper=.8);GR['_c'].clear();CUR[0]='b_car';cut(o,c)
    for s in(-1,1):
        for x in(-1.2,1.2):grid('grey',lambda a,b,x=x,s=s:(x+math.cos(a*math.pi)*.48,.38+math.sin(a*math.pi)*.46,s*(.6+b*.32)),9,2,thick=.03)
        lathe('burnt',(1.95,.78,s*.5),'x',[[-.1,.0],[-.1,.1],[.05,.14],[.07,.0]],10)
    for s in(-1,1):box('burnt',.5,.5,.5,0,.7,s*.35,b=.06);box('burnt',.1,.6,.5,-.3,1.0,s*.35,0,.2,b=.03)
    lathe('burnt',(.3,1.05,.35),'x',[[-.02,.2],[.02,.2]],12)
for x,z,t in((2.2,.9,0),(2.6,.1,0),(1.9,-.7,1.5),(2.7,-1.1,1.4)):
    with at(x,.35 if not t else .75,z,u(0,3),t):
        lathe(R.choice(['red','grey','feld']),(0,0,0),'y',[[0,.0],[0,.29],[.03,.3],[.3,.29],[.32,.31],[.35,.29],[.6,.29],[.62,.31],[.65,.29],[.9,.3],[.93,.29],[.9,.26],[.9,0]],14)
with at(.6,1.0,-1.55,.1,math.pi/2-.05):lathe('conc',(0,-1.7,0),'y',[[0,.0],[0,.62],[.2,.62],[.25,.55],[2.9,.55],[2.95,.68],[3.1,.68],[3.2,.5],[3.45,.0]],16);[box('mattress',.02,.8,.55,math.cos(t)*.56,u(-.9,.6),math.sin(t)*.56,-t,b=0) for t in(1.2,2,2.9)]
group('b_rubble')                                # nothing but the front of a house, fallen into the street
heap(6.8,4.8,1.9,['brick','raw','brick2','brick','sett'],40,6,90)
for i in range(4):
    with at(u(-2.6,2.6),u(1.1,1.7),u(-.8,.8),u(0,3),u(-.5,.5),u(-.5,.5)):box('brick',u(1.2,2),u(.8,1.4),.42,0,0,0,b=.05)
with at(.4,1.7,.4,.5,.5,.3):frame_window('wood',0,0,0,1,1.5,.1);box('wood',.06,1.5,.06,0,0,0,b=0)
for i in range(6):a=u(0,3);box(R.choice(['wood','wood2']),u(2,3.8),.18,.2,u(-2,2),u(1.4,2),u(-1,1),a,u(-.4,.4),0,b=.02)
for i in range(7):x=u(-2.8,2.8);z=u(-1,1);tube('rebar',[(x,1,z),(x+u(-.3,.3),2,z+u(-.3,.3)),(x+u(-.9,.9),u(2,2.8),z+u(-.9,.9))],.04,4,cap=False)
group('hedge')                                   # a Czech hedgehog of rolled steel, riveted at the middle
for ax in range(3):
    with at(0,.92,0,.4+ax*TAU/3,.62):
        with at(rx=ax*.8):
            for s in(-1,1):box('steel',2.7,.05,.2,0,s*.1,0,b=.01)
            box('steel',2.7,.18,.04,0,0,0,b=0)
for s in(-1,1):lathe('steel',(0,.92,s*.13),'z',[[0,.3],[.03*s,.3]],8)
# ---------- 3. gun positions: earth thrown up in a bank, held on the inside by sandbags and planks ----------
MDEF['turf']=lambda k:(lambda c:(grime(k,k.mix(c,lin('#6d7040'),k.mul(k.st(.45,.62,k.noise(.9,4,off=5)),k.mul(k.st(.3,.8,k.nrm(2)),.75))),.5),1,0,k.add(k.mul(k.noise(3,6,.7),.1),k.mul(k.noise(14,3,.6),.03))))(k.mix(lin('#4f4334'),lin('#7d6c54'),k.st(.3,.7,k.noise(1.6,6,.68))))
def ring(R0,a0,a1,h=1.25,seed=0):
    n=int((a1-a0)*R0/.42);pr=[(-.35,-.15),(-.3,.55),(-.12,.95),(.25,1.0),(.8,.93),(1.5,.66),(2.4,.3),(3.2,.06),(3.7,-.18)]
    V=[];F=[];m=len(pr)
    for i in range(n+1):
        t=i/n;a=a0+(a1-a0)*t;en=min(1,min(t,1-t)*(a1-a0)*R0/1.5);en=.12+.88*math.sin(en*math.pi/2)
        for j,(d,y) in enumerate(pr):
            q=.5+.5*math.sin(a*5.3+seed+j*.7)*math.cos(a*2.1-j);w=u(-.06,.06)*(1 if 0<j<m-1 else 0);r=R0+d*(.85+.35*q if d>0 else 1);yy=y*h*en*(.86+.28*q)+(w if y>.1 else 0);V.append((math.cos(a)*r,yy if y>0 else y,math.sin(a)*r))
    F=[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(n) for j in range(m-1)]
    mk('bank',V,F,'turf',smooth=70)
    for i in range(int((a1-a0)*9)):a=u(a0+.05,a1-.05);d=u(.5,3.2);lump('turf',math.cos(a)*(R0+d),max(.02,h*(1-d/3.4)*.85),math.sin(a)*(R0+d),u(.1,.3),.6)
    for j in range(5):
        r=R0-.42-j*.02 if j<4 else R0-.1;k=int((a1-a0)*r/.76)
        for i in range(k):
            a=a0+.05+(i+(j%2)*.5+.3)/k*(a1-a0-.08)
            if a>a1-.04 or(j==4 and R.random()<.12):continue
            bag(math.cos(a)*r,.12+j*.235+(0 if j<4 else .1),math.sin(a)*r,-a+math.pi/2)
            if j==4 and R.random()<.8:bag(math.cos(a+.03)*(r+.42),.12+j*.235+.12,math.sin(a+.03)*(r+.42),-a+math.pi/2)
    for e,s in((a0,-1),(a1,1)):                  # the ends beside the way in
        for j in range(4):
            for i in range(4-j//2):bag(math.cos(e)*(R0+.1+i*.75),.12+j*.235,math.sin(e)*(R0+.1+i*.75),-e+u(-.1,.1))
    for i in range(4):
        a=u(a0+.4,a1-.4);x,z=math.cos(a)*(R0-1.35),math.sin(a)*(R0-1.35)
        if i<3:box(R.choice(['wood','feld']),.9,.36,.4,x,.2,z,-a+math.pi/2+u(-.3,.3),b=.02)
        if i==0:box('wood',.86,.3,.36,x,.54,z,-a+math.pi/2+u(-.3,.3),b=.02)
    for i in range(7):box('wood2',.2,.05,1.5,R0-1.9-i*.02+math.cos(a0)*0-(i*.0),.03,-.8+i*.27,math.pi/2,b=0) if 0 else None
    a=(a0+a1)/2+.5;tube('wood',[(math.cos(a)*(R0-.75),.05,math.sin(a)*(R0-.75)),(math.cos(a)*(R0-.35),1.25,math.sin(a)*(R0-.35))],.025,5)
group('ring');ring(6.3,-math.pi+.52,math.pi-.52)
group('arc');ring(6.0,-2.0,2.0,1.15,3)
N_=['tower','b_tram','b_truck','b_house','b_stone','b_car','b_rubble','hedge','ring','arc']
G={n:join(n) for n in N_}
for n in N_:print(n,tris(G[n]),flush=True)
OUT='/home/claude/blender/out/'
for o in bpy.data.objects:
    if o.name not in N_:print('EXTRA',o.name,tuple(round(v,1) for v in o.dimensions),tuple(round(v,1) for v in o.location),0,flush=True)
if MODE=='list':
    for n in N_:
        me=G[n].data;c={}
        for p in me.polygons:c[p.material_index]=c.get(p.material_index,0)+1
        print(n,{(me.materials[k].name if k<len(me.materials) and me.materials[k] else None):v for k,v in c.items()},flush=True)
elif MODE=='look':
    for n in N_:G[n].hide_render=n not in WH.split(',')
    for i,n in enumerate([n for n in N_ if n in WH.split(',')]):G[n].location=((i%3)*12-12,(i//3)*-9+4,0) if n!='tower' else (0,0,0)
    mk('fl',[(-90,-.02,-90),(90,-.02,-90),(90,-.02,90),(-90,-.02,90)],[(0,1,2,3)],'earth',smooth=None)
    if WH=='tower':view('/tmp/bl_t.png',(52,58,46),(0,15,0),(1100,1000),38,20)
    else:view('/tmp/bl_a.png',(-4,26,26),(0,.5,1),(1500,950),36,20)
else:
    T=[G['tower']];B_=[G[n] for n in N_[1:]];SC={'hedge':1}
    for nm,L,res in(('b_tower',T,2048),('b_barr',B_,2048)):
        for i,o in enumerate(L):o.location=(i*30,0,0)
        unwrap(L,margin=.0015);bake(L,res,OUT+nm,1.6,6,24)
    import json
    d={}
    for n in N_:
        o=G[n];me=o.data;me.calc_loop_triangles();P=[];NN=[];U=[];uv=me.uv_layers.active.data
        for t in me.loop_triangles:
            for li,vi in zip(t.loops,t.vertices):
                c=me.vertices[vi].co;q=me.corner_normals[li].vector;P+=[c.x,c.z,-c.y];NN+=[q.x,q.z,-q.y];U+=[uv[li].uv[0],uv[li].uv[1]]
        P=np.array(P,np.float32).reshape(-1,3);NN=np.array(NN,np.float32).reshape(-1,3);U=np.array(U,np.float32).reshape(-1,2)
        s=float(np.abs(P).max());key=np.concatenate([np.round(P/s*32767),np.round(NN*127),np.round(U*65535)],1).astype(np.int64);uq,ix=np.unique(key,axis=0,return_inverse=True)
        b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
        d[n]={'s':s,'t':0 if n=='tower' else 1,'p':b(uq[:,:3],'<i2'),'n':b(uq[:,3:6],'i1'),'u':b(uq[:,6:8],'<u2'),'i':b(ix.reshape(-1),'<u4' if len(uq)>65535 else '<u2'),'w':1 if len(uq)>65535 else 0}
    open(OUT+'berlin.json','w').write(json.dumps(d))
    for nm in('b_tower','b_barr'):
        for x,q in(('c',84),('n',86)):Image.open(OUT+nm+'_'+x+'.jpg').save(OUT+nm+'_'+x+'.webp',quality=q,method=6)

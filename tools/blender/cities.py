# buildings of the special maps: python cities.py list|look|bake [names]
import sys
A_=sys.argv[:];sys.argv=['x','none'];SRC=open('/home/claude/blender/berlin.py').read().split('# ---------- 1. the tower ----------')
exec(SRC[0]);CUT=SRC[1];exec(CUT[:CUT.index("def twin128")]);exec([l for l in CUT.split('\n') if l.startswith("MDEF['turf']")][0])
MODE=A_[1];WH=A_[2] if len(A_)>2 else ''
R.seed(77)
def alng(k):nx=k.m('ABSOLUTE',k.nrm(0));ny=k.m('ABSOLUTE',k.nrm(1));al=k.st(.0,.01,k.sub(nx,ny));return k.add(k.mul(k.xyz(1),al),k.mul(k.xyz(0),k.sub(1,al)))
def brickn(k,a,b,mo='#8d8475',w=.5,h=.16):
    cb=k.n('CombineXYZ');k.put(cb.inputs[0],alng(k));k.put(cb.inputs[1],k.xyz(2));q=k.n('TexBrick');k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Color1'].default_value=lin(a);q.inputs['Color2'].default_value=lin(b);q.inputs['Mortar'].default_value=lin(mo);q.inputs['Mortar Size'].default_value=.02;q.inputs['Brick Width'].default_value=w;q.inputs['Row Height'].default_value=h;return q.outputs[0],q.outputs[1]
def bwall(a,b):
    def f(k):
        c,mo=brickn(k,a,b);c=k.mix(c,k.tint(c,.62),k.st(.4,.75,k.noise(.45,5,.65)));e=k.edge(.05);c=k.mix(c,lin('#b09a80'),k.mul(e,.4));so=k.st(.5,.72,k.noise(.22,5,.65,1.2,1.2,.5,3));c=k.mix(c,lin('#241f1c'),k.mul(so,.7));return grime(k,c,.9),.93,0,k.mul(mo,-.02)
    return f
def plas(a,br='#8a5240'):
    def f(k):
        c=k.mix(k.tint(lin(a),.75),k.tint(lin(a),1.08),k.st(.3,.7,k.noise(.6,5)));b,mo=brickn(k,br,'#6f4234');pe=k.st(.60,.63,k.add(k.noise(.55,6,.7,off=8),k.mul(k.edge(.12),.12)));c=k.mix(c,b,pe);so=k.st(.48,.72,k.noise(.2,5,.65,1.3,1.3,.45,13));c=k.mix(c,lin('#2a2521'),k.mul(so,.66));pk=k.st(.7,.74,k.noise(3.6,3,.5,off=19));c=k.mix(c,lin('#7d7467'),k.mul(pk,.8));return grime(k,c,.9),.95,0,k.add(k.mul(pe,-.04),k.mul(pk,-.05))
    return f
def tin(a,seam=.62):
    def f(k):
        u_=k.m('FRACT',k.m('DIVIDE',alng(k),seam));s=k.st(.07,.0,u_);c=k.mix(k.tint(lin(a),.7),k.tint(lin(a),1.1),k.st(.3,.7,k.noise(.8,5)));c=k.mix(c,lin('#6e4329'),k.mul(k.st(.5,.68,k.noise(1.2,6,.7,off=5)),.85));c=k.mix(c,k.tint(c,1.3),k.mul(s,.6));return grime(k,c,.6),.7,.2,k.mul(s,.05)
    return f
def tar(k):c=k.mix(lin('#2f2d2b'),lin('#57534c'),k.st(.3,.7,k.noise(.7,6,.65)));return grime(k,c),.95,0,k.mul(k.noise(6,4),.02)
def stonew(a,b,w=.95,h=.42):
    def f(k):c,mo=brickn(k,a,b,'#6b6456',w,h);c=k.mix(c,k.tint(c,.66),k.st(.4,.75,k.noise(.7,5)));c=k.mix(c,lin('#6a7048'),k.mul(k.st(.6,.75,k.noise(.8,4,off=6)),.4));return grime(k,c),.93,0,k.add(k.mul(mo,-.035),k.mul(k.noise(5,5),.03))
    return f
def rtile(a):
    def f(k):
        x=alng(k);z=k.xyz(2);b=k.m('FRACT',k.m('DIVIDE',x,.34));r=k.m('SINE',k.mul(b,math.pi));c=k.mix(k.tint(lin(a),.5),k.tint(lin(a),1.15),r);c=k.mix(c,lin('#3c3a30'),k.mul(k.st(.5,.72,k.noise(.9,5)),.55));return grime(k,c,.7),.9,0,k.mul(r,.07)
    return f
def st0(k):
    c=k.mix(lin('#8d8570'),lin('#b9b09a'),k.st(.3,.7,k.noise(.35,6,.6)));c=k.mix(c,lin('#5f594c'),k.mul(k.st(.55,.75,k.noise(.9,6,.7,off=4)),.7));z=k.nrm(2);g=k.mul(k.st(.72,.9,z),k.st(.35,.55,k.noise(.5,5,off=11)));c=k.mix(c,lin('#6b6d40'),k.mul(g,.8));return grime(k,c,.7),.96,0,k.add(k.mul(k.noise(1.5,7,.7),.25),k.mul(k.noise(6,5),.04))
def dikem(k):
    x=k.xyz(1);cr=k.st(1.5,.5,k.m('ABSOLUTE',k.add(x,k.mul(k.sub(k.noise(.5,3,off=3),.5),1.2))));g=k.mix(lin('#4a5530'),lin('#75743f'),k.st(.35,.65,k.noise(1.1,6,.7)));g=k.mix(g,lin('#8a7f52'),k.mul(k.st(.55,.7,k.noise(4,4,off=6)),.6));e=k.mix(lin('#5b4a36'),lin('#8a7355'),k.st(.35,.65,k.noise(1.6,6,.7,off=2)));f=k.m('MAXIMUM',k.mul(cr,k.st(.3,.5,k.noise(.8,4,off=9))),k.st(.6,.68,k.noise(.6,6,.7,off=5)));c=k.mix(g,e,f)
    return k.tint(c,1.0),.97,0,k.add(k.mul(k.noise(5,6,.7),.13),k.mul(k.noise(17,4),.05))
def sandm(k):
    c=k.mix(lin('#a98c5e'),lin('#cdb283'),k.st(.3,.7,k.noise(.6,6,.65)));w=k.m('SINE',k.add(k.mul(k.xyz(0),7),k.mul(k.noise(.7,3),9)));c=k.mix(c,lin('#8a6f48'),k.mul(k.st(.6,.75,k.noise(1.4,6,.7,off=4)),.5));return c,.97,0,k.add(k.mul(w,.025),k.mul(k.noise(7,5),.06))
def spoilm(k):
    c=k.mix(lin('#4a3a29'),lin('#82694a'),k.st(.3,.7,k.noise(1.3,7,.72)));c=k.mix(c,lin('#9c8460'),k.mul(k.st(.58,.7,k.noise(3.4,4,off=4)),.6));return c,.98,0,k.add(k.mul(k.noise(3.2,7,.75),.3),k.mul(k.noise(14,4),.06))
def basalt(k):
    v=k.n('TexVoronoi');k.put(v.inputs['Vector'],k.pos());v.inputs['Scale'].default_value=1.5;e=k.n('TexVoronoi',feature='DISTANCE_TO_EDGE');k.put(e.inputs['Vector'],k.pos());e.inputs['Scale'].default_value=1.5;g=k.st(.0,.09,e.outputs[0]);c=k.mix(lin('#4c4d4c'),lin('#76756f'),k.st(.2,.8,v.outputs[1]));c=k.mix(lin('#2b2a26'),c,g);z=k.xyz(2);c=k.mix(lin('#39402c'),c,k.st(.2,1.3,k.add(z,k.mul(k.noise(.8,4),.8))));return c,.85,0,k.mul(g,.09)
MDEF.update(dikem=dikem,sandm=sandm,spoilm=spoilm,basalt=basalt,st0=st0,br1=bwall('#7d4636','#94604a'),br2=bwall('#8a5a44','#a07a5c'),pl1=plas('#b3a486'),pl2=plas('#a69c8a'),pl3=plas('#b9a06c'),white=plas('#cfc8b8','#a08a70'),con2=conc,tin=tin('#5f625c'),tgreen=tin('#4f6a55'),trust=tin('#6b5040'),tar=tar,st1=stonew('#8f8672','#a49a84'),st2=stonew('#a39a88','#b5ac98',1.2,.5),rtile=rtile('#8a3a28'),lacq=rust('#5a2a20','#4a1f18','#8a2c20',.36),thatch=solid('#8f7c50',.4,.05,6),gold=rust('#8a6a2c','#6a4e1e','#c49a3c',.36),frame=wood('#8c8674'),blue=rust('#3a4a5a','#2c3844','#3f6288',.38))
def cutw(o,c):
    m=o.modifiers.new('b','BOOLEAN');m.object=c;m.operation='DIFFERENCE';m.solver='EXACT';m.use_self=False;bk0=o.data.copy();n0=len(bk0.polygons)
    try:m.material_mode='TRANSFER'
    except Exception:pass
    app(o)
    if len(o.data.polygons)<n0:print('WIN LOST',o.name,flush=True);o.data=bk0
    bpy.data.objects.remove(c)
    for p in o.data.polygons:p.use_smooth=True
    o.data.set_sharp_from_angle(angle=math.radians(30))
def brk(mat,x,y,z,s=1):box(mat,.62*s,.3*s,.34*s,x,y,z,u(0,6),u(-.5,.5),u(-.5,.5),b=0)
_g0=grid
def grid(mat,f,nu,nv,smooth=60,thick=0):
    # an open sheet must look up, whatever way the faces came out
    o=_g0(mat,f,nu,nv,smooth,thick)
    if not thick and sum(p.normal.z*p.area for p in o.data.polygons)<0:
        o.data.flip_normals();print('flipped',mat,flush=True)
    return o
def pack(i0):
    g=GR[CUR[0]];L=g[i0:]
    if len(L)<2:return
    bpy.ops.object.select_all(action='DESELECT')
    for q in L:q.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();g[i0:]=[L[0]]
def openings(L):       # list of (cx,cy,cz,axis,w,h,depth): boxes cut into a wall; axis 'x' for a wall facing x
    V=[];F=[]
    for x,y,z,ax,w,h,d in L:
        o=len(V);hx,hz=(d/2,w/2) if ax=='x' else (w/2,d/2)
        V+=[(x+sx*hx,y+sy*h/2,z+sz*hz) for sx,sy,sz in[(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]];F+=[tuple(o+i for i in f) for f in[(0,1,2,3),(4,7,6,5),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)]]
    g=CUR[0];group('_c');o=mk('op',V,F,'dark',smooth=None);GR['_c'].clear();CUR[0]=g;return o
def sash(x,y,z,ax,w,h,m='frame'):
    with at(x,y,z,0 if ax=='z' else math.pi/2):
        for s in(-1,1):box(m,.09,h,.08,s*(w/2-.05),0,0,b=0)
        for s in(-1,1):box(m,w,.09,.08,0,s*(h/2-.05),0,b=0)
        q=R.random()
        if q<.75:box(m,.06,h,.06,0,0,0,0,0,u(-.02,.02),b=0)
        if q<.6:box(m,w,.05,.06,0,h*.16,0,b=0)
        if q<.35:mk('g',[(-w/2,-h/2,0),(w/2*u(.0,1),-h/2,0),(-w/2,h/2*u(-.4,1),0)],[(0,1,2)],'glass',smooth=None)
def block(mat,l,w,h,n,nx,nz,trim='st2',win=(1.15,1.6),base=.7,cx=0,cz=0,y0=0,skip=.0):
    # a whole house body with cut windows, sills and frames
    o=box(mat,l,h+.4,w,cx,y0+h/2-.2,cz,b=.04);L=[];fh=(h-base)/n
    for j in range(n):
        y=y0+base+fh*(j+.5)+.05;H=min(win[1],fh*.62)
        for s in(-1,1):
            for i in range(nx):L.append((cx-l/2+l*(i+.5)/nx,y,cz+s*w/2,'z',win[0],H,.7))
            for i in range(nz):L.append((cx+s*l/2,y,cz-w/2+w*(i+.5)/nz,'x',win[0],H,.7))
    L=[q for q in L if R.random()>=skip];cutw(o,openings(L));i0=len(GR[CUR[0]])
    for x,y,z,ax,W_,H,d in L:
        sx=1 if x>cx else -1;sz=1 if z>cz else -1
        if ax=='z':box(trim,W_+.35,.14,.28,x,y-H/2-.07,z+sz*.06,b=0);sash(x,y,z-sz*.2,ax,W_,H)
        else:box(trim,.28,.14,W_+.35,x+sx*.06,y-H/2-.07,z,b=0);sash(x-sx*.2,y,z,ax,W_,H)
    pack(i0);return o
def cornice(m,l,w,y,t=.35,o=.35,cx=0,cz=0):box(m,l+2*o,t,w+2*o,cx,y,cz,b=.06)
def soften(o,L,m='raw'):cut(o,cutters(L,m))
def chimney(x,z,y,h=1.8):box('br1',.8,h,.6,x,y+h/2,z,b=.02);box('st2',.95,.12,.75,x,y+h,z,b=.02)
def skirt(l,w,n=20,o=1.8,mats=('brick','raw','sett')):
    for i in range(n):
        s=R.randrange(4);d=u(.1,o);x,z=(u(-l/2,l/2),(w/2+d)*(1 if s==0 else -1)) if s<2 else((l/2+d)*(1 if s==2 else -1),u(-w/2,w/2));lump(R.choice(mats),x,.05,z,u(.18,.6),.6)
def drain(x,z,h):tube('steel',[(x,.2,z),(x,h,z)],.08,5)
SETS=[('c_house',['f1','f2','f3','works'],3072),('c_ruin',['r1','r2','r3','r4','r5','r6','r7'],3072),('c_moscow',['church','church2','wagons','tram2','stack','barn'],2048),('c_kharkov',['gosprom'],2048),('c_fort',['fort','bastion','turret','crag'],2048),('c_shuri',['shuri'],2048),('c_earth',['dike','sandb','spoil','seadike','groyne','coastgun'],3072)]
G={}
import time
def M_(names):
    def d(f):
        for q in names.split(','):
            if not WH or MODE=='bake' and WH[1:2]=='_' and any(q in S_[1] and S_[0] in WH.split(',') for S_ in SETS) or q in WH.split(','):t=time.time();f(q);G[q]=join(q);print(q,tris(G[q]),tuple(round(v,1) for v in G[q].dimensions),round(time.time()-t,1),flush=True)
    return d
def flats(n,mat,l,w,h,fl,nx,nz,roof,bites,sk):
    group(n);o=block(mat,l,w,h,fl,nx,nz,skip=.04);soften(o,bites)
    cornice('st2',l,w,h+.1);box('st2',l+.2,.5,w+.2,0,.25,0,b=.05)
    for a in(-1,1):drain(a*(l/2-.7),w/2+.12,h);drain(a*(l/2-1.2),-w/2-.12,h)
    for s in(-1,1):box('dark',1.8,2.7,.2,-l*.2*s,1.35,s*(w/2+.02),b=0);box('st2',2.5,.3,.7,-l*.2*s,2.95,s*(w/2+.2),b=.04);box('door',.9,2.5,.08,-l*.2*s+.45,1.25,s*(w/2+.12),.25*s,b=.01);box('st2',2.4,.3,1.1,-l*.2*s,.15,s*(w/2+.5),b=.05)
    if roof=='flat':
        t=box('tar',l-.3,.3,w-.3,0,h+.35,0,b=0);p=[box('st2',l+.4,.9,.35,0,h+.7,s*(w/2),b=.04) for s in(-1,1)]+[box('st2',.35,.9,w+.4,s*(l/2),h+.7,0,b=.04) for s in(-1,1)]
        for q in[t]+p:soften(q,bites)
        for i in range(3):chimney(u(-l*.35,l*.35),u(-w*.3,w*.3),h+.4)
        box(mat,3,2.4,2.6,l*.1,h+1.5,0,b=.04);box('dark',.1,1.8,.9,l*.1+1.52,h+1.3,0,b=0)
        for i in range(10):lump('raw',u(-l*.4,l*.4),h+.5,u(-w*.4,w*.4),u(.15,.5),.5)
    else:
        rh=w*.3
        for s in(-1,1):
            q=mk('rf',[(-l/2-.5,h+.25,s*(w/2+.5)),(l/2+.5,h+.25,s*(w/2+.5)),(l/2-w*.28,h+rh,0),(-l/2+w*.28,h+rh,0)]+[(-l/2-.5,h+.1,s*(w/2+.5)),(l/2+.5,h+.1,s*(w/2+.5)),(l/2-w*.28,h+rh-.18,0),(-l/2+w*.28,h+rh-.18,0)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],roof,smooth=None);soften(q,bites+[(u(-l*.3,l*.3),h+rh*.5,s*w*.25,u(1,1.6))])
        for s in(-1,1):mk('hp',[(s*(l/2+.5),h+.25,-w/2-.5),(s*(l/2+.5),h+.25,w/2+.5),(s*(l/2-w*.28),h+rh,0)],[(0,1,2)],roof,smooth=None)
        for i in range(9):x=-l*.4+i*l*.1;tube('wood2',[(x,h+.2,-w/2+.2),(x,h+rh-.3,0),(x,h+.2,w/2-.2)],.09,4)
        for i in range(4):chimney(-l*.36+i*l*.24,(-1)**i*w*.14,h+rh*.45,2.2)
    skirt(l,w,sk)
@M_('f1')
def _(q_):flats('f1','br2',38,18,13.2,4,12,5,'flat',[(19,12.5,8,3.2),(-19,6,-9,1.8),(4,13.4,9,1.9),(-9,11.5,9,1.4)],20)
@M_('f2')
def _(q_):flats('f2','pl1',28,17,11,3,8,5,'trust',[(-14,10,8,2.4),(6,5,8.6,1.2),(14,3.4,-4,1.1)],20)
@M_('f3')
def _(q_):flats('f3','pl2',37,18,16,5,11,5,'flat',[(18.5,15.5,-9,3),(-6,8.5,9,1.6),(-18.5,14,3,1.5),(9,15.8,9,1.6)],18)
def shell(n,mat,l,w,h,seed):
    group(n);R.seed(seed);nx=max(3,round(l/3.3));nz=max(2,round(w/3.3));fl=max(2,round(h/3.6));keep=[u(.55,1),u(.25,.7),u(.35,1),u(.5,.95)]
    for q in range(4):
        L_=l if q<2 else w;s=1 if q%2 else -1;hh=h*keep[q];m=max(8,int(L_/1.2));top=[]
        ca=[keep[2],keep[3]] if q<2 else [keep[0],keep[1]]
        for i in range(m+1):
            t=i/m;y=hh*(.55+.45*abs(math.sin(t*5+seed+q)))+u(-.7,.7);y=max(1.0,min(h,y+(h*ca[0]-hh)*max(0,1-t*4)+(h*ca[1]-hh)*max(0,t*4-3)));top.append((-L_/2+L_*t,y));i<m and top.append((-L_/2+L_*min(1,t+u(.3,.7)/m),y+u(-.12,.12)))
            if i<m and R.random()<.4:top.append((-L_/2+L_*(t+.72/m),y-u(.3,1.1)));top.append((-L_/2+L_*(t+.9/m),y-u(.3,1.1)))
        P=[(-L_/2,-.3)]+top+[(L_/2,-.3)];P=[P[0]]+P[1:-1]+[P[-1]]
        with at(0 if q<2 else s*(l/2-.25),0,s*(w/2-.25) if q<2 else 0,0 if q<2 else math.pi/2):
            o=prism(mat,P[::-1],-.27,.27,b=0);nw=nx if q<2 else nz;W_=[]
            for j in range(fl):
                for i in range(nw):
                    x=-L_/2+L_*(i+.5)/nw;y=1.9+j*3.5;yy=min([p[1] for p in top if abs(p[0]-x)<1.6] or [0])
                    if yy>y+1.3:W_.append((x,y,0,'z',1.25,1.75,2))
        if W_:
            with at(0 if q<2 else s*(l/2-.25),0,s*(w/2-.25) if q<2 else 0,0 if q<2 else math.pi/2):
                cutw(o,openings(W_))
                for x,y,z,ax,a,b,d in W_:
                    box('st2',a+.4,.16,.75,x,y-b/2-.08,0,b=0)
                    if R.random()<.4:sash(x,y,0,ax,a,b)
                for x,y,z,ax,a,b,d in W_:
                    if R.random()<.5:box('wood2',a+.5,.2,.62,x,y+b/2+.1,0,b=0)
    # what is left of a floor, a stair, beams, a chimney
    if R.random()<.8:
        x0=-l/2+.5;o=box('con2' if seed%2 else 'wood',l*.34,.28,w-1,x0+l*.17,3.6,0,b=.02);soften(o,[(x0+l*.34,3.6,u(-w*.3,w*.3),1.7),(x0+l*.3,3.6,-w*.3,1.2)])
    for i in range(6):a=u(-.5,.5)+(math.pi/2 if i%2 else 0);box('wood2',u(3,6),.2,.24,u(-l*.25,l*.25),u(1.2,2.2),u(-w*.25,w*.25),a,u(-.5,.5),0,b=.02)
    box('br1',1.1,h*.95,.8,l*.18,h*.47,-w*.1,b=.02);box('st2',1.3,.2,1,l*.18,h*.95,-w*.1,b=.02)
    for i in range(6):x,z=u(-l*.4,l*.4),u(-w*.4,w*.4);tube('rebar',[(x,1,z),(x+u(-.4,.4),2.2,z+u(-.4,.4)),(x+u(-1.2,1.2),u(2.4,3.4),z+u(-1.2,1.2))],.05,4,cap=False)
    with at(0,0,0):heap(l-1.2,w-1.2,3.0,['brick','raw','brick2','brick'],60,seed,130)
    skirt(l,w,26,2.6)
    for q in range(3):
        a=u(0,6.28);sx,sz=(l/2+.2)*(1 if q%2 else -1) if q<2 else u(-l*.3,l*.3),u(-w*.3,w*.3) if q<2 else w/2+.2
        with at(sx,-.1,sz,math.pi/2 if q<2 else 0):heap(u(5,8),u(3.5,5),u(1.1,1.9),['brick','raw','brick2'],16,seed+q,40)
@M_('r1')
def _(q_):shell('r1','br1',23,16,11,3)
@M_('r2')
def _(q_):shell('r2','pl1',38,18,12.5,8)
@M_('r3')
def _(q_):shell('r3','br2',26,14,10,13)
@M_('r4')
def _(q_):shell('r4','pl3',37,19,14,22)
@M_('r5')
def _(q_):shell('r5','br2',14,10.5,8,33)
@M_('r6')
def _(q_):shell('r6','pl1',16,11,9.5,41)
@M_('r7')
def _(q_):
    R.seed(52);group('r7');heap(15,10.5,2.6,['brick','raw','brick2','brick','raw'],50,3,90);box('br1',1.1,7.5,.8,1.5,3.6,-1,b=.02);box('st2',1.3,.2,1,1.5,7.4,-1,b=.02)
    with at(-5.5,0,3.6):o=prism('pl3',[[-2,-.2],[2.6,-.2],[2.3,1.6],[1.4,1.8],[1.2,3],[.2,3.3],[0,4.6],[-1.2,4.9],[-2,5.4]][::-1],-.27,.27,b=0);cutw(o,openings([(-.6,2.2,0,'z',1.2,1.6,2)]))
    for i in range(7):box('wood2',u(3,6),.2,.24,u(-5,5),u(1.2,2.4),u(-3,3),u(0,3),u(-.5,.5),0,b=0)
@M_('works')
def _(q_):
    R.seed(5);group('works');o=block('br1',31,19,6.4,1,9,5,win=(2.2,3.4),base=1);soften(o,[(15,6,8,2.2),(-15.5,4,-4,1.7)])
    for i in range(5):
        x=-15.5+i*6.2
        prism('br1',[[x,6.4],[x+6.2,6.4],[x+.35,9.4],[x,9.4]],-9.5,9.5,b=0);q=mk('sl',[(x+.2,9.55,-9.8),(x+.2,9.55,9.8),(x+6.3,6.5,9.8),(x+6.3,6.5,-9.8),(x+.2,9.4,-9.8),(x+.2,9.4,9.8),(x+6.3,6.35,9.8),(x+6.3,6.35,-9.8)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],'trust',smooth=None)
        if i in(1,3):soften(q,[(x+3,8,u(-5,5),u(1.5,2.4))])
        for j in range(9):box('glass',.05,2.1,1.7,x-.03,8,-8.2+j*2.05,b=0);box('steel',.08,2.4,.1,x-.05,8,-9.2+j*2.05,b=0)
    lathe('br2',(12.5,0,-6.5),'y',[[0,1.9],[1,1.6],[21,1.0],[21.4,1.25],[22,1.25],[22,.7]],16)
    box('dark',.2,4,3.6,15.52,2,0,b=0);box('steel',.12,3.9,1.8,15.7,1.95,-1.7,-.3,b=.01);skirt(31,19,22)
def onion(m,x,y,z,r):
    lathe(m,(x,y,z),'y',[[0,r*.72],[r*.3,r*.95],[r*.75,r],[r*1.2,r*.8],[r*1.65,r*.4],[r*2.1,r*.12],[r*2.4,0]],16,smooth=60);tube('gold',[(x,y+r*2.3,z),(x,y+r*3.3,z)],.05,5);box('gold',.08,.08,r*.6,x,y+r*3,z,b=0);box('gold',.08,.07,r*.35,x,y+r*3.2,z,b=0)
def drum(m,x,y,z,r,h,n=8):
    lathe(m,(x,y,z),'y',[[0,r],[h-.3,r],[h-.2,r*1.12],[h,r*1.12]],20)
    for i in range(n):
        a=i/n*TAU;box('dark',.08,h*.55,r*.32,x+math.cos(a)*r,y+h*.48,z+math.sin(a)*r,-a,b=0)

@M_('church')
def _(q_):
    R.seed(9);group('church');o=block('br1',11,7.4,5.6,1,4,1,win=(.9,2.4),base=1.2,cx=-.5);cornice('white',11,7.4,5.6,.3,.25,-.5)
    for s in(-1,1):mk('r',[(-6.3,5.7,s*4),(5.3,5.7,s*4),(5.3,7.9,0),(-6.3,7.9,0)],[(0,1,2,3)],'tgreen',smooth=None)
    drum('white',-.5,6.4,0,1.9,3.8);onion('blue',-.5,10.2,0,2.2);lathe('br1',(5,0,0),'y',[[0,3],[4.2,3],[4.4,3.2],[4.6,3.2]],20);lathe('tgreen',(5,4.5,0),'y',[[0,3.3],[1.1,2],[1.7,0]],20)
    o=block('br1',4.5,4.5,10,1,1,1,win=(1.4,2.6),base=5,cx=-8.3);cornice('white',4.5,4.5,4.9,.25,.2,-8.3);cornice('white',4.5,4.5,10,.3,.25,-8.3);lathe('tgreen',(-8.3,10.1,0),'y',[[0,3.3],[.6,2.4],[5.4,.5],[5.5,.6]],8,smooth=20,a0=math.pi/8);onion('gold',-8.3,15.4,0,.75);box('door',.16,2.6,1.6,-10.62,1.3,0,b=.02);skirt(20,8,10)
@M_('church2')
def _(q_):
    R.seed(10);group('church2');o=block('white',9.2,9.2,8.6,1,3,3,win=(.85,4),base=1.6);cornice('st2',9.2,9.2,8.7,.4,.3)
    for i in range(3):
        for s in(-1,1):
            with at(-3+i*3,8.9,s*4.6):lathe('white',(0,0,-.15),'z',[[0,1.5],[.3,1.5]],16)
            with at(s*4.6,8.9,-3+i*3,math.pi/2):lathe('white',(0,0,-.15),'z',[[0,1.5],[.3,1.5]],16)
    lathe('tgreen',(0,9.2,0),'y',[[0,5.6],[1.5,2.2]],4,a0=math.pi/4,smooth=None);drum('white',0,10,0,1.8,4);onion('gold',0,14,0,2.1)
    for a in(-1,1):
        for b_ in(-1,1):drum('white',a*3,9.6,b_*3,.95,2.6,6);onion('blue',a*3,12.2,b_*3,1.15)
    o=block('white',5,6,3.8,1,1,2,win=(.8,1.5),cx=-7);[mk('r',[(-9.7,3.9,s*3.3),(-4.4,3.9,s*3.3),(-4.4,5.3,0),(-9.7,5.3,0)],[(0,1,2,3)],'tgreen',smooth=None) for s in(-1,1)];box('door',.16,2.5,1.6,-9.55,1.25,0,b=.02);skirt(14,10,8)
@M_('gosprom')
def _(q_):
    R.seed(12);group('gosprom');HT=[20,28,36,28,20]
    for i in range(5):
        x=(i-2)*13;h=HT[i];o=block('con2',9,13,h,round(h/4.5),3,4,win=(2.0,2.7),base=1,cx=x);soften(o,[(x+u(-4,4),h-1,u(-6,6),1.8),(x+4.5*(-1)**i,h*u(.3,.7),u(-5,5),1.3)]);box('con2',9.5,.7,13.5,x,h+.2,0,b=.05);box('con2',4,2.6,5,x,h+1.6,0,b=.05)
        h2=round(h*.7);o=block('con2',6.4,7,h2,round(h2/4.5),2,2,win=(2.0,2.7),base=1,cx=x,cz=-9.8);box('con2',6.8,.6,7.4,x,h2+.2,-9.8,b=.05)
    for i in range(4):
        x=(i-1.5)*13;h=min(HT[i],HT[i+1])
        for f in(.38,.68):
            y=h*f;box('con2',4.4,3.2,5,x,y,1,b=.05)
            for s in(-1,1):box('glass',4,1.5,.1,x,y+.1,1+s*2.52,b=0);[box('steel',.09,1.5,.14,x-1.6+j*.8,y+.1,1+s*2.54,b=0) for j in range(5)]
    tube('steel',[(0,38,0),(0,52,0)],[.25,.07],6);[tube('steel',[(math.cos(a)*3,38,math.sin(a)*3),(0,48,0)],.03,3) for a in(0,2.1,4.2)];box('dark',4,4.4,.2,0,2.2,6.55,b=0);skirt(58,20,24,2)
@M_('fort')
def _(q_):
    R.seed(14);group('fort')
    [lump('spoilm',(12.6 if q%2 else -12.6)+u(-.4,.6)*(1 if q%2 else -1),.1,u(-7,7),u(.9,1.8),.6,1,30) if q%4<1 else lump('spoilm',u(-13,13),.1,(8+u(-.2,.8))*(1 if q%2 else -1),u(.9,1.9),.6,1,30) for q in range(60)]
    o=box('conc',25,5,15,0,2.4,0,b=.4);soften(o,[(12.5,4.8,5,2.2),(-9,4.9,-7.5,1.5),(3,4.9,7.6,1.3)]+[(u(-12,12),4.9,u(-7,7),u(.4,1)) for _ in range(9)]);o=box('conc',16,1.9,9,0,5.6,0,b=.3);soften(o,[(-8,6.3,4,1.5),(5,6.5,-4.5,1.1)])
    for i in range(5):
        for s in(-1,1):box('dark',2,.55,.3,-8+i*4,3.6,s*7.45,b=0);box('conc',2.8,.3,.9,-8+i*4,4.1,s*7.6,b=.05)
    for x in(-4.4,4.4):
        lathe('gun',(x,6.4,0),'y',[[0,2.9],[.25,2.9],[.3,2.4],[.9,2.35],[1.5,1.7],[1.8,.8],[1.9,0]],22);tube('gun',[(x+1.8,7.2,0),(x+5.4,7.7,0)],[.24,.17],9);[lathe('gun',(x+math.cos(a)*2.65,6.65,math.sin(a)*2.65),'y',[[0,.1],[.12,.08],[.13,0]],6) for a in[j*.52 for j in range(12)]]
    box('dark',.2,2.4,2,12.55,1.6,0,b=0);box('steel',.14,2.3,1.9,12.9,1.55,1.4,.5,b=.02);[bag(13.8,.2+j*.24,-3+(i+j%2*.5)*.82,math.pi/2) for j in range(4) for i in range(6)];skirt(24,15,12,2,('raw','conc'))
@M_('bastion')
def _(q_):
    group('bastion');R.seed(15)
    for s in(-1,1):
        with at(0,0,0):
            P=[(11,s*1.2),(-3,s*9.4),(-9,s*8.2)]
            for (x0,z0),(x1,z1) in zip(P,P[1:]):
                l_=math.hypot(x1-x0,z1-z0);an=math.atan2(z1-z0,x1-x0)
                with at((x0+x1)/2,0,(z0+z1)/2,-an):o=box('st1',l_+.6,4,1.4,0,1.8,0,b=.08,taper=.96);soften(o,[(u(-3,3),3.9,0,u(.8,1.4))]);box('st2',l_+.8,.3,1.8,0,3.9,0,b=.05) if x0>5 and 0 else None
    grid('turf',lambda a,b:(-9+a*18.4,2.7*min(1,(1-a)*4,a*5+.3)*min(1,(1-abs(2*b-1))*6)+.15*math.sin(a*21)*math.cos(b*17),(b*2-1)*max(.6,(8.2+a*3.6 if a<.32 else 9.1-(a-.32)*12.2)-.4)),22,16)
    o=lathe('st1',(-1,0,0),'y',[[0,4.5],[.6,4.2],[6.4,3.9],[6.5,4.4],[7.6,4.4],[7.6,3.8],[6.9,3.8],[6.9,0]],22);soften(o,[(2.8,6.8,1.5,1.7),(-4,4,-2,1)])
    for a in range(8):t=a/8*TAU;box('dark',.3,1.3,.55,-1+math.cos(t)*4.05,4.2,math.sin(t)*4.05,-t,b=0)
    for i in range(3):
        with at(3.4+i*.2,3.3,(i-1)*2.6,-(i-1)*.35):tube('gun',[(-1,.35,0),(1.8,.7,0)],[.26,.16],8);[wheel(0,-.5,s*.6,.6,.1) for s in(-1,1)];box('gun',.9,.7,1,-.1,.3,0,b=.04)
    [bag(5.6,.2+j*.24,-4.6+(i+j%2*.5)*.82,math.pi/2) for j in range(3) for i in range(11)];tube('wood2',[(-1,7,0),(-1,12,0)],.07,5)
@M_('barn')
def _(q_):
    R.seed(31);group('barn');box('wood2',36,3.6,15,0,1.7,0,b=.03)
    for s in(-1,1):
        for j in range(9):box('wood',36.6,.34,.3,0,.2+j*.4,s*7.5,0,0,0,b=.05,seg=1)
        q=grid('thatch',lambda a,b,s=s:((a-.5)*38.4,3.3+5.4*b-.25*math.sin(a*math.pi)*b+.12*math.sin(a*23+b*9),s*(8.7-8.7*b)),24,7,thick=.4)
        soften(q,[(u(-14,14),6,s*4.4,u(1.4,2.2)),(u(-14,14),7.4,s*2,1.2)],'wood2')
        for i in range(13):tube('wood2',[(-17.4+i*2.9,2.9,s*8.1),(-17.4+i*2.9,7.9,0)],.1,5)
        prism('wood',[[-7.5,3.4],[7.5,3.4],[0,8.3]],-.12,.12,b=0).data.transform(Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Translation((0,s*18.0,0)))
        box('dark',.2,3,3.8,s*18.08,1.5,0,b=0);[box('wood',.12,3.1,1.9,s*18.3,1.55,z*2.6,z*.25*s,b=.01) for z in(-1,1)]
    for i in range(5):box('dark',1.1,.8,.2,-13+i*6.5,2.2,7.68,b=0)
    for i in range(14):box('wood2',u(1.5,4),.12,.25,u(-19,19),.1,(9+u(0,1.5))*R.choice([-1,1]),u(0,3),b=0)
@M_('crag')
def _(q_):
    R.seed(32);group('crag')
    def rk(a,b,L_=39,w=29,h=9):
        t=a*TAU;r=1-b;f=1+.16*math.sin(t*3+1)+.1*math.sin(t*7+2)+.05*math.sin(t*13);k_=1-r**5;ter=.35*round(k_*4)/4+.65*k_
        return (math.cos(t)*L_/2*r*f*(1+.04*math.sin(b*30+t*5)),-.3+h*ter*(.9+min(1,r*1.8)*(.1*math.sin(t*4)+.08*math.sin(t*9))+.05*math.sin(math.cos(t)*r*9+2)*math.cos(math.sin(t)*r*7)),math.sin(t)*w/2*r*f)
    grid('st0',rk,90,16,smooth=28)
    for i in range(46):
        t=u(0,TAU);d=u(.93,1.12);lump('st0',math.cos(t)*19.5*d,u(-.1,.5),math.sin(t)*14.5*d,u(.5,1.7),.7,1,20)
def bank(m,L_,W_,H,cr=.16,sk=0,nu=34,nv=22,seed=0,ro=1.0):
    def f(a,b):
        c=abs(2*b-1);p=1 if c<cr else (1-(c-cr)/(1-cr));p=p*p*(3-2*p) if p<1 else 1
        n=.10*math.sin(a*TAU+seed)+.07*math.sin(a*2*TAU+b*9+seed)+.06*math.sin(a*5*TAU+b*21)+R.uniform(-.05,.05)
        x=(a-.5)*L_;ed=min(1,min(a,1-a)*14+.55)
        return (x,-.12+H*p*(1+n*ro)*ed*(.92+.08*ed),(b-.5)*W_*(1+.07*math.sin(a*2*TAU+seed)+.04*math.sin(a*7*TAU))+sk)
    return grid(m,f,nu,nv,smooth=70)
@M_('dike')
def _(q_):
    R.seed(41);group('dike');bank('dikem',17,13,2.7)
    for i in range(34):lump(R.choice(['spoilm','raw','dikem']),u(-8.3,8.3),u(-.05,.1),u(5.2,6.8)*R.choice([-1,1]),u(.14,.42),.55)
    for i in range(110):
        x,z=u(-8.3,8.3),u(-5.6,5.6);p=1-abs(z)/6.5;y=2.7*p*p*(3-2*p) if p<.84 else 2.6
        with at(x,y-.12,z,u(0,6)):[mk('g',[(-.05,0,0),(.05,0,0),(u(-.2,.2),u(.25,.6),u(-.2,.2))],[(0,1,2)],'turf',smooth=None) for _ in range(4)]
@M_('sandb')
def _(q_):
    R.seed(42);group('sandb');bank('sandm',17,14,2.6,.1,seed=2,ro=1.3)
    for i in range(40):lump(R.choice(['sandm','sandm','raw']),u(-8,8),u(-.05,.08),u(4.8,7.2)*R.choice([-1,1]),u(.15,.5),.5)
@M_('spoil')
def _(q_):
    R.seed(43);group('spoil');bank('spoilm',14,5.6,1.55,.05,nu=30,nv=16,seed=1,ro=2.2)
    for i in range(80):
        x,z=u(-6.8,6.8),u(-3.1,3.1);p=max(0,1-abs(z)/2.8);lump('spoilm',x,1.45*p*p*(3-2*p)-.05,z,u(.12,.42),.65,1,30)
    for i in range(3):tube('wood2',[(u(-6,6),.2,2.4),(u(-6,6),.9,1)],.06,4)
@M_('seadike')
def _(q_):
    # the sea side (+z) is laid with basalt blocks, the land side is grass; a brick wave wall and a path on the crest
    R.seed(44);group('seadike');H=4.2
    grid('basalt',lambda a,b:((a-.5)*20,H*(1-b)**.92-.15+R.uniform(-.03,.03),1.2+b*8.2),30,14,smooth=30)
    grid('dikem',lambda a,b:((a-.5)*20,H*(1-b)**1.05*(1+.03*math.sin(a*12+b*7))-.12,-1.5-b*8.4),26,12,smooth=70)
    grid('sett',lambda a,b:((a-.5)*20,H-.13+.05*math.sin(b*math.pi),1.25-b*2.8),12,3);box('conc',20,.75,.42,0,H+.2,1.1,b=.05)
    for i in range(10):tube('wood2',[(-9+i*2,-.3,9.6),(-9+i*2+u(-.1,.1),u(.9,1.4),9.7)],.17,7)
    for i in range(30):lump(R.choice(['basalt','raw']),u(-9.7,9.7),0,u(8.8,10.8),u(.25,.6),.6)
@M_('groyne')
def _(q_):
    # two rows of stakes with brushwood packed between them, as on the mud flats of the North Sea
    R.seed(45);group('groyne')
    for i in range(23):
        for s in(-1,1):tube('wood2',[(-8.8+i*.8+u(-.1,.1),-.3,s*.42),(-8.8+i*.8+u(-.15,.15),u(.95,1.45),s*.42+u(-.08,.08))],u(.07,.1),6)
    for i in range(80):x=u(-8.6,8.6);l=u(1.2,2.6);y=u(.1,.85);tube('wood',[(x-l/2,y+u(-.1,.1),u(-.3,.3)),(x+l/2,y+u(-.1,.1),u(-.3,.3))],u(.035,.07),4,cap=False)
@M_('coastgun')
def _(q_):
    # a 38 cm gun in an open concrete ring, as at Hanstholm
    R.seed(46);group('coastgun')
    o=lathe('conc',(0,-.2,0),'y',[[0,14],[.9,13.2],[2.5,11.2],[2.9,10.8],[2.9,9.2],[.5,9.2],[.5,0]],40);soften(o,[(math.cos(a)*u(10,12.5),2.6,math.sin(a)*u(10,12.5),u(.8,1.9)) for a in(.7,2.1,3.0,4.3,5.6)])
    for i in range(12):a=i/12*TAU+.1;box('dark',.25,1.3,1.6,math.cos(a)*9.22,1.3,math.sin(a)*9.22,-a,b=0)
    lathe('gun',(0,.3,0),'y',[[0,6.2],[.35,6.2],[.45,5.8]],30,cap=False);lathe('steel',(0,.7,0),'y',[[0,4.6],[.3,4.6],[.35,0]],28)
    prism('gun',[[5.2,0],[5.6,1.0],[4.4,3.7],[-3.8,4.1],[-5.4,3.2],[-5.4,0]],-3.5,3.5,b=.18,seg=2).data.transform(Matrix.Translation((0,0,1.0)))
    lathe('gun',(4.4,3.0,0),'x',[[0,1.25],[1.0,1.1],[1.5,.75],[5,.66],[5.1,.58],[13,.38],[13.1,.46],[13.8,.46],[13.8,.24],[13,0]],18)
    box('gun',2,.7,2.2,-1.5,5.3,1.2,b=.1);box('steel',.14,2.1,1.1,-5.5,2.3,0,b=.02);tube('gun',[(-3.6,5,-2.8),(-3.6,5.9,-2.8),(-3.6,5.9,2.8),(-3.6,5,2.8)],.05,4);[box('steel',.5,.06,.06,-5.62,1.4+i*.4,1.6,b=0) for i in range(8)]
    for i in range(3):box('conc',2.2,1.5+i*0,6,-13.4-i*.1,.6,0,b=.1) if i==0 else None
    for i in range(26):a=u(0,TAU);d=u(13.2,15.6);lump(R.choice(['raw','spoilm','turf']),math.cos(a)*d,.0,math.sin(a)*d,u(.2,.7),.6)
    for i in range(20):a=2.2+i*.1;bag(math.cos(a)*10,2.82,math.sin(a)*10,-a+math.pi/2)
@M_('turret')
def _(q_):
    group('turret');R.seed(16)
    o=lathe('conc',(0,-.2,0),'y',[[0,10.4],[1.0,9.8],[1.9,8],[2.0,6.4],[1.7,6.2],[1.7,0]],30);soften(o,[(math.cos(a)*8.5,1.7,math.sin(a)*8.5,u(.7,1.8)) for a in(0.4,1.9,3.3,4.6,5.5)])
    lathe('gun',(0,1.5,0),'y',[[0,6],[.35,6],[.4,5.5]],30,cap=False)
    prism('gun',[[4.9,0],[5.4,1.2],[4.6,2.9],[-4.4,3.1],[-5.6,2.4],[-5.6,0]],-3.4,3.4,b=.2,seg=2).data.transform(Matrix.Translation((0,0,1.9)))
    for s in(-1.5,1.5):lathe('gun',(4.6,3.2,s),'x',[[0,.95],[.8,.8],[1.2,.5],[5,.42],[5.1,.36],[11,.27],[11.1,.33],[11.6,.33],[11.6,.16],[10.8,0]],14)
    box('gun',1.4,.6,1.4,-2.6,5.2,1.4,b=.08);box('gun',2.2,.35,1.0,-.5,5.1,-1.6,b=.05);tube('gun',[(-3.8,5,-2.6),(-3.8,5.8,-2.6),(-3.8,5.8,2.6),(-3.8,5,2.6)],.04,4)
    [lathe('gun',(x,5.02,z),'y',[[0,.45],[.12,.45],[.16,0]],10) for x,z in((-1.6,0),(1.6,1.6),(1.6,-1.6))];box('steel',.12,1.9,.9,-5.65,2.9,0,b=.02);[bag(math.cos(a)*8.9,1.55,math.sin(a)*8.9,-a+math.pi/2) for a in[2.4+i*.095 for i in range(18)]]
@M_('shuri')
def _(q_):
    R.seed(18);group('shuri')
    def hip(m,l,w,y,h,o=1.4,rd=.5,curl=.7):
        # a tiled roof with lifted corners
        L_,W_=l/2+o,w/2+o;rl=max(.1,l/2-w/2*rd)
        for s in(-1,1):grid(m,lambda a,b,s=s:((a*2-1)*(L_*(1-b)+rl*b),y+h*b**1.25+curl*(abs(a*2-1)**4)*(1-b)**2,s*(W_*(1-b)+.0)),14,6,thick=.22);grid(m,lambda a,b,s=s:(s*(L_*(1-b)+rl*b),y+h*b**1.25+curl*(abs(a*2-1)**4)*(1-b)**2,(a*2-1)*W_*(1-b)),10,6,thick=.22)
        tube(m,[(-rl-.3,y+h+.45,0),(-rl,y+h+.2,0),(rl,y+h+.2,0),(rl+.3,y+h+.45,0)],.32,7)
        for a in(-1,1):
            for b_ in(-1,1):tube(m,[(a*rl,y+h+.1,0),(a*(rl+(L_-rl)*.5),y+h*.45,b_*W_*.5),(a*L_,y+curl+.15,b_*W_)],.2,6)
    o=box('st1',38,4.6,24,0,2,0,b=.12,taper=.955);soften(o,[(19,4,9,2),(-15,4.3,-12,1.6)])
    for s in(-1,1):box('st2',36.6,.7,.5,0,4.6,s*11.4,b=.05);box('st2',.5,.7,22.6,s*18.1,4.6,0,b=.05)
    for i in range(9):box('st2',1.1,.42,7.6-i*.12,20.6-i*.85*1,.2+i*.46,0,b=.03) if i<9 else None
    def hall(l,w,y,h,nx,nz):
        box('lacq',l,h,w,0,y+h/2,0,b=.03)
        for s in(-1,1):
            for i in range(nx+1):box('lacq',.45,h,.45,-l/2+l*i/nx,y+h/2,s*(w/2+.9),b=.04)
            for i in range(nx):x=-l/2+l*(i+.5)/nx;box('dark',l/nx*.6,h*.55,.08,x,y+h*.42,s*(w/2+.04),b=0);[box('gold',.07,h*.55,.06,x-l/nx*.22+j*l/nx*.147,y+h*.42,s*(w/2+.09),b=0) for j in range(4)]
            box('gold',l+2,.3,.2,0,y+h-.35,s*(w/2+.95),b=.02)
            for i in range(nz+1):box('lacq',.45,h,.45,s*(l/2+.9),y+h/2,-w/2+w*i/nz,b=.04)
            for i in range(nz):box('dark',.08,h*.5,w/nz*.55,s*(l/2+.04),y+h*.42,-w/2+w*(i+.5)/nz,b=0)
    box('st2',28,.9,17,0,4.9,0,b=.06);hall(23,12,5.3,4.6,8,4);hip('rtile',25,14,10,2.6,1.5,.9,.7);hall(17,8,12,3,6,3);hip('rtile',19,10,15,3.4,1.4,.62,.8)
    prism('rtile',[[-3,0],[3,0],[0,2]],-.3,.3,b=.05).data.transform(Matrix.Translation((8.6,0,12.4))) if 0 else None
    for s in(-1,1):lathe('st2',(13.5,4.5,s*5.4),'y',[[0,.5],[.3,.5],[.4,.22],[1.6,.22],[1.7,.5],[2.3,.5],[2.8,0]],8);tube('gold',[(9.6,18.6,0),(9.9,20,0),(9.5,20.6,0)],.13,5) if s>0 else tube('gold',[(-9.6,18.6,0),(-9.9,20,0),(-9.5,20.6,0)],.13,5)
    skirt(38,24,14,2,('raw','sett'))
@M_('wagons')
def _(q_):
    R.seed(20);group('wagons')
    for i in range(3):
        x=(i-1)*11.2;box('burnt',9.8,.35,2.3,x,.95,0,b=.02);[wheel(x+e,.45,s*.75,.46,.13) for e in(-3.4,-1.9,1.9,3.4) for s in(-1,1)];[lathe('steel',(x+e,1,s*.8),'x',[[0,.0],[0,.2],[.35,.12],[.45,0]],8) for e in(-5.3,4.9) for s in(-1,1)]
        if i!=1:
            box('wood2' if i else 'trust',9.6,2.5,2.7,x,2.4,0,b=.03)
            for j in range(11):[box('wood',.1,2.5,.08,x-4.7+j*.94,2.4,s*1.38,b=0) for s in(-1,1)]
            for s in(-1,1):box('wood',2.2,2.3,.1,x+.3*s,2.35,s*1.45,b=.01);box('steel',5,.1,.12,x,3.58,s*1.5,b=0);[box('steel',.1,2.7,.14,x+e,2.3,s*1.42,0,.0,b=0) for e in(-4.7,-1.4,1.8,4.7)]
            grid('tar',lambda a,b,x=x:(x+(a-.5)*10,3.65+.45*math.sin(b*math.pi),(b-.5)*3),4,6,thick=.06)
        else:
            [box('wood',9.6,.32,.1,x,1.35+j*.34,s*1.32,0,u(-.01,.01),b=.01) for j in range(3) for s in(-1,1)];[box('wood',.1,1,2.6,x+s*4.75,1.7,0,b=.01) for s in(-1,1)];heap_=[lump(R.choice(['dark','rub','rub']),x+u(-4.3,4.3),1.9,u(-.9,.9),u(.4,.8),.6) for _ in range(26)]
@M_('tram2')
def _(q_):
    group('tram2')
    box('burnt',10,.4,2.1,0,.85,0,b=.02);[wheel(e,.42,s*.72,.42,.12) for e in(-3.4,-2.1,2.1,3.4) for s in(-1,1)]
    for s in(-1,1):
        box('red',10.3,1.0,.08,0,1.55,s*1.13,b=.01);box('cream',10.3,.12,.1,0,2.1,s*1.14,b=0);box('cream',10.3,.35,.09,0,3.15,s*1.13,b=.01);[box('cream',.13,.95,.1,-5+i*1.43,2.55,s*1.13,b=0) for i in range(8)];[sash(-4.3+i*1.43,2.55,s*1.1,'z',1.2,.85,'cream') for i in range(7)]
    for e in(-1,1):box('red',.08,1,2.2,e*5.15,1.55,0,b=.01);[sash(e*5.13,2.6,z,'x',1,.95,'cream') for z in(-.55,.55)];lathe('steel',(e*5.2,1.6,0),'x',[[-.05,.0],[-.05,.18],[.06,.16],[.07,0]],10)
    box('dark',9.6,.9,1.9,0,2.5,0,b=0);grid('cream',lambda a,b:((a-.5)*10.6,3.32+.36*math.sin(b*math.pi),(b-.5)*2.5),4,8,thick=.05);tube('steel',[(-1.4,3.7,0),(.8,5,0)],.05,5);tube('steel',[(.8,5,-.9),(.8,5,.9)],.05,5)
@M_('stack')
def _(q_):
    group('stack');lathe('thatch',(0,.5,0),'y',[[0,2.3],[.5,2.5],[1.2,2.45],[2.1,1.8],[2.8,.8],[3.1,0]],16,smooth=70);[box('wood2',6.4,.16,.2,0,.2,s*1.3,b=.02) for s in(-1,1)];[box('wood2',.2,.14,2.9,-2+i*1.3,.4,0,b=.02) for i in range(4)];[tube('wood',[(2.7,.4,s*.5),(5.2,1,s*.3)],.06,5) for s in(-1,1)];[lump('thatch',u(-3,3),.1,u(-2.6,2.6),u(.2,.5),.4) for _ in range(9)]

N_=list(G)
OUT='/home/claude/blender/out/'
if MODE=='look':
    S=WH.split(',')
    for n in N_:G[n].hide_render=n not in S
    D=float(A_[3]) if len(A_)>3 else 40;nc=int(A_[4]) if len(A_)>4 else 3
    for i,n in enumerate(S):G[n].location=((i%nc-(nc-1)/2)*D,-(i//nc-((len(S)-1)//nc)/2)*D*.9,0)
    mk('fl',[(-300,-.02,-300),(300,-.02,-300),(300,-.02,300),(-300,-.02,300)],[(0,1,2,3)],'earth',smooth=None);w=D*nc
    view("/tmp/ci_%s.png"%S[0],(w*.5,w*1.0,w*1.15),(0,D*.05,0),(1500,1000),34,6)
elif MODE=='bake':
    import json
    for nm,L_,res in SETS:
        if WH and nm not in WH.split(','):continue
        L=[G[n] for n in L_]
        for i,o in enumerate(L):o.location=(i*90,0,0)
        unwrap(L,margin=.0015);bake(L,res,OUT+nm,1.6,5,20);d={}
        for n in L_:
            me=G[n].data;me.calc_loop_triangles();P=[];NN=[];U=[];uv=me.uv_layers.active.data
            for t in me.loop_triangles:
                for li,vi in zip(t.loops,t.vertices):
                    c=me.vertices[vi].co;q=me.corner_normals[li].vector;P+=[c.x,c.z,-c.y];NN+=[q.x,q.z,-q.y];U+=[uv[li].uv[0],uv[li].uv[1]]
            P=np.array(P,np.float32).reshape(-1,3);NN=np.array(NN,np.float32).reshape(-1,3);U=np.array(U,np.float32).reshape(-1,2);s=float(np.abs(P).max());key=np.concatenate([np.round(P/s*32767),np.round(NN*127),np.round(np.clip(U,0,1)*65535)],1).astype(np.int64);uq,ix=np.unique(key,axis=0,return_inverse=True);b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
            d[n]={'s':s,'t':0,'p':b(uq[:,:3],'<i2'),'n':b(uq[:,3:6],'i1'),'u':b(uq[:,6:8],'<u2'),'i':b(ix.reshape(-1),'<u4' if len(uq)>65535 else '<u2'),'w':1 if len(uq)>65535 else 0}
        os.makedirs(OUT+'m2b',exist_ok=True);open(OUT+'m2b/'+nm+'.js','w').write('window.M2BD='+json.dumps({'tex':[nm],'geo':d})+';')
        for x,q in(('c',84),('n',84)):Image.open(OUT+nm+'_'+x+'.jpg').save(OUT+'m2b/'+nm+'_'+x+'.webp',quality=q,method=6)
        print('SET DONE',nm,flush=True)

import sys;sys.path.insert(0,'/home/claude/blender')
src=open('/home/claude/blender/hq.py').read()
sys.argv.append('snow')
exec(src.split("group('hq')\n")[0])                 # surfaces and snow from the HQ file
rnd=random.Random(7);bk.BMIN[0]=.6
def stone(cols,cell=1.9,mort='#8d8676',brick=False):
    def f(k):
        z=k.xyz(2);x=k.xyz(0);y=k.xyz(1);nx=k.m('ABSOLUTE',k.nrm(0));u=k.add(k.mul(x,k.st(.5,.51,k.sub(1,nx))),k.mul(y,k.st(.5,.51,nx)));cb=k.n('CombineXYZ');k.put(cb.inputs[0],u);k.put(cb.inputs[1],z)
        if brick:
            q=k.n('TexBrick',offset=.5);k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Mortar Size'].default_value=.012;q.inputs['Brick Width'].default_value=.24;q.inputs['Row Height'].default_value=.085;q.inputs['Color1'].default_value=(0,0,0,1);q.inputs['Color2'].default_value=(1,1,1,1);sp=k.n('SeparateColor');k.put(sp.inputs[0],q.outputs[0]);r=sp.outputs[0];mo=q.outputs[1]
        else:
            mp=k.n('Mapping');k.put(mp.inputs[0],cb.outputs[0]);mp.inputs[3].default_value=(1,1.75,1);w=k.n('TexNoise');k.put(w.inputs['Vector'],cb.outputs[0]);w.inputs['Scale'].default_value=2.4;ad=k.n('VectorMath',operation='MULTIPLY_ADD');k.put(ad.inputs[0],w.outputs[1]);ad.inputs[1].default_value=(.16,.16,0);k.t.links.new(mp.outputs[0],ad.inputs[2])
            v=k.n('TexVoronoi',feature='DISTANCE_TO_EDGE',voronoi_dimensions='2D');k.put(v.inputs['Vector'],ad.outputs[0]);v.inputs['Scale'].default_value=cell;v2=k.n('TexVoronoi',voronoi_dimensions='2D');k.put(v2.inputs['Vector'],ad.outputs[0]);v2.inputs['Scale'].default_value=cell;sp=k.n('SeparateColor');k.put(sp.inputs[0],v2.outputs[1]);r=sp.outputs[0];mo=k.st(.07,.02,v.outputs[0])
        g=k.noise(9,4);c=k.mix(k.mix(lin(cols[0]),lin(cols[1]),r),lin(cols[2]),k.mul(k.st(.4,.8,g),.5));c=k.mix(c,lin(mort),k.mul(mo,.8));c=k.mix(c,lin('#4d463a'),k.mul(k.st(.5,.75,k.noise(1.6,4,sz=.3)),.4));c=weather(k,c,.8)
        c,ro,h=snow(k,c,.9,k.add(k.mul(mo,-.02),k.mul(g,.008)));return c,ro,0,h
    return f
def plaster(col):
    def f(k):
        g=k.noise(1.1,5);g2=k.noise(10,4);c=k.mix(k.tint(lin(col),.8),k.tint(lin(col),1.08),k.st(.3,.7,g));br=k.st(.60,.63,k.noise(.8,5,off=7));c=k.mix(c,lin('#7a6a58'),k.mul(br,.85));c=k.mix(c,lin('#5d5343'),k.mul(k.st(.52,.8,k.noise(3,4,sz=.12)),.4));c=weather(k,c,1.1,'#4a4235')
        c,ro,h=snow(k,c,.9,k.add(k.mul(g2,.006),k.mul(br,-.02)));return c,ro,0,h
    return f
def slate(col):
    def f(k):
        z=k.xyz(2);nx=k.m('ABSOLUTE',k.nrm(0));ny=k.m('ABSOLUTE',k.nrm(1));al=k.st(.0,.01,k.sub(nx,ny));u=k.add(k.mul(k.xyz(1),al),k.mul(k.xyz(0),k.sub(1,al)));cb=k.n('CombineXYZ');k.put(cb.inputs[0],u);k.put(cb.inputs[1],k.mul(z,1.35))
        q=k.n('TexBrick',offset=.5);k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Mortar Size'].default_value=.01;q.inputs['Brick Width'].default_value=.26;q.inputs['Row Height'].default_value=.2;q.inputs['Color1'].default_value=(0,0,0,1);q.inputs['Color2'].default_value=(1,1,1,1);sp=k.n('SeparateColor');k.put(sp.inputs[0],q.outputs[0])
        c=k.mix(k.tint(lin(col),.65),k.tint(lin(col),1.35),sp.outputs[0]);c=k.mix(c,lin('#15171a'),k.mul(q.outputs[1],.8));c=k.mix(c,lin('#69705f'),k.mul(k.st(.55,.75,k.noise(1.4,4)),.4));fr=k.sub(k.m('DIVIDE',k.mul(z,1.35),.2),k.m('FLOOR',k.m('DIVIDE',k.mul(z,1.35),.2)))
        return k.mix(c,lin('#dfe5ec'),k.mul(k.st(.52,.62,k.noise(2.6,5)),.75)),.6,0,k.add(k.mul(q.outputs[1],-.015),k.mul(fr,-.012))
    return f
def snowm(k):g=k.noise(1.2,4);g2=k.noise(14,3);return k.mix(lin('#dbe3ee'),lin('#f3f5f8'),k.st(.3,.7,g)),.72,0,k.add(k.mul(g,.06),k.mul(g2,.006))
def lit(k):g=k.noise(2,2);return k.mix(lin('#20262a'),lin('#5f6f78'),k.st(.35,.75,g)),.15,0,0

def _tag(fn,k):
    def g(*a,**q):
        f=fn(*a,**q);h=(lambda kk:f(kk));h.k=k(a,q) if callable(k) else k;return h
    return g
stone=_tag(stone,lambda a,q:2 if q.get('brick') else 1);plaster=_tag(plaster,9);slate=_tag(slate,3);planks=_tag(planks,lambda a,q:7 if (q.get('axis') or (a[2] if len(a)>2 else 'h'))=='v' else 6)
KD=lambda n:getattr(bk.MDEF.get(n.split('.')[0]),'k',0)
bk.MDEF.update({'stone':stone(('#7c7466','#a09683','#6a6458')),'stone2':stone(('#8a7a62','#a8977a','#74685a'),2.3),'brick':stone(('#7e4a3a','#9c6350','#6c4236'),brick=True,mort='#a39a88'),'plaster':plaster('#c9bfa6'),'plaster2':plaster('#b8a07c'),'slate':slate('#4d535c'),'tile':slate('#8a4a38'),'snowm':snowm,'pane':lit,'shutg':solid('#4a5a48',.7,ed='#a29c88'),'shutb':solid('#5b4632',.75,ed='#a29c88'),'shutr':solid('#6d3a30',.7,ed='#a29c88'),'frame':solid('#cfc7b2',.7),'quoin':solid('#a79d88',.9,sc=5,bump=.01),'woodw':planks('#5a4733',.2,'v'),'firew':solid('#8a6c48',.9,sc=12)})
def win(x,y,z,ry,w=.95,h=1.35,shut=None):
    with at(x,y,z,ry):
        box('pane',w,h,.03,0,0,.0,b=0)
        for e in(-1,1):box('quoin',.14,h+.3,.10,e*(w/2+.07),0,.05,b=0)
        box('quoin',w+.42,.17,.11,0,h/2+.10,.05,b=0);box('quoin',w+.42,.12,.2,0,-h/2-.06,.08,b=0);box('snowm',w+.36,.07,.17,0,-h/2+.03,.09,b=.02)
        box('frame',.06,h,.03,0,0,.02,b=0);box('frame',w,.05,.03,0,h*.17,.02,b=0)
        for e in(-1,1):box('frame',.06,h,.03,e*(w/2-.03),0,.02,b=0)
        if shut:
            for e in(-1,1):box(shut,w*.52,h+.04,.05,e*(w/2+.14+w*.27),0,.12,rz=0,b=0)
def door(x,z,ry,w=1.1,h=2.2,mat='shutb'):
    with at(x,0,z,ry):
        box(mat,w,h,.08,0,h/2+.15,.03,b=.0);box('quoin',w+.5,.24,.14,0,h+.27,.06,b=0);box('quoin',w+.5,.18,.7,0,.09,.35,b=.03)
        for e in(-1,1):box('quoin',.2,h+.2,.14,e*(w/2+.1),h/2+.1,.06,b=0)
def house(x0,x1,z0,z1,h,H,ridge,wm,rm,shut,floors=2,dorm=0,chim=1,wins=(1,1,1,1),dr=None,seed=0,bare=.25):
    """box house: ridge 'x' or 'z'; wins = which faces have windows (+z,-z,+x,-x)"""
    r=random.Random(seed);X,Z=(x0+x1)/2,(z0+z1)/2;L,W=(x1-x0,z1-z0) if ridge=='x' else (z1-z0,x1-x0);ry=0 if ridge=='x' else math.pi/2
    with at(X,0,Z,ry):
        hl,hw=L/2,W/2;P=[(-hw,0),(-hw,h),(0,H),(hw,h),(hw,0)];V=[(-hl,y,q) for q,y in P]+[(hl,y,q) for q,y in P];mk('w',V,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+1,i+6,i+5) for i in range(4)],wm)
        for a in(-1,1):
            for b in(-1,1):
                for i in range(int(h/.8)):box('quoin',.36 if i%2 else .24,.74,.24 if i%2 else .36,a*(hl-.07),.40+i*.8,b*(hw-.07),b=0) if wm!='woodw' else None
        ov=.38;sl=(H-h)/hw
        for s in(-1,1):
            nu,nv=12,5
            def rf(u,v,s=s):return(-hl-ov+u*(L+2*ov),H+.10-(H-h+sl*ov)*v,(hw+ov)*v*s)
            grid(rm,rf,2,1,30,.09)
            ph=r.random()*9;ed=[1-bare*max(0,.35+.8*math.sin(i*.9+ph)*math.sin(i*.37+ph*2)) for i in range(nu+1)]
            def sf(u,v,s=s):
                i=min(nu,int(round(u*nu)));vv=v*ed[i];t=.17*min(1,(1-v)*6+.02)*min(1,min(u,1-u)*22+.05)+.02+.03*math.sin(u*13+v*5+ph);p=rf(.012+u*.976,vv);return(p[0],p[1]+t+.02,p[2]+(.10*s if v>.99 and ed[i]>.97 else 0))
            grid('snowm',sf,nu,nv,75)
            for e in(-1,1):sq('beam',(e*(hl+ov-.03),h-sl*ov-.02,(hw+ov)*s),(e*(hl+ov-.03),H+.02,0),.13)
            tube('metal',[(-hl-ov,h-sl*ov+.0,(hw+ov+.05)*s),(hl+ov,h-sl*ov+.0,(hw+ov+.05)*s)],.07,5)
        # dormers on the +z and -z slopes
        for i in range(dorm):
            s=1 if i%2==0 else -1;dx=-hl+(i//2+1)*L/(dorm//2+1+dorm%2)+.2*(r.random()-.5);t=.52;dz=hw*t*s;dy=H-(H-h)*t
            with at(dx,dy-.15,dz,0 if s>0 else math.pi):
                V=[(-.6,0,.75),(.6,0,.75),(.6,1.05,.75),(0,1.55,.75),(-.6,1.05,.75),(-.6,0,-1),(.6,0,-1),(.6,1.05,-1),(0,1.55,-1),(-.6,1.05,-1)];mk('d',V,[(0,1,2,3,4),(1,6,7,2),(5,0,4,9)],wm if wm!='brick' else 'plaster')
                box('pane',.7,.72,.03,0,.58,.77,b=0);box('frame',.05,.72,.03,0,.58,.79,b=0)
                for e in(-1,1):box('frame',.08,.85,.06,e*.39,.58,.78,b=0)
                for e in(-1,1):mk('dr',[(0,1.62,.95),(e*.78,.98,.95),(e*.78,.98,-1.3),(0,1.62,-1.3)],[(0,1,2,3)],rm);mk('ds',[(0,1.76,.93),(e*.74,1.09,.93),(e*.74,1.09,-1.3),(0,1.76,-1.3),(0,1.6,.93),(e*.76,.99,.93)],[(0,1,2,3),(0,1,5,4)],'snowm',60)
        for i in range(chim):
            cx=(-hl+.9 if i%2==0 else hl-.9);cz=.5*(1 if i%2 else -1)
            box('brick',.75,1.9,.62,cx,H+.35,cz,b=0);box('quoin',.92,.14,.8,cx,H+1.32,cz,b=0);lathe('tile',(cx-.16,H+1.38,cz),'y',[(0,.12),(.34,.10),(.34,0)],7);lathe('tile',(cx+.18,H+1.38,cz),'y',[(0,.12),(.30,.10),(.30,0)],7);box('snowm',.9,.09,.5,cx,H+1.43,cz+.12,b=.03)
        fh=h/floors
        for f in range(floors):
            y=fh*f+fh*.58
            for s,on in((1,wins[0]),(-1,wins[1])):
                if not on:continue
                n=max(1,int(L/2.3))
                for i in range(n):
                    X_=-hl+(i+.5)*L/n
                    if dr and dr[0]==s and f==0 and i==dr[1]:door(X_,(hw+.01)*s,0 if s>0 else math.pi,mat=shut or 'shutb');continue
                    win(X_,y,(hw+.01)*s,0 if s>0 else math.pi,shut=shut if r.random()<.85 else None)
            for s,on in((1,wins[2]),(-1,wins[3])):
                if not on:continue
                n=max(1,int(W/2.9))
                for i in range(n):win((hl+.01)*s,y,-hw+(i+.5)*W/n,math.pi/2*s,shut=shut if r.random()<.6 else None)
        for s,on in((1,wins[2]),(-1,wins[3])):
            if on and H-h>2:win((hl+.01)*s,h+(H-h)*.32,0,math.pi/2*s,.7,.9)
def plinth(x0,x1,z0,z1):box('quoin',x1-x0,.16,z1-z0,(x0+x1)/2,.08,(z0+z1)/2,b=.03)
def yardwall(P,h=1.1):
    for a,b in zip(P,P[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);ry=math.atan2(-(b[1]-a[1]),b[0]-a[0]);cx,cz=(a[0]+b[0])/2,(a[1]+b[1])/2;box('stone2',L+.3,h,.38,cx,h/2,cz,ry,b=0);box('snowm',L+.3,.16,.44,cx,h+.06,cz,ry,b=.05)
def logs(x,z,ry,n=5):
    with at(x,0,z,ry):
        for j in range(4):
            for i in range(n-j%2):tube('firew',[(-.45,.14+j*.24,(i+.5*(j%2))*.27),(.45,.14+j*.24,(i+.5*(j%2))*.27)],.13,6)
        box('snowm',.9,.1,n*.27,0,1.02,(n-1)*.135,b=.04)
def barrel(x,z):lathe('firew',(x,0,z),'y',[(0,.24),(.35,.31),(.7,.25),(.68,0)],10);lathe('snowm',(x,.69,z),'y',[(0,.26),(.07,.2),(.09,0)],8)

def ruin(x0,x1,z0,z1,h,wm,seed):                 # a shelled house: broken walls, charred beams, snow on the rubble
    r=random.Random(seed)
    for (ax,az,bx,bz) in((x0,z0,x1,z0),(x0,z1,x1,z1),(x0,z0,x0,z1),(x1,z0,x1,z1)):
        L=math.hypot(bx-ax,bz-az);n=int(L/.8);P=[(0,0)];hh=h*r.uniform(.5,1)
        for i in range(n+1):hh=min(h,max(.9,hh+r.uniform(-1.3,1.2)));P.append((i*L/n,hh))
        P.append((L,0))
        with at(ax,0,az,math.atan2(-(bz-az),bx-ax)):
            prism(wm,P,-.2,.2,0)
            for i in range(1,len(P)-2):q,w=P[i],P[i+1];tube('snowm',[(q[0],q[1]+.03,0),(w[0],w[1]+.03,0)],.17,5)
            for i in range(int(L/2.4)):
                u=1.2+i*2.4
                for e in(-1,1):box('dark',.95,1.35,.02,u,1.6,.21*e,b=0);box('quoin',1.3,.15,.08,u,2.36,.22*e,b=0);box('quoin',1.3,.12,.12,u,.86,.24*e,b=0)
    X,Z=(x0+x1)/2,(z0+z1)/2
    for i in range(7):a=r.uniform(x0+.5,x1-.5),r.uniform(z0+.5,z1-.5);b_=r.uniform(x0+.5,x1-.5),r.uniform(z0+.5,z1-.5);sq('burnt',(a[0],.2,a[1]),(b_[0],r.uniform(1,h*.75),b_[1]),.17)
    def heap(u,v):return(x0+.2+u*(x1-x0-.4),.15+1.25*math.sin(u*math.pi)**.7*math.sin(v*math.pi)**.7*(.7+.3*math.sin(u*9+v*7+seed))+.12*math.sin(u*23)*math.sin(v*19),z0+.2+v*(z1-z0-.4))
    grid('rubble',heap,9,8,30)
bk.MDEF['burnt']=solid('#1c1815',.95,sc=6,bump=.01,sn=.6);bk.MDEF['rubble']=stone(('#6e5a4c','#8a7f70','#4d4238'),3.2)
group('R0');plinth(-7.9,7.9,-5.8,5.8)
house(-7.4,-.6,-5.2,3.4,5.8,9.8,'z','stone','slate','shutg',2,2,2,(1,1,0,1),(1,1),1);house(-.6,7.4,-5.3,1.4,5.0,8.7,'x','plaster','slate','shutr',2,3,1,(1,1,1,0),(1,2),2)
house(3.9,7.4,1.4,5.3,2.7,4.7,'z','stone2','tile',None,1,0,0,(1,0,1,0),None,3,.5);yardwall([(-.6,5.4),(2.2,5.4)]);yardwall([(-7.4,3.4),(-7.4,5.4),(-2.6,5.4)]);logs(.2,2.0,0);barrel(2.6,2.1)
group('R1');plinth(-7.9,7.9,-5.8,5.8)
house(-7.5,1.0,-4.6,3.6,5.5,9.9,'x','stone2','slate','shutb',2,4,2,(1,1,0,1),(1,1),4);house(1.0,7.5,-4.9,3.9,4.6,9.0,'x','woodw','tile',None,1,0,0,(0,1,1,0),None,5,.35)
with at(4.2,0,3.93):
    box('dark',3.2,3.2,.06,0,1.6,.0,b=0)
    for e in(-1,1):box('woodw',1.65,3.2,.09,e*2.45,1.65,.06,b=0)
    box('beam',6.6,.18,.16,0,3.35,.08,b=0)
yardwall([(-7.5,3.6),(-7.5,5.5),(-1.5,5.5)]);logs(-6.6,4.5,1.57,6);barrel(.4,4.3)
# three narrow town houses shoulder to shoulder, a shed behind
group('R2');plinth(-7.9,7.9,-5.8,5.8)
house(-7.4,-2.6,-5.2,2.6,6.6,10.4,'z','brick','slate','shutg',2,0,1,(1,1,1,1),(1,0),11,.3);house(-2.6,2.4,-5.2,3.2,5.9,9.9,'z','plaster2','tile','shutb',2,2,1,(1,1,1,1),(1,1),12,.45);house(2.4,7.4,-5.2,2.2,6.9,10.6,'z','stone','slate','shutr',2,0,1,(1,1,1,1),(1,0),13,.2)
house(-7.4,-3.8,3.4,5.4,2.2,3.2,'x','woodw','tile',None,1,0,0,(0,0,0,0),None,14,.4);yardwall([(-3.6,5.4),(3.0,5.4)]);yardwall([(4.6,5.4),(7.4,5.4),(7.4,2.3)]);logs(5.6,3.4,0);barrel(3.0,4.3);barrel(3.5,4.5)
group('R3');plinth(-7.9,7.9,-5.8,5.8)
ruin(-7.4,-.8,-5.1,3.6,5.6,'stone',3);house(-.4,7.4,-5.2,1.6,5.4,9.3,'x','stone2','slate','shutg',2,3,2,(1,1,1,0),(1,1),21,.5);yardwall([(.4,5.4),(4.2,5.4)]);yardwall([(7.4,1.8),(7.4,5.4),(6,5.4)]);barrel(1,2.3)
group('X0');plinth(-4.7,4.7,-4.7,4.7)
house(-4.2,4.2,-3.9,3.5,5.8,10,'x','plaster2','slate','shutg',2,2,2,(1,1,1,1),(1,1),8);yardwall([(-4.3,3.5),(-4.3,4.6),(-.2,4.6)],.8);barrel(3.5,4.1)
group('X1');plinth(-4.7,4.7,-4.7,4.7)
house(-4.2,1.2,-4.2,4.0,5.6,9.6,'z','brick','slate','shutr',2,2,1,(1,1,0,1),(1,0),31,.35);house(1.2,4.2,-4.2,-.4,3.0,4.9,'x','stone2','tile',None,1,0,0,(1,1,1,0),None,32,.5);yardwall([(4.2,-.2),(4.2,4.2),(2.6,4.2)],.9);logs(2.6,1.0,0,4)
# the church and its square (27 x 21, square towards +x)
group('H')
house(-11.4,.0,-3.9,3.9,7.2,12.6,'x','stone','slate',None,1,0,0,(0,0,0,0),None,41,.3)
for s in(-1,1):
    for i in range(4):
        x=-10+i*2.9
        with at(x,4.3,3.92*s,0 if s>0 else math.pi):
            P=[(-.5,-1.7),(.5,-1.7),(.5,1),(.36,1.5),(0,1.85),(-.36,1.5),(-.5,1)];prism('quoin',[(a*1.36,b*1.10) for a,b in P],-.02,.05,0);prism('pane',P,.05,.08,0);box('quoin',.07,3.0,.05,0,.1,.09,b=0);box('quoin',.95,.07,.05,0,.4,.09,b=0)
    for i in range(5):
        x=-11.3+i*2.9;box('quoin',.55,4.4,.95,x,2.2,4.25*s,b=0);prism('snowm',[(0,4.4),(.0,4.55),(.8,5.5),(.8,5.3)],0,.55,0) if 0 else box('snowm',.62,.14,1.0,x,4.46,4.25*s,b=.04)
lathe('stone',(-11.4,0,0),'y',[(0,3.1),(6,3.1)],14);lathe('slate',(-11.4,6,0),'y',[(-.05,3.4),(2.6,.05)],14);lathe('snowm',(-11.4,6.1,0),'y',[(.35,2.75),(2.75,.04)],14)
TWX=1.5
box('stone',4,15,4,TWX,7.5,0,b=0)
for y in(5.2,10.4,15):box('quoin',4.4,.26,4.4,TWX,y,0,b=0);box('snowm',4.36,.09,4.36,TWX,y+.15,0,b=.03)
for a in(-1,1):
    for b in(-1,1):
        for i in range(18):box('quoin',.6 if i%2 else .42,.76,.42 if i%2 else .6,TWX+a*1.82,.4+i*.82,b*1.82,b=0)
for ry in(0,math.pi/2,math.pi,-math.pi/2):
    with at(TWX,0,0,ry):
        for u in(-.75,.75):
            with at(u,12.7,2.02):
                P=[(-.42,-1.2),(.42,-1.2),(.42,.8),(0,1.3),(-.42,.8)];prism('quoin',[(q*1.35,w*1.12) for q,w in P],-.03,.05,0);prism('dark',P,.05,.07,0)
                for k_ in range(4):box('beam',.8,.07,.12,0,-.9+k_*.46,.08,rx=.5,b=0)
        lathe('trimw',(0,9.0,2.02),'z',[(0,.85),(.07,.85),(.07,0)],16);lathe('dark',(0,9.0,2.09),'z',[(.0,.10),(.02,0)],8);box('dark',.06,.62,.02,0,9.28,2.1,b=0);box('dark',.44,.06,.02,.2,9.0,2.1,b=0)
        prism('pane',[(-.3,6.3),(.3,6.3),(.3,7.3),(0,7.7),(-.3,7.3)],2.01,2.04,0)
lathe('slate',(TWX,15.2,0),'y',[(0,3.05),(1.6,1.75),(9.2,.05)],4,a0=math.pi/4,smooth=20);lathe('snowm',(TWX+.03,15.25,.03),'y',[(.0,3.0),(.5,2.55),(.52,2.3)],4,a0=math.pi/4,smooth=20);lathe('metal',(TWX,24.4,0),'y',[(0,.05),(1.5,.05)],6);box('metal',.7,.07,.07,TWX,25.4,0,b=0)
with at(3.53,0,0,math.pi/2):
    P=[(-1,0),(1,0),(1,2.4),(.7,3.1),(0,3.6),(-.7,3.1),(-1,2.4)];prism('quoin',[(a*1.4,b*1.12) for a,b in P],-.03,.16,0);prism('shutb',P,.16,.2,0);box('dark',.05,3.2,.03,0,1.6,.21,b=0)
for i in range(3):box('quoin',1.6-.4*i,.18,4-.5*i,4.2-.2*i,.09+.18*i,0,b=.03)
house(-11.4,-5.6,5.2,8.9,5.2,8.2,'x','plaster','slate','shutg',2,2,1,(1,1,1,1),(1,1),42);house(-11.4,-5.0,-8.9,-5.4,4.2,7.0,'x','stone2','tile','shutb',1,0,1,(1,1,1,1),(-1,1),43,.5)
yardwall([(-5.2,8.8),(3,8.8)],1.2);yardwall([(-4.6,-8.8),(3,-8.8),(3,-5.4)],1.2)
for i in range(8):x=-4.0+(i%4)*1.5;z=6.3+(i//4)*1.4;box('quoin',.6,.95+.15*(i%3),.16,x,.5,z,b=.03);box('snowm',.64,.1,.22,x,1.02+.08*(i%3),z,b=.03)
with at(8.3,0,0):                                  # memorial cross in the square
    for i in range(3):box('quoin',3-i*.8,.3,3-i*.8,0,.15+i*.3,0,b=.03);box('snowm',2.9-i*.8,.07,2.9-i*.8,0,.32+i*.3,0,b=.02)
    box('quoin',.4,3.6,.4,0,2.7,0,b=.05);box('quoin',.36,.36,1.6,0,3.9,0,b=.05);box('snowm',.36,.1,1.6,0,4.12,0,b=.04)
for a,b in((4.4,8.6),(4.4,-8.6),(12.6,8.6),(12.6,-8.6)):
    tube('black',[(a,0,b),(a,3.7,b)],[.09,.05],6);box('pane',.3,.45,.3,a,3.95,b,b=0);lathe('black',(a,4.18,b),'y',[(0,.28),(.22,.03)],6);lathe('snowm',(a,4.24,b),'y',[(0,.24),(.2,.02)],6)
barrel(11,6.2);barrel(11.6,6.5);logs(12.4,-5.6,0)
G={n:join(n) for n in list(GR)};print('TRIS',{n:tris(o) for n,o in G.items()})
off={'R0':(0,0),'R1':(24,0),'R2':(48,0),'R3':(72,0),'X0':(0,-26),'X1':(16,-26),'H':(44,-30)}
for n,o in G.items():o.location.x+=off[n][0];o.location.y+=off[n][1]
if 'look' in sys.argv:view('/tmp/blt/town3.png',(66,46,78),(36,2,10),(1900,1100),46,10);sys.exit()
from pack import *
P=list(G.values());out='/home/claude/blender/out/town3';bpy.context.view_layer.update()
unwrap(P,.0010,{'H':.9});bake(P,4096,out,3.0,4,24,2048)
from PIL import Image
for q,m in(('c','c'),('n','n'),('o','o')):
    im=Image.open(out+'_'+m+'.jpg')
    for s,d in(('h',2048),('m',1024)):im.resize((d if q!='o' else d//2,)*2,Image.LANCZOS).save('/home/claude/blender/out/snow/town_%s_%s.webp'%(q,s),quality=86,method=6)
def lite(o):                                      # far away: no window bars, sills, corner stones or gutters
    q=o.copy();q.data=o.data.copy();bpy.context.scene.collection.objects.link(q);bm=bmesh.new();bm.from_mesh(q.data);nm=[m.name for m in q.data.materials];seen=set();kill=[]
    for f in bm.faces:
        if f.index in seen:continue
        st=[f];seen.add(f.index);isl=[]
        while st:
            a=st.pop();isl.append(a)
            for e in a.edges:
                for b in e.link_faces:
                    if b.index not in seen:seen.add(b.index);st.append(b)
        k=nm[isl[0].material_index];P=[v.co for a in isl for v in a.verts];d=math.dist([min(p[i] for p in P) for i in range(3)],[max(p[i] for p in P) for i in range(3)])
        if k in('frame','metal','firew','trimw','burnt') and d<12 or k in('quoin','snowm','beam','tile','black') and d<2.6:kill+=isl
    bmesh.ops.delete(bm,geom=kill,context='FACES');bm.to_mesh(q.data);bm.free();print('lite',o.name,tris(q));return q
J={n:fromobj(o,KD) for n,o in G.items()};J.update({n+'L':fromobj(lite(o),KD) for n,o in G.items()})
json.dump(J,open('/home/claude/blender/out/town3.json','w'));print('done',os.path.getsize('/home/claude/blender/out/town3.json'))

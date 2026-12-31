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
                for i in range(int(h/.45)):box('quoin',.34 if i%2 else .22,.4,.22 if i%2 else .34,a*(hl-.07),.22+i*.45,b*(hw-.07),b=0) if wm!='woodw' else None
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
# A: two houses and a low wing round a yard (16 x 11.8)
group('A');plinth(-7.9,7.9,-5.8,5.8)
house(-7.4,-.6,-5.2,3.4,5.6,9.6,'z','stone','slate','shutg',2,2,2,(1,1,0,1),(1,1),1);house(-.6,7.4,-5.3,1.4,4.9,8.6,'x','plaster','slate','shutr',2,3,1,(1,1,1,0),(1,2),2)
house(3.9,7.4,1.4,5.3,2.7,4.7,'z','stone2','tile',None,1,0,0,(1,0,1,0),None,3,.5);yardwall([(-.6,5.4),(2.2,5.4)]);yardwall([(-7.4,3.4),(-7.4,5.4),(-2.6,5.4)]);logs(.2,2.0,0);barrel(2.6,2.1);barrel(3.2,2.3)
# B: farmhouse with its barn under one long roof
group('B');plinth(-7.9,7.9,-5.8,5.8)
house(-7.5,1.0,-4.6,3.6,5.3,9.7,'x','stone2','slate','shutb',2,4,2,(1,1,0,1),(1,1),4);house(1.0,7.5,-4.9,3.9,4.6,9.0,'x','woodw','tile',None,1,0,0,(0,1,1,0),None,5,.35)
with at(4.2,0,3.93):
    box('dark',3.2,3.2,.06,0,1.6,.0,b=0)
    for e in(-1,1):box('woodw',1.65,3.2,.09,e*2.45,1.65,.06,b=0)
    box('beam',6.6,.18,.16,0,3.35,.08,b=0)
yardwall([(-7.5,3.6),(-7.5,5.5),(-1.5,5.5)]);logs(-6.6,4.5,1.57,6);barrel(.4,4.3);house(-7.5,-4.6,-5.7,-4.6,2.2,2.9,'x','brick','tile',None,1,0,0,(0,0,0,0),None,6,.2)
# C: single corner house (9.6 x 9.6)
group('C');plinth(-4.7,4.7,-4.7,4.7)
house(-4.2,4.2,-3.9,3.5,5.6,9.8,'x','plaster2','slate','shutg',2,2,2,(1,1,1,1),(1,1),8);yardwall([(-4.3,3.5),(-4.3,4.6),(-.2,4.6)],.8);barrel(3.5,4.1)
G={n:join(n) for n in list(GR)};print('TRIS',{n:tris(o) for n,o in G.items()})
off={'A':0,'B':22,'C':42}
for n,o in G.items():o.location.x+=off[n]
if 'look' in sys.argv:
    view('/tmp/blt/town.png',(38,26,40),(21,3.2,0),(1700,900),44,16);view('/tmp/blt/town2.png',(4,9,22),(0,4,0),(1500,1000),42,16);sys.exit()
P=list(G.values());out='/home/claude/blender/out/town';bpy.context.view_layer.update()
unwrap(P,.0012);bake(P,4096,out,3.0,4,24,2048)
for o in P:o.location.x=0
export(out+'.glb',P,gmat(out));print('glb',os.path.getsize(out+'.glb'))

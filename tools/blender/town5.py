# villages and towns for every climate but the snow: python town5.py <style> look|bake
import sys;sys.path.insert(0,'/home/claude/blender')
STY=sys.argv[1];MODE=sys.argv[2];sys.argv=[sys.argv[0]]
T3=open('/home/claude/blender/town3.py').read().replace("sys.argv.append('snow')\n",'').replace("k.mix(c,lin('#dfe5ec'),k.mul(k.st(.52,.62,k.noise(2.6,5)),.75))","weather(k,c,-9)")
KIT,REST=T3.split("group('R0');",1);exec(KIT);LAY="group('R0');"+REST.split("G={n:join(n)")[0];TAIL=REST.split("def lite(o):")[1]
_mk=bk.mk
def mk(name,V,F,mat,*a,**q):return None if mat=='snowm' else _mk(name,V,F,mat,*a,**q)
bk.mk=mk
# ---------- more surfaces ----------
def alng(k):nx=k.m('ABSOLUTE',k.nrm(0));ny=k.m('ABSOLUTE',k.nrm(1));al=k.st(.0,.01,k.sub(nx,ny));return k.add(k.mul(k.xyz(1),al),k.mul(k.xyz(0),k.sub(1,al)))
def fr_(k,v,w):t=k.m('DIVIDE',v,w);i=k.m('FLOOR',t);return k.sub(t,i),i
def cell2(k,a,b):cb=k.n('CombineXYZ');k.put(cb.inputs[0],a);k.put(cb.inputs[1],b);q=k.n('TexWhiteNoise',noise_dimensions='2D');k.put(q.inputs[0],cb.outputs[0]);return q.outputs[0]
def pantile(col):
    def f(k):
        u=alng(k);z=k.xyz(2);a,i=fr_(k,u,.24);b,j=fr_(k,z,.19);r=cell2(k,i,j);rib=k.m('SINE',k.mul(a,math.pi));C=lin(col);c=k.mix(k.tint(C,.68),k.tint(C,1.32),r);c=k.mix(c,lin('#2a1a12'),k.mul(k.st(.32,.02,rib),.75));c=k.mix(c,lin('#3a2a20'),k.mul(k.st(.14,.0,b),.6));c=k.mix(c,lin('#8d8a6c'),k.mul(k.st(.52,.78,k.noise(1.1,5)),.45));c=k.mix(c,k.tint(C,.55),k.mul(k.st(.55,.8,k.noise(3,4,off=5)),.5))
        return c,.85,0,k.add(k.mul(rib,.045),k.mul(b,-.02))
    return f
def thatch(col):
    def f(k):
        cb=k.n('CombineXYZ');k.put(cb.inputs[0],k.mul(alng(k),16));k.put(cb.inputs[1],k.mul(k.xyz(2),1.5));q=k.n('TexNoise');k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Detail'].default_value=5;g=q.outputs[0];b,j=fr_(k,k.add(k.xyz(2),k.mul(k.noise(1.3,3),.35)),.62);C=lin(col);c=k.mix(k.tint(C,.5),k.tint(C,1.45),k.st(.3,.72,g));c=k.mix(c,k.tint(C,.38),k.mul(k.st(.16,.0,b),.75));c=k.mix(c,lin('#6b6a4c'),k.mul(k.st(.5,.75,k.noise(.9,4)),.45));return c,.97,0,k.add(k.mul(g,.05),k.mul(b,-.045))
    return f
def logw(col):
    def f(k):
        a,i=fr_(k,k.xyz(2),.27);rib=k.m('SINE',k.mul(a,math.pi));nx=k.m('ABSOLUTE',k.nrm(0));u=k.add(k.mul(k.xyz(0),k.st(.5,.51,k.sub(1,nx))),k.mul(k.xyz(1),k.st(.5,.51,nx)));cb=k.n('CombineXYZ');k.put(cb.inputs[0],k.mul(u,1.4));k.put(cb.inputs[1],k.mul(k.xyz(2),22));k.put(cb.inputs[2],k.mul(i,3.3));q=k.n('TexNoise');k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Detail'].default_value=4;g=q.outputs[0];r=cell2(k,i,3);C=lin(col);c=k.mix(k.tint(C,.75),k.tint(C,1.3),r);c=k.mix(c,k.tint(C,.5),k.mul(k.st(.5,.75,g),.6));c=k.mix(c,lin('#8f8a7c'),k.mul(k.st(.45,.8,k.noise(1.1,3)),.4));c=k.mix(c,lin('#17120c'),k.mul(k.st(.42,.05,rib),.9));c=weather(k,c,.7);return c,.9,0,k.add(k.mul(rib,.07),k.mul(g,.008))
    return f
def ironr(col,rust=.6):
    def f(k):
        u=alng(k);z=k.xyz(2);rib=k.m('SINE',k.mul(u,TAU/.17));a,i=fr_(k,u,1.0);b,j=fr_(k,z,1.3);r=cell2(k,i,j);C=lin(col);c=k.mix(k.tint(C,.72),k.tint(C,1.3),r);cb=k.n('CombineXYZ');k.put(cb.inputs[0],k.mul(u,5));k.put(cb.inputs[1],k.mul(z,.9));q=k.n('TexNoise');k.put(q.inputs['Vector'],cb.outputs[0]);q.inputs['Scale'].default_value=1;q.inputs['Detail'].default_value=4;c=k.mix(c,lin('#7a4628'),k.mul(k.mul(k.st(.45,.68,q.outputs[0]),k.add(.4,k.mul(r,.7))),rust));c=k.mix(c,lin('#201b16'),k.mul(k.st(.2,-.9,rib),.45));c=k.mix(c,lin('#241f1a'),k.mul(k.st(.05,.0,b),.6));return c,.6,.1,k.mul(rib,.017)
    return f
def adobe(col,crack=.5,dirt=1.):
    def f(k):
        C=lin(col);g=k.noise(.9,5);g2=k.noise(9,4);c=k.mix(k.tint(C,.84),k.tint(C,1.10),k.st(.3,.7,g));c=k.mix(c,k.tint(lin(col),.62),k.mul(k.st(.56,.76,k.noise(2.4,5,sz=.22,off=3)),.55));pe=k.st(.62,.65,k.noise(.75,5,off=9));c=k.mix(c,lin('#a3835a'),k.mul(pe,.75*crack));c=weather(k,c,.9*dirt,'#6a5636');return c,.95,0,k.add(k.mul(g2,.008),k.mul(pe,-.02))
    return f
def flat(col,sp='#6a6256'):
    def f(k):C=lin(col);g=k.noise(1.0,5);c=k.mix(k.tint(C,.75),k.tint(C,1.15),k.st(.3,.7,g));c=k.mix(c,lin(sp),k.mul(k.st(.55,.75,k.noise(2.2,5,off=4)),.55));c=k.mix(c,k.tint(C,.45),k.mul(k.st(.2,.9,k.sub(1,k.ao(1.0))),.6));return c,.95,0,k.mul(k.noise(6,4),.012)
    return f
pantile=_tag(pantile,4);thatch=_tag(thatch,5);logw=_tag(logw,10);ironr=_tag(ironr,8);adobe=_tag(adobe,9)
gold=solid('#c09030',.35,.7,sc=5)
bk.MDEF.update({'timb':solid('#3d3026',.85,sc=9,ed='#7a6a52'),'white_':solid('#dcd8ca',.7),'water':lambda k:(k.mix(lin('#3c5c60'),lin('#6d8c8c'),k.st(.4,.7,k.noise(3,2))),.12,0,0),'gold':gold,'soil':solid('#6a5438',.95,sc=3,bump=.03),'hay':thatch('#b09a5c'),'board':planks('#6a5a44',.18,'v'),'boardh':planks('#7a684e',.2,'h'),'bamb':planks('#a08a58',.09,'v',.3),'mat':planks('#a8925e',.07,'h',.25),'green':solid('#4d5f2f',.9,sc=6,bump=.05)})
ST=dict(tim=0,gab='gable',pf=1.,quoin=1,cap='spire',flat=0)
_house=house
def roofhip(rm,L,W,h,H,ov=.45):
    hl,hw=L/2+ov,W/2+ov;y=h-(H-h)/(W/2)*ov*.6;e=max(.05,hl-hw);V=[(-hl,y,-hw),(hl,y,-hw),(hl,y,hw),(-hl,y,hw),(-e,H,0),(e,H,0)];o=mk('hip',V,[(0,1,5,4),(2,3,4,5),(1,2,5),(3,0,4)],rm,20);mk('hu',[(a,b-.10,c) for a,b,c in V[:4]]+V[:4],[(0,1,2,3)]+[(i,(i+1)%4,4+(i+1)%4,4+i) for i in range(4)],'beam',20)
def timber(L,h,H,y0,gable,seed):
    r=random.Random(seed);n=max(2,round(L/1.25));D=.05
    for y in((y0,h) if not gable else (y0,h)):box('timb',L+.05,.2,D,0,y,.03,b=0)
    if h-y0>2.4 and 1:box('timb',L,.13,D,0,y0+(h-y0)*.30,.028,b=0)
    for i in range(n+1):box('timb',.19,h-y0,D,-L/2+.09+(L-.18)*i/n,(y0+h)/2,.03,b=0)
    for s in(-1,1):
        w=L/n;a=math.atan2(h-y0-.2,w*.9);box('timb',math.hypot(w*.9,h-y0-.2),.15,D,s*(L/2-w/2),(y0+h)/2,.026,0,a*s,b=0)
    if gable:
        for t in(.36,.68):w=L*(1-t);box('timb',w,.16,D,0,h+(H-h)*t,.03,b=0)
        for u in(-.25,0,.25):q=(H-h)*(1-abs(u)*2)-.1;box('timb',.16,q,D,u*L,h+q/2,.03,b=0)
        for s in(-1,1):box('timb',math.hypot(L*.26,(H-h)*.36),.13,D,s*L*.30,h+(H-h)*.18,.026,0,-s*math.atan2((H-h)*.36,L*.26),b=0)
def steps(L,h,H,wm):
    n=5;top=H+.75;y0=h-.1
    for i in range(n):w=(L+.3)*(1-i/n)+.25*(i>0);y1=y0+(top-y0)*(i+1)/n;ya=y0+(top-y0)*i/n;box(wm,w,y1-ya,.42,0,(ya+y1)/2,0,b=0);box('quoin',w+.14,.13,.54,0,y1+.05,0,b=0)
def house(x0,x1,z0,z1,h,H,ridge,wm,rm,shut,floors=2,dorm=0,chim=1,wins=(1,1,1,1),dr=None,seed=0,bare=.25,gab=None,tim=None):
    gab=gab or ST['gab'];H=h+(H-h)*ST['pf'];X,Z=(x0+x1)/2,(z0+z1)/2;L,W=(x1-x0,z1-z0) if ridge=='x' else (z1-z0,x1-x0);ry=0 if ridge=='x' else math.pi/2;small=h<3.1
    if gab in('hip','flat') and not small or gab=='flat':
        g=random.Random(seed);hh=h
        with at(X,0,Z,ry):
            box(wm,L,hh,W,0,hh/2,0,b=0)
            if gab=='hip':
                if L<W:
                    with at(0,0,0,math.pi/2):roofhip(rm,W,L,h,h+(H-h)*L/W)
                else:roofhip(rm,L,W,h,H)
            else:
                box(rm,L-.5,.1,W-.5,0,h+.02,0,b=0)
                for e in(-1,1):box(wm,L,.8,.28,0,h+.4,e*(W/2-.14),b=0);box(wm,.28,.79,W-.57,e*(L/2-.14),h+.395,0,b=0);box('quoin' if ST['quoin'] else wm,L+.16,.12,.4,0,h+.83,e*(W/2-.14),b=0);box('quoin' if ST['quoin'] else wm,.4,.12,W-.7,e*(L/2-.14),h+.825,0,b=0)
            for i in range(chim):
                cx=(-L*.28 if i%2==0 else L*.28);cz=.5*(1 if i%2 else -1);yb=h+(H-h)*.75 if gab=='hip' else h+.5;box('brick',.7,1.5,.6,cx,yb,cz,b=0);box('quoin',.85,.13,.75,cx,yb+.8,cz,b=0)
            fh=h/floors
            for f in range(floors):
                for s,on,LL,a0 in((1,wins[0],L,0),(-1,wins[1],L,math.pi),(1,wins[2],W,math.pi/2),(-1,wins[3],W,-math.pi/2)):
                    if not on:continue
                    D=(W if a0 in(0,math.pi) else L)/2;n=max(1,int(LL/2.4))
                    with at(0,0,0,a0):
                        for i in range(n):
                            u=-LL/2+(i+.5)*LL/n
                            if dr and a0 in(0,math.pi) and dr[0]==s and f==0 and i==dr[1]:door(u,D+.01,0,mat=shut or 'shutb');continue
                            win(u,fh*f+fh*.56,D+.01,0,shut=shut if g.random()<.85 else None)
                            if ST.get('balc') and f>0 and g.random()<.18:box('quoin',1.7,.12,.8,u,fh*f+.35,D+.4,b=0);box('black',1.7,.05,.05,u,fh*f+1.25,D+.78,b=0);[box('black',.05,.9,.05,u+q*.4,fh*f+.8,D+.78,b=0) for q in(-2,-1,0,1,2)]
            if gab!='flat':box('quoin',L+.25,.16,W+.25,0,h-.12,0,b=0)
        return
    _house(x0,x1,z0,z1,h,H,ridge,wm,rm,shut,floors,dorm,chim,wins,dr,seed,bare)
    with at(X,0,Z,ry):
        if (ST['tim'] if tim is None else tim) and wm.startswith('plaster') and not small:
            y0=h/floors-.1 if floors>1 else 1.0
            for s in(1,-1):
                with at(0,0,(W/2+.0)*s,0 if s>0 else math.pi):timber(L,h,H,y0,0,seed)
                with at((L/2)*s,0,0,math.pi/2*s):timber(W,h,H,y0,1,seed)
        if gab=='step' and not small and wm!='woodw':
            for s in(1,-1):
                with at((L/2+.12)*s,0,0,math.pi/2):steps(W,h,H,wm)
_ruin=ruin
def rubb(x,z,R,seed=1,m='rubble'):
    def f(u,v):a=u*TAU;q=v*R*(1+.22*math.sin(a*3+seed)+.12*math.sin(a*7+seed*2));return(x+math.cos(a)*q,(.55*R*(1-v)**1.1+.12*math.sin(a*5+v*9+seed)*(1-v)-.03 if v<1 else -.05),z+math.sin(a)*q)
    grid(m,f,12,4,30)
def fence(P,h=1.1,mat='board'):
    for a,b in zip(P,P[1:]):
        L=math.hypot(b[0]-a[0],b[1]-a[1]);ry=math.atan2(-(b[1]-a[1]),b[0]-a[0]);n=max(1,round(L/1.7))
        with at(a[0],0,a[1],ry):
            for y in(.42*h,.88*h):box(mat,L,.11,.07,L/2,y,.05,b=0)
            for i in range(n+1):box(mat,.13,h+.14,.13,L*i/n,h/2,0,b=0)
def wal(P,h,m,t=.4):
    for i,(a,b) in enumerate(zip(P,P[1:])):h_=h-.025*(i%2);L=math.hypot(b[0]-a[0],b[1]-a[1]);ry=math.atan2(-(b[1]-a[1]),b[0]-a[0]);box(m,L+t*(1 if i%2 else .9),h_,t-.03*(i%2),(a[0]+b[0])/2,h_/2,(a[1]+b[1])/2,ry,b=.05)
def yardwall(P,h=1.1):wal(P,h,'stone2',.38);wal(P,.14,'quoin',.46) if 0 else None
def stack(x,z,s=1.):lathe('hay',(x,0,z),'y',[(0,1.4*s),(1.2*s,1.55*s),(2.2*s,1.05*s),(2.9*s,.06)],12)
def well(x,z):
    lathe('stone2',(x,0,z),'y',[(0,1.1),(.9,1.1),(.9,.8),(.35,.78)],12,cap=False);lathe('dark',(x,.4,z),'y',[(0,.8),(.01,0)],12)
    for s in(-1,1):post((x+s*.95,0,z),(x+s*.95,2.3,z),.07)
    for s in(-1,1):box('board',2.5,.08,1.0,x,2.45,z+s*.36,rx=s*.6,b=0)
def cart(x,z,ry=0):
    with at(x,0,z,ry):
        box('board',2.2,.12,1.1,0,.75,0,b=0)
        for s in(-1,1):box('board',2.2,.42,.07,0,1,s*.55,b=0);lathe('beam',(.1,.55,s*.68),'z',[(-.05,.55),(.05,.55),(.05,.42),(-.05,.42),(-.05,.55)],12,cap=False);box('beam',1.0,.07,.05,.1,.55,s*.68,b=0);box('beam',.07,1.0,.05,.1,.55,s*.68,b=0);post((1.1,.75,s*.35),(2.7,.45,s*.3),.045)
def lampc(L=((4.4,8.6),(4.4,-8.6),(12.6,8.6),(12.6,-8.6))):
    for a,b in L:tube('black',[(a,0,b),(a,3.7,b)],[.09,.05],6);box('pane',.3,.45,.3,a,3.95,b,b=0);lathe('black',(a,4.18,b),'y',[(0,.28),(.22,.03)],6)
def fountain(x=8.3,z=0,m='quoin'):
    lathe(m,(x,0,z),'y',[(0,3.1),(.7,3.1),(.7,2.75),(.4,2.75)],20,cap=False);lathe('water',(x,.45,z),'y',[(0,2.78),(.02,0)],20);lathe(m,(x,.4,z),'y',[(0,.6),(1.2,.34),(1.7,1.2),(1.85,1.2),(1.85,.3),(2.7,.2),(2.95,.02)],14)
D=bk.MDEF
NEW=('britain','norway','alpine','jersey','outback','latin','dc','london','hk','india')
def bri(a,b,c,mo='#a89c88'):return stone((a,b,c),brick=True,mort=mo)
if STY in('rhine','dutch','normandy','italy')+NEW:
    if STY=='rhine':ST.update(tim=1);D.update({'stone':plaster('#d6cdb4'),'stone2':stone(('#8a7f6c','#a59a84','#746a5a'),2.1),'plaster':plaster('#d3c8a8'),'plaster2':plaster('#c9b48c'),'slate':slate('#484c54'),'tile':pantile('#8a4a36'),'quoin':solid('#a89c86',.9,sc=5),'shutg':solid('#4a5f48',.7),'shutr':solid('#74382c',.7)});LAY=LAY.replace("'stone',","'plaster',").replace("'brick','slate'","'plaster2','tile'");_a,_b=LAY.split("group('H')");LAY=_a+"group('H')"+_b.replace("'x','plaster','slate',None","'x','stone2','slate',None").replace("box('plaster',4,15,4","box('stone2',4,15,4").replace("lathe('plaster',(-11.4","lathe('stone2',(-11.4")
    if STY=='dutch':ST.update(gab='step');D.update({'stone':stone(('#8a4c38','#9c5c44','#74402f'),brick=True,mort='#b0a48e'),'stone2':stone(('#7c4234','#8e503e','#683628'),brick=True,mort='#a89c88'),'brick':stone(('#96634a','#a87456','#825240'),brick=True,mort='#b8ac94'),'plaster':stone(('#7a3e30','#8c4a38','#6a3428'),brick=True,mort='#b0a48e'),'plaster2':plaster('#d8d2be'),'slate':slate('#4b4f55'),'tile':pantile('#b0603a'),'quoin':solid('#d2cab4',.85,sc=5),'frame':solid('#e6e2d6',.6),'shutg':solid('#38553f',.65),'shutb':solid('#38553f',.65),'shutr':solid('#7a2f28',.65)})
    if STY=='normandy':D.update({'stone':stone(('#a89c82','#c0b498','#948870')),'stone2':stone(('#9c8c70','#b8a688','#857760'),2.2),'brick':stone(('#a49a86','#bcb29c','#8e8472'),2.4),'plaster':stone(('#b0a68e','#c8bea6','#9a907a'),1.7),'plaster2':plaster('#cfc4a8'),'slate':slate('#4a4f58'),'tile':pantile('#8c5038'),'quoin':solid('#cbc0a4',.9,sc=5),'shutg':solid('#7a8c92',.7),'shutr':solid('#8a6a50',.7),'shutb':solid('#5e6a58',.7)});D['thatch']=thatch('#8f7d58');LAY=LAY.replace("house(-.6,7.4,-5.3,1.4,5.0,8.7,'x','plaster','slate','shutr',2,3","house(-.6,7.4,-5.3,1.4,4.6,9.0,'x','plaster','thatch','shutr',2,0").replace("'plaster2','slate','shutg',2,2,2,(1,1,1,1),(1,1),8","'plaster2','thatch','shutg',2,0,2,(1,1,1,1),(1,1),8")
    if STY=='italy':ST.update(gab='hip',pf=.62,balc=1);D.update({'stone':plaster('#cdbb8e'),'stone2':stone(('#a89a7c','#c0b192','#8e8268'),1.8),'plaster':plaster('#d6c69c'),'plaster2':plaster('#c99c72'),'brick':plaster('#c8a878'),'slate':pantile('#a05a38'),'tile':pantile('#ac6844'),'quoin':solid('#d8ccb0',.9,sc=5),'frame':solid('#d0c8b0',.7),'shutg':solid('#4c6044',.7),'shutr':solid('#6a4030',.7),'shutb':solid('#5a4a34',.7)})
    if STY=='britain':D.update({'stone':bri('#8c5640','#9e6a50','#774634'),'stone2':stone(('#a09884','#b8b09a','#8a826e'),2.0),'plaster':plaster('#ddd4bc'),'plaster2':plaster('#e6dfcc'),'brick':bri('#96604a','#a8745c','#824e3c'),'slate':slate('#53565a'),'tile':pantile('#8a4a36'),'quoin':solid('#cfc6b0',.9,sc=5),'frame':solid('#eae6da',.6),'shutg':solid('#3d5a48',.65),'shutr':solid('#6e2f28',.65),'shutb':solid('#2f4a62',.65),'thatch':thatch('#94815a')});LAY=LAY.replace("house(-.6,7.4,-5.3,1.4,5.0,8.7,'x','plaster','slate','shutr',2,3","house(-.6,7.4,-5.3,1.4,4.6,9.0,'x','plaster','thatch','shutr',2,0")
    if STY=='norway':ST.update(quoin=0);D.update({'stone':planks('#8a3428',.17,'v'),'stone2':planks('#dcd8ca',.17,'v'),'plaster':planks('#c09a50',.17,'v'),'plaster2':planks('#93402e',.17,'v'),'brick':planks('#d6d2c4',.17,'h'),'slate':slate('#474a4e'),'tile':thatch('#66713f'),'quoin':solid('#e2ded2',.8,sc=5),'frame':solid('#eeeae0',.6),'shutg':solid('#dcd8cc',.7),'shutr':solid('#dcd8cc',.7),'shutb':solid('#4a5e52',.7)})
    if STY=='alpine':ST.update(pf=.62);D.update({'stone':plaster('#e0dacb'),'stone2':stone(('#8f897c','#a8a192','#787264'),2.0),'plaster':planks('#6e4e34',.2,'h'),'plaster2':plaster('#dcd2ba'),'brick':planks('#7e5c3e',.2,'h'),'slate':slate('#4e4a46'),'tile':planks('#5e5046',.3,'v'),'quoin':solid('#b8ae98',.9,sc=5),'frame':solid('#e2ddd0',.7),'shutg':solid('#3f6048',.7),'shutr':solid('#7a3228',.7),'shutb':solid('#3f6048',.7)})
    if STY=='jersey':D.update({'stone':planks('#dcd8ca',.17,'h'),'stone2':planks('#e4e0d4',.17,'h'),'plaster':planks('#c4ccc8',.17,'h'),'plaster2':planks('#d8cfae',.17,'h'),'brick':bri('#8a5040','#9c6450','#764234'),'slate':slate('#54565a'),'tile':slate('#6a4a42'),'quoin':solid('#eeeade',.7,sc=5),'frame':solid('#f0ece2',.6),'shutg':solid('#3f5a50',.65),'shutr':solid('#7a3a30',.65),'shutb':solid('#2f4458',.65)})
    if STY=='outback':ST.update(pf=.7,quoin=0);D.update({'stone':planks('#d2c4a0',.18,'h'),'stone2':planks('#e0d8c4',.18,'h'),'plaster':planks('#b8a884',.18,'h'),'plaster2':planks('#c8b890',.18,'h'),'brick':bri('#a0583c','#b26c4e','#8a4a32','#b0987c'),'slate':ironr('#9a9c98',.4),'tile':ironr('#93483a',.35),'quoin':solid('#d8ceb4',.8,sc=5),'frame':solid('#e8e2d2',.7),'shutg':solid('#4a6a54',.7),'shutr':solid('#7a3a30',.7),'shutb':solid('#5a5a4a',.7)})
    if STY=='latin':ST.update(gab='hip',pf=.55,balc=1);D.update({'stone':adobe('#e4dcc8',.5),'stone2':adobe('#ece6d8',.35),'plaster':adobe('#d6b078',.6),'plaster2':adobe('#c98a66',.6),'brick':adobe('#dcd0b4',.7),'slate':pantile('#a85e3a'),'tile':pantile('#9a5030'),'quoin':solid('#cfc2a4',.9,sc=5),'frame':solid('#8a6a48',.75),'shutg':solid('#3f6a5c',.7),'shutr':solid('#5e3a26',.7),'shutb':solid('#3a5a7a',.7)})
    if STY=='dc':ST.update(gab='flat');D.update({'stone':bri('#7f4434','#925646','#6c382a'),'stone2':stone(('#bcb6a6','#cac4b4','#a8a292'),1.6),'plaster':bri('#8c5240','#9e6450','#784436'),'plaster2':plaster('#cfc8b8'),'brick':bri('#6f3e32','#824e40','#5e3228'),'slate':flat('#46443f','#6a645a'),'tile':flat('#5a5650','#7a7468'),'quoin':solid('#d8d2c4',.85,sc=5),'frame':solid('#e6e2d6',.6),'shutg':solid('#2c3a34',.65),'shutr':solid('#3a2a24',.65),'shutb':solid('#26303c',.65)})
    if STY=='london':D.update({'stone':bri('#94785a','#a88c6c','#7e654a'),'stone2':stone(('#a8a08e','#bab2a0','#928a78'),1.8),'plaster':bri('#7a4a38','#8c5c48','#683c2e'),'plaster2':plaster('#d8d2c2'),'brick':bri('#8a6a4c','#9c7c5e','#76583e'),'slate':slate('#4a4d51'),'tile':slate('#565a5e'),'quoin':solid('#d8d2c2',.85,sc=5),'frame':solid('#e4e0d4',.6),'shutg':solid('#24382e',.6),'shutr':solid('#5a2620',.6),'shutb':solid('#20303e',.6)})
    if STY=='hk':ST.update(gab='flat',balc=1);D.update({'stone':adobe('#d3c8a8',.5),'stone2':stone(('#b0a690','#c0b6a0','#9a907a'),1.8),'plaster':adobe('#b9c4b4',.5),'plaster2':adobe('#d8b89a',.6),'brick':bri('#7a5a4c','#8c6c5c','#684a3e'),'slate':flat('#6a655c','#8a7e6a'),'tile':flat('#7a5a4a','#6a645a'),'quoin':solid('#ded6c0',.9,sc=5),'frame':solid('#cfd2c4',.7),'shutg':solid('#3f6a5a',.7),'shutr':solid('#7a3a2c',.7),'shutb':solid('#2f5a6a',.7)})
    if STY=='india':ST.update(gab='flat',balc=1);D.update({'stone':adobe('#d8b48a',.5),'stone2':adobe('#e2d6bc',.4),'plaster':adobe('#c98a6a',.5),'plaster2':adobe('#dcccaa',.5),'brick':bri('#a4604a','#b4745c','#8e4e3a'),'slate':flat('#b8a684','#94805e'),'tile':flat('#a89070','#86745a'),'quoin':solid('#e4dac2',.9,sc=5),'frame':solid('#6a7a72',.75),'shutg':solid('#3f7a6a',.7),'shutr':solid('#8a4030',.7),'shutb':solid('#3a6a8a',.7)})
    a=LAY.index("lathe('slate',(TWX,15.2,0)");b=LAY.index("with at(3.53,0,0,math.pi/2):")
    if STY in('dutch','italy','britain','jersey','outback','latin','dc','hk','india'):
        CAP={'dutch':"box('white_',2.6,2.6,2.6,TWX,16.5,0,b=0)\nfor ry in(0,1.5708,3.1416,4.7124):\n    with at(TWX,16.5,0,ry):box('dark',1.2,1.8,.1,0,.1,1.3,b=0)\nlathe('slate',(TWX,17.8,0),'y',[(0,2.2),(.9,1.9),(1.8,.9),(3.0,.75),(4.2,.05)],8);lathe('metal',(TWX,22,0),'y',[(0,.05),(1.5,.05)],6)\n",'italy':"for a_ in(-1,1):\n    for b_ in(-1,1):box('stone',.7,2.6,.7,TWX+a_*1.4,16.4,b_*1.4,b=0)\nbox('quoin',4.3,.3,4.3,TWX,17.8,0,b=0)\nlathe('tile',(TWX,17.9,0),'y',[(0,2.9),(1.7,.05)],4,a0=math.pi/4,smooth=20);lathe('metal',(TWX,19.5,0),'y',[(0,.05),(1.3,.05)],6);box('metal',.6,.06,.06,TWX,20.5,0,b=0)\n"};CAP['latin']=CAP['italy'];CAP['jersey']=CAP['dc']=CAP['outback']=CAP['dutch'].replace("lathe('slate'","lathe('tile'") if STY=='outback' else CAP['dutch'];CAP['hk']=CAP['italy'];CAP['britain']="for i in range(5):\n    for s in(-1,1):box('stone2',.62,1.0,.4,TWX-1.9+i*.95,15.7,s*1.95,b=0);box('stone2',.4,1.0,.62,TWX+s*1.95,15.7,-1.9+i*.95,b=0)\ntube('metal',[(TWX,15.2,0),(TWX,19.6,0)],.06,6);box('shutr',1.5,.8,.04,TWX+.8,19.0,0,b=0)\n";CAP['india']="lathe('stone2',(TWX,15.1,0),'y',[(0,2.0),(.7,2.15),(1.6,1.95),(2.5,1.3),(3.2,.45),(3.8,.1),(4.6,.03)],16);[lathe('stone2',(TWX+a*1.8,15.1,b*1.8),'y',[(0,.4),(.9,.4),(1.3,.3),(1.8,.04)],8) for a in(-1,1) for b in(-1,1)]\n";CAP=CAP[STY];LAY=LAY[:a]+CAP+LAY[b:]
    if STY=='normandy':LAY=LAY[:a]+"mk('sad',[(TWX-2.3,15.1,-2.3),(TWX+2.3,15.1,-2.3),(TWX+2.3,15.1,2.3),(TWX-2.3,15.1,2.3),(TWX-2.3,18.8,0),(TWX+2.3,18.8,0)],[(0,1,5,4),(2,3,4,5)],'slate',20);mk('sg',[(TWX+s*2,15,z) for s in(-1,1) for z in(-2,2)]+[(TWX-2,18.4,0),(TWX+2,18.4,0)],[(0,1,4),(2,3,5)],'stone',20)\n"+LAY[b:]
    if STY in('italy','latin'):
        c=LAY.index("with at(8.3,0,0):");e=LAY.index("for a,b in((4.4,8.6)");LAY=LAY[:c]+"fountain()\n"+LAY[e:]
    exec(LAY)
elif STY=='stalin':
    ST.update(gab='flat');D.update({'stone':adobe('#a69c88'),'brick':stone(('#7e4c3a','#905a46','#6a3e30'),brick=True,mort='#9a8e7c'),'conc':adobe('#8e897c',.8),'yel':adobe('#b8a888'),'tar':flat('#46433e','#6a645a'),'irn':flat('#6a665c','#7a4c34'),'quoin':solid('#a8a08e',.9,sc=5),'burnt':solid('#1c1815',.95),'rubble':stone(('#7a4a38','#8f877a','#54463a'),3.0),'tile':solid('#6a4a3c',.9)});W4=(1,1,1,1)
    group('R0');plinth(-7.9,7.9,-5.8,5.8);house(-7.4,.4,-5.2,5.0,10.4,0,'z','brick','tar',None,3,0,1,W4,(1,1),1);ruin(.7,7.4,-5.1,3.4,8.0,'stone',3);rubb(5,4.4,1.8,2);rubb(1.8,4.8,1.3,4)
    group('R1');plinth(-7.9,7.9,-5.8,5.8);ruin(-7.4,7.4,-5.1,1.2,9.5,'conc',5);house(-7.4,-2.4,1.5,5.4,6.2,0,'x','brick','irn',None,2,0,1,W4,(1,1),6);rubb(1.4,3.6,2.3,1);rubb(5.6,3.8,1.6,7)
    group('R2');plinth(-7.9,7.9,-5.8,5.8);house(-7.4,7.4,-5.2,-.4,12.6,0,'x','yel','irn',None,4,0,2,W4,(1,3),8);house(-7.4,-2.6,-.3,5.3,9.2,0,'z','yel','tar',None,3,0,0,(1,0,1,1),None,9);ruin(2.8,7.3,-.2,5.2,7.2,'brick',11);rubb(.2,3.0,1.9,3)
    group('R3');plinth(-7.9,7.9,-5.8,5.8);ruin(-7.4,-.6,-5.1,4.9,9.0,'brick',13);ruin(-.2,7.4,-5.1,1.6,6.8,'stone',15);rubb(3.4,3.8,2.4,5);rubb(6.4,4.6,1.2,8)
    group('X0');plinth(-4.7,4.7,-4.7,4.7);house(-4.2,4.2,-4.2,2.4,9.0,0,'x','brick','tar',None,3,0,1,W4,(1,1),17);rubb(2.2,3.7,1.2,4)
    group('X1');plinth(-4.7,4.7,-4.7,4.7);ruin(-4.2,4.2,-4.2,3.6,8.2,'conc',19);rubb(2.4,3.9,1.2,6)
    group('H');house(-11.8,-2.2,-8.9,8.9,12,0,'z','yel','irn',None,3,0,2,W4,None,21);ruin(-2.0,3.2,-8.9,-2.8,9,'brick',23);house(-2.0,3.2,3,8.9,9,0,'x','conc','tar',None,3,0,0,(1,0,1,0),None,24)
    for i in range(5):lathe('quoin',(-1.3,0,-2.5+i*1.35),'y',[(0,.42),(.3,.36),(6.6,.3),(6.9,.42)],10)
    box('quoin',1.9,.8,7.2,-1.3,7.3,.2);box('dark',.1,5.4,5.4,-2.13,2.9,.2,b=0);rubb(1.8,-1.0,2.6,2);rubb(6,-6.4,2.2,5);rubb(11,3.6,1.8,8)
    box('quoin',2.4,.4,2.4,8.3,.2,0);box('quoin',1.4,2.2,1.4,8.3,1.5,0);post((8.3,2.6,-.12),(8.3,3.5,-.12),.1,'metal');post((8.3,2.6,.16),(8.3,3.5,.12),.1,'metal');lathe('metal',(8.3,3.4,0),'y',[(0,.22),(.5,.30),(.75,.12),(.8,.14),(1.05,.12),(1.1,0)],9);tube('metal',[(8.3,4.0,.28),(8.8,4.4,.4),(9.2,4.7,.4)],.07,6);tube('metal',[(8.3,4.0,-.28),(8.4,3.5,-.42),(8.7,3.3,-.35)],.07,6);lampc()
elif STY=='africa':
    ST.update(gab='flat',quoin=0);D.update({'wa':adobe('#ded4be',.35),'wb':adobe('#d2c4a2',.6),'wc':adobe('#b8966a',.2),'rf':flat('#c8bb9c','#a08c68'),'quoin':solid('#d8ccb0',.95,sc=5),'brick':adobe('#cfc2a4'),'frame':solid('#7a8c92',.7),'sb':solid('#3f6a86',.7,ed='#a8a490'),'sg':solid('#54745c',.7,ed='#a8a490'),'stone2':adobe('#c0a880')})
    def slot(n,u0,u1,y,D_,a,sh,r):
        with at(0,0,0,a):
            for i in range(n):
                u=u0+(i+.5)*(u1-u0)/n
                if r.random()<.25:continue
                box('dark',.6,.95,.06,u,y,D_+.0,b=0);box(sh if r.random()<.6 else 'beam',.66,.14,.14,u,y+.56,D_+.04,b=0);box('quoin',.8,.1,.2,u,y-.52,D_+.06,b=0)
                if r.random()<.5:
                    for s in(-1,1):box(sh,.32,.95,.06,u+s*.48,y,D_+.05,b=0)
    def cube(x0,x1,z0,z1,h,w,seed,sh='sb',dome=0,door_=1,arch=0,fl=None):
        r=random.Random(seed);X,Z=(x0+x1)/2,(z0+z1)/2;L,W=x1-x0,z1-z0;fl=fl or (2 if h>5 else 1)
        with at(X,0,Z):
            prism(w,[(-L/2-.10,0),(L/2+.10,0),(L/2,h+.02),(-L/2,h+.02)],-W/2-.05,W/2+.05,0);box('rf',L-.6,.08,W-.6,0,h+.02,0,b=0)
            for e in(-1,1):box(w,L+.02,.75,.34,0,h+.35,e*(W/2-.15),b=.07);box(w,.34,.74,W-.6,e*(L/2-.15),h+.345,0,b=.07)
            for i in range(int(L/1.1)):post((-L/2+.6+i*1.1,h-.35,W/2-.1),(-L/2+.6+i*1.1,h-.35,W/2+.45),.07)
            for f in range(fl):
                y=(f+.58)*h/fl
                for a,LL,D_ in((0,L,W/2+.06),(math.pi,L,W/2+.06),(math.pi/2,W,L/2+.09*(1-f*.5)),(-math.pi/2,W,L/2+.09*(1-f*.5))):
                    slot(max(1,int(LL/2.4)),-LL/2,LL/2,y,D_,a,sh,r)
            if door_:
                with at(r.uniform(-.2,.2)*L,0,W/2+.08):
                    P=[(-.62,0),(.62,0),(.62,1.75),(.4,2.25),(0,2.45),(-.4,2.25),(-.62,1.75)];prism('quoin',[(a_*1.3,b_*1.1) for a_,b_ in P],-.02,.05,0);prism(sh,P,.05,.09,0)
            if arch:
                for i in range(int(L/2)):
                    u=-L/2+1+i*2
                    with at(u,0,W/2+.07):P=[(-.75,0),(.75,0),(.75,1.7),(.5,2.3),(0,2.6),(-.5,2.3),(-.75,1.7)];prism('dark',P,-.0,.05,0)
            if dome:R=min(L,W)*.32;lathe(w,(0,h+.05,0),'y',[(0,R),(R*.35,R*.95),(R*.7,R*.72),(R*.95,R*.35),(R*1.05,.02)],16)
            if r.random()<.6:post((L*.2,h,-W*.2),(L*.2,h+1.6,-W*.2),.04);box('canvas',1.6,.03,1.3,L*.2,h+1.5,-W*.2,rx=.15,b=0)
    jar=lambda x,z,s=1:lathe('wc',(x,0,z),'y',[(0,.16*s),(.3*s,.34*s),(.6*s,.26*s),(.75*s,.14*s),(.8*s,.18*s)],9)
    group('R0');cube(-7.4,-1.8,-5.2,1.2,6.4,'wa',1,'sb',1);cube(-1.6,3.4,-5.2,.2,3.9,'wb',2,'sg');cube(3.6,7.4,-5.2,2.0,5.6,'wa',3);cube(-7.4,-3.4,1.4,5.3,3.2,'wc',4,'sg',0);wal([(-3.2,5.4),(7.4,5.4),(7.4,2.2)],1.9,'wb');jar(1.4,2);jar(2.1,2.5,.8);cart(4.6,3.8,.3)
    group('R1');cube(-7.4,.2,-5.2,-.6,3.8,'wa',5,'sg',0,1);cube(.4,7.4,-5.2,.4,6.6,'wb',6,'sb');cube(-7.4,-3.2,-.4,5.3,5.6,'wb',7,'sb',0);cube(3.8,7.4,.6,5.3,3.4,'wa',8,'sg',1);wal([(-3.0,5.4),(3.6,5.4)],1.8,'wa');jar(-.6,3);jar(.2,3.6)
    group('R2');cube(-7.4,7.4,-5.2,-1.6,4.2,'wa',9,'sb',0,1,1);cube(-7.4,-3.6,-1.4,5.3,6.4,'wa',10,'sg');cube(3.6,7.4,-1.4,5.3,3.8,'wc',11,'sb');wal([(-3.4,5.4),(-.8,5.4)],2,'wb');wal([(1.0,5.4),(3.4,5.4)],2,'wb');well(0,2)
    group('R3');cube(-7.4,-.4,-5.2,1.4,4.2,'wc',12,'sg',0);cube(-.2,3.6,-5.2,-.6,6.8,'wa',13,'sb',1);cube(3.8,7.4,-5.2,5.3,4.0,'wb',14,'sb');wal([(-7.4,1.6),(-7.4,5.4),(1.6,5.4)],1.8,'wc');cart(-3.4,3.6,1.1);jar(1.6,1.4);jar(2.3,1.0)
    group('X0');cube(-4.2,1.2,-4.2,2.6,5.6,'wa',15,'sb',1);cube(1.4,4.2,-4.2,.6,3.6,'wb',16,'sg');wal([(1.4,3.9),(4.3,3.9),(4.3,.8)],1.6,'wa');jar(2.6,2.2)
    group('X1');cube(-4.2,4.2,-4.2,.0,3.8,'wb',17,'sg',0);cube(-4.2,-.6,.2,4.2,5.0,'wa',18,'sb');wal([(-.4,4.2),(4.2,4.2),(4.2,.2)],1.7,'wc');jar(2,2.4)
    group('H');cube(-11.4,-2.0,-6.4,6.4,6.0,'wa',19,'sb',0,0);lathe('wa',(-6.8,6,0),'y',[(0,4.1),(.9,4.1),(.95,3.85),(2.4,3.45),(3.8,2.4),(4.8,1.0),(5.15,.05)],22);lathe('gold',(-6.8,11.1,0),'y',[(0,.05),(.2,.16),(.4,.05),(1.0,.04)],8)
    for i in range(5):
        with at(-1.88,0,(i-2)*2.45,math.pi/2):P=[(-.85,0),(.85,0),(.85,2.5),(.95,3.0),(.6,3.7),(0,4.1),(-.6,3.7),(-.95,3.0),(-.85,2.5)];prism('quoin',[(a_*1.2,b_*1.06) for a_,b_ in P],-.05,.04,0);prism('dark' if i!=2 else 'sb',P,.04,.08,0)
    box('wa',3,13.4,3,1.2,6.7,-6.6,b=0);box('quoin',3.9,.35,3.9,1.2,10.4,-6.6);box('quoin',3.4,.3,3.4,1.2,13.4,-6.6);lathe('wa',(1.2,13.5,-6.6),'y',[(0,1.25),(1.6,1.25),(1.7,1.4),(2.5,1.1),(3.1,.5),(3.3,.03)],14);lathe('gold',(1.2,16.8,-6.6),'y',[(0,.05),(.9,.04)],6)
    for ry in(0,math.pi/2,math.pi,-math.pi/2):
        with at(1.2,0,-6.6,ry):prism('dark',[(-.35,7.4),(.35,7.4),(.35,8.8),(0,9.3),(-.35,8.8)],1.5,1.54,0);prism('dark',[(-.45,11.0),(.45,11.0),(.45,12.3),(0,12.9),(-.45,12.3)],1.5,1.54,0)
    wal([(-2,6.4),(3.2,6.4),(3.2,2)],2.4,'wa');wal([(-2,-6.4),(-.4,-6.4)],2.4,'wa');cube(-11.4,-6.4,6.6,8.9,3.6,'wb',21);cube(-11.4,-5,-8.9,-6.6,3.2,'wc',22);lathe('wb',(8.3,0,0),'y',[(0,2.2),(.6,2.2),(.6,1.85),(.3,1.85)],16,cap=False);lathe('water',(8.3,.38,0),'y',[(0,1.9),(.02,0)],16);cart(11.4,5.6,2.2);jar(6,4);jar(6.6,4.4,.8)
elif STY=='russia':
    D.update({'lg':logw('#7a5f42'),'lg2':logw('#8a6e4e'),'lg3':logw('#66503a'),'bd':planks('#6e5c46',.2,'v'),'rt':thatch('#8c7a50'),'rb':slate('#6a5a48'),'ri':ironr('#6a6c66',.45),'quoin':solid('#c8c4b4',.8),'frame':solid('#d8d6ca',.7,ed='#8a7a60'),'sb':solid('#7d98aa',.7,ed='#b0a890'),'sw':solid('#d0ccbc',.7),'sg':solid('#6a8a6c',.7),'dm':slate('#4c6a58')});ST.update(quoin=0)
    def izba(x,z,L,W,ridge='x',w='lg',r='rt',sh='sb',seed=0):
        h=3.0;X=(L if ridge=='x' else W);Zz=(W if ridge=='x' else L);n0=len(GR[CUR[0]]);_house(x-X/2,x+X/2,z-Zz/2,z+Zz/2,h,h+W/2*.85,ridge,'woodw',r,sh,1,0,1,(1,1,1,1),(1,0),seed)
        for o in GR[CUR[0]][n0:]:
            for i,m in enumerate(o.data.materials):
                if m.name=='woodw':o.data.materials[i]=MAT(w)
        a=0 if ridge=='x' else math.pi/2
        with at(x,0,z,a):
            for i in range(11):                         # log ends at the corners
                for a_ in(-1,1):
                    for b_ in(-1,1):tube(w,[(a_*(L/2+.02),.14+i*.27,b_*(W/2-.1)),(a_*(L/2+.32),.14+i*.27,b_*(W/2-.1))],.12,6) if i%2 else tube(w,[(a_*(L/2-.1),.14+i*.27,b_*(W/2+.02)),(a_*(L/2-.1),.14+i*.27,b_*(W/2+.32))],.12,6)
            box('bd',1.8,.16,1.2,-L/2+L/max(1,int(L/2.3))/2,.3,W/2+.6)
    YD=lambda e,f:(fence([(-e,-f),(e,-f)]),fence([(-e,-f),(-e,f),(-1.6,f)]),fence([(1.6,f),(e,f),(e,-f)]))
    group('R0');YD(7.6,5.5);izba(-3.8,-1.7,5.8,4.6,'x','lg','rt','sb',1);izba(3.9,.6,5.2,4.4,'z','lg3','rb','sw',2);stack(-4.8,3.4);well(.3,2.8);logs(6.6,-3.6,1.57)
    group('R1');YD(7.6,5.5);izba(-4.2,.2,5.8,4.6,'z','lg2','rb','sg',3);izba(3.0,-2.2,6.4,4.4,'x','lg','rt','sb',4);box('bd',3.8,2.2,2.6,4.3,1.1,3.3,b=0);box('rb',4.4,.12,3.2,4.3,2.45,3.3,rx=.22);logs(-.4,3.3,0,6);barrel(1.4,3.6)
    group('R2');YD(7.6,5.5);izba(-3.8,-2.6,5.8,4.0,'x','lg3','rt','sw',5);izba(-3.6,2.7,5.2,3.6,'x','lg','rb','sb',6);izba(4.1,-.2,6.2,4.6,'z','lg2','ri','sg',7);cart(.2,.6,.6);stack(1.2,-3.8,.8)
    group('R3');YD(7.6,5.5);izba(-.2,-2.3,7.2,4.6,'x','lg','ri','sb',8);box('bd',3.2,2.3,3.0,-5.3,1.15,3.0,b=0);box('rt',3.9,.3,3.8,-5.3,2.6,3.0,rx=.2);stack(4.9,2.9);stack(2.2,3.6,.8);well(-1.6,2.8)
    group('X0');YD(4.5,4.5);izba(-.4,-1.2,5.6,4.4,'x','lg2','rt','sb',9);logs(2.9,2.6,.4,4)
    group('X1');YD(4.5,4.5);izba(-.8,-.8,5.2,4.4,'z','lg3','rb','sg',10);stack(2.9,-2.8,.75);barrel(2.6,2.8)
    group('H');izba(-6.2,0,8.8,7.4,'x','lg2','rb','sw',11)
    def onion(x,y,z,R):lathe('sw',(x,y,z),'y',[(0,R*.62),(1.1*R,R*.55)],10);lathe('dm',(x,y+1.1*R,z),'y',[(0,R*.55),(.45*R,R*.98),(1.0*R,R*1.08),(1.6*R,R*.82),(2.2*R,R*.32),(2.9*R,.05)],16);tube('gold',[(x,y+3.9*R,z),(x,y+5.2*R,z)],.05,6);box('gold',.07,.07,R*.85,x,y+4.75*R,z,b=0);box('gold',.07,.07,R*.45,x,y+4.4*R,z,b=0)
    box('lg2',4,9.6,4,.6,4.8,0,b=0);roofhip('rb',4,4,9.6,12.4);
    GR['H'][-1].location=(.6,0,0);GR['H'][-2].location=(.6,0,0)
    onion(.6,11.4,0,1.25);box('lg2',2.6,3.0,2.6,-7.2,7.2,0,b=0);onion(-7.2,8.6,0,1.0)
    for ry in(0,math.pi/2,math.pi,-math.pi/2):
        with at(.6,0,0,ry):prism('sw',[(-.6,7.0),(.6,7.0),(.6,8.4),(0,9.0),(-.6,8.4)],2.0,2.04,0);prism('dark',[(-.42,7.1),(.42,7.1),(.42,8.3),(0,8.8),(-.42,8.3)],2.04,2.07,0)
    with at(2.62,0,0,math.pi/2):box('bd',1.6,2.5,.08,0,1.3,.03,b=0);box('sw',2.0,.2,.1,0,2.65,.05,b=0)
    box('bd',2.6,.14,3.4,3.8,3.0,0,rz=-.18);[post((4.8,0,s*1.4),(4.8,2.8,s*1.4),.09) for s in(-1,1)]
    izba(-8.8,7.0,5.0,3.4,'x','lg','rt','sb',12);izba(-8.2,-7.2,5.4,3.2,'x','lg3','rt','sg',13);fence([(-5,8.8),(3.2,8.8)]);fence([(-5,-8.8),(3.2,-8.8)]);well(8.3,0);cart(11.2,5.4,2.2);logs(12.4,-5.6,0);barrel(6,-5)
elif STY in('mongol','japan','china'):
    D.update({'mw':adobe('#a08a64',.2),'mw2':adobe('#94805c',.2),'rd':plaster('#9c4a36'),'gt':pantile('#5e5e5a'),'rt':thatch('#928458'),'felt':adobe('#cfc8b4',.0,.6),'rope':solid('#6a5a42',.9),'quoin':solid('#8a7a5c',.9),'frame':solid('#6a4a34',.8),'bl':solid('#4a6a86',.8),'yl':solid('#c0a254',.8),'stone2':stone(('#8a8272','#a09886','#746c5e'),2.)});ST.update(quoin=0)
    def hut(x0,x1,z0,z1,ridge='x',w='mw',r='gt',seed=0,h=3.0):
        n0=len(GR[CUR[0]]);W=(z1-z0) if ridge=='x' else (x1-x0);_house(x0,x1,z0,z1,h,h+W/2*.62,ridge,'woodw',r,None,1,0,1 if STY=='mongol' else 0,(1,0,1,1),(1,1),seed)
        for o in GR[CUR[0]][n0:]:
            for i,m in enumerate(o.data.materials):
                if m.name=='woodw':o.data.materials[i]=MAT(w)
    def ger(x,z,R=2.4):
        lathe('felt',(x,0,z),'y',[(0,R),(1.55,R),(1.62,R*1.02),(2.5,R*.34),(2.62,R*.26)],20)
        for y in(.55,1.25):lathe('rope',(x,y,z),'y',[(0,R+.03),(.06,R+.03)],20,cap=False)
        for i in range(10):a=i/10*TAU;tube('rope',[(x+math.cos(a)*R*1.03,1.6,z+math.sin(a)*R*1.03),(x+math.cos(a)*R*.3,2.62,z+math.sin(a)*R*.3)],.025,4)
        lathe('beam',(x,2.6,z),'y',[(0,R*.27),(.12,R*.27)],12);tube('metal',[(x+.2,2.5,z),(x+.2,3.5,z)],.08,6)
        with at(x,0,z+R*.985):box('bl',1.0,1.5,.12,0,.78,0,b=0);box('yl',1.2,.12,.16,0,1.56,0,b=0);[box('yl',.1,1.5,.16,s*.55,.78,0,b=0) for s in(-1,1)]
    if STY=='japan':D.update({'mw':planks('#6a5644',.2,'v'),'mw2':planks('#7a6650',.14,'v'),'rd':plaster('#d6cfbc'),'gt':pantile('#4c5054'),'rt':thatch('#83754f'),'quoin':solid('#4a3c30',.9),'frame':solid('#d8d2c0',.8),'bl':planks('#5a4232',.2,'v'),'yl':solid('#5a4232',.9)})
    if STY=='china':D.update({'mw':plaster('#c9c2b0'),'mw2':stone(('#8a867a','#9a968a','#78746a'),brick=True,mort='#b0aa9c'),'rd':plaster('#9c4030'),'gt':pantile('#54565a'),'rt':pantile('#66625c'),'quoin':solid('#7a7468',.9),'frame':solid('#5a3a2a',.8),'bl':solid('#3f6a62',.8),'yl':solid('#b09040',.8)})
    if STY!='mongol':
        def ger(x,z,R=2.4):hut(x-R*1.05,x+R*1.05,z-R*.8,z+R*.8,'x','mw' if x<0 else ('rd' if STY=='japan' else 'mw2'),'gt' if z<0 else 'rt',int(abs(x*7+z)))
    def yd(e,f,g=1.5):wal([(-g,f),(-e,f),(-e,-f),(e,-f),(e,f),(g,f)],1.8,'mw2')
    group('R0');yd(7.6,5.4);hut(-6.6,1.4,-4.6,-.6,'x','mw','gt',1);ger(4.5,1.4,2.4);cart(-3.4,2.8,.3);stack(-6,3.6,.7)
    group('R1');yd(7.6,5.4);ger(-4,-1.4,2.6);ger(1.2,1.6,2.3);hut(3.4,7.0,-4.6,-.2,'z','mw','rt',2);logs(5.4,3.4,0);barrel(-5.6,3.4)
    group('R2');yd(7.6,5.4);hut(-6.8,6.8,-4.6,-.8,'x','mw','gt',3);hut(-6.8,-3,.2,4.6,'z','mw2','rt',4);fence([(1,1.2),(6.6,1.2)]);fence([(1,1.2),(1,4.8)]);stack(4.4,3.2,.9)
    group('R3');yd(7.6,5.4);hut(-6.8,-.4,-4.6,-.8,'x','mw2','gt',5);hut(.8,6.8,-4.6,-.8,'x','mw','rt',6);ger(-3.8,2.4,2.2);well(3,2.6)
    group('X0');yd(4.5,4.5);hut(-3.8,3.8,-4.0,-.2,'x','mw','gt',7);barrel(2.4,2.4);barrel(2.9,2.0)
    group('X1');yd(4.5,4.5);ger(0,-.6,2.8);cart(2.4,3.0,.2)
    group('H');wal([(3.2,2.4),(3.2,8.8),(-11.6,8.8),(-11.6,-8.8),(3.2,-8.8),(3.2,-2.4)],2.2,'mw')
    box('stone2',10.4,.9,13,-6.8,.45,0);box('rd',7.6,4.6,10,-7.0,3.2,0,b=0)
    with at(-7,0,0,math.pi/2):
        roofhip('gt',12.4,10.0,5.4,8.2,.9);box('yl',12,.35,9.6,0,5.25,0,b=0);box('rd',7.0,2.4,5.0,0,8.2,0,b=0);box('yl',7.4,.3,5.4,0,9.3,0,b=0);roofhip('gt',7.6,5.6,9.4,11.8,.9);tube('gold',[(0,11.6,0),(0,13.2,0)],[.22,.05],8);box('gt',5.6,.35,.35,0,11.85,0)
    for i in range(6):lathe('rd',(-2.6,.9,-5+i*2),'y',[(0,.26),(4.3,.22)],10)
    box('dark',.1,2.8,2.4,-3.18,2.3,0,b=0);box('yl',.14,.25,3.0,-3.16,3.8,0,b=0)
    for i in range(4):
        if i not in(1,2) or 1:
            z=(-3.6,-1.9,1.9,3.6)[i];box('bl',.12,1.6,1.1,-3.17,2.8,z,b=0)
    for i in range(4):box('stone2',.5,.22,4-.2*i,-1.4+.45*i,.8-.2*i,0)
    for s in(-1,1):box('mw',1.2,3.2,1.2,3.2,1.6,s*2.5);box('gt',1.9,.25,1.9,3.2,3.3,s*2.5)
    if STY=='mongol':
        ger(-.2,-6.2,2.1);post((1.4,0,6.6),(1.4,6.4,6.6),.08);post((-8,0,7.6),(-8,5.4,7.6),.08)
        for i in range(12):t=(i+.5)/12;box(('rd','yl','bl','felt')[i%4],.42,.5,.02,-8+9.4*t,5.4+t*1.0-1.5*math.sin(t*math.pi)-.25,7.6-t,b=0)
        lathe('stone2',(8.3,0,0),'y',[(0,2),(.5,1.8),(1.1,1.1),(1.7,.4),(1.8,.05)],9,smooth=10);post((8.3,1.6,0),(8.3,4.4,0),.07);[box(('bl','yl','rd')[i],.03,.5,.7,8.3,4.1-i*.6,.4,b=0) for i in range(3)];cart(11.4,5.4,2.2)
    else:hut(-1.8,2.4,-8.0,-4.8,'x','mw','gt',9);well(8.3,0);post((11,0,4),(11,3.2,4),.09);box('gt',.7,.6,.7,11,3.4,4,b=0);post((11,0,-4),(11,3.2,-4),.09);box('gt',.7,.6,.7,11,3.4,-4,b=0);cart(11.4,5.6,2.2)
else:                                                        # the four jungle styles: houses on posts under deep roofs
    PAL={'pacific':dict(w=('mat','bamb','boardh'),r=('t1','t2','t1'),st=.7,p=1.15,col=('#a08c5c','#8a7a50')),'malaya':dict(w=('b1','b2','mat'),r=('t1','ir','t2'),st=1.5,p=.95,col=('#8c7c54','#786a48')),'burma':dict(w=('b2','b1','mat'),r=('t2','ir','t1'),st=1.6,p=.95,col=('#8e7e58','#746646')),'phil':dict(w=('mat','bamb','b1'),r=('t1','t2','ir'),st=1.4,p=1.05,col=('#95845a','#7e6f4a')),'savanna':dict(w=('ad1','ad2','ad3'),r=('t1','t2','ir'),st=.12,p=.95,col=('#a08e5c','#8a784a'))}[STY];D.update({'ad1':adobe('#b88a60',.3),'ad2':adobe('#c9a878',.3),'ad3':adobe('#a07450',.4)})
    D.update({'t1':thatch(PAL['col'][0]),'t2':thatch(PAL['col'][1]),'ir':ironr('#8a8074',.8),'b1':planks('#8a6c4a',.2,'h'),'b2':planks('#6e5038',.2,'h'),'wt':plaster('#d2c8ac'),'tl':pantile('#9c5c40'),'quoin':solid('#c0b698',.9),'st':stone(('#a89c84','#beb29a','#908470'),1.8),'shutg':solid('#4f6e5a',.7,ed='#a09880'),'gr':solid('#c8a048',.4,.6,sc=6),'whit':adobe('#dcd6c6',.0,1.2)})
    def hut(x,z,L,W,ry,wi=0,ri=0,ver=1,seed=0,h=2.4,hip=None):
        if STY=='savanna' and L<6.2 and ri%3!=2:                     # round huts
            R_=(L+W)/4.6;w=PAL['w'][wi%3];rf=PAL['r'][ri%3]
            with at(x,0,z,ry):
                lathe(w,(0,0,0),'y',[(0,R_),(2.0,R_*.98)],20,cap=False);lathe(rf,(0,1.75,0),'y',[(0,R_+.7),(.22,R_+.62),(R_*.62,R_*.42),(R_*.98,.16),(R_*1.05,.03)],20);box('dark',.9,1.7,.12,0,.86,R_-.03,b=0);box('beam',1.15,.13,.2,0,1.76,R_-.02,b=0)
                [post((math.cos(i/12*TAU)*(R_+.02),0,math.sin(i/12*TAU)*(R_+.02)),(math.cos(i/12*TAU)*(R_+.02),2,math.sin(i/12*TAU)*(R_+.02)),.06) for i in range(12) if i!=3]
            return
        r=random.Random(seed);w=PAL['w'][wi%3];rf=PAL['r'][ri%3];s=PAL['st'];y0=s;H=h+W/2*PAL['p'];hip=STY=='phil' if hip is None else hip
        with at(x,0,z,ry):
            for a in(-1,0,1):
                for b in(-1,1):post((a*(L/2-.2),0,b*(W/2-.2)),(a*(L/2-.2),y0+.1,b*(W/2-.2)),.11)
            box('board',L+.3,.16,W+.3,0,y0+.05,0,b=0)
            with at(0,y0+.12,0):
                hl,hw=L/2,W/2
                if not hip:P=[(-hw,0),(-hw,h),(0,H-.1),(hw,h),(hw,0)];V=[(-hl,y,q) for q,y in P]+[(hl,y,q) for q,y in P];mk('w',V,[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+1,i+6,i+5) for i in range(4)],w)
                else:box(w,L,h,W,0,h/2,0,b=0)
                for a in(-1,1):
                    for b in(-1,1):box('beam',.14,h,.14,a*hl,h/2,b*hw,b=0)
                ov=.85
                if hip:roofhip(rf,L,W,h+.05,H,ov)
                else:
                    sl=(H-h)/hw
                    for e in(-1,1):grid(rf,lambda u,v,e=e:(-hl-ov+u*(L+2*ov)+(.0),H+.12-(H-h+sl*ov)*v+.10*math.sin(u*math.pi)*-1+.05*math.sin(u*11+e),(hw+ov)*v*e),6,3,30,.16)
                    tube(rf,[(-hl-ov,H+.12,0),(0,H+.04,0),(hl+ov,H+.12,0)],.2,6)
                    for e in(-1,1):
                        for q in(-1,1):sq('beam',(e*(hl+ov-.05),h-sl*ov-.05,(hw+ov)*q),(e*(hl+ov-.05),H+.1,0),.11)
                n=max(2,int(L/1.9))
                for b in(-1,1):
                    with at(0,0,(hw+.02)*b,0 if b>0 else math.pi):
                        for i in range(n):
                            u=-hl+(i+.5)*L/n
                            if b>0 and i==n//2:box('dark',.85,1.85,.04,u,.95,.0,b=0);box('beam',1.05,.12,.08,u,1.93,.03,b=0)
                            else:box('dark',.8,.8,.04,u,1.3,0,b=0);box(w,.9,.62,.05,u,1.72,.34,rx=-.85,b=0);tube('beam',[(u,.95,.05),(u,1.5,.55)],.025,4)
            if ver:
                box('board',L*.9,.12,1.3,0,y0,W/2+.75,b=0);[post((a*L*.42,0,W/2+1.3),(a*L*.42,y0+(h if a else .1),W/2+1.3),.08) for a in(-1,0,1)];box('beam',L*.9,.08,.07,0,y0+.85,W/2+1.32,b=0);box(rf,L+.6,.14,1.9,0,y0+h+.05,W/2+1.05,rx=.32,b=0)
            k_=max(2,int(y0/.3))
            for i in range(k_):box('board',1.0,.07,.26,0,y0*(i+.6)/k_,W/2+(1.55 if ver else .3)+(k_-i)*.24,b=0)
            for e in(-1,1):sq('beam',(e*.5,.0,W/2+(1.6 if ver else .4)+k_*.24),(e*.5,y0,W/2+(1.4 if ver else .2)),.08)
    jar=lambda x,z,s=1:lathe('st',(x,0,z),'y',[(0,.16*s),(.3*s,.34*s),(.6*s,.26*s),(.75*s,.14*s),(.8*s,.18*s)],9)
    def garden(x0,x1,z0,z1):
        for i in range(int((z1-z0)/.7)):grid('green',lambda u,v,i=i:(x0+u*(x1-x0),.30*math.sin(v*math.pi)*(.7+.3*math.sin(u*23+i)),z0+(i+v*.7)*.7),8,2,30)
    group('R0');hut(-4,-1.8,5.6,4,0,0,0,1,1);hut(4.2,-1.2,4.6,3.8,1.57,1,1,0,2);garden(-6.8,-2,3.6,5.4);jar(.4,2.6);jar(1,3,.8)
    group('R1');hut(-4.4,-.6,5.2,3.8,-1.57,2,2,0,3);hut(3,-2.2,6.4,4.0,0,1,0,1,4);logs(-.6,3.6,0,4);garden(3.4,7.2,3.4,5.4)
    group('R2');hut(-4.6,-2.6,4.8,3.6,0,1,1,0,5);hut(.8,-2.8,4.4,3.4,0,0,0,0,6);hut(5.2,1,5,3.6,1.57,2,1,0,7);cart(-1.4,3,.4);jar(-4.6,3.4)
    group('R3');hut(-2.4,-1.8,7.6,4.4,0,0,0,1,8);hut(5.2,-.4,4.4,3.6,1.57,1,2,0,9);fence([(-7.4,3.6),(-7.4,5.4),(-2,5.4)],.9,'bamb');garden(-6.8,-3,3.8,5.2)
    group('X0');hut(0,-1.4,6,4,0,0,0,1,10);jar(3.6,3.2)
    group('X1');hut(-.6,-.8,4.8,3.8,1.57,2,1,0,11);logs(2.6,3.2,0,4);jar(-3.6,3.4)
    group('H')
    if STY=='pacific':
        PAL['p']=1.5;hut(-6.4,0,9.2,6.6,0,0,0,0,12,3.0);hut(-8,6.9,5,3.2,0,1,1,0,13,2.2);hut(-8,-6.9,5,3.2,0,2,1,0,14,2.2)
        box('whit',.5,.01,.5,0,0,0) if 0 else None
        for i in range(8):a=i/8*TAU;tube('beam',[(8.3+math.cos(a)*.35,.25,math.sin(a)*.35),(8.3+math.cos(a)*1.4,.35,math.sin(a)*1.4)],.13,6)
        lathe('st',(8.3,0,0),'y',[(0,1.9),(.3,1.8),(.3,1.3)],10,cap=False);post((3.0,0,-3),(3.0,4.2,-3),.2);post((3.0,0,3),(3.0,4.2,3),.2);box('t1',.5,.3,7.2,3.0,4.3,0)
    elif STY=='malaya':
        box('wt',9,5.2,11,-7,2.6,0,b=0);roofhip('tl',11,9,5.2,8.0,.8)
        o=GR['H'][-2:];[setattr(q,'location',(-7,0,0)) for q in o]
        for q in o:q.rotation_euler[2]=math.pi/2
        lathe('gr',(-7,8.2,0),'y',[(0,1.6),(.5,1.9),(1.3,1.6),(2.2,.7),(3,.08)],16);box('wt',2.6,11,2.6,.8,5.5,-6,b=0);box('quoin',3.3,.3,3.3,.8,9,-6);lathe('gr',(.8,11,-6),'y',[(0,1.3),(.5,1.5),(1.2,1.2),(1.9,.4),(2.6,.05)],14)
        for i in range(5):
            with at(-2.45,0,(i-2)*2.1,math.pi/2):P=[(-.7,0),(.7,0),(.7,2.2),(.4,2.9),(0,3.2),(-.4,2.9),(-.7,2.2)];prism('quoin',[(a_*1.2,b_*1.05) for a_,b_ in P],-.06,.04,0);prism('dark',P,.04,.07,0)
        hut(-8.6,7.6,4.6,2.8,0,0,0,0,13,2.1);well(8.3,0)
    elif STY=='burma':
        lathe('whit',(-6,0,0),'y',[(0,6.4),(.9,6.4),(.9,5.6),(1.8,5.6),(1.8,4.9),(2.7,4.9)],8,a0=TAU/16,smooth=20);lathe('gr',(-6,2.7,0),'y',[(0,4.3),(.8,4.2),(1.6,3.6),(2.8,3.0),(4.2,2.5),(5.4,1.7),(6.2,1.2),(6.5,1.35),(6.9,1.0),(7.3,1.1),(7.8,.8),(8.4,.85),(9.4,.4),(11.6,.10),(12.6,.03)],22)
        for i in range(8):a=(i+.5)/8*TAU;lathe('whit',(-6+math.cos(a)*5.7,.9,math.sin(a)*5.7),'y',[(0,.6),(.6,.55),(1.2,.35),(1.9,.05)],8)
        for s in(-1,1):
            lathe('whit',(3,0,s*2.4),'y',[(0,1.1),(1.2,.9),(1.7,1.0),(2.6,.75),(3.2,.55),(3.6,.1)],9)
        hut(-8.6,7.4,4.6,2.6,0,0,0,0,13,2.0);hut(-8.6,-7.4,4.6,2.6,0,1,1,0,14,2.0);well(8.3,0)
    else:
        [prism('dark',[(-10+i*2.6+u,y) for u,y in((-.4,2.4),(.4,2.4),(.4,4.4),(0,4.9),(-.4,4.4))],3.8*q,3.84*q,0) for i in range(3) for q in(-1,1)];house(-11.4,-1.4,-3.8,3.8,6.4,9.0,'x','st','tl',None,1,0,0,(0,0,0,0),None,3)
        prism('st',[(-4.6,0),(4.6,0),(4.6,6.6),(3.4,7.4),(2.6,9.0),(1.2,9.8),(0,11.0),(-1.2,9.8),(-2.6,9.0),(-3.4,7.4),(-4.6,6.6)],0,.01,0) if 0 else None
        with at(-1.3,0,0,math.pi/2):
            prism('st',[(-4.6,0),(4.6,0),(4.6,6.6),(3.4,7.4),(2.6,9.0),(1.2,9.8),(0,11.0),(-1.2,9.8),(-2.6,9.0),(-3.4,7.4),(-4.6,6.6)],0,.9,.05)
            for u in(-4.3,-2,2,4.3):box('quoin',.6,6.4,.3,u,3.2,1.0)
            box('quoin',9.4,.35,.5,0,6.6,1.0);box('shutb',1.8,3,.1,0,1.5,.95,b=0);prism('dark',[(-.6,7.3),(.6,7.3),(.6,8.4),(0,8.9),(-.6,8.4)],.9,.95,0)
            for u in(-3.1,3.1):prism('dark',[(-.45+u,2.6),(.45+u,2.6),(.45+u,4.2),(u,4.7),(-.45+u,4.2)],.9,.95,0)
        box('st',3.2,10.4,3.2,-1.2,5.2,-6.4,b=0);box('quoin',3.7,.3,3.7,-1.2,7,-6.4);box('quoin',3.7,.3,3.7,-1.2,10.4,-6.4);lathe('tl',(-1.2,10.5,-6.4),'y',[(0,2.4),(1.5,.05)],4,a0=math.pi/4,smooth=20)
        for ry in(0,math.pi/2,math.pi,-math.pi/2):
            with at(-1.2,0,-6.4,ry):prism('dark',[(-.6,7.7),(.6,7.7),(.6,9.2),(0,9.8),(-.6,9.2)],1.6,1.64,0)
        hut(-9,7,4.6,3,0,0,0,0,13,2.1);fountain(8.3,0,'st')
    cart(11.4,5.6,2.2);jar(6,4.4);jar(6.7,4.8,.8)
exec("G={n:join(n) for n in list(GR)}\noff={'R0':(0,0),'R1':(24,0),'R2':(48,0),'R3':(72,0),'X0':(0,-26),'X1':(16,-26),'H':(44,-30)}\nfor n,o in G.items():\n    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.location.x+=off[n][0];o.location.y+=off[n][1]")
print('TRIS',STY,{n:tris(o) for n,o in G.items()},flush=True)
if MODE=='look':view('/tmp/blt/t5_%s.png'%STY,(66,46,78),(36,2,10),(1400,800),46,8);sys.exit()
from pack import *
P=list(G.values());out='/home/claude/blender/out/t5_'+STY;bpy.context.view_layer.update()
unwrap(P,.0010,{'H':.9});MODE=='bake' and bake(P,3072,out,3.0,3,20,2048)
from PIL import Image
for q in 'cno' if MODE=='bake' else '':
    im=Image.open(out+'_'+q+'.jpg')
    for s,d in(('h',2048),('m',1024)):im.resize((d if q!='o' else d//2,)*2,Image.LANCZOS).save('/home/claude/blender/out/land/t_%s_%s_%s.webp'%(STY,q,s),quality=84,method=6)
exec("def lite(o):"+TAIL.split("J={n:fromobj")[0])
J={n:fromobj(o,KD) for n,o in G.items()};J.update({n+'L':fromobj(lite(o),KD) for n,o in G.items()})
json.dump(J,open('/home/claude/blender/out/town_%s%s.json'%(STY,'' if MODE=='bake' else '_k'),'w'));print('done',STY,flush=True)

import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import bk,random
random.seed(4);reset();bk.BMIN[0]=.5
from PIL import Image,ImageDraw
S=512;im=Image.new('RGBA',(S,S),(255,255,255,0));d=ImageDraw.Draw(im);c=S/2;R=S*.48
d.polygon([(c+math.sin(i*TAU/10)*(R if i%2==0 else R*.385),c-math.cos(i*TAU/10)*(R if i%2==0 else R*.385)) for i in range(10)],fill=(255,)*4);im.save('/tmp/star.png')
SNOW='snow' in sys.argv
def snow(k,c,ro,h,amt=1):                # settles on what faces up, thinner at the edges and under eaves
    if not SNOW:return c,ro,h
    up=k.nrm(2);n=k.noise(2.2,4);s=k.st(.42,.62,k.add(k.mul(up,.62*amt),k.mul(n,.42)));s=k.mul(s,k.st(.25,.7,k.ao(1.0)))
    c=k.mix(c,lin('#e9edf2'),k.mul(s,.96));return c,k.add(k.mul(ro,k.sub(1,s)),k.mul(s,.75)),k.add(h,k.mul(s,.03))
def weather(k,c,base=1.0,dirt='#3a3122'):  # splash-back at the foot, grime in corners
    y=k.xyz(2);g=k.noise(3,4);c=k.mix(c,lin(dirt),k.mul(k.st(.2,.9,k.sub(1,k.ao(.5))),.6));return k.mix(c,lin('#5e4f36'),k.mul(k.sat(k.sub(k.mul(k.sub(base,y),1.1),k.mul(g,.7))),.75))
def planks(col,w=.24,axis='h',var=.35):
    # boards laid by position: along the wall whichever way it faces
    def f(k):
        x=k.xyz(0);y=k.xyz(1);z=k.xyz(2);nx=k.m('ABSOLUTE',k.nrm(0));u=k.add(k.mul(x,k.st(.5,.51,k.sub(1,nx))),k.mul(y,k.st(.5,.51,nx)))
        q=u if axis=='v' else z;l=z if axis=='v' else u
        t=k.m('DIVIDE',q,w);i=k.m('FLOOR',t);fr=k.sub(t,i);wn=k.n('TexWhiteNoise',noise_dimensions='1D');k.put(wn.inputs[1],i);r=wn.outputs[0]
        jo=k.m('FLOOR',k.add(k.m('DIVIDE',l,3.4),k.mul(r,7)));w2=k.n('TexWhiteNoise',noise_dimensions='2D');cb=k.n('CombineXYZ');k.put(cb.inputs[0],i);k.put(cb.inputs[1],jo);k.put(w2.inputs[0],cb.outputs[0]);r2=w2.outputs[0]
        cb2=k.n('CombineXYZ');k.put(cb2.inputs[0],k.mul(l,1.2));k.put(cb2.inputs[1],k.mul(q,26));k.put(cb2.inputs[2],k.mul(i,3.1));gr=k.n('TexNoise');k.put(gr.inputs['Vector'],cb2.outputs[0]);gr.inputs['Scale'].default_value=1;gr.inputs['Detail'].default_value=4;g=gr.outputs[0]
        C=lin(col);c=k.mix(k.tint(C,1-var),k.tint(C,1+var),r2);c=k.mix(c,k.tint(C,.45),k.mul(k.st(.5,.75,g),.55));c=k.mix(c,lin('#8b8474'),k.mul(k.st(.45,.75,k.noise(1.3,3)),.4))
        seam=k.mx(k.st(.94,.985,fr),k.st(.06,.015,fr));c=k.mix(c,lin('#120f0b'),k.mul(seam,.92));c=weather(k,c)
        e=k.edge(.03);c=k.mix(c,lin('#a39a86'),k.mul(e,.35))
        h=k.add(k.mul(seam,-.012),k.add(k.mul(g,.004),k.mul(r2,.006)));c,ro,h=snow(k,c,.88,h);return c,ro,0,h
    return f
def iron(col,run='y',rust=.5,camo=None):   # corrugated sheets, ribs run down the slope; x = along the ridge
    def f(k):
        x=k.xyz(0);z=k.xyz(2);y=k.xyz(1);rib=k.m('SINE',k.mul(x,TAU/.16))
        t=k.m('DIVIDE',x,.98);i=k.m('FLOOR',t);wn=k.n('TexWhiteNoise',noise_dimensions='2D');cb=k.n('CombineXYZ');k.put(cb.inputs[0],i);lap=k.m('FLOOR',k.m('DIVIDE',k.m('ABSOLUTE',k.sub(y,-2.2)),2.35));k.put(cb.inputs[1],lap);k.put(wn.inputs[0],cb.outputs[0]);r=wn.outputs[0]
        C=lin(col);c=k.mix(k.tint(C,.72),k.tint(C,1.22),r)
        if camo:
            a=k.st(.52,.55,k.noise(.55,2,off=4));b=k.st(.56,.59,k.noise(.6,2,off=11));c=k.mix(c,k.tint(lin(camo[0]),1),k.mul(a,.9));c=k.mix(c,lin(camo[1]),k.mul(b,.9))
        st=k.noise(5,4,sy=.16,sz=.16,off=2);c=k.mix(c,lin('#6b4128'),k.mul(k.mul(k.st(.52,.72,st),k.add(.45,k.mul(r,.6))),rust));c=k.mix(c,k.tint(C,1.5),k.mul(k.st(.58,.8,k.noise(9,3)),.25))
        fr=k.sub(t,i);sm=k.st(.05,.0,fr);c=k.mix(c,lin('#26231d'),k.mul(sm,.6));c=k.mix(c,lin('#2a251c'),k.mul(k.st(.3,-.9,rib),.42))
        c=k.mix(c,lin('#9a9a90'),k.mul(k.mul(k.edge(.04),k.st(.4,.6,k.noise(20,2))),.5))
        D=0
        if camo:
            cb=k.n('CombineXYZ');k.put(cb.inputs[1],k.add(k.mul(k.sub(x,3.8),1/3.4),.5));k.put(cb.inputs[0],k.add(k.mul(k.sub(k.mul(y,-1),2.2),1/3.4),.5));q=k.img('/tmp/star.png',cb.outputs[0]);D=k.mul(q.outputs[1],k.mul(k.st(.55,.75,k.nrm(2)),k.sub(1,k.mul(k.st(.5,.62,k.noise(7,4,off=6)),.6))));c=k.mix(c,lin('#d5d0be'),k.mul(D,.92))
        h=k.add(k.mul(rib,.016),k.mul(sm,-.01));c,ro,h2=snow(k,c,k.add(.5,k.mul(st,.4)),h);return c,ro,.12,h2
    return f
def solid(col,ro=.8,me=0,var=.25,sc=8,bump=.003,ed=None,sn=1,str_=(1,1,1)):
    def f(k):
        g=k.noise(sc,4,sx=str_[0],sy=str_[1],sz=str_[2]);C=lin(col);c=k.mix(k.tint(C,1-var),k.tint(C,1+var),k.st(.25,.75,g));c=weather(k,c,.5)
        if ed:c=k.mix(c,lin(ed),k.mul(k.mul(k.edge(.025),k.st(.4,.6,k.noise(14,3))),.7))
        c,r,h=snow(k,c,ro,k.mul(g,bump),sn);return c,r,me,h
    return f
def ground(k):
    x=k.xyz(0);y=k.xyz(1);r=k.m('SQRT',k.add(k.mul(x,x),k.mul(y,y)));g=k.noise(.9,5);g2=k.noise(6,5);c=k.mix(lin('#6b5638'),lin('#8f7a54'),k.st(.3,.7,g));c=k.mix(c,lin('#4b3c27'),k.mul(k.st(.5,.75,g2),.6))
    tr=k.mul(k.st(.55,.95,k.m('SINE',k.mul(k.add(y,k.mul(k.noise(.35,2),1.6)),4.1))),k.st(2,5,x));c=k.mix(c,lin('#3c301f'),k.mul(tr,.6));c=k.mix(c,lin('#2e2519'),k.mul(k.st(.15,.75,k.sub(1,k.ao(1.4))),.65))
    peb=k.st(.68,.74,k.noise(22,2));c=k.mix(c,lin('#a59a82'),k.mul(peb,.6));h=k.add(k.mul(g2,.05),k.add(k.mul(peb,.02),k.mul(tr,-.07)))
    if SNOW:
        s=k.mul(k.st(.40,.56,k.add(k.mul(k.noise(.5,5,off=3),.75),k.mul(r,.014))),k.sub(1,k.mul(tr,.7)));s=k.mul(s,k.st(.2,.7,k.ao(1.6)));c=k.mix(c,lin('#e6eaf0'),k.mul(s,.95));h=k.add(h,k.mul(s,.05))
    return c,.92,0,h
def glass(k):g=k.noise(2,2);return k.mix(lin('#1c2427'),lin('#4a5a60'),k.st(.3,.8,g)),k.add(.12,k.mul(k.st(.4,.8,k.noise(12,3)),.5)),0,0
def bags_(k):
    g=k.noise(70,2);g2=k.noise(4,3);c=k.mix(lin('#7d7050'),lin('#a89a74'),k.st(.3,.7,g2));c=k.mix(c,lin('#4b4230'),k.mul(k.st(.2,.8,k.sub(1,k.ao(.15))),.7));c,ro,h=snow(k,c,.96,k.mul(g,.006));return c,ro,0,h
bk.MDEF.update({'wall':planks('#5c4a35',.26,'v'),'wallb':planks('#665640',.22,'h'),'door':planks('#4f4a33',.2,'v',.25),'roof':iron('#5f6a48',rust=.45),'arch':iron('#59643f',rust=.3,camo=('#6f6a45','#3f4a30')),'roofb':iron('#5a6446',rust=.65),
 'beam':solid('#4b3d2b',.85,ed='#8f8168',sc=5,str_=(1,1,1)),'trimw':solid('#b9b09a',.75,var=.18,ed='#6d6148'),'glass':glass,'dark':lambda k:(lin('#0d0b08'),.95,0,0),'ground':ground,'crate':planks('#6f7044',.17,'h',.2),'olive':solid('#50563a',.65,.1,ed='#8d8a7a'),
 'metal':solid('#6f716c',.45,.6,ed='#b8b6ac'),'drum':solid('#5b6040',.55,.25,ed='#93765a',sc=6),'drumr':solid('#7a3a26',.6,.2,ed='#a68a74',sc=6),'bag':bags_,'rope':solid('#74664a',.95),'black':solid('#1f1f1d',.6,.3,sn=.7),'canvas':solid('#686b4c',.95,sc=14,bump=.006),'white':solid('#d8d2c0',.5),'paint_':solid('#7e4a32',.8),'trim':lambda k:(k.mix(lin('#cfcfcf'),lin('#ffffff'),k.noise(6,3)),.6,0,0)})
def post(a,b,r=.09,mat='beam',n=6):tube(mat,[a,b],r,n)
def sq(mat,a,b,w=.16):                       # squared timber between two points
    A,Q=Vector(a),Vector(b);d=(Q-A);L=d.length;rz=math.asin(max(-1,min(1,d.y/L)));ry=math.atan2(-d.z,d.x);c=(A+Q)/2;return box(mat,L,w,w,*c,ry,rz,b=.02 if w>=.16 else 0)
group('hq')
def wall(x0,x1,z,h,mat,s,cut=()):              # long wall at z, outward s
    box(mat,x1-x0,h,.14,(x0+x1)/2,h/2,z,b=0)
def window(x,y,z,w=1.0,h=1.25,ry=0,glow=False):
    with at(x,y,z,ry):
        box('glass',w,h,.04,0,0,.02,b=0)
        for e in(-1,1):box('trimw',.09,h+.18,.12,e*(w/2+.03),0,.06,b=.014);box('trimw',w+.3,.09 if e>0 else .12,.14 if e>0 else .2,0,e*(h/2+.05),.06 if e>0 else .09,b=.014)
        box('trimw',.045,h,.05,0,0,.055,b=0);
        for q in(-.17,.17):box('trimw',w,.04,.05,0,q*h,.055,b=0)
def hall(x,z,L,W,eave,H,wallm,roofm,door,dh,over,win,wn=1.0):
    hw=W/2;hl=L/2
    with at(x,0,z):
        for s in(-1,1):
            box(wallm,L,eave,.14,0,eave/2,hw*s,b=0);sq('beam',(-hl,.12,(hw+.05)*s),(hl,.12,(hw+.05)*s),.24);sq('beam',(-hl,eave-.05,(hw+.06)*s),(hl,eave-.05,(hw+.06)*s),.18)
            n=int(L/1.85)
            for i in range(n+1):sq('beam',(-hl+i*L/n,0,(hw+.08)*s),(-hl+i*L/n,eave,(hw+.08)*s),.17)
            if win:
                for i in range(n):
                    if (i%win)!=win-1:
                        with at(-hl+(i+.5)*L/n,eave*.56,(hw+.07)*s,0 if s>0 else math.pi):window(0,0,0,wn,wn*1.2)
        for e in(-1,1):                             # gable ends
            P=[(-hw,0),(-hw,eave),(0,H),(hw,eave),(hw,0)]
            if e>0 and door:P=[(-hw,0),(-hw,eave),(0,H),(hw,eave),(hw,0),(door/2,0),(door/2,dh),(-door/2,dh),(-door/2,0)]
            V=[(hl*e-.07,y,q) for q,y in P]+[(hl*e+.07,y,q) for q,y in P];n=len(P)
            tri=[(0,1,2,3,4)] if n==5 else [(0,1,7,8),(1,2,7),(2,6,7),(2,3,6),(3,4,5,6)]
            mk('gable',V,[f for f in tri]+[tuple(i+n for i in f) for f in tri]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],wallm)
            for s in(-1,1):sq('beam',(hl*e+.09*e,eave,hw*s),(hl*e+.09*e,H,0),.16);sq('beam',(hl*e+.07*e,0,hw*s),(hl*e+.07*e,eave,hw*s),.2)
            sq('beam',(hl*e+.09*e,eave,-hw),(hl*e+.09*e,eave,hw),.16)
        if door:
            box('dark',L*.7,.03,door,hl-L*.35,.05,0,b=0);box('dark',.05,dh,door,hl-1.6,dh/2,0,b=0)
            for s in(-1,1):
                sq('beam',(hl+.1,0,s*(door/2+.1)),(hl+.1,dh+.1,s*(door/2+.1)),.2)
                with at(hl+.17,0,s*(door/2+.12)*1.0,0):
                    box('door',.09,dh-.1,door/2-.06,.03,dh/2,s*(door/4),b=.02)                          # slid open along the wall
                    for q in(.25,dh-.45):box('beam',.06,.16,door/2-.06,.10,q,s*(door/4),b=.015)
                    sq('beam',(.10,.35,s*.12),(.10,dh-.5,s*(door/2-.18)),.13)
            box('metal',.08,.1,door*2+.2,hl+.18,dh+.02,0,b=.015);box('beam',.2,.28,door+.5,hl+.1,dh+.18,0,b=.02)
        # roof: two sheets with a thickness, ridge cap, rafters' tails
        ov=over;sl=(H-eave)/hw;y0=eave-sl*ov
        for s in(-1,1):
            nu=8 if 1 else 1
            def rf(u,v,s=s):
                X=-hl-ov+u*(L+2*ov);t=v;sag=.03*abs(math.sin(u*math.pi*5+s))*t+.03;return (X,H+.12-(H+.0-y0)*t+sag,(hw+ov)*t*s)
            grid(roofm,rf,14,3,40,.05)
            for i in range(int(L/1.2)+1):
                X=-hl-ov+.3+i*(L+2*ov-.6)/int(L/1.2);sq('beam',(X,y0-.07,(hw+ov-.05)*s),(X,eave-.06,(hw-.1)*s),.1)
            for e in(-1,1):sq('beam',(e*(hl+ov-.03),y0+.02,(hw+ov)*s),(e*(hl+ov-.03),H+.05,0),.14)
        for q0,q1 in(([(-hl-ov-.02,-hl+1.2),(hl-1.2,hl+ov+.02)]) if win==4 else [(-hl-ov-.02,hl+ov+.02)]):tube('metal',[(q0,H+.17,0),(q1,H+.17,0)],.10,8)
hall(-.6,2.2,19,10,3.1,5.9,'wall','roof',4.6,3.2,.8,4)
hall(-1.4,-7.4,17,5.6,2.4,4.3,'wallb','roofb',3,2.2,.5,3,.8)
# arched roof light
L=16.5
def arch(u,v):a=(v-.5)*2.5;return(-L/2-.6+u*L,4.72+math.cos(a)*2.58,2.2+math.sin(a)*3.12)
grid('arch',arch,16,14,50,.05)
for e in(-1,1):
    X=-.6+e*(L/2-.12);P=[(2.2+math.sin((j/12-.5)*2.5)*3.0,4.72+math.cos((j/12-.5)*2.5)*2.5) for j in range(13)];P+=[(4.9,4.4),(2.2,5.6),(-.5,4.4)];n=len(P)
    V=[(X-.05,y,z) for z,y in P]+[(X+.05,y,z) for z,y in P];mk('end',V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],'wallb')
    with at(X+.06*e,6.42,2.2,math.pi/2*e):window(0,0,0,1.5,.7)
for s in(-1,1):
    box('wallb',L-.4,.75,.1,-.6,5.36,2.2+2.94*s,b=0)
    for i in range(9):
        with at(-8+i*1.85,5.38,2.2+3.0*s,0 if s>0 else math.pi):box('glass',1.3,.46,.04,0,0,.02,b=0);box('trimw',1.44,.07,.08,0,.26,.03,b=0);box('trimw',1.44,.07,.10,0,-.26,.03,b=0);box('trimw',.07,.5,.08,-.7,0,.03,b=0);box('trimw',.07,.5,.08,.7,0,.03,b=0)
for x in(-6.8,-2.2):
    with at(x,7.28,2.2):box('trimw',1.7,.14,1.2,0,.04,0,b=.03);box('glass',1.45,.04,.95,0,.12,0,b=0);box('trimw',.05,.05,.95,0,.15,0,b=0);box('trimw',1.45,.05,.05,0,.15,0,b=0)
for x in(-4.5,.6):lathe('metal',(x,7.24,2.2),'y',[(0,.22),(.38,.22),(.40,.42),(.52,.38),(.66,.0)],12)
# stove pipe, telephone wires, aerial
tube('metal',[(-6.5,3.4,-5.6),(-6.5,5.3,-5.6)],.11,8);lathe('metal',(-6.5,5.3,-5.6),'y',[(0,.2),(.08,.2),(.2,0)],8)
# watchtower
TX,TZ,TH=-7.8,-7.4,7.6
def tp(a,b,t):w=1.55+(1.25-1.55)*t;return(TX+w*a,TH*t,TZ+w*b)
for a in(-1,1):
    for b_ in(-1,1):sq('beam',tp(a,b_,0),tp(a,b_,1),.22)
for i in range(4):
    t,u=i/4+.02,(i+1)/4
    for a,b_,c_,d_ in((-1,-1,1,-1),(1,-1,1,1),(1,1,-1,1),(-1,1,-1,-1)):sq('beam',tp(a,b_,t),tp(c_,d_,u),.1);sq('beam',tp(c_,d_,t),tp(a,b_,u),.1);sq('beam',tp(a,b_,u),tp(c_,d_,u),.14)
with at(TX,TH,TZ):
    box('wallb',3.7,.14,3.7,0,.05,0,b=.02)
    for s in(-1,1):box('wallb',3.6,1.0,.1,0,.62,1.75*s,b=.015);box('wallb',.1,1.0,3.5,1.75*s,.62,0,b=.015);box('beam',3.8,.1,.18,0,1.16,1.75*s,b=.02);box('beam',.18,.1,3.8,1.75*s,1.16,0,b=.02)
    for a in(-1,1):
        for b_ in(-1,1):sq('beam',(1.68*a,.1,1.68*b_),(1.68*a,2.4,1.68*b_),.15)
    V=[(-2.35,2.35,-2.35),(2.35,2.35,-2.35),(2.35,2.35,2.35),(-2.35,2.35,2.35),(0,3.75,0)];mk('cap',V,[(0,1,2,3),(0,4,1),(1,4,2),(2,4,3),(3,4,0)],'wallb');
    lathe('metal',(1.2,1.25,1.3),'y',[(0,.05),(.25,.05)],6)
    with at(1.2,1.62,1.3,-.7,-.25):lathe('olive',(0,0,0),'x',[(-.28,.0),(-.25,.16),(-.1,.24),(.18,.27),(.18,.24)],14);lathe('white',(0,0,0),'x',[(.15,.24),(.16,0)],14)
    for i in range(12):box('beam',.05,.05,.5,-1.95-.0,-7.3+i*.62,-.3,b=0)
    for s in(-1,1):sq('beam',(-1.95,-7.5,-.3+.27*s),(-1.95,1.3,-.3+.27*s),.07)
post((-9.6,0,-5),(-9.6,14.4,-5),.075,'white',8);lathe('metal',(-9.6,14.4,-5),'y',[(0,.05),(.05,.12),(.14,.12),(.2,0)],8)
def pole(x,z,h,ry=0):
    with at(x,0,z,ry):
        tube('beam',[(0,0,0),(0,h,0)],[.13,.1],8);box('beam',.1,.12,1.3,0,h-.4,0,b=.015)
        for s in(-1,1):
            for q in(.28,.56):lathe('white',(0,h-.34,q*s),'y',[(0,.045),(.06,.05),(.12,.03),(.13,0)],6)
        tube('black',[(0,h-.9,0),(.6,h-.55,0),(1.05,h-.55,0)],.03,5);lathe('olive',(1.05,h-.72,0),'y',[(0,.28),(.05,.2),(.14,.06),(.18,0)],12)
pole(9.8,-7.4,6.4,2.6);pole(-11,6.8,5.8,.5)
def crate(x,y,z,l=1.1,h=.6,w=.7,ry=0,mat='crate'):
    with at(x,y,z,ry):
        box(mat,l,h,w,0,h/2,0,b=.02)
        for e in(-.36,.36):box('beam',.09,h+.03,w+.05,l*e,h/2,0,b=.012)
        for s in(-1,1):tube('rope',[(-.12,h*.6,(w/2+.02)*s),(0,h*.48,(w/2+.05)*s),(.12,h*.6,(w/2+.02)*s)],.018,4)
for a in((9.4,0,4.8),(9.5,0,5.75,1.1,.6,.7,.1),(9.4,.6,5.2,1.1,.6,.7,.35),(10.6,0,5.1,1.2,.7,.8,-.2),(1.4,0,8.6),(2.6,0,8.8,1.1,.6,.7,.12),(1.9,.6,8.7,1.1,.55,.7,-.2),(3.9,0,8.7,.8,.5,.6,.5),(8.7,0,-3.1,1.4,.8,.9,.2),(8.6,.8,-3.1,1.1,.5,.7,-.1)):crate(*a)
def drum(x,z,y=0,mat='drum',lie=None):
    P=[(0,.27),(.015,.29),(.28,.29),(.295,.305),(.31,.29),(.57,.29),(.585,.305),(.60,.29),(.865,.29),(.88,.28),(.85,.26),(.85,0)]
    with at(x,y,z,*(lie or(0,0,0))):lathe(mat,(0,0,0),'y',P,11)
for i,(x,z) in enumerate(((-2,8.2),(-1.33,8.3),(-2.7,8.35),(-1.7,8.85),(-2.4,8.95),(-3.3,8.8))):drum(x,z,0,'drumr' if i%3 else 'drum')
drum(-3.9,9.5,.3,'drumr',(.4,0,math.pi/2))
def sandbag(x,y,z,ry,sd):
    with at(x,y,z,ry,0,0):
        def f(u,v):
            a=u*TAU;b=(v-.5)*math.pi;q=lambda t,p:math.copysign(abs(t)**p,t);cx=q(math.cos(b),.55);return(.34*cx*q(math.cos(a),.7),.11+.11*math.sin(b)*(1+.12*math.cos(a*2+sd)),.19*cx*q(math.sin(a),.7))
        grid('bag',f,7,4,80)
k_=0
for row in range(4):                                  # sandbag post by the gate
    n=9-(row>2)*2
    for i in range(n):a=-1.15+(i+.5*(row%2))*2.3/8;sandbag(11.2+1.9*math.cos(a)-1.0,row*.19,1.9+2.3*math.sin(a)+4.6*0,-a+math.pi/2,k_);k_+=1
# sawhorse, map table under canvas awning, bicycle-less notice board
with at(7.3,0,-3.3):
    pass
box('canvas',3.0,.05,2.4,3.4,2.35,8.35,rx=.12,b=0)
for x in(2.0,4.8):post((x,0,9.5),(x,2.25,9.5),.05)
with at(10.9,0,-4.6,.5):
    for s in(-1,1):post((0,0,.8*s),(0,2.0,.8*s),.06)
    box('wallb',.07,.9,1.7,0,1.45,0,b=.015);box('trimw',.02,.35,.5,.045,1.55,-.4,b=0);box('trimw',.02,.4,.35,.045,1.45,.3,b=0)
# ground pad, broken rim
def pad(u,v):
    a=u*TAU;q=1+math.sin(a*3)*.06+math.sin(a*7+1)*.04+math.sin(a*13)*.02;r=v**.8;x=13.2*r*q*math.cos(a);z=12.4*r*q*math.sin(a);return(x+.6,.055*(1-v**6),z)
grid('ground',pad,40,5,80)
group('trim')
def rim(P,r=.1):tube('trim',P,r,6)
for e in(0,1):rim([(arch(e,j/10)[0],arch(e,j/10)[1]+.03,arch(e,j/10)[2]) for j in range(11)])
with at(TX,TH,TZ):
    for s in(-1,1):box('trim',4.8,.13,.13,0,2.36,2.36*s,b=.02);box('trim',.13,.13,4.8,2.36*s,2.36,0,b=.02)
G={n:join(n) for n in list(GR)};print('TRIS',{n:tris(o) for n,o in G.items()})
if 'look' in sys.argv:
    bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.01));bpy.context.object.data.materials.append(MAT('ground'))
    view('/tmp/blt/hq_%s.png'%sys.argv[-1],(26,24,28),(0,2.6,-.5),(1500,1000),36,20);view('/tmp/blt/hq2_%s.png'%sys.argv[-1],(15,5,11),(2,3,1),(1500,1000),50,20);sys.exit()
P=list(G.values());out='/home/claude/blender/out/hq'+('_snow' if SNOW else '')
unwrap(P,.0015,{'trim':.4})
bake(P,2048,out,3.0,5,40)
export(out+'.glb',P,gmat(out));print('glb',os.path.getsize(out+'.glb'))

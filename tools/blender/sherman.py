import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import bk
from PIL import Image,ImageDraw,ImageFont
FAST='fast' in sys.argv
reset()
# ---- markings
def star(path,S=512):
    im=Image.new('RGBA',(S,S),(255,255,255,0));d=ImageDraw.Draw(im);c=S/2;R=S*.48
    P=[(c+math.sin(i*TAU/10)*(R if i%2==0 else R*.385),c-math.cos(i*TAU/10)*(R if i%2==0 else R*.385)) for i in range(10)];d.polygon(P,fill=(255,255,255,255));im.save(path)
star('/tmp/star.png')
im=Image.new('RGBA',(1024,160),(255,255,255,0));ImageDraw.Draw(im).text((10,20),'USA 3067241',font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',110),fill=(255,255,255,255));im.save('/tmp/ser.png')
def decal(k,path,c,sx,sy,plane,flip):         # plane 'side' (x,y) or 'top' (x,z); c in game coords
    x,y,z=k.xyz(0),k.xyz(2),k.mul(k.xyz(1),-1);cb=k.n('CombineXYZ')
    u=k.add(k.mul(k.sub(x,c[0]),flip/sx),.5);v=k.add(k.mul(k.sub(y,c[1]) if plane=='side' else k.sub(z,c[2]),1/sy),.5)
    if plane=='top':u,v=v,u
    k.put(cb.inputs[0],u);k.put(cb.inputs[1],v);im=k.img_(path,cb.outputs[0])
    if plane=='side':mask=k.st(.35,.55,k.mul(k.nrm(1),-1 if c[2]>0 else 1));far=k.st(0,.02,k.mul(z,1 if c[2]>0 else -1))
    else:mask=k.st(.6,.8,k.nrm(2));far=1
    return k.mul(k.mul(im,mask),far)
def img_(s,path,vec):
    q=s.img(path,vec);return q.outputs[1]
N.img_=img_
OD=lin('#5d5c38');DUST=lin('#8d7a55');MUD=lin('#4a3d2a')
def paint(dec=True,cast=1,tone=1,mudh=1.0):
    def f(k):
        g1=k.noise(1.5);g2=k.noise(8,4);g4=k.noise(42,3);y=k.xyz(2);up=k.st(.35,.95,k.nrm(2))
        sk=k.noise(16,3,sz=.06,off=3);ca=k.sub(1,k.ao(.14));cw=k.sub(1,k.ao(.5));e=k.edge(.022)
        c=k.mix(k.tint(OD,.82*tone),k.tint(OD,1.2*tone),k.st(.25,.75,g1));c=k.mix(c,k.tint(lin('#77754f'),tone),k.mul(up,k.mul(.45,g1)))
        if dec:
            D=0
            for a in dec:D=k.mx(D,decal(k,*a))
            wear=k.sub(1,k.mul(k.st(.52,.66,g4),.75));c=k.mix(c,lin('#d9d5c4'),k.mul(k.mul(D,wear),.92))
        c=k.mix(c,k.tint(OD,.45),k.mul(k.mul(k.st(.55,.8,sk),k.sub(1,up)),.5))                       # rain streaks
        c=k.mix(c,DUST,k.mul(k.mul(k.st(.55,.75,k.noise(13,3,sz=.05,off=9)),k.sub(1,up)),.25))
        c=k.mix(c,lin('#23201a'),k.mul(k.st(.25,.8,ca),.72))                                           # grime in the corners
        c=k.mix(c,DUST,k.mul(k.mul(k.st(.12,.6,cw),k.st(.35,.65,g2)),.4))
        ch=k.mul(k.st(.12,.5,e),k.st(.46,.6,k.add(k.mul(g4,.6),k.mul(g2,.4))));c=k.mix(c,lin('#8f8b78'),k.mul(e,.35));c=k.mix(c,lin('#3a332b'),k.mul(ch,.85))   # chipped edges
        spots=k.st(.7,.74,k.noise(30,2,off=5));c=k.mix(c,lin('#4b3324'),k.mul(spots,.55))
        low=k.sat(k.sub(k.mul(k.sub(mudh,y),1.6),k.mul(k.sub(g2,.45),1.8)));c=k.mix(c,DUST,k.mul(low,.62))
        wet=k.sat(k.sub(k.mul(k.sub(mudh*.62,y),2.6),k.mul(k.sub(g2,.4),3)));c=k.mix(c,MUD,k.mul(wet,.8))
        ro=k.sat(k.add(k.add(.6,k.mul(g2,.16)),k.sub(k.mul(low,.2),k.mul(ch,.15))))
        h=k.add(k.add(k.mul(g4,.0016*cast),k.mul(k.noise(95,2),.0009*cast)),k.add(k.mul(wet,.006),k.mul(ch,-.0012)))
        return c,ro,k.mul(ch,.55),h
    return f
def plain(col,ro,me=0,var=.35,bump=.001,dust=.35,wear=None,sc=20,mudh=1.0,stretch=(1,1,1)):
    def f(k):
        g=k.noise(sc,4,sx=stretch[0],sy=stretch[1],sz=stretch[2]);g2=k.noise(7,3);y=k.xyz(2);ca=k.sub(1,k.ao(.12));C=lin(col)
        c=k.mix(k.tint(C,1-var),k.tint(C,1+var),k.st(.25,.75,g));c=k.mix(c,lin('#1d1914'),k.mul(k.st(.25,.85,ca),.7));c=k.mix(c,DUST,k.mul(k.mul(k.st(.3,.7,g2),k.add(.35,k.st(.2,.9,k.nrm(2)))),dust))
        r,m=ro,me
        if wear:e=k.mul(k.edge(.012),k.st(.35,.6,g));c=k.mix(c,lin(wear),k.mul(e,.8));r=k.sub(ro,k.mul(e,.3));m=k.mx(me,k.mul(e,.75))
        low=k.sat(k.sub(k.mul(k.sub(mudh*.75,y),1.5),k.mul(g2,1.1)));c=k.mix(c,MUD,k.mul(low,.75))
        return c,r,m,k.add(k.mul(g,bump),k.mul(low,.004))
    return f
SIDE=[('/tmp/star.png',(-1.6,1.47,1),.5,.5,'side',1),('/tmp/star.png',(-1.6,1.47,-1),.5,.5,'side',-1),('/tmp/ser.png',(-.55,1.47,1),.95,.148,'side',1),('/tmp/ser.png',(-.55,1.47,-1),.95,.148,'side',-1)]
TOP=[('/tmp/star.png',(-1.62,1.9,0),.8,.8,'top',1)]
TS=[('/tmp/star.png',(-.12,2.25,1),.42,.42,'side',1),('/tmp/star.png',(.28,2.25,-1),.42,.42,'side',-1)]
bk.MDEF.update({'hull':paint(SIDE),'deck':paint(TOP,.5),'tur':paint(TS,1.2,mudh=.2),'paint':paint(False,.6),'tpaint':paint(False,.4,mudh=.2),'run':paint(False,.8,.82,1.25),
 'rubber':plain('#2b2a28',.9,dust=.7,bump=.003,mudh=1.2),'track':plain('#3a3733',.72,.25,wear='#a5a19a',dust=.6,bump=.003,mudh=.9),'steel':plain('#4a4a48',.5,.7,wear='#b9b6ae',dust=.25),
 'dark':plain('#1b1b19',.8,dust=.2),'glass':plain('#39464c',.15,dust=.1,bump=0),'wood':plain('#6e5a40',.8,sc=9,stretch=(1,8,8),dust=.25,bump=.002),'canvas':plain('#8a7d58',.95,sc=26,dust=.3,bump=.004,var=.25),
 'green':plain('#4f5832',.75,dust=.3,wear='#77746a'),'rust':plain('#5a3a28',.92,var=.5,dust=.3),'red':plain('#8c2318',.4,dust=.1),'strap':plain('#5b5038',.95,dust=.2),'tan':plain('#a39768',.95,sc=22,bump=.004,dust=.2)})
q=.6 if FAST else 1
# ================= hull =================
group('hull')
HX=[-2.66,-2.55,-2.2,-1.6,-.9,.9,1.25,1.5,1.8,2.1,2.3,2.46,2.55];HT=[1.68,1.80,1.86,1.91,1.95,1.95,1.925,1.855,1.70,1.51,1.37,1.25,1.17];HW=[1.18,1.27,1.31,1.315,1.315,1.315,1.31,1.30,1.28,1.25,1.21,1.14,1.02]
def hullf(X,Y,Z):
    T=np.interp(X,HX,HT);W=np.interp(X,HX,HW);b=1.15;p=4.6;yy=np.maximum(Y-b,0)/np.maximum(T-b,.02);zz=np.abs(Z)/W
    d=((yy**p+zz**p)**(1/p)-1)*np.minimum(T-b,W)*.9;d=smax(d,b-Y,.03);d=smax(d,X-2.52,.12);d=smax(d,-2.63-X,.10)
    for s in(-1,1):
        h=rbox(X,Y,Z,(1.42,1.74,.5*s),(.42,.235,.265),.10);d=smin(d,h,.09)                              # drivers' hoods
    d=smin(d,ellip(X,Y,Z,(1.98,1.56,.5),(.25,.17,.22)),.10)                                             # bow gun bulge
    d=smin(d,ellip(X,Y,Z,(1.62,1.82,0),(.2,.1,.17)),.06)
    for s in(-1,1):d=smin(d,ellip(X,Y,Z,(-1.02,1.955,.95*s),(.16,.05,.16)),.05)
    return d
cast('hull',hullf,(-2.7,1.1,-1.34),(2.62,2.02,1.34),int(2100*q),.02,'uhull')
def nosef(X,Y,Z):
    a=cyl(X,Y,Z,2.22,.88,.415,-.875,.875);b=rbox(X,Y,Z,(1.95,.87,0),(.35,.385,.875),.03);d=smin(a,b,.05);d=smin(d,rbox(X,Y,Z,(2.36,1.16,0),(.16,.085,.875),.04),.07)
    d=smin(d,ellip(X,Y,Z,(2.45,.86,0),(.2,.33,.42)),.12)
    for s in(-1,1):d=smin(d,cyl(X,Y,Z*s,2.28,.80,.37,.8,.93),.04)
    return d
cast('paint',nosef,(1.55,.42,-.97),(2.72,1.30,.97),int(700*q),.018,'nose')
prism('paint',[(-2.42,.52),(1.9,.47),(2,1.17),(-2.52,1.17)],-.86,.86,.02)
for z,sz in((0,1.72),):box('paint',.1,.04,sz,2.42,1.255,0,rz=-.62,b=.01)
for i in range(14):lathe('paint',(2.45,1.262,-.8+i*1.6/13),'y',[(-.01,.024),(.014,.024),(.018,.014),(.018,0)],6)
def hullside():
    # towing shackles
    for y in(.62,):
        for e in(-.05,.05):prism('paint',[(2.42,y-.08),(2.66,y-.04),(2.7,y+.02),(2.66,y+.07),(2.4,y+.12)],.5+e-.015,.5+e+.015,.006)
        tube('steel',[(2.665,y+.03,.425),(2.70,y-.05,.425),(2.72,y-.13,.45),(2.725,y-.165,.5),(2.72,y-.13,.55),(2.70,y-.05,.575),(2.665,y+.03,.575)],.02,5)
    lathe('steel',(2.66,.65,.41),'z',[(0,.028),(.19,.028)],7)
    # fenders over the sprockets
    def fen(u,v):
        L=[(1.72,1.205),(2.2,1.205),(2.42,1.17),(2.6,1.08),(2.70,.97)];t=u*4;i=min(3,int(t));f_=t-i;return(L[i][0]*(1-f_)+L[i+1][0]*f_,L[i][1]*(1-f_)+L[i+1][1]*f_,.86+v*.47)
    grid('paint',fen,8,1,thick=.02);prism('paint',[(1.72,1.2),(1.72,1.1),(2.3,1.1),(2.6,1.0),(2.70,.97),(2.6,1.08),(2.42,1.17),(2.2,1.2)],1.31,1.325,0)
    # headlight and brush guard
    X,Y,Z=1.98,1.70,.93
    lathe('paint',(X,Y,Z),'x',[(-.10,.02),(-.07,.07),(-.01,.092),(.05,.092),(.05,.08)],14);lathe('glass',(X,Y,Z),'x',[(.045,.08),(.06,.05),(.065,0)],14);lathe('steel',(X-.02,Y-.14,Z),'y',[(0,.02),(.08,.02)],6)
    for e in(-.12,.12):tube('paint',[(X-.10+.24*(1-math.cos(a))/2*1.1,Y-.02+.17*math.sin(a)-.16*max(0,(a-1.6))/1.5,Z+e) for a in np.linspace(.1,3.05,6)],.012,4)
    tube('paint',[(X+.03,Y+.15,Z-.12),(X+.03,Y+.165,Z),(X+.03,Y+.15,Z+.12)],.012,4)
    # hatches: oval lid, hinge, handle and periscope
    with at(1.30,1.965,.52,rx=0):
        lathe('hull',(0,0,0),'y',[(0,.235),(.028,.232),(.046,.20),(.052,0)],20);box('paint',.11,.05,.26,-.24,.015,0,b=.012);tube('steel',[(-.08,.045,.06),(-.08,.095,.06),(.08,.095,.06),(.08,.045,.06)],.011,5)
        lathe('paint',(.02,.04,-.09),'y',[(0,.075),(.03,.072),(.03,0)],12);box('dark',.07,.09,.15,.03,.09,-.09,b=.01);box('glass',.012,.05,.12,.068,.10,-.09,b=0)
    # drivers' direct vision covers, lifting eyes, grab rails
    box('paint',.04,.10,.25,1.845,1.80,.5,b=.014);box('dark',.012,.018,.16,1.868,1.815,.5,b=0)
    tube('paint',[(1.62,1.83,.98),(1.70,1.90,.98),(1.78,1.88,.98),(1.80,1.74,.98)],.02,6);tube('paint',[(-2.45,1.8,.9),(-2.42,1.9,.9),(-2.32,1.92,.9),(-2.28,1.82,.9)],.02,6)
    # fuel caps
    for x in(-1.02,-2.05):lathe('paint',(x,1.955 if x>-1.5 else 1.87,.95),'y',[(0,.125),(.035,.12),(.05,.09),(.05,0)],16);box('steel',.16,.02,.03,x,1.955+.055 if x>-1.5 else 1.93,.95,ry=.5,b=.005)
    # rear: tail lamp with guard, exhaust, idler mount
    box('paint',.05,.07,.10,-2.65,1.58,1.0);lathe('red',(-2.675,1.58,1.0),'x',[(0,.028),(-.012,.02),(-.012,0)],10)
    tube('paint',[(-2.62,1.68,.9),(-2.74,1.67,.9),(-2.75,1.5,.9),(-2.62,1.48,.9)],.012,5);tube('paint',[(-2.62,1.68,1.1),(-2.74,1.67,1.1),(-2.75,1.5,1.1),(-2.62,1.48,1.1)],.012,5)
    tube('rust',[(-2.4,1.04,.34),(-2.58,1.04,.34),(-2.68,.98,.34),(-2.73,.9,.34)],[.06,.06,.062,.066],12);lathe('dark',(-2.728,.905,.34),'x',[(-.012,.05),(-.012,0)],10)
    box('paint',.06,.44,.42,-2.52,.88,.62,b=.02);
    for yy in(.72,1.04):
        for zz in(.46,.78):lathe('paint',(-2.55,yy,zz),'x',[(0,.022),(-.016,.022),(-.016,0)],6)
    box('run',.36,.2,.12,-2.28,.7,.88,b=.03)
    # inner sponson floor
sides(hullside)
lathe('steel',(-2.55,.68,0),'x',[(0,.1),(-.04,.1),(-.04,.05),(-.12,.05),(-.12,0)],12);tube('steel',[(-2.66,.76,0),(-2.76,.76,0),(-2.8,.68,0),(-2.76,.6,0),(-2.66,.6,0)],.03,7)
# bow machine gun, siren, antenna base
lathe('hull',(2.12,1.565,.5),'x',[(-.05,.13),(.02,.12),(.075,.085),(.10,.045),(.10,0)],16);lathe('steel',(2.2,1.57,.5),'x',[(0,.026),(.30,.026),(.30,.013),(.40,.013),(.40,0)],8)
for i in range(4):lathe('dark',(2.25+i*.06,1.57,.5),'x',[(0,.0275),(.022,.0275)],8)
lathe('green',(2.02,1.66,-.62),'x',[(-.1,.0),(-.1,.05),(-.02,.075),(.05,.055),(.07,.085),(.10,.085),(.10,0)],12)
lathe('dark',(1.62,1.86,.98),'y',[(-.04,.05),(.05,.045),(.08,.02),(.16,.018),(.16,0)],9)
lathe('paint',(1.62,1.905,0),'y',[(-.04,.15),(.0,.145),(.012,.10),(.03,.10),(.05,.07),(.055,0)],16)
# engine deck: plate, louvred doors, bolts
with at(-1.78,1.875,0,rz=.055):
    box('deck',1.52,.03,1.62,0,0,0,b=.008)
    for s in(-1,1):
        box('dark',1.16,.012,.60,-.08,.012,.40*s,b=0)
        for i in range(13):
            with at(-.62+i*.0905,.034,.40*s,rz=.55):box('deck',.075,.012,.60,0,0,0,b=.003)
        for e in(-.32,.32):box('deck',1.22,.045,.035,-.08,.03,.40*s+e*1.0,b=.006)
        for x in(-.68,.52):box('deck',.035,.045,.66,x,.03,.40*s,b=.006)
        for x in(-.45,.3):box('paint',.12,.03,.07,x,.05,.74*s,b=.008)
        tube('steel',[(-.2,.05,.09*s),(-.2,.10,.09*s),(.02,.10,.09*s),(.02,.05,.09*s)],.011,5)
    for i in range(9):
        for s in(-1,1):lathe('paint',(-.68+i*.17,.012,.785*s),'y',[(0,.016),(.012,.013),(.012,0)],6)
# splash strip in front of the turret, tools, cable, stowage
tube('paint',[(1.02+.10*math.cos(a),1.955,1.0*math.sin(a)) for a in np.linspace(-1.1,1.1,9)],.018,5)
def handle(a,b,r=.018):tube('wood',[a,b],r,7)
handle((-1.0,1.935,1.10),(.05,1.965,1.10));box('steel',.30,.02,.2,-1.17,1.945,1.10,b=.006)                             # shovel
for x in(-.85,-.1):box('strap',.04,.03,.10,x,1.965,1.10,b=.004)
handle((-.75,1.96,-1.12),(.15,1.965,-1.12));prism('steel',[(.12,1.93),(.24,1.90),(.28,2.0),(.12,1.995)],-1.15,-1.09,.008)           # axe
tube('steel',[(-2.2,1.80,-1.21),(-1.5,1.86,-1.23),(-.6,1.89,-1.225),(.4,1.89,-1.225),(1.1,1.87,-1.22),(1.45,1.78,-1.2)],.02,7)
tube('steel',[(-2.5,1.83,.55),(-2.5,1.835,-.5)],.022,6)
def bag(x,y,z,l,h,w,ry=0,mat='canvas',sd=1):
    with at(x,y,z,ry):
        def f(X,Y,Z):return rbox(X,Y,Z,(0,h/2,0),(l/2,h/2,w/2),min(h,w)*.36)+.012*np.sin(X*23+sd)*np.cos(Z*19+Y*11)-.02*np.exp(-((X-l*.25)/.025)**2)*-1*.6+.012*np.exp(-((X+l*.25)/.025)**2)
        cast(mat,f,(-l/2-.05,-.05,-w/2-.05),(l/2+.05,h+.06,w/2+.05),130,.022,'bag')
        for e in(-.25,.25):
            r=[(l*e,h*.1,-w/2+.012),(l*e,h*.55,-w/2),(l*e,h*.93,-w/2+.05),(l*e,h-.002,-w*.2),(l*e,h-.002,w*.2),(l*e,h*.93,w/2-.05),(l*e,h*.55,w/2),(l*e,h*.1,w/2-.012)];tube('strap',r,.012,4)
bag(-2.36,1.90,-.35,.34,.26,.95,0,'canvas',2);bag(-2.33,1.88,.55,.30,.24,.62,.05,'tan',5);bag(-2.30,2.12,-.28,.26,.2,.6,-.06,'green',8)
with at(-2.40,1.86,1.0):
    box('green',.17,.46,.34,0,.24,0,b=.035,seg=2);box('green',.176,.30,.03,0,.24,0,rx=.7,b=.004);box('green',.176,.30,.03,0,.24,0,rx=-.7,b=.004);tube('green',[(0,.46,-.1),(0,.52,-.09),(0,.52,.09),(0,.46,.1)],.014,5);lathe('steel',(0,.46,.13),'y',[(0,.035),(.045,.035),(.045,0)],8)
# spare track links on the bow plate
# ================= turret (built in place, pivot .1,1.94,0) =================
group('turret');MX.append(Matrix.Translation((.1,1.94,0)))
def turf(X,Y,Z):
    y=np.clip(Y/.80,0,1);s=np.power(np.clip(1-y**3.6,0,1),1/2.6)*(1+.035*np.sin(np.clip(Y/.4,0,1)*math.pi)-.02)
    cx=-.02;a=np.where(X>cx,.98,1.0);r=(np.abs((X-cx)/a)**2.25+np.abs(Z/.99)**2.25)**(1/2.25);d=(r-np.maximum(s,.0))*.72;d=np.where(Y>.0,np.maximum(d,(Y-.80)*.9),d)
    d=smin(d,rbox(X,Y,Z,(-.98,.42,0),(.50,.245,.63),.20),.17)
    d=smin(d,rbox(X,Y,Z,(.72,.38,0),(.27,.31,.52),.09),.10)
    d=smin(d,cyl(Z,X,Y,.40,-.32,.33,.6,.80),.05)
    d=smin(d,ellip(X,Y,Z,(-.78,.70,-.1),(.2,.10,.2)),.05)
    d=smin(d,rbox(X,Y,Z,(-.42,.42,-.93),(.15,.13,.05),.04),.05)
    return smax(d,-Y,.02)
cast('tur',turf,(-1.55,-.03,-1.1),(1.06,.92,1.1),int(2300*q),.018,'tcast')
lathe('tpaint',(0,-.035,0),'y',[(0,.97),(.05,.97)],32)
def manf(X,Y,Z):
    a=np.sqrt((X-.62)**2+(Y-.37)**2);d=np.maximum(np.abs(a-.50)-.045,np.abs(Z)-.55);d=np.maximum(d,.78-X);d=smax(d,np.abs(Y-.37)-.30,.06)
    r=np.interp(X,[1.05,1.12,1.3,1.42],[.24,.21,.135,.115]);e=np.maximum(np.sqrt((Y-.37)**2+Z**2)-r,np.maximum(1.0-X,X-1.42));return smin(d,e,.06)
cast('tur',manf,(.74,.0,-.6),(1.46,.74,.6),int(650*q),.014,'mantlet')
lathe('tpaint',(1.4,.37,0),'x',[(0,.095),(.42,.088),(.43,.074),(1.42,.060),(1.43,.066),(1.50,.066),(1.50,.040),(1.40,.038),(1.40,0)],18)
lathe('steel',(1.10,.37,.33),'x',[(0,.03),(.10,.03),(.10,.016),(.26,.016),(.26,0)],8);lathe('dark',(1.13,.43,-.33),'x',[(-.02,.04),(.012,.04),(.012,0)],10)
# commander's ring with split lids
C=(-.32,.80,.40)
lathe('tpaint',C,'y',[(-.06,.36),(.035,.345),(.055,.315),(.055,.275),(-.01,.275),(-.01,0)],24)
for s in(-1,1):
    with at(C[0],C[1]+.06,C[2]+.30*s,rx=1.2*s):
        P=[(math.cos(a)*.27,math.sin(a)*.27) for a in np.linspace(0,math.pi,10)]
        V=[(x,0,y*s) for x,y in P]+[(x,.03,y*s) for x,y in P];n=len(P);mk('lid',V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],'tpaint',bevel=.008)
        tube('steel',[(-.09,.03,.12*s),(-.09,.07,.12*s),(.09,.07,.12*s),(.09,.03,.12*s)],.01,5)
def peri(x,y,z,ry=0):
    with at(x,y,z,ry):lathe('tpaint',(0,-.02,0),'y',[(0,.10),(.035,.095),(.035,0)],14);box('tpaint',.12,.075,.18,0,.05,0,b=.016);box('glass',.01,.04,.13,.061,.055,0,b=0)
peri(.42,.765,.40);peri(.46,.76,-.40,.1)
lathe('tpaint',(.02,.785,-.42),'y',[(-.03,.27),(.02,.262),(.035,.22),(.045,.21),(.05,0)],22);tube('steel',[(-.08,.82,-.34),(-.08,.87,-.34),(.1,.87,-.34),(.1,.82,-.34)],.011,5);box('tpaint',.09,.05,.22,-.26,.79,-.42,b=.012)
lathe('tpaint',(-.78,.785,-.1),'y',[(-.03,.17),(.02,.165),(.055,.10),(.06,0)],16)
lathe('tpaint',(-.42,.42,-.985),'z',[(.03,.09),(-.02,.085),(-.03,.05),(-.03,0)],12)
for x,z,a in((.62,.58,.5),(.62,-.60,-.5),(-1.05,.5,2.4),(-1.05,-.52,-2.4)):
    with at(x,.68 if x>0 else .60,z,a):tube('tpaint',[(-.07,-.06,0),(-.07,.05,0),(0,.085,0),(.07,.05,0),(.07,-.06,0)],.022,6)
lathe('dark',(-1.22,.68,-.36),'y',[(-.06,.05),(.04,.045),(.07,.02),(.14,.016),(.14,0)],9);tube('dark',[(-1.22,.8,-.36),(-1.25,1.5,-.36),(-1.33,2.35,-.36)],[.009,.007,.004],4)
box('tpaint',.10,.05,.03,.56,.79,.12,b=.008);tube('tpaint',[(.56,.8,.12),(.56,.9,.12)],.01,5)
# .50 calibre gun on its pintle
with at(-.74,1.10,.10,ry=-.05):
    lathe('steel',(0,-.34,0),'y',[(0,.05),(.05,.045),(.06,.028),(.34,.024)],8);box('steel',.50,.125,.085,-.10,.065,0,b=.012);box('steel',.20,.03,.07,-.18,.14,0,b=.008);lathe('steel',(.15,.078,0),'x',[(0,.036),(.30,.036),(.30,.02),(.98,.017),(.98,.025),(1.04,.025),(1.04,0)],9)
    for i in range(5):lathe('dark',(.19+i*.052,.078,0),'x',[(0,.0375),(.022,.0375)],9)
    for s in(-1,1):tube('steel',[(-.35,.08,.035*s),(-.42,.09,.04*s),(-.45,.09,.05*s)],.011,5);box('wood',.03,.10,.03,-.455,.07,.05*s,b=.006)
    box('green',.28,.19,.10,.0,.03,-.115,b=.01);
    for i in range(5):lathe('tan',(-.05+i*.024,.135,-.075),'z',[(0,.008),(.05,.008),(.06,0)],5)
bag(-1.52,.18,.0,.22,.24,.95,0,'canvas',11);bag(-1.53,.42,.05,.19,.16,.7,.04,'tan',4)
# spare links hung on the turret side
MX.pop()
# ================= running gear, right side at real place =================
Z0=1.08;WX=[-1.8,-1.14,-.34,.32,1.12,1.78];YB=.31;CX=[-1.47,-.01,1.45]
group('wheel')
wx=WX[2]
lathe('rubber',(wx,YB,Z0),'z',[(-.11,.200),(-.105,.25),(.105,.25),(.11,.200)],14,cap=False)
lathe('run',(wx,YB,Z0),'z',[(-.09,.0),(-.10,.208),(.10,.208),(.045,.165),(.035,.10),(.11,.07),(.115,0)],14)
for i in range(5):
    a=i/5*TAU
    with at(wx,YB,Z0+.05,rz=a):box('run',.10,.055,.06,.125,0,.015,b=0)
    b=a+TAU/10;lathe('dark',(wx+math.cos(b)*.135,YB+math.sin(b)*.135,Z0+.0425),'z',[(.0,.027),(.004,0)],6)
    pass
group('sprocket')
sx,sy,sr=2.3,.79,.3
for e in(-1,1):
    n=13;P=[]
    for i in range(n):
        for d_,r in((-.30,.262),(-.17,.318),(.17,.318),(.30,.262)):a=(i+d_)/n*TAU;P.append((sx+math.cos(a)*r,sy+math.sin(a)*r))
    prism('run',P,Z0+.175*e-.012,Z0+.175*e+.012,0) if e>0 else lathe('run',(sx,sy,Z0-.175),'z',[(-.012,.29),(.012,.29)],14)
lathe('run',(sx,sy,Z0),'z',[(-.19,.17),(.0,.17),(.19,.20),(.205,.19),(.21,.13),(.245,.10),(.25,0)],20)
for i in range(9):a=i/9*TAU;lathe('steel',(sx+math.cos(a)*.155,sy+math.sin(a)*.155,Z0+.20),'z',[(0,.016),(.02,.015),(.02,0)],6);a+=TAU/18;lathe('dark',(sx+math.cos(a)*.225,sy+math.sin(a)*.225,Z0+.1915),'z',[(0,.024),(.003,.024),(.003,0)],7)
group('idler')
ix,iy=-2.32,.62
lathe('run',(ix,iy,Z0),'z',[(-.11,.20),(-.11,.272),(.11,.272),(.11,.225),(.04,.21),(.03,.10),(.10,.075),(.12,.05),(.12,0)],20);lathe('run',(ix,iy,Z0),'z',[(-.10,0),(-.10,.22)],20)
for i in range(6):
    with at(ix,iy,Z0+.05,rz=i/6*TAU):box('run',.13,.045,.055,.15,0,.02,b=.01)
group('bogie')
c=CX[1]
def bog(X,Y,Z):
    X=X-c;d=rbox(X,Y,Z,(0,.80,Z0-.10),(.15,.17,.20),.05);d=smin(d,rbox(X,Y,Z,(0,.56,Z0-.02),(.21,.05,.17),.035),.05)
    for s in(-1,1):d=smin(d,rbox(X,Y,Z,(.165*s,.68,Z0+.06),(.03,.17,.05),.02),.04)
    d=smin(d,rbox(X,Y,Z,(-.18,.93,Z0-.06),(.2,.03,.08),.02),.05);return d
cast('run',bog,(c-.45,.48,.72),(c+.3,1.0,1.32),int(200*q),.016,'bog')
for s in(-1,1):
    lathe('steel',(c+.08*s,.55,Z0+.075),'y',[(0,.072),(.10,.055),(.11,.044),(.26,.028)],7)
    for zz in(-.13,.135):
        P=[(c+.36*s,YB-.055),(c+.40*s,YB),(c+.34*s,YB+.07),(c+.14*s,.49),(c-.05*s,.50),(c-.03*s,.41),(c+.12*s,.40),(c+.29*s,YB-.055)]
        prism('run',P if s>0 else P[::-1],Z0+zz-.02,Z0+zz+.02,0)
    lathe('steel',(c+.33*s,YB,Z0+.155),'z',[(0,.04),(.022,0)],6)
def topy(x):return iy+.28+(sy+.30-iy-.28)*(x-ix)/(sx-ix)
lathe('rubber',(c-.27,topy(c-.27)-.125,Z0),'z',[(-.13,0),(-.12,.095),(.12,.095),(.135,0)],10)
box('run',.30,.03,.24,c+.06,topy(c+.06)-.035,Z0-.01,b=.012);box('run',.10,.12,.10,c+.04,topy(c)-.10,Z0-.06,b=.02)
for i in(-1,0,1):lathe('steel',(c+.10*i,.90,Z0+.095),'z',[(0,.018),(.014,0)],5)
group('link')
def belt():
    P=[]
    for x,y,r in((sx,sy,sr),(ix,iy,.28),(WX[0],YB,.25),(WX[5],YB,.25)):
        for i in range(64):P.append((x+math.cos(i/64*TAU)*(r+.02),y+math.sin(i/64*TAU)*(r+.02)))
    P=sorted(P);cr=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(L):
        h=[]
        for p in L:
            while len(h)>1 and cr(h[-2],h[-1],p)<=0:h.pop()
            h.append(p)
        return h[:-1]
    H=half(P)+half(P[::-1]);pts=[]
    for a,b in zip(H,H[1:]+H[:1]):
        l=math.hypot(b[0]-a[0],b[1]-a[1]);m=max(1,int(l/.02))
        for j in range(m):
            f=j/m;x,y=a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f
            if y>.8 and l>1:
                S=[ix]+[q-.27 for q in CX]+[sx]
                for p_,q_ in zip(S,S[1:]):
                    if p_<=x<=q_:u=(x-p_)/(q_-p_);y-=.055*4*u*(1-u)*min(1,(q_-p_)/1.4)
            pts.append((x,y))
    d=[0]
    for a,b in zip(pts,pts[1:]+pts[:1]):d.append(d[-1]+math.hypot(b[0]-a[0],b[1]-a[1]))
    n=round(d[-1]/.156);out=[];pts.append(pts[0])
    def on(t):
        t%=d[-1];i=np.searchsorted(d,t,side='right')-1;f=(t-d[i])/(d[i+1]-d[i]);return pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f
    q_=d[-1]/n
    for i in range(n):a=on((i-.5)*q_);b=on((i+.5)*q_);out.append(((a[0]+b[0])/2,(a[1]+b[1])/2,math.atan2(b[1]-a[1],b[0]-a[0])))
    return out,q_
BL,PT=belt()
lk=[i for i,b in enumerate(BL) if b[1]<.1 and abs(b[0]+.75)<.09][0];bx,by,bg=BL[lk]
with at(bx,by,Z0,rz=bg):
    box('track',PT*.86,.045,.36,0,-.004,0,b=0)
    for s in(-1,1):                                  # steel chevron
        with at(.0,-.032,.085*s,ry=.38*s):box('track',.042,.03,.20,0,0,0,b=0)
        box('track',PT*.62,.06,.045,PT*.5,0,.195*s,b=0)
    prism('track',[(PT*.5-.035,.01),(PT*.5+.035,.01),(PT*.5+.012,.085),(PT*.5-.012,.085)],-.022,.022,0)
# ---------- join, place the copies, unwrap, bake ----------
G={n:join(n) for n in list(GR)}
print('TRIS',{n:tris(o) for n,o in G.items()})
def dup(o,M):q=o.copy();q.matrix_world=M;bpy.context.scene.collection.objects.link(q);return q
C4=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)));T=lambda M:C4@M@C4.inverted()   # game matrix -> Blender
RY=Matrix.Rotation(math.pi,4,'Y')
allo=[]
def place(n,L):
    o=G[n]
    for M in L:allo.append(dup(o,T(M)))
MI=Matrix.Scale(-1,4,(0,0,1))
TR=Matrix.Translation
place('wheel',[TR((x-wx,0,0)) for x in WX if x!=wx]+[MI@TR((x-wx,0,0)) for x in WX]);place('bogie',[TR((x-c,0,0)) for x in CX if x!=c]+[MI@TR((x-c,0,0)) for x in CX])
place('sprocket',[MI]);place('idler',[MI])
base=TR((bx,by,0))@Matrix.Rotation(bg,4,'Z');L=[TR((x,y,0))@Matrix.Rotation(g,4,'Z')@base.inverted() for i,(x,y,g) in enumerate(BL)];place('link',[m for i,m in enumerate(L) if i!=lk]+[MI@m for m in L])
tot=sum(tris(o) for o in G.values())+sum(tris(o) for o in allo);print('TOTAL',tot,'links',len(BL)*2)
bpy.ops.mesh.primitive_plane_add(size=16);gp=bpy.context.object;gp.data.materials.append(MAT('tan'))
if 'look' in sys.argv:
    view('/tmp/blt/sh_%s.png'%sys.argv[-1],(7.2,4.6,7.2),(0,1.15,0),(1400,900),38,24);view('/tmp/blt/sh2_%s.png'%sys.argv[-1],(-7.2,5.6,6.6),(-.2,1.15,0),(1400,900),38,24);sys.exit()
P=list(G.values())
unwrap(P,.0025,{'wheel':1.1,'link':1.3,'turret':1.15,'bogie':.8})
res=1024 if FAST else 2048
bake(P,res,'/home/claude/blender/out/sherman',1.0,8,24 if FAST else 48)
bpy.data.objects.remove(gp)
m=gmat('/home/claude/blender/out/sherman')
# turret turns about its ring
t=G['turret'];piv=Vector(B((.1,1.94,0)));t.data.transform(Matrix.Translation(-piv));t.location=piv
export('/home/claude/blender/out/sherman.glb',P+allo,m);print('glb',os.path.getsize('/home/claude/blender/out/sherman.glb'))
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/blender/out/sherman.blend')

# The defences of Normandy after the real standard designs: H677 (88 mm, Omaha WN61/WN72), H669 (field gun, WN62), H667 (50 mm, WN65), M272 and M262 (Longues),
# tank turrets on concrete (R35, FT; VK 30.01 at WN68), Vf58c ring stand, Vf69 mortar pit, open 50 mm ring stand; the wall, Cointet gates. python normandy.py list|look|bake [names]
import sys
A9=sys.argv[:]
SRC2=open('/home/claude/blender/cities.py').read()
exec(SRC2.split("def flats(n,mat")[0].replace("A_=sys.argv[:]","A_=A9[:]"))
exec(SRC2[SRC2.index("def bank(m,L_"):SRC2.index("@M_('dike')")])
i_=SRC2.index("def dikem(k)")
SETS=[('n_big',['nca','ncb','ncc','nca_d','ncb_d','ncc_d'],3072),('n_small',['nma','nmb','nmc','nma_d','nmb_d','nmc_d','npa','npb','npc','npa_d','npb_d','nmo','nmo_d','nat','nat_d'],3072),('n_wall',['nwall','ngate'],1024)]
def cn(k):   # poured concrete of the Norman coast: boards of the mould, pebbles showing, rust runs, weed
    z=k.xyz(2);c=k.mix(lin('#8f897b'),lin('#b9b2a0'),k.st(.3,.7,k.noise(.8,6,.65)));bd=k.m('FRACT',k.m('DIVIDE',z,.26));ln=k.st(.08,.0,bd);c=k.mix(c,k.tint(c,.72),k.mul(ln,.7))
    pb=k.n('TexVoronoi');k.put(pb.inputs['Vector'],k.pos());pb.inputs['Scale'].default_value=7;pq=k.mul(k.st(.32,.2,pb.outputs[0]),k.st(.5,.62,k.noise(.7,5,off=4)));c=k.mix(c,k.mix(lin('#7a6a55'),lin('#c9c2b2'),pb.outputs[1]),k.mul(pq,.7))
    st=k.st(.52,.72,k.noise(1.1,5,.65,2.2,2.2,.25,7));c=k.mix(c,lin('#4d463c'),k.mul(st,.6));rs=k.st(.66,.74,k.noise(1.6,4,.6,3,3,.2,15));c=k.mix(c,lin('#7a4a2c'),k.mul(rs,.5));up=k.st(.75,.95,k.nrm(2));c=k.mix(c,lin('#6f7048'),k.mul(k.mul(up,k.st(.5,.66,k.noise(.9,6,.7,off=9))),.75))
    return grime(k,c,.8),.95,0,k.add(k.mul(ln,-.02),k.add(k.mul(pq,.02),k.mul(k.noise(9,5),.02)))
MDEF.update(cn=cn,gungrey=rust('#4a4032','#2c2824','#565c50',.30),grn=rust('#4a3a28','#33291e','#59603f',.34),dyel=rust('#5a4028','#3a2c20','#a08a58',.32),rail=rust('#6a3c24','#40281a',None),st1=stonew('#8f8672','#a89d86',.7,.34))
D=0
def vp(mat,P,y0,y1,b=.08,top=1.0,seg=1):   # a plan [[x,z],..] pulled up from y0 to y1
    a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
    if a<0:P=P[::-1]
    n=len(P);V=[(x,y0,z) for x,z in P]+[(x*top,y1,z*top) for x,z in P];F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return mk('vp',V,F,mat,bevel=b,seg=seg)
def hole(o,P,y0,y1,mat='dark'):   # a vertical cut with plan P
    g=CUR[0];group('_c');c=vp(mat,P,y0,y1,0);GR['_c'].clear();CUR[0]=g;cutw(o,c)
def chips(o,L):soften(o,L,'raw')
def hits(o,L):
    if D:soften(o,L,'raw')
    chips(o,[(x+u(-.3,.3),y,z+u(-.3,.3),u(.12,.26)) for x,y,z,r in L[:3]])
def rods(L):
    for x,y,z in L:tube('rebar',[(x,y,z),(x+u(-.2,.2),y+.35,z+u(-.2,.2)),(x+u(-.5,.5),y+u(.3,.7),z+u(-.5,.5))],.03,4,cap=False)
def apron(rx,rz,n,h=.5,r0=.9,x0=0,z0=0,mats=('spoilm','spoilm','raw')):   # loose earth where the concrete meets the ground
    for i in range(n):a=u(0,TAU);e=u(r0,r0+.12);lump(R.choice(mats),x0+math.cos(a)*rx*e,-.05,z0+math.sin(a)*rz*e,u(.2,.55),h,1,30)
def rubble(rx,rz,n,x0=0,z0=0):
    if D:
        for i in range(n):a=u(0,TAU);e=u(.5,1.15);lump('raw',x0+math.cos(a)*rx*e,.05,z0+math.sin(a)*rz*e,u(.15,.7),.6,1,25)
def bank2(P,h,w):   # earth thrown against a wall along the line P, sloping outward
    for (x0,z0),(x1,z1) in zip(P,P[1:]):
        l=math.hypot(x1-x0,z1-z0);an=math.atan2(z1-z0,x1-x0)
        with at((x0+x1)/2,0,(z0+z1)/2,-an):grid('bankm',lambda a,b,l=l:((a-.5)*(l+w*.7*(b)),-.12+h*(1-b)**1.25*(.85+.15*math.sin(a*9+x0))*min(1,a*5+.02,(1-a)*5+.02)+u(-.05,.05),b*w),12,8,smooth=70)
MDEF.update(bankm=lambda k:(lambda c:(c,.97,0,k.add(k.mul(k.noise(4,6,.7),.16),k.mul(k.noise(15,4),.05))))(k.mix(k.mix(lin('#566233'),lin('#7f7d45'),k.st(.35,.65,k.noise(1.2,6,.7))),k.mix(lin('#5b4a36'),lin('#8a7355'),k.noise(2,5)),k.st(.5,.64,k.noise(.8,6,.7,off=5)))))
def door(x,y,z,w=.9,h=1.7,ax='x',m='grn'):
    if ax=='x':box('dark',.2,h,w,x,y+h/2,z,b=0);box(m,.09,h*.96,w*.9,x-.12,y+h/2,z,.12,b=.02)
    else:box('dark',w,h,.2,x,y+h/2,z,b=0);box(m,w*.9,h*.96,.09,x,y+h/2,z+.12,.12,b=.02)
def rot(an):return at(0,0,0,-an)
def dyer(base):   # both states of one model
    def d(f):
        def go(q):
            global D
            D=1 if q.endswith('_d') else 0;R.seed(sum(map(ord,base)));group(q);f()
        M_(base)(go);M_(base+'_d')(go)
    return d
# ---- H677: the 88 that fired along the beach. The long wall on the sea side hides the muzzle flash from the ships
@dyer('nca')
def _():
    an=-.86
    with rot(an):
        o=vp('cn',[[-5.6,-3.9],[3.6,-3.9],[3.6,4.3],[-5.6,4.3]],-.3,4.3,.12)
        for w,d,h0,h1 in((4.9,.8,.5,3.5),(3.8,1.6,.8,3.2),(2.7,3.2,1.05,2.9)):hole(o,[[3.7-d,-.6-w/2],[3.9,-.6-w/2],[3.9,-.6+w/2],[3.7-d,-.6+w/2]],h0,h1,'cn' if d<3 else 'dark')
        hits(o,[(3.5,4.2,-3.2,1.5),(-2,4.4,-3.9,1.2),(3.4,2.2,3.0,1.0)])
        w=prism('cn',[[3.2,-.3],[7.8,-.3],[7.8,2.5],[6.9,3.3],[3.2,4.3]],2.7,4.35,b=.12);hits(w,[(7.6,2.6,3.6,1.5),(5.4,3.9,3.6,.8)])
        r=vp('cn',[[-5.8,-4.1],[3.5,-4.1],[4.5,-3.2],[4.5,3.6],[3.4,4.5],[-5.8,4.5]],4.1,4.95,.2);hits(r,[(4.4,4.8,-2.4,1.5),(-5,4.9,3.8,1.2)])
        vp('bankm',[[-4.6,-3.0],[1.8,-3.1],[2.2,2.6],[-1.5,3.3],[-4.8,3.1]],4.9,5.12,.1)
        for i in range(26):lump('bankm',u(-4.8,2.2),5.0,u(-3.1,3.2),u(.3,.7),.35,1,40)
        el=-.16 if D else .06
        with at(1.4,2.0,-.6,0):
            tube('gungrey',[(0,0,0),(2.2,2.2*el,0),(5.0,5.0*el,0)],[.17,.14,.105],12);tube('gungrey',[(5.0,5.0*el,0),(5.6,5.6*el,0)],.19,12);prism('gungrey',[[.5,-.95],[.62,-.95],[.35,.95],[.22,.95]],-1.15,1.15,b=.02);box('gungrey',1.6,.35,.5,-.4,-.2,0,b=.05)
        for s in(-1,1):door(-5.62,0,s*2.2+.2)
        o=vp('cn',[[-7.2,-3.7],[-5.5,-3.7],[-5.5,-3.0],[-7.2,-3.0]],-.3,1.8,.08);o=vp('cn',[[-7.2,3.4],[-5.5,3.4],[-5.5,4.1],[-7.2,4.1]],-.3,1.8,.08)
        for i in range(9):tube('rebar',[(-5+i*1.05,4.9,-4.0),(-5+i*1.05,5.2,-4.05),(-4.9+i*1.05,5.2,-4.15)],.03,4)
        bank2([[-5.8,-3.9],[2.9,-3.9]][::-1],2.2,2.6);rods([(3.9,4.8,-2.2),(4,4.7,-3)] if D else []);apron(7.0,5.6,34);rubble(6,5,26,2,-1)
# ---- H669: a field gun in a plain block with a stepped mouth, the steps throw shells and splinters outward
@dyer('ncb')
def _():
    o=vp('cn',[[-5.2,-5.0],[3.2,-5.0],[4.6,-3.9],[4.6,3.9],[3.2,5.0],[-5.2,5.0]],-.3,3.9,.12)
    for d,w0,w1,h0,h1,m in((1.0,5.0,7.0,.35,3.3,'cn'),(2.0,3.6,5.2,.6,3.0,'cn'),(3.0,2.5,3.8,.85,2.75,'cn'),(5.2,1.9,2.4,1.0,2.55,'dark')):hole(o,[[4.7-d,-w0/2],[4.9,-w1/2],[4.9,w1/2],[4.7-d,w0/2]],h0,h1,m)
    hits(o,[(4.6,3.6,3.2,1.5),(3.6,1.6,-4.7,1.1),(-5,3.6,-4.6,1.2)])
    r=vp('cn',[[-5.4,-5.2],[3.4,-5.2],[5.0,-4.1],[5.0,4.1],[3.4,5.2],[-5.4,5.2]],3.7,4.45,.18);hits(r,[(5,4.3,1.6,1.7),(-1,4.6,5,1.1)]);r=vp('cn',[[-4.6,-4.2],[2.4,-4.2],[3.5,-3.2],[3.5,3.2],[2.4,4.2],[-4.6,4.2]],4.4,4.95,.15);hits(r,[(3.4,5,1.8,1.3)])
    vp('bankm',[[-4.2,-3.6],[1.5,-3.7],[2.2,-1],[2.0,2.8],[-2,3.6],[-4.2,3.2]],4.9,5.1,.1);[lump('bankm',u(-4.2,2.2),4.98,u(-3.6,3.5),u(.3,.7),.35,1,40) for _ in range(24)]
    el=-.2 if D else .08
    with at(1.4,1.75,0,.1 if D else 0):
        tube('gungrey',[(-.4,0,0),(1.2,1.2*el,0),(3.4,3.4*el,0)],[.2,.17,.13],12);tube('gungrey',[(3.3,3.3*el,0),(3.6,3.6*el,0)],.17,12);prism('dyel',[[.55,-.9],[.63,-.9],[.4,.85],[.32,.85]],-.95,.95,b=.02);[wheel(-.1,-.55,s*1.0,.62,.16) for s in(-1,1)]
    door(-5.22,0,2.2);door(-5.22,0,-2.2);bank2([[-5.2,-5.0],[2.6,-5.0]][::-1],2.7,2.6);bank2([[-5.2,5.0],[2.6,5.0]],2.7,2.6);rods([(4.9,4.2,1.2),(5,4.1,2)] if D else []);apron(6.4,7.2,34);rubble(6,5.4,26,2,0)
# ---- M272: the naval gun of the Longues battery, a round open mouth under a thick peaked roof, earth heaped over the back
@dyer('ncc')
def _():
    fr=[(4.4*math.cos(a)+.2,5.4*math.sin(a)) for a in[(-1.45+i*2.9/14) for i in range(15)]]
    o=vp('cn',[[-6.4,-5.4]]+[list(p) for p in fr]+[[-6.4,5.4]],-.3,3.7,.1)
    fan=[[-.6,-1.3]]+[[-.6+8*math.cos(a),-0+7*math.sin(a)] for a in[(-1.02+i*2.04/8) for i in range(9)]]+[[-.6,1.3]];hole(o,fan,1.05,3.5,'cn');hole(o,[[-3.6,-1.9],[.6,-1.9],[.6,1.9],[-3.6,1.9]],1.0,3.45,'dark')
    hits(o,[(4.2,1.0,2.6,1.2),(-.5,3.4,5.2,1.2)])
    big=[(5.7*math.cos(a)+.3,6.1*math.sin(a)) for a in[(-1.5+i*3.0/16) for i in range(17)]];r=vp('cn',[[-6.6,-6.0]]+[list(p) for p in big]+[[-6.6,6.0]],3.55,4.75,.28,seg=2);hits(r,[(5.6,4.4,-2.2,2.0),(2.5,4.6,5,1.2),(5.3,4.5,1.8,.9)])
    r2=vp('cn',[[-6.0,-5.0]]+[[4.6*math.cos(a)-.4,5.0*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-6.0,5.0]],4.7,5.25,.18);hits(r2,[(3.6,5.2,-2,1.4)])
    grid('bankm',lambda a,b:(-7.6+a*9.6,max(-.1,(5.75 if .16<a else 5.75*a/.16)*(1-max(0,abs(2*b-1)-.62)/.38)**1.1*min(1,(1.0-a)*(9 if abs(2*b-1)>.5 else 99)+.02)*(1 if a<.72 else 1-(a-.72)*.55)+.14*math.sin(a*15)*math.cos(b*19)),(b-.5)*17.5),30,30)
    for i in range(17):a=-1.45+i*2.9/16;x,z=5.6*math.cos(a)+.3,6.0*math.sin(a);tube('rebar',[(x,4.7,z),(x+.05,5.05,z),(x+.2*math.cos(a),5.1,z+.2*math.sin(a))],.03,4)
    el=-.12 if D else .13;yw=.35 if D else 0
    with at(.2,1.0,0,yw):
        lathe('gungrey',(0,0,0),'y',[[0,1.7],[.25,1.7],[.3,1.2],[.9,1.0]],20);P=[[1.6*math.cos(a)+.1,1.75*math.sin(a)] for a in[(-1.5+i*3.0/10) for i in range(11)]]+[[-1.5,1.6],[-1.5,-1.6]];o=vp('gungrey',P,.5,2.35,.12,.88);tube('gungrey',[(1.2,1.35,0),(2.4,1.35+1.2*el,0),(6.6,1.35+5.4*el,0)],[.3,.24,.16],14);tube('gungrey',[(1.0,1.35,0),(2.0,1.35+.8*el,0)],.42,14);box('dark',.1,.22,.5,1.62,1.75,-.95,b=0)
    rods([(5.4,4.3,-2),(5.5,4.2,-1.2),(5.2,4.2,-3)] if D else []);apron(6.6,7,30);rubble(6,5,30,3,0)
# ---- H667: the small 50 mm of Le Ruquet
@dyer('nma')
def _():
    with rot(-.7):
        o=vp('cn',[[-3.6,-2.7],[2.3,-2.7],[2.3,3.0],[-3.6,3.0]],-.3,2.9,.1)
        for w,d,h0,h1 in((3.2,.5,.55,2.5),(2.4,1.1,.75,2.3),(1.6,2.6,.95,2.1)):hole(o,[[2.4-d,-.5-w/2],[2.6,-.5-w/2],[2.6,-.5+w/2],[2.4-d,-.5+w/2]],h0,h1,'cn' if d<2 else 'dark')
        hits(o,[(2.2,2.8,-2.2,1.1),(-1.5,2.9,-2.7,.9)])
        w=prism('cn',[[2.0,-.3],[5.2,-.3],[5.2,1.5],[4.5,2.2],[2.0,2.9]],1.9,3.05,b=.1);hits(w,[(5.1,1.6,2.5,1.1)])
        r=vp('cn',[[-3.8,-2.9],[2.2,-2.9],[3.0,-2.2],[3.0,2.5],[2.2,3.2],[-3.8,3.2]],2.75,3.45,.16);hits(r,[(3,3.3,-1.6,1.1)])
        [lump('bankm',u(-3.2,1.4),3.45,u(-2.3,2.5),u(.3,.7),.3,1,40) for _ in range(22)];el=-.18 if D else .04
        with at(1.0,1.5,-.5):tube('gungrey',[(0,0,0),(1.4,1.4*el,0),(3.2,3.2*el,0)],[.13,.1,.075],10);prism('gungrey',[[.35,-.5],[.42,-.5],[.3,.55],[.24,.55]],-.8,.8,b=.02);lathe('gungrey',(-.1,-1.0,0),'y',[[0,.45],[.8,.25]],10)
        door(-3.62,0,.4);bank2([[-3.6,-2.7],[1.8,-2.7]][::-1],1.7,1.8);apron(4.6,3.9,24);rubble(4,3.4,18,1,-.5)
# ---- a tank turret on a low block (VK 30.01 with its short 75, as at WN68)
@dyer('nmb')
def _():
    o=vp('cn',[[-3.8,-2.6],[-2.8,-3.3],[2.8,-3.3],[3.8,-2.6],[3.8,2.6],[2.8,3.3],[-2.8,3.3],[-3.8,2.6]],-.4,1.15,.14,.95);hits(o,[(3.6,1,1.6,1.3),(-2,1.1,-3.1,1.0)])
    lathe('gungrey',(.2,1.12,0),'y',[[0,1.55],[.12,1.55],[.13,1.3]],24,cap=False);yw=.5 if D else 0
    with at(.2,1.22 if not D else 1.1,0,yw,0,.12 if D else 0):
        P=[[1.55,-.75],[1.55,.75],[1.0,1.18],[-.6,1.3],[-1.6,1.0],[-1.95,.5],[-1.95,-.5],[-1.6,-1.0],[-.6,-1.3],[1.0,-1.18]];o=vp('dyel',P,0,.95,.06,.9);hits(o,[]);box('dyel',.35,.75,1.55,1.5,.48,0,b=.08);lathe('dyel',(1.6,.5,0),'x',[[0,.3],[.35,.27],[.4,.2],[.75,.19]],14);tube('gungrey',[(2.2,.5,0),(3.3,.5,0)],[.13,.115],12);tube('dark',[(3.29,.5,0),(3.31,.5,0)],.08,10);tube('gungrey',[(1.7,.5,-.5),(2.3,.5,-.5)],.04,6)
        lathe('dyel',(-.85,.93,.45),'y',[[0,.38],[.3,.36],[.32,.3],[.36,0]],14);box('dyel',.6,.06,.5,.2,.95,-.5,b=.02);box('dyel',.5,.4,1.3,-2.05,.45,0,b=.05)
        [box('dark',.06,.09,.22,-.85+math.cos(a)*.37,1.13,.45+math.sin(a)*.37,-a,b=0) for a in[i*TAU/6 for i in range(6)]]
    box('dark',.8,.1,.8,-2.7,1.16,-1.6,b=0);box('grn',.75,.07,.75,-2.7,1.2,-1.6,b=.02);[bag(math.cos(a)*3.5,1.25,math.sin(a)*2.9,-a+math.pi/2) for a in[-.9+i*.26 for i in range(8)]];bank2([[-3.8,3.2],[3.4,3.2]],.95,1.5);bank2([[3.4,-3.2],[-3.8,-3.2]],.95,1.5);apron(4.4,4.0,30,.45);rubble(4,3.4,16)
# ---- M262: the two floors of the fire control post on the cliff, the upper roof on steel posts
@dyer('nmc')
def _():
    fr=[[3.6*math.cos(a)+.6,3.6*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]
    o=vp('cn',[[-5.2,-3.6]]+fr+[[-5.2,3.6]],-.3,2.5,.1);slot=[[4.4*math.cos(a)*1.4+.6,4.4*math.sin(a)*1.4] for a in[(-1.05+i*2.1/10) for i in range(11)]]+[[2.5,1.7],[2.5,-1.7]];hole(o,slot,1.25,1.75,'dark');hits(o,[(4,1.5,1.5,1.2),(-2,2.4,3.5,1.0)])
    r=vp('cn',[[-5.4,-3.8]]+[[4.2*math.cos(a)+.7,4.0*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-5.4,3.8]],2.4,3.05,.14);hits(r,[(4.7,2.8,-1.2,1.2)])
    up=[[2.6*math.cos(a)-.2,2.9*math.sin(a)] for a in[(-1.4+i*2.8/10) for i in range(11)]];o=vp('cn',[[-5.0,-2.9],[-2.6,-2.9],[-2.6,2.9],[-5.0,2.9]],3.0,4.6,.08);o=vp('cn',up+[[-2.6,2.9],[-2.6,-2.9]],3.0,3.75,.07);[tube('gungrey',[(x*.93,3.7,z*.93),(x*.93,4.6 if not(D and i>6) else 4.1,z*.93)],.08,8) for i,(x,z) in enumerate(up)]
    with at(0,0,0,0,-.05 if D else 0):r=vp('cn',[[-5.2,-3.2]]+[[3.3*math.cos(a)-.1,3.4*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-5.2,3.2]],4.55,5.25,.16,seg=2);hits(r,[(3.2,5,1.5,1.4),(-2,5.2,-3,1.1)])
    lathe('gungrey',(.4,3.7,0),'y',[[0,.2],[.35,.2],[.4,.34],[.6,.34],[.62,0]],12);box('gungrey',.18,.18,1.9,.4,4.15,0,b=.04);[lump('bankm',u(-4.8,1.5),5.25,u(-2.6,2.6),u(.3,.7),.3,1,40) for _ in range(22)]
    door(-5.22,0,1.6);bank2([[-5.2,3.6],[1.5,3.6]],1.8,1.9);bank2([[1.5,-3.6],[-5.2,-3.6]],1.8,1.9);tube('gungrey',[(-4.4,5.2,2),(-4.4,8.6,2)],.05,5);apron(5.2,4.8,26);rubble(4.6,4,20,1,0)
# ---- small ones: a Renault R35 turret on its ring; the ring stand with a machine gun; an FT turret
def tob(r,h=.75):
    P=[[r*math.cos(i*TAU/8+TAU/16),r*math.sin(i*TAU/8+TAU/16)] for i in range(8)];return vp('cn',P,-.4,h,.1,.9)
@dyer('npa')
def _():
    o=tob(2.7);hits(o,[(2,.7,1.4,1.0)]);vp('cn',[[-4.2,-1.0],[-2.0,-1.0],[-2.0,1.0],[-4.2,1.0]],-.4,.55,.08);box('dark',.9,.05,.8,-3.2,.57,0,b=0);lathe('gungrey',(0,.72,0),'y',[[0,1.05],[.1,1.05],[.12,.9]],20,cap=False)
    with at(0,.82 if not D else .74,0,.6 if D else 0,0,.16 if D else 0):
        lathe('grn',(0,0,0),'y',[[0,.98],[.45,.95],[.75,.78],[.9,.5],[.94,0]],16,smooth=60);lathe('grn',(-.1,.86,0),'y',[[0,.42],[.25,.38],[.38,.2],[.4,0]],12,smooth=60);box('grn',.4,.5,.75,.8,.42,0,b=.1);tube('gungrey',[(.95,.45,0),(1.75,.47,0)],[.1,.075],10);tube('gungrey',[(.95,.45,.24),(1.4,.46,.24)],.035,6);[box('dark',.05,.05,.2,.82*math.cos(a),.7,.82*math.sin(a),-a,b=0) for a in(1.2,-1.2)]
    [bag(math.cos(a)*2.4,.85,math.sin(a)*2.4,-a+math.pi/2) for a in[1.6+i*.36 for i in range(6)]];apron(3.0,3.0,26,.4);rubble(2.6,2.6,12)
@dyer('npb')
def _():
    o=tob(2.5,.6);hole(o,[[.95*math.cos(i*TAU/8+TAU/16),.95*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.2,1,'dark');hits(o,[(1.8,.6,-1.2,1.0)]);vp('cn',[[-4.4,-1.05],[-1.9,-1.05],[-1.9,1.05],[-4.4,1.05]],-.4,.5,.08);box('dark',.9,.05,.8,-3.5,.52,0,b=0)
    lathe('gungrey',(0,.58,0),'y',[[0,.95],[.07,.95],[.07,.86]],20,cap=False)
    with at(0,.6,0,.7 if D else 0,-.4 if D else 0):tube('gungrey',[(.75,.05,0),(.75,.4,0)],.05,6);box('gungrey',.75,.13,.1,.75,.47,0,b=.02);tube('gungrey',[(1.1,.48,0),(1.75,.49,0)],.045,8);box('wood',.35,.14,.07,.25,.44,0,b=.02);lathe('grn',(.75,.4,.13),'z',[[0,.13],[.12,.13]],10)
    if not D:lathe('grn',(.15,.62,0),'y',[[0,.17],[.12,.16],[.2,.09],[.22,0]],10,smooth=60)
    [bag(math.cos(a)*2.1,.7,math.sin(a)*2.1,-a+math.pi/2) for a in[1.5+i*.4 for i in range(5)]];apron(2.8,2.8,26,.4);rubble(2.4,2.4,12)
@M_('npc')
def _(q_):
    R.seed(77);group('npc');tob(2.5);lathe('gungrey',(0,.72,0),'y',[[0,.95],[.1,.95],[.12,.8]],20,cap=False)
    with at(0,.82,0):vp('grn',[[.85*math.cos(i*TAU/8+TAU/16),.85*math.sin(i*TAU/8+TAU/16)] for i in range(8)],0,.75,.04,.92);lathe('grn',(0,.74,0),'y',[[0,.36],[.22,.34],[.28,.42],[.34,.4],[.36,0]],12);box('grn',.25,.4,.4,.8,.36,0,b=.05);tube('gungrey',[(.9,.38,0),(1.4,.39,0)],.05,8)
    apron(2.8,2.8,26,.4)
# ---- Vf69: a mortar in an eight-sided pit, the view painted round its rim
@dyer('nmo')
def _():
    ok=[[3.3*math.cos(i*TAU/8+TAU/16),3.3*math.sin(i*TAU/8+TAU/16)] for i in range(8)];o=vp('cn',ok,-.4,.7,.1,.92);hole(o,[[2.1*math.cos(i*TAU/8+TAU/16),2.1*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.25,1,'cn');hits(o,[(2.4,.7,1.6,1.1)]);lathe('cn',(0,-.3,0),'y',[[0,.7],[.45,.65],[.5,0]],12);box('white',.05,.2,.8,2.0,.5,0,b=0)
    a=.35 if D else .0
    with at(0,.1,0,a,-.5 if D else 0):lathe('gungrey',(-.35,.05,0),'y',[[0,.36],[.06,.34],[.1,0]],12);tube('gungrey',[(-.35,.12,0),(.35,1.35,0)],.075,10);[tube('gungrey',[(.2,1.05,0),(.75,.1,s*.38)],.03,5) for s in(-1,1)]
    [box('grn',.55,.25,.3,-1.3,.0,z,.3,b=.02) for z in(-.8,.7)];[bag(math.cos(a)*2.9,.8,math.sin(a)*2.9,-a+math.pi/2) for a in[1.3+i*.3 for i in range(12)]];apron(3.5,3.5,30,.4);rubble(3,3,14)
# ---- the open ring stand of a 50 mm
@dyer('nat')
def _():
    o=vp('cn',[[3.2*math.cos(i*TAU/8+TAU/16),3.2*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.4,.8,.1,.93);hole(o,[[2.2*math.cos(i*TAU/8+TAU/16),2.2*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.2,1.2,'cn');hole(o,[[-4,-.6],[-1.8,-.6],[-1.8,.6],[-4,.6]],-.1,1.2,'cn');hits(o,[(2.4,.8,-1.4,1.1)])
    el=-.15 if D else .04
    with at(0,-.15,0,.5 if D else 0):lathe('gungrey',(0,0,0),'y',[[0,.7],[.1,.7],[.15,.32],[.85,.26]],14);prism('dyel',[[.55,.55],[.63,.55],[.4,1.75],[.32,1.75]],-.85,.85,b=.02);[prism('dyel',[[-.2,.6],[.55,.55],[.35,1.6],[-.1,1.3]],s*.85-.03,s*.85+.03,b=.01) for s in(-1,1)];tube('gungrey',[(-.5,1.1,0),(1.2,1.1+1.2*el,0),(3.1,1.1+3.1*el,0)],[.13,.1,.075],10);tube('gungrey',[(3.05,1.1+3.05*el,0),(3.3,1.1+3.3*el,0)],.11,10)
    [bag(math.cos(a)*2.8,.9,math.sin(a)*2.8,-a+math.pi/2) for a in[-1.1+i*.31 for i in range(8)]];[box('grn',.6,.28,.35,-1.2,.0,z,.3,b=.02) for z in(-1.2,1.1)];apron(3.4,3.4,28,.4);rubble(3,3,14)
# ---- the tank wall along the shore, 14 long, sea side +z
@M_('nwall')
def _(q_):
    R.seed(81);group('nwall');P=[[-1.0,-.4],[1.25,-.4],[.55,1.75],[.62,2.1],[.4,2.35],[-.2,2.35],[-.35,1.9]]
    with at(0,0,0,math.pi/2):
        for i in range(3):o=prism('cn',P,-7+i*4.67,-7+(i+1)*4.67-.05,b=.06);soften(o,[(u(0,1),u(1.6,2.4),-7+i*4.67+u(.5,4),u(.25,.6))])
        [tube('rebar',[(.1,2.3,-6.6+i*1.65),(.35,3.0,-6.6+i*1.65)],.035,4) for i in range(9)];[tube('rebar',[(.1+h*.28,2.3+h*.7,-6.8),(.1+h*.28,2.26+h*.7,0),(.1+h*.28,2.3+h*.7,6.8)],.014,3) for h in(.3,.65,.95)]
        [lump(R.choice(['raw','spoilm']),u(1.1,1.9)*R.choice([1,-1]),0,u(-6.8,6.8),u(.15,.4),.5) for _ in range(20)]
@M_('ngate')
def _(q_):
    # Cointet gate
    R.seed(82);group('ngate')
    for z in(-1.35,-.8,-.27,.27,.8,1.35):box('rail',.09,2.3,.14,0,1.25,z,b=.01)
    for y in(.15,2.35):box('rail',.12,.16,2.95,0,y,0,b=.01)
    for s in(-1,1):box('rail',2.9,.14,.14,-1.4,.12,s*1.3,b=.01);tube('rail',[(0,2.3,s*1.3),(-2.7,.15,s*.7)],.07,5)
    box('rail',.12,.14,2.6,-2.8,.12,0,b=.01);[lathe('steel',(x,.12,s*1.45),'z',[[0,.2],[.14,.2]],10) for x in(0,-2.7) for s in(-1,1)]

S=[('ncc',0,0,0),('nca',19,1,0),('ncb',0,18,0),('nmc',18,17,0),('nma',34,2,0),('nmb',34,14,0),('npa',0,31,0),('npc',10,31,0),('npb',19,31,0),('nmo',28,30,0),('nat',38,28,0)]
for n,y,x,_ in S:G[n].location=(x-15,y-18,0) if 0 else (x-14,-(18-y),0)
mk('fl',[(-300,-.02,-300),(300,-.02,-300),(300,-.02,300),(-300,-.02,300)],[(0,1,2,3)],'bankm',smooth=None)
view('/tmp/nshow.png',(52,30,8),(2,0,0),(1500,980),54,14,sun=(.5,.35,.75))

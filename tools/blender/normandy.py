# The defences of Normandy after the real standard designs: H677 (88 mm, Omaha WN61/WN72), H669 (field gun, WN62), H667 (50 mm, WN65), M272 and M262 (Longues),
# tank turrets on concrete (R35, FT; VK 30.01 at WN68), Vf58c ring stand, Vf69 mortar pit, open 50 mm ring stand; the wall, Cointet gates. python normandy.py list|look|bake [names]
import sys
A9=sys.argv[:]
SRC2=open('/home/claude/blender/cities.py').read()
exec(SRC2.split("def flats(n,mat")[0].replace("A_=sys.argv[:]","A_=A9[:]"))
exec(SRC2[SRC2.index("def bank(m,L_"):SRC2.index("@M_('dike')")])
i_=SRC2.index("def dikem(k)")
SETS=[('n_big', ['nca', 'nca_d', 'nca_x', 'ncb', 'ncb_d', 'ncb_x', 'ncc', 'ncc_d', 'ncc_x', 'nca_t', 'ncb_t', 'ncc_t'], 3072), ('n_mid', ['nma', 'nma_d', 'nma_x', 'nmp', 'nmp_d', 'nmp_x', 'nmc', 'nmc_d', 'nmc_x', 'nma_t', 'nmg_t'], 3072), ('n_small', ['nmb', 'nmb_d', 'nmb_x', 'npa', 'npa_d', 'npa_x', 'npb', 'npb_d', 'npb_x', 'npc', 'npc_d', 'npc_x', 'nat', 'nat_d', 'nat_x', 'nmo', 'nmo_d', 'nmo_x', 'npa_t', 'npb_t', 'npc_t', 'nmb_t', 'nat_t', 'nmo_t'], 3072), ('n_aa', ['n88', 'n88_d', 'n88_x', 'nfv', 'nfv_d', 'nfv_x', 'n88_t', 'nfv_t'], 3072), ('n_wall', ['nwall', 'ngate', 'bluff', 'bluff2', 'bluffl', 'bluffr', 'shingle'], 2048), ('n_villa', ['v1', 'v2', 'v3'], 2048)]
def cnf(burn=0):
    def cn(k):   # poured concrete of the Norman coast, mixed on the spot from whatever sand and pebbles were near: no two pours alike. Boards of the mould, pebbles showing, cracks, rust, lime, weed, mud at the foot, old paint
        z=k.xyz(2);hh=lambda q,a:k.m('FRACT',k.mul(k.m('SINE',k.add(k.mul(q,12.9),a)),437.5))
        c=k.mix(lin('#6f695d'),lin('#a39c8b'),k.st(.34,.66,k.noise(.8,6,.65)));c=k.mix(c,lin('#94784f'),k.mul(k.st(.46,.58,k.noise(.33,4,.6,off=21)),.72));c=k.mix(c,lin('#565d60'),k.mul(k.st(.49,.6,k.noise(.4,4,.6,off=33)),.78));c=k.mix(c,lin('#d0c8b6'),k.mul(k.st(.58,.7,k.noise(.55,5,.65,off=41)),.5))
        lf=k.m('FLOOR',k.m('DIVIDE',k.add(z,k.mul(k.noise(.5,2,off=3),.25)),.93));c=k.tint(c,k.add(.78,k.mul(hh(lf,1.3),.4)))   # each day's pour has a shade of its own
        bz=k.m('DIVIDE',z,.26);bd=k.m('FRACT',bz);c=k.tint(c,k.add(.92,k.mul(hh(k.m('FLOOR',bz),4.1),.16)));ln=k.st(.07,.0,bd);c=k.mix(c,k.tint(c,.7),k.mul(ln,k.mul(.6,k.st(.45,.65,k.noise(.8,4,off=44)))));sm=k.st(.05,.0,k.m('FRACT',k.m('DIVIDE',k.add(z,.1),.93)));c=k.mix(c,k.tint(c,.5),k.mul(sm,.6))
        pb=k.n('TexVoronoi');k.put(pb.inputs['Vector'],k.pos());pb.inputs['Scale'].default_value=7;pq=k.mul(k.st(.32,.2,pb.outputs[0]),k.st(.48,.6,k.noise(.7,5,off=4)));c=k.mix(c,k.mix(lin('#6f5e48'),lin('#cfc8b8'),pb.outputs[1]),k.mul(pq,.75))
        pt=k.mul(k.st(.55,.59,k.noise(.42,5,.62,off=52)),k.st(.42,.58,k.noise(2.6,6,.7,off=8)));c=k.mix(c,lin('#5f6647'),k.mul(pt,.55));p2=k.mul(k.st(.57,.61,k.noise(.4,5,.62,off=71)),k.st(.42,.58,k.noise(2.8,6,.7,off=18)));c=k.mix(c,lin('#7d5b3a'),k.mul(p2,.5))
        lm=k.st(.6,.74,k.noise(1.5,5,.65,3,3,.16,61));c=k.mix(c,lin('#ddd8ca'),k.mul(lm,.45));st=k.st(.5,.7,k.noise(1.1,5,.65,2.4,2.4,.2,7));c=k.mix(c,lin('#3f3a32'),k.mul(st,.62));rs=k.st(.62,.72,k.noise(1.6,4,.6,3,3,.18,15));c=k.mix(c,lin('#85492a'),k.mul(rs,.6))
        up=k.st(.75,.95,k.nrm(2));c=k.mix(c,lin('#66693e'),k.mul(k.mul(up,k.st(.46,.62,k.noise(.9,6,.7,off=9))),.8));c=k.mix(c,lin('#4b4438'),k.mul(k.mul(up,k.st(.52,.66,k.noise(1.4,5,.7,off=27))),.6))
        mud=k.mul(k.st(2.1,.55,k.add(z,k.mul(k.noise(1.2,6,.7),1.5))),k.st(-2.6,-.2,z));c=k.mix(c,lin('#54422c'),k.mul(mud,.85))
        cr=k.mul(k.st(.007,.001,k.m('ABSOLUTE',k.sub(k.noise(.42,5,.55,off=14),.5))),k.st(.54,.6,k.noise(.5,3,off=19)));c=k.mix(c,lin('#26221d'),k.mul(cr,.85))
        if burn:
            so=k.st(.62-.2*burn,.74-.12*burn,k.noise(.55,6,.7,off=88));c=k.mix(c,lin('#191714'),k.mul(so,.55+.3*burn));sp=k.st(.62,.66,k.noise(2.2,5,.7,off=93));c=k.mix(c,lin('#c4bba8'),k.mul(sp,.6))
        return grime(k,c,.85),.95,0,k.add(k.add(k.mul(ln,-.02),k.mul(cr,-.03)),k.add(k.mul(pq,.022),k.mul(k.noise(9,5),.022)))
    return cn
cn=cnf()
MDEF.update(cnd=cnf(.35),cnx=cnf(1),cn=cn,gungrey=rust('#4a4032','#2c2824','#565c50',.30),grn=rust('#4a3a28','#33291e','#59603f',.34),dyel=rust('#5a4028','#3a2c20','#a08a58',.32),rail=rust('#6a3c24','#40281a',None),st1=stonew('#8f8672','#a89d86',.7,.34))
D=0   # 0 whole, 1 battered (it still fights), 2 blown in for good
mk0=mk
def mk(name,V,F,mat,**q):return mk0(name,V,F,{1:'cnd',2:'cnx'}.get(D,mat) if mat=='cn' else mat,**q)
def sag(x,y,a,rx=0,dy=0):   # what follows has come down (only in a wreck): turned about x,y until unsag()
    MX.append(MX[-1]@(Matrix.Translation((x,y+dy,0))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Translation((-x,-y,0))) if D==2 else MX[-1])
def unsag():MX.pop()
def slabs(L):   # broken pieces of the roof with their steel, lying about a wreck
    if D==2:
        for x,z,q in L:
            a=u(0,TAU)
            with at(x,.18*q+.05,z,a,u(-.45,.45),u(-.4,.4)):
                o=box('cn',1.5*q,.42*q,1.1*q,0,0,0,b=.07);soften(o,[(.75*q,.1,.5*q,.35*q),(-.7*q,.1,-.4*q,.3*q)]);[tube('rebar',[(-.7*q,.02,k),(-.95*q,.1,k+u(-.1,.1)),(-1.2*q,u(.1,.5),k+u(-.2,.2))],.028,4) for k in(-.3*q,.05,.35*q)]
def vp(mat,P,y0,y1,b=.08,top=1.0,seg=1):   # a plan [[x,z],..] pulled up from y0 to y1
    a=sum(P[i][0]*P[(i+1)%len(P)][1]-P[(i+1)%len(P)][0]*P[i][1] for i in range(len(P)))
    if a<0:P=P[::-1]
    n=len(P);V=[(x,y0,z) for x,z in P]+[(x*top,y1,z*top) for x,z in P];F=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    return mk('vp',V,F,mat,bevel=b,seg=seg)
def hole(o,P,y0,y1,mat='dark'):   # a vertical cut with plan P
    g=CUR[0];group('_c');c=vp(mat,P,y0,y1,0);GR['_c'].clear();CUR[0]=g;cutw(o,c)
def chips(o,L):soften(o,L,'raw')
def hits(o,L):
    if D:soften(o,[(x,y,z,q*(1 if D==1 else 1.55)) for x,y,z,q in L]+([(x+u(-.9,.4),y-u(0,.7),z*u(.55,.9),q*1.1) for x,y,z,q in L[:2]] if D==2 else []),'raw')
    chips(o,[(x+u(-.3,.3),y,z+u(-.3,.3),u(.12,.26)) for x,y,z,r in L[:3]])
def rods(L):
    for x,y,z in L:tube('rebar',[(x,y,z),(x+u(-.2,.2),y+.35,z+u(-.2,.2)),(x+u(-.5,.5),y+u(.3,.7),z+u(-.5,.5))],.03,4,cap=False)
def apron(rx,rz,n,h=.5,r0=.9,x0=0,z0=0,mats=('spoilm','spoilm','raw')):   # loose earth where the concrete meets the ground
    for i in range(n):
        a=u(0,TAU);e=u(r0,r0+.12);x,z=x0+math.cos(a)*rx*e,z0+math.sin(a)*rz*e;m=R.choice(mats);q=u(.2,.55)
        if x>-2.4 or abs(z)>1.75:lump(m,x,-.05,z,q,h,1,30)   # never in the way in at the back
def rubble(rx,rz,n,x0=0,z0=0):
    if D:
        for i in range(n*(D*2-1)):
            a=u(0,TAU);e=u(.5,1.15 if D==1 else 1.4);x,z=x0+math.cos(a)*rx*e,z0+math.sin(a)*rz*e;q=u(.15,.7)
            if x>-2.4 or abs(z)>1.75:lump('raw',x,.05,z,q,.6,1,25)
def bank2(P,h,w):   # earth thrown against a wall along the line P, sloping outward
    for (x0,z0),(x1,z1) in zip(P,P[1:]):
        l=math.hypot(x1-x0,z1-z0);an=math.atan2(z1-z0,x1-x0)
        with at((x0+x1)/2,0,(z0+z1)/2,-an):grid('bankm',lambda a,b,l=l:((a-.5)*(l+w*.7*(b)),-.12+h*(1-b)**1.25*(.85+.15*math.sin(a*9+x0))*min(1,a*5+.02,(1-a)*5+.02)+u(-.05,.05),b*w),12,8,smooth=70)
MDEF.update(bankm=lambda k:(lambda c:(c,.97,0,k.add(k.mul(k.noise(4,6,.7),.16),k.mul(k.noise(15,4),.05))))(k.mix(k.mix(lin('#566233'),lin('#7f7d45'),k.st(.35,.65,k.noise(1.2,6,.7))),k.mix(lin('#5b4a36'),lin('#8a7355'),k.noise(2,5)),k.st(.5,.64,k.noise(.8,6,.7,off=5)))))
def door(x,y,z,w=.9,h=1.7,ax='x',m='grn'):
    if ax=='x':box('dark',.2,h,w,x,y+h/2,z,b=0);box(m,.09,h*.96,w*.9,x-.12,y+h/2,z,.12,b=.02)
    else:box('dark',w,h,.2,x,y+h/2,z,b=0);box(m,w*.9,h*.96,.09,x,y+h/2,z+.12,.12,b=.02)
TR={}   # the plans of the dug trenches, for the hole in the ground: model -> [[x,z],..]
def dug(x0,z0,sd=1,dep=1.55,l1=3.0,l2=6.2,dr=1,lip1=1,hw=.72):   # the way in at the back: a trench that slopes down, turns a right angle and ends at a steel door
    cx=x0-l1;Z=lambda z:z0+sd*z;P=[[x0,Z(-hw)],[cx-hw,Z(-hw)],[cx-hw,Z(l2)],[cx+hw,Z(l2)],[cx+hw,Z(hw)],[x0,Z(hw)]]
    g=CUR[0];group('_t');c=vp('dark',P,-1,1,0);TR[g]=TR.get(g,[])+[[[round(v.co.x,2),round(-v.co.y,2)] for v in list(c.data.vertices)[:6]]];GR['_t'].clear();CUR[0]=g;bpy.data.objects.remove(c)
    grid('spoilm',lambda a,b:(x0-a*(l1+hw),-dep+u(-.03,.03),Z(-hw+b*2*hw)),10,5);ys=lambda z:-dep*(1-max(0,(z-hw))/(l2-hw))
    grid('spoilm',lambda a,b:(cx-hw+b*2*hw,ys(hw+a*(l2-hw))+u(-.03,.03),Z(hw+a*(l2-hw))),14,5)
    for i in range(int(l2/.42)):z=hw+.2+i*.42;(z<l2-.2) and box('wood2',hw*1.5,.05,.2,cx,ys(z)+.05,Z(z),0,b=0)
    for i in range(int(l1/.42)):box('wood2',.2,.05,hw*1.5,x0-.3-i*.42,-dep+.05,Z(0),b=0)
    for (xa,za),(xb,zb) in((P[0],P[1]),(P[1],P[2]),(P[3],P[4]),(P[4],P[5])):   # planks and posts hold the sides
        l=math.hypot(xb-xa,zb-za);an=-math.atan2(zb-za,xb-xa);n=int(dep/.25)+1
        for j in range(n):box('wood2',l+.05,.225,.07,(xa+xb)/2+u(-.02,.02),-dep+.14+j*(dep/n),(za+zb)/2+u(-.015,.015),an,b=0)
        k=max(2,int(l/1.15))
        for i in range(k+1):x,z=xa+(xb-xa)*i/k,za+(zb-za)*i/k;tube('wood2',[(x,-dep,z),(x,.18,z)],.06,6)
        nx,nz=-(zb-za)/l,(xb-xa)/l
        q=[(xa,-dep-.1,za),(xb,-dep-.1,zb),(xb,.02,zb),(xa,.02,za)];mk('w',[(x-sd*0+nx*sd*.05,y,z+nz*sd*.05) for x,y,z in q],[(0,1,2,3),(3,2,1,0)],'spoilm',smooth=None)
    E=[(P[1],P[2]),(P[3],[P[4][0],P[4][1]+sd*1.5])]+([(P[0],P[1]),(P[4],P[5])] if lip1 else [])
    for a,b in E:   # the dug out earth along both sides, sandbags on it at the bend
        bank2([a,b] if sd>0 else [b,a],.5,1.25)
    for a,b in E[:1]:
        for i in range(int(l2*.75/.8)):bag(a[0]-.2,.55,a[1]+sd*(.35+i*.8),math.pi/2)
    if lip1:[bag(P[0][0]-.5-i*.82,.55,P[0][1]-sd*.2,0) for i in range(int(l1/.82))]
    if dr:
        box('cn',.35,dep+.5,2*hw+.7,x0-.02,-dep/2+.2,z0,b=.04);door(x0-.22,-dep,z0,.95,1.72)
        for q in(-1,1):box('cn',1.1,dep+.62,.24,x0-.6,-dep/2+.28,z0+q*(hw+.1),b=.05)
        box('cn',.95,.24,2*hw+.5,x0-.5,.42,z0,b=.05)
def steps(x0,dep,top=.2,w=1.4,z0=0):   # up from the trench to the floor of an open position
    n=3;box('cn',.5,dep+.1,w+.3,x0+.22,-dep/2-top/2-.05,z0,b=.02)
    for i in range(n):h=(dep-top)*(n-i)/(n+1);box('wood2',.3,h,w,x0-.18-i*.3,-dep+h/2,z0,b=.015)
def rot(an):return at(0,0,0,-an)
def dyer(base):   # both states of one model
    def d(f):
        def go(q):
            global D
            D=1 if q.endswith('_d') else 2 if q.endswith('_x') else 0;R.seed(sum(map(ord,base)));group(q);f()
        M_(base)(go);M_(base+'_d')(go);M_(base+'_x')(go)
    return d
def part(n,seed):   # the piece that turns: gun and crew, the origin on its axis
    def d(f):
        def go(q):
            global D
            D=0;R.seed(seed);group(n);f()
        M_(n)(go)
    return d
def gca(el):tube('gungrey',[(0,0,0),(2.2,2.2*el,0),(5.0,5.0*el,0)],[.17,.14,.105],12);tube('gungrey',[(5.0,5.0*el,0),(5.6,5.6*el,0)],.19,12);prism('gungrey',[[.5,-.95],[.62,-.95],[.35,.95],[.22,.95]],-1.15,1.15,b=.02);box('gungrey',1.6,.35,.5,-.4,-.2,0,b=.05)
@part('nca_t',31)
def _():gca(.06);lathe('gungrey',(-.1,-1.6,0),'y',[[0,.9],[.2,.9],[.3,.5],[1.4,.35]],16)
def gcb(el):tube('gungrey',[(-.4,0,0),(1.2,1.2*el,0),(3.4,3.4*el,0)],[.2,.17,.13],12);tube('gungrey',[(3.3,3.3*el,0),(3.6,3.6*el,0)],.17,12);prism('dyel',[[.55,-.9],[.63,-.9],[.4,.85],[.32,.85]],-.95,.95,b=.02);[wheel(-.1,-.55,s*1.0,.62,.16) for s in(-1,1)]
@part('ncb_t',32)
def _():gcb(.08)
def gcc(el):
    lathe('gungrey',(0,0,0),'y',[[0,1.7],[.25,1.7],[.3,1.2],[.9,1.0]],20);P=[[1.6*math.cos(a)+.1,1.75*math.sin(a)] for a in[(-1.5+i*3.0/10) for i in range(11)]]+[[-1.5,1.6],[-1.5,-1.6]];o=vp('gungrey',P,.5,2.35,.12,.88);tube('gungrey',[(1.2,1.35,0),(2.4,1.35+1.2*el,0),(6.6,1.35+5.4*el,0)],[.3,.24,.16],14);tube('gungrey',[(1.0,1.35,0),(2.0,1.35+.8*el,0)],.42,14);box('dark',.1,.22,.5,1.62,1.75,-.95,b=0)
@part('ncc_t',33)
def _():gcc(.13)
def gma(el):tube('gungrey',[(0,0,0),(1.4,1.4*el,0),(3.2,3.2*el,0)],[.13,.1,.075],10);prism('gungrey',[[.35,-.5],[.42,-.5],[.3,.55],[.24,.55]],-.8,.8,b=.02);lathe('gungrey',(-.1,-1.0,0),'y',[[0,.45],[.8,.25]],10)
@part('nma_t',34)
def _():gma(.04)
def gmg():tube('gungrey',[(-.4,.1,0),(1.0,.1,0)],[.075,.055],8);box('gungrey',.7,.16,.13,-.5,.1,0,b=.02)
# ---- H677: the 88 that fired along the beach. The long wall on the sea side hides the muzzle flash from the ships
@dyer('nca')
def _():
    an=-.86
    with rot(an):
        o=vp('cn',[[-5.6,-4.7],[3.6,-4.7],[3.6,4.3],[-5.6,4.3]],-.3,4.3,.12)
        for w,d,h0,h1 in((7.0,.85,.3,4.6),(5.7,1.7,.55,3.85),(4.4,2.55,.8,3.45),(3.1,4.6,1.05,3.05)):hole(o,[[3.7-d,-.95-w/2],[3.9,-.95-w/2],[3.9,-.95+w/2],[3.7-d,-.95+w/2]],h0,h1,'cn' if d<3 else 'dark')
        hits(o,[(3.7,4.4,-4.4,1.4),(-2,4.4,-3.9,1.2),(3.4,2.2,3.0,1.0)])
        w=prism('cn',[[3.2,-.3],[7.8,-.3],[7.8,2.5],[6.9,3.3],[3.2,4.3]],2.7,4.35,b=.12);hits(w,[(7.6,2.6,3.6,1.5),(5.4,3.9,3.6,.8)])
        sag(-5.4,4.1,-.15,.05);r=vp('cn',[[-5.8,-4.9],[3.8,-4.9],[4.1,-4.55],[4.1,-4.35],[2.9,-4.35],[2.9,-3.7],[2.1,-3.7],[2.1,1.8],[2.9,1.8],[2.9,2.5],[4.3,2.5],[4.3,3.8],[3.6,4.5],[-5.8,4.5]],4.1,4.95,.14);hits(r,[(4.2,4.8,3.2,1.4),(-5,4.9,3.8,1.2)])
        vp('bankm',[[-4.8,-3.8],[.9,-3.7],[1.1,2.3],[-1.5,3.3],[-4.8,3.1]],4.9,5.12,.1)
        for i in range(26):lump('bankm',u(-4.8,1.0),5.0,u(-3.6,3.2),u(.3,.7),.35,1,40)
        unsag();slabs([(6.2,-3.4,1.3),(5.2,.2,1.0),(7.6,-1.2,.9),(.5,-6.4,1.1)])
        if D==2:
            with at(1.6,1.6,-.95,.28,-.2):gca(0)
        dug(-5.6,.2,-1)
        o=vp('cn',[[-7.2,-3.7],[-5.5,-3.7],[-5.5,-3.0],[-7.2,-3.0]],-.3,1.8,.08);o=vp('cn',[[-7.2,3.4],[-5.5,3.4],[-5.5,4.1],[-7.2,4.1]],-.3,1.8,.08)
        for i in range(9):tube('rebar',[(-5+i*.95,4.9,-4.8),(-5+i*.95,5.2,-4.85),(-4.9+i*.95,5.2,-4.95)],.03,4)
        bank2([[-5.8,-4.7],[2.9,-4.7]][::-1],2.2,2.6);rods([(3.9,4.8,-2.2),(4,4.7,-3)] if D else []);apron(7.0,5.6,34);rubble(6,5,26,2,-1)
# ---- H669: a field gun in a plain block with a stepped mouth, the steps throw shells and splinters outward
@dyer('ncb')
def _():
    o=vp('cn',[[-5.2,-5.0],[3.2,-5.0],[4.6,-3.9],[4.6,3.9],[3.2,5.0],[-5.2,5.0]],-.3,3.9,.12)
    for d,w0,w1,h0,h1,m in((1.0,7.2,8.0,.25,4.3,'cn'),(1.9,5.8,6.5,.5,3.5,'cn'),(2.8,4.4,5.1,.75,3.15,'cn'),(5.4,3.1,3.7,1.0,2.8,'dark')):hole(o,[[4.7-d,-w0/2],[4.9,-w1/2],[4.9,w1/2],[4.7-d,w0/2]],h0,h1,m)
    hits(o,[(4.6,3.6,3.2,1.5),(3.6,1.6,-4.7,1.1),(-5,3.6,-4.6,1.2)])
    sag(-5.2,3.7,-.14,-.05);r=vp('cn',[[-5.4,-5.2],[3.4,-5.2],[4.9,-4.15],[4.9,-3.95],[3.7,-3.65],[3.7,-3.0],[2.8,-2.9],[2.8,2.9],[3.7,3.0],[3.7,3.65],[4.9,3.95],[4.9,4.15],[3.4,5.2],[-5.4,5.2]],3.7,4.45,.13);hits(r,[(4.8,4.3,4,1.3),(-1,4.6,5,1.1)]);r=vp('cn',[[-4.6,-4.2],[1.2,-4.2],[2.0,-3.4],[2.0,3.4],[1.2,4.2],[-4.6,4.2]],4.4,4.95,.15);hits(r,[(2,5,1.8,1.2)])
    vp('bankm',[[-4.2,-3.6],[.6,-3.6],[1.2,-1],[1.1,2.8],[-2,3.6],[-4.2,3.2]],4.9,5.1,.1);[lump('bankm',u(-4.2,1.0),4.98,u(-3.6,3.5),u(.3,.7),.35,1,40) for _ in range(24)]
    unsag();slabs([(6.0,1.8,1.3),(5.6,-2.4,1.1),(7.4,-.4,.8),(1.5,6.4,1.0)])
    if D==2:
        with at(1.7,1.3,.2,.4,-.25):gcb(0)
    dug(-5.2,0,1);bank2([[-5.2,-5.0],[2.6,-5.0]][::-1],2.7,2.6);bank2([[-5.2,5.0],[2.6,5.0]],2.7,2.6);rods([(4.9,4.2,1.2),(5,4.1,2)] if D else []);apron(6.4,7.2,34);rubble(6,5.4,26,2,0)
# ---- M272: the naval gun of the Longues battery, a round open mouth under a thick peaked roof, earth heaped over the back
@dyer('ncc')
def _():
    fr=[(4.4*math.cos(a)+.2,5.4*math.sin(a)) for a in[(-1.45+i*2.9/14) for i in range(15)]]
    o=vp('cn',[[-6.4,-5.4]]+[list(p) for p in fr]+[[-6.4,5.4]],-.3,3.7,.1)
    fan=[[-.6,-1.3]]+[[-.6+8*math.cos(a),-0+7*math.sin(a)] for a in[(-1.02+i*2.04/8) for i in range(9)]]+[[-.6,1.3]];hole(o,fan,1.05,3.5,'cn');hole(o,[[-3.6,-1.9],[.6,-1.9],[.6,1.9],[-3.6,1.9]],1.0,3.45,'dark')
    hits(o,[(4.2,1.0,2.6,1.2),(-.5,3.4,5.2,1.2)])
    sag(-6.2,3.6,-.13,.06);big=[(5.7*math.cos(a)+.3,6.1*math.sin(a)) for a in[(-1.5+i*3.0/16) for i in range(17)]];r=vp('cn',[[-6.6,-6.0]]+[list(p) for p in big]+[[-6.6,6.0]],3.55,4.75,.28,seg=2);hits(r,[(5.6,4.4,-2.2,2.0),(2.5,4.6,5,1.2),(5.3,4.5,1.8,.9)])
    r2=vp('cn',[[-6.0,-5.0]]+[[4.6*math.cos(a)-.4,5.0*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-6.0,5.0]],4.7,5.25,.18);hits(r2,[(3.6,5.2,-2,1.4)])
    unsag();slabs([(6.4,-2.6,1.5),(6.8,1.6,1.2),(5.6,4.4,1.0),(8.2,-.4,.9)]);grid('bankm',lambda a,b:(-7.6+a*9.6,max(-.1,((5.75 if D<2 else 5.75-max(0,a*9.6-1.4)*.16) if .16<a else 5.75*a/.16)*(0 if a<.15 and abs(b-.5)*17.5<1.35 else 1)*(1-max(0,abs(2*b-1)-.62)/.38)**1.1*min(1,(1.0-a)*(9 if abs(2*b-1)>.5 else 99)+.02)*(1 if a<.72 else 1-(a-.72)*.55)+.14*math.sin(a*15)*math.cos(b*19)),(b-.5)*17.5),30,30)
    for i in range(17):a=-1.45+i*2.9/16;x,z=5.6*math.cos(a)+.3,6.0*math.sin(a);D<2 and tube('rebar',[(x,4.7,z),(x+.05,5.05,z),(x+.2*math.cos(a),5.1,z+.2*math.sin(a))],.03,4)
    if D==2:
        with at(.4,.6,0,.4,-.13,.08):gcc(-.05)
    for s in(-1,1):prism('cn',[[-6.2,-.3],[-8.0,-.3],[-8.0,.4],[-6.5,4.3],[-6.2,4.3]],s*1.45-.2,s*1.45+.2,b=.08)
    dug(-6.4,0,1,l1=3.6)
    rods([(5.4,4.3,-2),(5.5,4.2,-1.2),(5.2,4.2,-3)] if D else []);apron(6.6,7,30);rubble(6,5,30,3,0)
# ---- H667: the small 50 mm of Le Ruquet
@dyer('nma')
def _():
    with rot(-.7):
        o=vp('cn',[[-3.6,-2.7],[2.3,-2.7],[2.3,3.0],[-3.6,3.0]],-.3,2.9,.1)
        for w,d,h0,h1 in((4.5,.6,.4,3.2),(3.5,1.25,.65,2.6),(2.4,3.0,.9,2.25)):hole(o,[[2.4-d,-.35-w/2],[2.6,-.35-w/2],[2.6,-.35+w/2],[2.4-d,-.35+w/2]],h0,h1,'cn' if d<2 else 'dark')
        hits(o,[(2.2,2.8,-2.2,1.1),(-1.5,2.9,-2.7,.9)])
        w=prism('cn',[[2.0,-.3],[5.2,-.3],[5.2,1.5],[4.5,2.2],[2.0,2.9]],1.9,3.05,b=.1);hits(w,[(5.1,1.6,2.5,1.1)])
        sag(-3.6,2.75,-.16,.06);r=vp('cn',[[-3.8,-2.95],[2.7,-2.95],[2.8,-2.65],[1.75,-2.6],[1.75,-2.1],[1.1,-2.05],[1.1,1.35],[1.75,1.4],[1.75,1.9],[2.8,1.95],[2.8,2.8],[2.3,3.2],[-3.8,3.2]],2.75,3.45,.12);hits(r,[(2.7,3.3,2.5,1.0)])
        [lump('bankm',u(-3.2,.4),3.45,u(-2.3,2.5),u(.3,.7),.3,1,40) for _ in range(22)];unsag();slabs([(4.0,-1.8,.9),(4.6,.2,.8),(1.0,-4.2,.8)])
        if D==2:
            with at(1.2,1.15,-.5,.3,-.25):gma(0)
        dug(-3.6,.2,-1,l1=2.6,l2=5.4);bank2([[-3.6,-2.7],[1.8,-2.7]][::-1],1.7,1.8);apron(4.6,3.9,24);rubble(4,3.4,18,1,-.5)
def tur_mb():
    P=[[1.55,-.75],[1.55,.75],[1.0,1.18],[-.6,1.3],[-1.6,1.0],[-1.95,.5],[-1.95,-.5],[-1.6,-1.0],[-.6,-1.3],[1.0,-1.18]];o=vp('dyel',P,0,.95,.06,.9);hits(o,[]);box('dyel',.35,.75,1.55,1.5,.48,0,b=.08);lathe('dyel',(1.6,.5,0),'x',[[0,.3],[.35,.27],[.4,.2],[.75,.19]],14);tube('gungrey',[(2.2,.5,0),(3.3,.5,0)],[.13,.115],12);tube('dark',[(3.29,.5,0),(3.31,.5,0)],.08,10);tube('gungrey',[(1.7,.5,-.5),(2.3,.5,-.5)],.04,6)
    lathe('dyel',(-.85,.93,.45),'y',[[0,.38],[.3,.36],[.32,.3],[.36,0]],14);box('dyel',.6,.06,.5,.2,.95,-.5,b=.02);box('dyel',.5,.4,1.3,-2.05,.45,0,b=.05)
    [box('dark',.06,.09,.22,-.85+math.cos(a)*.37,1.13,.45+math.sin(a)*.37,-a,b=0) for a in[i*TAU/6 for i in range(6)]]
def tur_pa():
    lathe('grn',(0,0,0),'y',[[0,.98],[.45,.95],[.75,.78],[.9,.5],[.94,0]],16,smooth=60);lathe('grn',(-.1,.86,0),'y',[[0,.42],[.25,.38],[.38,.2],[.4,0]],12,smooth=60);box('grn',.4,.5,.75,.8,.42,0,b=.1);tube('gungrey',[(.95,.45,0),(1.75,.47,0)],[.1,.075],10);tube('gungrey',[(.95,.45,.24),(1.4,.46,.24)],.035,6);[box('dark',.05,.05,.2,.82*math.cos(a),.7,.82*math.sin(a),-a,b=0) for a in(1.2,-1.2)]
def tur_pc():vp('grn',[[.85*math.cos(i*TAU/8+TAU/16),.85*math.sin(i*TAU/8+TAU/16)] for i in range(8)],0,.75,.04,.92);lathe('grn',(0,.74,0),'y',[[0,.36],[.22,.34],[.28,.42],[.34,.4],[.36,0]],12);box('grn',.25,.4,.4,.8,.36,0,b=.05);tube('gungrey',[(.9,.38,0),(1.4,.39,0)],.05,8)

def mg42(x,y,z=0):   # on the rail of the ring
    tube('gungrey',[(x,.05,z),(x,y,z)],.05,6);box('gungrey',.95,.16,.12,x,y+.07,z,b=.02);tube('gungrey',[(x+.4,y+.09,z),(x+1.25,y+.1,z)],.062,8);tube('dark',[(x+1.25,y+.1,z),(x+1.33,y+.1,z)],.075,8);prism('wood',[[x-.95,y-.06],[x-.45,y+.03],[x-.45,y+.14],[x-.95,y+.12]],z-.045,z+.045,b=.02);tube('wood',[(x-.32,y,z),(x-.42,y-.2,z)],.04,6)
    for i in range(9):box('brass',.05,.03,.1,x+.05,y+.04-.012*i*i,z+.1+i*.06,b=0)
def man(x,z,y0,a,arms,lean=.0,head=.0):   # from the waist up, field grey, steel helmet
    with at(x,y0,z,a,-lean):
        PR=[[0,.27],[.35,.27],[.62,.31],[.86,.30],[.98,.2],[1.04,.11],[1.1,.1]]
        grid('felt',lambda a_,b_:(PR[int(round(b_*6))][1]*.74*math.cos(a_*TAU),PR[int(round(b_*6))][0]-.35,PR[int(round(b_*6))][1]*math.sin(a_*TAU)),16,6)
        lathe('skin',(.04,.74,0),'y',[[0,.1],[.1,.15],[.24,.155],[.34,.1],[.36,0]],12,smooth=60)
        with at(.05,.9,0,0,-head):lathe('steelh',(0,0,0),'y',[[-.05,.255],[0,.25],[.06,.215],[.18,.19],[.26,.1],[.28,0]],16,smooth=50);box('steelh',.12,.07,.4,.1,.0,0,b=.03)
        tube('leather',[(-.17,.62,-.2),(.2,.05,.12)],.03,5);[box('leather',.1,.13,.1,.2,.02,s*.12,b=.02) for s in(-1,1)]
        for sh,el,ha in arms:tube('felt',[sh,el,ha],[.105,.09,.07],8);lathe('skin',(ha[0],ha[1]-.05,ha[2]),'y',[[0,.03],[.05,.07],[.1,.03]],8)
MDEF.update(felt=solid('#5a6252',.25,.02,6),skin=solid('#b58a6c',.2,.0,6),steelh=rust('#3c3a30','#2f2d26','#4a5145',.2),leather=solid('#2c241c',.3,.01,6),brass=rust('#7a5a24','#5a4018','#b8923c',.3))
@M_('npa_t')
def _(q_):R.seed(61);group('npa_t');tur_pa()
@M_('npc_t')
def _(q_):R.seed(62);group('npc_t');tur_pc()
@M_('nmb_t')
def _(q_):R.seed(63);group('nmb_t');tur_mb()
@M_('npb_t')
def _(q_):
    # the gun and its two men: they turn together
    R.seed(64);group('npb_t');mg42(.62,.62)
    man(-.22,-.05,.12,0,[((.02,.5,-.27),(.22,.28,-.34),(.42,.42,-.1)),((.02,.5,.27),(.1,.25,.36),(.3,.36,.1))],.14,.06)
    man(-.2,.62,.02,.35,[((.02,.5,-.27),(.3,.35,-.3),(.62,.5,-.12)),((.02,.5,.27),(.25,.25,.34),(.55,.42,.12))],.1,.0);box('grn',.42,.24,.2,.55,.12,.72,.2,b=.02)
# ---- the one of the films: a curved front with a long slit, two machine guns in it, on top of the bluff
@dyer('nmp')
def _():
    arc=lambda r,z,a0=1.35,n=16,x0=-1.6:[[x0+r*math.cos(a),z*math.sin(a)] for a in[(-a0+i*2*a0/n) for i in range(n+1)]]
    o=vp('cn',[[-4.2,-4.4]]+arc(5.0,4.9)+[[-4.2,4.4]],-.4,4.4,.1);hole(o,[[-.2,-3.3]]+arc(7.4,5.2,.98,12)+[[-.2,3.3]],2.85,3.5,'dark');hole(o,[[2.4,-3.9]]+arc(7.4,6.2,.98,12)+[[2.4,3.9]],2.6,3.7,'cn')
    hits(o,[(3.2,3.9,1.8,1.5),(1.2,1.6,-4.2,1.1),(-2,4.2,4.4,1.0)])
    sag(-4.4,4.25,-.13,.07);r=vp('cn',[[-4.5,-4.9]]+arc(5.8,5.6,1.4,18)+[[-4.5,4.9]],4.25,5.2,.22,seg=2);hits(r,[(4.0,5.0,1.6,1.9),(-3,5.1,-4.8,1.2)]);r=vp('cn',[[-4.2,-4.1]]+arc(4.6,4.6,1.35,16)+[[-4.2,4.1]],5.15,5.65,.16);hits(r,[(2.6,5.6,1.4,1.2)])
    vp('bankm',[[-4.4,-3.4],[-.2,-3.6],[1.2,-1.6],[1.4,1.2],[-.4,3.5],[-4.4,3.3]],5.6,5.8,.1);[lump('bankm',u(-4,1.0),5.67,u(-3.3,3.3),u(.3,.75),.35,1,40) for _ in range(24)]
    # the guns stand back in the dark of the slit, only the crews know them (nmg_t)
    if D==2:
        for z,a in((-1.75,.7),(1.75,-.4)):
            with at(1.6,2.75,z,a,-.3):gmg()
    for i in range(13):a=-1.2+i*.2;D<2 and bag(-1.6+5.3*math.cos(a),5.25,5.15*math.sin(a),-a+math.pi/2)
    unsag();slabs([(5.4,2.2,1.4),(5.8,-1.6,1.2),(7.2,.4,.9),(3.0,6.6,1.0)])
    # the rooms behind it run back under the slope and come out at the foot of it
    o=vp('cn',[[-10.6,-3.3],[-4.0,-3.3],[-4.0,3.3],[-10.6,3.3]],-.4,3.0,.1);r=vp('cn',[[-10.95,-3.5],[-8.8,-3.5],[-8.8,3.5],[-10.95,3.5]],2.9,3.45,.12);hits(r,[(-10.8,3.3,2.4,1.1)])
    def md(a,b):
        x=2.0-a*17.0;z=(b-.5)*16.4;h=min(5.35,5.35-(-3.9-x)*.27);w=1-max(0,min(1,(abs(z)-3.3)/(4.2+.35*math.sin(x*1.3)+.2*math.sin(x*3.1))))
        if x<-10.7:h*=max(0,1-(-10.7-x)/(4.0+.25*math.sin(z*1.7)));
        if x>-3.9:h=(4.5 if D<2 else 3.6)*min(1,max(0,(2.0+.3*math.sin(z*2)-x)/4.6))**.8
        w=w*w*(3-2*w);y=h*w*(.96+.05*math.sin(x*1.3+z)*math.cos(z*.9));
        if x>-3.6 and abs(z)<4.3:y=min(y,2.2)
        return(x,-2.4 if x<-10.2 and abs(z)<1.7 else -.12 if y<.06 else y+u(-.04,.04),z)
    grid('bankm',md,62,50,smooth=70)
    for q in(-1,1):prism('cn',[[-10.3,-.3],[-14.6,-.3],[-14.6,.75],[-13.9,1.25],[-10.9,3.5],[-10.3,3.5]],q*1.75-.24,q*1.75+.24,b=.08)
    dug(-10.6,0,1,l1=5.4,l2=6.6,lip1=0)
    rods([(3.9,4.9,1.2),(4.1,4.8,2)] if D else []);apron(5.4,5.8,22);rubble(5,5,24,1.5,0)
@part('nmg_t',35)
def _():   # one machine gun in a slit and the man behind it
    gmg();man(-1.1,0,-.48,0,[((.02,.5,-.27),(.3,.35,-.25),(.7,.5,-.05)),((.02,.5,.27),(.3,.3,.25),(.65,.48,.06))],.1)
# ---- a tank turret on a low block (VK 30.01 with its short 75, as at WN68)
@dyer('nmb')
def _():
    o=vp('cn',[[-3.8,-2.6],[-2.8,-3.3],[2.8,-3.3],[3.8,-2.6],[3.8,2.6],[2.8,3.3],[-2.8,3.3],[-3.8,2.6]],-.4,1.15,.14,.95);hits(o,[(3.6,1,1.6,1.3),(-2,1.1,-3.1,1.0)])
    lathe('gungrey',(.2,1.12,0),'y',[[0,1.55],[.12,1.55],[.13,1.3]],24,cap=False);slabs([(4.6,1.4,.8),(3.9,-2.6,.8)])
    if D==2:
        with at(.8,.95,.3,.9,-.12,.3):tur_mb()
    box('dark',.8,.1,.8,-2.7,1.16,-1.6,b=0);box('grn',.75,.07,.75,-2.7,1.2,-1.6,b=.02);[bag(math.cos(a)*3.5,1.25,math.sin(a)*2.9,-a+math.pi/2) for a in[-.9+i*.26 for i in range(8)] if D<2];bank2([[-3.8,3.2],[3.4,3.2]],.95,1.5);bank2([[3.4,-3.2],[-3.8,-3.2]],.95,1.5);apron(4.4,4.0,30,.45);rubble(4,3.4,16)
# ---- M262: the two floors of the fire control post on the cliff, the upper roof on steel posts
@dyer('nmc')
def _():
    fr=[[3.6*math.cos(a)+.6,3.6*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]
    o=vp('cn',[[-5.2,-3.6]]+fr+[[-5.2,3.6]],-.3,2.5,.1);slot=[[4.4*math.cos(a)*1.4+.6,4.4*math.sin(a)*1.4] for a in[(-1.05+i*2.1/10) for i in range(11)]]+[[2.5,1.7],[2.5,-1.7]];hole(o,slot,1.25,1.75,'dark');hits(o,[(4,1.5,1.5,1.2),(-2,2.4,3.5,1.0)])
    r=vp('cn',[[-5.4,-3.8]]+[[4.2*math.cos(a)+.7,4.0*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-5.4,3.8]],2.4,3.05,.14);hits(r,[(4.7,2.8,-1.2,1.2)])
    sag(-4.8,3.0,-.1,.05);up=[[2.6*math.cos(a)-.2,2.9*math.sin(a)] for a in[(-1.4+i*2.8/10) for i in range(11)]];o=vp('cn',[[-5.0,-2.9],[-2.6,-2.9],[-2.6,2.9],[-5.0,2.9]],3.0,4.6,.08);o=vp('cn',up+[[-2.6,2.9],[-2.6,-2.9]],3.0,3.75,.07);[tube('gungrey',[(x*.93,3.7,z*.93),(x*.93,4.6 if not(D and i>6) else 4.1,z*.93)],.08,8) for i,(x,z) in enumerate(up)]
    with at(0,0,0,0,(0,-.02,-.12)[D]):r=vp('cn',[[-5.2,-3.2]]+[[3.3*math.cos(a)-.1,3.4*math.sin(a)] for a in[(-1.4+i*2.8/12) for i in range(13)]]+[[-5.2,3.2]],4.55,5.25,.16,seg=2);hits(r,[(3.2,5,1.5,1.4),(-2,5.2,-3,1.1)])
    lathe('gungrey',(.4,3.7,0),'y',[[0,.2],[.35,.2],[.4,.34],[.6,.34],[.62,0]],12);box('gungrey',.18,.18,1.9,.4,4.15,0,b=.04);[lump('bankm',u(-4.8,1.5),5.25,u(-2.6,2.6),u(.3,.7),.3,1,40) for _ in range(22) if D<2];unsag();slabs([(5.4,1.8,1.2),(5.8,-1.4,1.0),(2.2,5.2,.9)])
    dug(-5.2,0,1);bank2([[-5.2,3.6],[1.5,3.6]],1.8,1.9);bank2([[1.5,-3.6],[-5.2,-3.6]],1.8,1.9);D<2 and tube('gungrey',[(-4.4,5.2,2),(-4.4,8.6,2)],.05,5);apron(5.2,4.8,26);rubble(4.6,4,20,1,0)
# ---- small ones: a Renault R35 turret on its ring; the ring stand with a machine gun; an FT turret
def tob(r,h=.75):
    P=[[r*math.cos(i*TAU/8+TAU/16),r*math.sin(i*TAU/8+TAU/16)] for i in range(8)];return vp('cn',P,-.4,h,.1,.9)
@dyer('npa')
def _():
    o=tob(2.7);hits(o,[(2,.7,1.4,1.0)]);vp('cn',[[-4.2,-1.0],[-2.0,-1.0],[-2.0,1.0],[-4.2,1.0]],-.4,.55,.08);box('dark',.9,.05,.8,-3.2,.57,0,b=0);lathe('gungrey',(0,.72,0),'y',[[0,1.05],[.1,1.05],[.12,.9]],20,cap=False);slabs([(3.0,1.2,.7),(2.4,-2.2,.6)])
    if D==2:
        with at(.5,.5,.3,.9,.1,.42):tur_pa()
    [D<2 and bag(math.cos(a)*2.4,.85,math.sin(a)*2.4,-a+math.pi/2) for a in[1.6+i*.36 for i in range(6)]];apron(3.0,3.0,26,.4);rubble(2.6,2.6,12)
@dyer('npb')
def _():
    o=tob(2.5,.6);hole(o,[[.95*math.cos(i*TAU/8+TAU/16),.95*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.2,1,'dark');hits(o,[(1.8,.6,-1.2,1.0)]);vp('cn',[[-4.4,-1.05],[-1.9,-1.05],[-1.9,1.05],[-4.4,1.05]],-.4,.5,.08);box('dark',.9,.05,.8,-3.5,.52,0,b=0)
    lathe('gungrey',(0,.58,0),'y',[[0,.95],[.07,.95],[.07,.86]],20,cap=False)
    slabs([(2.8,.8,.6),(2.0,-2.2,.6)])
    if D==2:
        with at(.4,.55,0,.7,-.5):mg42(.75,.3)
    dug(-4.35,0,1,1.45,2.4,5.0)
    [bag(math.cos(a)*2.1,.7,math.sin(a)*2.1,-a+math.pi/2) for a in[1.5+i*.4 for i in range(5)]];apron(2.8,2.8,26,.4);rubble(2.4,2.4,12)
@dyer('npc')
def _():
    o=tob(2.5);hits(o,[(1.8,.7,1.3,1.0)]);slabs([(2.9,-.9,.6),(1.8,2.4,.6)])
    if D==2:
        with at(.6,.45,-.2,-.8,.15,-.5):tur_pc()
    lathe('gungrey',(0,.72,0),'y',[[0,.95],[.1,.95],[.12,.8]],20,cap=False)
    apron(2.8,2.8,26,.4);rubble(2.5,2.5,12)
# ---- Vf69: a mortar in an eight-sided pit, the view painted round its rim
def mor81():lathe('gungrey',(-.35,.02,0),'y',[[0,.4],[.06,.38],[.1,0]],14);tube('gungrey',[(-.35,.1,0),(.4,1.5,0)],.09,12);[tube('gungrey',[(.22,1.15,0),(.85,.05,s*.42)],.035,6) for s in(-1,1)]
@dyer('nmo')
def _():   # sunk in the ground: only the collar shows, the crew and the mortar stand 1.35 down, level with the trench that leads in
    F=-1.35;oc=lambda r:[[r*math.cos(i*TAU/8+TAU/16),r*math.sin(i*TAU/8+TAU/16)] for i in range(8)]
    o=vp('cn',oc(3.25),-1.75,.13,.07);hole(o,oc(2.55),F,1,'cn');hole(o,[[-4,-.62],[-1.8,-.62],[-1.8,.62],[-4,.62]],F,1,'cn');dug(-2.98,0,1,1.35,2.5,5.4,0);hits(o,[(2.8,.13,1.2,.9)])
    TR[CUR[0]]=TR.get(CUR[0],[])+[oc(3.05),[[-3.4,-.7],[-2.3,-.62],[-2.3,.62],[-3.4,.7]]]
    lathe('cn',(0,F-.05,0),'y',[[0,.8],[.18,.75],[.2,0]],16)
    for i in range(8):   # shelves for the bombs in the wall
        if i in(3,4):continue
        a=i*TAU/8+TAU/8;box('dark',.5,.45,1.1,2.3*math.cos(a),F+.55,2.3*math.sin(a),-a,b=0);[tube('gungrey',[(2.12*math.cos(a)-q*.28*math.sin(a),F+.4,2.12*math.sin(a)+q*.28*math.cos(a)),(2.12*math.cos(a)-q*.28*math.sin(a),F+.72,2.12*math.sin(a)+q*.28*math.cos(a))],[.09,.05],7) for q in(-1,0,1)]
    if D==2:
        with at(.2,F+.14,.2,.7,-.75):mor81()
    [box('grn',.6,.28,.34,-.9,F+.14,z,.3,b=.02) for z in(-1.5,1.45)]
    ring=[1.2+k*.27 for k in range(17) if abs(((1.2+k*.27)%TAU)-math.pi)>.42];[bag(3.55*math.cos(a),.12,3.55*math.sin(a),-a+math.pi/2) for a in ring];apron(4.1,4.1,22,.35)
@part('nmo_t',36)
def _():
    F=-1.35
    with at(0,F+.14,0):mor81()
    def face(x,z,tx=.1,tz=0):return -math.atan2(tz-z,tx-x)
    def leg(P):tube('felt',P,[.135,.115,.085],9);f=P[-1];box('leather',.32,.13,.13,f[0]+.07,f[1]-.03,f[2],b=.03)
    x,z=.42,-1.12;a_=face(x,z,.3)   # one stands and lets a bomb into the tube
    man(x,z,F+.8,a_,[((.02,.5,-.27),(.3,.45,-.24),(.62,.72,-.05)),((.02,.5,.27),(.3,.45,.24),(.62,.72,.06))],.08)
    with at(x,F,z,a_):[leg([(0,.78,q*.13),(.07+.05*q,.44,q*.15),(-.02+.12*q,.12,q*.16)]) for q in(-1,1)]
    with at(x,F+.8,z,a_):lathe('gungrey',(.68,.5,0),'y',[[0,.02],[.06,.07],[.2,.075],[.32,.03],[.34,.07],[.42,.07],[.42,0]],10)
    x,z=-.35,1.2;a_=face(x,z,-.2)   # the other kneels at the sight
    man(x,z,F+.42,a_,[((.02,.5,-.27),(.3,.35,-.22),(.68,.42,-.08)),((.02,.5,.27),(.28,.3,.25),(.6,.3,.12))],.1)
    with at(x,F,z,a_):leg([(0,.42,-.13),(.44,.46,-.16),(.42,.12,-.16)]);leg([(0,.42,.13),(.14,.12,.16),(-.36,.12,.16)])
# ---- the open ring stand of a 50 mm
def legm(P,m='felt'):
    tube(m,P,[.135,.115,.085],9);f=P[-1];box('leather',.32,.13,.13,f[0]+.07,f[1]-.03,f[2],b=.03)
def gun50():   # the 50 mm on its post with the shield; origin on the axis it turns on
    el=-.15 if D else .04
    with at(0,-.15,0,.5 if D else 0):lathe('gungrey',(0,0,0),'y',[[0,.7],[.1,.7],[.15,.32],[.85,.26]],14);prism('dyel',[[.55,.55],[.63,.55],[.4,1.75],[.32,1.75]],-.85,.85,b=.02);[prism('dyel',[[-.2,.6],[.55,.55],[.35,1.6],[-.1,1.3]],s*.85-.03,s*.85+.03,b=.01) for s in(-1,1)];tube('gungrey',[(-.5,1.1,0),(1.2,1.1+1.2*el,0),(3.1,1.1+3.1*el,0)],[.13,.1,.075],10);tube('gungrey',[(3.05,1.1+3.05*el,0),(3.3,1.1+3.3*el,0)],.11,10)
@M_('nat_t')
def _(q_):   # gun, shield and the two men who serve it from behind the shield: they turn as one
    global D
    D=0;R.seed(91);group('nat_t');gun50();F=-.2
    tube('gungrey',[(.1,1.0,-.2),(-.05,1.0,-.42)],.03,6);lathe('gungrey',(-.05,1.0,-.46),'z',[[0,.17],[.04,.17],[.05,.03],[.08,0]],14)
    x,z=-.42,-.62;man(x,z,F+.44,-.05,[((.02,.5,-.27),(.24,.4,-.24),(.44,.68,.0)),((.02,.5,.27),(.24,.48,.26),(.46,.66,.32))],.08)   # the gunner kneels at the sight, a hand on the wheel
    with at(x,F,z,-.05):legm([(0,.44,-.13),(.42,.48,-.17),(.4,.12,-.17)]);legm([(0,.44,.13),(.12,.12,.15),(-.38,.12,.15)])
    x,z=-1.0,.52;man(x,z,F+.76,.32,[((.02,.5,-.27),(.26,.34,-.3),(.6,.46,-.2)),((.02,.5,.27),(.26,.3,.2),(.5,.4,.0))],.16)   # the loader stands stooped with the next round
    with at(x,F,z,.32):[legm([(-.02,.76,q*.13),(.12+.05*q,.42,q*.16),(-.04+.14*q,.12,q*.17)]) for q in(-1,1)]
    with at(x,F+.76,z,.32):tube('brass',[(.3,.42,-.16),(.72,.5,-.13)],.055,9);tube('gungrey',[(.72,.5,-.13),(.92,.54,-.115)],[.05,.012],9)
@dyer('nat')
def _():
    o=vp('cn',[[3.2*math.cos(i*TAU/8+TAU/16),3.2*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.4,.8,.1,.93);hole(o,[[2.2*math.cos(i*TAU/8+TAU/16),2.2*math.sin(i*TAU/8+TAU/16)] for i in range(8)],-.2,1.2,'cn');hole(o,[[-4,-.6],[-1.8,-.6],[-1.8,.6],[-4,.6]],-.1,1.2,'cn');hits(o,[(2.4,.8,-1.4,1.1)])
    dug(-2.95,0,1,.95,2.5,4.6,0);steps(-2.95,.95)
    if D==2:gun50()
    slabs([(2.6,1.8,.7),(3.3,-.8,.6)]);[bag(math.cos(a)*2.8,.9,math.sin(a)*2.8,-a+math.pi/2) for a in[-1.1+i*.31 for i in range(8)]];[box('grn',.6,.28,.35,-1.2,.0,z,.3,b=.02) for z in(-1.2,1.1)];apron(3.4,3.4,28,.4);rubble(3,3,14)
def seated(x,z,y0,a,arms,lean=.05,head=0):   # on a seat, feet on the rest in front
    man(x,z,y0,a,arms,lean,head)
    with at(x,y0,z,a):[legm([(-.02,-.02,q*.13),(.42,.02,q*.17),(.5,-.38,q*.17)]) for q in(-1,1)]
def stand(x,z,y0,a,arms,lean=.05,head=0):
    man(x,z,y0+.8,a,arms,lean,head)
    with at(x,y0,z,a):[legm([(0,.8,q*.13),(.05+.05*q,.44,q*.15),(-.04+.12*q,.12,q*.16)]) for q in(-1,1)]
AR=lambda x,y,w=.12:[((.02,.5,-.27),(x*.45,y*.5+.18,-.26),(x,y,-w)),((.02,.5,.27),(x*.45,y*.5+.18,.26),(x,y,w))]
# ---- the 88: Flak 36 on its cross mount
def g88(el):
    lathe('dyel',(0,0,0),'y',[[.42,.62],[.5,.62],[.56,.42],[1.05,.36],[1.1,.55],[1.18,.55],[1.2,0]],20)
    for q in(-1,1):prism('dyel',[[-.75,1.1],[.55,1.1],[.4,1.75],[.12,1.95],[-.2,1.95],[-.65,1.45]],q*.34-.045,q*.34+.045,b=.02);tube('dyel',[(.35,1.0,q*.42),(.62,1.55+.7*el,q*.42)],.07,9)
    with at(0,1.78,0,0,el):
        box('dyel',2.0,.2,.34,.35,-.2,0,b=.04);box('gungrey',.62,.42,.42,-.72,0,0,b=.05);box('gungrey',.16,.3,.5,-.98,0,0,b=.03)
        tube('gungrey',[(-.5,0,0),(1.7,0,0)],[.17,.155],16);tube('gungrey',[(1.65,0,0),(3.1,0,0),(4.55,0,0)],[.125,.1,.078],16);tube('gungrey',[(4.4,0,0),(4.62,0,0)],.092,14);tube('dark',[(4.62,0,0),(4.63,0,0)],.05,10)
        for k in range(5):tube('white',[(2.5+k*.13,0,0),(2.545+k*.13,0,0)],.118,14)
        tube('dyel',[(-.35,.27,0),(1.75,.27,0)],.095,12);tube('dyel',[(1.75,.27,0),(1.82,.27,0)],.06,12);tube('dyel',[(-.3,-.36,0),(1.45,-.36,0)],.08,12);box('dyel',.08,.75,.3,1.2,-.02,0,b=.02)
    # the shield: two tall plates with the slot for the barrel, the sides bent back
    with at(.78,0,0,0,.12):
        for q in(-1,1):
            mk('sh',[(0,.75,q*.2),(0,2.2,q*.2),(0,2.2,q*.95),(0,1.9,q*1.15),(0,.95,q*1.15),(0,.75,q*1.0),(.05,.75,q*.2),(.05,2.2,q*.2),(.05,2.2,q*.95),(.05,1.9,q*1.15),(.05,.95,q*1.15),(.05,.75,q*1.0)],[(0,1,2,3,4,5),(11,10,9,8,7,6)]+[(i,(i+1)%6,(i+1)%6+6,i+6) for i in range(6)]+[((i+1)%6,i,i+6,(i+1)%6+6) for i in range(6)],'dyel',smooth=None)
            with at(0,0,q*1.15,q*1.0):box('dyel',.05,.92,.42,0,1.42,q*.2,b=.01)
        box('dyel',.05,.28,.5,.0,.88,0,b=.01)
    for q in(-1,1):box('dyel',.1,.05,.3,-.15,.92,q*.95,b=.02);tube('dyel',[(-.15,.9,q*.95),(-.05,.62,q*.5)],.04,7);lathe('gungrey',(.12,1.25,q*.62),'z',[[0,.2],[.03,.2],[.05,.03],[.09,0]],16)
    box('gungrey',.4,.5,.3,-.55,.95,-.75,b=.04);[lathe('dark',(-.62+.18*k,1.2,-.75),'y',[[0,.07],[.05,.07],[.06,0]],10) for k in(0,1)]
def cham(x0,x1,w,c):   # a rectangle with its corners cut off
    return [[x0,-w+c],[x0+c,-w],[x1-c,-w],[x1,-w+c],[x1,w-c],[x1-c,w],[x0+c,w],[x0,w-c]]
@dyer('n88')
def _():   # a square pit of heavy concrete with cut corners; the ammunition lies in thick blocks built out on both sides, a blast wall covers the way in
    IN=cham(-3.55,3.55,3.55,1.15);IN2=cham(-3.8,3.8,3.8,1.2);way=[[-6.4,-.75],[-2.9,-.75],[-2.9,.75],[-6.4,.75]]
    f=vp('cn',cham(-5.3,5.3,5.3,2.1),-.45,.45,.1,.965);hole(f,cham(-3.7,3.7,3.7,1.2),.02,2,'cn');hole(f,[[-6.4,-.85],[-2.9,-.85],[-2.9,.85],[-6.4,.85]],.02,2,'cn')
    o=vp('cn',cham(-4.95,4.95,4.95,1.85),-.3,1.2,.1);hole(o,IN,.04,2,'cn');hole(o,IN2,.98,2,'cn');hole(o,way,.04,2,'cn');hits(o,[(4.7,1.15,1.7,1.3),(-1.2,1.2,-4.7,1.1),(3.6,.6,-4.3,1.0)])
    for q in(-1,1):
        b=vp('cn',[[-2.5,q*3.5],[2.5,q*3.5],[2.5,q*5.5],[2.0,q*6.0],[-2.0,q*6.0],[-2.5,q*5.5]][::q],-.45,1.55,.1);hits(b,[(1.8*q,1.5,q*5.7,1.1)])
        for x in(-1.55,0,1.55):   # shelves for the rounds
            hole(b,[[x-.6,q*3.3],[x+.6,q*3.3],[x+.6,q*4.7],[x-.6,q*4.7]][::q],.2,1.12,'dark')
            if D and R.random()<.5:continue
            for y in(.33,.55,.77):[tube('brass',[(x+k*.17,y,q*3.62),(x+k*.17,y,q*4.6)],.072,8) for k in range(-2,3) if not(y>.7 and R.random()<.4)]
        box('cn',5.2,.16,.35,0,1.6,q*3.72,b=.04)
    vp('cn',cham(-3.6,3.6,3.6,1.17),-.3,.075,.01);vp('cn',[[-5.9,-.77],[-3.3,-.77],[-3.3,.77],[-5.9,.77]],-.3,.07,.01)
    # the way in at the back, with a wall set across it on one side
    for q in(-1,1):box('cn',1.3,1.35,.42,-5.25,.6,q*.98,b=.06)
    dug(-5.85,0,1,.95,2.5,4.8,0);steps(-5.85,.95,-.04)
    for x,z,a in((-2.6,-2.3,.8),(2.5,-2.5,-.7)):box('wood2',1.25,.32,.45,x,.2,z,a,b=.02);[tube('wood',[(x-.4*math.cos(a)*k,.2,z+.4*math.sin(a)*k),(x-.4*math.cos(a)*k,.4,z+.4*math.sin(a)*k)],.03,5) for k in(-1,1)]
    # the cross: two long girders with their jacks
    for a,l in((0,2.55),(math.pi/2,2.1)):
        with at(0,0,0,a+(.3 if D else 0)):
            box('dyel',l*2,.24,.3,0,.12,0,b=.03);[lathe('dyel',(q*l,-.2,0),'y',[[0,.26],[.06,.26],[.1,.1],[.55,.09],[.57,0]],12) for q in(-1,1)]
    lathe('dyel',(0,-.05,0),'y',[[0,.7],[.45,.62],[.48,0]],20)
    slabs([(5.6,1.2,1.1),(3.2,-5.4,1.0),(1.4,.6,.7)])
    if D==2:
        with at(.2,-.25,0,.6,-.12,.14):g88(-.2)
    [D<2 and bag(4.45,1.32,-2.0+k*.82,math.pi/2) for k in range(6)];apron(6.0,6.0,34,.4);rubble(5,5,22)
@M_('n88_t')
def _(q_):
    global D
    D=0;R.seed(93);group('n88_t');g88(.36);F=.04
    seated(-.18,.98,.95,-.02,AR(.42,.3));seated(-.18,-.98,.95,.02,AR(.42,.3))   # the two layers at their wheels
    stand(-1.75,.42,F,.22,[((.02,.5,-.27),(.3,.4,-.27),(.62,.52,-.12)),((.02,.5,.27),(.24,.3,.27),(.45,.42,.1))],.1)   # the loader with a round nearly as long as his arm
    with at(-1.75,F+.8,.42,.22,.12):tube('brass',[(.2,.46,0),(.85,.52,0)],.062,11);tube('gungrey',[(.85,.52,0),(1.05,.54,0),(1.18,.555,0)],[.052,.04,.008],11)
    stand(-1.55,-1.35,F,-.25,[((.02,.5,-.27),(.3,.55,-.3),(.24,.84,-.1)),((.02,.5,.27),(.3,.55,.3),(.24,.84,.1))],-.05,-.15)   # the chief with field glasses
    with at(-1.55,F+.8,-1.35,-.25):[tube('dark',[(.2,.88,q*.05),(.42,.92,q*.06)],[.035,.05],8) for q in(-1,1)]
# ---- the four barrels: Flakvierling 38
def gfv(el):
    lathe('dyel',(0,0,0),'y',[[.3,.78],[.38,.78],[.42,.4],[.62,.32],[.66,0]],20)
    for q in(-1,1):prism('dyel',[[-.35,.55],[.35,.55],[.22,1.2],[-.12,1.2]],q*.3-.035,q*.3+.035,b=.015)
    with at(0,1.12,0,0,el):
        box('dyel',.75,.16,.95,0,-.05,0,b=.03)
        for q in(-1,1):
            for y in(-.02,.3):
                z=q*(.4 if y<.1 else .5);box('gungrey',1.0,.15,.12,-.1,y,z,b=.02);tube('gungrey',[(.4,y,z),(.75,y,z)],.058,10);tube('gungrey',[(.75,y,z),(1.75,y,z)],[.04,.032],10);tube('gungrey',[(1.72,y,z),(1.98,y,z)],[.036,.062],10,cap=False);tube('gungrey',[(-.6,y,z),(-.72,y,z)],.045,8)
                P=[(-.05,y+.03,z+q*.06),(-.03,y+.08,z+q*.24),(.0,y+.17,z+q*.4)];tube('dark',P,.062,6)   # the curved magazines
            prism('dyel',[[-.3,-.1],[.3,-.1],[.22,.42],[-.2,.42]],q*.62-.02,q*.62+.02,b=.01)
    with at(.62,0,0,0,.18):   # the shield in three parts, open in the middle for the barrels
        for q in(-1,1):
            box('dyel',.035,1.05,.38,0,1.02,q*.86,b=.01)
            with at(0,0,q*1.05,q*.75):box('dyel',.035,.85,.5,0,1.0,q*.24,b=.01)
        box('dyel',.035,.34,1.4,0,.66,0,b=.01);box('dyel',.035,.18,.5,0,1.5,0,b=.01)
    lathe('dyel',(-.95,.52,0),'y',[[0,.2],[.05,.24],[.1,.2],[.11,0]],14);tube('dyel',[(-.95,.52,0),(-.45,.42,0)],.05,8);tube('dyel',[(-1.1,.6,0),(-1.2,.95,0)],.03,6);box('dyel',.05,.28,.36,-1.2,1.0,0,b=.02)
    tube('gungrey',[(-.42,1.4,0),(-.1,1.62,0),(-.02,1.75,0)],.025,6);lathe('gungrey',(-.02,1.78,-.02),'z',[[0,.13],[.02,.13],[.03,.11],[.04,.13]],14,cap=False);[lathe('gungrey',(-.42,1.02,q*.3),'z',[[0,.15],[.03,.15],[.04,0]],14) for q in(-1,1)]
@dyer('nfv')
def _():   # the gun stands high in an eight-sided ring; steps lead down to a sunk yard for the crew and its ammunition, and from there the trench goes off
    oc=lambda r:[[r*math.cos(i*TAU/8+TAU/16),r*math.sin(i*TAU/8+TAU/16)] for i in range(8)]
    Y=cham(-9.3,-3.45,2.45,1.15);way=[[-4.4,-.8],[-2.0,-.8],[-2.0,.8],[-4.4,.8]];out=[[-12,-.62],[-8.8,-.62],[-8.8,.62],[-12,.62]]
    a=vp('cn',cham(-11.2,-2.2,4.4,2.0),-1.4,.32,.1,.955);b=vp('cn',cham(-10.3,-2.6,3.45,1.55),-1.45,.78,.1)
    big=lambda e:(cham(-9.3-e,-3.45+e,2.45+e,1.15+e*.4),[[-12,-.62-e],[-8.8,-.62-e],[-8.8,.62+e],[-12,.62+e]],[[-4.4,-.8-e],[-2.0,-.8-e],[-2.0,.8+e],[-4.4,.8+e]])
    for o,e in((a,.16),(b,0)):hole(o,big(e)[0],-.95-e*.2,2,'cn');hole(o,big(e)[1],-.95-e*.2,2,'cn')
    c=vp('cn',oc(4.6),-1.4,.55,.1,.93);d=vp('cn',oc(3.65),-1.45,1.42,.1)
    for o,e in((d,0),(c,.1),(b,.2),(a,.3)):hole(o,oc(2.72+e),.15-e*.2,3,'cn');hole(o,big(e)[2],.15-e*.2,3,'cn')
    for o,e in((d,.05),(c,.1)):hole(o,big(e)[0],-.95-e*.3,3,'cn')
    hits(d,[(3.3,1.4,1.0,1.2),(.6,1.3,-3.5,1.0)]);hits(b,[(-8.8,.75,-3.0,1.1)])
    vp('cn',oc(2.76),-.1,.185,.01);vp('cn',[[-3.6,-.82],[-2.2,-.82],[-2.2,.82],[-3.6,.82]],-1.2,.18,.01);vp('cn',cham(-9.34,-3.4,2.5,1.17),-1.3,-.915,.01);vp('cn',[[-10.8,-.64],[-9.0,-.64],[-9.0,.64],[-10.8,.64]],-1.3,-.92,.01)
    for k in range(4):h=1.1*(4-k)/5;box('cn',.36,h,1.6,-3.6-k*.34,-.95+h/2,0,b=.03)
    box('cn',2.6,.5,.62,-6.2,-.7,-2.1,b=.04);box('cn',.9,.62,.9,-4.4,-.64,1.95,b=.04)   # a bench and a step to look over the wall
    for x,z in((-8.2,1.9),(-7.3,2.0)):
        with at(x,-.95,z,.1):box('grn',.75,.34,.45,0,.17,0,b=.03);box('grn',.7,.32,.43,.04,.51,0,.2,b=.03)
    dug(-10.75,0,1,.95,2.4,5.0,0);TR[CUR[0]]=TR.get(CUR[0],[])+[cham(-9.45,-3.3,2.6,1.15),[[-11.2,-.7],[-9.0,-.62],[-9.0,.62],[-11.2,.7]]]
    if not D:stand(-6.6,.9,-.95,-.5,[((.02,.5,-.27),(.3,.3,-.27),(.55,.3,-.16)),((.02,.5,.27),(.3,.3,.27),(.55,.3,.16))],.04)
    if not D:
        with at(-6.6,-.15,.9,-.5):box('grn',.3,.3,.5,.62,.28,0,b=.02)
    for a in(0,TAU/3,-TAU/3):
        with at(0,0,0,a+(.4 if D else 0)):box('dyel',1.35,.13,.24,.75,.25,0,b=.03);lathe('dyel',(1.4,.15,0),'y',[[0,.2],[.05,.2],[.08,.07],[.3,.07],[.32,0]],12)
    lathe('dyel',(0,.15,0),'y',[[0,.75],[.2,.7],[.22,0]],20)
    for x,z,a in((1.55,1.35,-.7),(1.5,-1.45,.7)):box('grn',.75,.32,.45,x,.32,z,a,b=.03);box('grn',.7,.05,.42,x+.05,.5,z,a+.1,b=.02)
    [tube('brass',[(x,.18,z),(x+.12*math.cos(q),.18,z+.12*math.sin(q))],.022,5) for x,z,q in[(u(-1.2,1.0),u(-1.9,1.9),u(0,6)) for _ in range(34)]]
    slabs([(4.6,1.4,.9),(3.6,-3.0,.8),(-6,-.8,.7)])
    if D==2:
        with at(.2,-.2,0,.6,-.2,.2):gfv(-.15)
    apron(4.75,4.75,16,.35);[lump('spoilm',-6.6+5.0*math.cos(q),-.05,4.55*math.sin(q),.4,.4,1,30) for q in[1.1+k*.25 for k in range(5)]+[-1.1-k*.25 for k in range(5)]];rubble(4,4,16)
@M_('nfv_t')
def _(q_):
    global D
    D=0;R.seed(95);group('nfv_t');
    with at(0,.05,0):
        gfv(.5)
        seated(-.95,0,.66,0,AR(.5,.42,.22),-.06,-.2)   # the gunner between the barrels
        for q in(-1,1):
            stand(-.5,q*1.5,.1,q*.75,[((.02,.5,-.27),(.3,.42,-.26),(.58,.55,-.08)),((.02,.5,.27),(.3,.42,.26),(.58,.55,.08))],.1)
            with at(-.5,.9,q*1.5,q*.75):tube('dark',[(.5,.5,-.14),(.6,.6,0),(.62,.74,.12)],.06,6)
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

def bluffm(k):
    z=k.nrm(2);g=k.mix(lin('#5b6a37'),lin('#878549'),k.st(.35,.65,k.noise(.7,6,.7)));g=k.mix(g,lin('#a2955f'),k.mul(k.st(.55,.7,k.noise(2.6,5,off=6)),.55));e=k.mix(lin('#7a6748'),lin('#a8926a'),k.st(.35,.65,k.noise(1.1,6,.7,off=2)));f=k.m('MAXIMUM',k.st(.74,.6,k.add(z,k.mul(k.sub(k.noise(.6,5,off=8),.5),.35))),k.mul(k.st(.62,.7,k.noise(.45,6,.7,off=5)),.8));return k.mix(g,e,f),.97,0,k.add(k.mul(k.noise(2.2,7,.75),.3),k.mul(k.noise(13,4),.06))
def pebm(k):
    v=k.n('TexVoronoi');k.put(v.inputs['Vector'],k.pos());v.inputs['Scale'].default_value=3.4;c=k.mix(lin('#8d877a'),lin('#c9c2b0'),v.outputs[1]);c=k.mix(c,lin('#6a5f50'),k.mul(k.st(.3,.6,v.outputs[0]),.6));return c,.9,0,k.mul(k.st(.6,.0,v.outputs[0]),.12)
MDEF.update(shrub=lambda k:(k.mix(lin('#3c4a26'),lin('#6f7a3c'),k.st(.35,.65,k.noise(5,5))),.97,0,k.mul(k.noise(9,5),.12)),bluffm=bluffm,pebm=pebm,slate2=tin('#4a5058',.36),tile3=rtile('#a0482c'))
def bluff_(q,sd,e0=0,e1=0):
    # a steep grass slope toward the sea (+z), a long easy one behind
    R.seed(sd);group(q);L_,H=24,7.2
    def f(a,b):
        w=.9*math.sin(a*TAU+sd)+.5*math.sin(a*2*TAU+sd*2);g=abs(math.sin(a*TAU*1.5+sd))**6*1.6
        if b<.5:t=b/.5;z=9.5-7.6*t+w*t-g*t;y=H*(t**.8)*(1-.12*g*(1-t))
        else:t=(b-.5)/.5;z=1.9+w*(1-t)-g*(1-t)-13*t;y=H*(1-t*t*(3-2*t))
        ex=1
        if e1:q=min(1,(1-a)/.5);ex=q*q*(3-2*q)
        if e0:q=min(1,a/.5);ex=q*q*(3-2*q)
        y*=ex;z=z*(.62+.38*ex) if b<.5 else z
        return ((a-.5)*L_,-.15+y*(1+.05*math.sin(a*TAU+b*5))+u(-.09,.09)*(1 if .02<a<.98 else 0),z)
    grid('bluffm',f,44,30,smooth=60)
    for i in range(18):x=u(-11.5,11.5);lump('spoilm',x,u(-.05,.1),u(9.2,11),u(.2,.6),.55,1,30)
    for i in range(16):
        x,t=u(-11,0 if e1 else 11),u(.1,.9);x=abs(x) if e0 else x;y=H*t**.8;z=9.5-7.6*t;[lump('shrub',x+u(-.6,.6),y+u(-.1,.25),z+u(-.5,.5),u(.25,.55),.75,2,60,.16) for _ in range(5)]
@M_('bluff')
def _(q_):bluff_('bluff',1)
@M_('bluff2')
def _(q_):bluff_('bluff2',4)
@M_('bluffl')
def _(q_):bluff_('bluffl',2,1,0)
@M_('bluffr')
def _(q_):bluff_('bluffr',3,0,1)
@M_('shingle')
def _(q_):
    R.seed(91);group('shingle');grid('pebm',lambda a,b:((a-.5)*16,-.1+1.0*math.sin(min(1,b*1.4)*math.pi*.5)*(1 if b<.7 else 1-((b-.7)/.3)**2)*(.85+.15*math.sin(a*TAU*2)),(.5-b)*5+.3*math.sin(a*TAU)),40,12,smooth=60)
    for i in range(70):lump('pebm',u(-7.8,7.8),u(0,.7),u(-1.5,1.2),u(.1,.24),.6,1,40)
def villa(q,sd,wall,rf,l,w,h,fl,nx,nz,timber=0,tower=0):
    # a house on the sea front turned into a strongpoint: bricked-up windows, a concrete gun slit at its foot, sandbags, shell holes. Front to the sea is +z
    R.seed(sd);group(q);o=block(wall,l,w,h,fl,nx,nz,trim='st2',win=(1.05,1.5),skip=.06);soften(o,[(l/2,h-1,u(-2,2),1.5),(u(-2,2),h*.55,w/2,1.1),(-l/2,h*.6,u(-2,2),.9)]);rh=w*.62
    for s in(-1,1):
        q_=mk('rf',[(-l/2-.5,h-.1,s*(w/2+.6)),(l/2+.5,h-.1,s*(w/2+.6)),(l/2+.5,h+rh,0),(-l/2-.5,h+rh,0),(-l/2-.5,h-.3,s*(w/2+.6)),(l/2+.5,h-.3,s*(w/2+.6)),(l/2+.5,h+rh-.2,0),(-l/2-.5,h+rh-.2,0)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],rf,smooth=None);soften(q_,[(u(-3,3),h+rh*.5,s*w*.25,u(1,1.7))],'wood2')
        for i in range(8):tube('wood2',[(-l*.44+i*l*.125,h,s*(w/2+.3)),(-l*.44+i*l*.125,h+rh-.35,0)],.08,4)
    for s in(-1,1):
        g=prism(wall,[[-w/2,h-.1],[w/2,h-.1],[0,h+rh-.1]],-.15,.15,b=0);g.data.transform(Matrix.Rotation(math.pi/2,4,'Z')@Matrix.Translation((0,0,0)));g.data.transform(Matrix.Translation((s*(l/2-.15),0,0)))
        if timber:
            for z0,y0,z1,y1 in((-w*.3,h,-w*.3,h+rh*.38),(0,h,0,h+rh*.9),(w*.3,h,w*.3,h+rh*.38),(-w*.44,h+.1,w*.44,h+.1),(-w*.25,h+rh*.48,w*.25,h+rh*.48)):tube('wood2',[(s*(l/2+.03),y0,z0),(s*(l/2+.03),y1,z1)],.1,4)
    if timber:
        for s in(-1,1):
            for i in range(nx+1):box('wood2',.16,h/fl-.2,.1,-l/2+l*i/nx,h-h/fl/2,s*(w/2+.03),b=0)
            for y in(h-h/fl,h-.15):box('wood2',l,.17,.1,0,y,s*(w/2+.03),b=0)
    if tower:
        o=box(wall,3.2,h+3.6,3.2,l/2-1.2,(h+3.6)/2,w/2-1.2,b=.03);lathe(rf,(l/2-1.2,h+3.5,w/2-1.2),'y',[[0,2.7],[.3,2.6],[3.8,0]],4,a0=math.pi/4,smooth=None);[box('dark',.1,1.1,.8,l/2+.42,y,w/2-1.2,b=0) for y in(3,6,h+1.8)];[box('dark',.8,1.1,.1,l/2-1.2,y,w/2+.42,b=0) for y in(3,6,h+1.8)]
    chimney(-l*.28,-w*.12,h+rh*.55,2.4);chimney(l*.22,w*.05,h+rh*.7,2.0)
    # the gun slit: a block of concrete built into the ground floor
    o=vp('cn',[[-l*.32,w/2-.6],[l*.22,w/2-.6],[l*.17,w/2+1.5],[-l*.27,w/2+1.5]],-.3,2.3,.12);hole(o,[[-l*.2,w/2+.4],[l*.1,w/2+.4],[l*.15,w/2+1.8],[-l*.25,w/2+1.8]],.95,1.5,'dark');[lump('bag',-l*.3+i*.55,2.35,w/2+.9,.32,.55,1,40) for i in range(int(l*.9))]
    for i in range(3):x=-l/2+l*(i+.5)/nx;box('brick2',1.1,1.5,.2,x*-1,1.6,-w/2-.02,b=0)
    skirt(l,w,26,2.2);[bag(l*.3+(i%5)*.82,.2+(i//5)*.24,w/2+1.4) for i in range(12)]
@M_('v1')
def _(q_):villa('v1',101,'pl3','slate2',13,10,6.6,2,4,3,1)
@M_('v2')
def _(q_):villa('v2',102,'br1','slate2',12,10.5,8.4,3,4,3,0,1)
@M_('v3')
def _(q_):villa('v3',103,'st1','tile3',14.5,9.5,5.8,2,5,3)
exec(SRC2[SRC2.index("N_=list(G)"):].replace('(w*.5,w*1.0,w*1.15)','(w*1.15,w*.62,w*.35)'))

if MODE=='bake':
    import json;json.dump(TR,open(OUT+'tr_%s.json'%WH,'w'))

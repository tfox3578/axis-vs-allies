# trees and plants for every map but the snowy ones: leaf cards from leaves.png on real trunks and limbs. Sizes follow the plain trees of the game.
import sys;sys.path.insert(0,'/home/claude/blender')
import bpy
from mathutils import Vector as V3
import math,random,json,base64
from pack import pack
TAU=math.tau;CELL={n:i for i,n in enumerate(('broad','broad2','fine','fir','pine','frond','big','blade'))}
class B:
    def __init__(s,seed):s.r=random.Random(seed);s.P=[];s.N=[];s.U=[];s.C=[]
    def uv(s,c,x,y):
        i=CELL[c]
        if c=="pine":x=.0+x*.87
        x=.012+x*.976;y=.012+y*.976;return((i%4+x)/4,1-(i//4+1-y)/2)
    def tri(s,p,n,u,c):
        for a,b,d,e in zip(p,n,u,c):s.P.extend(a);s.N.extend(b);s.U.extend(d);s.C.extend(e)
    def quad(s,p,n,u,c):s.tri([p[0],p[1],p[2]],[n[0],n[1],n[2]],[u[0],u[1],u[2]],[c[0],c[1],c[2]]);s.tri([p[0],p[2],p[3]],[n[0],n[2],n[3]],[u[0],u[2],u[3]],[c[0],c[2],c[3]])
    def card(s,c,a,b,cell,n,col,f=(1,1,1,1),bend=0):      # centre, half width, half height
        c,a,b,n=V3(c),V3(a),V3(b),V3(n).normalized();K=[tuple(q*e for q in col) for e in f]
        s.quad([c-a-b,c+a-b,c+a+b,c-a+b],[(n-a.normalized()*.4).normalized(),(n+a.normalized()*.4).normalized(),(n+a.normalized()*.4+b.normalized()*.3).normalized(),(n-a.normalized()*.4+b.normalized()*.3).normalized()],[s.uv(cell,0,0),s.uv(cell,1,0),s.uv(cell,1,1),s.uv(cell,0,1)],K)
    def tube(s,L,k,col,f0=.75,f1=1.):                       # L: x,y,z,radius
        ry=0
        for j in range(len(L)-1):
            p,q=V3(L[j][:3]),V3(L[j+1][:3]);d=(q-p).normalized();u=d.cross(V3((.31,.1,.94))).normalized();w=d.cross(u);l=(q-p).length
            for i in range(k):
                a,b=i/k*TAU,(i+1)/k*TAU;e=lambda t:(u*math.cos(t)+w*math.sin(t));X=lambda t:(.885+.012+t*.095*2.0)/4 if 0 else (452+4+t*52)/2048
                y0,y1=1-(512+6)/1024,1-(512+54)/1024;f=[f0+(f1-f0)*(.5+.5*e(t).y+.25) for t in(b,a)]
                s.quad([p+e(b)*L[j][3],p+e(a)*L[j][3],q+e(a)*L[j+1][3],q+e(b)*L[j+1][3]],[e(b),e(a),e(a),e(b)],[(X(1),y1),(X(0),y1),(X(0),y0),(X(1),y0)],[tuple(c*f[i_] for c in col) for i_ in(0,1,1,0)])
    def blob(s,c,R,n,sz,cells,col,lo=-.35,dark=.52,flat=.62,core=1):      # an egg of leaf bunches, their light side out
        r=s.r;c=V3(c);R=V3(R)
        for i in range(n):
            y=lo+(1-lo)*(i+r.random())/n;a=i*2.39996+r.random()*.7;h=math.sqrt(max(0,1-y*y));d=V3((math.cos(a)*h,y,math.sin(a)*h));p=c+V3((d.x*R.x,d.y*R.y,d.z*R.z))*r.uniform(.80,1.04)
            n_=(d*flat+V3((r.uniform(-.45,.45),.62+r.uniform(-.2,.2),r.uniform(-.45,.45)))).normalized();u=n_.cross(V3((math.cos(a*3.1),.1,math.sin(a*3.1)))).normalized();w=n_.cross(u);z=sz*r.uniform(.78,1.2);sh=dark+(1.10-dark)*((y-lo)/(1-lo))**.8;sh*=r.uniform(.88,1.10)
            tl=r.uniform(-.35,.35);w=(w+d*tl).normalized();K=[];NN=[];Q=[p-u*z-w*z,p+u*z-w*z,p+u*z+w*z,p-u*z+w*z]
            for v in Q:e=v-c;g=(e.y/R.y-lo)/(1.15-lo);k_=(dark+(1.12-dark)*max(0,min(1.1,g))**.8)*r.uniform(.93,1.07);K.append(tuple(q*k_ for q in col));NN.append((V3((e.x/R.x,e.y/R.y,e.z/R.z)).normalized()*.85+V3((0,.35,0))).normalized())
            ce=r.choice(cells);fl=r.randrange(4);UV=[s.uv(ce,0,0),s.uv(ce,1,0),s.uv(ce,1,1),s.uv(ce,0,1)];s.quad(Q,NN,UV[fl:]+UV[:fl],K)
        if core:                                              # a dark mass inside, so that you can't look through
            for i in range(3):a=i*TAU/6;s.card(c+V3((0,-R.y*.05,0)),V3((math.cos(a)*R.x*.8,0,math.sin(a)*R.z*.8)),(0,R.y*.75,0),'broad',(0,.6,.3),col,(.38,.38,.5,.5))
    def out(s,k=3):return pack(s.P,s.N,s.U,[s.C[i:i+3] for i in range(0,len(s.C),3)])
BK=(1.15,1.1,1.05);GR=(1.35,1.4,1.4)
def broad(seed,H,R,dom,lt,cells=('broad','broad2'),col=(1,1,1),bk=BK,sz=1.35,rad=.40,squash=.78,n=None,top=1.2,spread=.62,core=1):
    b=B(seed);r=b.r;lx,lz=r.uniform(-.35,.35),r.uniform(-.35,.35);b.tube([(0,-.1,0,rad*1.25),(lx*.3,H*.3,lz*.3,rad),(lx,H,lz,rad*.72)],4 if lt else 7,bk);a0=r.random()*TAU;q=n or (9 if lt else 20)
    for i in range(dom):
        a=a0+i/dom*TAU+r.uniform(-.25,.25);d=R*spread*r.uniform(.85,1.1);e=R*(1-spread*.62)*r.uniform(.9,1.1);c=(lx+math.cos(a)*d,H+e*squash*r.uniform(.45,.95)+.3,lz+math.sin(a)*d)
        b.tube([(lx,H-.35,lz,rad*.5),(lx+(c[0]-lx)*.55,H+(c[1]-H)*.45,lz+(c[2]-lz)*.55,rad*.32),(c[0],c[1],c[2],rad*.12)],3 if lt else 5,bk)
        b.blob(c,(e,e*squash,e),q,sz*(1.25 if lt else 1),cells,col,core=core)
    e=R*.62;b.blob((lx,H+e*squash*top+.5,lz),(e,e*squash,e),q,sz*(1.25 if lt else 1),cells,col,lo=-.1,dark=.72,core=core);return b.out()
def column(seed,H,R,lt,cells,col,bk=BK,base=1.6,sz=.95,pw=.55,n=70):
    b=B(seed);r=b.r;b.tube([(0,-.1,0,R*.2+.1),(0,H*.5,0,R*.12+.06),(0,H*.93,0,.03)],4 if lt else 6,bk);n=n//2 if lt else n
    for i in range(n):
        t=(i+r.random())/n;y=base+(H-base)*t;e=R*(.42+.58*math.sin(math.pi*min(1,t*1.02)**pw))*(1-t*.38);a=i*2.4+r.random()*.6;d=V3((math.cos(a),0,math.sin(a)));p=d*e*.72+V3((0,y,0));up=V3((d.x*.25,1,d.z*.25)).normalized();u=up.cross(d).normalized();z=sz*(1.3 if lt else 1)*(1-t*.35)*r.uniform(.85,1.15);sh=(.55+.5*t)*r.uniform(.86,1.1);b.card(p,u*z,(up+d*.12)*z*1.15,r.choice(cells),d*.8+V3((0,.55,0)),col,(sh*.85,sh*.85,sh*1.08,sh*1.08))
    for i in range(3):a=i*TAU/6;b.card((0,H*.52,0),(math.cos(a)*R*.62,0,math.sin(a)*R*.62),(0,H*.42,0),'broad',(0,.6,.3),col,(.38,.38,.5,.5))
    b.card((0,H-.2,0),(R*.45,0,0),(0,.6,0),cells[0],(0,.7,.3),col);b.card((0,H-.2,0),(0,0,R*.45),(0,.6,0),cells[0],(.3,.7,0),col);return b.out()
def fir(seed,H,R,tiers,lt):
    b=B(seed);r=b.r;b.tube([(0,-.1,0,.26),(0,H*.5,0,.15),(0,H*.95,0,.02)],3 if lt else 6,(1,.95,.9))
    for t in range(tiers):
        f=t/(tiers-1);y=H*(.11+.85*f**.92);L=R*(1-f)**.82*(.95+.1*r.random())+.28;m=max(4,int(round((6 if lt else 7.4)-(2.4 if lt else 3.4)*f)));a0=r.random()*TAU
        for i in range(m):
            a=a0+(i+r.uniform(-.18,.18))/m*TAU;l=L*r.uniform(.82,1.12);w=l*(.70 if lt else .56);up=.30+.55*f;dr=.50*(1-f)+.10;ca,sa=math.cos(a),math.sin(a);k0=(1.12,1.22,1.05)
            def pt(q,s_):x=q*l;yy=y+x*up*.35-l*dr*q*q-abs(s_)*w*.30*(1-q*.4);z=s_*w;return V3((ca*x-sa*z,yy,sa*x+ca*z))
            nm=lambda q,s_:V3((ca*(.35+.5*q)-sa*s_*.35,.85-.25*q,sa*(.35+.5*q)+ca*s_*.35)).normalized();sh=lambda q,e=1:tuple(c*(.50+.72*q)*(.74+.30*f)*e for c in k0)
            for q0,q1 in(((0,1),) if lt else ((0,.5),(.5,1))):
                for s0,s1,v0,v1 in((0,1,.5,.94),(-1,0,.06,.5)):b.quad([pt(q0,s0),pt(q0,s1),pt(q1,s1),pt(q1,s0)],[nm(q0,s0),nm(q0,s1),nm(q1,s1),nm(q1,s0)],[b.uv('fir',q0,v0),b.uv('fir',q0,v1),b.uv('fir',q1,v1),b.uv('fir',q1,v0)],[sh(q0),sh(q0,.94),sh(q1,.94),sh(q1)])
    return b.out()
def fronds(b,X,n,L,lt,col,wd=.9,sag=(.2,1.8,3.2),up=(2.4,1.3,.4),cell='frond',sg=None):
    r=b.r;sg=sg or (2 if lt else 4);X=V3(X)
    for i in range(n):
        a=i/n*TAU*2.0+r.uniform(-.2,.2);d=V3((math.cos(a),0,math.sin(a)));sd=V3((-d.z,0,d.x));k=i%3;l=L*(.82,1,.94)[k]*r.uniform(.9,1.08);h=up[k]*r.uniform(.8,1.2);dr=sag[k]*r.uniform(.85,1.15)
        def pt(t,s_):return X+d*(l*t*(1-.12*t))+V3((0,h*4*t*(1-t)*.55+h*t*.55-dr*t*t-abs(s_)*wd*.38,0))+sd*(s_*wd)
        for j in range(sg):
            q0,q1=j/sg,(j+1)/sg;f=lambda q:tuple(c*(.62+.5*q)*(1.12,1,.8)[k] for c in col)
            for s0,s1 in((0,1),(-1,0)):n_=lambda s_:(V3((0,1,0))+sd*s_*.35+d*.25).normalized();b.quad([pt(q0,s0),pt(q0,s1),pt(q1,s1),pt(q1,s0)],[n_(s0),n_(s1),n_(s1),n_(s0)],[b.uv(cell,q0*.9,.5+s0*.5),b.uv(cell,q0*.9,.5+s1*.5),b.uv(cell,q1*.9,.5+s1*.5),b.uv(cell,q1*.9,.5+s0*.5)],[f(q0),f(q0),f(q1),f(q1)])
def palm(seed,H,lean,lt,L,n,col=(1,1,1),coco=0):
    b=B(seed);r=b.r;a=0 if coco==2 else r.random()*TAU;S=[]
    for i in range(6):t=i/5;q=t*t*(1.6-.6*t);S.append((math.cos(a)*lean*q,H*t-.1,math.sin(a)*lean*q,(.42 if i==0 else .27)-.09*t))
    b.tube(S[::2]+[S[-1]] if lt else S,4 if lt else 7,(1.3,1.25,1.15));X=S[-1][:3];fronds(b,X,n,L,lt,col,wd=L*.20)
    for i in range(0 if lt else 4):a=i*1.7+r.random();d=(math.cos(a),0,math.sin(a));b.card((X[0]+d[0]*.45,X[1]-.8,X[2]+d[2]*.45),(-d[2]*.35,0,d[0]*.35),(d[0]*.2,-.75,d[2]*.2),'blade',(d[0],.4,d[2]),(1.1,.95,.7),(.8,.8,.7,.7))
    return b.out()
def bush(seed,lt,cells=('broad','broad2'),col=(1,1,1),k=1.):
    b=B(seed);r=b.r
    for i in range(2 if lt else 3):a=i/3*TAU+r.random();d=(.55+r.random()*.4)*k if i else 0;R=(.95+r.random()*.35)*k;b.blob((math.cos(a)*d,.62*k+r.random()*.2,math.sin(a)*d),(R,R*.85,R),7 if lt else 12,.62*k*(1.2 if lt else 1),cells,col,lo=-.1,dark=.6,core=i==0)
    return b.out()
def hedge(seed,lt,cells=('broad','broad2'),col=(1,1,1),h=2.5):
    b=B(seed);r=b.r
    for i in range(3):x=-1.6+i*1.6;R=1.25+r.random()*.2;b.blob((x,h*.46+r.random()*.2,r.uniform(-.15,.15)),(R,h*.55,R*.95),9 if lt else 17,.78*(1.2 if lt else 1),cells,col,lo=-.55,dark=.5,core=i==1)
    b.card((0,h*.4,.2),(2.5,0,0),(0,h*.45,0),'broad',(0,.5,.5),col,(.36,.36,.5,.5));return b.out()
def tuft(seed,n,w,h,col,cell='blade',base=0):
    b=B(seed);r=b.r
    for i in range(n):a=i/n*math.pi+r.uniform(-.2,.2);x,z=r.uniform(-.25,.25)*w,r.uniform(-.25,.25)*w;b.card((x,h+base-.04,z),(math.cos(a)*w,0,math.sin(a)*w),(r.uniform(-.1,.1),h,r.uniform(-.1,.1)),cell,(0,1,0),col,(.55,.55,1.1,1.1))
    return b.out()
def low(seed,n,s,cell,col):                                  # broad leaves lying low: ferns, taro
    b=B(seed);r=b.r
    for i in range(n):a=r.random()*TAU;x,z=(r.uniform(-.7,.7),r.uniform(-.7,.7)) if i else (0,0);q=s*r.uniform(.8,1.2);b.card((x,.35+i*.13,z),(math.cos(a)*q,r.uniform(-.2,.2),math.sin(a)*q),(-math.sin(a)*q,r.uniform(-.2,.2),math.cos(a)*q),cell,(0,1,0),col,(.8,1,1.1,.95))
    return b.out()
def fern(seed,n=7,L=1.25,col=(1.05,1.15,.95),lt=0):b=B(seed);fronds(b,(0,.12,0),n,L,1,col,wd=.27,sag=(.5,.8,1.),up=(1.1,.8,.5));return b.out()
def bare(seed,lt,col=(1,1,1),H=2.9,lv=3,R=.26,twigs=1,brk=0):
    b=B(seed);r=b.r
    def grow(p,d,L,R_,k):
        n=3 if k<2 else 2;S=[(*p,R_)]
        for i in range(n):q=p+d*(L/n);S.append((*q,R_*(1-.34*(i+1)/n)));p=q;d=(d+V3((r.uniform(-1,1),r.uniform(-.2,.6),r.uniform(-1,1)))*(.11+.05*k)).normalized()
        b.tube(S,(4 if lt else 6) if k==0 else 3,col)
        if k<lv:
            for i in range((3 if k==0 else 2)+(0 if lt else 1)*(k<2)):
                a=i*2.2+r.random()*TAU*.3+k;s_=V3((math.cos(a),0,math.sin(a)));e=(d*.7+s_*(.8 if k<2 else .95)).normalized();e.y=max(e.y,.1);w=V3(S[-1-(i%2)][:3]);grow(w,e.normalized(),L*r.uniform(.6,.82),R_*.52,k+1)
    if brk:
        H=r.uniform(2.2,5);lx=r.uniform(-.4,.4);b.tube([(0,-.1,0,.44),(lx*.5,H*.6,0,.32),(lx,H,0,.24)],6,col)
        for i in range(4):a=i*1.6+r.random();b.tube([(lx+math.cos(a)*.12,H-.1,math.sin(a)*.12,.09),(lx+math.cos(a)*.24,H+r.uniform(.4,1.2),math.sin(a)*.24,.01)],3,(1.5,1.35,1.1))
        for i in range(r.choice((0,1,2))):a=r.random()*TAU;d=r.uniform(1.2,2.4);y=H*r.uniform(.5,.8);b.tube([(lx*.6,y,0,.14),(math.cos(a)*d*.6,y+.8,math.sin(a)*d*.6,.08),(math.cos(a)*d,y+1.1,math.sin(a)*d,.02)],4,col)
    else:grow(V3((0,-.1,0)),V3((0,1,0)),H,R,0)
    return b.out()
def thorn(seed,lt,col):
    b=B(seed);r=b.r
    for i in range(3):a=i*2.1+r.random();h=r.uniform(.9,1.5);d=r.uniform(.4,1);c=(math.cos(a)*d,h,math.sin(a)*d);b.tube([(0,0,0,.07),(c[0]*.5,h*.5,c[2]*.5,.05),(*c,.02)],3,BK);b.blob(c,(.75,.35,.75),5 if lt else 8,.5,('fine',),col,lo=.0,dark=.65,core=0)
    return b.out()
def bamboo(seed,lt):
    b=B(seed);r=b.r;n=6 if lt else 10
    for i in range(n):
        a=i/n*TAU+r.random()*.5;H=r.uniform(6.5,10);o=r.uniform(1.4,3.4);c,s=math.cos(a),math.sin(a);P=[(c*(.3+o*t*t),H*(t-.12*t*t*t),s*(.3+o*t*t),.085*(1-.75*t)) for t in(0,.35,.7,1)];b.tube(P,3 if lt else 4,(1.25,1.5,.8))
        for t in(.5,.68,.85,1):q=(c*(.3+o*t*t),H*(t-.12*t*t*t),s*(.3+o*t*t));z=r.uniform(.8,1.15);u=V3((-s,r.uniform(-.2,.2),c));w=V3((c*.6,.5,s*.6)).normalized();b.card(q,u*z,w*z,'fine',(c*.5,.8,s*.5),(.80,1.0,.62),(.6,.6,1.05,1.05))
    return b.out()
def banana(seed,lt):b=B(seed);r=b.r;H=1.9+r.random()*.6;b.tube([(0,0,0,.24),(.05,H,0,.15)],5,(1.2,1.5,.8));fronds(b,(.05,H,0),6 if lt else 8,2.3,1,(1.15,1.3,.8),wd=.5,sag=(.6,1.5,2.2),up=(1.7,1.2,.7));return b.out()
def tall(seed,lt):
    b=B(seed);r=b.r;H=12.5+r.random()*3
    for i in range(4):a=i*1.6+r.random();b.tube([(math.cos(a)*1.7,-.1,math.sin(a)*1.7,.08),(math.cos(a)*.7,1.2,math.sin(a)*.7,.18),(0,3.4,0,.22)],3,GR)
    b.tube([(0,-.1,0,.6),(.1,3,0,.42),(.2,H,.1,.24)],5 if lt else 7,GR);a0=r.random()*TAU
    for i in range(3):a=a0+i*TAU/3+r.uniform(-.3,.3);d=r.uniform(2.1,3);c=(.2+math.cos(a)*d,H+r.uniform(.4,1.8),math.sin(a)*d);b.tube([(.2,H-1.4,.1,.17),(*c,.06)],4,GR);b.blob(c,(2.9,1.7,2.9),10 if lt else 22,1.5*(1.25 if lt else 1),('broad','big'),(.86,.98,.82))
    b.blob((.2,H+2.7,.1),(2.5,1.5,2.5),8 if lt else 16,1.5*(1.25 if lt else 1),('broad','big'),(.9,1.02,.84),lo=0,dark=.75,core=0);return b.out()
def nipa(seed,lt):b=B(seed);fronds(b,(0,.1,0),8 if lt else 11,3.6,lt,(1,1.1,.8),wd=.7,sag=(.4,1.2,2),up=(5,4,3));return b.out()
def mangrove(seed,lt):
    b=B(seed);r=b.r;H=2.3
    for i in range(5 if lt else 8):a=i*TAU/8+r.random()*.4;d=r.uniform(1.2,2);c,s=math.cos(a),math.sin(a);b.tube([(c*d,-.1,s*d,.05),(c*d*.7,H*.45,s*d*.7,.07),(c*.1,H*.8,s*.1,.09)],3,BK)
    b.tube([(0,H*.6,0,.18),(0,H+1.4,0,.12)],4,BK);b.blob((0,H+1.7,0),(2.5,1.6,2.5),16 if lt else 32,1.15*(1.2 if lt else 1),('broad','big'),(.9,1.05,.82));return b.out()
def stook(seed):
    b=B(seed)
    for i in range(3):a=i*TAU/6;b.card((0,.8,0),(math.cos(a)*.75,0,math.sin(a)*.75),(0,-.85,0),'blade',(0,.8,.2),(1.7,1.45,.85),(1.1,1.1,.6,.6));b.card((0,1.2,0),(math.cos(a)*.6,0,math.sin(a)*.6),(0,.5,0),'blade',(0,.9,.2),(1.8,1.5,.85))
    return b.out()
J={};T={}
def add(kind,L):
    T[kind]=len(L)
    for i,(h,l) in enumerate(L):
        J[kind+str(i)]=h
        if l is not None:J[kind+str(i)+'L']=l
two=lambda f,*S:[(f(s,0),f(s,1)) for s in S]
OK=('broad','broad2')
add('oak',[(broad(s,H,R,4,0,OK,col=c,rad=.44),broad(s,H,R,3,1,OK,col=c,rad=.44)) for s,H,R,c in((1,2.9,3.9,(1.02,1,.95)),(2,3.4,3.5,(.94,.98,.9)),(3,2.6,4.3,(1.08,1.02,.98)))])
add('lime',[(broad(s,H,R,3,0,OK,col=c,squash=1.15,spread=.42,rad=.36,top=1.35),broad(s,H,R,3,1,OK,col=c,squash=1.15,spread=.42,rad=.36,top=1.35)) for s,H,R,c in((4,3.3,2.9,(1,1.04,.9)),(5,3.9,2.7,(.92,.98,.88)))])
add('birch',[tuple(broad(s,5.2,2.2,3,l,('fine',),col=(1.05,1.08,.95),bk=(2.1,2.15,2.2),squash=1.3,spread=.38,rad=.17,sz=1.15,top=1.3,core=0) for l in(0,1)) for s in(6,7)])
add('fir',[(fir(s,H,R,n,0),fir(s,H,R*1.02,9,1)) for s,H,R,n in((1,9.8,2.9,13),(2,10.6,2.6,14),(3,8.6,2.8,12))])
add('pine',[tuple(broad(s,H,2.6,4,l,('pine',),col=(1.15,1.2,1.0),bk=(1.7,1.25,.95),squash=.42,spread=.60,rad=.27,sz=1.25,n=(6 if l else 10),core=0) for l in(0,1)) for s,H in((8,7.0),(9,8.0))])
add('stone',[tuple(broad(s,H,3.7,5,l,('pine',),col=(1.05,1.12,.9),bk=(1.55,1.25,1.05),squash=.34,spread=.62,rad=.33,sz=1.45,n=(6 if l else 11),core=0) for l in(0,1)) for s,H in((10,6.8),(11,7.8))])
add('poplar',[tuple(column(s,14.4,1.35,l,OK,(1,1.04,.88),base=1.8,sz=1.0,n=84) for l in(0,1)) for s in(12,)])
add('cypress',[tuple(column(s,9.8,.95,l,('fine','fir'),(.62,.70,.62),base=.8,sz=.8,n=74) for l in(0,1)) for s in(13,)])
add('apple',[tuple(broad(s,1.5,2.2,3,l,OK,col=(1.04,1.08,.92),squash=.8,spread=.4,rad=.22,sz=.95,n=(8 if l else 14)) for l in(0,1)) for s in(14,)])
add('olive',[tuple(broad(s,1.4,2.6,3,l,('fine',),col=(1.1,1.1,1.45),bk=(1.2,1.15,1.1),squash=.72,spread=.5,rad=.34,sz=1.1,n=(8 if l else 16)) for l in(0,1)) for s in(15,16)])
add('willow',[tuple(broad(s,2.4,3.6,5,l,('fine',),col=(1.05,1.08,1.05),squash=.75,spread=.55,rad=.48,sz=1.35,n=(8 if l else 17)) for l in(0,1)) for s in(17,18)])
add('palm',[(palm(s,H,le,0,3.7,18,(.92,.98,.95)),palm(s,H,le,1,3.8,13,(.92,.98,.95))) for s,H,le in((19,7.2,1),(20,8.6,1.6),(21,6.2,.6))])
add('coco',[(palm(s,H,le,0,5.1,19,(1.05,1.12,.85)),palm(s,H,le,1,5.2,13,(1.05,1.12,.85))) for s,H,le in((22,10.4,2.2),(23,11.6,1.2))])
add('cocol',[tuple(palm(24,9.4,4.2,l,5.1,13 if l else 19,(1.05,1.12,.85),2) for l in(0,1))])
add('jtall',[(tall(25,l) for l in(0,1))])
add('jmid',[tuple(broad(s,H,3.5,3,l,('big','broad'),col=(.84,.98,.78),bk=GR,rad=.36,sz=1.5,n=(8 if l else 17)) for l in(0,1)) for s,H in((26,5),(27,6.4))])
add('banyan',[tuple(broad(28,4,5.6,6,l,('broad','big'),col=(.84,.96,.78),bk=GR,rad=.75,sz=1.6,squash=.55,spread=.66,n=(8 if l else 16)) for l in(0,1))])
add('bamboo',[(bamboo(29,l) for l in(0,1))]);add('bushb',[tuple(banana(s,l) for l in(0,1)) for s in(30,31)]);add('bushj',[(low(32,5,1.25,'big',(.95,1.12,.85)),None)]);add('fernj',[(fern(33,9,1.5),None)]);add('tussk',[(tuft(34,4,1.15,1.05,(1.05,1.15,.8)),None)])
add('nipa',[(nipa(35,l) for l in(0,1))]);add('mangrove',[(mangrove(36,l) for l in(0,1))]);add('rubber',[tuple(broad(37,5.6,2.4,3,l,OK,col=(.92,1.04,.85),bk=(1.7,1.65,1.55),squash=1.1,spread=.36,rad=.2,sz=1.2,n=(8 if l else 14)) for l in(0,1))])
add('bush',[tuple(bush(s,l) for l in(0,1)) for s in(38,39)]);add('bush_dry',[tuple(bush(s,l,('fine',),(1.45,1.25,.85)) for l in(0,1)) for s in(40,41)])
add('hedge',[tuple(hedge(s,l,OK,(.9,.95,.85)) for l in(0,1)) for s in(42,43)]);add('hedge_dry',[tuple(hedge(s,l,('fine','broad2'),(1.3,1.12,.8),2.0) for l in(0,1)) for s in(44,45)])
add('fern',[(fern(46),None)]);add('tuss',[(tuft(47,4,.72,.55,(1.35,1.2,.9)),None)]);add('reeds',[(tuft(s,4,.95,.95,(1.,1.,.8)),None) for s in(48,49,50)]);add('thorn',[tuple(thorn(s,l,(1.3,1.2,.95)) for l in(0,1)) for s in(51,52)])
add('bare',[tuple(bare(s,l,(1,.98,.95)) for l in(0,1)) for s in(53,54,55)]);add('broken',[tuple(bare(s,l,(.62,.58,.55),brk=1) for l in(0,1)) for s in(56,57,58,59)]);add('stook',[(stook(60),None)])
J['_n']=T;print({k:len(base64.b64decode(v['i']))//6 for k,v in J.items() if k!='_n'});print(sum(len(json.dumps(v)) for v in J.values()));json.dump(J,open('/home/claude/blender/out/trees4.json','w'))

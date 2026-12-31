import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import random
def tree(H,R,tiers,seed,sn,lite=0):
    r=random.Random(seed);P=[];U=[];N_=[];C=[]
    def quad(a,b,c,d,ua,ub,uc,ud,na,nb,nc,nd_,ca,cb,cc,cd):
        for p,u,n,k in((a,ua,na,ca),(b,ub,nb,cb),(c,uc,nc,cc),(a,ua,na,ca),(c,uc,nc,cc),(d,ud,nd_,cd)):P.extend(p);U.extend(u);N_.extend(n);C.append(k)
    n=3 if lite else 5
    for j in range(n):
        a,b=j/n*TAU,(j+1)/n*TAU;f=lambda a,y,q:(math.cos(a)*q,y,math.sin(a)*q)
        quad(f(b,0,.2),f(a,0,.2),f(a,H*.9,.02),f(b,H*.9,.02),(0,.01),(.2,.01),(.2,.03),(0,.03),*[(math.cos(a),.2,math.sin(a))]*4,.55,.55,.35,.35)
    for t in range(tiers):
        f=t/(tiers-1);y=H*(.10+.86*f**.92);L=R*(1-f)**.82*(.95+.1*r.random())+.28;m=max(4,int(round((6 if lite else 7.4)-(2.4 if lite else 3.4)*f)));a0=r.random()*TAU
        for i in range(m):
            a=a0+(i+r.uniform(-.18,.18))/m*TAU;l=L*r.uniform(.82,1.12);w=l*(.66 if lite else .52);v=1 if r.random()<sn else 0;u0=(v*1.05+.03)/2.05+0;u1=(v*1.05+.985)/2.05
            up=.30+.55*f;dr=.50*(1-f)+.10;ca,sa=math.cos(a),math.sin(a)
            def pt(q,s_):     # out along the branch, sagging towards the tip, sides hanging a little
                x=q*l;yy=y+x*up*.35-l*dr*q*q-abs(s_)*w*.30*(1-q*.4);z=s_*w;return(ca*x-sa*z,yy,sa*x+ca*z)
            def nm(q,s_):
                v_=Vector((ca*(.35+.5*q)-sa*s_*.35,.85-.25*q,sa*(.35+.5*q)+ca*s_*.35)).normalized();return tuple(v_)
            V0,V1,VM=.05,.95,.5;sh=lambda q:(.42+.58*q)*(.72+.28*f)
            for q0,q1 in(((.0,1.0),) if lite else ((.0,.5),(.5,1.0))):
                U0,U1=u0+(u1-u0)*q0,u0+(u1-u0)*q1
                quad(pt(q0,0),pt(q0,1),pt(q1,1),pt(q1,0),(U0,VM),(U0,V1),(U1,V1),(U1,VM),nm(q0,0),nm(q0,1),nm(q1,1),nm(q1,0),sh(q0),sh(q0)*.92,sh(q1)*.92,sh(q1))
                quad(pt(q0,-1),pt(q0,0),pt(q1,0),pt(q1,-1),(U0,V0),(U0,VM),(U1,VM),(U1,V0),nm(q0,-1),nm(q0,0),nm(q1,0),nm(q1,-1),sh(q0)*.92,sh(q0),sh(q1),sh(q1)*.92)
    rd=lambda L,k:[round(x,k) for x in L];return{'p':rd(P,3),'u':rd(U,4),'n':rd(N_,2),'c':rd(C,2)}
def bare(seed,mx=4,k=1.,lite=0):
    r=random.Random(seed);P=[];U=[];N_=[];C=[]
    def seg(a,b,ra,rb,n):
        d=(b-a).normalized();u=d.cross(Vector((.3,1,.2))).normalized();w=d.cross(u)
        for j in range(n):
            x,y=j/n*TAU,(j+1)/n*TAU;f=lambda q,c,R:c+(u*math.cos(q)+w*math.sin(q))*R;nn=lambda q:(u*math.cos(q)+w*math.sin(q))
            for p,q in((f(y,a,ra),y),(f(x,a,ra),x),(f(x,b,rb),x),(f(y,a,ra),y),(f(x,b,rb),x),(f(y,b,rb),y)):
                k=nn(q);P.extend(p);N_.extend(k);U.extend((r.random()*.9,.004+.034*q/TAU));C.append(2.6 if k.y>.45 and ra<.13 and r.random()<.8 else .6)
    def grow(p,d,L,R,lv):
        n=3 if lv<2 else 2
        for i in range(n):
            q=p+d*(L/n);R2=R*(1-.30*(i+1)/n) if lv<3 else R*(1-.5*(i+1)/n);seg(p,q,R*(1-.30*i/n),R2,(4 if lite else 6) if lv==0 else 3 if lite or lv>1 else 4);p=q
            d=(d+Vector((r.uniform(-1,1),r.uniform(-.2,.6),r.uniform(-1,1)))*(.10+.05*lv)).normalized()
            if lv<mx and (i>0 or lv>0):
                for _ in range(1 if lv else 2):
                    a=r.random()*TAU;s_=Vector((math.cos(a),0,math.sin(a)));e=(d*.75+s_*(.75 if lv<2 else .95)).normalized();e.y=max(e.y,.08);grow(p,e.normalized(),L*r.uniform(.55,.78),R2*.62,lv+1)
        if lv<mx:grow(p,(d+Vector((r.uniform(-.4,.4),.1,r.uniform(-.4,.4)))).normalized(),L*.7,R2*.8,lv+1)
    grow(Vector((0,-.1,0)),Vector((0,1,0)),2.9*k,.24*k,0);rd=lambda L,k:[round(x,k) for x in L];return{'p':rd(P,3),'u':rd(U,4),'n':rd(N_,2),'c':rd(C,2),'bare':1}

def shrub(seed,lite=0):
    r=random.Random(seed);A={'p':[],'n':[],'u':[],'c':[]}
    for i in range(2 if lite else 4):
        t=bare(seed*10+i,1,.30,1);a=r.random()*TAU;ti=r.uniform(.3,.7);ca,sa=math.cos(a),math.sin(a);P=t['p']
        for j in range(0,len(P),3):x,y,z=P[j:j+3];A['p']+=[x+ca*y*ti,y*.9,z+sa*y*ti]
        for k in('n','u','c'):A[k]+=t[k]
    return A
from pack import pack
K=lambda t:pack(t['p'],t['n'],t['u'],t['c']);J={}
for i,(H,R,n,sd,sn) in enumerate(((9.8,3.0,13,1,.35),(10.6,2.7,14,2,.6),(8.4,2.9,12,3,.2))):J['fir%d'%i]=K(tree(H,R,n,sd,sn));J['fir%dL'%i]=K(tree(H,R*1.02,9,sd,sn,1))
for i,sd in enumerate((4,9,15)):J['bare%d'%i]=K(bare(sd,3))
for i in range(2):J['bush%d'%i]=K(shrub(3+i))
import base64
print({k:len(base64.b64decode(v['i']))//6 for k,v in J.items()});json.dump(J,open('/home/claude/blender/out/trees3.json','w'))
from PIL import Image
im=Image.open('/home/claude/blender/out/branch.png');im.save('/home/claude/blender/out/snow/tree_c_h.webp',quality=88,method=6,exact=True);im.resize((512,256),Image.LANCZOS).save('/home/claude/blender/out/snow/tree_c_m.webp',quality=88,method=6,exact=True)

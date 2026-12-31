import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import random
s=reset();rnd=random.Random(3)
def em(n,c,ro=.8):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=ro;return m
NM=[em('n%d'%i,c) for i,c in enumerate(('#2c4a30','#365a38','#234028','#46653f'))];ST=em('s','#4a3826');SN=em('sn','#f1f4f9')
def mesh(V,F,m):
    me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);o=bpy.data.objects.new('m',me);s.collection.objects.link(o)
    for q in(m if isinstance(m,list) else [m]):me.materials.append(q)
    return o
def branch(ox,wide,sn,seed):
    r=random.Random(seed);V=[];F=[];M=[];SV=[];SF=[];TV=[];TF=[]
    def twig(a,d,L,z):
        n=int(L/.0042)
        for i in range(n):
            t=i/n;p=(a[0]+d[0]*L*t,a[1]+d[1]*L*t,z-.10*t*t*L)
            for sd in(-1,1):
                an=math.atan2(d[1],d[0])+sd*(.75+.35*r.random())*(1-.5*t);l=.036*(1-.35*t)*(.8+.4*r.random());dz=(r.random()-.35)*.02;k=len(V);w=.0022
                e=(p[0]+math.cos(an)*l,p[1]+math.sin(an)*l,p[2]+dz);nx,ny=-math.sin(an)*w,math.cos(an)*w
                V.extend([(p[0]-nx,p[1]-ny,p[2]),(p[0]+nx,p[1]+ny,p[2]),e]);F.append((k,k+1,k+2));M.append(r.choice((0,0,1,1,2,3)) )
        k=len(TV);nx,ny=-d[1]*.004,d[0]*.004;TV.extend([(a[0]-nx,a[1]-ny,z-.002),(a[0]+nx,a[1]+ny,z-.002),(a[0]+d[0]*L,a[1]+d[1]*L,z-.10*L)]);TF.append((k,k+1,k+2))
        for i in range(int(L/.02)):
            if r.random()<sn:
                t=(i+.5)/int(L/.02);q=(a[0]+d[0]*L*t+r.uniform(-.006,.006),a[1]+d[1]*L*t+r.uniform(-.006,.006),z+.012);R=r.uniform(.007,.019)*(1.1-.4*t);k=len(SV);n=8
                SV.append((q[0],q[1],q[2]+R*.7));SV.extend([(q[0]+math.cos(j/n*TAU)*R*r.uniform(.8,1.3),q[1]+math.sin(j/n*TAU)*R*r.uniform(.8,1.3),q[2]) for j in range(n)]);SF.extend([(k,k+1+j,k+1+(j+1)%n) for j in range(n)])
    twig((ox,0),(1,0),.97,.03)
    N_=23
    for i in range(N_):
        t=(i+.6)/N_;L=wide*(min(1,t*5+.35))*(1-t)**.75
        for sd in(-1,1):
            if L<.03:continue
            a=(ox+t*.95+.012*sd,0);an=sd*(1.02-.35*t+r.uniform(-.12,.12));d=(math.cos(an),math.sin(an));l=L*r.uniform(.8,1.1);twig(a,d,l,.02)
            for j in range(1,int(l/.075)):
                tt=j*.075/l
                if tt>.85:break
                q=(a[0]+d[0]*l*tt,a[1]+d[1]*l*tt);b=an-sd*.65;twig(q,(math.cos(b),math.sin(b)),l*(1-tt)*.42,.017)
    o=mesh(V,F,NM)
    o.data.polygons.foreach_set('material_index',M);mesh(TV,TF,ST);q=mesh(SV,SF,SN)
    for p in q.data.polygons:p.use_smooth=True
branch(0,.46,.17,1);branch(1.05,.42,.36,2)
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=2.05;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(1.015,0,3);s.camera=o
l=bpy.data.lights.new('l','SUN');l.energy=1.5;lo=bpy.data.objects.new('l',l);s.collection.objects.link(lo);lo.rotation_euler=(.5,-.5,0)
s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=.5
s.render.film_transparent=True;s.render.resolution_x,s.render.resolution_y=1024,512;s.cycles.samples=48;s.cycles.use_denoising=False;s.view_settings.view_transform='Standard';s.render.filepath='/home/claude/blender/out/branch.png';s.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
# bleed colour outwards under the transparent parts, so the edges don't go dark
from PIL import Image
from scipy import ndimage as nd
A=np.asarray(Image.open('/home/claude/blender/out/branch.png').convert('RGBA')).astype(np.float32);a=A[...,3]/255
i=nd.distance_transform_edt(a<.6,return_distances=False,return_indices=True);C=A[i[0],i[1],:3];A[...,:3]=C;A[...,3]=np.clip(a*1.25,0,1)*255
# a strip of bark at the very bottom
r=np.random.default_rng(1);bk_=nd.gaussian_filter(r.random((24,1024)),(1,5));bk_=(bk_-bk_.min())/(bk_.max()-bk_.min());A[-24:,:,:3]=np.array([92,74,56])*(.5+.9*bk_[...,None]);A[-24:,:,3]=255
Image.fromarray(A.clip(0,255).astype('uint8')).save('/home/claude/blender/out/branch.png')
# ---- the trees: plain lists, the page builds the geometry
def tree(H,R,tiers,seed,sn):
    r=random.Random(seed);P=[];U=[];N_=[];C=[]
    def quad(a,b,c,d,ua,ub,uc,ud,na,nb,nc,nd_,ca,cb,cc,cd):
        for p,u,n,k in((a,ua,na,ca),(b,ub,nb,cb),(c,uc,nc,cc),(a,ua,na,ca),(c,uc,nc,cc),(d,ud,nd_,cd)):P.extend(p);U.extend(u);N_.extend(n);C.append(k)
    n=6
    for j in range(n):
        a,b=j/n*TAU,(j+1)/n*TAU;f=lambda a,y,q:(math.cos(a)*q,y,math.sin(a)*q)
        quad(f(b,0,.2),f(a,0,.2),f(a,H*.9,.02),f(b,H*.9,.02),(0,.01),(.2,.01),(.2,.03),(0,.03),*[(math.cos(a),.2,math.sin(a))]*4,.55,.55,.35,.35)
    for t in range(tiers):
        f=t/(tiers-1);y=H*(.10+.86*f**.92);L=R*(1-f)**.82*(.95+.1*r.random())+.28;m=max(4,int(round(8-3.6*f)));a0=r.random()*TAU
        for i in range(m):
            a=a0+(i+r.uniform(-.18,.18))/m*TAU;l=L*r.uniform(.82,1.12);w=l*.50;v=1 if r.random()<sn else 0;u0=(v*1.05+.03)/2.05+0;u1=(v*1.05+.985)/2.05
            up=.30+.55*f;dr=.50*(1-f)+.10;ca,sa=math.cos(a),math.sin(a)
            def pt(q,s_):     # out along the branch, sagging towards the tip, sides hanging a little
                x=q*l;yy=y+x*up*.35-l*dr*q*q-abs(s_)*w*.30*(1-q*.4);z=s_*w;return(ca*x-sa*z,yy,sa*x+ca*z)
            def nm(q,s_):
                v_=Vector((ca*(.35+.5*q)-sa*s_*.35,.85-.25*q,sa*(.35+.5*q)+ca*s_*.35)).normalized();return tuple(v_)
            V0,V1,VM=.05,.95,.5;sh=lambda q:(.42+.58*q)*(.72+.28*f)
            for q0,q1 in((.0,.5),(.5,1.0)):
                U0,U1=u0+(u1-u0)*q0,u0+(u1-u0)*q1
                quad(pt(q0,0),pt(q0,1),pt(q1,1),pt(q1,0),(U0,VM),(U0,V1),(U1,V1),(U1,VM),nm(q0,0),nm(q0,1),nm(q1,1),nm(q1,0),sh(q0),sh(q0)*.92,sh(q1)*.92,sh(q1))
                quad(pt(q0,-1),pt(q0,0),pt(q1,0),pt(q1,-1),(U0,V0),(U0,VM),(U1,VM),(U1,V0),nm(q0,-1),nm(q0,0),nm(q1,0),nm(q1,-1),sh(q0)*.92,sh(q0),sh(q1),sh(q1)*.92)
    rd=lambda L,k:[round(x,k) for x in L];return{'p':rd(P,3),'u':rd(U,4),'n':rd(N_,2),'c':rd(C,2)}
T=[tree(9.8,3.0,15,1,.55),tree(10.4,2.6,16,2,.8),tree(8.6,2.9,13,3,.4)]
def bare(seed):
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
            q=p+d*(L/n);R2=R*(1-.30*(i+1)/n) if lv<3 else R*(1-.5*(i+1)/n);seg(p,q,R*(1-.30*i/n),R2,6 if lv==0 else 4 if lv==1 else 3);p=q
            d=(d+Vector((r.uniform(-1,1),r.uniform(-.2,.6),r.uniform(-1,1)))*(.10+.05*lv)).normalized()
            if lv<4 and (i>0 or lv>0):
                for _ in range(1 if lv else 2):
                    a=r.random()*TAU;s_=Vector((math.cos(a),0,math.sin(a)));e=(d*.75+s_*(.75 if lv<2 else .95)).normalized();e.y=max(e.y,.08);grow(p,e.normalized(),L*r.uniform(.55,.78),R2*.62,lv+1)
        if lv<4:grow(p,(d+Vector((r.uniform(-.4,.4),.1,r.uniform(-.4,.4)))).normalized(),L*.7,R2*.8,lv+1)
    grow(Vector((0,-.1,0)),Vector((0,1,0)),2.9,.24,0);rd=lambda L,k:[round(x,k) for x in L];return{'p':rd(P,3),'u':rd(U,4),'n':rd(N_,2),'c':rd(C,2),'bare':1}
T+=[bare(4),bare(9)]
json.dump(T,open('/home/claude/blender/out/trees.json','w'));print('tree tris',[len(t['c'])//3 for t in T])

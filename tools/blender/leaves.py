# the picture sheet for trees and plants of the green, dry and hot maps: 4 x 2 cells of 512, a strip of bark along the bottom of cell row 2 is painted in later
import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import random
from PIL import Image
from scipy import ndimage as nd
O='/home/claude/blender/out/'
def cell(name,fn,cols,sun=2.2,amb=.75):
    s=reset()
    def em(n,c):
        m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=lin(c);b.inputs['Roughness'].default_value=.75
        return m
    M=[em('m%d'%i,c) for i,c in enumerate(cols)];V=[];F=[];K=[]
    def leaf(p,a,l,w,m,tilt=0,roll=0,fold=.25):          # a pointed leaf with a folded midrib
        ca,sa=math.cos(a),math.sin(a);k=len(V);f=lambda u,v,z:(p[0]+ca*u-sa*v,p[1]+sa*u+ca*v,p[2]+z)
        V.extend([f(0,0,0),f(l*.38,w,w*fold+tilt*l*.38+roll*w),f(l,0,tilt*l),f(l*.38,-w,w*fold+tilt*l*.38-roll*w),f(l*.4,0,tilt*l*.4)]);F.extend([(k,k+4,k+1),(k+4,k+2,k+1),(k,k+3,k+4),(k+4,k+3,k+2)]);K.extend([m]*4)
    def stick(a,b,w,m):
        d=(b[0]-a[0],b[1]-a[1]);L=math.hypot(*d) or 1;n=(-d[1]/L*w,d[0]/L*w);k=len(V);V.extend([(a[0]-n[0],a[1]-n[1],a[2]),(a[0]+n[0],a[1]+n[1],a[2]),(b[0]+n[0]*.6,b[1]+n[1]*.6,b[2]),(b[0]-n[0]*.6,b[1]-n[1]*.6,b[2])]);F.append((k,k+1,k+2,k+3));K.append(m)
    fn(random.Random(len(name)*7+3),leaf,stick);me=bpy.data.meshes.new('m');me.from_pydata(V,[],F);o=bpy.data.objects.new('m',me);s.collection.objects.link(o)
    for q in M:me.materials.append(q)
    me.polygons.foreach_set('material_index',K)
    c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);o.location=(.5,.5,3);s.camera=o
    l=bpy.data.lights.new('l','SUN');l.energy=sun;l.angle=.3;lo=bpy.data.objects.new('l',l);s.collection.objects.link(lo);lo.rotation_euler=(.55,-.55,0)
    s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);s.world.node_tree.nodes['Background'].inputs[1].default_value=amb
    s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=512;s.cycles.samples=40;s.cycles.use_denoising=False;s.view_settings.view_transform='Standard';s.render.filepath='/tmp/blt/lf_%s.png'%name;s.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
def rnd(n,R,sz,gap=0,ncol=4,asp=.36,layers=3):         # a round bunch of leaves on small twigs
    def f(r,leaf,stick):
        HO=[(.5+math.cos(q)*w,.5+math.sin(q)*w,r.uniform(.0004,.0022)*gap*2) for q,w in((r.random()*TAU,R*r.uniform(.25,1.05)) for _ in range(30))]
        for i in range(9):a=i/9*TAU+r.random()*.4;d=R*.85;stick((.5,.5,-.2),(.5+math.cos(a)*d,.5+math.sin(a)*d,-.12),.006,ncol)
        for L in range(layers):
            for i in range(int(n*(1-.25*L))):
                a=r.random()*TAU;lob=1+.16*math.sin(a*5+1.3)+.10*math.sin(a*9+2);d=min(.43-sz*.3,R*lob*r.random()**.55*(1-.10*L));x,y=.5+math.cos(a)*d,.5+math.sin(a)*d
                if gap and any((x-hx)**2+(y-hy)**2<hr for hx,hy,hr in HO):continue
                leaf((x-math.cos(a)*sz*.3,y-math.sin(a)*sz*.3,-.1+L*.05+r.random()*.03),a+r.uniform(-1.1,1.1),sz*r.uniform(.7,1.25),sz*asp*r.uniform(.8,1.2),min(ncol-1,int(r.random()*ncol)),r.uniform(-.5,.25),r.uniform(-.6,.6))
    return f
def needle(r,leaf,stick):                                 # a fir bough from the side of the trunk (left) to the tip
    def twig(a,d,L,z):
        stick((a[0],a[1],z),(a[0]+d[0]*L,a[1]+d[1]*L,z-.05*L),.0045,4)
        n=int(L/.0045)
        for i in range(n):
            t=i/n
            for sd in(-1,1):leaf((a[0]+d[0]*L*t,a[1]+d[1]*L*t,z-.05*t*L),math.atan2(d[1],d[0])+sd*(.7+.4*r.random())*(1-.45*t),.042*(1-.3*t)*r.uniform(.8,1.2),.0032,r.choice((0,0,1,1,2,3)),(r.random()-.3)*.4,0,.1)
    twig((.01,.5),(1,0),.97,.03)
    for i in range(24):
        t=(i+.6)/24;L=.46*(min(1,t*5+.35))*(1-t)**.72
        for sd in(-1,1):
            if L<.03:continue
            a=(t*.95+.012*sd,.5);an=sd*(1.02-.35*t+r.uniform(-.12,.12));d=(math.cos(an),math.sin(an));l=L*r.uniform(.82,1.08);twig(a,d,l,.02)
            for j in range(1,int(l/.07)):
                tt=j*.07/l
                if tt<.86:b=an-sd*.65;twig((a[0]+d[0]*l*tt,a[1]+d[1]*l*tt),(math.cos(b),math.sin(b)),l*(1-tt)*.42,.017)
def pine(r,leaf,stick):
    for i in range(46):
        a=r.random()*TAU;d=.36*r.random()**.6;c=(.5+math.cos(a)*d,.5+math.sin(a)*d);z=r.random()*.12
        if i%3==0:stick((.5,.5,-.1),(c[0],c[1],-.05),.006,4)
        for j in range(74):b=r.random()*TAU;leaf((c[0],c[1],z),b,.10*r.uniform(.6,1.15),.0036,r.choice((0,1,1,2,3)),r.uniform(-.2,.9),0,.1)
def frond(r,leaf,stick):
    stick((.0,.5,.0),(.88,.5,.0),.007,4)
    for i in range(62):
        t=.03+i/62*.95;L=(.08+.36*math.sin(math.pi*t**.75)**.75)
        for sd in(-1,1):a=sd*(1.15-.55*t+r.uniform(-.09,.09));leaf((t*.86,.5,.0),a,L*r.uniform(.85,1.05),.0125,r.choice((0,1,1,2,3)),-.15+r.uniform(-.2,.2),sd*.5,.5)
def blades(r,leaf,stick):
    for i in range(330):
        x=.5+(r.random()-.5)*.62;h=r.uniform(.35,.9)*(1-abs(x-.5)*.9);le=(x-.5)*.75+r.uniform(-.2,.2);leaf((x,.0,-r.random()*.3),math.pi/2-le,h,.0085,r.choice((0,1,1,2,3)),r.uniform(-.1,.2),0,.3)
G=['#3f5a26','#4d6b2e','#5c7a38','#36501f','#4a3a28']
todo=sys.argv[1:] or ['broad','broad2','fine','fir','pine','frond','big','blade']
D={'broad':(rnd(620,.40,.075),G),'broad2':(rnd(420,.40,.085,.45),G),'fine':(rnd(1500,.41,.040,.45,asp=.30),['#55702f','#64803a','#738f45','#486427','#5a4a38']),'fir':(needle,['#2c4a28','#36562f','#234022','#4a6a3a','#4a3826']),'pine':(pine,['#3a5630','#46643a','#2f4a28','#587646','#5a4430']),
 'frond':(frond,['#4a6630','#58763a','#3e5828','#6a8648','#8a7c48']),'big':(rnd(120,.36,.20,.2,asp=.24),['#3a5c26','#48702e','#2f4e20','#5a8238','#4a3a28']),'blade':(blades,['#7c8a48','#93a058','#68783c','#aab068','#6a6a40'])}
for n in todo:cell(n,*D[n])
A=np.zeros((1024,2048,4),np.float32)
for i,n in enumerate(D):
    m=np.asarray(Image.open('/tmp/blt/lf_%s.png'%n).convert('RGBA')).astype(np.float32);a=m[...,3]/255;ix=nd.distance_transform_edt(a<.6,return_distances=False,return_indices=True);m[...,:3]=m[ix[0],ix[1],:3];m[...,3]=np.clip(a*1.25,0,1)*255;y,x=i//4*512,i%4*512;A[y:y+512,x:x+512]=m
# bark: a small patch in the corner of the first cell of row 2 (top right, always empty)
r=np.random.default_rng(1);b=nd.gaussian_filter(r.random((60,60)),(7,1.1),mode='wrap');b=(b-b.min())/(b.max()-b.min());A[512:572,452:512,:3]=np.array([112,96,78])*(.5+.95*b[...,None]);A[512:572,452:512,3]=255
Image.fromarray(A.clip(0,255).astype('uint8')).save(O+'leaves.png')

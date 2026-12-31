# crisp surface detail for buildings: 10 layers of 512 x 512, each covers 4 x 4 m. One grey picture, three columns: light (128 = none), slope across, slope up
exec(open('/home/claude/blender/snowtiles.py').read().split('# 0: clean')[0])
import cv2
S=512;D=4.;px=S/D;n1=fbm(S,S,1.4,2,30,1);n2=fbm(S,S,1.1,8,120,2);n3=fbm(S,S,.8,30,250,3);r=np.random.default_rng(3)
st=fbm(S,S,1.0,3,250,4,.06,1);sh=fbm(S,S,1.0,3,250,5,1,.06)            # streaks
q=(np.arange(S)+.5)/S;X,Y=np.meshgrid(q,q);OUT=[]                            # Y grows upward in the game
def put(L,H,k=1.):gx,gy=grad(H,px);L=L-L.mean();OUT.append(np.concatenate([128+L*128,128-gx*k*127,128-gy*k*127],1).clip(0,255).astype(np.uint8))
def bond(rows,cols,ja,jb,seed,off=.5,wob=0.,vary=0.):
    y=Y*rows+n2*wob*.5;j=np.floor(y).astype(int)%rows;rr=np.random.default_rng(seed);o=(np.arange(rows)%2)*off+rr.uniform(-vary,vary,rows);x=X*cols+o[j]+n2*wob;i=np.floor(x).astype(int)%cols;fx=x-np.floor(x);fy=y-np.floor(y);ex=np.minimum(fx,1-fx)/cols*D;ey=np.minimum(fy,1-fy)/rows*D;e=np.minimum(ex/ja,ey/jb);return rr.random((rows,cols))[j,i],e,fx,fy
# 1 rubble stone
import scipy.ndimage as nd
pt=[];R_=np.random.default_rng(7)
for j in range(15):
    k=R_.integers(9,13)
    for i in range(k):pt.append(((j+.5+R_.uniform(-.2,.2))/15,(i+.5+R_.uniform(-.28,.28)+(j%2)*.5)/k%1))
pt=np.array(pt);d1=np.full((S,S),9.);d2=np.full((S,S),9.);id_=np.zeros((S,S),int)
for m,(py,pxx) in enumerate(pt):
    dy=np.abs(Y-py);dy=np.minimum(dy,1-dy)*1.45;dx=np.abs(X-pxx+n2*.0035);dx=np.minimum(dx,1-dx);d=np.maximum(dx,dy)*.55+np.hypot(dx,dy)*.45;c=d<d1;d2=np.where(c,d1,np.minimum(d2,d));id_=np.where(c,m,id_);d1=np.where(c,d,d1)
v=R_.random(len(pt))[id_];e=ss(.0015,.012,d2-d1);LS=(-.42*(1-e)+(v-.5)*.42*e+.05*n2*e+.03*n3);put(LS,.03*e+.004*n2*e,1.3)
# 2 brick, a little larger than life so that it reads from above
v,e,_,_=bond(28,10,.013,.013,11);m=ss(.4,1.1,e);put(-.02+.30*(1-m)*1.0+(v-.5)*.44*m+.05*n2,.012*m+.002*n3,1.2)
# 3 slates
v,e,fx,fy=bond(13,14,.012,.02,12,vary=.12);m=ss(.3,1.,e);put(-.40*(1-ss(.0,.16,1-fy))*1.-.30*(1-ss(.3,1,np.minimum(fx,1-fx)/14*D/.012))+(v-.5)*.46+.05*n2+.05*st,-.05*fy+.012*m,1.0)
# 4 pantiles: rolls running down, courses across
fx=X*16%1;fy=Y*11%1;rl=np.sin(np.pi*fx);v=r.random((11,16))[(Y*11).astype(int),(X*16).astype(int)];put(-.55*ss(.55,.0,rl)-.38*ss(.84,1.,fy)+(v-.5)*.40+.05*n2+.10*ss(.6,1,rl),.055*rl-.045*fy,.9)
# 5 thatch
fy=(Y*5+n1*.10)%1;put(.26*st+.10*n3-.42*ss(.86,1.,fy)+.10*(1-fy),.022*st-.07*fy,.9)
# 6 boards along, 7 boards upright
def boards(U,V,g,seed,nr=15):
    j=np.floor(V*nr).astype(int);fv=V*nr%1;v=np.random.default_rng(seed).random(nr)[j];e=ss(.0,.09,np.minimum(fv,1-fv));return -.55*(1-e)+(v-.5)*.42+.13*g+.03*n3,.022*e+.004*g
L,H=boards(X,Y,sh,21);put(L,H,1.1);L,H=boards(Y,X,st,22);put(L,H,1.1)
# 8 corrugated iron
rb=np.sin(2*np.pi*20*X);j=(Y*3).astype(int);i=(X*4).astype(int);v=r.random((3,4))[j,i];put(.26*rb+(v-.5)*.30+.12*ss(.3,1.6,st)*-1-.35*(1-ss(.0,.03,Y*3%1)),.018*rb,1.0)
# 9 plaster: patches, hairline cracks, drips
cr=1-ss(.0,.045,np.abs(fbm(S,S,1.6,2,40,31)));put(.075*n1+.045*n2+.03*n3-.20*cr*ss(.0,1.2,n1)-.05*ss(.4,1.6,st),.006*n1+.003*n2-.004*cr,1.6)
# 10 logs
fv=Y*13%1;rl=np.sin(np.pi*fv);v=r.random(13)[(Y*13).astype(int)];put(-.70*ss(.5,.0,rl)+(v-.5)*.32+.14*sh+.16*(rl-.6),.075*rl+.004*sh,.9)
A=np.concatenate(OUT,0);print(A.shape);Image.fromarray(A).save('/home/claude/merged/land/det.webp',quality=82,method=6);Image.fromarray(np.concatenate([a[:,:512] for a in OUT[:5]],1)).resize((1600,320)).save('/tmp/d1.png');Image.fromarray(np.concatenate([a[:,:512] for a in OUT[5:]],1)).resize((1600,320)).save('/tmp/d2.png')

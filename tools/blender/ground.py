import numpy as np,json
from scipy import ndimage as nd
from PIL import Image
S=4096;X0,Y0,D=432.,296.,216.;px=S/D;r=np.random.default_rng(5)
P=json.load(open('/tmp/patch.json'))
def fbm(beta,lo=2,hi=2000,seed=0,ax=1,ay=1):
    g=np.random.default_rng(seed);f=np.fft.rfft2(g.standard_normal((S,S)).astype(np.float32));ky=np.fft.fftfreq(S)*S*ay;kx=np.fft.rfftfreq(S)*S*ax;k=np.sqrt(ky[:,None]**2+kx[None]**2);k[0,0]=1
    f*=(k**(-beta))*(k>lo)*(np.exp(-(k/hi)**2));a=np.fft.irfft2(f,(S,S));a-=a.mean();return (a/a.std()).astype(np.float32)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
yy,xx=np.mgrid[0:S,0:S].astype(np.float32);wx=X0+xx/px;wy=Y0+yy/px
L1=fbm(1.6,2,300,1);L2=fbm(1.3,12,900,2);L3=fbm(1.0,60,2000,3);L4=fbm(.4,300,2000,4);W=fbm(1.2,20,700,6,1,.28)
def line(pts,q=4):                       # distance to a path, signed side and length along it (done at quarter size)
    n=S//q;im=np.ones((n,n),bool);sd=np.zeros((n,n),np.float32);al=np.zeros((n,n),np.float32);ln=0;pts=np.array(pts,float);T=[]
    for a,b in zip(pts,pts[1:]):
        l=np.hypot(*(b-a));m=max(2,int(l*px/q*2))
        for t in np.linspace(0,1,m,endpoint=False):
            p=a+(b-a)*t;i,j=int((p[1]-Y0)*px/q),int((p[0]-X0)*px/q)
            if 0<=i<n and 0<=j<n:im[i,j]=False;T.append((i,j));al[i,j]=ln+l*t;sd[i,j]=np.arctan2(b[1]-a[1],b[0]-a[0])
        ln+=l
    d,ix=nd.distance_transform_edt(im,return_indices=True);A=sd[ix[0],ix[1]];I,J=np.mgrid[0:n,0:n];dx,dy=(J-ix[1])*q/px,(I-ix[0])*q/px;s=-np.sin(A)*dx+np.cos(A)*dy;U=al[ix[0],ix[1]]+np.cos(A)*dx+np.sin(A)*dy
    z=lambda a:nd.zoom(a.astype(np.float32),q,order=1);return z(d*q/px),z(s),z(U)
H=.12*L1+.020*L2+.011*W+.002*L3
snow=np.array([236,240,246],np.float32);C=np.empty((S,S,3),np.float32);C[:]=snow;C+=(L1*2.2+W*1.6)[...,None]*np.array([1,1,.9]);R=np.full((S,S),.8,np.float32)
def mix(col,m):
    global C
    m=np.clip(m,0,1)[...,None];C=C*(1-m)+np.array(col,np.float32)*m
# dead grass and earth where the wind has thinned the snow
g=ss(1.45,2.1,L2*.75+L3*.5+W*.45);mix((150,132,92),g*.75);mix((104,88,60),ss(1.7,2.3,L2*.7+L3*.65)*.7);H-=g*.03
# a stubble field with furrows showing through
fa=.42;fu=wx*np.cos(fa)+wy*np.sin(fa);fv=-wx*np.sin(fa)+wy*np.cos(fa);F=ss(0,5,np.minimum(np.minimum(fu-(np.cos(fa)*520+np.sin(fa)*452),np.cos(fa)*640+np.sin(fa)*500-fu),np.minimum(fv-(-np.sin(fa)*560+np.cos(fa)*440),120-0*fv))+L2*1.2)*(wy>432)
f=np.sin(fv*2*np.pi/1.15+L2*.35);H+=F*f*.045;mix((126,106,74),F*ss(.35,.95,-f+L3*.28+L2*.22)*.72);mix((168,146,100),F*ss(.9,1.6,f*.4+L4*.55+L3*.4)*.5)
# village ground: cobbles under trodden slush
T=np.hypot(wx-591,(wy-364));tw=ss(45,36,T+L1*3.5+L2*1.2)
n=int(D/.34);pt=(np.stack(np.meshgrid(np.arange(n),np.arange(n),indexing='ij'),-1).reshape(-1,2)+.5+r.uniform(-.22,.22,(n*n,2)))*(S/n)
im=np.ones((S,S),bool);ii=np.clip(pt.astype(int),0,S-1);im[ii[:,0],ii[:,1]]=False;d1,ix=nd.distance_transform_edt(im,return_indices=True);cell=(ix[0]*S+ix[1]);val=((cell.astype(np.int64)*2654435761>>7)%4096/4096.).astype(np.float32);cob=1-ss(.32,.62,d1/(S/n));d1=d1.astype(np.float32)
Cc=C.copy();stone=(np.array([128,122,112],np.float32)*(.72+.5*val)[...,None]);stone=stone*(.35+.65*cob[...,None]);sl=ss(-.35,.75,L2*.8+L3*.5+L1*.35+(1-cob)*.9-.05);slush=np.array([196,192,184],np.float32)+L3[...,None]*7
Cc=stone*(1-sl[...,None])+slush*sl[...,None];mud=ss(.5,1.3,L1*.7+L2*.8);Cc=Cc*(1-.55*mud[...,None])+np.array([112,96,74],np.float32)*.55*mud[...,None]
C=C*(1-tw[...,None])+Cc*tw[...,None];H=H*(1-tw*.8)+tw*(cob*.022*(1-sl*.8)+sl*.03-.05);R=R*(1-tw)+tw*(.45+.3*sl)
del Cc,stone,slush,cell,ix
# roads
def road(pts,w):
    global H,R
    d,s,u=line(pts);h=w/2;e=d+L2*.28+L1*.2;on=ss(h+.35,h-.45,e)
    base=np.array([158,142,116],np.float32)+L3[...,None]*8+L2[...,None]*9;global C
    C=C*(1-on[...,None])+base*on[...,None]
    crown=ss(.55,.15,np.abs(s+.12*L2))*on;mix((206,204,198),crown*ss(-1.2,.3,L2+L3*.5)*.9)
    sid=ss(h-1.0,h-.3,np.abs(s)+L2*.12)*on;mix((206,202,194),sid*.8)
    for o in(-1.55,-.62,.62,1.55):
        q=np.abs(s-o+.07*np.sin(u*.21+o)+.05*L1);ru=ss(.36,.12,q)*on;tread=.5+.5*np.sin(u*2*np.pi/.16+np.sign(s-o)*np.abs(s-o)*16);mix((104,88,66),ru*(.55+.25*L2.clip(-1,1)));mix((74,61,45),ru*tread*.35);H-=ru*(.085+.018*tread);R-=ru*.42*ss(-.2,.9,L1+L2*.4)
        lip=ss(.62,.42,q)*(1-ss(.42,.3,q))*on;H+=lip*.04
    pud=ss(1.7,2.0,L2*.8+L1*.5)*ss(h-.6,h-1.4,d);mix((120,120,118),pud*.7);R=R*(1-pud)+.08*pud;H=H*(1-pud)+(-.12)*pud
    bank=np.exp(-((e-h-.75)/.55)**2)*(1-tw)*(1+.45*L2.clip(-1.5,1.5));H+=bank*.30;mix((243,246,250),bank*.7);mix((176,166,150),np.exp(-((e-h-.25)/.22)**2)*(1-tw)*.45*(1+.5*L3.clip(-1,1)))
    H-=on*.05
for w,p in P['rd']:road(p,w)
# tank tracks leaving the road for the wood, and across the field
def tracks(pts,k=1.):
    global H
    d,s,u=line(pts)
    for o in(-1.08,1.08):
        q=np.abs(s-o);m=ss(.27,.19,q)*k*ss(2.6,1.6,d)*ss(-1.6,-.6,L2+.4);ch=.5+.5*np.sign(np.sin(u*2*np.pi/.31+q*9));mix((150,136,112),m*.55);mix((104,88,64),m*ch*.6);H-=m*(.05+.035*ch);lip=np.exp(-((q-.36)/.08)**2)*k*ss(2.6,1.6,d);H+=lip*.035;mix((248,250,253),lip*.5)
def curve(P_,n=60):
    P_=np.array(P_,float);t=np.linspace(0,len(P_)-1,n);o=[]
    for v in t:
        i=min(int(v),len(P_)-2);f=v-i;p=[P_[max(0,min(len(P_)-1,i+j))] for j in(-1,0,1,2)];o.append(.5*((2*p[1])+(-p[0]+p[2])*f+(2*p[0]-5*p[1]+4*p[2]-p[3])*f*f+(-p[0]+3*p[1]-3*p[2]+p[3])*f**3))
    return o
tracks(curve([(548,424),(532,412),(514,404),(498,392),(486,372),(480,340)]));tracks(curve([(548,424),(530,416),(510,413),(496,408),(484,398)]),.9);tracks(curve([(534,450),(548,458),(566,470),(590,476),(640,470)]),.85)
# foot tracks
def steps(pts):
    global H
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        a=np.array(a);b=np.array(b);l=np.hypot(*(b-a));n=int(l/.7);nr=np.array([-(b-a)[1],(b-a)[0]])/l
        for j in range(n):
            c=a+(b-a)*j/n+nr*(.17 if j%2 else -.17)+r.normal(0,.05,2);y,x=int((c[1]-Y0)*px),int((c[0]-X0)*px);w=5
            if 9<y<S-9 and 9<x<S-9:
                sl_=np.s_[y-w:y+w+1,x-w:x+w+1];q=np.exp(-(((yy[sl_]-y)**2+(xx[sl_]-x)**2)/9.));H[sl_]-=.06*q;C[sl_]=C[sl_]*(1-.42*q[...,None])+np.array([150,146,140])*.42*q[...,None]
for o in(0,1.1,2.3):steps(curve([(551,386+o),(536,390+o*1.3),(520,398+o),(506,402+o*.6),(490,398+o)],24))
# shell craters
for cx,cy,q in((521,382,2.3),(533,436,1.9),(505,424,1.6),(511,378,1.2),(556,440,1.5),(541,371,1.7),(498,369,1.4)):
    d=np.hypot(wx-cx,wy-cy);a=np.arctan2(wy-cy,wx-cx);n_=q*(1+.10*np.sin(a*3+cx)+.07*np.sin(a*7+cy)+.05*L3);ray=.6+.4*np.sin(a*11+cx)*np.sin(a*5+cy)
    ej=np.exp(-((d/n_-1.0).clip(0))/(.55+.5*ray))*ss(1.0+ray*2.6,1.0,d/n_-L3*.12-.2);mix((92,76,54),ej*(.55+.35*ray+.2*L3));mix((62,50,36),ss(1.08,.8,d/n_)*.95);mix((120,122,124),ss(.42,.3,d/n_)*.7);R=np.where(d<n_*.36,.12,R)
    H+=np.where(d<n_,-.55*q/2*(1-(d/n_)**2),0)+.20*q/2*np.exp(-((d/n_-1.12)/.2)**2)
# needles and shelter under the trees
Tm=np.zeros((S,S),np.float32)
for c in P['ch']:
    if c.get('n')==230 and c['vis']:
        for x,_,y,ro,sc in c['L']:
            i,j=int((y-Y0)*px),int((x-X0)*px);w=int(3.2*sc*px);a0,a1,b0,b1=max(0,i-w),min(S,i+w),max(0,j-w),min(S,j+w)
            if a1<=a0 or b1<=b0:continue
            d=np.hypot(yy[a0:a1,b0:b1]-i,xx[a0:a1,b0:b1]-j)/px/sc;Tm[a0:a1,b0:b1]=np.maximum(Tm[a0:a1,b0:b1],np.exp(-(d/1.7)**2))
t=ss(.35,.95,Tm+L3*.10+L2*.10);mix((128,112,86),t*.6);mix((74,66,44),t*ss(.2,1.2,L4)*.6);H-=Tm*.14
for c in P['ch']:                       # drifts and dirt against the house walls
    if c.get('n',0)>2000 and c['n']!=10320:
        for x,_,y,ro,sc in c['L']:
            hx,hy=(4.9,4.9) if c['n']<3000 else(8.1,5.9)
            if abs(np.sin(ro))>.7:hx,hy=hy,hx
            q=np.maximum(np.abs(wx-x)-hx,np.abs(wy-y)-hy);mix((112,100,82),np.exp(-(np.maximum(q,0)/.35)**2)*.45*(.8+.3*L3));H+=np.exp(-((q-1.0)/.8)**2)*.05
C+=L4[...,None]*2.2
# sky shade in the hollows, then relief as a normal map
hl=H-nd.gaussian_filter(H,9);h2=H-nd.gaussian_filter(H,40);sh=np.clip(1+hl*1.9+h2*.40,.6,1.06);C*=sh[...,None]*np.array([1,1,1]);C-=np.clip(1-sh,0,1)[...,None]*np.array([16,8,-6])
Image.fromarray(C.clip(0,255).astype(np.uint8)).save('out/ground_c.jpg',quality=90,subsampling=0)
gx=nd.sobel(H,1)/8*px;gy=nd.sobel(H,0)/8*px;k=1.15;N=np.stack([-gx*k,gy*k,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);Image.fromarray(((N*.5+.5)*255).astype(np.uint8)).save('out/ground_n.jpg',quality=92)
O=np.stack([np.full_like(R,1),R.clip(.05,1),np.zeros_like(R)],-1);Image.fromarray((O*255).astype(np.uint8)).resize((2048,2048)).save('out/ground_o.jpg',quality=88)
m=216;Hs=nd.gaussian_filter(H,px*.45);idx=np.clip((np.arange(m+1)*S/m).astype(int),0,S-1);json.dump({'n':m,'x':X0,'y':Y0,'d':D,'h':[round(float(v),3) for v in Hs[np.ix_(idx,idx)].ravel()]},open('out/ground.json','w'))

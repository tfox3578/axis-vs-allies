# Repeating ground pictures for the snow maps. Everything wraps round, because the noise is made in frequency space.
import numpy as np
from scipy import ndimage as nd
from PIL import Image
O='out/snow/';ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def fbm(h,w,beta,lo,hi,seed,ax=1,ay=1):
    f=np.fft.rfft2(np.random.default_rng(seed).standard_normal((h,w)));ky=np.fft.fftfreq(h)*h*ay;kx=np.fft.rfftfreq(w)*w*ax*(1);k=np.sqrt(ky[:,None]**2+kx[None]**2);k[0,0]=1
    a=np.fft.irfft2(f*k**(-beta)*(k>lo)*np.exp(-(k/hi)**2),(h,w));a-=a.mean();return a/a.std()
def grad(H,px,wx=True,wy=True):
    P=np.pad(H,2,mode='wrap');gx=nd.sobel(P,1)[2:-2,2:-2]/8*px;gy=nd.sobel(P,0)[2:-2,2:-2]/8*px;return gx,gy
def blur(H,s):return nd.gaussian_filter(H,s,mode='wrap')
def lay(C,col,m):m=np.clip(m,0,1)[...,None];return C*(1-m)+np.array(col,float)*m
def shade(C,H,px,a=1.9,b=.4,lo=.62,hi=1.05):
    s=np.clip(1+(H-blur(H,.22*px))*a+(H-blur(H,px))*b,lo,hi);return C*s[...,None]-np.clip(1-s,0,1)[...,None]*np.array([16,8,-6])
def save(n,C,H,px,k=1.7,gl=False,alpha=None,q=88):
    gx,gy=grad(H,px);N=np.stack([-gx*k,(gy if gl else -gy)*k,np.ones_like(gx)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True);c=C.clip(0,255).astype(np.uint8);nn=((N*.5+.5)*255).astype(np.uint8)
    a=c if alpha is None else np.dstack([c,(alpha.clip(0,1)*255).astype(np.uint8)])
    for s,d in(('h',1),('m',2)):
        A=Image.fromarray(a);B=Image.fromarray(nn)
        if d>1:A=A.resize((A.width//d,A.height//d),Image.LANCZOS);B=B.resize((B.width//d,B.height//d),Image.LANCZOS)
        A.save(O+n+'_c_'+s+'.webp',quality=q,method=6);B.save(O+n+'_n_'+s+'.webp',quality=q,method=6)
S=1024;D=24.;px=S/D
L1=fbm(S,S,1.5,1,40,1);L2=fbm(S,S,1.3,3,130,2);L3=fbm(S,S,1.0,14,400,3);L4=fbm(S,S,.4,60,500,4);W=fbm(S,S,1.2,5,110,6,1,.28)
base=np.empty((S,S,3));base[:]=(236,240,246);base+=(L1*1.8+W*1.4)[...,None]*np.array([1,1,.9])
H0=.05*L1+.020*L2+.012*W+.002*L3
# 0: clean, wind-combed snow
save('g0',shade(base,H0,px)+L4[...,None]*1.6,H0,px)
# 1: the same snow worn thin, dead grass and earth showing
g=ss(-.1,.75,L2*.75+L3*.5+W*.35);C=lay(base,(158,142,104),g*.8);C=lay(C,(106,90,62),ss(.7,1.5,L2*.7+L3*.65)*.75);st=ss(.9,1.8,fbm(S,S,.6,40,420,9,.35,1)+L3*.3)*g;C=lay(C,(186,168,120),st*.7);H=H0-g*.035+st*.012;save('g1',shade(C,H,px)+L4[...,None]*3,H,px)
# 2: stubble rows, running along x
yy=np.arange(S)/px;f=np.sin(yy*2*np.pi*20/D)[:,None]+.0*L2;f=np.sin((yy[:,None]+L2*.05)*2*np.pi*20/D);C=lay(base,(134,114,80),ss(.3,.95,-f+L3*.28+L2*.24)*.75);C=lay(C,(172,150,104),ss(.9,1.6,f*.4+L4*.55+L3*.4)*.5);H=H0+f*.045;save('g2',shade(C,H,px)+L4[...,None]*2,H,px)
# 3: rows of stone setts under trodden snow (12 m, finer)
D3=12.;p3=S/D3;R=44;q=np.arange(S)/S;yy=q*R+0.;row=np.tile(yy[:,None],(1,S))+L2*.05;ri=np.floor(row).astype(int);rg=np.random.default_rng(5);nc=rg.integers(26,33,R);of=rg.random(R);cx=q[None,:]*nc[ri%R]+of[ri%R]+L3*.04;ci=np.floor(cx).astype(int)%nc[ri%R];tb=rg.random((R,40));v=tb[ri%R,ci]
ex=np.minimum(cx-np.floor(cx),1-(cx-np.floor(cx)))/nc[ri%R]*D3;ey=np.minimum(row-ri,1-(row-ri))/R*D3;cob=ss(.008,.045,np.minimum(ex,ey))
C=np.array([140,134,124])*(.80+.36*v)[...,None]*(.62+.38*cob[...,None]);sl=ss(-1.15,1.25,L1*.55+L2*.6+L3*.28+(1-cob)*1.0+.1);C=lay(C,(206,206,206),sl*.92);C=lay(C,(158,146,128),ss(.2,1.8,L1*.8-L2*.5)*.4);H=cob*.02*(1-sl*.8)+sl*.012+.002*L3;save('g3',shade(C,H,p3)+L4[...,None]*2,H,p3,1.5)
# rock with snow lying in it, for the ridges
R1=fbm(S,S,1.2,2,300,21,1,.45);R2=fbm(S,S,1.0,8,480,22);cr=1-ss(.0,.16,np.abs(fbm(S,S,1.3,3,90,23,1,.5)));C=np.empty((S,S,3));C[:]=(122,118,112);C+=(R1*13+R2*9)[...,None]*np.array([1,.98,.92]);C=lay(C,(58,54,50),cr*.7);C=lay(C,(96,98,78),ss(.8,1.6,fbm(S,S,1.4,3,60,24)+R2*.3)*.45);H=.09*R1+.03*R2-.10*cr;save('rock',shade(C,H,px,1.4,.5,.5,1.2),H,px,1.2)
# ---- road strip: 512 across (13.2 m), 1024 along (15.8 m), wraps along
w,h=512,1024;pr=w/13.2;x=(np.arange(w)+.5)/w*13.2-6.6;X=np.tile(x,(h,1));U=np.tile((np.arange(h)/h*15.84)[:,None],(1,w))
def F(b,lo,hi,s,ax=1,ay=1):return fbm(h,w*2,b,lo,hi,s,ax*.5,ay)[:,:w]
K1=F(1.5,1,14,31);K2=F(1.2,4,120,32);K3=F(1.0,16,400,33);K4=F(.4,60,500,34);wob=np.interp(np.arange(h),np.arange(0,h+1,h//8),np.r_[(q:=np.random.default_rng(3).uniform(-.18,.18,8)),q[:1]])[:,None]
half=4.0;e=np.abs(X)+K2*.24+K1*.16;on=ss(half+.35,half-.45,e);C=np.empty((h,w,3));C[:]=(238,242,247);C+=K1[...,None]*2;H=.012*K2+.002*K3
b=np.array([160,143,116])+K3[...,None]*8+K2[...,None]*8;C=C*(1-on[...,None])+b*on[...,None];H-=on*.05
C=lay(C,(214,213,208),ss(.62,.12,np.abs(X+.10*K2+wob*.5))*on*ss(-1.2,.3,K2+K3*.5)*.9);C=lay(C,(210,206,198),ss(half-1.1,half-.3,np.abs(X)+K2*.12)*on*.8)
for o in(-2.1,-.9,.9,2.1):
    q=np.abs(X-o-wob*(1 if o*o<1 else .6)+.05*K1);ru=ss(.36,.12,q)*on;tr=.5+.5*np.sin(U*2*np.pi*99/15.84+q*16);C=lay(C,(106,89,66),ru*(.6+.25*K2.clip(-1,1)));C=lay(C,(74,61,45),ru*tr*.4);H-=ru*(.085+.018*tr);H+=ss(.62,.42,q)*(1-ss(.42,.3,q))*on*.04
pud=ss(1.55,1.9,K2*.8+K1*.6)*ss(half-.6,half-1.4,np.abs(X));C=lay(C,(112,114,114),pud*.75);H=H*(1-pud)-.12*pud
bank=np.exp(-((e-half-.80)/.55)**2)*(1+.45*K2.clip(-1.5,1.5));H+=bank*.30;C=lay(C,(242,245,250),bank*.7);C=lay(C,(180,170,154),np.exp(-((e-half-.25)/.22)**2)*.45*(1+.5*K3.clip(-1,1)))
al=1-ss(5.3,6.4,np.abs(X)+K2*.16);save('road',shade(C,H,pr)+K4[...,None]*2,H,pr,1.7,True,al)
# ---- a pair of old tank tracks: 3 m wide, 4.65 m long
w,h=128,256
w2=256;h2=512;pr=w2/3.;x=(np.arange(w2)+.5)/w2*3-1.5;X=np.tile(x,(h2,1));U=np.tile((np.arange(h2)/h2*6.2)[:,None],(1,w2));K=fbm(h2,h2,1.1,4,200,41)[:,:w2];C=np.empty((h2,w2,3));C[:]=(236,240,246);H=.004*K;al=np.zeros((h2,w2))
for o in(-1.08,1.08):
    q=np.abs(X-o);m=ss(.27,.19,q);ch=.5+.5*np.sign(np.sin(U*2*np.pi*20/6.2+q*9));C=lay(C,(176,164,144),m*.75);C=lay(C,(118,102,78),m*ch*.6*ss(-1.2,.6,K));H-=m*(.05+.035*ch);lp=np.exp(-((q-.34)/.07)**2);H+=lp*.035;al=np.maximum(al,np.maximum(m,lp*.8))
save('trk',C+K[...,None]*3,H,pr,1.6,True,al)
# ---- shell craters, four to a sheet
w=512;SH=np.zeros((1024,1024,3));SA=np.zeros((1024,1024));HH=np.zeros((1024,1024));Y,X=np.mgrid[0:w,0:w];X=(X-w/2)/(w/2);Y=(Y-w/2)/(w/2)
for i in range(4):
    r=np.random.default_rng(60+i);K=fbm(w,w,1.2,4,160,50+i);d=np.hypot(X,Y);a=np.arctan2(Y,X);p=r.uniform(0,6,4);n_=.30*(1+.10*np.sin(a*3+p[0])+.07*np.sin(a*7+p[1])+.04*K);t=d/n_;ray=.6+.4*np.sin(a*(9+i)+p[2])*np.sin(a*5+p[3])
    ej=np.exp(-(t-1).clip(0)/(.45+.45*ray))*ss(3.2,2.2,t);C=np.empty((w,w,3));C[:]=(112,96,72);C=lay(C,(66,54,40),ss(1.08,.8,t)*.95);C=lay(C,(128,132,136),ss(.42,.3,t)*.7);C+=K[...,None]*9;A=np.maximum(ss(1.15,.95,t),ej*(.6+.35*ray+.22*K))*ss(1.,.86,d)
    H=np.where(t<1,-.5*(1-t**2),0)+.18*np.exp(-((t-1.12)/.2)**2)+.012*K;s=np.s_[(i//2)*w:(i//2+1)*w,(i%2)*w:(i%2+1)*w];SH[s]=C;SA[s]=A;HH[s]=H
save('crt',SH,HH,90,1.3,True,SA)

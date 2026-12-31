# repeating ground pictures for all the other climates. Each is balanced to a middle grey per colour, because the big ground picture of the map gives the colour.
exec(open('/home/claude/blender/snowtiles.py').read().split('# 0: clean')[0])
import cv2,os;L1=np.clip(L1,-1.35,1.6);L2=np.clip(L2,-1.9,2.4)
O='/home/claude/blender/out/land/';os.makedirs(O,exist_ok=True);R=np.random.default_rng(12)
Q=S*2                                             # strokes are drawn at double size
def strokes(n,len_,wd,dirs=None,seed=0,mask=None,pal=None,h0=.2):
    """grass and litter: many short strokes, wrapped round the edges -> colour (0..1, 1 = middle) and height"""
    r=np.random.default_rng(seed);C=np.zeros((Q,Q,3),np.uint8);A=np.zeros((Q,Q),np.uint8);x=r.random(n)*Q;y=r.random(n)*Q;a=r.random(n)*2*np.pi if dirs is None else dirs+r.normal(0,.5,n);l=len_*(.5+r.random(n))*2*px;z=np.sort(r.random(n)*.75+.25*np.arange(n)/n);pk=r.integers(0,len(pal),n);v=r.uniform(.8,1.2,n)
    if mask is not None:k=mask[(y/2).astype(int)%S,(x/2).astype(int)%S]>r.random(n)
    else:k=np.ones(n,bool)
    for i in np.nonzero(k)[0]:
        c=pal[pk[i]];g=(.45+.75*z[i])*v[i];col=(min(255,c[0]*g),min(255,c[1]*g),min(255,c[2]*g));w=max(1,int(round(wd*2*px*(.7+.6*v[i]*.5))));bx=np.cos(a[i])*l[i];by=np.sin(a[i])*l[i]
        for ox in((0,-Q,Q) if x[i]<40*4 or x[i]>Q-160 else (0,)):
            for oy in((0,-Q,Q) if y[i]<160 or y[i]>Q-160 else (0,)):
                p,q=(int(x[i]+ox),int(y[i]+oy)),(int(x[i]+bx+ox),int(y[i]+by+oy));cv2.line(C,p,q,col,w,cv2.LINE_AA);cv2.line(A,p,q,int(z[i]*200+55),w,cv2.LINE_AA)
    d=lambda m:cv2.resize(m,(S,S),interpolation=cv2.INTER_AREA).astype(float);return d(C),d(A)/255
def stones(n,s0,s1,seed,pal,mask=None):
    r=np.random.default_rng(seed);C=np.zeros((Q,Q,3),np.uint8);H=np.zeros((Q,Q),np.float32);yy,xx=np.mgrid[-1:1:33j,-1:1:33j]
    for i in range(n):
        x,y=r.random()*Q,r.random()*Q
        if mask is not None and mask[int(y/2)%S,int(x/2)%S]<r.random():continue
        s=(s0+(s1-s0)*r.random()**2.2)*2*px;a=r.random()*180;c=np.array(pal[r.integers(len(pal))])*r.uniform(.8,1.2);e=r.uniform(.6,.95);n_=r.integers(6,10);t=np.sort(r.random(n_))*2*np.pi;P=np.stack([np.cos(t)*s,np.sin(t)*s*e],1);ca,sa=np.cos(a),np.sin(a);P=P@np.array([[ca,sa],[-sa,ca]])
        for ox in(0,-Q,Q):
            for oy in(0,-Q,Q):
                if -60<x+ox<Q+60 and -60<y+oy<Q+60:
                    q=(P+[x+ox,y+oy]).astype(np.int32);cv2.fillPoly(C,[q],tuple(float(v) for v in c.clip(1,255)),cv2.LINE_AA);cv2.fillPoly(C,[(P*.6+[x+ox-s*.14,y+oy-s*.16]).astype(np.int32)],tuple(float(v) for v in (c*1.22).clip(1,255)),cv2.LINE_AA);cv2.fillPoly(H,[q],float(s/(2*px)*.7))
    H=cv2.GaussianBlur(H,(0,0),1.6);d=lambda m:cv2.resize(m,(S,S),interpolation=cv2.INTER_AREA).astype(float);return d(C),d(H)
def bal(C,amt=1.):C=C.astype(float);m=C.reshape(-1,3).mean(0);return 128*(1+(C/m-1)*amt)
def put(n,C,H,k=1.6,amt=1.,lo=.55,hi=1.2):save(n,bal(shade(C,H,px,2.6,.6,lo,hi),amt),H,px,k,q=86)
over=lambda C,D,m:C*(1-m[...,None])+D*m[...,None]
# gr: meadow. Fine blades in tufts, clover, a few worn spots
base=np.empty((S,S,3));base[:]=(70,84,38);base*=(1+.12*L1+.10*L2)[...,None];tu=ss(-1.2,.9,L2*.7+L3*.5)
C,A=strokes(70000,.17,.028,None,1,tu*.8+.2,[(92,116,48),(84,104,44),(104,124,56),(112,120,58),(78,98,42)]);D1=ss(.02,.2,A);C=over(base,C,D1);yl=ss(1.0,1.9,L1*.7+fbm(S,S,1.1,4,60,31));C2,A2=strokes(26000,.15,.03,None,2,yl,[(150,142,78),(134,128,66),(160,150,92)]);C=over(C,C2,ss(.02,.2,A2)*.8);f,fh=strokes(900,.03,.07,None,3,ss(.4,1.4,L2),[(236,232,214),(230,206,90)]);C=over(C,f,ss(.05,.3,fh)*.7)
put('gr',C,.055*A+.02*L2+.03*L1,1.5,.95)
# dg: dry steppe grass, long stalks lying one way over cracked earth
base[:]=(120,102,66);base*=(1+.10*L1+.08*L3)[...,None];de=ss(-.9,.8,L2*.7+L1*.4)
C,A=strokes(56000,.24,.026,.9,4,de*.85+.12,[(172,152,88),(158,138,76),(184,166,104),(140,128,68),(126,124,66)]);C=over(base,C,ss(.02,.2,A));st,sh=stones(260,.02,.09,5,[(150,142,126),(128,118,102)],1-de);C=over(C,st,ss(.004,.012,sh));put('dg',C,.06*A+.02*L2+.03*L1+sh*.6,1.5,.95)
# sd: sand: wind ripples that fork and fade, a little gravel
W1=fbm(S,S,1.8,1,10,41);W2=fbm(S,S,1.3,3,40,42);yy,xx=np.mgrid[0:S,0:S]/S;ph=2*np.pi*(34*yy+4*xx)+W1*2.6+W2*.55;amp=ss(-1.0,.9,fbm(S,S,1.8,1,9,43));rp=(.5+.5*np.sin(ph));rp=rp**.7*amp;C=np.empty((S,S,3));C[:]=(196,166,116);C*=(1+.035*L1+.02*L3+.012*L4)[...,None];C=C+(rp-.4)[...,None]*np.array([16,15,13])
st,sh=stones(700,.012,.055,6,[(158,134,98),(120,102,78),(204,182,144)],ss(.2,1.4,L1-amp));C=over(C,st,ss(.004,.012,sh));put('sd',C,.030*rp+.02*L1+.003*L3+sh*.5,1.9,1.)
# dt: trodden earth with grit and small stones
C=np.empty((S,S,3));C[:]=(124,104,76);C*=(1+.09*L1+.09*L2+.05*L3+.03*L4)[...,None];C=lay(C,(88,72,52),ss(.5,1.6,L1*.6+L2*.8)*.5);st,sh=stones(2600,.012,.07,7,[(150,138,118),(120,106,86),(168,156,136),(98,88,74)]);C=over(C,st,ss(.004,.012,sh)*.9);sw,sa=strokes(2600,.13,.018,None,8,None,[(170,150,106),(108,96,62)]);C=over(C,sw,ss(.05,.3,sa)*.5);put('dt',C,.03*L2+.022*L1+.006*L3+sh*.8,1.6)
# du: the ground of a shelled city: dust, broken brick, mortar, splinters
C=np.empty((S,S,3));C[:]=(126,118,106);C*=(1+.08*L1+.08*L2+.06*L3+.03*L4)[...,None];C=lay(C,(84,78,70),ss(.6,1.7,L1*.7+L2*.7)*.6);d_=ss(-.2,1.3,L2*.7+L1*.5);st,sh=stones(5200,.02,.12,9,[(148,92,70),(164,156,142),(136,84,64),(104,98,90),(176,168,152),(122,112,100)],d_*.9+.08);C=over(C,st,ss(.004,.012,sh));sw,sa=strokes(260,.7,.05,None,10,d_,[(74,60,46),(96,80,60)]);C=over(C,sw,ss(.05,.3,sa)*.85);put('du',C,.03*L2+.02*L1+.006*L3+sh*.75+sa*.03,1.6)
# jf: floor of woods and jungle: dead leaves, twigs, moss, low creepers
C=np.empty((S,S,3));C[:]=(62,54,34);C*=(1+.10*L1+.12*L2)[...,None];lf,lh=stones(15000,.03,.085,11,[(96,76,46),(92,74,44),(128,104,62),(80,70,42),(76,88,44)]);C=over(C,lf,ss(.004,.012,lh)*.85);g1,ga=strokes(26000,.16,.04,None,12,ss(.0,1.1,L1*.6+L2*.8),[(74,104,42),(88,116,50),(64,92,38)]);C=over(C,g1,ss(.04,.25,ga));sw,sa=strokes(300,.55,.03,None,13,None,[(70,56,40),(96,80,58)]);C=over(C,sw,ss(.05,.3,sa)*.9);put('jf',C,.03*L2+.02*L1+lh*.45+ga*.05+sa*.025,1.5)
# cr: crop rows along x: 20 rows in 24 m, plants over tilled earth
yy=np.arange(S)/px;f=np.cos((yy[:,None]+L2*.05)*2*np.pi*20/D);C=np.empty((S,S,3));C[:]=(112,90,62);C*=(1+.08*L2+.08*L3+.04*L4)[...,None];C=C*(1-.12*(f<0)[...,None]);pm=ss(-.35,.55,f+L3*.22);g1,ga=strokes(110000,.15,.03,None,14,pm,[(116,128,58),(130,140,66),(102,114,50),(148,148,78)]);C=over(C,g1,ss(.02,.2,ga));put('cr',C,.05*f+.05*ga+.01*L3,1.6)
# cb: stone setts, dry
D3=12.;p3=S/D3;Rn=44;q=np.arange(S)/S;row=np.tile((q*Rn)[:,None],(1,S))+L2*.05;ri=np.floor(row).astype(int);rg=np.random.default_rng(5);nc=rg.integers(26,33,Rn);of=rg.random(Rn);cx=q[None,:]*nc[ri%Rn]+of[ri%Rn]+L3*.04;ci=np.floor(cx).astype(int)%nc[ri%Rn];tb=rg.random((Rn,40));v=tb[ri%Rn,ci]
ex=np.minimum(cx-np.floor(cx),1-(cx-np.floor(cx)))/nc[ri%Rn]*D3;ey=np.minimum(row-ri,1-(row-ri))/Rn*D3;cob=ss(.006,.045,np.minimum(ex,ey));C=np.array([146,140,130])*(.80+.38*v)[...,None]*(.50+.50*cob[...,None]);C*=(1+.04*L1+.04*L3)[...,None];C=lay(C,(110,98,78),ss(.3,1.8,L1*.9+L2*.5)*.45);C=lay(C,(96,104,66),ss(.6,1.5,L2+L3*.4)*(1-cob)*.6);H=cob*.024+.003*L3;save('cb',bal(shade(C,H,p3,2.2,.5)),H,p3,1.7,q=86)
# rk: rock face: strata with breaks, wide soft stains
r1=fbm(S,S,1.7,1,40,21,1,.38);r2=fbm(S,S,1.25,5,260,22,1,.7);r3=fbm(S,S,.9,20,480,23);b1=np.abs(fbm(S,S,1.6,2,60,24,1,.5));b2=np.abs(fbm(S,S,1.5,4,120,25,.6,1));cr=np.maximum(1-ss(.0,.10,b1),(1-ss(.0,.08,b2))*.7);lay_=np.sin(2*np.pi*9*np.arange(S)[:,None]/S+r1*2.4);H=.16*r1+.05*r2+.012*r3+.05*lay_-.12*cr;C=np.empty((S,S,3));C[:]=(138,130,118);C*=(1+.07*r1+.07*r2+.04*r3+.05*lay_)[...,None];C=lay(C,(92,84,74),cr*.7);C=lay(C,(158,140,112),ss(.4,1.6,fbm(S,S,1.7,1,14,26))*.4);C=lay(C,(108,112,84),ss(.9,1.8,fbm(S,S,1.4,2,50,27)+r2*.3)*.4);save('rk',bal(shade(C,H,px,1.3,.5,.5,1.25)),H,px,1.0,q=86)
# ---- roads: 512 across (13.2 m), 1024 along (15.84 m). rg: earth road with a grass crown; rd: dry dusty track; the colour in balance, too
w,h=512,1024;pr=w/13.2;x=(np.arange(w)+.5)/w*13.2-6.6;X=np.tile(x,(h,1));U=np.tile((np.arange(h)/h*15.84)[:,None],(1,w))
def F(b,lo,hi,s,ax=1,ay=1):return fbm(h,w*2,b,lo,hi,s,ax*.5,ay)[:,:w]
def wrapnoise(seed):r=np.random.default_rng(seed).uniform(-.18,.18,8);return np.interp(np.arange(h),np.arange(0,h+1,h//8),np.r_[r,r[:1]])[:,None]
for nm,gcol,gcr in(('rg',1,1),('rd',0,0)):
    K1=F(1.5,1,14,31+gcol);K2=F(1.2,4,120,33+gcol);K3=F(1.0,16,400,35+gcol);K4=F(.4,60,500,37);wob=wrapnoise(3+gcol);half=4.15;e=np.abs(X)+K2*.30+K1*.22;on=ss(half+.55,half-.65,e);C=np.empty((h,w,3));C[:]=(142,122,90) if gcol else (186,162,120);C*=(1+.05*K1+.05*K2+.04*K3+.02*K4)[...,None];H=.012*K2+.003*K3
    for o in(-1.45,1.45):
        q=np.abs(X-o-wob+.10*K1);ru=ss(.62,.18,q);tr=.5+.5*np.sin(U*2*np.pi*66/15.84+q*8);C=lay(C,(108,90,64) if gcol else (160,136,98),ru*(.65+.2*K2.clip(-1,1)));C=lay(C,(80,66,46) if gcol else (138,116,82),ru*tr*.22);H-=ru*(.06+.010*tr);H+=ss(.95,.70,q)*(1-ss(.70,.5,q))*.03
        if gcol:pud=ss(1.5,1.9,K2*.7+K1*.8)*ru;C=lay(C,(74,72,62),pud*.8);H=H*(1-pud)-.08*pud
    gm=np.clip(ss(.75,.25,np.abs(X+.12*K2+wob*.6))*ss(-.7,.7,K2+K3*.5)*gcr+ss(2.5,3.9,np.abs(X)+K2*.3)*ss(-.8,.8,K2+K3*.6)*(.9 if gcr else .25),0,1)
    gc=np.array([104,116,56]) if gcol else np.array([170,152,100]);N=np.empty((h,w,3));N[:]=gc;N*=(1+.16*K3+.10*K4+.08*K2)[...,None];C=C*(1-gm[...,None])+N*gm[...,None];H+=gm*(.03+.02*K3+.01*K4)
    al=on*(1-.0*K2);r=np.random.default_rng(9)
    for i in range(420):cx_,cy_,s_=r.integers(90,w-90),r.integers(3,h-3),r.integers(1,4);cv2.circle(C,(int(cx_),int(cy_)),int(s_),tuple(float(v) for v in np.array([168,156,134])*r.uniform(.7,1.15)),-1,cv2.LINE_AA)
    save(nm,shade(C,H,pr,2,.5,.6,1.15),H,pr,1.7,True,al,q=88)
# ---- old tank tracks and shell holes in earth
w2,h2=256,512;pr=w2/3.;x=(np.arange(w2)+.5)/w2*3-1.5;X=np.tile(x,(h2,1));U=np.tile((np.arange(h2)/h2*6.2)[:,None],(1,w2));K=fbm(h2,h2,1.1,4,200,41)[:,:w2];C=np.empty((h2,w2,3));C[:]=(128,108,78);H=.006*K;al=np.zeros((h2,w2))
for o in(-1.08,1.08):q=np.abs(X-o);m=ss(.27,.17,q+K*.02);ch=.5+.5*np.sign(np.sin(U*2*np.pi*20/6.2+q*9));C=lay(C,(92,76,54),m*ch*.7);H-=m*(.03+.03*ch);lp=np.exp(-((q-.33)/.06)**2);H+=lp*.025;al=np.maximum(al,np.maximum(m*ss(-1.6,.3,K)*.85,lp*.45))
save('te',C+K[...,None]*5,H,pr,1.6,True,al)
w=512;SC=np.zeros((1024,1024,3));SA=np.zeros((1024,1024));HH=np.zeros((1024,1024));Y,X=np.mgrid[0:w,0:w];X=(X-w/2)/(w/2);Y=(Y-w/2)/(w/2)
for i in range(4):
    n1=fbm(w,w,1.6,1,12,60+i);n2=fbm(w,w,1.1,6,200,70+i);r_=np.hypot(X,Y)*(1+.10*n1+.03*n2);an=np.arctan2(Y,X);ray=np.sin(an*(9+i*2)+n1*1.5)*.5+np.sin(an*(17+i)+2)*.5;H=-.62*ss(.44,.10,r_)+.20*np.exp(-((r_-.47)/.075)**2)*(1+.4*n1.clip(-1,1))+.02*n2*ss(.85,.5,r_);C=np.empty((w,w,3));C[:]=(118,98,72);C*=(1+.10*n2)[...,None];C=lay(C,(58,48,38),ss(.40,.14,r_)*.85);C=lay(C,(146,124,92),np.exp(-((r_-.48)/.07)**2)*.7);C=lay(C,(70,60,48),ss(.55,.9,r_)*.5);a_=np.maximum(ss(.62,.50,r_),ss(.95,.45,r_+.12*ray+.05*n2)*.75);oy,ox=i//2*w,i%2*w;SC[oy:oy+w,ox:ox+w]=C;SA[oy:oy+w,ox:ox+w]=a_*ss(.99,.90,np.hypot(X,Y));HH[oy:oy+w,ox:ox+w]=H
save('ce',shade(SC,HH,w/4.,.8,.4,.4,1.25),HH,w/4.,1.0,True,SA)

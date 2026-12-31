# more surface layers for the military buildings, appended to the ones in det.webp. Same layout: light, slope across, slope up; 4 x 4 m
src=open('/home/claude/blender/detail.py').read();exec(src.split('# 1 rubble stone')[0]);import scipy.ndimage as nd
rnd=np.random.default_rng(91)
def dots(cx,cy,rad,soft):  # distance field of round spots, wrapped
    M=np.full((S,S),9.)
    for a,b in zip(cx,cy):
        dx=np.abs(X-a);dx=np.minimum(dx,1-dx);dy=np.abs(Y-b);dy=np.minimum(dy,1-dy);M=np.minimum(M,np.hypot(dx,dy))
    return 1-ss(rad-soft,rad+soft,M)
# 11 canvas: panels sewn every metre, slack folds, coarse weave
wv=np.sin(2*np.pi*128*X)*np.sin(2*np.pi*128*Y);fo=fbm(S,S,2.1,1,12,51,.55,1.9);wr=fbm(S,S,1.6,3,30,52,.5,1.5)
sx=np.minimum(X*4%1,1-X*4%1);sm=1-ss(.016,.034,sx);hem=(1-ss(.055,.075,sx))-sm;stch=(1-ss(.0,.010,np.abs(sx-.05)))*(np.sin(2*np.pi*64*Y)>0);pn=np.array([.1,.75,.3,1.])[(X*4).astype(int)]
stn=ss(.5,1.6,fbm(S,S,1.7,2,14,53,.4,1.5))
put(.05*fo+.05*wr+.03*wv+.025*n3+(pn-.5)*.20-.55*sm+.14*hem-.16*stch-.13*stn,.030*fo+.007*wr+.0006*wv+.006*hem,.8)
# 12 concrete: shutter boards, tie holes, pits, hairlines, run marks
bv=rnd.random((12,3))[(Y*12).astype(int),((X*3+.37*(Y*12).astype(int))%3).astype(int)];by=np.minimum(Y*12%1,1-Y*12%1);ln=1-ss(.02,.09,by)
pit=ss(1.7,2.3,fbm(S,S,.5,20,200,61));cr=1-ss(.0,.03,np.abs(fbm(S,S,1.7,1.5,40,62)));cr=cr*ss(-.2,.8,fbm(S,S,1.5,1,6,63));th=dots([(i+.5)/4 for i in range(4) for j in range(4)],[(j+.5)/4+.02 for i in range(4) for j in range(4)],.0085,.002)
put((bv-.5)*.24-.24*ln+.06*n2+.05*n3+.10*n1-.35*pit-.45*cr-.55*th-.12*ss(.3,1.8,st),.006*bv-.010*ln+.003*n2-.012*pit-.014*cr-.02*th,1.5)
# 13 trodden earth: clods, pebbles, wheel and boot marks
cl=fbm(S,S,1.1,6,70,71);pb=ss(1.2,1.9,fbm(S,S,.45,16,60,72));rt=fbm(S,S,1.4,2,30,73,1,.25)
put(.16*cl+.10*n1+.09*n3+.34*pb*(.4+n2*.4)-.12*ss(.4,1.6,rt),.020*cl+.020*pb+.014*rt+.003*n3,1.5)
# 14 grass turf: short blades
bl=np.zeros((S,S),np.float32)
for i in range(15000):
    x,y=rnd.integers(0,S,2);l=rnd.uniform(5,13);a=rnd.normal(np.pi/2,.55);v=float(rnd.uniform(-1,1.3));
    for ox in(-S,0,S):
        for oy in(-S,0,S):
            if -14<x+ox<S+14 and -14<y+oy<S+14:cv2.line(bl,(int(x+ox),int(y+oy)),(int(x+ox+np.cos(a)*l),int(y+oy+np.sin(a)*l)),v,1,cv2.LINE_AA)
put(.24*bl+.14*n1+.06*n3-.05,.012*bl+.010*n2,1.5)
# 15 sacking: coarse weave, stains, a stitched mouth
wv2=np.sin(2*np.pi*85*X)*np.cos(2*np.pi*85*Y);put(.10*wv2+.13*n2+.12*n1+.05*n3-.16*ss(.8,1.8,fbm(S,S,1.2,5,40,81)),.0035*wv2+.012*n2,1.5)
# 16 sawn timber: grain, drying cracks, knots
gr=fbm(S,S,.9,2,220,91,.035,1);ck=ss(1.5,2.1,fbm(S,S,.8,4,160,92,.03,1));kn=dots(rnd.random(9),rnd.random(9),.010,.005)
put(.20*gr+.08*n1-.50*ck-.35*kn+.03*n3,.006*gr-.012*ck-.004*kn,1.5)
# 17 painted sheet steel: dents, scratches, run rust, a riveted lap every metre
sc=np.zeros((S,S),np.float32)
for i in range(260):
    x,y=rnd.integers(0,S,2);l=rnd.uniform(6,34);a=rnd.uniform(0,3.14);cv2.line(sc,(int(x),int(y)),(int(x+np.cos(a)*l),int(y+np.sin(a)*l)),1,1,cv2.LINE_AA)
lx=np.minimum(X*4%1,1-X*4%1);lap=1-ss(.008,.02,lx);rv=dots([i/4+.022 for i in range(4) for j in range(20)],[(j+.5)/20 for i in range(4) for j in range(20)],.0042,.0016)
put(.30*sc*(.4+.6*(n2>0))+.06*n1+.05*n2-.16*ss(.4,1.8,st)-.35*lap+.25*rv,.010*fbm(S,S,1.7,3,16,93)+.008*rv-.006*lap,1.4)
# 18 garnished net: strips of scrim over dark
g1_=fbm(S,S,.9,10,60,94);g2_=fbm(S,S,.8,14,90,95,.5,1);lf=ss(-.45,.15,g1_+.6*g2_);put(.62*lf-.35+.20*g2_*lf+.08*n3,.040*lf+.016*g2_,1.3)
# 19 pierced steel plank: 10 planks of .4 m across, three rows of holes
pw=X*10%1;pi=(X*10).astype(int);hx=X*30%1;hy=(Y*22+(pi%2)*.5)%1;ho=1-ss(.22,.30,np.hypot((hx-.5),(hy-.5)*(4/22)/(4/30)));ed=1-ss(.02,.06,np.minimum(pw,1-pw));jn=1-ss(.003,.007,np.abs((Y+pi*.37)%1-.5));v=rnd.random(10)[pi]
rim=(1-ss(.30,.40,np.hypot((hx-.5),(hy-.5)*(4/22)/(4/30))))-ho
put(-.62*ho+.18*rim-.35*ed-.45*jn+(v-.5)*.28+.06*n1+.04*n3,-.014*ho+.007*rim-.010*ed,1.3)
# 20 ship's side: staggered strakes of plate with lapped seams, rivets, run marks. Used about 9 m to the tile
ro=(Y*4).astype(int);xo=X+np.array([0,.37,.13,.61])[ro];pc=(xo*2%2).astype(int);fx=xo*2%1;fy=Y*4%1;v=rnd.random((4,2))[ro,pc]
vs=1-ss(.004,.012,np.minimum(fx,1-fx));hs=1-ss(.010,.026,np.minimum(fy,1-fy));hl=(1-ss(.0,.022,np.abs(fy-.045)))
rk=fbm(S,S,1.0,6,250,101,1,.07);rk=ss(.9,2.2,rk)*(.4+.6*(1-fy))
put((v-.5)*.20-.40*np.maximum(vs*.8,hs)+.13*hl-.26*rk+.035*n1+.035*n3,.004*v-.006*np.maximum(vs,hs)+.004*hl,1.2)
A=np.concatenate(OUT,0);print(A.shape);Image.fromarray(A).save('/home/claude/merged/land/mil.webp',quality=84,method=6)
Image.fromarray(np.concatenate([np.concatenate([a[:,:512] for a in OUT[i:i+3]],1) for i in(0,3,6)],0)).resize((1200,1200)).save('/tmp/o.png')

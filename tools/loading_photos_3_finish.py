# corrects the color guess, then writes load/*.webp. L (the photo itself) is untouched apart from a gentle tone curve.
import numpy as np,cv2,os,glob
from PIL import Image,ImageDraw
R='/home/claude/photos/';OUT='/home/claude/merged/load/'
SHIP=set('jp3 jp4 jp5 it1 it2 uk5 uk3 uk7 de5'.split());SNOW=set('su1 su2 su5 de4 us4 us5'.split());SOFT=set('jp1 de3 su4'.split())
C2=set('su1 su5 uk5 us6 de4 jp3 uk7'.split())         # better guess from the second model
SKY={'jp3':.36,'jp4':.42,'it1':.6,'it2':.42,'de1':.55,'de2':.6,'uk1':.3,'uk4':.2,'us2':.5,'us7':.4,'uk6':.75,'uk7':.35,'uk8':.4,'uk5':.55}
SEA={'jp4':.6,'it1':.72,'jp5':.12,'uk3':0,'uk7':.38,'it2':.55,'jp3':.55,'uk5':.62,'jp1':0,'de5':0}
def go(k):
    g=cv2.imread(R+f'm/{k}.png',0);H,W=g.shape;L=cv2.cvtColor(cv2.cvtColor(g,cv2.COLOR_GRAY2RGB).astype('f4')/255,cv2.COLOR_RGB2LAB)[...,0]
    ab=np.load(R+f"{'c2' if k in C2 else 'c1'}/{k}.npy").astype('f4');a,b=ab[...,0].copy(),ab[...,1].copy()
    p=(a>0)&(b<4);a[p]*=.12                                   # purple/pink out
    a=np.where(a>5,5+(a-5)*.16,a)                             # no red or orange paint/uniforms
    b=np.where(b>16,16+(b-16)*.35,b)
    c=np.hypot(a,b);m=np.minimum(1,24/np.maximum(c,1e-3));a*=m;b*=m
    y=(np.arange(H,dtype='f4')/H)[:,None]*np.ones((1,W),'f4')
    if k in SHIP:w=np.clip((b+2)/6,0,1);a=a*(1-w*.8);b=b*(1-w*.75)
    if k in SNOW:w=np.clip((L-52)/22,0,1);a=a*(1-w)-.6*w;b=b*(1-w)-3.2*w
    if k in('su3',):w=np.clip((b-3)/6,0,1);a=a*(1-w)-1.5*w;b=np.minimum(b,14)
    if k in SEA:                                              # water: muted blue green where the guess was brown or purple
        w=np.clip((y-SEA[k])/.05,0,1)*np.clip((78-L)/16,0,1)
        if k in('jp1',):w*=np.clip((.42-y)/.08,0,1)*.9
        if k=='uk3':w*=.6
        if k=='jp5':w*=np.clip((.42-y)/.06,0,1)*.8
        a=a*(1-w)-4*w;b=b*(1-w)-10*w
    hi=np.clip((L-74)/16,0,1)
    if k in SKY:                                              # pale sky: soft blue gray
        s=np.clip((SKY[k]-y)/.12,0,1)*np.clip((L-58)/20,0,1);a=a*(1-s)-1.5*s;b=b*(1-s)-6.5*s
        hi=hi*(1-s)
    a*=1-hi*.75;b*=1-hi*.6
    if k in SOFT:a*=.6;b*=.7
    if k=='de1':                                              # the bare arm keeps its skin tone
        x=(np.arange(W,dtype='f4')/W)[None,:]*np.ones((H,1),'f4');w=np.clip(1-np.hypot((x-.522)/.075,(y-.27)/.27)**4,0,1)*np.clip((L-40)/15,0,1)*np.clip((249-cv2.GaussianBlur(g,(0,0),2).astype("f4"))/8,0,1)*np.clip((x*W-np.interp(y*H,[0,.18*H,.45*H],[.455*W,.475*W,.505*W]))/12,0,1);a=a*(1-w)+7*w;b=b*(1-w)+13*w
    if k not in SHIP|{'jp1','us6'}:w=np.clip((52-L)/14,0,1)*(b<1);a=a*(1-w)+.4*w;b=b*(1-w)+1.5*w      # no blue shadows on land
    if k=='it3':w=np.clip((L-20)/30,0,1);a=a*.3+1.2*w;b=b*.25+11*w
    if k=='it4':a*=.6;b=b*.6+4
    a=cv2.GaussianBlur(a,(0,0),3);b=cv2.GaussianBlur(b,(0,0),3)
    t=L/100;L=100*(t*.9+.02+.05*np.sin(t*np.pi));L=np.minimum(L,93)
    if k=='su3':c=slice(int(W*.035),int(W*.93));L=L[:,c];a=a[:,c];b=b[:,c]
    r=cv2.cvtColor(np.dstack([L,a*.95,b*.95+1.2]).astype('f4'),cv2.COLOR_LAB2RGB).clip(0,1)
    im=Image.fromarray((r*255).astype('uint8'));im.save(OUT+k+'.webp',quality=80,method=6);return im
if __name__=='__main__':
    K=sorted(os.path.basename(f)[:-4] for f in glob.glob(R+'m/*.png'));o=Image.new('RGB',(6*330,6*280));d=ImageDraw.Draw(o)
    for i,k in enumerate(K):
        im=go(k);im.thumbnail((326,262));o.paste(im,(i%6*330,i//6*280+14));d.text((i%6*330+2,i//6*280),k,fill=(255,240,0))
    o.save('/tmp/g/fin.jpg',quality=90)

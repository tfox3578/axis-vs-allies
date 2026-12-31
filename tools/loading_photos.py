# loading screen photos: trimmed to the picture, one tone for all, 1700 px wide. From the public domain WWII Signal Corps photo collection on archive.org
from PIL import Image,ImageOps,ImageFilter
import numpy as np
S='/home/claude/photos/src/';D='/home/claude/merged/load/'
# out: src, crop x0,y0,x1,y1 as shares of the scan
P={'snow1':(1,.01,.04,.99,.95),'snow2':(37,.035,.04,.965,.965),'snow3':(4,.035,.1,.975,.9),'beach1':(53,.055,.1,.93,.93),'beach2':(20,.045,.05,.95,.945),
'jungle1':(33,.04,.055,.965,.92),'jungle2':(30,.03,.04,.965,.95),'jungle3':(32,.03,.05,.965,.95),'desert1':(15,.03,.05,.965,.94),
'field1':(42,.05,.17,.94,.93),'field2':(44,.035,.19,.955,.93),'field3':(17,.035,.05,.965,.955),'field4':(45,.035,.045,.965,.955),'field5':(2,.02,.24,.965,.93),
'town1':(16,.05,.05,.95,.95),'town2':(52,.05,.04,.94,.95),'town3':(51,.03,.04,.965,.95),'east1':(9,.03,.06,.965,.93),
'sea1':(21,.03,.04,.965,.95),'sea2':(22,.03,.15,.965,.94),'sea3':(23,.03,.04,.965,.945),'sea4':(48,.03,.04,.955,.95)}
for k,(i,a,b,c,d) in P.items():
    im=Image.open(S+f'{i:02d}.jpg').convert('L');w,h=im.size;im=im.crop((int(a*w),int(b*h),int(c*w),int(d*h)))
    # trim any paper edge that is still paler than the picture beside it
    for _ in range(12):
        A=np.asarray(im,'f4');W,H=im.size;q=[A[:,:4].mean()-A[:,18:30].mean(),A[:4].mean()-A[18:30].mean(),A[:,-4:].mean()-A[:,-30:-18].mean(),A[-4:].mean()-A[-30:-18].mean()]
        if max(q)<18:break
        im=im.crop((8 if q[0]>=18 else 0,8 if q[1]>=18 else 0,W-(8 if q[2]>=18 else 0),H-(8 if q[3]>=18 else 0)))
    im=im.resize((1700,round(1700*im.height/im.width)),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,45,3))
    x=np.asarray(im,'f4');lo,hi=np.percentile(x,(.8,99.2));x=np.clip((x-lo)/(hi-lo),0,1);m=np.median(x);x=x**(np.log(.40)/np.log(np.clip(m,.15,.85))*.6+.4)
    # shadows deep olive, lights warm
    sh=np.array([13,17,14.]);md=np.array([112,113,92.]);li=np.array([238,230,204.]);y=x[...,None];r=np.where(y<.5,sh+(md-sh)*y*2,md+(li-md)*(y-.5)*2)
    Image.fromarray(r.clip(0,255).astype('uint8')).save(D+k+'.webp',quality=80,method=6)
import os,glob
L=sorted(glob.glob(D+'*.webp'));print(len(L),sum(map(os.path.getsize,L))/1e6)
o=Image.new('RGB',(5*330,5*270))
for i,f in enumerate(L):
    im=Image.open(f);im.thumbnail((326,266));o.paste(im,(i%5*330,i//5*270))
o.save('/tmp/g/ph2.jpg',quality=88);print([os.path.basename(f)[:-5] for f in L])

# puts one clean original per photo in m/<name>.png (gray, trimmed to the picture)
from PIL import Image
import numpy as np,glob,shutil
B='/tmp/claude-tool-results/415ae03a-dd26-5ef4-9a5b-6cc10c8f3512/mcp-remote-browser-blob-';S='/home/claude/photos/src/';S2='/home/claude/photos/src2/';M='/home/claude/photos/m/'
def b(x):return Image.open(glob.glob(B+x+'*')[0]).convert('L')
def side(a,c):
    a,c=b(a),b(c);o=Image.new('L',(a.width+c.width,a.height));o.paste(a,(0,0));o.paste(c,(a.width,0));return o
def black(im,t=26):
    A=np.asarray(im,'f4');c=np.where(np.percentile(A,80,axis=0)>t)[0];r=np.where(np.percentile(A,80,axis=1)>t)[0];return im.crop((c[0]+3,r[0]+3,c[-1]-2,r[-1]-2))
def share(im,a,b_,c,d):w,h=im.size;return im.crop((int(a*w),int(b_*h),int(c*w),int(d*h)))
O={}
# from the browser captures
O['jp1']=black(side('1798749389284-9af9tk','1798749389284-k4c06n'));O['jp2']=black(side('1798749376242-8u6iaa','1798749376242-k9b3dz'))
O['jp3']=black(side('1798749389283-1u1752','1798749389283-bjkv3c'));O['jp4']=black(side('1798749492603','1798749492604'))
O['de1']=share(side('1798749389283-wmnof5','1798749389283-4e83sh'),.012,.035,.985,.975)
O['it1']=black(side('1798749539850','1798749539851-365tgz'))
g=b('1798749550504');O['it2']=share(g.crop((446,213,1081,577)),.005,.01,.995,.99)
# Rommel: four tiles
lo=side('1798749448635-8f9e4z','1798749448635-yp94j1');up=side('1798749450019-9k307g','1798749450019-48u40z');up=up.resize((lo.width,round(up.height*lo.width/up.width)),Image.LANCZOS)
U=np.asarray(up,'f4');L=np.asarray(lo,'f4');best=min(range(150,min(700,U.shape[0])),key=lambda k:np.abs(U[-k:][::3,300:1500:3]-L[:k][::3,300:1500:3]).mean());print('overlap',best,np.abs(U[-best:]-L[:best]).mean())
R=np.concatenate([U[:-best],L]);O['de2']=share(Image.fromarray(R.clip(0,255).astype('uint8')),.03,.12,.965,.972)
# from the Signal Corps collection: n = scan, then the picture inside it
P={'us1':(33,.04,.055,.965,.92),'us2':(30,.03,.04,.965,.95),'us3':(42,.05,.17,.94,.93),'us4':(44,.035,.19,.955,.93),'us5':(39,.035,.05,.95,.87),'us6':(48,.03,.04,.955,.95),'us7':(32,.03,.05,.965,.95),
'uk1':(16,.05,.05,.95,.95),'uk2':(17,.035,.05,.965,.955),'uk3':(20,.045,.05,.95,.945),'uk4':(51,.03,.04,.965,.95),'uk5':(21,.03,.04,.965,.95),'uk6':(15,.03,.05,.965,.94),'uk7':(53,.055,.1,.93,.93),'uk8':(52,.05,.04,.94,.95),
'su1':(4,.035,.1,.975,.9),'su2':(1,.01,.04,.99,.95),'su3':(2,.02,.24,.965,.93),'su4':(5,.05,.12,.965,.95),'su5':(0,.01,.24,.985,.93),'de3':(9,.03,.06,.965,.93)}
for k,(i,*c) in P.items():O[k]=share(Image.open(S+f'{i:02d}.jpg').convert('L'),*c)
O['de4']=share(Image.open(S2+'14.jpg').convert('L'),.04,.05,.965,.94);O['de5']=share(Image.open(S2+'18.jpg').convert('L'),.04,.17,.9,.86);O['jp5']=share(Image.open(S2+'00.jpg').convert('L'),.05,.1,.955,.9)
for k,f in(('it3','it02_30'),('it4','it03_30'),('it5','it06_30')):O[k]=share(Image.open(f'/home/claude/photos/it/{f}.png').convert('L').resize((720,540),Image.LANCZOS),.012,.012,.975,.985)
def pale(im):
    for _ in range(14):
        A=np.asarray(im,'f4');W,H=im.size;q=[A[:,:4].mean()-A[:,18:30].mean(),A[:4].mean()-A[18:30].mean(),A[:,-4:].mean()-A[:,-30:-18].mean(),A[-4:].mean()-A[-30:-18].mean()]
        if max(q)<18:break
        im=im.crop((8*(q[0]>=18),8*(q[1]>=18),W-8*(q[2]>=18),H-8*(q[3]>=18)))
    return im
for k,im in O.items():
    im=pale(im);x=np.asarray(im,'f4');lo,hi=np.percentile(x,(.6,99.4));x=np.clip((x-lo)/(hi-lo),0,1);im=Image.fromarray((x*255).astype('uint8'));im=im.resize((1700,round(1700*im.height/im.width)),Image.LANCZOS);im.save(M+k+'.png')
from PIL import ImageDraw
K=sorted(O);o=Image.new('RGB',(6*330,6*280));d=ImageDraw.Draw(o)
for i,k in enumerate(K):
    im=Image.open(M+k+'.png');im.thumbnail((326,262));o.paste(im,(i%6*330,i//6*280+14));d.text((i%6*330+2,i//6*280),k,fill=(255,240,0))
o.save('/tmp/g/m.jpg',quality=88);print(len(K))

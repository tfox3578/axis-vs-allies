import glob,os,json
from PIL import Image,ImageDraw,ImageEnhance
def fx(q):
    a=q.getchannel("A");c=ImageEnhance.Color(ImageEnhance.Contrast(q.convert("RGB")).enhance(1.18)).enhance(1.28);c.putalpha(a);return c
D='/home/claude/blender/ui/ic/';N=sorted(os.path.basename(f)[:-4] for f in glob.glob(D+'*.png'));o=Image.new('RGB',(10*130,(len(N)+9)//10*146),(20,22,18));d=ImageDraw.Draw(o)
for i,n in enumerate(N):
    x,y=i%10*130,i//10*146;t=Image.new('RGB',(120,120));p=t.load()
    for a in range(120):
        for b in range(120):k=min(1,((a-52)**2+(b-42)**2)**.5/85);p[a,b]=tuple(int(u+(v-u)*k) for u,v in zip((52,122,60),(10,36,16)))
    q=fx(Image.open(D+n+".png")).resize((116,116),3);t.paste(q,(2,2),q);o.paste(t,(x+5,y+4));d.text((x+8,y+127),n,fill=(230,220,180))
o.save('/tmp/g/icons.png');print(len(N))

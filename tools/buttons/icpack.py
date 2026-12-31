# all emblems on one sheet, written into battlebar.js
import glob,os,io,base64,re
from PIL import Image,ImageEnhance
D='/home/claude/blender/ui/ic/';C=112;N=sorted(os.path.basename(f)[:-4] for f in glob.glob(D+'*.png'));K=9;R=-(-len(N)//K);o=Image.new('RGBA',(K*C,R*C))
for i,n in enumerate(N):
    q=Image.open(D+n+'.png').resize((C-4,C-4),3);a=q.getchannel('A');q=ImageEnhance.Color(ImageEnhance.Contrast(q.convert('RGB')).enhance(1.18)).enhance(1.28);q.putalpha(a);o.paste(q,(i%K*C+2,i//K*C+2))
b=io.BytesIO();o.save(b,'WEBP',quality=84,method=6);s='const BIC={k:%d,r:%d,n:"%s".split(" "),u:"data:image/webp;base64,%s"};'%(K,R,' '.join(N),base64.b64encode(b.getvalue()).decode())
p='/home/claude/merged/battlebar.js';t=open(p).read();t=re.sub(r'\n?const BIC=\{.*?\};(?=\n|$)','',t)
t=re.sub(r'\n\{const s=document\.createElement\("style"\);s\.textContent="\.pi.*','',t);t=t.rstrip('\n')+'\n'+s+'\n{const s=document.createElement("style");s.textContent=".pi{background:url("+BIC.u+") 0 0/"+BIC.k*100+"% "+BIC.r*100+"% no-repeat}";document.head.append(s);}\n';open(p,'w').write(t);print(len(N),len(s))

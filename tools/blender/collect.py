import json,glob,shutil,os
from PIL import Image
O='/home/claude/merged/land/';os.makedirs(O,exist_ok=True)
for f in glob.glob('/home/claude/blender/out/land/*.webp'):shutil.copy(f,O)
im=Image.open('/home/claude/blender/out/leaves.png');im.save(O+'leaf_c_h.webp',quality=86,method=6,exact=True);im.resize((1024,512),Image.LANCZOS).save(O+'leaf_c_m.webp',quality=86,method=6,exact=True)
open('/home/claude/merged/landgeo.js','w').write('window.LDGEO='+json.dumps(json.load(open('/home/claude/blender/out/trees4.json')),separators=(',',':'))+';')
for f in glob.glob('/home/claude/blender/out/town_*_k.json'):s=os.path.basename(f)[5:-7];open(O+'town_%s.js'%s,'w').write('window.LDTOWN='+json.dumps(json.load(open(f)),separators=(',',':'))+';')
print(sorted(os.listdir(O)))

if os.path.exists('/home/claude/blender/out/town3_k.json'):
    a=json.load(open('/home/claude/blender/out/trees3.json'));a.update(json.load(open('/home/claude/blender/out/town3_k.json')));open('/home/claude/merged/snowgeo.js','w').write('window.SNGEO='+json.dumps(a,separators=(',',':'))+';')

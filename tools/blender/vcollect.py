import glob,json,os,shutil
V='/home/claude/blender/veh/';O='/home/claude/merged/veh/';os.makedirs(O,exist_ok=True);N={}
for f in glob.glob(V+'*.uv'):
    k=os.path.basename(f)[:-3];n,m=k.split('_',1);N.setdefault(n,{})[m]=json.load(open(f))
    for q in 'hm':shutil.copy(V+k+'_%s.webp'%q,O)
for n in N:open(O+n+'.js','w').write('(window.VEHUV=window.VEHUV||{}).%s=%s;'%(n,json.dumps(N[n],separators=(',',':'))))
print({n:len(N[n]) for n in N})

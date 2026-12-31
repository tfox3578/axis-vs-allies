import sys
sys.path.insert(0,'/home/claude/blender')
A9=sys.argv[:];sys.argv=['x','none'];SRC=open('/home/claude/blender/berlin.py').read().split('# ---------- 1. the tower ----------')
exec(SRC[0])
group('w');n=60;V=[(i/n*12,j/n*12,0) for j in range(n+1) for i in range(n+1)];F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)]
w=mk('w',V,F,'conc');group('r');r=mk('r',[(x,5,z) for x,_,z in [(v[0],0,v[1]) for v in V]],F,'conc')
for o,f in((w,lambda c:(c.x/12,c.z/12)),(r,lambda c:(c.x/12,-c.y/12))):
    m=o.data;up=m.uv_layers.new(name='uv')
    for l in m.loops:up.data[l.index].uv=f(m.vertices[l.vertex_index].co)
    print(o.name,m.polygons[0].normal,flush=True)
r.location=(40,0,0)
import os
os.makedirs('/home/claude/blender/out/ct',exist_ok=True)
for o,nm in((w,'wall'),(r,'roof')):
    o.hide_render=False
    bake([o],2048,'/home/claude/blender/out/ct/'+nm,1.2,6,4)
print('TILES',flush=True)

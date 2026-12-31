import sys,os
S=open('normandy.py').read();i=S.rindex('exec(SRC2[SRC2.index("N_=list(G)")');A0_=sys.argv[:];sys.argv=['normandy.py','look',A0_[1]]
exec(S[:i])
PT={'nca':[('nca_t',1.2,2.05,-.95,.86)],'ncb':[('ncb_t',1.4,1.75,0,0)],'ncc':[('ncc_t',.2,1,0,0)],'nma':[('nma_t',1,1.5,-.5,.7)],'nmp':[('nmg_t',1.35,2.98,-1.75,.12),('nmg_t',1.35,2.98,1.75,-.12)],'nmc':[('nmg_t',2.75,1.4,-1.3,.16),('nmg_t',2.75,1.4,1.3,-.16)],'npa':[('npa_t',0,.74,0,0)],'npb':[('npb_t',0,.6,0,0)],'npc':[('npc_t',0,.74,0,0)],'nmb':[('nmb_t',.2,1.12,0,0)],'nat':[('nat_t',0,0,0,0)],'nmo':[('nmo_t',0,0,0,0)],'n88':[('n88_t',0,0,0,0)],'nfv':[('nfv_t',0,0,0,0)]}
P=[(n+e,[(n+e,0)]) for n in PT for e in('','_d','_x')]
print(list(G),flush=True)
group('fl');fl_=box('earth',160,.5,160,0,-.27,0,b=0)
def ground(k):
    global fl_
    bpy.data.objects.remove(GR['fl'][0]) if GR['fl'] else None
    GR['fl'].clear();group('fl');o=box('earth',160,.5,160,0,-.27,0,b=0)
    for q in TR.get(k,[]):hole(o,q,-3,1,'spoilm');CUR[0]='fl'
sc=bpy.context.scene
for n,L in P:
    out='/tmp/as_%s.png'%(n+(A0_[2] if len(A0_)>2 else ''))
    if os.path.exists(out) or n not in A0_[1].split(','):print('skip',n);continue
    [setattr(o,'hide_render',True) for k in G for o in [G[k]]]
    G[n].hide_render=False;G[n].location=(0,0,0)
    for q in list(bpy.data.objects):
        if q.name.startswith('zz'):bpy.data.objects.remove(q)
    if not n.endswith('_x'):
        for k,x,y,z,a in PT[n[:3]]:
            o=bpy.data.objects.new('zz'+k,G[k].data);bpy.context.scene.collection.objects.link(o)
            if n[:3] in('nca','nma'):x,z=x*math.cos(a)+z*math.sin(a),-x*math.sin(a)+z*math.cos(a)
            o.location=(x,-z,y);o.rotation_euler=(0,0,a)
    ground(L[0][0])
    v=np.array([c.co for c in G[L[0][0]].data.vertices]);v=v[v[:,2]>-.1];lo=np.percentile(v,1.5,axis=0);hi=np.percentile(v,98.5,axis=0);V_=A0_[2] if len(A0_)>2 else '';r=float(np.linalg.norm((hi-lo)[:2]))/2;h=float(hi[2]);cx=float(lo[0]+hi[0])/2;cy=-float(lo[1]+hi[1])/2
    d=r*(4.6 if n=='nwall' else 7 if n=='ngate' else 3.35);c=(cx+d*.62,h*.4+d*.42,cy+d*.62)
    if n in('nwall','ngate'):c=(cx+d*.35,h*.4+d*.3,cy+d*.7)
    if n[:3] in('nca','nma'):c=(cx+d*.8,h*.4+d*.36,cy-d*.42)
    if V_=='f':c=(cx+d*.62,h*.35+d*.2,cy+d*.3)
    if V_=='c':c=(cx+d*.42,h+d*.42,cy+d*.12);r_=1
    if V_=='w':c=(cx+d*.66,h*.4+d*.36,cy+d*.34)
    if V_=='t':c=(cx-d*.42,h+d*.75,cy-d*.16)
    if V_=='b':c=(cx-d*.62,h*.4+d*.62,cy+d*.5)
    view(out,c,(cx,h*.38,cy),(700,500) if V_ else (620,440),34,14,(.75,-.3,.7) if n[:3] in('nca','nma') else (.55,.35,.75));print('OK',n,flush=True)

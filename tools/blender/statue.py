# war room pieces: a detailed model is filled solid, softened until its small parts melt away, and cut out again as one smooth figure
import numpy as np,sys,json,base64,os
from scipy import ndimage as nd
from skimage import measure
import fast_simplification as fs
D='/home/claude/blender/wp/'
P={'inf':(150,.95,.40,2600,.7),'mech':(150,1.7,.46,2200,.6),'arm':(160,1.5,.44,2400,.7),'def':(150,1.35,.45,3000,.6),'air':(170,1.0,.40,2200,.8),'ship':(230,1.2,.46,3400,.35),'lm':(150,1.0,.47,3600,.4)}
def make(k,dbg=0):
    n,t=k.split('_');q=P['lm'] if n=='lm' else P.get(t,P['ship']);N,sg,iso,tris,dil=q
    T=np.fromfile(D+k+'.f32','<f4').reshape(-1,3,3).astype(float)
    if n!='lm' and t in('bb','cv','ca','dd'):   # rigging and masts do not belong on a statue
        e=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2;T=T[~((e>.35)&(ar/e<.022)&(T[...,1].min(1)>.7))];T[...,1]=np.maximum(T[...,1],-.35)
    lo,hi=T.min((0,1)),T.max((0,1));c=(hi-lo).max()/N;pad=6;o=lo-pad*c;S=np.ceil((hi-lo)/c).astype(int)+2*pad;V=np.zeros(S,bool)
    L=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);m=np.maximum(1,np.ceil(L/c*1.5)).astype(int)
    for u in np.unique(m):
        t_=T[m==u];i,j=np.meshgrid(np.arange(u+1),np.arange(u+1));s=(i+j)<=u;f=i[s]/u;g=j[s]/u;h=1-f-g
        for a in range(0,len(t_),4000):
            p=(t_[a:a+4000,None,0]*h[None,:,None]+t_[a:a+4000,None,1]*f[None,:,None]+t_[a:a+4000,None,2]*g[None,:,None]).reshape(-1,3);I=((p-o)/c).astype(int);V[I[:,0],I[:,1],I[:,2]]=1
    # solid: close the small gaps, then everything outside air cannot reach. The underside is shut
    base=pad;C=nd.binary_closing(V,iterations=2)|V
    if t in('def',) or n=='lm':C[:,:base+1]|=C[:,base+1:base+2]
    fl=C.copy();fl[:,base]=fl[:,base]|nd.binary_fill_holes(C[:,base:base+3].any(1)) if n=='lm' or t=='def' else fl[:,base]
    sol=nd.binary_fill_holes(fl)
    # hollows open only downward count as inside too: nothing is seen from below
    up=np.maximum.accumulate(sol[:,::-1],1)[:,::-1]
    if n!='lm' and t in('bb','cv','ca','dd'):   # hulls are open shells: solid from every deck down to the water, then thin leftovers go
        q=np.maximum.accumulate(nd.binary_closing(V,iterations=1)[:,::-1],1)[:,::-1]|V;q[:,:pad]=0;sol=nd.binary_opening(np.pad(q,2),nd.generate_binary_structure(3,1),iterations=2)[2:-2,2:-2,2:-2]
    F=nd.gaussian_filter(sol.astype(np.float32),.6)
    if dil>0:F=np.maximum(F,nd.gaussian_filter(nd.binary_dilation(sol,iterations=1).astype(np.float32),.6)*dil)
    F=nd.gaussian_filter(F,sg)
    v,f,_,_=measure.marching_cubes(F,iso)
    # leave out crumbs
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    G=coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2);nc,lb=connected_components(G,directed=False);sz=np.bincount(lb);ok=sz>max(60,sz.max()*.02);f=f[ok[lb[f[:,0]]]]
    v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=tris,agg=5);v=np.array(v);f=np.array(f)
    # light that reaches each point: how much of the neighbourhood is filled, near and far
    fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);vn=np.zeros_like(v)
    for i in range(3):np.add.at(vn,f[:,i],fn)
    vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
    if nd.map_coordinates(F,(v+vn*2).T,order=1).mean()>nd.map_coordinates(F,(v-vn*2).T,order=1).mean():f=f[:,::-1];vn=-vn
    Sf=sol.astype(np.float32);oc=np.zeros(len(v))
    for d,w in((2.5,.5),(6,.55),(13,.6)):oc+=w*nd.map_coordinates(nd.gaussian_filter(Sf,d*.42),(v+vn*d).T,order=1)
    ao=np.clip(1.06-oc*.95,.22,1);w=v*c+o+c*.5
    return w,f,ao
if __name__=='__main__':
    K=sys.argv[1:] or sorted(x[:-4] for x in os.listdir(D) if x.endswith('.f32'));out={}
    for k in K:
        w,f,ao=make(k);print(k,len(w),len(f),w.min(0).round(2),w.max(0).round(2),flush=True)
        s=np.abs(w).max()/32000;u=np.unique(f);assert len(w)<65536
        b=lambda a:base64.b64encode(a.tobytes()).decode();out[k]=dict(s=round(float(s),8),p=b(np.round(w/s).astype('<i2')),i=b(f.astype('<u2')),a=b((ao*255).astype('u1')))
    if not sys.argv[1:]:open('/home/claude/merged/worldpieces_data.js','w').write('window.WPD='+json.dumps(out,separators=(',',':'))+';dispatchEvent(new Event("wpd"));')

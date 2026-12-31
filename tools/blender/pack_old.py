# writes meshes as small binary lists the game reads back: positions in mm steps, normals in bytes, pictures' coordinates in 1/65535
import numpy as np,base64,json
def pack(P,N,U,C=None):
    P=np.asarray(P,np.float32).reshape(-1,3);N=np.asarray(N,np.float32).reshape(-1,3);U=np.asarray(U,np.float32).reshape(-1,2);s=float(np.abs(P).max())/32767
    p=np.round(P/s).astype('<i2');n=np.round(N*127).clip(-127,127).astype('i1');u=np.round(U.clip(0,1)*65535).astype('<u2');c=np.zeros((len(P),1),'u1') if C is None else np.round(np.asarray(C)*80).clip(0,255).astype('u1').reshape(len(P),-1)
    K=np.concatenate([p.astype(np.int64),n.astype(np.int64),u.astype(np.int64),c.astype(np.int64)],1);q,ix,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    # keep the order of first use
    o=np.argsort(ix);r=np.empty_like(o);r[o]=np.arange(len(o));ix=ix[o];I=r[inv];b=lambda a:base64.b64encode(a.tobytes()).decode()
    d={'s':s,'n':len(ix),'p':b(p[ix]),'m':b(n[ix]),'u':b(u[ix]),'i':b(I.astype('<u2' if len(ix)<65536 else '<u4')),'w':0 if len(ix)<65536 else 1}
    if C is not None:d['c' if c.shape[1]==1 else 'k']=b(c[ix])
    return d
def fromobj(o):
    me=o.data;me.calc_loop_triangles();L=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',L);V=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',V);co=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);n=np.array([x.vector for x in me.corner_normals],np.float32);uv=np.empty(len(me.loops)*2,np.float32);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    f=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);return pack(f(co[V[L]]),f(n[L]),uv[L])

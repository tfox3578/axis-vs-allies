# soft shade, worn edges and corner grime for the game's own vehicle models: python vbake.py us_m4a2 [...]
import sys;sys.path.insert(0,'/home/claude/blender')
from bk import *
import base64,json,time,cv2
from PIL import Image
from scipy import ndimage as nd
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
V='/home/claude/blender/veh/';D=lambda s,t:np.frombuffer(base64.b64decode(s),t)
RES=1024
def sharp(f,P,n):
    # which sides of each triangle are real outer corners of the plate work
    N=n/np.linalg.norm(n,axis=1)[:,None];k=len(f);A=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);op=np.concatenate([f[:,2],f[:,0],f[:,1]]);t=np.tile(np.arange(k),3);a=np.sort(A,1);key=a[:,0].astype(np.int64)*(1<<32)+a[:,1];od=np.argsort(key,kind='stable');K=key[od];cut=np.nonzero(np.diff(K))[0]+1;S=np.zeros(3*k,bool)
    for g in np.split(od,cut):
        if len(g)<2:continue
        for i in g:
            c=[j for j in g if t[j]!=t[i]]
            if not c:continue
            d=N[t[c]]@N[t[i]];below=((P[op[c]]-P[A[i,0]])@N[t[i]])
            # flat neighbour on this edge means it is only a seam between two triangles
            if (d>.995).any():continue
            if ((d<.80)&(below<-1e-4)).any():S[i]=1
    return S.reshape(3,k).T
def one(name):
    t0=time.time();s=reset();d=json.load(open(V+name+'.json'));obs=[];meta=[];shp=[]
    s.world.use_nodes=False;m=bpy.data.materials.new('b');m.use_nodes=True;t=m.node_tree;t.nodes.clear();N_=t.nodes.new;L=t.links.new
    def ao(dist,inside):q=N_('ShaderNodeAmbientOcclusion');q.samples=6;q.inside=inside;q.inputs['Distance'].default_value=dist;return q.outputs[1]
    cb=N_('ShaderNodeCombineColor');L(ao(1.1,False),cb.inputs[0]);L(ao(.13,False),cb.inputs[2]);em=N_('ShaderNodeEmission');L(cb.outputs[0],em.inputs[0]);o_=N_('ShaderNodeOutputMaterial');L(em.outputs[0],o_.inputs[0]);im=bpy.data.images.new('i',RES,RES);im.colorspace_settings.name='Non-Color';ti=N_('ShaderNodeTexImage');ti.image=im;t.nodes.active=ti
    for part in('h','t'):
        if part not in d or not d[part]:continue
        g=d[part];P=D(g['p'],'<f4').reshape(-1,3).copy();nc=len(P);M=D(g['m'],'<f4').reshape(-1,4) if g['m'] else np.zeros((nc,4),'f4')
        if part=='t':P=P+np.array(d['at'],'f4')
        nt=nc//3;K=np.round(P*1000).astype(np.int64);_,vid,inv=np.unique(K,axis=0,return_index=True,return_inverse=True);F=inv.reshape(-1,3)
        A=P[0::3];n=np.cross(P[1::3]-A,P[2::3]-A);ar=np.linalg.norm(n,axis=1)/2;ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])&(ar>1e-9)
        mv=(np.abs(M[0::3,:3]).sum(1)>0)
        # pieces that hang together; the tiniest (bolts, wire) keep the plain shading
        e=np.concatenate([F[:,[0,1]],F[:,[1,2]]]);nv=len(vid);nc_,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(nv,nv)),False);cl=lab[F[:,0]];Pv=P[vid];lo=np.full((nc_,3),9e9);hi=-lo;np.minimum.at(lo,lab,Pv);np.maximum.at(hi,lab,Pv);sz=(hi-lo).max(1);ca=np.bincount(cl,ar,nc_)
        use=ok&~mv&(sz[cl]>.10)&(ca[cl]>.006)
        for tag,sel in(('u',use),('r',ok&~use)):
            idx=np.nonzero(sel)[0]
            if not len(idx):continue
            # duplicate faces upset nothing here: every triangle stays, in order
            me=bpy.data.meshes.new(part+tag);f=F[idx];u,iv=np.unique(f,return_inverse=True);me.vertices.add(len(u));me.vertices.foreach_set('co',np.stack([Pv[u][:,0],-Pv[u][:,2],Pv[u][:,1]],1).ravel());me.loops.add(len(idx)*3);me.loops.foreach_set('vertex_index',iv.ravel().astype(np.int32));me.polygons.add(len(idx));me.polygons.foreach_set('loop_start',np.arange(0,len(idx)*3,3,dtype=np.int32));me.update(calc_edges=True);o=bpy.data.objects.new(part+tag,me);s.collection.objects.link(o);me.materials.append(m)
            if tag=='u':obs.append(o);meta.append((part,idx,nt));shp.append((sharp(F[idx],Pv,n[idx]),ar[idx]))
    # lay the pieces out
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:o.data.uv_layers.new(name='U');o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(58),island_margin=.0,area_weight=.1,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=.0014,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT');t1=time.time()
    s.cycles.samples=12;s.render.bake.margin=4;s.render.bake.use_clear=True;bpy.ops.object.bake(type='EMIT')
    a=np.empty(RES*RES*4,'f4');im.pixels.foreach_get(a);a=a.reshape(RES,RES,4)[::-1,:,:3]
    # calm the grain a little without losing the lines
    E=np.full((RES,RES),255,'u1');ua=wa=0;segs=[]
    for o,(S,ar_) in zip(obs,shp):
        q=np.empty(len(S)*6,'f4');o.data.uv_layers[0].data.foreach_get('uv',q);q=q.reshape(-1,3,2)*RES;q[...,1]=RES-q[...,1];e1=q[:,1]-q[:,0];e2=q[:,2]-q[:,0];ua+=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum()/2;wa+=ar_.sum()
        for c in range(3):segs.append(np.stack([q[S[:,c],c],q[S[:,c],(c+1)%3]],1))
    pm=math.sqrt(ua/wa);segs=np.concatenate(segs)
    for g in np.round(segs*16).astype(int):cv2.line(E,tuple(map(int,g[0]-8)),tuple(map(int,g[1]-8)),0,1,cv2.LINE_8,4)
    a[...,1]=np.clip(cv2.distanceTransform(E,cv2.DIST_L2,5)/max(3.,.06*pm),0,1);print(name,'px/m %.0f edges %d'%(pm,len(segs)))
    a=np.stack([nd.gaussian_filter(a[...,0],.7),a[...,1],nd.gaussian_filter(a[...,2],.45)],-1)
    I=Image.fromarray((a*255).clip(0,255).astype('u1'))
    for q,r in(('h',1024),('m',512)):
        J=np.asarray(I.resize((r,r),Image.LANCZOS));Image.fromarray(np.concatenate([J[...,c] for c in range(3)],1)).save(V+'%s_%s.webp'%(name,q),quality=78,method=6)
    R={}
    for o,(part,idx,nt) in zip(obs,meta):
        uv=np.empty(len(idx)*6,'f4');o.data.uv_layers[0].data.foreach_get('uv',uv);b=np.zeros(nt,'u1');b[idx]=1;R[part]={'b':base64.b64encode(np.packbits(b,bitorder='little').tobytes()).decode(),'n':nt,'u':base64.b64encode((uv.clip(0,1)*65535).round().astype('<u2').tobytes()).decode()}
    json.dump(R,open(V+name+'.uv','w'));print(name,sum(len(i) for _,i,_ in meta),'uv %.0f bake %.0f'%(t1-t0,time.time()-t1),flush=True)
import os
for n in sys.argv[1:]:
    if not os.path.exists(V+n+'.uv'):
        try:one(n)
        except Exception as e:print('FAIL',n,e,flush=True)

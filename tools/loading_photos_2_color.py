# adds color only: brightness/detail of the original photo is kept exactly (Lab L channel)
import onnxruntime as ort,numpy as np,cv2,glob,os,sys
m=sys.argv[1];out=sys.argv[2];names=sys.argv[3:];os.makedirs(out,exist_ok=True)
s=ort.InferenceSession(m,providers=['CPUExecutionProvider']);i=s.get_inputs()[0];print(i.name,i.shape,i.type,s.get_outputs()[0].shape,flush=True)
n=i.shape[2] if isinstance(i.shape[2],int) else 512
for f in sorted(glob.glob('/home/claude/photos/m/*.png')):
    k=os.path.basename(f)[:-4]
    if names and k not in names:continue
    g=cv2.imread(f,0);x=cv2.cvtColor(g,cv2.COLOR_GRAY2RGB).astype('float32')/255;L=cv2.cvtColor(x,cv2.COLOR_RGB2LAB)[...,0]
    q=cv2.resize(cv2.GaussianBlur(x,(0,0),1.2),(n,n),interpolation=cv2.INTER_AREA);ql=cv2.cvtColor(q,cv2.COLOR_RGB2LAB)[...,0];q=cv2.cvtColor(np.dstack([ql,ql*0,ql*0]),cv2.COLOR_LAB2RGB)
    ab=s.run(None,{i.name:q.transpose(2,0,1)[None].astype('float16' if '16' in i.type else 'float32')})[0][0].astype('float32')
    ab=cv2.resize(ab.transpose(1,2,0),(g.shape[1],g.shape[0]),interpolation=cv2.INTER_CUBIC)
    np.save(f'{out}/{k}.npy',ab.astype('float16'));r=cv2.cvtColor(np.dstack([L,ab]),cv2.COLOR_LAB2BGR);cv2.imwrite(f'{out}/{k}.jpg',(r.clip(0,1)*255).astype('uint8'),[1,92])

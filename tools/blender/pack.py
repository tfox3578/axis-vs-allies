import json,re,gzip,zlib,base64,struct,sys,os,numpy as np
from multiprocessing import Pool
S='/home/claude/merged/';D='/home/claude/pub/'
def enc(b):
    n=len(b);best=None
    C=[(0,1)]
    for w,t in((1,'u1'),(2,'<u2'),(4,'<u4')):
        if n%w:continue
        for st in(1,2,3,4,8):C.append((w<<4|st,w))
        C.append((0,w))
    for d,p in C:
        a=np.frombuffer(b,'u1')
        if d:
            w,st=d>>4,d&15;v=np.frombuffer(b,{1:'u1',2:'<u2',4:'<u4'}[w]).copy()
            if len(v)>st:v[st:]=v[st:]-v[:-st]
            a=np.frombuffer(v.tobytes(),'u1')
        if p>1:a=a.reshape(-1,p).T.reshape(-1)
        q=a.tobytes();l=len(zlib.compress(q,4))
        if best is None or l<best[0]:best=(l,d,p,q)
    return best[1:]
def pack(f):
    t=open(S+f).read();m=re.match(r'\s*window\.(\w+)\s*=\s*',t);sub=None
    if m:name=m.group(1)
    else:
        m=re.match(r'\(window\.(\w+)=window\.\w+\|\|\{\}\)\.(\w+)\s*=\s*',t);name,sub=m.group(1),m.group(2)
    j=json.loads(t[m.end():].strip().rstrip(';'));B=[];Q=[]
    def w(o):
        if isinstance(o,str) and len(o)>64 and len(o)%4==0:
            try:b=base64.b64decode(o,validate=True)
            except Exception:return o
            if base64.b64encode(b).decode()!=o:return o
            d,p,q=enc(b);B.append([len(b),d,p]);Q.append(q);return '\x01%d'%(len(B)-1)
        if isinstance(o,list):return [w(x) for x in o]
        if isinstance(o,dict):return {k:w(v) for k,v in o.items()}
        return o
    J=w(j);h=json.dumps({'b':B,'j':J},separators=(',',':')).encode()
    z=gzip.compress(struct.pack('<I',len(h))+h+b''.join(Q),9,mtime=0)
    o='wpk(%s,%s,"%s");'%(json.dumps(name),json.dumps(sub),base64.b64encode(z).decode());os.makedirs(os.path.dirname(D+f),exist_ok=True);open(D+f,'w').write(o)
    return f,len(t),len(o)
if __name__=='__main__':
    F=sys.argv[1:]
    with Pool(2) as p:
        a=b=0
        for f,x,y in p.imap_unordered(pack,F):a+=x;b+=y;print(f,x,y,flush=True)
    print('TOTAL',a/2**20,b/2**20)

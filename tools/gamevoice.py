# Recordings from Game Voice (one mp3 per line) through the same field radio. python gamevoice.py <mission> <folder> <outfolder>
import sys,re,json,subprocess,base64,difflib,numpy as np,soundfile as sf
src=open('/home/claude/blender/missionradio.py').read();m,D0,OUT=sys.argv[1:4]
sys.argv=['x','none'];exec(src[:src.index('ln={};only=')])   # only the tools, nothing is rendered
Q=L[m];T_={};out=[];o=0;ln={};N={}
def load(f):return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar',str(S),'-f','f32le','-'],capture_output=True,check=True).stdout,'f').copy()
z=lambda x:re.sub(r'\W','',x.lower())
for k,(sp,t) in Q.items():
    a=load(f'{D0}/{k}.mp3');e=np.convolve(np.abs(a),np.ones(480)/480,'same');i=np.where(e>.012*np.abs(a).max()*3)[0];a=a[max(0,i[0]-900):i[-1]+1800]
    r=radio(a);q=hear(r,S);c=difflib.SequenceMatcher(None,z(t),z(q)).ratio();print(k,sp,round(len(r)/S,1),round(c,2),q if c<.9 else '')
    N[k]=r;T_[k]=[round(o/S,3),round(len(r)/S,3)];ln[k]=round(len(r)/S,1);out+=[r,np.zeros(int(.25*S))];o+=len(r)+int(.25*S)
def mp3(a,f):sf.write('/tmp/tts/x.wav',a,S);subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/tts/x.wav','-ac','1','-ar','22050','-b:a','40k' if f.endswith('_.mp3') else '64k',f],check=True)
import os;os.makedirs(OUT,exist_ok=True);f=f'{OUT}/{m}_.mp3';mp3(np.concatenate(out),f)
open(f'{OUT}/m_{m}.js','w').write('MI.vox("%s",%s,"%s");\n'%(m,json.dumps(T_,separators=(',',':')),base64.b64encode(open(f,'rb').read()).decode()));json.dump(ln,open(f'{OUT}/len.json','w'))
# old, new, old, new
js=open(M+f'voices/m_{m}.js').read();TO=json.loads(re.search(r'",(\{.*?\]\}),"',js)[1]);O=load(f'/home/claude/library/missions/m_{m}.mp3');ab=[]
for k in Q:
    s,l=TO[k];x=O[int(s*S):int((s+l)*S)];g=rms(N[k])/rms(x);ab+=[x*min(g,1.5),np.zeros(int(.5*S)),N[k],np.zeros(int(1.1*S))]
mp3(np.clip(np.concatenate(ab),-.98,.98),f'{OUT}/ab.mp3');mp3(np.concatenate([np.concatenate([N[k],np.zeros(int(.7*S))]) for k in Q]),f'{OUT}/new.mp3')

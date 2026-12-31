import subprocess,numpy as np,os
from concurrent.futures import ThreadPoolExecutor
S={}
for f in('a1.out','b.txt.out','itl.txt.out'):
    for l in open(f):
        n,p,s,d=l.split();S[n]=(p,float(s),float(d))
O='us02b de12b su02b jp05b uk01b it02 us05b de01b uk08 su05b jp01b it01 uk09b de08b su03b us12b jp02b it03 de07b uk11b su01 us07b jp09b it04 de10b su07 us09b uk08b jp07 it05'.split()
COL={'iwo.mpg','belle.mpg','berlin.mpg'}
os.makedirs('segf',exist_ok=True)
def go(a):
    i,n=a;p,s,d=S[n];d=min(d,2.8);e=(S[n][2]-d)/2;s+=e
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(s),'-t',str(d),'-i',p,'-an','-vf','fps=3,scale=640:480,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    F=np.frombuffer(r,np.uint8).reshape(-1,480,640).max(0).astype(float);c=F.mean(0)>38;w=F.mean(1)>38
    x0,x1=np.argmax(c)/640,1-np.argmax(c[::-1])/640;y0,y1=np.argmax(w)/480,1-np.argmax(w[::-1])/480
    m=.03 if p=='luft.mp4' else .008;x0+=m;x1-=m;y0+=m;y1-=m
    # true shape: 4:3 film, luft is 16:9 file
    asp=16/9 if p=='luft.mp4' else 4/3;W=(x1-x0)*asp;H=(y1-y0)
    ar=W/H;fw=min(1280,int(720*ar)//2*2);fh=720 if fw<1280 else int(1280/ar)//2*2
    v='yadif=deint=interlaced,crop=iw*%.4f:ih*%.4f:iw*%.4f:ih*%.4f,fps=24,hqdn3d=3:2:5:5,scale=%d:%d:flags=lanczos,setsar=1,unsharp=5:5:0.6'%(x1-x0,y1-y0,x0,y0,fw,fh)
    if p=='berlin.mpg':
        q=subprocess.run(['ffmpeg','-v','error','-ss',str(s+d/2),'-i',p,'-frames:v','1','-vf','crop=iw*.9:ih*.86,scale=160:120,format=rgb24','-f','rawvideo','-'],capture_output=True).stdout
        A=np.frombuffer(q,np.uint8).reshape(-1,3).astype(float);m_=A.mean(0);g=m_.mean()/m_;g=1+(g-1)*.92;v+=',colorchannelmixer=rr=%.3f:gg=%.3f:bb=%.3f,eq=saturation=1.25:contrast=1.08'%tuple(g)
    elif p in COL:v+=',eq=saturation=1.12:contrast=1.04'
    else:v+=',format=gray,normalize=blackpt=black:whitept=white:smoothing=60,format=yuv420p,colorbalance=rs=.05:bs=-.05:rm=.045:bm=-.05'
    o='segf/%02d.mp4'%i;q=subprocess.run(['ffmpeg','-v','error','-ss',str(s),'-t',str(d),'-i',p,'-an','-filter_complex','[0:v]'+v+',format=yuv420p,split[a][b];[b]scale=160:90:force_original_aspect_ratio=increase,crop=160:90,boxblur=6:3,scale=1280:720:flags=bicubic,eq=brightness=-.26:saturation=.75[c];[c][a]overlay=(W-w)/2:(H-h)/2,format=yuv420p','-c:v','libx264','-crf','12','-preset','veryfast','-r','24','-video_track_timescale','12288','-y',o],capture_output=True,text=True).stderr
    return n,round(d,2),q[-200:]
with ThreadPoolExecutor(2) as x:
    for r in x.map(go,enumerate(O)):print(*r)
open('listf.txt','w').write(''.join("file 'segf/%02d.mp4'\n"%i for i in range(len(O))))
subprocess.run('ffmpeg -v error -f concat -safe 0 -i listf.txt -an -vf "noise=alls=5:allf=t" -c:v libx264 -preset slow -crf 27 -maxrate 2600k -bufsize 5M -pix_fmt yuv420p -movflags +faststart -y menuf.mp4',shell=True)

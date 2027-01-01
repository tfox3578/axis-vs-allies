# The radio of the missions: voices (Kokoro, generic ones) with accents, through a made-up field radio. python missionradio.py
import json,subprocess,os,re,sys,base64,difflib,glob,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
from kokoro_onnx import Kokoro
import sherpa_onnx
T='/tmp/tts/';M='/home/claude/merged/'
K=Kokoro(T+'kokoro-v1.0.onnx',T+'voices-v1.0.bin')
L=json.loads(subprocess.check_output(['node','-e','const s=require("fs").readFileSync("%smissionlines.js","utf8");console.log(JSON.stringify(new Function(s+";return MLINES")()))'%M]))
# voice, language, speed, pitch, accent (1 German, 2 Italian, 3 Japanese)
V=dict(hq8=('bm_daniel','en-gb',1.08,1,0),monty=('bm_george','en-gb',1.05,1.04,0),rommel=('bm_lewis','en-gb',1.0,.98,1),abn=('am_fenrir','en-us',1.06,.98,0),look=('am_michael','en-us',1.17,1.03,0),patton=('am_onyx','en-us',1.04,1.02,0),air=('am_eric','en-us',1.14,1,0),rund=('bm_lewis','en-gb',1.05,.94,1),shaef=('am_michael','en-us',1.0,.96,0),navy=('am_liam','en-us',1.05,1,0),ranger=('am_puck','en-us',1.1,.97,0),
 folg=('im_nicola','en-gb',1.0,1,2),japan=('jm_kumo','en-us',.98,1,3),japan2=('jm_kumo','en-us',1.06,.94,3),marine=('am_adam','en-us',1.06,1,0),marhq=('am_eric','en-us',1.02,.97,0),mnavy=('am_liam','en-us',1.05,1,0),seabee=('am_puck','en-us',1.08,1.02,0),
 chuikov=('bm_george','en-gb',1.0,.95,4),stavka=('am_onyx','en-us',1.0,.96,4),works=('am_fenrir','en-us',1.12,1.02,4),paulus=('bm_lewis','en-gb',1.0,1,1),rok=('am_onyx','en-us',1.04,1.03,4),rtank=('am_fenrir','en-us',1.1,.97,4),hoth=('bm_lewis','en-gb',1.06,.97,1),
 husky=('am_onyx','en-us',1.05,1,0),hnavy=('am_liam','en-us',1.05,1,0),itrad=('im_nicola','en-gb',1.06,1,2),alex=('bm_george','en-gb',1.02,1,0),anzio=('am_eric','en-us',1.1,1,0),brad=('am_michael','en-us',1.02,.97,0),coy=('am_puck','en-us',1.12,1,0),
 xxx=('bm_daniel','en-gb',1.05,1,0),monty2=('bm_george','en-gb',1.05,1.04,0),frost=('bm_fable','en-gb',1.06,1,0),model=('bm_lewis','en-gb',1.03,.95,1),zhukov=('am_onyx','en-us',.98,.93,4),rinf=('am_fenrir','en-us',1.12,1,4),
 pac=('am_michael','en-us',1.02,.97,0),scout=('am_puck','en-us',1.14,1.03,0),taffy=('am_fenrir','en-us',1.14,1,0),tenth=('am_onyx','en-us',1.04,1,0),kumi=('jm_kumo','en-us',1.0,.96,3),kscout=('jm_kumo','en-us',1.1,1.05,3),klang=('jm_kumo','en-us',1.04,1,3),
 flott=('bm_lewis','en-gb',1.03,.96,1),bism=('bm_lewis','en-gb',1.1,1.03,1),hood=('bm_daniel','en-gb',1.1,1,0),heer=('bm_lewis','en-gb',1.04,1,1),supm=('im_nicola','en-gb',1.0,.98,2),vven=('im_nicola','en-gb',1.0,1.02,2),malta=('bm_fable','en-gb',1.08,1,0),
 stem=('bm_lewis','en-gb',.98,.94,1),bake=('bm_lewis','en-gb',1.08,1.03,1),konev=('am_onyx','en-us',1.02,.95,4),flieg=('bm_lewis','en-gb',1.02,0.97,1),para=('bm_lewis','en-gb',1.1,1.04,1),creta=('bm_daniel','en-gb',1.08,1,0),afrika=('bm_lewis','en-gb',1.0,0.98,1),panz=('bm_lewis','en-gb',1.1,1.02,1),brit8=('bm_george','en-gb',1.05,1,0),folgq=('im_nicola','en-gb',1.0,1.0,2),itsup=('im_nicola','en-gb',0.98,0.96,2),sechs=('bm_lewis','en-gb',1.0,0.95,1),sov=('am_onyx','en-us',1.02,0.97,4),jhq=('jm_kumo','en-us',0.98,0.96,3),jinf=('jm_kumo','en-us',1.08,1.04,3),aus=('bm_fable','en-gb',1.1,1,0),cent=('im_nicola','en-gb',1.02,1.03,2),iicorps=('am_eric','en-us',1.08,1,0),alpini=('im_nicola','en-gb',0.98,0.97,2),suedg=('bm_lewis','en-gb',1.02,0.96,1),tiger=('bm_lewis','en-gb',1.06,1.02,1),livo=('im_nicola','en-gb',1.02,1.01,2),wall=('bm_lewis','en-gb',1.03,0.95,1),wn=('bm_lewis','en-gb',1.12,1.04,1),mitte=('bm_lewis','en-gb',1.01,0.96,1),kwan=('jm_kumo','en-us',1.0,0.94,3),uk14=('bm_daniel','en-gb',1.06,1,0))
FIX={'Bourcy':'Boorsee','Wardin':'Wardan','Champs':'Shawn','Bertogne':'Bertonya','Saint Laurent':'Sanlorahn','Suribachi':'Soori-bahchee','Motoyama':'Moto-yahma','Lunga':'Loonga','Matanikau':'Mahtanee-cow','Mamayev Kurgan':'Mamayev Koorgahn','Saint Lo':'Sanlo','Canisy':'Canee-zee','Torigni':'Toreen-yee','Berigny':'Bereen-yee','Yakovlevo':'Yahkovlevo','Prokhorovka':'Prohorovka','Trastevere':'Tras-tevereh','Potsdamer Platz':'Pots-dahmer Plotz','Alexanderplatz':'Alexander-plotz','Tempelhof':'Tempel-hoaf','Niscemi':'Nee-shemmy','Gela':'Jella','Nijmegen':'Nigh-maygen','Kursk':'Koorsk','Samar':'Sahmar','Yamato':'Yah-mahtoh','Nishibaru':'Nishi-bahroo','Hagushi':'Hah-gooshi','Shuri':'Shoori','Wahiawa':'Wah-hee-ah-wah','Oahu':'Oh-ah-hoo','Valletta':'Vah-letta','Folkestone':'Foke-stun','Prinz Eugen':'Prints Oygain','Lysyanka':'Lis-yanka','Shanderovka':'Shandeh-rovka','Stemmermann':'Stemmer-mahn','Maleme':'Mahlemeh','Chania':'Hanya','Sfakia':'Sfahkia','Foussana':'Foosahna','Nikolayevka':'Nikolahyevka','Arnautovo':'Ar-now-tovo','Kanglatongbi':'Kangla-tongbee','Kohima':'Ko-heema','Imphal':'Im-fahl','Kuntsevo':'Koontsevo','Citadel':'Citadel','Livorno':'Lee-vorno','El Qantara':'El Kantara','Qattara':'Kattara','Niscemi':'Nee-shemmy'}
def german(p):
    p=p.replace('θ','s').replace('ð','z').replace('w','v').replace('ɹ','ɾ').replace('æ','ɛ').replace('ʌ','a').replace('dʒ','tʃ').replace('əʊ','oː').replace('oʊ','oː').replace('ɒ','ɔ').replace('ɐ','a')
    return re.sub(r'(z|d|v|b|ɡ)(?=[ ,.!?:]|$)',lambda m:{'z':'s','d':'t','v':'f','b':'p','ɡ':'k'}[m[1]],p)
def italian(p):
    p=p.replace('θ','t').replace('ð','d').replace('ɹ','r').replace('æ','a').replace('ʌ','a').replace('ɪ','i').replace('ʊ','u').replace('ɒ','ɔ').replace('əʊ','o').replace('h','')
    return re.sub(r'([bdfɡklmnprstvzʃʒŋ])(?=[ ,.!?:]|$)',lambda m:m[1]+('ə' if m[1] in 'tdkpɡbv' else ''),p)
def italian2(p,lv=0):   # milder forms: no vowel at the ends, then only the r and the th
    if lv==0:return italian(p)
    p=p.replace('θ','t').replace('ð','d').replace('ɹ','r')
    return p.replace('æ','a').replace('ʌ','a').replace('ɪ','i').replace('ʊ','u').replace('əʊ','o') if lv==1 else p
def japan(p,lv=0):   # lv 0: strong, 1: milder, 2: light
    p=p.replace('θ','s').replace('ð','z').replace('ɹ','ɾ').replace('ʌ','a').replace('ɚ','aː')
    if lv<2:p=p.replace('l','ɾ').replace('v','b').replace('æ','a').replace('ɜː','aː').replace('ə','a').replace('ɪ','i').replace('ʊ','ɯ').replace('oɯ','oː')
    if lv==0:p=re.sub(r'([td])(?=[ ,.!?:]|$)',r'\1o',p);p=re.sub(r'([bfɡkmpszʃ])(?=[ ,.!?:]|$)',lambda m:m[1]+'ɯ',p)
    if lv==1:p=re.sub(r'([td])(?=[ ,.]|$)',r'\1o',p)
    return p
def russian(p,lv=0):   # rolled r, no th, v for w; stronger: open vowels, hard ends
    p=p.replace('θ','s').replace('ð','z').replace('ɹ','r')
    if lv<2:p=p.replace('w','v').replace('h','x').replace('æ','ɛ')
    if lv==0:p=p.replace('ɪ','i').replace('ʊ','u').replace('əʊ','o').replace('oʊ','o').replace('O','o');p=re.sub(r'(z|d|v|ɡ)(?=[ ,.!?:]|$)',lambda m:{'z':'s','d':'t','v':'f','ɡ':'k'}[m[1]],p)
    return p
def german2(p,lv=0):return german(p) if lv==0 else p.replace('θ','s').replace('ð','z').replace('ɹ','ɾ').replace('æ','ɛ').replace('w','v' if lv==1 else 'w')
D=T+'sherpa-onnx-whisper-base/base-'
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='en',num_threads=2)
def hear(a,sr):
    s=R.create_stream();s.accept_waveform(sr,np.concatenate([np.zeros(sr//4,'f'),a.astype('f'),np.zeros(sr//2,'f')]));R.decode_stream(s);return s.result.text
S=24000;rg=np.random.default_rng(5)
bp=lambda a,lo,hi,o=4:sosfilt(butter(o,[lo,hi],'band',fs=S,output='sos'),a)
# the sound of the set: made here, narrow band on a bed of soft static, a short burst as the key goes down and up. No whistling, no tuning (Tyler, 1 Jan 2027)
rms=lambda a:np.sqrt((a**2).mean())+1e-9
def noise(n,lo,hi):return bp(rg.standard_normal(n),lo,hi,2)
def key(up):n=int(S*(.17 if up else .13));t=np.arange(n)/S;o=noise(n,700,3400);return o/rms(o)*.17*np.exp(-t/(.07 if up else .05))
def radio(a):
    a=a/np.abs(a).max();a=bp(a,330,3100);a/=np.sqrt((a[np.abs(a)>.02]**2).mean());a=np.tanh(a*.95)*.6;a=np.concatenate([np.zeros(int(.06*S)),a,np.zeros(int(.08*S))])
    n=len(a);b=noise(n,450,3200);b=b/rms(b)*.03*(1+.35*np.sin(np.arange(n)/S*2*np.pi*.9+rg.uniform()*6));c=bp((rg.random(n)<.0006)*rg.uniform(-1,1,n),900,3300,2)*.5
    o=np.concatenate([key(0),a+b+c,key(1)]);return np.clip(o,-.97,.97)
ln={};only=sys.argv[1:]
old=json.loads(re.search(r'const MLEN=(.*);',open(M+'missionlines.js').read())[1])
for m,Q in L.items():
    if m in('korsun','midway','dday','xmidway','xnorm'):ln[m]=old.get(m,{});continue   # recorded with Game Voice (gamevoice.py): never overwrite
    if only and m not in only:ln[m]=old.get(m,{});continue
    T_={};out=[];o=0;ln[m]={}
    for k,(sp,t) in Q.items():
        v,lg,s,p,ac=V[sp];u=t
        for a,b in FIX.items():u=u.replace(a,b)
        if ac:a,sr=K.create({1:german,2:italian,3:japan,4:russian}[ac](K.tokenizer.phonemize(u,lg)),voice=v,speed=s/p,is_phonemes=True)
        else:a,sr=K.create(u,voice=v,speed=s/p,lang=lg)
        if ac:   # the strongest accent that is still understood
            best=None
            for lv in(0,1,2):
                b,sr=K.create({1:german2,2:italian2,3:japan,4:russian}[ac](K.tokenizer.phonemize(u,lg),lv),voice=v,speed=s/p,is_phonemes=True);z=lambda x:re.sub(r'\W','',x.lower());c=difflib.SequenceMatcher(None,z(t),z(hear(radio(b),S))).ratio()
                if best is None or c>best[0]+.03:best=(c,lv,b)
                if c>.9:break
            a=best[2];print('   accent',best[1],round(best[0],2))
        if p!=1:a=np.interp(np.arange(0,len(a)-1,p),np.arange(len(a)),a)
        r=radio(a);q=hear(r,S);z=lambda x:re.sub(r'\W','',x.lower());c=difflib.SequenceMatcher(None,z(t),z(q)).ratio()   # is it understood through the static as well
        print(m,k,sp,round(len(r)/S,1),round(c,2),q if c<.88 else '',flush=True)
        T_[k]=[round(o/S,3),round(len(r)/S,3)];ln[m][k]=round(len(r)/S,1);out+=[r,np.zeros(int(.25*S))];o+=len(r)+int(.25*S)
    w=T+'m_%s.wav'%m;sf.write(w,np.concatenate(out),S);mp=w[:-3]+'mp3';subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','22050','-b:a','40k',mp],check=True)
    open(M+'voices/m_%s.js'%m,'w').write('MI.vox("%s",%s,"%s");\n'%(m,json.dumps(T_,separators=(',',':')),base64.b64encode(open(mp,'rb').read()).decode()))
    print(m,os.path.getsize(M+'voices/m_%s.js'%m)//1024,'KB')
s=open(M+'missionlines.js').read();s=re.sub(r'const MLEN=.*;',lambda _:'const MLEN='+json.dumps(ln,separators=(',',':'))+';',s);open(M+'missionlines.js','w').write(s)

import json,numpy as np,soundfile as sf
C=json.load(open('dist/after-you-cues.json'))['events']; SR=48000
from scipy.signal import butter,sosfilt
def env(x,hop=48):
    x=np.abs(sosfilt(butter(2,150,'hp',fs=SR,output='sos'),x.mean(1))); n=len(x)//hop; e=np.sqrt((x[:n*hop].reshape(n,hop)**2).mean(1)); k=np.hanning(9); e=np.convolve(e,k/k.sum(),'same'); d=np.maximum(0,np.diff(np.log(e+1e-3))); return d
for p in ('kick','snare','hats','bass','electric_piano','bells','plucked_strings','brass','string_pad','solo_lead','relay','singer'):
    x,_=sf.read(f'dist/stems/{p}.flac',dtype='float32'); d=env(x); T=sorted({round(e['t'],3) for e in C if e['part']==p and e['v']>.35 and not e.get('ghost')}); 
    if p=='singer': T=[round(m[0],3) for e in C if e['part']==p and e['v']>.5 for m in e['notes'][:1]]
    T=[t for i,t in enumerate(T) if i==0 or t-T[i-1]>.09]; w=np.arange(-60,200); a=np.zeros(len(w)); L=[]
    for t in T:
        i=int(t*1000); 
        if i<60 or i+200>len(d): continue
        s=d[i-60:i+200]; a+=s/(s.max()+1e-6); L.append(w[int(np.argmax(s[20:170]))+20])
    print(f'{p:16s} n={len(L):3d} typical onset {np.median(L):5.0f} ms  spread {np.percentile(L,25):4.0f}..{np.percentile(L,75):4.0f}')

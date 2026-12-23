import os; os.environ.setdefault("OPENBLAS_NUM_THREADS","1")
import numpy as np, soxr, soundfile as sf, subprocess, json, sys
from kw import mix as M, fx as F
def ld(n): return np.fromfile(f'orig/{n}.f32','<f4').reshape(-1,2)
full=ld('full'); f48=soxr.resample(full,28000,48000); sf.write('orig/full_onepass.wav',f48,48000,subtype='FLOAT')
subprocess.run('ffmpeg -v error -y -i ../orig/after-you-live.mp3 -ar 48000 orig/live.wav',shell=True); live,_=sf.read('orig/live.wav',dtype='float32')
from scipy.signal import correlate
a=f48[48000*30:48000*34].mean(1); b=live[48000*30-4800:48000*34+4800].mean(1); c=correlate(b,a,'valid'); k=int(c.argmax()); s=b[k:k+len(a)]; g=(s@a)/(a@a); print('offset ms',(k-4800)/48,'gain dB',20*np.log10(g),'residual dB',20*np.log10(np.std(s-g*a)/np.std(s)))

CH=[(0,'lobby'),(4,'breakfast'),(12,'power'),(20,'table'),(28,'fourth'),(36,'battle'),(52,'between'),(60,'skybridge'),(76,'express'),(80,'ninth'),(92,'rooftop'),(115,'doors'),(120,'')]
for (t,n),(u,_) in zip(CH,CH[1:]):
    x=live[int(t*48000):int(u*48000)]; L=M.loudness(x); m=x.mean(1); sd=(x[:,0]-x[:,1])/2; 
    B=M.bands(x); print(f"{t:5.0f} {n:10s} I {L.get('I',L.get('lufs',0)) if isinstance(L,dict) else L[0]:6.1f}  side {20*np.log10(sd.std()/m.std()):5.1f}",np.round(np.array(B),0).astype(int))
# gaps
e=np.abs(live).max(1)
for t in [4,12,24,36,48,60,72,84,96,108]:
    i=int(t*48000); w=e[i-2400:i+2400]; q=np.array([w[j:j+24].max() for j in range(0,4800,24)]); print(t,'min 0.5ms peak dB',round(20*np.log10(q.min()+1e-9),1),'around',round(20*np.log10(np.median(q)),1))

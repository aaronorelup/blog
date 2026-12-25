"""is 0:36-1:00 the original again? harmony (chroma) and rhythm (onsets) against the first recording, and the joins"""
import numpy as np,soundfile as sf,sys; from scipy.signal import stft
SR=48000; L=lambda f:sf.read(f,dtype='float32')[0].mean(1)
o=L('orig/live.wav'); F_=dict(v1='../v1/dist/after-you-remaster-master.wav',v2=sys.argv[1] if len(sys.argv)>1 else 'out/v2.wav')
def feat(x,a,b):
    f,t,Z=stft(x[int(a*SR):int(b*SR)],SR,nperseg=8192,noverlap=8192-2400); Z=np.abs(Z); k=(f>110)&(f<2200); pc=np.round(12*np.log2(f[k]/440)+69).astype(int)%12; C=np.stack([Z[k][pc==p].sum(0) for p in range(12)]); C/=C.sum(0)+1e-9
    f,t,Y=stft(x[int(a*SR):int(b*SR)],SR,nperseg=1024,noverlap=1024-480); Y=np.log1p(200*np.abs(Y)); return C,np.maximum(np.diff(Y,axis=1),0).sum(0)
for n,p in F_.items():
    x=L(p)
    for a,b in ((36,52),(52,60)):
        c,d=feat(o,a,b),feat(x,a,b); m=min(c[0].shape[1],d[0].shape[1]); u=min(len(c[1]),len(d[1]))
        lag=max(range(-6,7),key=lambda q:np.corrcoef(c[1][10:u-10],d[1][10+q:u-10+q])[0,1]); print(n,f'{a}-{b}s harmony match {np.corrcoef(c[0][:,:m].ravel(),d[0][:,:m].ravel())[0,1]:.2f}  rhythm match {np.corrcoef(c[1][10:u-10],d[1][10+lag:u-10+lag])[0,1]:.2f} at {lag*10} ms')
x=L(F_['v2']); r=lambda y,a,b:20*np.log10(np.sqrt((y[int(a*SR):int(b*SR)]**2).mean())+1e-9)
for t in (4,12,20,28,36,44,48,52,60,76,80,92): print(t,'join: before',round(r(x,t-.5,t-.1),1),'at',round(r(x,t-.06,t),1),'after',round(r(x,t,t+.4),1),'| original at',round(r(o,t-.06,t),1),'after',round(r(o,t,t+.4),1))

import numpy as np,soundfile as sf,sys; sys.path.insert(0,'.'); from kw import mix as M; from scipy.signal import welch,butter,sosfiltfilt,stft
SR=48000; o=sf.read('orig/live.wav',dtype='float32')[0]; A={'original':o,'scratch only':sf.read('clean/only_scratch_removed.wav',dtype='float32')[0],'clean':sf.read(f'clean/{sys.argv[1]}.wav',dtype='float32')[0]}
hb=butter(4,[2000,11000],'bp',fs=SR,output='sos'); r=lambda y,a,b:10*np.log10((y[int(a*SR):int(b*SR)]**2).mean()+1e-14)
B=[(20,60),(60,120),(120,250),(250,500),(500,1000),(1000,2000),(2000,4000),(4000,8000),(8000,14000),(14000,20000)]
def feat(x,a,b):
    f,t,Z=stft(x[int(a*SR):int(b*SR)],SR,nperseg=8192,noverlap=8192-2400); Z=np.abs(Z); k=(f>110)&(f<2200); pc=np.round(12*np.log2(f[k]/440)+69).astype(int)%12; C=np.stack([Z[k][pc==p].sum(0) for p in range(12)]); return C/(C.sum(0)+1e-9)
for k,x in A.items():
    m,s=x.mean(1),(x[:,0]-x[:,1])/2; f,p=welch(m,SR,nperseg=16384); l=M.loudness(x); h=sosfiltfilt(hb,x,axis=0)
    print(f"{k:13s} LUFS {l['I']:.2f} LRA {l['LRA']:.1f} peak {20*np.log10(np.abs(x).max()):.2f} crest {20*np.log10(np.abs(x).max()/np.sqrt((x**2).mean())):.1f} width {10*np.log10((s**2).mean()/(m**2).mean()):.1f}",[f'{10*np.log10(p[(f>=a)&(f<c)].sum()+1e-14):.0f}' for a,c in B])
    print('   hiss band at 53.55-53.9 / 55.55 / 57.55 / 7.55:',[round(r(h.mean(1),t,t+.35)) for t in (53.55,55.55,57.55,7.55)],'chapters',[round(float(M.loudness(x[a*SR:b*SR])['I']),1) for a,b in ((0,4),(4,12),(12,20),(20,28),(28,36),(36,52),(52,60),(60,76),(76,92),(92,115),(115,118))])
    if k!='original':
        c,d=feat(o.mean(1),0,118),feat(m,0,118); n=min(c.shape[1],d.shape[1]); print('   same harmony as original',round(float(np.corrcoef(c[:,:n].ravel(),d[:,:n].ravel())[0,1]),3))

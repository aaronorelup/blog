import sys,numpy as np,soundfile as sf,soxr,warnings; warnings.filterwarnings('ignore')
import words; from kw import mix as M
f=sys.argv[1]; y,SR=sf.read(f,dtype='float32'); z=soxr.resample(y,SR,16000); mid=z.mean(1).astype('f4'); from scipy.signal import butter,sosfilt; mid=sosfilt(butter(2,[180,4500],'band',fs=16000,output='sos'),mid).astype('f4'); mid/=abs(mid).max()*1.05
words.score(mid,((2.3,5,'after you'),(27.8,32.2,'floor four'),(34.2,37,'after you'),(75.6,80.2,'floor nine'),(83.8,87.9,'higher higher'),(94.3,97.2,'after you'),(102.3,105.2,'after you'),(110.3,113.2,'after you'),(113.6,115.6,'after you')))
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt, librosa
S=librosa.amplitude_to_db(np.abs(librosa.stft(y.mean(1)[::2],n_fft=4096,hop_length=1024)),ref=np.max); fig,a=plt.subplots(3,1,figsize=(16,9),gridspec_kw=dict(height_ratios=[3,1,1])); 
a[0].imshow(S,origin='lower',aspect='auto',extent=[0,120,0,12000],vmin=-75,vmax=-5); a[0].set_yscale('symlog',linthresh=200); 
h=int(.4*SR); st=[20*np.log10(np.sqrt((y[i:i+3*SR]**2).mean())+1e-9) for i in range(0,len(y)-3*SR,SR//4)]; o,_=sf.read('orig/live.wav'); so=[20*np.log10(np.sqrt((o[i:i+3*SR]**2).mean())+1e-9) for i in range(0,len(o)-3*SR,SR//4)]
a[1].plot(np.arange(len(st))/4+1.5,st,label='new'); a[1].plot(np.arange(len(so))/4+1.5,so,label='original'); a[1].legend(); a[1].set_xlim(0,120); a[2].plot(np.arange(0,len(y),50)/SR,y[::50,0],lw=.3); a[2].set_xlim(0,120)
for x in a: [x.axvline(t,color='r',lw=.6) for t in (4,12,20,28,36,52,60,76,80,92,115.3)]
plt.tight_layout(); plt.savefig('out/view.png',dpi=70)

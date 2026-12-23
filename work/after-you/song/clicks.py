import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt
C=json.load(open('dist/after-you-cues.json'))['events']; y,SR=sf.read(sys.argv[1],dtype='float32'); T=np.array(sorted({e['t'] for e in C}|{e['t']+e['d'] for e in C if e['part'] in('bass','brass','electric_piano','doors')}|{m[0] for e in C if e['part'] in('singer',) for m in e['mouth']}))
h=sosfilt(butter(6,9000,'hp',fs=SR,output='sos'),y.mean(1)); n=len(h)//96; e=20*np.log10(np.sqrt((h[:n*96].reshape(n,96)**2).mean(1))+1e-7); med=np.array([np.median(e[max(0,i-60):i+60]) for i in range(0,n,10)]).repeat(10)[:n]; bad=[]
for i in np.where(e-med>16)[0]:
    t=i*96/SR
    if np.abs(T-t).min()>.035 and (not bad or t-bad[-1][0]>.05): bad.append((round(t,3),round(float(e[i]-med[i]),1)))
print('unexplained clicks:',bad[:20],len(bad)); print('samples at/over 0.999:',int((np.abs(y)>.999).sum()))
S={k:sf.read(f'dist/stems/{k}.flac',dtype='float32')[0] for k in ('singer','electric_piano','bells','bass','plucked_strings','string_pad','brass','solo_lead','kick','snare','hats')}
print('parts playing, per 4 bars  (S=singer E=piano B=bells b=bass P=plucked s=strings R=brass L=lead k=kick n=snare h=hats)')
prev=set()
for b in range(0,60,4):
    a=set()
    for k,l in zip(S,'SEBbPsRLknh'):
        z=S[k][b*2*SR:(b*2+8)*SR]; r=20*np.log10(np.sqrt((z**2).mean())+1e-9)
        if r>-46: a.add(l)
    print(f'bar {b:2d} {b*2//60}:{b*2%60:02d}',''.join(sorted(a)),'  new:',''.join(sorted(a-prev)) or '-',' gone:',''.join(sorted(prev-a)) or '-'); prev=a
m=y.mean(1); lo=sosfilt(butter(4,120,'lp',fs=SR,output='sos'),y,axis=0); print('low end mono correlation',round(float(np.corrcoef(lo[:,0],lo[:,1])[0,1]),4))

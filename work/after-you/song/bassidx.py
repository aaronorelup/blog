import os; os.environ["OPENBLAS_NUM_THREADS"]="1"
import glob,re,json,numpy as np,soundfile as sf
from concurrent.futures import ProcessPoolExecutor
D='instruments/bass/'; N={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def pc(n): 
    m=re.match(r'([a-g])([b#s]?)(-?\d)',n); return N[m[1]]+{'b':-1,'#':1,'s':1,'':0}[m[2]]+12*(int(m[3])+1)
J=[]
def add(s,pat,rx,vel):
    for f in sorted(glob.glob(D+pat)):
        m=re.search(rx,os.path.basename(f))
        if not m: continue
        g=m.groupdict(); J.append((s,f[len(D):],pc(g['n'])-(0 if s=='upright' else 12),vel[g['v']] if vel else 1,int(g.get('r') or 1)))
add('finger','bb/babyblue/reg/*.wav',r'_(?P<n>[a-g]b?\d)_(?P<v>\w+?)_rr(?P<r>\d)',{'p':1,'mp':1,'mf':2,'f':3,'ff':4})
add('slap','bb/darkblack/reg/*.wav',r'_(?P<n>[a-g]b?\d)_(?P<v>\w+?)_rr(?P<r>\d)',{'p':1,'mp':2,'mf':3,'f':4,'ff':5})
add('slaps','bb/darkblack/ghost/*.wav',r'_(?P<n>[a-g]b?\d)_ghost_(?P<v>\w+?)_rr(?P<r>\d)',{'p':1,'f':2,'mp':1,'mf':2,'ff':2})
add('rel','bb/darkblack/rel/*.wav',r'_(?P<n>[a-g]b?\d)_rel_rr(?P<r>\d)',None)
add('motown','pasta/fetuccine/*.wav',r'(?P<n>[a-g]b?\d)_vl(?P<v>\d)_rr(?P<r>\d)',{str(i):i for i in range(1,6)})
add('upright','meat/pizz/*.wav',r'(?P<n>[a-g]b?\d)_vl(?P<v>\d)_rr(?P<r>\d)',{str(i):i for i in range(1,6)})
add('upperc','bb/darkblack/ghost/*.wav',r'_(?P<n>[a-g]b?\d)_ghost_(?P<v>f)_rr(?P<r>\d)',{'f':1})
def meas(j):
    s,f,k,v,r=j; y,sr=sf.read(D+f,dtype='float32',always_2d=True); y=y.mean(1); 
    a=y[int(.12*sr):int(.62*sr)]; 
    if len(a)<sr*.2: a=y
    rms=float(np.sqrt((y[:int(.4*sr)]**2).mean())); best=None
    F=440*2**((k-69)/12)
    if s in('slaps','rel','upperc'): return dict(set=s,file=f,key=k,vel=v,rr=r,f0=F,sr=sr,rms=rms,oct=0)
    X=np.fft.rfft(a*np.hanning(len(a)),1<<18); m=np.abs(X); hzb=sr/(1<<18)
    def sc(f0): 
        q=0
        for h in range(1,9): i=int(f0*h/hzb); q+=np.log(m[i-2:i+3].max()+1e-6)
        return q
    c=[(sc(F*2**(o+d/1200)) ,o,d) for o in(-1,0,1) for d in range(-60,61,2)]
    # octave by odd harmonics: pick the lowest candidate whose score is within margin
    top=max(c); co=[x for x in c if x[1]==0]; b=max(co); f0=F*2**(b[1]+b[2]/1200)
    return dict(set=s,file=f,key=k+b[2]/100,vel=v,rr=r,f0=f0,sr=sr,rms=rms,oct=top[1])
if __name__=='__main__':
    with ProcessPoolExecutor(2) as ex: R=list(ex.map(meas,J,chunksize=16))
    from collections import Counter; print(Counter((r['set'],r['oct']) for r in R)); 
    for s in ('finger','motown','upright'): ks=sorted({round(r['key']) for r in R if r['set']==s}); print(s,ks[0],ks[-1],len(ks))
    json.dump(R,open(D+'index.json','w'))

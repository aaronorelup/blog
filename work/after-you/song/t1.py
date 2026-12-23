import os; os.environ["OPENBLAS_NUM_THREADS"]="1"
import numpy as np, time
from kw.core import *; from kw import bass as B, mix as M
g=Grid(120,swing=.55)
R=[(0,.45,'Eb1',.9),(.75,.2,'Eb2',.6),(1,.4,'G1',.8),(1.75,.2,'Bb1',.7),(2,.45,'G1',.9,{"slide_from":-2}),(2.75,.2,'F2',.7),(3.25,.2,'D2',.6),(3.5,.4,'G2',.8)]
for tone in ('finger','motown'):
    t=time.time(); x=B.electric(g.seq(R),3,tone,seed=1); save(f'out/t_{tone}.wav',x); r=M.report(x,name=tone); print(time.time()-t)
t=time.time(); x=B.upright(g.seq(R),3,seed=1); save('out/t_upright.wav',x); M.report(x,name='upright'); print(time.time()-t)
import librosa
for n in('finger','motown','upright'):
    x,_=sf.read(f'out/t_{n}.wav'); f=librosa.pyin(x[:int(.4*48000)].mean(1),fmin=30,fmax=200,sr=48000,frame_length=8192)[0]; print(n,np.nanmedian(f),'want',hz(27))

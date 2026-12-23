import os; os.environ["OPENBLAS_NUM_THREADS"]="1"
import time,traceback
from kw.core import *; from kw import keys as K, winds as W, synth as S, mix as M
g=Grid(120,swing=.57); MAIN=[67,70,74,77,79,77,74,70,72,67,65]; ST=[0,3,6,9,12,14,16,19,22,26,28,32]
rows=[(ST[i]/4,(ST[i+1]-ST[i])/4*.9,MAIN[i],.8) for i in range(11)]
up=lambda r,k:[(a,b,c+k,*d) for a,b,c,*d in r]
T=dict(vibes=lambda:K.vibes(g.seq(rows),5),glock=lambda:K.glock(g.seq(up(rows,12)),5),harp=lambda:K.harp(g.seq(rows),5),mbox=lambda:K.musicbox(g.seq(up(rows,12)),5),clav=lambda:K.clav(g.seq(rows),5,wah='auto'),
 flute=lambda:W.flute(g.seq(rows),5),tpt=lambda:W.trumpet(g.seq(rows),5,mute='harmon'),alto=lambda:W.sax(g.seq(up(rows,-12)),5,which='tenor',style='ballad'),brass=lambda:W.brass(g.seq(rows),5),strings=lambda:W.strings(g.seq(rows),5,style='disco'),pizz=lambda:W.strings(g.seq(rows),5,style='spicc'),
 legato=lambda:W.strings(g.seq([(0,4,q,.6) for q in (55,58,62,65)]+[(4,4,q,.7) for q in (53,58,62,69)]),6,style='legato'))
for k,f in T.items():
    t=time.time()
    try: x=f(); save(f'out/i_{k}.wav',x); L=M.loudness(x); print(f'{k:8s} ok {L["I"]:6.1f} LUFS peak {abs(x).max():.2f} {time.time()-t:.1f}s')
    except Exception as e: print(k,'FAIL',type(e).__name__,str(e)[:160])

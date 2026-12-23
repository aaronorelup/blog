import os; os.environ["OPENBLAS_NUM_THREADS"]="1"
import numpy as np, time
from kw.core import *; from kw import drums as D, keys as K, mix as M
g=Grid(120,swing=.55); t=time.time()
ev=D.groove(g,{"kick":"X..x......xx....","snare":"....X..o.o..X..o","hat":"x.8.x.8.x.8.x.6."},bars=2)
x=D.render(ev,5,"funk",seed=1); save('out/t_funk.wav',x); M.report(x,name='funk'); print(time.time()-t); t=time.time()
c=K.comp(g,"Ebmaj9 | Gm9 | Abmaj9 | Bb13","x---..o-x-..g.x-","rootless",strum=.012)
y=K.rhodes(c,9,trem=.3,drive=.2); save('out/t_rhodes.wav',y); M.report(y,name='rhodes'); print(time.time()-t)

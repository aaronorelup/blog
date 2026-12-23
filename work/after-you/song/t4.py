import os; os.environ["OPENBLAS_NUM_THREADS"]="1"
s=open('t3.py').read().replace("for k,f in T.items():","for k,f in [(k,T[k]) for k in ('alto','brass')]:"); exec(s)
x=W.brass(g.seq([(1,.2,q,.95) for q in ('F4','B4','D5','F5')]+[(2,1.4,q,.95,{"fall":9}) for q in ('Eb4','Bb4','D5','G5')]),4); save('out/i_stab.wav',x); print('stab',M.loudness(x)['I'])

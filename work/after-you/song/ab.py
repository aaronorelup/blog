import sys,numpy as np,soundfile as sf; from kw import mix as M; from kw.core import SR
new=sys.argv[1]; a,b=float(sys.argv[2]),float(sys.argv[3])
o,_=sf.read('orig/live.wav',dtype='float32'); n,_=sf.read(new,dtype='float32'); o=o[int(a*SR):int(b*SR)]; n=n[int(a*SR):int(b*SR)]
lo,ln=M.loudness(o)['I'],M.loudness(n)['I']; t=min(lo,ln,-14); o=o*10**((t-lo)/20); n=n*10**((t-ln)/20); print('matched at',t,'peaks',abs(o).max(),abs(n).max())
s=max(1,abs(o).max(),abs(n).max())/.98; o,n=o/s,n/s
sf.write('out/ab_before.wav',o,SR); sf.write('out/ab_after.wav',n,SR)
q=int(.0*SR); z=np.zeros((SR,2),'f4'); h=int(14*SR); k=int((44-a)*SR) if a<44 else 0
sf.write('out/ab_1.wav',np.concatenate([o[k:k+h],z,n[k:k+h]]),SR); sf.write('out/ab_2.wav',np.concatenate([n[k:k+h],z,o[k:k+h]]),SR)

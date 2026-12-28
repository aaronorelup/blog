"""After You, the original, cleaned: every note, part and level as the page plays it; only the end of the chain is new.
Out: the door sweeps and scratches (parts hd, hf). New: a smooth stereo room at the old room's level, air above 14 kHz for the
drums, light warmth and presence, a clean compressor and limiter where the old one distorted. The loudness follows the original."""
import numpy as np, soundfile as sf, soxr, sys; from scipy.signal import butter, sosfiltfilt
sys.path.insert(0,'.'); from kw import fx as F, mix as M
SR=48000; N=120*SR; db=lambda d:10**(np.asarray(d)/20)
def rd(n,c): return soxr.resample(np.fromfile(f'clean/{n}.f32','<f4').reshape(-1,c),28000,SR,quality='VHQ').astype(np.float32)[:N]
fit=lambda x:np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N].astype(np.float32)
rms=lambda x:np.sqrt((x**2).mean())
def air(x,amt):                                                   # the noise stops dead at 14 kHz: continue it upward from its own top, in time with it
    t=np.arange(len(x))/SR; b=sosfiltfilt(butter(4,[6500,13000],'bp',fs=SR,output='sos'),x,axis=0)
    y=sosfiltfilt(butter(6,13200,'hp',fs=SR,output='sos'),b*np.cos(2*np.pi*7000*t)[:,None]*2,axis=0); return (x+y*amt).astype(np.float32)
TONE=dict(n0=lambda x:F.width(F.saturate(F.eq(x,('hp',60),('pk',320,-1.2,.9),('pk',2600,1.8,.8),('hs',5000,2.5)),'tape',3,.35),1.25,200),
 n1=lambda x:F.eq(x,('hp',150),('pk',3200,1.5,.8),('hs',7000,2.5)), n2=lambda x:F.saturate(F.eq(x,('hp',32),('pk',240,-1.2,1),('pk',850,1.8,.9)),'tube',3.5,.3,lo=110),
 n3=lambda x:F.eq(x,('hp',180),('pk',2800,1.5,.8),('hs',6000,2)), n4=lambda x:F.width(F.eq(x,('hp',140),('pk',350,-1,.9),('hs',4500,2)),1.35,220),
 n5=lambda x:F.saturate(F.eq(x,('hp',120),('pk',2400,1.8,.8),('hs',6000,2)),'tape',3,.3), n6=lambda x:F.eq(x,('hp',160),('pk',2500,1.5,.8),('hs',7000,2)),
 vox=lambda x:F.eq(x,('hp',110),('pk',300,-1,.9),('pk',3000,2,.8),('hs',8000,2)), vf=lambda x:air(x,.5)*db(-3),
 hh=lambda x:F.eq(air(x,.35),('hp',400),('pk',9500,-2,.8)), hs=lambda x:F.eq(air(x,.4),('hp',100),('pk',200,.8,1)), hr=lambda x:F.eq(x,('hp',300)), hk=lambda x:F.eq(x,('hp',30),('pk',60,1.2,1)))
def build(name):
    dry=np.zeros((N,2),np.float32); send=np.zeros((N,1),np.float32); S={}
    for k in 'n0 n1 n2 n3 n4 n5 n6 vox vf echo1 echo2 hh hs hr hk'.split():
        q=rd(k,3); x=q[:,:2]; y=fit(TONE.get(k,lambda z:z)(x)); l=M.loudness(x)['I']; m=M.loudness(y)['I']
        if k not in('vf',) and np.isfinite(l) and np.isfinite(m): y=y*np.float32(db(np.clip(l-m,-3,3)))       # the tone changes, the balance does not
        S[k]=y; dry+=y; send+=q[:,2:]
    old=rd('_wet',2); snd=np.repeat(send,2,1)
    wet=fit(F.reverb(snd,'plate',wet=1,dry=0,hp=160,lp=7000,predelay=.014,decay=.8,seed=5)); wet*=np.float32(rms(old)/rms(wet))*np.float32(db(-1.0)); S['room']=wet
    np.save('clean/_sum.npy',dry+wet); return finish(name)
def finish(name):
    S=None; x=np.load('clean/_sum.npy'); x=M.mono_below(x,110)
    ref=rd('_ref',2)
    x=F.comp(x,thresh=-16,ratio=2.0,attack=.012,release=.16,knee=8,rel=True) if True else x
    x=fit(x)
    hop=SR//10; W=SR*2                                                # slow ride: the original's own rise and fall, without its squashing
    def lv(y): z=F.eq(y,('hp',60),('hs',1700,4)); e=np.convolve((z**2).sum(1),np.ones(W)/W,'same')[::hop]; return 10*np.log10(e+1e-7)
    g=np.clip(lv(ref)-lv(x),-14,24); g=np.interp(np.arange(N),np.arange(len(g))*hop,np.convolve(np.pad(g,5,'edge'),np.ones(11)/11,'valid'))
    x=(x*db(g)[:,None]).astype(np.float32); x[int(117.36*SR):]*=np.exp(-(np.arange(N-int(117.36*SR))/SR)*3)[:,None].astype(np.float32) if False else 1
    q=np.interp(np.arange(N)/SR,[0,52.5,52.7,57.85,57.97,120],[0,0,-7,-7,0,0]); x=(x*db(q)[:,None]).astype(np.float32)      # the lone ticks at 0:53 sit back
    x=M.ms(x,side=(lambda z:F.eq(z,('hp',200),('hs',3000,1)),),side_db=4.0)[:N]; x=M.mono_below(x,110); x=F.eq(x,('pk',280,-1,.8),('pk',3400,1.6,.7),('hs',9000,.5)); tgt=M.loudness(ref)['I']
    k=0
    for _ in range(4):
        y=M.limiter(M.softclip(x*np.float32(db(k)),-.6,.35),tp=-1.0,release=.08); e=tgt-M.loudness(y)['I']; k+=e
        if abs(e)<.05: break
    y=fit(y); y[-960:]*=np.linspace(1,0,960)[:,None].astype(np.float32); print(name,'gain into limiter',round(float(k),1),'LUFS',round(M.loudness(y)['I'],2),'target',round(tgt,2),'peak dBTP',round(float(F.truepeak(y)),2) if np.isscalar(F.truepeak(y)) else F.truepeak(y))
    sf.write(f'clean/{name}.wav',y,SR,subtype='PCM_24'); r=fit(ref); sf.write('clean/only_scratch_removed.wav',r,SR,subtype='PCM_24'); np.save('clean/_ride.npy',g); return y,S
if __name__=='__main__': (finish if 'finish' in sys.argv else build)(sys.argv[1] if len(sys.argv)>1 else 'c1')

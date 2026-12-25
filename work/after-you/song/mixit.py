"""balance, rooms, climb, master. python mixit.py [name]"""
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS","1"); os.environ.setdefault("OMP_NUM_THREADS","2")
import sys,json,numpy as np,time,warnings; warnings.filterwarnings("ignore")
from play import play,L; from kw.core import *; from kw import fx as F, mix as M
N=n_(120.0); SEC=[('lobby',0),('breakfast',4),('power',12),('table',20),('fourth',28),('battle',36),('between',52),('sky',60),('express',76),('ninth',80),('roof',92),('doors',115.3)]; T=[t for _,t in SEC]+[120.0]
ROOM={k:('plate',.8,10000) for k,_ in SEC}; ROOM['lobby']=('room',.8,9000); ROOM['doors']=('hall',1.,6000)
ARC=dict(lobby=-21,breakfast=-18,power=-19.5,table=-17.4,fourth=-15.4,battle=-12.4,between=-19,sky=-14.6,express=-13.2,ninth=-12.0,roof=-9.4,doors=-17.5)
_=None
#            lobby brkf power table fourth battle betw  sky  expr ninth roof doors
LV=dict(
 epiano=   [-26, -23, -20.5, -22, -22.5, -25, _, -21.5, -22, -23.5, -23.5, -20],
 bass_up=  [-24, -18.5, -20, -16.0, _, _, _, _, _, _, _, _],
 bass_el=  [_, _, _, _, -18.5, -20.5, _, _, -18.5, -17.8, -17.4, _],
 bass_fl=  [ _,   _,   _,   _,   _,   _,   _,  -17,  _,   _,   _,   _],
 bass_slap=[_, _, _, _, _, _, _, _, _, _, _, _],
 bass_sub= [_, _, _, _, -23, -23.5, _, _, -22, -21, -20.5, _],
 box=      [-18,  _]+[_]*10, harp=[_,-18]+[_]*10,
 vibes=    [_, -20, _, -21, -21, -25, _, _, _, -21.5, -22, _],
 bells=    [ _,   _,   _,   _, -23,   _,   _,   _,   _, -23, -22.5, _],
 lead=     [ _,   _,  -19,  _,   _,   _,   _,  -18.8,_,   _, -20,   _],
 mute=     [ _,   _,  -19]+[_]*9, tenor=[_,_,_,-18.3]+[_]*8,
 brass=    [ _]*5+[-22.5, _, _, -19.5,-20.5,-19, _],
 pluck=    [ _]*5+[-24,-22, _, -20,-27,-26, _], clav=[_]*8+[-23,_,_,_],
 strings=  [ _]*9+[-24,-21.5,_], pad=[_,_,-27,_,-26,_,_,-23.5,_,-26,-24.5,-23],
 kick=     [_, -25, -23, -25, -21, -21, _, -23, -20.5, -19.6, -18.6, _],
 snare=    [_, -25, -27, -25, -23.5, -22, _, -23, -21, -20.4, -19.4, _],
 hats=     [_, -33, _, -30, -29, -30, _, -29, _, -26.5, -25, _], toms=[_, _, _, _, -24, -23, _, _, _, -22, -20.5, _],
 relay=    [ _,  -37, -34,-37, -37, -38,-26.5,-38,-37,-38,-38,-30],
 doors=    [-27, -33, -31,-33, -32,-25,-24,-34,-26,-33,-33,-19],
 singer=   [-17, _, _, _, -14.6, _, _, -17.5, -14.5, -14.8, -13.8, -16.5], echo=[-31, _, _, _, -27, _, _, -25, -27, -27, -28, -30])
VERB=dict(epiano=-17,bass_up=-26,bass_el=-40,bass_fl=-24,bass_slap=-28,bass_scoop=-17,box=-12,harp=-14,vibes=-14,bells=-13,lead=-11,mute=-12,tenor=-14,brass=-17,pluck=-17,clav=-22,strings=-12,pad=-14,kick=-30,snare=-18,hats=-24,toms=-18,relay=-14,doors=-16,singer=-20,echo=-10,ding=-9)
PAN=dict(epiano=0,harp=.18,vibes=-.28,bells=.3,lead=.1,mute=-.15,tenor=-.1,clav=.62,relay=0)
def run(name='mix',arc=ARC,lv=LV,verb=VERB,tgt=-11.6,quiet=False):
    t0=time.time(); X=play(); g=lambda k:X[k] if k in X else 0
    for a in ('kick','snare','hats','toms'):
        X[a]=sum(X.pop(f'{a}_{k}')*np.float32(db(w)) for k,w in (('brush',0),('funk',0),('red',0),('blue',0)) if f'{a}_{k}' in X)
    A=[k for k in X if k.startswith('a_')]
    for k in [k for k in X if not np.isscalar(X[k]) and np.abs(X[k]).max()<1e-6]: del X[k]
    ga=db(-14.8-M.loudness(sum(X[k][n_(36):n_(52)] for k in A))['I']); X['a_room']=F.reverb(np.repeat(X.pop('r_all')[:n_(66)],2,1)*ga*.5,'plate',wet=1,dry=0,hp=200,lp=9000,predelay=.012,seed=3)[:n_(L)]
    for k in A: X[k]=X[k]*ga
    for k,g_ in (('a_relay',5.),('a_doors',3.)): X[k]=X[k]*db(g_)
    # per part colour
    ch=dict(singer=lambda x:F.eq(F.saturate(x,'tube',4,.35),('hp',130),('pk',350,-1.5,1),('pk',2900,2.6,.9),('hs',5200,4)),echo=lambda x:F.eq(x,('hp',220),('lp',5200)),
     epiano=lambda x:F.eq(x,('hp',95),('pk',330,-2,.9),('pk',2400,2.5,.8),('hs',6000,3)),bass_el=lambda x:F.saturate(F.eq(x,('hp',34),('pk',240,-3,1),('pk',850,3,.9),('pk',2400,2.5,1)),'tube',7,.4,lo=110),
     bass_up=lambda x:F.eq(x,('hp',36),('pk',220,-1.5,1),('pk',1100,2.5,.9),('hs',3500,3)),bass_fl=lambda x:F.saturate(F.eq(x,('hp',34),('pk',230,-2,1),('pk',900,3.5,.8),('hs',3000,2)),'tube',5,.35,lo=110),
     bass_slap=lambda x:F.saturate(F.eq(x,('hp',36),('pk',2600,3,.9)),'clip',6,.35,lo=120),bass_scoop=lambda x:F.saturate(x,'tube',8,.5,lo=90),bass_sub=lambda x:F.eq(x,('lp',150),('hp',30)),
     brass=lambda x:F.saturate(F.eq(x,('hp',120),('pk',420,-2,1),('pk',2600,2,.8),('hs',7000,3)),'tape',5,.5),pluck=lambda x:F.eq(x,('hp',220),('pk',3200,3,.8),('hs',8000,3)),clav=lambda x:F.eq(x,('hp',180),('pk',2800,2,.8)),
     strings=lambda x:F.eq(x,('hp',240),('pk',3000,1.5,.8),('hs',8000,3)),pad=lambda x:F.width(F.eq(x,('hp',170),('pk',400,-2,.8),('hs',7000,2)),1.35),lead=lambda x:F.eq(x,('hp',220),('pk',3500,2,.8),('hs',8000,4)),mute=lambda x:F.eq(x,('hp',250),('pk',3000,2,1)),tenor=lambda x:F.eq(x,('hp',110),('pk',2200,2,.9),('hs',6500,3)),
     vibes=lambda x:F.eq(x,('hp',180),('pk',3000,2,.8),('hs',7000,3)),bells=lambda x:F.eq(x,('hp',500),('hs',9000,2)),harp=lambda x:F.eq(x,('hp',160),('pk',3500,2.5,.8),('hs',9000,3)),
     kick=lambda x:F.eq(x,('hp',32),('pk',58,2.5,1),('pk',300,-3.5,1),('pk',3500,2.5,1)),snare=lambda x:F.eq(x,('hp',90),('pk',200,1.5,1),('pk',480,-2,1),('hs',7500,2.5)),hats=lambda x:F.eq(x,('hp',320),('hs',10000,2.5)),toms=lambda x:F.eq(x,('hp',50),('pk',350,-3,1)),
     a_ep=lambda x:F.eq(x,('hp',90),('pk',330,-1.5,.9),('hs',4500,3)),a_vib=lambda x:F.eq(x,('hp',160),('pk',3000,1.5,.8),('hs',6000,3)),a_bass=lambda x:F.saturate(F.eq(x,('hp',34),('pk',230,-1.5,1),('pk',900,2,.9)),'tube',4,.35,lo=110),a_brass=lambda x:F.saturate(F.eq(x,('hp',130),('pk',2600,2,.8),('hs',6000,3)),'tape',4,.4),a_pluck=lambda x:F.eq(x,('hp',200),('hs',6000,3)),a_kick=lambda x:F.eq(x,('hp',32),('pk',58,1.5,1)),a_snare=lambda x:F.eq(x,('hp',110),('hs',6500,3)),a_hats=lambda x:F.eq(x,('hp',500),('hs',9000,2)),
     relay=lambda x:F.eq(x,('hp',250)),doors=lambda x:F.eq(x,('hp',36)))
    for k in list(X):
        if k in ch: X[k]=ch[k](X[k])
        X[k]=fit(X[k],122.0)[:n_(L)]
    # the lobby jingle comes out of the lift's own little speaker; the doors open at 3.55 and the room is suddenly real
    sp=F.eq(X['box'],('hp',420,24),('lp',3600,24),('pk',1500,5,1.2)).mean(1,keepdims=True)*np.ones((1,2)); r=np.random.default_rng(4); nz=F.eq((r.normal(0,1,(len(sp),2))*.0012).astype(np.float32),('bp',300,5000))
    q=np.clip((np.arange(n_(L))/SR-3.35)/.45,0,1)[:,None]; X['box']=((sp+nz*(np.arange(n_(L))[:,None]<n_(4)))*(1-q)*1.0+X['box']*q).astype(np.float32)
    # red band hard left, blue band hard right, only while they fight; on the roof they stand together
    W=lambda pts:F.curve(pts,n_(L))
    def side(x,p): m=x.mean(1); a=(p+1)*np.pi/4; w=np.stack([m*np.cos(a)*1.41,m*np.sin(a)*1.41],1); u=np.abs(p)[:,None]; return (x*(1-u)+w*u).astype(np.float32)
    X['brass']=side(X['brass'],W([(0,-.35),(75.9,-.35),(76,-.4),(80,-.3),(91.9,-.3),(92,-.18),(122,-.18)])); X['pluck']=side(X['pluck'],W([(0,.35),(75.9,.35),(76,.4),(80,.35),(92,.3),(122,.3)]))
    
    for k,p in PAN.items():
        if p: X[k]=F.width(F.pan(X[k],p),1)
    # hold each part at its level, floor by floor
    rep={}
    for k,row in lv.items():
        if k not in X: continue
        c=np.zeros(n_(L)); last=0.; pts=[]
        for i,w in enumerate(row):
            a,b=n_(T[i]),n_(T[i+1]); seg=X[k][a:b]; l=M.loudness(seg)['I'] if np.abs(seg).max()>1e-4 else -99
            if w is None or l<-65: gdb=None
            else: gdb=float(np.clip(w-l,-30,26))
            pts.append(gdb)
        f=[p for p in pts if p is not None]; pr=f[0] if f else 0; out=[]
        for p in pts: pr=p if p is not None else pr; out.append(pr)
        for i in range(12): c[n_(T[i]):n_(T[i+1])]=out[i]
        c[n_(120):]=out[-1]; m=n_(.03); c=np.convolve(np.pad(c,(m,m),'edge'),np.ones(2*m+1)/(2*m+1),'valid'); X[k]=(X[k]*db(c)[:,None]).astype(np.float32); rep[k]=out
    X['bass_scoop']=X['bass_scoop']*db(-13.5-M.loudness(X['bass_scoop'])['I']); X['ding']=X['ding']*db(-3); X['back']=X['back']*db(-29-M.loudness(X['back'])['I']+6)
    ks=X['kick'].mean(1); 
    for k in ('bass_el','bass_sub','a_bass'): X[k]=M.carve(X[k],kick=X['kick'],db=6 if k!='bass_sub' else 9)[:n_(L)]
    for k,(b_,f_) in dict(pad=(5,2),epiano=(7,1.5),brass=(6,1.5),strings=(6,2),vibes=(5,1),bells=(3,1),pluck=(5,1),clav=(5,0),lead=(4,1),hats=(0,1.5),snare=(4,0),bass_el=(5,0)).items(): X[k]=F.duck(X[k],X['singer'],db=b_,band='voice',full=f_,attack=.05,release=.25,hold=.12)[:n_(L)]
    # rooms
    def rooms(x,k):
        o=np.zeros((n_(L)+n_(6),2),np.float32); a0=db(verb.get(k,-20))*2.2
        for i,(s,t) in enumerate(SEC):
            a,b=n_(t),n_(T[i+1]); seg=x[a:b].copy()
            if len(seg)<100 or np.abs(seg).max()<1e-4: continue
            seg[:240]*=np.linspace(0,1,240)[:,None]; seg[-240:]*=np.linspace(1,0,240)[:,None]; kind,am,lp=ROOM[s]
            y=F.reverb(seg*a0*am,kind,wet=1,dry=0,hp=230,lp=lp,predelay=.012,seed=3); e=min(len(y),len(o)-a); o[a:a+e]+=y[:e]
        return o[:n_(L)]
    for k in list(X):
        X[k]=X[k][:n_(L)]
        if verb.get(k,-40)>-39: X[k]=X[k]+rooms(X[k],k)
    # nobody else in the room for the scoop at 1:47; the fight stops dead at 0:51.6; the doors shut before the chord can settle
    hush=W([(0,0),(106.96,0),(107.05,-26),(107.88,-26),(107.97,0),(122,0)]); fight=W([(0,0),(91.62,0),(91.7,-26),(91.96,-26),(91.99,0),(122,0)])
    for k in X:
        g_=np.zeros(n_(L))
        if k not in('bass_scoop','bass_sub'): g_=g_+hush
        if k not in('doors','relay','bass_up','back'): g_=g_+fight
        X[k]=(X[k]*db(g_)[:,None]).astype(np.float32)
        if k not in('ding','relay','kick'):
            y=F.filt(X[k],'lp',[(0,20000),(115.7,20000),(117.33,420),(122,300)],.12) if k!='doors' else X[k]
            i=n_(115); X[k][i:]=y[i:len(X[k])]; X[k]*=db(W([(0,0),(116.4,0),(117.33,-9),(117.5,-30),(118.1,-70),(122,-90)]))[:,None].astype(np.float32)
    # the climb
    mix=sum(X.values()); c=np.zeros(n_(L)); cur={}
    for i,(s,t) in enumerate(SEC): a,b=n_(t),n_(T[i+1]); cur[s]=M.loudness(mix[a:b])['I']; c[a:]=arc[s]-cur[s]
    def ramp(t,w):                                                # some floors arrive with a push in the last bar
        a,b=n_(t-w),n_(t); c[a:b]+= (np.linspace(0,1,b-a)**2)*0
    m=n_(.02); c=np.convolve(np.pad(c,(m,m),'edge'),np.ones(2*m+1)/(2*m+1),'valid')
    c+=W([(0,0),(12,0),(12.01,1.2),(19.9,-1),(20,0),(28,-.8),(35.9,1.),(36,0),(60,-1.2),(75.9,1.4),(76,-1.8),(79.9,1.8),(80,-.7),(91.8,.8),(92,-.6),(107.9,.2),(108,.9),(111.5,.9),(114,-4),(115.3,-6),(115.31,0),(122,0)])
    ST={}; del mix
    for k in list(X): ST[k]=(X.pop(k)*db(c)[:,None])[:N].astype(np.float32)
    GR=dict(singer=['singer'],echo=['echo'],electric_piano=['epiano','back','a_ep','a_room'],bells=['box','vibes','bells','ding','a_vib'],bass=['a_bass','bass_up','bass_el','bass_fl','bass_slap','bass_scoop','bass_sub'],plucked_strings=['harp','pluck','clav','a_pluck'],string_pad=['pad','strings'],brass=['brass','mute','a_brass'],solo_lead=['lead','tenor'],kick=['kick','toms','a_kick'],snare=['snare','a_snare'],hats=['hats','a_hats'],relay=['relay','a_relay'],doors=['doors','a_doors','a_air'])
    S={g:sum(ST[k] for k in v if k in ST) for g,v in GR.items()}; ST.clear(); S['bass']=M.mono_below(S['bass'],120); pre=sum(S.values())
    y,info=M.master(pre,target_lufs=tgt,tp=-1.0,style='pop',eq=.35,glue=.6,multi=.7,clip=.45,low_mono=120,width=1.08,info=True)
    y=y[:N]; f=n_(.02); y[-f:]*=np.linspace(1,0,f)[:,None]; save(f'out/{name}.wav',y,)
    if not quiet:
        M.report(y,ref='pop',name=name)
        for i,(s,t) in enumerate(SEC):
            z=y[n_(t):n_(T[i+1])]; mm=z.mean(1); sd=(z[:,0]-z[:,1])/2; bb=np.array(M.bands(z)); print(f'  {t:6.1f} {s:10s} {M.loudness(z)["I"]:6.1f} LUFS  side {20*np.log10(sd.std()/mm.std()+1e-9):5.1f}  ',np.round(bb).astype(int))
    print('done',round(time.time()-t0),'s'); return y,S,pre
if __name__=='__main__': 
    y,S,pre=run(sys.argv[1] if len(sys.argv)>1 else 'mix1'); np.savez('out/stems_pre.npz',**S)

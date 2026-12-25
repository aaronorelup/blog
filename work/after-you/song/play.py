"""plays score.py with the instruments. every part is cached by the notes it was given."""
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS","1"); os.environ.setdefault("OMP_NUM_THREADS","2")
import numpy as np, hashlib, json, soxr, warnings, sys, time; warnings.filterwarnings("ignore")
import score as SC
from kw.core import *; from kw import drums as D, bass as Bs, keys as K, winds as W, synth as S, fx as F, mix as M
from kw.sampler import Bank
L=122.0; G=SC.G; os.makedirs('cache',exist_ok=True)
def rows(p,sel=lambda r:True): return [Note(G.sec(t),max(.03,d*.5),float(k),float(np.clip(v,.05,1)),dict(a)) for t,d,k,v,a in sorted(SC.P.get(p,[]),key=lambda r:(r[0],r[2])) if sel((t,d,k,v,a))]
def C(name,key,fn):
    h=hashlib.md5((name+json.dumps(key,sort_keys=True,default=str)).encode()).hexdigest()[:12]; f=f'cache/{name}_{h}.npy'
    if os.path.exists(f): return np.load(f)
    t=time.time(); x=np.asarray(fn(),np.float32); x=x if x.ndim==2 else to_stereo(x); x=np.pad(x[:n_(L)],((0,max(0,n_(L)-len(x))),(0,0)))
    for g in os.listdir('cache'):
        if g.startswith(name+'_') and len(g)==len(name)+17: os.remove('cache/'+g)
    np.save(f,x); print(f'  played {name} {time.time()-t:.1f}s',flush=True); return x
def I(name,fn,p,sel=lambda r:True,**kw):
    n=rows(p,sel); return C(name,[[(q.t,q.d,q.p,q.v,q.art) for q in n],kw,fn.__name__],lambda:fn(n,L,**kw))
def pizz(n,L,seed=0):
    b=Bank.files('instruments/pizz/*.flac',r'_(?P<note>[A-G]#?\d)_(?P<layer>v\d)',['v1','v2','v3'],octave=1); return b.render(n,L,seed,rel=.12,dyn=20,spread=.2,attack=.0005,touch=4,vtilt=8,bright=3)
def bells(n,L): return K.glock(n,L,hard=.55,seed=2)+.22*S.fm_bell([Note(q.t,q.d,q.p,q.v*.7,{}) for q in n],L,3,style='dx',index=.7,decay=.9)
def lift(n,L):
    x=np.zeros((n_(L),2),np.float32); r=np.random.default_rng(7)
    for i,(t,a,pn) in enumerate(SC.RELAY):                 # contact slap, spring, tiny wooden case
        m=n_(.09); q=np.arange(m)/SR; u=r.uniform(.96,1.05)
        y=(.45*np.sin(5850*u*q*1)+.45*np.sin(8260*u*q)+.25*np.sin(17200*u*q)+.6*r.normal(0,1,m))*np.exp(-111*q)+.5*np.sin(2*np.pi*410*u*q)*np.exp(-70*q)+.35*r.normal(0,1,m)*np.exp(-np.abs(q-.011)*900)
        k=n_(t); e=min(m,len(x)-k); g=a*r.uniform(.8,1.1); x[k:k+e]+=(y[:e,None]*np.array([1-pn,1+pn])*g*.3).astype(np.float32)
    return x
def doors(n,L):
    x=np.zeros((n_(L),2),np.float32); r=np.random.default_rng(9)
    for t,d,pn,a in SC.DOORS:
        m=n_(d); q=np.arange(m)/SR; e=np.sin(np.pi*q/d)**1.4; w=r.normal(0,1,(m,2)); roll=F.eq(w.astype(np.float32),('bp',90,900))*1.1; slide=F.eq(w.astype(np.float32),('bp',1800,7000))*.22
        rail=(1+.5*np.sign(np.sin(2*np.pi*(9+6*q/d)*q)))[:,None]; y=(roll*rail+slide+.16*np.sin(2*np.pi*(65*q-3*q*q))[:,None])*e[:,None]*a
        k=n_(t); z=min(m,len(x)-k); x[k:k+z]+=(y[:z]*np.array([1-pn,1+pn])*.5).astype(np.float32)
        th=n_(.35); qq=np.arange(th)/SR; b=(np.sin(2*np.pi*58*qq)*np.exp(-16*qq)+.35*r.normal(0,1,th)*np.exp(-90*qq))*a*.55; k=n_(t+d-.03); z=min(th,len(x)-k); x[k:k+z]+=(b[:z,None]).astype(np.float32)
    return x
def ding(n,L): return S.fm_bell([Note(t,1.2,k,v,{}) for t,k,v in SC.DING],L,1,style='dx',index=.6,decay=1.0)
def back(n,L):
    x=np.zeros((n_(L),2),np.float32)
    for t,b,g in SC.BACK:
        c=SC.chord(b,0); y=K.rhodes([Note(.0,1.6,k+12,.7,{}) for k in c[1:]],2.2,trem=0); y=F.reverb(y,'hall',wet=.7,dry=.6)[:n_(1.9)][::-1]; y=y*np.linspace(0,1,len(y))[:,None]**1.6; i=n_(t)-len(y); x[i:i+len(y)]+=y*g
    return x
def kit(name,ev,k,only,seed=1,**kw): return C(name,[[(round(e[0],5),e[1],round(e[2],3)) for e in ev if e[1] in only],k,sorted(only),kw],lambda:D.render(ev,L,k,seed=seed,only=only,glue=.6,**kw))
KICK={'kick'}; SNARE={'snare','side','rim','clap','tap','slap','swirl'}; HATS={'triangle','triangle_mute','shaker_up','hat','ohat','ride','crash','tamb','bell','shaker'}; TOMS={'tom1','tom2','tom3'}
def play():
    ev={k:[e for q,z in SC.EV if q==k for e in z] for k in ('brush','funk','red','blue')}; X={}
    X['epiano']=I('ep',K.rhodes,'ep',trem=.32,rate=5.0,drive=.22,bell=.15,chorus=.15,seed=1)
    X['bass_up']=I('up',Bs.upright,'bass_up',seed=2)+I('solo_up',Bs.upright,'bass_solo',lambda r:r[0]<120,seed=3,bright=.4)
    X['bass_el']=I('mot',Bs.electric,'bass_fing',tone='motown',seed=4)+.55*I('fing',Bs.electric,'bass_fing',tone='finger',seed=5)
    X['bass_fl']=I('solo_el',Bs.electric,'bass_solo',lambda r:r[0]>=120,tone='finger',seed=6)
    X['bass_slap']=I('slap',Bs.electric,'bass_slap',tone='slap',seed=7)
    X['bass_scoop']=I('scoop',Bs.electric,'bass_scoop',tone='finger',seed=8)
    X['bass_sub']=I('sub',Bs.sub,'bass_fing',lambda r:r[3]>.55 and r[0]>=56,shape='warm',glide=.02)+I('sub2',Bs.sub,'bass_scoop',shape='warm')
    X['box']=I('box',K.musicbox,'box',age=.45,mech=.25); X['harp']=I('harp',K.harp,'harp',seed=3)+.5*I('hpizz',pizz,'harp')
    X['vibes']=I('vibes',K.vibes,'vibes',motor=4.2,depth=.35,mallet='medium',seed=5); X['bells']=I('bell',bells,'bell')
    X['lead']=I('lead',W.flute,'lead',seed=3,vib=.22); X['mute']=I('mute',W.trumpet,'mute',mute='harmon',seed=4); X['tenor']=I('tenor',W.sax,'tenor',which='tenor',style='ballad',seed=5)
    X['brass']=I('brass',W.brass,'brass',style='stab',seed=6); X['pluck']=I('pluck',pizz,'pluck'); X['clav']=I('clav',K.clav,'clav',wah='auto',pickup='both',drive=.35)
    X['strings']=I('strings',W.strings,'strings',style='disco',seed=7); X['pad']=I('pad',W.strings,'pad',style='legato',seed=8)+.35*I('padsyn',S.pad,'pad',style='warm',cutoff=1500)
    for a,s in (('kick',KICK),('snare',SNARE),('hats',HATS),('toms',TOMS)):
        for k,kn,kw in (('brush','brush',{}),('funk','funk',dict(room=.7)),('red','funk',dict(room=2.2)),('blue','funk',dict(room=.25))):
            e=ev[k]
            if any(q[1] in s for q in e): X[f'{a}_{k}']=kit(f'{a}_{k}',e,kn,s,**kw)
    X['relay']=C('relay',SC.RELAY,lambda:lift(None,L)); X['doors']=C('doors',[SC.DOORS,2],lambda:doors(None,L)); X['ding']=C('ding',SC.DING,lambda:ding(None,L)); X['back']=C('back',SC.BACK,lambda:back(None,L))
    ld=lambda n:(lambda y:np.pad(y[:n_(L)],((0,max(0,n_(L)-len(y))),(0,0))))(soxr.resample(np.fromfile(f'stems/vox_{n}.f32','<f4').reshape(-1,2),28000,48000).astype(np.float32))
    X['singer']=ld('dry')+1.9*ld('cons')+.4*ld('room'); X['echo']=ld('echo1')+ld('echo2')+.7*ld('echoroom')
    # 0:36 to 1:00: the original's own synths, straight from the page's code, with the room they were sent to
    ld3=lambda n:soxr.resample(np.fromfile(f'orig/mid_{n}.f32','<f4').reshape(-1,3),28000,48000).astype(np.float32)
    for k,n in dict(a_ep='n0',a_vib='n1',a_bass='n2',a_pluck='n3',a_brass='n5',a_kick='hk',a_snare='hs',a_hats='hh',a_relay='hr',a_doors='hd',a_air='hf').items(): y=ld3(n); X[k]=y[:,:2].copy(); X['r_all']=X.get('r_all',0)+y[:,2:]; del y
    # recorded players speak a little after they are asked: put them back on the beat
    for k,ms in (('lead',22),('tenor',14),('mute',10),('strings',18),('pad',20),('brass',7)): n=n_(ms/1000); X[k]=np.concatenate([X[k][n:],np.zeros((n,2),np.float32)])
    return X
if __name__=='__main__':
    X=play()
    for k,x in X.items(): a=np.abs(x).max(); print(f'{k:12s} peak {a:.2f} I {M.loudness(x)["I"]:6.1f}' if a>0 else f'{k} SILENT')

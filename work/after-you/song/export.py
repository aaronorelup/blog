"""master, MP3, stems and the cue file the page and film run on."""
import json,sys,subprocess,os,numpy as np,soundfile as sf,shutil
import score as SC; from mixit import run,SEC,T; from kw.core import *
CUES='cues' in sys.argv
if not CUES: y,S,pre=run('after-you-remaster')
os.makedirs('dist/stems',exist_ok=True)
if not CUES:
    sf.write('dist/after-you-remaster-master.flac',y,SR,subtype='PCM_24'); sf.write('dist/after-you-remaster-master.wav',y,SR,subtype='PCM_24')
    subprocess.run('ffmpeg -v error -y -i dist/after-you-remaster-master.wav -codec:a libmp3lame -b:a 256k -id3v2_version 3 -metadata title="After You" -metadata artist="Aaron Orelup" -metadata album="After You (remaster)" dist/after-you-remaster.mp3',shell=True,check=True)
    g=db(-1.0-20*np.log10(max(np.abs(sum(S.values())).max(),max(np.abs(x).max() for x in S.values()))))
    for k,x in S.items(): sf.write(f'dist/stems/{k}.flac',np.clip(x*g,-1,1),SR,subtype='PCM_24')
G=SC.G; ev=[]
VIS=dict(ep='electric_piano',box='bells',vibes='bells',bell='bells',harp='plucked_strings',pluck='plucked_strings',clav='plucked_strings',pad='string_pad',strings='string_pad',brass='brass',mute='brass',lead='solo_lead',tenor='solo_lead')
def e(part,src,t,d,p,v,**k): ev.append(dict(part=part,src=src,t=round(float(t),4),d=round(float(d),4),**({'p':round(float(p),2)} if p is not None else {}),v=round(float(v),3),**k))
for name,rows in SC.P.items():
    part=VIS.get(name) or ('bass' if name.startswith('bass') else name)
    for t,d,k,v,a in rows: e(part,name,G.sec(t),d*.5,k,v,**({'slide':a['slide_from']} if 'slide_from' in a else {}),**({'bend':a['bend']} if 'bend' in a else {}),**({'ghost':1} if a.get('tech')=='ghost' else {}))
for kit,E in SC.EV:
    for q in E:
        t,pc,v=q[:3]; part='kick' if pc in('kick','tom1','tom2','tom3') else 'snare' if pc in('snare','side','rim','clap','tap') else 'hats'; e(part,pc,t,.1,None,v,band=kit if kit in('red','blue') else '')
for t,a,p in SC.RELAY: e('relay','relay',t,.05,None,a)
for t,d,p,a in SC.DOORS: e('doors','doors',t,d,None,a)
for t,k,v in SC.DING: e('bells','ding',t,1.2,k,v)
W=json.load(open('stems/singer_cues.json'))
for w in W:
    if w['part']!='singer': continue
    n=w['notes']; dry=w['dry']; vow=w['vowels']
    ph=[[round(w['t']+a,3),v] for a,v in vow]
    e('singer',w['word'],w['t'],w['d'],n[0][1],w['g'] if dry else 0,word=w['word'],notes=[[round(w['t']+a,3),p] for a,p in n],mouth=ph,dry=dry)
    for lag,vv in ((.375,.29),(.75,.17)): e('echo',w['word'],w['t']+lag,w['d'],n[0][1],vv,word=w['word'],notes=[[round(w['t']+a+lag,3),p] for a,p in n],mouth=[[round(t+lag,3),v] for t,v in ph])
ev.sort(key=lambda q:(q['t'],q['part'])); ev=[q for q in ev if q['t']<120]
# the tune itself, note by note, with who holds it: the eleven bulbs on the brass arch
OW=dict(brass='red',pluck='blue',box='lift',mute='red',tenor='house',harp='blue')
tn={}
for t,d,i,p in SC.HOOKS: k=round(float(G.sec(t)),3); tn.setdefault((k,i),[round(d*.5,3),set()])[1].add(OW.get(p,'house'))
for s in (2.75,34.75,42.75,54.4,94.75,102.75,110.75,114.0):
    for i,o,d in ((8,0,.42),(9,.5,.22),(10,.735,1.)):
        if s==42.75 and i==10: continue
        tn[(round(s+o,3),i)]=[d,{'singer'}]
for i,s in enumerate((0,3,6,9,12,15)): tn[(round(float(G.sec(4*29+s/4)),3),i)]=[.3,{'house'}]
tune=[dict(t=k[0],i=k[1],d=v[0],who=('both' if {'red','blue'}<=v[1] else sorted(v[1],key=lambda q:['red','blue','singer','lift','house'].index(q))[0])) for k,v in sorted(tn.items())]
C=dict(title='After You',bpm=120,length=120.0,sample_rate=48000,chapters=[dict(name=n,t=t) for n,t in (('The lobby',0),('Breakfast in bed',4),('Power failure',12),('Table for one',20),('Fourth floor',28),('Battle of the bands',36),('Between floors',52),('The skybridge',60),('Penthouse express',76),('Ninth floor',80),('The rooftop',92),('Doors closing',115))],
 key_by_floor={'0':0,'76':0,'80':1,'92':2},scoop=dict(t=107.0,d=.96),tune=tune,events=ev)
json.dump(C,open('dist/after-you-cues.json','w'),separators=(',',':'))
from collections import Counter; print(Counter(q['part'] for q in ev)); print(subprocess.run('ls -la dist dist/stems',shell=True,capture_output=True,text=True).stdout)

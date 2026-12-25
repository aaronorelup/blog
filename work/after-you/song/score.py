"""After You, remaster: the score. 120 BPM, 60 bars, 4/4. Times in beats. Everything the page and film need comes out of here as cues."""
import os; os.environ.setdefault("OPENBLAS_NUM_THREADS","1"); os.environ.setdefault("OMP_NUM_THREADS","2")
import numpy as np
from kw.core import Grid, Note
from kw import drums as D
G=Grid(120,swing=.57)
H=dict(E=[39,55,58,62,65],G=[43,53,58,62,69],A=[44,55,58,60,63],B=[46,53,56,60,63],D=[38,54,60,63,69],C=[36,51,58,62,65],F=[41,51,55,56,60],X=[35,51,54,58,61],Y=[42,52,56,58,61],Z=[37,53,56,60,63],M=[39,54,58,61,65],J=[40,54,56,59,63],Q=[45,55,59,61,64],R=[38,54,57,61,64],S=[43,54,57,59,62],U=[42,52,58,61,67],V=[35,50,54,57,61],K=[46,52,56,59,62])
CH='EG AB EA FG CF BK MX YK AE FD CG FK AE FK EG CA FG BK EG CA FG BK AE CG FK BK __ __ __ _K RS UQ VR SQ XZ YJ FA BK EG CK FG BK AE CG FK BK EG CA FG BK AX YZ FA BK EC FK AB _B EE _B'.split()
def tr(b,half=0):
    if b>=46: return 2
    if b>=40: return 2 if (b==45 and half) else 1
    return 1 if (b==39 and half) else 0
H['P']=[46,50,56,60,67]                                  # Bb13: the turnaround without the sour B natural under the tune
for _b in (5,11,13,17,21,25,41,45,49,55): CH[_b]=CH[_b][0]+'P'
def chord(b,half): c=CH[b][half]; return None if c=='_' else [k+tr(b,half) for k in H[c]]
def root(b,half):
    c=chord(b,half); return c[0] if c else None
P={}                                                     # part -> rows of (beat, dur, pitch, vel, art)
def add(part,rows): P.setdefault(part,[]).extend(rows)
def B(b,s=0): return 4*b+s/4                              # bar, sixteenth -> beat
MAIN=[67,70,74,77,79,77,74,70,72,67,65]; BLUE=[66,70,73,77,78,77,73,70,71,66,65]; REPLY=[72,75,79,82,84,82,79,75,77,74,70]
ST=[0,3,6,9,12,14,16,19,22,26,28]; ALT=[0,3,6,10,13,15,18,21,23,26,28]
SH=[.74,.62,.7,.8,.95,.72,.8,.6,.82,.62,.72]             # how a player leans on the tune: up to the peak, back off, land
HOOKS=[]                                                 # (beat, dur, index 0..10, who): the eleven bulbs
def hook(part,b,mel=MAIN,up=0,v=1.,alt=False,only=None,leg=.92,art=None,t=None,last=3.2):
    s=ALT if alt else ST; o=[]
    for i,k in enumerate(mel):
        if only is not None and i not in only: continue
        e=s[i+1] if i<10 else s[i]+last*4*.8; a=dict(art or {})
        if art is not None and i in (0,4,8): a.setdefault("scoop",1.0 if i==4 else .6)
        HOOKS.append((B(b,s[i]),(e-s[i])/4*leg,i,part))
        o.append((B(b,s[i]),(e-s[i])/4*leg,k+up+(tr(b+int(s[i]//16),int(s[i]%16>=8)) if t is None else t),min(1,SH[i]*v),a))
    add(part,o)
# =============================================================== the electric piano: the same rich chords, played by hands
def ep(b,pat,amp=.6,spread=.0):
    for half in (0,1):
        c=chord(b,half)
        if not c: continue
        for s,d,v in pat[half]:
            for n,k in enumerate(c[1:]): add('ep',[(B(b,s)+n*.012,d,k,amp*v*(1-.05*n),{})])
LONG=([(0,1.7,1)],[(8,1.7,.92)]); PUSH=([(0,.9,1),(6,.3,.62)],[(8,.8,.9),(14,.32,.6)]); SYN=([(0,.5,1),(3,.2,.55),(6,.42,.8)],[(9,.5,.92),(12,.2,.5),(14,.45,.75)])
STAB=([(2,.16,.9),(5,.14,.7)],[(10,.16,.9),(13,.14,.72)])
for b in range(58):
    if b==0: continue
    if b==1: ep(b,([(0,1.5,.85)],[(8,1.2,.45)]),.42)
    elif b<6: ep(b,PUSH,.52)
    elif b<10: ep(b,LONG if b%2==0 else ([(0,1.7,1)],[(8,1.,.9),(13,.5,.5)]),.38)
    elif b<14: ep(b,PUSH if b%2 else LONG,.5)
    elif b<18: ep(b,SYN if b!=17 else LONG,.52)
    elif b<26: ep(b,STAB if b<25 else ([(0,.3,1)],[(8,.3,1)]),.5)
    elif 30<=b<38: ep(b,LONG if b%2==0 else PUSH,.55)
    elif b<40 and b>=38: ep(b,([(s,.2,.7+.02*s) for s in range(0,8,2)],[(s,.2,.75+.02*s) for s in range(8,16,2)]),.6)
    elif 40<=b<46: ep(b,SYN if b%2==0 else PUSH,.62)
    elif 46<=b<50 or 54<=b<56: ep(b,SYN,.72)
    elif b in (50,51): ep(b,LONG,.72)
    elif b==52: ep(b,SYN,.7)
    elif b==53: ep(b,([(0,.9,1)],[]),.8)
    elif b==56: ep(b,LONG,.45)
    elif b==57: ep(b,([],[(8,1.3,.8)]),.38)
FIN=[55,58,62,65,69,76]; add('ep',[(232.2+.03*i,1.6,k,.5,{}) for i,k in enumerate(FIN)])     # the last chord, which never gets to settle
# =============================================================== the bass: a lead instrument
BA={}
def bass(tone,rows): add('bass_'+tone,rows)
def nxt(b): 
    for q in (b+1,b+2):
        if q<60 and root(q,0): return root(q,0)
    return 39
def lo(k,floor=28):
    while k<floor: k+=12
    return k
gh=dict(tech='ghost')
def walk(b,v=.72):                                         # breakfast: upright, two feel with skips
    a,c,n=root(b,0),root(b,1),nxt(b); up=a+7 if b%2 else a+12
    bass('up',[(B(b,0),.9,a,v,{}),(B(b,4),.42,up,v*.8,{}),(B(b,7),.12,a,.4,gh),(B(b,8),.9,c,v*.98,{"slide_from":-1} if b%2 else {}),(B(b,12),.45,c+(3 if b%2 else 7),v*.8,{}),(B(b,14),.4,n+(1 if b%2 else -1),v*.85,{})])
for b in range(2,6): walk(b)
bass('up',[(B(1,8),1.8,46,.55,{"slide_from":-2})])
for b in range(6,10): bass('up',[(B(b,0),2.6 if b%2==0 else 1.7,lo(root(b,0)),.62,{"vib":.12}),(B(b,8),1.6,lo(root(b,1)),.58,{}),]+([(B(b,14),.3,nxt(b)-1,.5,{})] if b%2 else [(B(b,13),.12,40,.35,gh)]))
# table for one: the bass eats alone. bars 12-13 are its solo
for b in (10,11): walk(b,.75)
bass('up',[(48,.7,44,.9,{"slide_from":-5}),(48.75,.22,51,.7,{}),(49,.45,55,.85,{"vib":.15}),(49.5,.2,56,.6,{}),(49.75,.7,58,.95,{"slide_from":-2,"vib":.25}),(50.5,.22,55,.7,{}),(50.75,.22,51,.7,{}),(51,.4,50,.8,{}),(51.5,.4,46,.75,{}),
 (52,.6,41,.95,{"slide_from":-2}),(52.75,.12,41,.4,gh),(53,.22,48,.75,{}),(53.25,.22,51,.75,{}),(53.5,.45,55,.9,{"vib":.2}),(54,.22,52,.7,{}),(54.25,.22,50,.7,{}),(54.5,.22,46,.75,{}),(54.75,.22,44,.7,{}),(55,.4,41,.8,{}),(55.5,.4,38,.85,{"slide_from":-1})])
# fourth floor: the groove wakes up, fingers
def funk(tone,b,k,v=.82):
    a,c,n=root(b,0),root(b,1),nxt(b); L=[
     [(0,.5,a,1,{}),(3,.2,a+12,.8,{}),(5,.1,a,.4,gh),(6,.4,a+7,.8,{}),(8,.42,c,.95,{"slide_from":-2}),(10,.1,c,.4,gh),(11,.22,c+12,.85,{}),(13,.2,c+10,.7,{}),(14,.4,n-1,.85,{})],
     [(0,.35,a,1,{}),(2,.1,a,.45,gh),(3,.2,a+10,.75,{}),(4,.2,a+12,.8,{}),(7,.1,a,.4,gh),(8,.5,c,.95,{}),(11,.2,c+7,.75,{}),(12,.2,c+9,.75,{}),(13,.2,c+10,.8,{}),(14,.2,c+12,.85,{}),(15,.2,n+1,.8,{})],
     [(0,.8,a,1,{"slide_from":-3}),(4,.2,a+7,.7,{}),(6,.2,a+12,.85,{}),(7,.2,a+14,.7,{"tech":"ham"}),(8,.3,c,.95,{}),(10,.2,c+12,.8,{}),(11,.1,c,.4,gh),(12,.45,c+7,.8,{"vib":.2}),(14,.2,n+2,.8,{}),(15,.2,n+1,.8,{})],
     [(0,.35,a,1,{}),(3,.2,a+3,.75,{}),(4,.2,a+4,.75,{"tech":"ham"}),(6,.25,a+7,.8,{}),(8,.2,c+12,.9,{}),(9,.2,c+10,.75,{}),(10,.2,c+7,.75,{}),(11,.2,c+5,.7,{}),(12,.2,c+3,.75,{}),(13,.2,c,.8,{}),(14,.45,n-2,.9,{"slide_from":-2})]][k%4]
    bass(tone,[(B(b,s),d,q,v*w,dict(x)) for s,d,q,w,x in L])
bass('fing',[(B(14,0),1.5,39,.7,{"slide_from":-5}),(B(14,8),1.2,43,.68,{}),(B(14,14),.4,37,.6,{})]); funk('fing',15,0,.7); funk('fing',16,1,.74); funk('fing',17,3,.78)
# battle of the bands
R_=[(18,0,16),(20,8,16),(21,0,6),(21,12,16),(22,0,8),(23,0,4),(23,8,12)]; L_=[(19,0,16),(20,0,8),(22,8,16),(23,4,8),(23,12,16)]
def redbass(b,s0,s1):
    a=root(b,0) if s0<8 else root(b,1); a=a-12 if a-12>=28 else a
    pat=[(0,.7,0,1,{"growl":.7}),(3,.16,0,.6,gh),(4,.3,12,.95,{"tech":"pop"}),(6,.4,3,.85,{}),(8,.6,0 if s1>8 else 0,.98,{"growl":.6}),(11,.2,10,.8,{"tech":"pop"}),(12,.35,12,.95,{"tech":"pop"}),(14,.4,7,.85,{"slide_from":-2})]
    bass('slap',[(B(b,s),d,(a if s<8 or s0>=8 else (root(b,1)-12 if root(b,1)-12>=28 else root(b,1)))+q,.95*w,dict(x)) for s,d,q,w,x in pat if s0<=s<s1])
def blubass(b,s0,s1):
    o=[]
    for s in range(s0,s1,2):
        a=root(b,0) if s<8 else root(b,1); o+=[(B(b,s),.2,a+(12 if s%4 else 0),.82,{}),(B(b,s+1),.1,a+(12 if s%4 else 0),.5,gh if s%8==2 else {})]
    bass('fing',o)
for r in R_: redbass(*r)
for l in L_: blubass(*l)
for i,k in enumerate([31,34,38,41,43,41,38,34,36,31,29]): bass('slap' if i%2==0 else 'fing',[(B(24,ST[i]),.3,k+(0 if k>=28 else 12),.95,{"tech":"pop"} if i%2==0 else {})])
bass('slap',[(B(25,12.0),.3,34,1,{"growl":.4})])
# between floors: the lift is stuck and the bass takes the tune, alone in the shaft
bass('solo',[(104.4,1.3,39,.75,{"slide_from":-12,"vib":.2}),(105.75,.35,43,.6,{}),(106.25,.35,46,.66,{}),(106.75,.8,50,.8,{"slide_from":-2,"vib":.25}),(107.6,.3,53,.66,{}),(108,1.7,55,.9,{"slide_from":-2,"vib":.35,"vib_delay":.4}),(110,.4,53,.66,{}),(110.5,.4,50,.62,{}),(111,.35,46,.6,{}),(111.4,.9,48,.75,{"slide_from":-1,"vib":.2}),
 (112.5,.35,43,.6,{}),(113,1.4,41,.8,{"slide_from":2,"vib":.25}),(114.8,1.,67,.5,{"tech":"harm"}),(116,.9,34,.85,{}),(117,.3,40,.6,{}),(117.33,.3,41,.64,{}),(117.67,.3,44,.68,{}),(118,.3,46,.72,{}),(118.33,.3,47,.75,{}),(118.67,.3,49,.78,{}),(119,.45,52,.85,{}),(119.5,.45,49,.85,{"slide_from":-1})])
# skybridge: long singing notes and high answers
SK=[(30,[(0,1.4,38,.85,{"slide_from":-12}),(6,.4,45,.6,{}),(8,1.2,43,.8,{}),(13,.2,50,.6,{}),(14,.4,54,.72,{"vib":.2})]),(31,[(0,1.2,42,.85,{}),(5,.3,49,.6,{}),(7,.2,52,.6,{}),(8,.9,45,.8,{"slide_from":-2}),(12,.3,52,.65,{}),(14,.4,57,.75,{"slide_from":-2,"vib":.25})]),
 (32,[(0,1.4,35,.88,{}),(6,.4,42,.6,{}),(8,1.2,38,.8,{}),(13,.3,45,.65,{}),(15,.2,42,.6,{})]),(33,[(0,.9,43,.85,{}),(4,.25,50,.65,{}),(5,.25,54,.7,{}),(6,.45,55,.75,{"vib":.2}),(8,.9,45,.82,{}),(12,.25,49,.7,{}),(13,.25,45,.65,{}),(14,.45,34,.8,{"slide_from":3})]),
 (34,[(0,1.5,35,.9,{"slide_from":-2}),(6,.4,47,.66,{"slide_from":-2}),(8,1.3,37,.85,{}),(14,.4,44,.7,{})]),(35,[(0,1.2,42,.88,{}),(5,.25,49,.66,{}),(6,.4,52,.72,{}),(8,1.,40,.85,{"slide_from":-2}),(12,.3,47,.7,{}),(14,.4,42,.78,{})]),
 (36,[(0,.9,41,.9,{}),(4,.25,48,.7,{}),(6,.4,51,.76,{"vib":.2}),(8,.9,44,.86,{}),(12,.25,51,.72,{}),(14,.4,45,.8,{})]),(37,[(0,.7,46,.92,{}),(3,.2,58,.72,{}),(4,.2,56,.7,{}),(5,.2,53,.7,{}),(6,.4,51,.74,{}),(8,.2,50,.78,{}),(9,.2,49,.78,{}),(10,.2,47,.8,{}),(11,.2,46,.8,{}),(12,.2,44,.82,{}),(13,.2,43,.84,{}),(14,.2,41,.88,{}),(15,.2,40,.9,{})])]
for b,r in SK: bass('solo',[(B(b,s),d,k,v,x) for s,d,k,v,x in r])
bass('fing',[(B(38,s),.4,39+12*(s%4==2),.82,{}) for s in range(0,8,2)]+[(B(38,s),.4,43+12*(s%4==2),.84,{}) for s in range(8,16,2)]+[(B(39,s),.21,36+(s//2)*2,.86+.01*s,{}) for s in range(0,8)]+[(B(39,s),.21,47+(12 if s%2 else 0),.95,{}) for s in range(8,14)])
for i,b in enumerate(range(40,46)): funk('fing',b,i,.9)
for i,b in enumerate((46,47,48,49)): funk('fing',b,(i+2)%4,.98)
bass('fing',[(B(50,0),1.4,46,.95,{"slide_from":-5}),(B(50,6),.4,53,.75,{}),(B(50,8),1.2,37,.95,{}),(B(50,14),.4,43,.8,{}),(B(51,0),1.2,44,.95,{}),(B(51,5),.25,51,.75,{}),(B(51,6),.4,54,.8,{}),(B(51,8),1.,39,.95,{}),(B(51,12),.25,46,.8,{}),(B(51,13),.25,51,.8,{}),(B(51,14),.4,42,.85,{})])
funk('fing',52,1,.98)
bass('fing',[(B(53,0),.9,48,1,{}),(B(53,4),.2,60,.85,{}),(B(53,5),.2,58,.85,{}),(B(53,6),.2,55,.85,{})])
# 1:47, the big scoop: an octave dive with nobody else in the room
SCOOP=(214.0,1.92); add('bass_scoop',[(214.0,1.92,60,1,{"bend":[(0,0),(.32,0),(.62,-5.5),(.84,-12),(1,-12.6)],"growl":.35})])
funk('fing',54,2,1); funk('fing',55,3,1)
bass('fing',[(B(56,0),1.6,46,.72,{}),(B(56,8),1.5,48,.66,{"slide_from":-2}),(B(57,8),1.2,36,.6,{"vib":.2})])
# =============================================================== the tune: who carries it on each floor
E8=range(0,8)                                             # after you: the band leaves the last three notes to her
hook('box',0,up=12,v=.9,t=0,only=E8)
hook('harp',2,v=.95,alt=True); hook('harp',2,up=-12,v=.55,alt=True,only=(0,2,4,6,8,10)); hook('vibes',4,REPLY,v=.85)
hook('lead',6,BLUE,v=.62,art={}); hook('mute',8,[60,63,67,70,72,70,68,63,67,66,60],up=12,v=.7,alt=True,art={})
hook('tenor',10,MAIN,up=-12,v=.72,art={}); hook('vibes',12,[68,72,75,79,80,79,75,72,70,68,67],v=.6,alt=True,only=(1,3,4,6,8,10))
hook('bell',16,MAIN,up=12,v=.7,only=E8); hook('vibes',16,MAIN,v=.72,only=E8)
# battle. red = brass, hard left; blue = plucked strings and clavinet, hard right
def red(rows): add('brass',rows)
def blue(rows): add('pluck',rows); add('clav',[(t,d*.7,k-12,v*.9,{}) for t,d,k,v,a in rows])
def rh(b,mel,idx,v=1.,dbl=True,fall=None):
    o=[]
    for i in idx:
        s=ST[i]; e=ST[i+1] if i<10 else 33; a={"scoop":1.5} if i in (0,4) else {}
        if i==fall: a["fall"]=10; a["fall_time"]=.5
        HOOKS.append((B(b,s),(e-s)/4,i,'brass'))
        o.append((B(b,s),(e-s)/4*(.72 if i!=fall else .9),mel[i]-(0 if mel[i]<82 else 12),min(1,.98*v),a))
    red(o)
def bl(b,mel,idx,v=.9):
    o=[]
    for i in idx:
        s=ST[i]; e=ST[i+1] if i<10 else 32; n=max(1,int(e-s)) 
        HOOKS.append((B(b,s),(e-s)/4,i,'pluck'))
        for q in range(n): o.append((B(b,s+q),.2,mel[i]+(12 if mel[i]<72 else 0)+(12 if q==1 and n>2 else 0),v*(1 if q==0 else .62),{}))
    blue(o)
def rstab(b,ss,v=.95,fall=False):
    for s in ss:
        c=chord(b,0 if s<8 else 1); red([(B(b,s),.18 if not fall else .8,k+(12 if k<58 else 0),v,{"fall":8} if fall else {}) for k in c[1:]])
rh(18,MAIN,range(0,6)); bl(18,MAIN,range(6,11))                      # red states it, blue finishes the sentence
bl(20,REPLY,range(0,3)); rstab(20,(8,11,14)); rh(20,[k-12 for k in REPLY],(6,7),fall=7); rstab(21,(12,),1,True)   # blue starts, red cuts in; the singer tries and is cut off
rh(22,MAIN,(0,1,2)); bl(22,MAIN,(3,4,5)); rh(22,MAIN,(6,),1); bl(22,MAIN,(7,)); rh(22,MAIN,(8,),1); bl(22,MAIN,(9,10))
for i in range(11): (rh if i%2==0 else bl)(24,MAIN if i<8 else [k+0 for k in MAIN],(i,))             # note against note
bl(24,MAIN,range(8,10)); rh(24,[k-12 for k in MAIN],range(6,10)); rstab(25,(12,),1); bl(24,[k for k in MAIN],(10,),1)
add('pluck',[(B(29,s),.3,MAIN[i],.42+.06*i,{}) for i,s in enumerate((0,3,6,9,12,15))])               # someone picks the tune up off the shaft floor
# skybridge: breathy solo line, from the original's slides, with a real answer every second bar
LD=[(30,[(1,2.2,76,.7,{"scoop":2,"vib":.25}),(11,.9,71,.66,{"scoop":1})]),(31,[(1,1.3,79,.8,{"scoop":2,"vib":.25}),(7,.4,78,.6,{}),(9,.4,76,.62,{}),(11,1.1,73,.7,{"vib":.2})]),(32,[(1,2.2,73,.7,{"scoop":2,"vib":.25}),(11,.4,76,.62,{}),(13,.7,78,.7,{"scoop":1})]),(33,[(1,1.1,74,.72,{"scoop":1}),(6,.4,76,.66,{}),(8,.4,78,.7,{}),(10,.4,79,.74,{}),(12,.95,81,.86,{"scoop":1,"vib":.3})]),
 (34,[(1,2.2,78,.8,{"scoop":2,"vib":.3}),(11,.4,77,.68,{}),(13,.7,75,.7,{})]),(35,[(1,1.4,80,.84,{"scoop":2,"vib":.3}),(7,.45,78,.7,{}),(9,.4,75,.7,{}),(11,1.1,71,.76,{"vib":.25})]),(36,[(0,.7,72,.74,{}),(3,.45,75,.76,{}),(5,.45,79,.82,{}),(7,.7,80,.88,{"scoop":1}),(10,.45,82,.9,{}),(12,.9,84,.95,{"scoop":2,"vib":.3})]),(37,[(0,1.4,82,.92,{"vib":.3}),(6,.4,80,.8,{}),(8,.4,79,.8,{}),(10,.4,77,.78,{}),(12,.8,75,.78,{"fall":3})])]
for b,r in LD: add('lead',[(B(b,s),d,k,v,x) for s,d,k,v,x in r])
hook('vibes',33,MAIN,only=(),v=.5)
# express: both bands squeezed into one lift, running up the same stairs
for i,(s,k) in enumerate(zip(range(0,32,2),[67,70,74,77,70,74,77,82,74,77,79,82,78,82,84,87])):
    (red if i%4<2 else blue)([(B(38,s),.4,k,.62+.022*i,{})])
# ninth
hook('bell',40,MAIN,up=12,v=.8,alt=True); hook('vibes',40,MAIN,v=.85,alt=True)
add('pluck',[(B(b,s),.2,chord(b,0 if s<8 else 1)[2+(s//3)%3]+12,.6 if s%8 else .75,{}) for b in range(40,46) for s in (2,5,10,13)])
for b in (42,43): red([(B(b,s),.2,k+(12 if k<58 else 0),.72,{}) for s in (11,14) for k in chord(b,1)[1:]])
hook('brass',44,[k-12 for k in REPLY],v=.98,art={},leg=.8); hook('vibes',44,REPLY,v=.6,only=(0,2,4,6,8,10))
# rooftop: both bands, at last, playing the same tune
hook('brass',46,MAIN,v=1,art={},leg=.86,only=E8); hook('bell',46,MAIN,up=12,v=.95,only=E8); hook('vibes',46,MAIN,v=.9,only=E8); hook('strings',46,MAIN,up=12,v=.8,art={},only=E8)
hook('brass',48,[k-12 for k in REPLY],v=1,art={},leg=.84); hook('strings',48,REPLY,v=.88,art={}); hook('bell',48,REPLY,v=.8,only=(0,3,4,6,8,10))
hook('lead',50,BLUE,up=12,v=.82,art={},only=E8); hook('strings',50,BLUE,v=.6,art={},only=E8)
hook('bell',52,MAIN,up=12,v=.85,only=range(0,6)); hook('vibes',52,MAIN,v=.85,only=range(0,6)); rstab(52,(6,14),.85); rstab(53,(0,),1); red([(B(53,3),.18,k,1,{}) for k in (60,65,70,74)]+[(B(53,6),.2,k,1,{}) for k in (62,65,70,77)])
hook('brass',54,MAIN,v=1,art={},leg=.86,only=E8); hook('bell',54,MAIN,up=12,v=1,only=E8); hook('vibes',54,MAIN,v=1,only=E8); hook('strings',54,MAIN,up=12,v=.95,art={},only=E8); hook('pluck',54,MAIN,up=12,v=.8,only=E8)
add('pluck',[(B(b,s),.2,chord(b,0 if s<8 else 1)[2+(s//3)%3]+12,.68,{}) for b in (46,47,48,49,52,54,55) for s in (2,5,10,13)])
# the strings' own line under the roof: runs into the downbeats and one long descending answer
def run(b,s0,top,v=.8): add('strings',[(B(b,s0+i),.24,top-[9,7,5,4,2,0][::-1][5-i] if False else k,v*(.7+.05*i),{}) for i,k in enumerate(top)])
run(45,10,[71,72,74,76,77,79]); run(53,0,[],1); run(49,10,[72,74,76,77,79,81])
add('strings',[(B(54,16+12+s),.24,k,.8,{}) for s,k in ((0,81),(1,79),(2,77),(3,76))])
add('bell',[(B(57,7.6),1,72+12,.55,{}),(B(57,9.7),1.4,76+12,.5,{})])
# =============================================================== string pad (curtains)
def pad(b0,b1,v,parts=(2,3,4),up=0,swell=None):
    for b in range(b0,b1):
        for h in (0,1):
            c=chord(b,h)
            if c: add('pad',[(B(b,8*h),2.05,c[i]+up,v,{"dyn":swell} if swell else {}) for i in parts]+[(B(b,8*h),2.05,c[1],v*.9,{})])
pad(8,10,.3); pad(14,18,.42); pad(30,38,.6,up=0); pad(34,38,.45,(3,4),12); pad(40,46,.5); pad(46,53,.62); pad(50,52,.6,(2,3,4),12); pad(54,57,.6)
add('pad',[(232.2,1.7,k,.5,{}) for k in FIN[:5]])
# =============================================================== drums, relays, doors
EV=[]                                                       # (kit, events)
def gr(kit,b,pat,bars=1,**k): EV.append((kit,D.groove(G,pat,at_beat=4*b,bars=bars,**k)))
def st(kit,b,s,piece,at=0,**k): EV.append((kit,D.steps(G,s,piece,at_beat=4*b+at,**k)))
for b in range(2,6): gr('brush',b,{"kick":"6.....4...5....." if b%2 else "6.........5.....","tap":"..4.7.4...4.7.44","rim":"....6.....3.6...","hat":"....3.......3..."})
st('brush',5,"....56789",'tap',at=2)
for b in range(6,10): gr('brush',b,{"kick":"7..4............" if b%2 else "7..4......3.....","rim":"............5..." if b%2 else "................"})
for b in range(10,14): gr('brush',b,{"kick":"6.........5.....","tap":"..5.7.4...5.7.45","ride":"5...4..45...4..4","rim":"....4.......4..."})
for b in range(14,16): gr('funk',b,{"kick":"X.........x.....","rim":"....x.......x...","hat":"7...5...7...5.4."})
for b in range(16,18): gr('funk',b,{"kick":"X.....x...x.....","rim":"....x..3....x.3.","hat":"7.5.6.5.7.5.6.54"})
st('funk',17,"..4567",'snare',at=2.5); st('funk',17,"..xX",'tom2',at=3)
REDK={"kick":"X..x..X...X..x..","snare":"....X.......X..o","tom3":"X.....x.X.....x.","tamb":"....X.......X..."}; BLUK={"kick":"X...X...X...X...","clap":"....x.......x...","hat":"x.7.x.7.x.7.x.7.","ohat":"..x...x...x...x.","snare":"....7..3....7.3."}
def cut(p,s0,s1): return {k:''.join(c if s0<=i<s1 else '.' for i,c in enumerate(v)) for k,v in p.items()}
RD,BD=[],[]
for b,a,z in R_: RD+=D.groove(G,cut(REDK,a,z),at_beat=4*b,bars=1)
for b,a,z in L_: BD+=D.groove(G,cut(BLUK,a,z),at_beat=4*b,bars=1)
for i in range(8): (RD if i%2==0 else BD).extend(D.groove(G,cut(REDK if i%2==0 else BLUK,(2*i)%16,(2*i)%16+2),at_beat=4*24+(2*i)//16*4,bars=1))
for i in range(5): (RD if i%2==0 else BD).extend(D.groove(G,cut({"kick":"X.X.X.X.X.X.....","snare":"..X...X...X....." } if i%2==0 else BLUK,2*i,2*i+2),at_beat=100,bars=1))
RD+=D.steps(G,"XXX",'tom1',at_beat=102.25)+D.steps(G,"X",'kick',at_beat=103)+D.steps(G,"X",'crash',at_beat=72); EV+= [('red',RD),('blue',BD)]
for b in range(30,38):
    gr('brush' if b<34 else 'funk',b,{"kick":"X.........x....." if b%2==0 else "X......x..x.....","rim" if b<34 else "side":"........X.......","ride":"5...4...5...4..4","hat":"....3.......3..."},vel=.6)
st('funk',37,"4567",'snare',at=3)
st('funk',38,"x...x...x.x.x.x.x.x.x.x.xxxxxxxx",'kick',vel=.75)
EV.append(('funk',[(G.sec(152+i*.25 if i<16 else 156+(i-16)*.125),'snare',.3+.022*i) for i in range(0,32)]))
for b in range(40,46): gr('funk',b,{"kick":["X..x..x...x..x..","X.....x..xx....."][b%2],"snare":"....X..o.o..X..o","hat":"x.8.x.8.x.8.x.6.","ohat":"..............x.","tamb":"....x.......x...","clap":"............x..." if b<43 else "....x.......x..."})
st('funk',45,"XxXx",'tom1',at=1.5); st('funk',45,"XxX.",'tom3',at=2.5); st('funk',40,"X",'crash')
for b in list(range(46,50))+[52,54,55]:
    gr('funk',b,{"kick":["X..x..X...x..x..","X..x..x..xX...x."][b%2],"snare":"....X..o.o..X.oo","hat":"x9x8x9x8x9x8x9x8" if b>=54 else "x.9.x.9.x.9.x.9.","ohat":"..x...x...x...x.","tamb":"x.5.X.5.x.5.X.5.","clap":"....X.......X..."})
for b in (46,48,50,54): st('funk',b,"X",'crash')
gr('funk',50,{"kick":"X.........x.....","snare":"........X.......","ride":"X...x...X...x..x","tamb":"........x......."},bars=2)
st('funk',49,"xXxX",'tom1',at=2); st('funk',49,"xXxX",'tom2',at=3); st('funk',51,"xxXX",'tom2',at=3)
st('funk',53,"X..X..X.",'kick'); st('funk',53,"X..X..X.",'snare'); st('funk',53,"X",'crash')
st('funk',55,"xxxxXXXX",'snare',at=2); st('funk',55,"X.X.",'tom3',at=3)
st('funk',56,"X",'crash',vel=.6); gr('brush',56,{"kick":"6.........4.....","tap":"..4.6.4...4.6..."})
RELAY=[]                                                    # the floor selector: it ticks all the way up, and it is loud when the lift is stuck
for b in range(2,58):
    if b in(53,): continue
    for i in ([0,3,7,8,11,14] if 26<=b<30 or b<18 else [3,7,11,14]): RELAY.append((G.sec(B(b,i)),(.9 if 26<=b<30 else .32)*(.68 if i%8 else 1),-.5 if i%2 else .43))
RELAY+=[(117.29,.9,-.19),(117.39,.7,.2)]
DOORS=[(2*b+1.5,.46,.34 if b%2 else -.34,.35) for b in range(3,56,2) if not 26<=b<30 and b!=53]+[(2*b+1.5,.7,.3 if b%2 else -.3,.8) for b in range(26,30)]+[(3.55,.9,0,.6),(51.55,1.3,0,1.),(59.3,.7,0,.7),(75.6,.6,0,.5),(91.6,.6,0,.5),(115.3,1.98,0,1.)]

DING=[(4,86,.4),(12,81,.34),(20,84,.34),(28,84,.4),(60,86,.42),(76,86,.45),(80,87,.45),(92,88,.6),(118.62,88,.75)]
# small things for the second listen: finger cymbals, a triangle that answers the tune, and one piano chord played backwards into each new place
for b in range(4,56):
    if b in (24,25,26,27,28,29,38,39,53): continue
    if b%4==1: st('funk',b,"x..",'triangle',at=3.5,vel=.45)
    if b%4==3 and b>13: st('funk',b,"x.",'triangle_mute',at=1.75,vel=.5)
for b in (15,17,41,43,45,47,49,55): st('funk',b,".x.x.x.x.x.x.x.x",'shaker',vel=.4 if b<20 else .6)
BACK=[(28.0,14,.9),(60.0,30,1.),(80.0,40,.7),(92.0,46,1.)]

# =============================================================== 0:36 to 1:00 is the original song again, note for note (Aaron, 25 Dec 2026)
import json as _j
_g=np.arange(70,122,.005); _s=np.array([G.sec(q) for q in _g]); beat=lambda t: float(np.interp(t,_s,_g))
A0,A1=71.9,119.9; mid=lambda q: A0<=q<A1
for _k in list(P): P[_k]=[r for r in P[_k] if not mid(r[0])]
HOOKS[:]=[h for h in HOOKS if not mid(h[0])]
EV[:]=[(k,[e for e in z if not 35.9<=e[0]<59.95]) for k,z in EV]
OC=[c for c in _j.load(open('orig/cues.json')) if 35.9<=c['t']<59.95]; OEV=[]
for c in OC:
    p,t,v=c['part'],c['t'],c['v']; b=beat(t); d=c['d']*2
    if p=='n0': add('ep',[(b,max(d,.3),c['p'],min(.8,.34+v*8),{})])
    elif p=='n1' and v>.03: add('vibes',[(b,d,c['p'],min(.9,.35+v*5),{})])
    elif p=='n2': add('bass_fing',[(b,max(d,.36),c['p'],min(.95,.5+v*2.3),{"slide_from":-1} if c['slide'] else {})])
    elif p=='n3': add('pluck',[(b,d,c['p'],min(.95,.3+v*6.5),{})])
    elif p=='n5': add('brass',[(b,max(d*1.15,.24),c['p'],min(.98,.32+v*6),{"scoop":.4} if v>.08 else {})])
    elif p=='hk': OEV.append((t,'kick',.92))
    elif p=='hs': OEV.append((t,'snare',.9 if v>.1 else .32))
    elif p=='hh': OEV.append((t,'hat',min(.8,v*10)))
OEV+=[(G.sec(B(b,14)),'ohat',.42) for b in (19,21,23)]+[(G.sec(B(21,s)),'snare',.45+.08*i) for i,s in enumerate((13,14,15))]+[(G.sec(B(25,s)),'tom2' if i<2 else 'tom3',.6+.07*i) for i,s in enumerate((12,13,14,15))]+[(36.0,'crash',.6),(44.0,'crash',.5)]
EV.append(('funk',sorted(OEV)))
_main,_rep=range(11),None
for bar,al,who in ((18,0,'vibes'),(20,1,'pluck'),(22,0,'brass'),(24,1,'vibes')):
    s=ALT if al else ST
    for i in range(11): HOOKS.append((B(bar,s[i]),((s[i+1] if i<10 else 32)-s[i])/4*.9,i,who))
RELAY=[(t,a,p) for t,a,p in RELAY if not 35.9<=t<51.95]+[(c['t'],c['v']*4.6,c['pan']) for c in OC if c['part']=='hr' and c['t']<51.95]
DOORS=[q for q in DOORS if not (35.9<=q[0]<59.95 and q[1]>=.7 and q[0]<52)]
DING.append((36,84,.42)); DING.append((52,81,.4))
BACK.append((36.0,18,.8))

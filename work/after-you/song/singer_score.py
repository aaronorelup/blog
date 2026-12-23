import json
# floors climb after the skybridge: D (skybridge) > Eb (express) > E (ninth) > F (rooftop)
AY=[60,55,53]
S=[]
def ay(s,tr=0,hold=1.0,oct=0,**o): S.append(["afteryou",s,[x+tr+oct for x in AY],hold,o])
ay(2.75,0,1.15,g=.8)                                   # lobby: the only clean one for a long time
S.append(["floor",28.27,65]); S.append(["four",30.36,62])
ay(34.75,0,.95)                                         # she lets the bands in
ay(42.75,0,.3,cut=1,g=1.05)                             # battle: they take the last word from her
ay(54.4,0,1.0,oct=0,dry=0,echo=2.6)                     # stuck between floors: only the shaft answers
for b in (30,34):                                       # skybridge oohs, as written
    a,c=(61,64) if b==30 else (63,66); d,e=(59,57) if b==30 else (61,58)
    S.append(["sing",2*b+.69,1.42,[[0,a],[.35,c]],[[0,"oo"],[.68,"aw"],[1.42,"oo"]],{"glide":.22,"word":"ooh","echo":.35}])
    S.append(["sing",2*b+2.25,1.34,[[0,d],[.35,e]],[[0,"aw"],[.98,"uh"],[1.34,"oo"]],{"glide":.22,"word":"ooh"}])
S.append(["floor",76.18,67]); S.append(["nine",78.32,67])
S.append(["higher",84.27,68,71,{"echo":.4}]); S.append(["higher",86.13,66,69])
for s in (94.75,102.75,110.75):                         # rooftop: she gets the whole line, then a choir of herself
    h=1.35
    ay(s,2,h,g=1.1)
    if s>95:
        lo_,hi_=([65,62,58],[70,65,62]) if s<110 else ([66-1,64,60],[69,67,64])
        S.append(["afteryou",s+.006,lo_,h,{"g":.5,"pan":-.62,"echo":0,"det":.05}])
        S.append(["afteryou",s-.007,hi_,h,{"g":.42,"pan":.62,"echo":0,"det":-.06}])
    if s>110: S.append(["afteryou",s+.011,[74,69,67],h,{"g":.4,"pan":.2,"echo":.6,"det":.04}])
S.append(["floor",112.4,67,{"g":.9}])
ay(114.0,2,.62,g=.62)                                   # to the one last guest
json.dump(S,open('singer_score.json','w'))

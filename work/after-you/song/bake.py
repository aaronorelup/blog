import json,subprocess,re,numpy as np,soxr,words
src=open('singer.js').read()
base=json.load(open('singer_score.json'))
V=[("ae","ah",.27,.29,.175,.34),("ae","ae",.33,.35,.13,.34),("ae","ae",.33,.35,.13,.18),("ah","ah",.33,.35,.13,.22),("ae","ae",.36,.375,.11,.12)]
# variants are written as raw js calls
js=src[:src.index("const SC=")]; tail=src[src.index("// the original chamber"):]
calls=""; T=[]; t=1.0
def AY(n,fr,ve,extra,w):
    global calls,t
    calls+=f"""{{const s={t},n=[{n[0]},{n[1]},{n[2]}],D=1.75;cons(s+{ve+.02},'f',.3,.14);cons(s+.478,'t',.5,.075);
sing(s,D,[[0,n[0]],[.44,n[1]],[.735,n[2]]],[[0,'ae'],[{ve-.03},'ae'],[.4,'uh'],[.5,'er'],[.67,'er'],[.735,'y'],[.79,'y'],[.93,'oo'],[D,'oo']],{{att:40,echo:0,glide:.03,from:{fr},{extra}amp:[[0,1.4],[{ve-.03},1.4],[{ve+.03},.0],[.505,0],[.53,1],[.69,.85],[.75,.8],[.86,1.05],[D,.9]]}})}}\n"""
    T.append((t-.3,t+2.1,'after you '+w)); t+=3

F="[[0,'uh'],[.035,'l'],[.13,'l'],[.17,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']]"
def ph(name,k,k2,sp,v,pre,fr,gl,c,n='l',lv=.9,D=1.25,att=60):
    global calls,t
    calls+=f"lev.{n}={lv};{c.replace('T',str(t))}sing({t},{D},[[0,{k}],[{sp},{k2}]],{v},{{glide:{gl},echo:0,att:{att},from:{fr}}})\n"; T.append((t-.4,t+1.9,name)); t+=3

f="cons(T-.14,'f',.42,.15);"
ph('floor A',65,63,.55,"[[0,'l'],[.12,'l'],[.15,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']]",0,0,.16,f)
ph('floor B',65,63,.55,"[[0,'uh'],[.03,'l'],[.14,'l'],[.17,'aw'],[.74,'aw'],[1.02,'er'],[1.25,'er']]",0,-4,.12,f)
ph('nine A',64,67,.5,"[[0,'n'],[.16,'n'],[.18,'ah'],[.55,'ah'],[.85,'ih'],[.95,'ih'],[1.0,'n'],[1.5,'n']]",0,0,.18,'','n',.9,1.5,14)
ph('nine B',64,67,.5,"[[0,'n'],[.2,'n'],[.22,'ah'],[.6,'ah'],[.9,'i'],[1.0,'i'],[1.05,'n'],[1.5,'n']]",0,-7,.12,'','n',1.3,1.5,14)
ph('higher A',66,69,.5,"[[0,'ah'],[.22,'ah'],[.48,'i'],[.54,'ih'],[.66,'er'],[1.38,'er']]",0,-5,.12,"cons(T-.19,'h',1.1,.21);",'l',.8,1.38,30)
ph('higher B',66,69,.5,"[[0,'ah'],[.22,'ah'],[.44,'ih'],[.6,'er'],[1.38,'er']]",0,0,.1,"cons(T-.19,'h',1.1,.21);",'l',.8,1.38,30)
open('bake.js','w').write(js+calls+tail.replace("stems/vox_","out/bk_").replace("stems/singer_cues","out/bk_cues"))
subprocess.run(['node','bake.js'],check=True)
ld=lambda n:np.fromfile(f'out/bk_{n}.f32','<f4').reshape(-1,2)
x=ld('dry')+ld('cons')+ld('room')*.2; y=soxr.resample(x,28000,16000).mean(1); y/=np.abs(y).max()*1.1
words.score(y,T)

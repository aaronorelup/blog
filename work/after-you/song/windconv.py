import glob,os,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
V='/home/claude/src/VSCO-2-CE/VSCO-2-CE-master/'; O='instruments/winds/'
J=[]
def a(src,dst,kind):
    for f in glob.glob(V+src+'/*.wav'): J.append((f,f"{O}{dst}/{kind}__{os.path.basename(f)[:-4].replace('#','s').replace(' ','')}.flac"))
a('Brass/Trumpet/sus','trumpet','sus');a('Brass/Trumpet/stac','trumpet','stac');a('Brass/Tenor Trombone/sus','trombone','sus');a('Brass/Tenor Trombone/stac','trombone','stac');a('Brass/Tuba/sus','tuba','sus');a('Brass/Tuba/stac','tuba','stac')
a('Woodwinds/Flute/susvib','flute','susvib');a('Woodwinds/Flute/expvib','flute','expvib');a('Woodwinds/Flute/susNV','flute','susNV')
for s,d in (('Cello Section','vcsec'),('Viola Section','vlasec'),('Violin Section','vlnsec')):
    for k,ks in (('susvib',('susvib','susVib')),('spic',('spic','Spic')),('trem',('trem','Trem')),('pizz',('pizz','Pizz','pizzT'))):
        for q in ks: a(f'Strings/{s}/{q}',d,k)
a('Strings/Solo Violin/Arco Vib','violin','arcovib'); a('Strings/Solo Violin/spic','violin','spic')
for f in glob.glob('/home/claude/src/karoryfer.weresax/*/Samples/alto/*.wav'): J.append((f,O+'alto/'+os.path.basename(f)[:-4]+'.flac'))
for f in glob.glob('/home/claude/src/sso/*/Sonatina Symphonic Orchestra/Samples/1st Violins/*.wav'): J.append((f,O+'ssovln/'+os.path.basename(f)[:-4].replace('#','s')+'.flac'))
def c(j):
    if os.path.exists(j[1]): return 0
    os.makedirs(os.path.dirname(j[1]),exist_ok=True); x,r=sf.read(j[0],always_2d=True); sf.write(j[1],x,r,subtype='PCM_24'); return 1
with ThreadPoolExecutor(2) as ex: print(sum(ex.map(c,J)),len(J))

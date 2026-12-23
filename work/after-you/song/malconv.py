import glob,os,soundfile as sf
from concurrent.futures import ThreadPoolExecutor
V='/home/claude/src/VCSL/VCSL-master/'; O='instruments/mallets/'; J=[]
def a(src,dst):
    fs=glob.glob(V+src+'/**/*.wav',recursive=True)
    for f in fs: J.append((f,O+dst+'/'+os.path.basename(f)[:-4]+'.flac'))
    print(dst,len(fs),[os.path.basename(f) for f in fs[:2]])
I='Idiophones/Struck Idiophones/'
for q in ('Soft Mallets','Hard Mallets','Bowed'): a(I+'Vibraphone/'+q,'Vibraphone/'+q)
a(I+'Marimba','Marimba'); a(I+'Glockenspiel','Glockenspiel'); a('Chordophones/Composite Chordophones/Concert Harp','harp')
for f in glob.glob(V+'Aerophones/**/*NV*.wav',recursive=True):
    if 'enor' in f and 'ax' in f: J.append((f,'instruments/winds/tenor/'+os.path.basename(f)[:-4]+'.flac'))
print('tenor',sum('winds/tenor' in j[1] for j in J),[j[1] for j in J if 'tenor' in j[1]][:2])
def c(j):
    os.makedirs(os.path.dirname(j[1]),exist_ok=True); x,r=sf.read(j[0],always_2d=True); sf.write(j[1],x,r,subtype='PCM_24')
with ThreadPoolExecutor(2) as ex: list(ex.map(c,J))

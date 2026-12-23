import numpy as np,soxr,soundfile as sf,sys,logging,warnings; warnings.filterwarnings('ignore')
def ld(n): return np.fromfile(f'stems/vox_{n}.f32','<f4').reshape(-1,2)
def score(y16,tests,size='small.en'):
    from faster_whisper import WhisperModel
    m=WhisperModel(size,device='cpu',compute_type='int8',cpu_threads=2)
    for a,b,w in tests:
        o=[]
        for pad in (.3,.8):
            z=np.zeros(int(16000*pad),'f4'); s,_=m.transcribe(np.concatenate([z,y16[int(a*16000):int(b*16000)].astype('f4'),z]),beam_size=5,condition_on_previous_text=False,without_timestamps=True); o.append(' '.join(q.text.strip() for q in s))
        print(f'{a:6.1f} want: {w:26s} heard: {o}')
T=((2.4,5,'after you'),(27.9,29.8,'floor'),(27.9,32.2,'floor four'),(34.4,37,'after you'),(75.8,80.2,'floor nine'),(83.9,87.9,'higher higher'),(94.4,97,'after you'),(102.4,105.2,'after you'),(110.4,115.8,'after you / floor / after you'))
if __name__=='__main__':
    x=ld('dry')+ld('cons')+ld('room')*.35; y=soxr.resample(x,28000,16000).mean(1); y/=np.abs(y).max()*1.1; sf.write('out/vox16.wav',y,16000); score(y,T)

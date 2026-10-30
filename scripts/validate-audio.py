from pathlib import Path
import wave,json,numpy as np
report={}
for p in Path('public/audio').glob('*.wav'):
 with wave.open(str(p)) as w:
  assert w.getnchannels()==1 and w.getsampwidth()==2
  sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float)/32768
 blocks=x[:len(x)//240*240].reshape(-1,240)
 report[p.stem]={'duration':len(x)/sr,'peakDbFS':round(float(20*np.log10(max(abs(x).max(),1e-9))),2),'rmsDbFS':round(float(20*np.log10(max(np.sqrt(np.mean(x*x)),1e-9))),2),'loopBoundaryJump':round(float(abs(x[-1]-x[0])),6),'clippedSamples':int(sum(abs(x)>=.999)),'nonSilentBlocks':int(sum(np.sqrt(np.mean(blocks**2,axis=1))>.0001))}
 assert report[p.stem]['clippedSamples']==0 and max(abs(x))>.005
Path('docs/audio/signal-validation.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps(report,indent=2))

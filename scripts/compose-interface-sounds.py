from pathlib import Path
import numpy as np,wave
rng=np.random.default_rng(2066); R=24000
# Short wood, steel, glass and air resonances. No musical piano notes.
for name,f,d in [('hover',1450,.045),('select',630,.11),('tab',440,.2),('settings',120,.32),('reveal',220,.65),('confirm',310,.45),('transition',95,1.2),('feed',80,.27),('bridge',150,.35),('cover',60,.5),('lens',900,.38),('click',250,.12)]:
 t=np.arange(int(R*d))/R;noise=rng.normal(0,1,len(t));body=sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*(8+i*7)/d)*(.18/(i+1)) for i,r in enumerate([1,1.71,3.43,5.19]))
 body+=np.convolve(noise,np.ones(12)/12,'same')*.15*np.exp(-t*5/d)
 body*=np.minimum(t/.002,1)*np.minimum((d-t)/.015,1)
 if name=='hover':body*=.22
 if name=='transition':body*=np.sin(np.pi*t/d)**2
 with wave.open(str(Path('public/audio')/(name+'.wav')),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((body*32767).astype('<i2').tobytes())

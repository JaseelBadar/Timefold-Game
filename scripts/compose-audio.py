from pathlib import Path
import numpy as np, wave, json
R=24000
out=Path('public/audio'); out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(19862066)
metrics={}
def save(name,a):
    a=np.asarray(a); peak=float(np.max(np.abs(a))); a=a/max(1,peak/.7)
    with wave.open(str(out/(name+'.wav')),'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((a*32767).astype('<i2').tobytes())
    metrics[name]={'seconds':round(len(a)/R,3),'peak':round(float(abs(a).max()),4),'rms':round(float(np.sqrt(np.mean(a*a))),4),'bytes':(out/(name+'.wav')).stat().st_size}
def note(m,d=7,soft=1):
    t=np.arange(int(d*R))/R; f=440*2**((m-69)/12)
    a=sum((.64/(k*k))*np.sin(2*np.pi*f*(k+(.0007*k*k))*t)*np.exp(-t*(.35+k*.19)) for k in range(1,7))
    a*=np.minimum(t/.018,1)*(1-np.exp(-(d-t)*5))
    return a*soft
# A 48-second, eight-bar phrase at 40 bpm. D-A-E-F is the shared identity;
# rests and register, rather than transposition, distinguish the puzzle cues.
N=R*48
motifs={'home':[(0,62),(4.5,69),(9,76),(15,65),(24,62),(30,69),(34.5,64),(40.5,65)],'lobby':[(0,50),(9,69),(18,64),(30,57),(39,65)],'power':[(0,50),(6,57),(15,62),(24,50),(30,64),(39,69)],'wall':[(0,62),(7.5,76),(15,69),(24,65),(33,64),(40.5,69)],'door':[(0,57),(4.5,64),(13.5,65),(24,57),(28.5,69),(37.5,76)],'exit':[(0,50),(3,62),(9,69),(15,76),(24,53),(27,65),(33,72),(39,77)],'won':[(0,50),(1.5,57),(4.5,62),(10.5,69),(18,76),(24,53),(27,60),(31.5,65),(39,74)]}
for name,events in motifs.items():
    a=np.zeros(N)
    for i,(at,m) in enumerate(events):
        n=note(m,9,.17 if name!='won' else .22)
        for delay,gain in [(0,1),(.149,.16),(.331,.11),(.713,.07),(1.19,.04)]:
            indices=(np.arange(len(n))+int((at+delay)*R))%N; a[indices]+=n*gain
    # Quiet, slowly bowed harmonic foundation; integer cycles make the seam continuous.
    t=np.arange(N)/R
    for f in [73.4167,110,146.8333]:
        f=round(f*48)/48
        a+=.006*np.sin(2*np.pi*f*t)*(.7+.3*np.sin(2*np.pi*t/48))
    save(name,a)
for year in [1986,2026,2066]:
    t=np.arange(N)/R; noise=rng.normal(0,1,N)
    smooth=np.convolve(noise,np.ones(180 if year==2066 else 35)/(180 if year==2066 else 35),'same')
    a=smooth*(.12 if year==2026 else .06)*(.65+.35*np.cos(2*np.pi*t/48))
    if year==1986: a+=.009*np.sin(2*np.pi*100*t)+.003*np.sin(2*np.pi*200*t)
    if year==2026:
        for f in [146.833333,220,293.666667]:
            f=round(f*48)/48
            a+=.009*np.sin(2*np.pi*f*t+.18*np.sin(2*np.pi*t/6))*(np.sin(np.pi*t/12)**4)
    if year==2066:
        for at,m in [(3,81),(18,76),(34,74)]:
            n=note(m,11,.045); start=int(at*R); a[start:start+len(n)]+=n[:min(len(n),N-start)]
    # Window both edges; quiet breath between weather cycles.
    a*=np.minimum(t/2,1)*np.minimum((48-t)/2,1)
    save(str(year),a)
for name,f,d in [('click',180,.09),('relay',740,.3),('mechanism',95,.5),('lens',330,.7),('error',110,.38),('fold',220,2.8),('door-open',55,3.4),('reconnect',440,1.1)]:
    t=np.arange(int(d*R))/R; noise=rng.normal(0,1,len(t))
    a=sum(.12/(i+1)*np.sin(2*np.pi*f*ratio*t)*np.exp(-t*(7+i*5)/d) for i,ratio in enumerate([1,2.37,4.19,6.73]))
    a+=.07*np.convolve(noise,np.ones(8)/8,'same')*np.exp(-t*(18/d))
    a*=np.minimum(t/.004,1)*np.minimum((d-t)/.025,1)
    if name in ['fold','reconnect','door-open']:
        for m in [62,69,76]:
            n=note(m,d,.07); a+=n
    save(name,a)
Path('docs/audio').mkdir(parents=True,exist_ok=True)
Path('docs/audio/measurements.json').write_text(json.dumps(metrics,indent=2)+'\n')
print('Generated',len(metrics),'original PCM assets;',sum(x['bytes'] for x in metrics.values()),'bytes')

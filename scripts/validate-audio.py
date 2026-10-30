from pathlib import Path
import wave,json,subprocess,shutil,numpy as np
report={}
ff=shutil.which('ffmpeg') or '.tools/audio/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
for p in sorted(Path('public/audio').rglob('*')):
 if p.suffix not in ['.wav','.mp3']:continue
 if p.suffix=='.wav':
  with wave.open(str(p)) as w:
   assert w.getsampwidth()==2
   sr=w.getframerate();channels=w.getnchannels()
   x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float).reshape(-1,channels)/32768
 else:
  sr=32000;channels=2
  data=subprocess.check_output([ff,'-v','error','-i',str(p),'-f','f32le','-ar',str(sr),'-ac','2','pipe:1'])
  x=np.frombuffer(data,dtype='<f4').reshape(-1,channels).astype(float)
 blocks=x[:len(x)//320*320].reshape(-1,320,channels)
 item={'duration':len(x)/sr,'channels':channels,'bytes':p.stat().st_size,'peakDbFS':round(float(20*np.log10(max(abs(x).max(),1e-9))),2),'rmsDbFS':round(float(20*np.log10(max(np.sqrt(np.mean(x*x)),1e-9))),2),'loopBoundaryJump':round(float(abs(x[-1]-x[0]).max()),6),'clippedSamples':int(np.sum(abs(x)>=.999)),'nonSilentBlocks':int(np.sum(np.sqrt(np.mean(blocks**2,axis=(1,2)))>.0001))}
 if channels==2:
  # A substantive check of the delivered lossy files, not only the source WAVs.
  item['stereoCorrelation']=round(float(np.corrcoef(x.T)[0,1]),4)
  levels=20*np.log10(np.maximum(np.sqrt(np.mean(x[:len(x)//sr*sr].reshape(-1,sr,channels)**2,axis=(1,2))),1e-9))
  item['oneSecondRmsRangeDb']=[round(float(levels.min()),2),round(float(levels.max()),2)]
  item['adjacentSampleDeltaP95']=round(float(np.percentile(abs(np.diff(x,axis=0)),95)),6)
 assert item['clippedSamples']==0 and abs(x).max()>.005 and np.isfinite(x).all()
 report[str(p.relative_to('public/audio')).replace('\\','/')]=item
Path('docs/audio/measurements.json').write_text(json.dumps({k:{'seconds':v['duration'],'channels':v['channels'],'bytes':v['bytes']} for k,v in report.items()},indent=2)+'\n')
Path('docs/audio/signal-validation.json').write_text(json.dumps(report,indent=2)+'\n')
print('Validated',len(report),'files;',sum(x['bytes'] for x in report.values()),'bytes; no clipped or non-finite samples.')
print(json.dumps({k:v for k,v in report.items() if k.endswith('.mp3')},indent=2))

from pathlib import Path
import subprocess, shutil, numpy as np, hashlib, json, wave
ff=shutil.which('ffmpeg') or '.tools/audio/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
raw=Path('.tools/music-sources');raw.mkdir(parents=True,exist_ok=True)
out=Path('public/audio/licensed'); out.mkdir(parents=True,exist_ok=True); records=[]
for source,target,start in [('the-descent','descent',18),('lost-frontier','frontier',30),('heart-of-nowhere','heart',12)]:
 master=raw/(source+'.mp3')
 data=subprocess.check_output([str(ff),'-v','error','-ss',str(start),'-i',str(master),'-t','66','-f','f32le','-ar','32000','-ac','2','pipe:1'])
 a=np.frombuffer(data,dtype='<f4').reshape(-1,2).copy();n=64000
 fade=np.linspace(0,1,n)[:,None]
 loop=np.concatenate([a[n:-n],a[-n:]*(1-fade)+a[:n]*fade])
 loop*=min(.72/max(abs(loop).max(),1e-6),.13/max(np.sqrt(np.mean(loop*loop)),1e-6))
 wav=raw/(target+'.wav')
 with wave.open(str(wav),'wb') as w:w.setnchannels(2);w.setsampwidth(2);w.setframerate(32000);w.writeframes((loop*32767).astype('<i2').tobytes())
 subprocess.run([str(ff),'-v','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','160k',str(out/(target+'.mp3'))],check=True)
 records.append({'source':source,'sourceSha256':hashlib.sha256(master.read_bytes()).hexdigest(),'excerptStartSeconds':start,'duration':len(loop)/32000,'peak':float(abs(loop).max()),'rms':float(np.sqrt(np.mean(loop*loop))),'file':target+'.mp3','bytes':(out/(target+'.mp3')).stat().st_size})
Path('docs/audio/licensed-measurements.json').write_text(json.dumps(records,indent=2)+'\n')
print(records)

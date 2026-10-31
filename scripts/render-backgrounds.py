"""Offline, deterministic TIMEFOLD film renderer. No runtime renderer or external media.
Approved room plates + original rain, light, pendulum and clockwork choreography.
Run: python scripts/render-backgrounds.py [--only home] [--variant desktop|phone]
"""
from pathlib import Path
import argparse, concurrent.futures, hashlib, json, math, shutil, subprocess, time
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import distance_transform_edt

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/motion'; OUT.mkdir(parents=True,exist_ok=True)
WORK=ROOT/'.tools/film'; WORK.mkdir(parents=True,exist_ok=True)
FF=shutil.which('ffmpeg') or str(ROOT/'.tools/audio/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe')
FPS=24; SECONDS=8; FRAMES=FPS*SECONDS
# name, era, camera x/y, magnification, foreground apparatus, illumination
SHOTS=[
 ('home',1986,.48,.52,1.06,'pendulum',.92),
 ('create',1986,.29,.70,1.38,'drive',.82),
 ('join',2026,.21,.48,1.25,'receiver',.70),
 ('lobby',2026,.49,.48,1.05,'orrery',.83),
 ('opening-1986',1986,.23,.43,1.22,'pendulum',.94),
 ('opening-2026',2026,.55,.48,1.22,'drive',.74),
 ('opening-2066',2066,.25,.53,1.12,'shutter',.64),
 ('relay',1986,.18,.66,1.48,'receiver',.77),
 ('settings',1986,.66,.61,1.44,'lens',.86),
 ('recovery',2026,.15,.39,1.18,'receiver',.42),
 ('paused',2066,.28,.45,1.14,'pendulum',.55),
 ('ending',2066,.76,.51,1.10,'threshold',1.0),
]
for era in [1986,2026,2066]:
 for stage,x,y,z,apparatus,light in [
  ('power',.40,.55,1.20,'drive',.36),
  ('wall',.54,.39,1.22,'shutter',.79),
  ('door',.75,.47,1.24,'lens',.82),
  ('exit',.79,.56,1.10,'threshold',.94),
 ]:SHOTS.append((f'{stage}-{era}',era,x,y,z,apparatus,light))

PLATES={}
for era in [1986,2026,2066]:
 dark=Image.open(ROOT/f'public/proof/{era}-dark.webp').convert('RGB')
 light=Image.open(ROOT/f"public/proof/{'1986' if era==1986 else str(era)+'-lit'}.webp").convert('RGB')
 PLATES[era]=(dark,light)

# Physical brass wheels: the cutout spokes reveal the room behind them.
def wheel(size,teeth=48,spokes=6):
 im=Image.new('RGBA',(size,size));d=ImageDraw.Draw(im);c=size/2
 points=[]
 for i in range(teeth*4):
  a=i*math.tau/(teeth*4);r=size*(.485 if i%4 in [1,2] else .445)
  points.append((c+math.cos(a)*r,c+math.sin(a)*r))
 d.polygon(points,fill=(85,70,45,255),outline=(182,154,103,255))
 for r in range(int(size*.44),int(size*.34),-1):
  f=(r-size*.34)/(size*.1);v=int(60+70*f)
  d.ellipse((c-r,c-r,c+r,c+r),outline=(v+20,v+5,int(v*.65),255),width=1)
 d.ellipse((size*.19,size*.19,size*.81,size*.81),fill=(0,0,0,0),outline=(190,160,105,255),width=2)
 for i in range(spokes):
  a=i*math.tau/spokes
  d.line((c+math.cos(a)*size*.1,c+math.sin(a)*size*.1,c+math.cos(a)*size*.34,c+math.sin(a)*size*.34),fill=(117,94,57,255),width=max(6,size//45))
  d.line((c+math.cos(a)*size*.12-1,c+math.sin(a)*size*.12-1,c+math.cos(a)*size*.33-1,c+math.sin(a)*size*.33-1),fill=(194,167,113,255),width=2)
  bx=c+math.cos(a)*size*.39;by=c+math.sin(a)*size*.39;r=size*.012
  d.ellipse((bx-r,by-r,bx+r,by+r),fill=(30,28,22,255),outline=(194,167,113,255),width=1)
 d.ellipse((size*.40,size*.40,size*.60,size*.60),fill=(36,38,30,255),outline=(205,178,121,255),width=3)
 d.ellipse((size*.465,size*.465,size*.535,size*.535),fill=(11,17,17,255),outline=(149,120,73,255),width=2)
 return im

def metalize(im):
 alpha=np.asarray(im)[:,:,3].astype(float)/255
 size=im.width;y,x=np.mgrid[-1:1:complex(size),-1:1:complex(size)]
 bevel=np.minimum(distance_transform_edt(alpha>.1)/6,1)
 gy,gx=np.gradient(bevel*5)
 nx=-gx;ny=-gy;nz=np.ones_like(nx)
 norm=np.sqrt(nx*nx+ny*ny+nz*nz);nx/=norm;ny/=norm;nz/=norm
 diffuse=np.maximum(0,-.45*nx-.6*ny+.66*nz)
 brushed=.035*np.sin(np.arctan2(y,x)*420)+np.random.default_rng(19).normal(0,.018,alpha.shape)
 reflection=.19*np.exp(-((x+y*.4+.25)/.18)**2)
 tone=.38+.55*diffuse+brushed+reflection
 rgb=np.stack([tone*155,tone*124,tone*73],axis=2)
 spec=np.maximum(0,-.28*nx-.38*ny+.88*nz)**45*90
 rgb+=spec[:,:,None]*np.array([1,.94,.76])
 return Image.fromarray(np.dstack([np.clip(rgb,0,255).astype('uint8'),(alpha*255).astype('uint8')]),'RGBA')

def bob(size):
 y,x=np.mgrid[-1:1:complex(size),-1:1:complex(size)]
 radius=np.sqrt(x*x+y*y);mask=radius<.97
 z=np.sqrt(np.maximum(0,1-(radius/.98)**2))
 light=np.maximum(0,-.45*x-.55*y+.70*z)
 base=.26+.78*light
 groove=1-.15*np.exp(-((radius-.83)/.012)**2)-.12*np.exp(-((radius-.72)/.007)**2)
 noise=np.random.default_rng(21).normal(0,.014,base.shape)
 base=(base+noise)*groove
 rgb=np.stack([base*178,base*142,base*83],axis=2)
 spec=np.maximum(0,-.28*x-.34*y+.895*z)**70*150
 rgb+=spec[:,:,None]*np.array([1,.94,.8])
 alpha=np.clip((.97-radius)*size,0,1)*255
 return Image.fromarray(np.dstack([np.clip(rgb,0,255).astype('uint8'),alpha.astype('uint8')]),'RGBA')

WHEELS={n:metalize(wheel(n)) for n in [420,640]}
BOBS={n:bob(n) for n in [120,144]}

def meter(size):
 y,x=np.mgrid[-1:1:complex(size),-1:1:complex(size)]
 radius=np.sqrt(x*x+y*y)
 grain=np.random.default_rng(71).normal(0,1.0,radius.shape)
 face=13+9*np.maximum(0,-x*.3-y*.7)+grain
 rgb=np.stack([face*.82,face,face*.94],axis=2)
 rim=(radius>.87)&(radius<.98)
 bevel=np.sin(np.clip((radius-.87)/.11,0,1)*math.pi)
 light=np.maximum(0,.48+bevel*.38-x*.28-y*.32)
 grooves=1-.25*np.exp(-((radius-.91)/.007)**2)-.2*np.exp(-((radius-.96)/.004)**2)
 for k,c in enumerate([148,118,68]):rgb[:,:,k]=np.where(rim,c*light*grooves+grain,rgb[:,:,k])
 glass=9*np.exp(-((x+y*.5+.40)/.16)**2)*(radius<.86)
 rgb+=glass[:,:,None]*np.array([.75,.9,1])
 alpha=np.clip((.985-radius)*size,0,1)*255
 return Image.fromarray(np.dstack([np.clip(rgb,0,255).astype('uint8'),alpha.astype('uint8')]),'RGBA')

METERS={n:meter(n) for n in [564,376]}

def render(job):
 shot,variant=job
 name,era,cx,cy,zoom,apparatus,light=shot
 w,h=(1920,1080) if variant=='desktop' else (720,1280)
 dark,lit=PLATES[era];sw,sh=dark.size
 if variant=='phone' and name=='home':cx=.22
 seed=int(hashlib.sha256(name.encode()).hexdigest()[:8],16)
 rng=np.random.default_rng(seed)
 drops=[(float(rng.uniform(.025,.208)),float(rng.uniform(0,1)),int(rng.integers(1,4)),float(rng.uniform(.007,.025))) for _ in range(55 if era!=2066 else 14)]
 # Broad, photographed illumination, never a full-screen animated gradient.
 shade=Image.new('RGBA',(sw,sh));sd=ImageDraw.Draw(shade)
 sd.polygon([(0,int(sh*.12)),(sw*.09,sh*.12),(sw*.57,sh),(sw*.47,sh)],fill=(2,8,12,43))
 sd.polygon([(sw*.13,0),(sw*.16,0),(sw*.70,sh),(sw*.65,sh)],fill=(2,8,12,31))
 shade=shade.filter(ImageFilter.GaussianBlur(5))
 size=640 if variant=='desktop' else 420
 gear=WHEELS[size]
 # Fixed foreground mounts give the mechanism weight instead of floating circles.
 mount=Image.new('RGBA',(w,h));md=ImageDraw.Draw(mount)
 if apparatus in ['drive','shutter','lens','orrery']:
  md.line((w*.91,h*.35,w*.91,h),fill=(137,112,70,135),width=max(3,w//400))
 file=OUT/f'{name}-{variant}.mp4'
 log=WORK/f'{name}-{variant}.log'
 started=time.time()
 with log.open('wb') as error:
  proc=subprocess.Popen([FF,'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgb24','-video_size',f'{w}x{h}','-framerate',str(FPS),'-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','25','-pix_fmt','yuv420p','-threads','2','-g','48','-movflags','+faststart','-metadata',f'title=TIMEFOLD / {name} / original animated composition',str(file)],stdin=subprocess.PIPE,stderr=error)
  try:
   for frame in range(FRAMES):
    t=frame/FRAMES;a=t*math.tau
    brightness=max(0,min(1,light+.035*math.sin(a)+.015*math.sin(a*3+.7)))
    world=Image.blend(dark,lit,brightness).convert('RGBA')
    weather=Image.new('RGBA',(sw,sh));d=ImageDraw.Draw(weather)
    if era!=2066:
     for x,y,speed,length in drops:
      yy=(y+t*speed)%1;fade=min(1,yy*12,(1-yy)*12)
      xx=sw*x;py=sh*(.10+yy*.56)
      d.line((xx,py,xx-4,py+sh*length),fill=(193,220,227,int((50 if era==2026 else 37)*fade)),width=2)
     # Water on the window throws slow, broken reflections onto the floor.
     for i in range(5):
      fy=sh*(.84+i*.027)+math.sin(a*2+i)*3
      x=sw*(.03+i*.012)
      d.line((x,fy,sw*(.24+i*.02),fy-11),fill=(143,178,188,14+int(8*(1+math.sin(a+i)))),width=2)
    else:
     # A loose window blind moves in the abandoned room; no snowfall of particles.
     for i in range(4):
      yy=sh*(.20+i*.09)
      d.polygon([(0,yy),(sw*.19,yy+math.sin(a+i*.6)*13),(sw*.19,yy+12+math.sin(a+i*.6)*13),(0,yy+9)],fill=(8,17,20,48))
    world.alpha_composite(weather)
    offset=int(12*math.sin(a))
    world.alpha_composite(shade,(offset,0))
    # One closed dolly path. The frame at t=1 joins t=0 without a jump.
    z=zoom*(1+.022*math.sin(a))
    if variant=='desktop': cw=sw/z;ch=cw*h/w
    else:ch=sh/min(z,1.18);cw=ch*w/h
    centerx=sw*(cx+.018*math.sin(a));centery=sh*(cy+.012*math.cos(a))
    left=max(0,min(sw-cw,centerx-cw/2));top=max(0,min(sh-ch,centery-ch/2))
    im=world.transform((w,h),Image.Transform.EXTENT,(left,top,left+cw,top+ch),Image.Resampling.BICUBIC)
    im.alpha_composite(mount)
    fg=Image.new('RGBA',(w,h));d=ImageDraw.Draw(fg)
    if apparatus in ['drive','shutter','lens','orrery']:
     angle=360*t*(1 if apparatus!='shutter' else -1)
     rotated=gear.rotate(angle,resample=Image.Resampling.BICUBIC)
     gx=int(w*1.035-size/2);gy=int(h*(.68 if apparatus!='lens' else .47)-size/2)
     fg.alpha_composite(rotated,(gx,gy))
     if apparatus in ['drive','orrery']:
      small=gear.resize((size//2,size//2),Image.Resampling.LANCZOS).rotate(-720*t,resample=Image.Resampling.BICUBIC)
      fg.alpha_composite(small,(gx-size//3,gy+size//2))
     if apparatus=='lens':
      ccx=gx+size/2;ccy=gy+size/2;r=size*.3
      for k in range(5):
       rr=r-k*9;d.ellipse((ccx-rr,ccy-rr,ccx+rr,ccy+rr),outline=(95,130,134,65),width=2)
      angle=a*.5
      # A rotating iris, not a clue or a solution display.
      for k in range(6):
       q=a+k*math.tau/6
       p1=(ccx+math.cos(q)*r,ccy+math.sin(q)*r)
       p2=(ccx+math.cos(q+.72)*r,ccy+math.sin(q+.72)*r)
       p3=(ccx+math.cos(q+.35)*r*.42,ccy+math.sin(q+.35)*r*.42)
       d.polygon([p1,p2,p3],fill=(36,43,39,135),outline=(151,132,88,130))
    elif apparatus=='pendulum':
     px=w*.94;py=-h*.12;length=h*.88;angle=.13*math.sin(a*2)
     bx=px+math.sin(angle)*length;by=py+math.cos(angle)*length
     d.line((px,py,bx,by),fill=(151,129,85,185),width=max(4,w//260))
     r=h*.054
     disc=BOBS[120 if variant=='desktop' else 144]
     fg.alpha_composite(disc,(int(bx-disc.width/2),int(by-disc.height/2)))
    elif apparatus=='receiver':
     # An analog meter close to camera, its needle answering the distant carrier.
     px=w*.96;py=h*.78;r=min(w,h)*.26
     face=METERS[564 if variant=='desktop' else 376]
     fg.alpha_composite(face,(int(px-face.width/2),int(py-face.height/2)))
     d.arc((px-r*.8,py-r*.8,px+r*.8,py+r*.8),195,345,fill=(194,177,138,190),width=2)
     for k in range(25):
      q=math.radians(195+k*150/24)
      d.line((px+math.cos(q)*r*.7,py+math.sin(q)*r*.7,px+math.cos(q)*r*.8,py+math.sin(q)*r*.8),fill=(190,174,135,195),width=2)
     q=math.radians(270+29*math.sin(a)+9*math.sin(a*3))
     d.line((px+3,py+3,px+3+math.cos(q)*r*.7,py+3+math.sin(q)*r*.7),fill=(0,0,0,155),width=5)
     d.line((px,py,px+math.cos(q)*r*.7,py+math.sin(q)*r*.7),fill=(218,171,103,245),width=3)
     cap=BOBS[120 if variant=='desktop' else 144].resize((22,22),Image.Resampling.LANCZOS)
     fg.alpha_composite(cap,(int(px-11),int(py-11)))
    elif apparatus=='threshold':
     # Light crosses the foreground from the door, keeping all clue art untouched.
     alpha=int(17+9*(1+math.sin(a)))
     d.polygon([(w*.87,0),(w,0),(w*.65,h),(w*.24,h)],fill=(246,205,129,alpha))
     d.line((w*.92,0,w*.75,h),fill=(255,220,151,75),width=max(2,w//500))
    # Foreground metal is deliberately peripheral; the source room remains the focus.
    # Close foreground metal falls outside the room's focal plane and key light.
    if apparatus in ['drive','shutter','lens','orrery','receiver']:
     matte=fg.getchannel('A')
     fg=Image.blend(Image.new('RGBA',(w,h),(3,8,9,255)),fg,.68)
     fg.putalpha(matte)
     fg=fg.filter(ImageFilter.GaussianBlur(1.25 if variant=='desktop' else .65))
    im.alpha_composite(fg)
    if frame==0:
     im.convert('RGB').resize((960,540) if variant=='desktop' else (360,640),Image.Resampling.LANCZOS).save(WORK/f'{name}-{variant}.jpg',quality=90)
    proc.stdin.write(im.convert('RGB').tobytes())
   proc.stdin.close();code=proc.wait()
   if code:raise RuntimeError(log.read_text())
  except BaseException:
   proc.kill();proc.wait();raise
 result={'scene':name,'era':era,'variant':variant,'size':[w,h],'fps':FPS,'seconds':SECONDS,'frames':FRAMES,'bytes':file.stat().st_size,'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'apparatus':apparatus,'camera':[cx,cy,zoom]}
 print(f'{name}/{variant}: {result["bytes"]:,} bytes in {time.time()-started:.1f}s',flush=True)
 return result

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--only');p.add_argument('--variant',choices=['desktop','phone']);p.add_argument('--workers',type=int,default=2);args=p.parse_args()
 shots=[s for s in SHOTS if not args.only or s[0] in args.only.split(',')]
 jobs=[(s,v) for s in shots for v in ['desktop','phone'] if not args.variant or v==args.variant]
 with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:records=list(pool.map(render,jobs))
 manifest=OUT/'manifest.json';previous=json.loads(manifest.read_text()) if manifest.exists() else []
 keys={(r['scene'],r['variant']) for r in records}
 records += [r for r in previous if (r['scene'],r['variant']) not in keys]
 manifest.write_text(json.dumps(sorted(records,key=lambda r:(r['scene'],r['variant'])),indent=2)+'\n')

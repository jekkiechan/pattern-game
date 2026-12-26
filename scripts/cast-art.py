"""Cuts the Wind Road cast out of their portrait sheet, so they can stand in the scene.

  pip install onnxruntime opencv-python-headless pillow
  curl -LO https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-anime.onnx
  python scripts/cast-art.py path/to/isnet-anime.onnx

Reads assets/trainers/wind-road-cast.webp (four by two portraits), writes one transparent
picture per character to assets/trainers/. Echo, the villain, is the trainer's own second
portrait with the colour drained out, violet light on the edges and glowing eyes.
"""
import sys
from pathlib import Path
import cv2, numpy as np, onnxruntime as ort
from PIL import Image
OUT=Path(__file__).resolve().parent.parent/'assets'/'trainers'
CAST={'sora':(0,0),'ren':(1,0),'mio':(2,0),'aki':(3,0),'yuki':(0,1),'kaede':(1,1),'trainer':(2,1),'echo':(3,1)}
net=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider'])
sheet=cv2.cvtColor(np.array(Image.open(OUT/'wind-road-cast.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
ECHO_EYES=[(.445,.283),(.565,.272)]   # where the glow goes, as fractions of the picture
smooth=lambda x,a,b:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def matte(rgb):
 """Alpha from the network, sharpened by how far each pixel is from the flat backdrop."""
 h,w=rgb.shape[:2];pad=np.zeros((1024,1024,3),np.float32);k=1024/h;nw=round(w*k);x=(1024-nw)//2
 edge=np.median(np.concatenate([rgb[:6].reshape(-1,3),rgb[:60,:6].reshape(-1,3),rgb[:60,-6:].reshape(-1,3)]),0);pad[:]=edge
 pad[:,x:x+nw]=cv2.resize(rgb,(nw,1024),interpolation=cv2.INTER_CUBIC)
 inp=((pad[...,::-1]/255-np.array([.485,.456,.406]))).astype(np.float32).transpose(2,0,1)[None]
 a=net.run(None,{net.get_inputs()[0].name:inp})[0].squeeze();a=(a-a.min())/(a.max()-a.min()+1e-6)
 return a[:,x:x+nw],pad[:,x:x+nw],edge
for name,(cx,cy) in CAST.items():
 cell=sheet[cy*512:cy*512+512,cx*384:cx*384+384]
 a,big,edge=matte(cell);h=880;w=round(384*h/512)
 a=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA);rgb=cv2.resize(cell,(w,h),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
 a=smooth(a,.12,.88)
 # Take the backdrop's colour back out of the soft edge, so hair has no dark halo.
 soft=np.clip(a,.02,1)[...,None];clean=np.clip((rgb-edge*(1-soft))/soft,0,255);rgb=np.where((a>.03)[...,None],clean,rgb)
 # A light unsharp pass suits the bigger size.
 rgb=np.clip(rgb*1.35-cv2.GaussianBlur(rgb,(0,0),1.6)*.35,0,255)
 if name=='kaede':   # scraps of backdrop between loose strands of hair
  a=a*smooth(np.linalg.norm(rgb-edge,axis=2),16,34)
 if name=='echo':
  grey=rgb@np.array([.114,.587,.299]);t=(grey/255)[...,None]
  dark,mid,light=np.array([74,28,30.]),np.array([150,92,96.]),np.array([255,226,232.])   # BGR: ink violet to pale lilac
  tone=np.where(t<.5,dark+(mid-dark)*t*2,mid+(light-mid)*(t*2-1));rgb=np.clip(tone*1.02,0,255)
  inner=cv2.GaussianBlur(a.astype(np.float32),(0,0),9);rim=(np.clip(1-inner,0,1)*a)[...,None]
  rgb=np.clip(rgb+rim*np.array([255,120,190.])*1.25,0,255)
  yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
  for ex,ey in ECHO_EYES:
   d=((xx-ex*w)/13)**2+((yy-ey*h)/9)**2;core=np.exp(-d*1.2)[...,None];halo=np.exp(-d/9)[...,None]
   rgb=np.clip(rgb*(1-core)+np.array([255,250,235.])*core+halo*np.array([255,90,170.])*.75,0,255)
 image=np.dstack([cv2.cvtColor(rgb.astype(np.uint8),cv2.COLOR_BGR2RGB),(a*255).astype(np.uint8)])
 Image.fromarray(image,'RGBA').save(OUT/f'{name}.webp',quality=84,alpha_quality=88,method=6);print(name,(w,h),(OUT/f'{name}.webp').stat().st_size)

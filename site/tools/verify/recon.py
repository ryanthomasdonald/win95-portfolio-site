import sys
from PIL import Image
import numpy as np
PAL=np.array([(0,0,0),(128,128,128),(192,192,192),(255,255,255),(0,0,128),(0,128,128),(0,0,255),(255,255,0),(128,0,0),(255,0,0),(0,128,0),(0,255,0),(128,128,0),(128,0,128),(0,255,255),(255,0,255),(223,223,223)])
def recon(a,x0,y0,s,W=1024,H=768):
    xs=(x0+(np.arange(W)+0.5)*s).astype(int); ys=(y0+(np.arange(H)+0.5)*s).astype(int)
    return a[ys][:,xs]
def score(img):
    d=np.min(np.abs(img[:,:,None,:].astype(int)-PAL[None,None,:,:]).sum(-1),axis=2)
    return (d<24).mean()
name=sys.argv[1]
a=np.asarray(Image.open(f'ref/{name}.webp').convert('RGB'))
best=None
for s in np.arange(1.884,1.8941,0.001):
  for x0 in np.arange(32.6,34.6,0.2):
    for y0 in np.arange(31.6,33.6,0.2):
      sc=score(recon(a,x0,y0,s,W=1024,H=768)[::3,::3])
      if best is None or sc>best[0]: best=(sc,s,x0,y0)
print(name,'best fit: clean=%.4f scale=%.3f x0=%.1f y0=%.1f'%best)
sc,s,x0,y0=best
img=recon(a,x0,y0,s)
# snap to palette
d=np.abs(img[:,:,None,:].astype(int)-PAL[None,None,:,:]).sum(-1); snapped=PAL[d.argmin(2)].astype(np.uint8)
clean=d.min(2)<24
out=np.where(clean[:,:,None],snapped,img)
Image.fromarray(out).save(f'ref/{name}_1x.png'); print('saved, clean full-frame: %.4f'%clean.mean())

import sys, numpy as np
from PIL import Image
PAL=np.array([(0,0,0),(128,128,128),(192,192,192),(255,255,255),(0,0,128),(0,128,128),(0,0,255),(255,255,0),(128,0,0),(255,0,0),(0,128,0),(0,255,0),(128,128,0),(128,0,128),(0,255,255),(255,0,255)])
def load(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
def recon(a,x0,y0,s,W,H):
    xs=np.clip((x0+(np.arange(W)+0.5)*s).astype(int),0,a.shape[1]-1); ys=np.clip((y0+(np.arange(H)+0.5)*s).astype(int),0,a.shape[0]-1)
    return a[ys][:,xs]
def dist(img): return np.abs(img[:,:,None,:]-PAL[None,None]).sum(-1).min(2)
def score(a,x0,y0,s,W,H): return -dist(recon(a,x0,y0,s,W,H)).mean()
R='/home/user/win95-portfolio-site/site/reference/win95/'
ex=load(R+'explorer-2.25x.webp')
# detailed crops: tree (260..690, 440..1060) and file icons area; fit scale + phase using mean distance (not threshold)
best=None
for s in np.arange(2.225,2.2501,0.0005):
    for x0 in np.arange(0,s,0.2):
        for y0 in np.arange(0,s,0.2):
            sc=score(ex,x0+260*0,y0,s,0,0) if False else None
            sc=score(ex,x0+ (260//s)*s, y0+(440//s)*s, s, 190, 270)
            if best is None or sc>best[0]: best=(sc,s,x0,y0)
print('explorer scale fit: meandist=%.2f s=%.4f phase=(%.2f,%.2f)'%(-best[0],best[1],best[2],best[3]))
S=best[1]
out=[]
for name,(cx,cy) in [('explorer',(0,0)),('start-menu-run-highlighted',(30,110)),('desktop-icon-selected-taskbar-inactive',(260,0)),('taskbar-button-active',(260,0))]:
    a=load(R+name+'-2.25x.webp'); b=None
    for x0 in np.arange(0,S,0.1):
        for y0 in np.arange(0,S,0.1):
            sc=score(a,x0+(cx//S)*S,y0+(cy//S)*S,S,150,200)
            if b is None or sc>b[0]: b=(sc,x0,y0)
    _,x0,y0=b; W=int((a.shape[1]-x0)/S); H=int((a.shape[0]-y0)/S)
    img=recon(a,x0,y0,S,W,H); d=np.abs(img[:,:,None,:]-PAL[None,None]).sum(-1)
    res=np.where((d.min(2)<24)[:,:,None],PAL[d.argmin(2)],img).astype(np.uint8)
    Image.fromarray(res).save(f'ref/{name}-1x.png')
    print(f'{name}: phase=({x0:.2f},{y0:.2f}) meandist={-b[0]:.2f} clean={(d.min(2)<24).mean():.4f} size={W}x{H}')
open('ref/fit225.txt','w').write(str(S))

import io, collections, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
G='/home/user/win95-portfolio-site/site/src/assets/fonts/'
S,X0,Y0=1.887,33.6,32.0
def font(p):
    f=TTFont(p); f.flavor=None; b=io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b,11)
FONTS={'r':font(G+'W95FA-Grid.woff2'),'b':font(G+'W95FA-Grid-Bold.woff2')}
RAW={n:np.asarray(Image.open(f'ref/{n}.webp').convert('L')).astype(float) for n in ['cp','sm']}
def glyphs(text,f):
    """per non-space glyph: (index, x offset in 1x px from string origin, bitmap 1x (rows 0..16))"""
    out=[]
    for i,ch in enumerate(text):
        if ch==' ': continue
        pre=f.getlength(text[:i]) if i else 0
        im=Image.new('L',(30,18),0); d=ImageDraw.Draw(im); d.fontmode='1'; d.text((4,2),ch,font=f,fill=255)
        out.append((i,int(round(pre)),np.asarray(im)>0))
    return out
def synth(gl,offs,W,H,ox,oy):
    """1x canvas -> raw-resolution mask via nearest sampling, region (W,H) raw px starting at raw (ox,oy)"""
    can=np.zeros((22,int(W/S)+40),bool)
    for (i,x,bm),d in zip(gl,offs):
        h,w=bm.shape; xx=x+d+8
        if xx<0 or xx+w>can.shape[1]: continue
        can[0:h,xx:xx+w]|=bm
    Xs=np.arange(W); Ys=np.arange(H)
    cx=np.floor((Xs+ox-X0)/S - ox1x).astype(int); cy=np.floor((Ys+oy-Y0)/S - oy1x).astype(int)
    return can, cx, cy
def score_fn(img,text,X,Y,style,ink):
    f=FONTS[style]; gl=glyphs(text,f); raw=RAW[img]
    width1x=int(f.getlength(text))+12
    # 1x origin search around given center
    cx1=(X-X0)/S - width1x/2+6; cy1=(Y-Y0)/S - 9
    reg_x0=int(X0+(cx1-14)*S); reg_y0=int(Y0+(cy1-6)*S); RW=int((width1x+28)*S); RH=int(30*S)
    obs=raw[reg_y0:reg_y0+RH, reg_x0:reg_x0+RW]
    bg=np.median(obs)
    Xs=np.arange(RW)+reg_x0; Ys=np.arange(RH)+reg_y0
    u=(Xs-X0)/S; v=(Ys-Y0)/S   # 1x coordinates of raw pixel centres
    def render(ox,oy,offs):
        can=np.zeros((40,width1x+80),bool)
        for (i,x,bm),d in zip(gl,offs):
            h,w=bm.shape; xx=x+d+20
            rows=bm.copy(); rows[13:]=False  # ignore descenders/underline rows (top 2 + 11 rows)
            can[10:10+h,xx:xx+w]|=rows
        iu=np.floor(u-ox+20).astype(int); iv=np.floor(v-oy+10).astype(int)
        ok=(iu>=0)&(iu<can.shape[1]); okv=(iv>=0)&(iv<can.shape[0])
        m=np.zeros((RH,RW),bool)
        m[np.ix_(okv,ok)]=can[np.ix_(iv[okv],iu[ok])]
        return m
    def score(ox,oy,offs):
        m=render(ox,oy,offs)
        model=np.where(m,ink,bg)
        # only score rows within the text band (exclude underline row region)
        return -np.abs(model-obs).sum()
    return gl,score
results=collections.defaultdict(collections.Counter); rows=[]
def measure(img,text,X,Y,style,ink):
    gl,score=score_fn(img,text,X,Y,style,ink)
    offs=[0]*len(gl)
    base1x=((X-X0)/S - (FONTS[style].getlength(text))/2, (Y-Y0)/S - 9)
    best=None
    for dy in np.arange(-5,5.01,1):
        for dx in np.arange(-8,8.01,1):
            sc=score(base1x[0]+dx-2,base1x[1]+dy,offs)
            if best is None or sc>best[0]: best=(sc,base1x[0]+dx-2,base1x[1]+dy)
    _,ox,oy=best
    # subpixel refine not needed: integer 1x positions
    # sequential per-glyph deltas (shift glyph k and all after it)
    for k in range(1,len(gl)):
        cand=[]
        for d in (-1,0,1,2):
            o=offs[:k]+[offs[k-1]+d if False else offs[k]+d]*(len(gl)-k)
            o=offs[:k]+[x+d for x in offs[k:]]
            cand.append((score(ox,oy,o),-abs(d),d))
        sc,_,d=max(cand)
        if d: offs=offs[:k]+[x+d for x in offs[k:]]
        pi=gl[k-1][0]; key=text[pi:gl[k][0]]
        results[(style,key)][d]+=1
    deltas=[(text[gl[k-1][0]:gl[k][0]], offs[k]-offs[k-1]) for k in range(1,len(gl))]
    rows.append(f"{img} {style} {text!r:26} "+' '.join(f'{k!r}{d:+d}' for k,d in deltas if d))
K,W,GR=0,255,128
J=[l.split('|') for l in open('jobs.txt').read().strip().splitlines()]
for img,text,X,Y,style,ink in J: measure(img,text,float(X),float(Y),style,float(ink))
print('\n'.join(rows)); print()
for k in sorted(results):
    c=results[k]
    if any(d!=0 for d in c): print(k, dict(c))

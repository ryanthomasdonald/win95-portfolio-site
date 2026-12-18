import sys, json; sys.path.insert(0,'.')
from mfind import origin
from PIL import Image
F=(192,192,192); NAVY=(0,0,128)
MENUS=[('File','m2-22-44',0,['&New','&Open...','&Save','Save &As...','-','Page Se&tup...','&Print','-','E&xit']),
 ('Edit','m2-22-59',32,['&Undo\tCtrl+Z','-','Cu&t\tCtrl+X','&Copy\tCtrl+C','&Paste\tCtrl+V','De&lete\tDel','-','Select &All','Time/&Date\tF5','-','&Word Wrap']),
 ('Search','m2-23-10',64,['&Find...','Find &Next\tF3']),('Help','m2-23-24',112,['&Help Topics','-','&About Notepad'])]
# extract real text crops: for each text piece, ink pixels (non-face) in the item band, in a column window
jobs=[]
for name,f,itemx,labels in MENUS:
    im=Image.open(f'png1x/{f}.png').convert('RGB'); L,T=origin(im); MB=T+18
    fl=L+itemx; top=MB+19; content=fl+3
    right=next(x for x in range(fl+20,im.width) if im.getpixel((x,top))==(0,0,0)); cr=right-3
    y=top+3
    for lab in labels:
        if lab=='-': y+=9; continue
        parts=lab.split('\t')
        hl=im.getpixel((content+2,y+8))==NAVY
        inkc=[(255,255,255)] if hl else None
        xs=sorted({x for yy in range(y+2,y+12) for x in range(content,cr+1) if im.getpixel((x,yy)) not in (F,NAVY)})
        runs=[];s=xs[0];p=xs[0]
        for x in xs[1:]:
            if x>p+5: runs.append((s,p)); s=x
            p=x
        runs.append((s,p))
        for i,t in enumerate(parts):
            a,b=runs[i]
            a0=a-1
            pix=sorted({(x-a0,yy-y) for yy in range(y,y+17) for x in range(a0,b+2) if (im.getpixel((x,yy))==(255,255,255) if hl else im.getpixel((x,yy)) not in (F,NAVY,(255,255,255)))})
            jobs.append({'menu':name,'text':t,'inkx':a-content,'pix':pix,'hl':hl})
        y+=17
json.dump(jobs,open('mjobs.json','w'))
print(len(jobs),'text pieces')

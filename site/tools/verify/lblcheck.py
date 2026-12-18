from PIL import Image
L=[['My Computer','1-14-20',40],['Internet',"1-14-20",115],['Explorer','1-14-20',128],['Recycle Bin','1-14-20',190],['Control Panel','1-14-20',340],['System','1-14-20',415],['Network','1-15-57',158],['Neighborhood','1-15-57',171],['Microsoft Age','1-15-57',233],['of Empires I...','1-15-57',246]]
ours=Image.open('lbl_ours.png').convert('RGB'); W=(255,255,255); tot=0
for i,(t,f,ry) in enumerate(L):
    real=Image.open(f'png1x/{f}.png').convert('RGB')
    rw=[(x,y) for y in range(ry-1,ry+12) for x in range(75) if real.getpixel((9+x,9+y))==W]
    ow=[(x,y) for y in range(i*30,i*30+13) for x in range(75) if ours.getpixel((x,y))==W]
    ry0=min(p[1] for p in rw); oy0=min(p[1] for p in ow)
    R={(x,y-ry0) for x,y in rw}; O={(x,y-oy0) for x,y in ow}; d=len(R^O); tot+=d
    if d: print(f'  {t:16} differing px {d}')
print('  TOTAL differing px:',tot)

from PIL import Image, ImageChops
o=lambda f:Image.open(f).convert('RGB')
def d(A,ax,ay,B,bx,by,w,h,name,skip=()):
    n=[(x,y) for y in range(h) for x in range(w) if not any(a<=x<c and b<=y<e for a,b,c,e in skip) and A.getpixel((ax+x,ay+y))!=B.getpixel((bx+x,by+y))]
    print(f'{name}: {len(n)} differ', ('box',min(x for x,_ in n),min(y for _,y in n),max(x for x,_ in n),max(y for _,y in n)) if n else '')
import json,sys
M=o('png1x/z11-42-27AM.png'); D=o('png1x/z11-40-11AM.png'); m=o('cmp_menu.png'); g=o('cmp_dlg.png')
s1,s2=map(eval,sys.argv[1:3])
d(M,153,9,m,s1[0],s1[1],175,287,'Programs submenu',[(8,3,24,284),(170,83,175,287)])
d(M,323,89,m,s2[0],s2[1],181,107,'2nd submenu',[(8,3,24,104)])
print('sizes real 175x287 181x107 ours',s1[2:],s2[2:])
X,Y=8,6
d(D,X,Y,g,0,0,330,29,'title'); d(D,X,Y+29,g,0,29,227,24,'tabs 1-3+panel edge'); d(D,X+310,Y+29,g,int(sys.argv[3]),29,54,22,'selected tab')
d(D,X+110,Y+60,g,110,60,186,169,'monitor',[(16,17,168,129)])
d(D,X+24,Y+241,g,24,241,173,59,'left group box',[(6,0,60,8),(6,8,168,52)]); d(D,X+207,Y+235,g,207,235,173,65,'Desktop area group',[(45,12,122,39)])
d(D,X+255,Y+260,g,255,260,71,4,'channel',[(0,0,20,4),(55,0,71,4)])
d(D,X+24,Y+380,g,24,312,13,13,'checkbox'); d(D,X,Y+402,g,0,334,404,46,'bottom + buttons')

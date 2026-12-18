import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB')
x0,x1,y0,y1=map(int,sys.argv[2:6])
m={(0,0,0):'#',(255,255,255):'.',(192,192,192):' ',(128,128,128):'+',(0,0,128):'=',(0,128,128):'~',(255,255,0):'y',(0,0,255):'b',(128,0,0):'r',(255,0,0):'R',(0,128,0):'g',(128,128,0):'o',(128,0,128):'p'}
print('     '+''.join(str(x//10%10) if x%10==0 else ' ' for x in range(x0,x1)))
for y in range(y0,y1): print(f'{y:4d} '+''.join(m.get(im.getpixel((x,y)),'?') for x in range(x0,x1)))

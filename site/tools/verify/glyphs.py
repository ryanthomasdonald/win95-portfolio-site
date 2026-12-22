from PIL import Image
o=lambda f:Image.open(f).convert('RGB')
M=o('png1x/z11-42-27AM.png'); D=o('png1x/z11-40-11AM.png'); m=o('cmp_menu.png'); g=o('cmp_dlg.png')
def show(A,ax,ay,B,bx,by,w,h,name,cols):
    a=[[A.getpixel((ax+x,ay+y)) in cols for x in range(w)] for y in range(h)]; b=[[B.getpixel((bx+x,by+y)) in cols for x in range(w)] for y in range(h)]
    if a==b: print('==',name,'identical'); return
    print('!!',name)
    for y in range(h): print(''.join('#' if v else '.' for v in a[y])+'   '+''.join('#' if v else '.' for v in b[y]))
K=(0,0,0); W=(255,)*3
L1=['Accessories','Internet Explorer','Microsoft Games','Online Services','POV v3.5*','StartUp','Fast Assembler','Hover!','Microsoft NetMeeting','MS-DOS Prompt','POV-Ray for Windows','Super Pi','Windows Explorer','Windows Messaging']
for i,l in enumerate(L1): show(M,153+26,12+20*i+5,m,147+26,480+20*i+5,135,14,l,(W,) if i==4 else (K,))
L2=['License Agreement','POV-Ray*','Read Me','Tutorial and Reference Manual','Uninstall POV-Ray for Windows']
for i,l in enumerate(L2): show(M,323+26,92+20*i+5,m,317+26,560+20*i+5,152,14,l,(W,) if i==1 else (K,))
show(D,8+3,6+6,g,3,6,110,13,'title bold',(W,))

from PIL import Image
NAVY=(0,0,128)
def origin(im):
    # title bar: first row with a long navy run; inner-left = its first navy column
    for y in range(im.height):
        xs=[x for x in range(im.width) if im.getpixel((x,y))==NAVY]
        if len(xs)>100: return min(xs), y

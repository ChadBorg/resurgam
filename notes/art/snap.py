"""Puts every picture in a folder back into his style: his blocks, his colours, nothing else.
   python3 snap.py folder-in folder-out [cerberus]      (needs Pillow; cerberus also allows the coat colours)"""
import sys,pathlib,collections
from PIL import Image
GREEN=(0,177,64); BLOCK=768/65.4545                      # one small block of bat.png
HIS=[(27,23,31),(43,37,49),(68,59,77),(109,96,121),(196,33,59),(255,47,73),     # body, wing, arm, outline, ears, eyes
     (140,26,47),(184,51,74),(246,220,200),(241,232,213),(255,255,255)]         # flesh, light flesh, tendon, bone, teeth
MORE=[(84,22,42),(58,15,28),(217,174,79),(141,127,156)]  # only for Cerberus: coat, its shade, braid, crow's legs
PAL=[GREEN]+HIS+(MORE if 'cerberus' in sys.argv[3:] else []); seen={}
def near(c):
    if c not in seen: seen[c]=min(PAL,key=lambda p:.3*(c[0]-p[0])**2+.59*(c[1]-p[1])**2+.11*(c[2]-p[2])**2)
    return seen[c]
def snap(im):
    n=round(768/BLOCK); px=im.convert('RGB').resize((n*5,n*5),Image.BOX).load(); out=Image.new('RGB',(n,n))
    for y in range(n):
        for x in range(n): out.putpixel((x,y),collections.Counter(near(px[x*5+i,y*5+j]) for i in range(1,4) for j in range(1,4)).most_common(1)[0][0])     # the colour most of the block has
    return out.resize((n*12,n*12),Image.NEAREST)
if __name__=='__main__':
    o=pathlib.Path(sys.argv[2]); o.mkdir(parents=True,exist_ok=True)
    for f in sorted(pathlib.Path(sys.argv[1]).glob('*.png')): snap(Image.open(f)).save(o/f.name)

# Joins screenshots from tools/out into one picture.  python tools/sheet.py out.png name name ...
import sys
from PIL import Image
o,*n=sys.argv[1:]; w=900; ims=[Image.open(f'tools/out/{x}.png').convert('RGB') for x in n]; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; h=max(i.height for i in ims); s=Image.new('RGB',(w*2,h*(-(-len(ims)//2))))
for k,i in enumerate(ims): s.paste(i,((k%2)*w,(k//2)*h))
s.save(f'tools/out/{o}')

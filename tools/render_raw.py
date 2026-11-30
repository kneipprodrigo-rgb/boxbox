import sys; sys.path.insert(0,'.')
from geo import *
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.load_default()
for i in IDS:
    pr, p = load(i)
    gap = math.dist(p[0], p[-1])
    q = resample(p, 200)
    xs=[a for a,b in q]; ys=[b for a,b in q]
    W=600; m=40; s=(W-2*m)/max(max(xs)-min(xs), max(ys)-min(ys))
    T=lambda a,b:(m+(a-min(xs))*s, W-m-(b-min(ys))*s)
    im=Image.new('RGB',(W,W),'white'); d=ImageDraw.Draw(im)
    d.line([T(*a) for a in q]+[T(*q[0])], fill='black', width=5)
    for k in range(0,200,10):
        x,y=T(*q[k]); d.ellipse([x-4,y-4,x+4,y+4], fill='red' if k else 'green'); d.text((x+6,y-6), str(k), fill='blue', font=F)
    d.text((5,5), f"{i} {pr['Name']} L={length(p):.0f} real={pr.get('length')} gap={gap:.0f} n={len(p)} area={'CCW' if area(q)>0 else 'CW'}", fill='black', font=F)
    im.save(f'/tmp/trk/{i}.png')
    print(i, pr['Name'], round(length(p)), pr.get('length'), round(gap), len(p), 'CCW' if area(q)>0 else 'CW')

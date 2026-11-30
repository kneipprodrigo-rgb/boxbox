import sys, json, math; sys.path.insert(0,'.')
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from casa import *
res = json.load(open('/tmp/trk/casa.json'))
F = ImageFont.load_default(size=18) if hasattr(ImageFont, 'load_default') else None
for i, r in res.items():
    im, _ = carrega(IMGS[i][0], IMGS[i][1])
    im = im.convert('RGB'); d = ImageDraw.Draw(im)
    pr, p = load(i); q = resample(p, 200)
    D = np.array([(x, -y) for x, y in q])
    P = rot(D, math.radians(r['graus'])) * r['s'] + [r['tx'], r['ty']]
    d.line([tuple(a) for a in P] + [tuple(P[0])], fill=(255, 0, 0), width=2)
    for k in range(0, 200, 5):
        x, y = P[k]; col = (0, 160, 0) if k == 0 else (255, 0, 0)
        d.ellipse([x-3, y-3, x+3, y+3], fill=col)
        if k % 10 == 0: d.text((x+5, y-9), str(k), fill=(0, 0, 255), font=F)
    im.save(f'/tmp/trk/ov_{i}.png')

# Alinha o traçado (GeoJSON) com as imagens enviadas: acha rotação/escala/posição
import sys, json, math; sys.path.insert(0,'.')
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree
from geo import *
UP = '/mnt/user-data/uploads/'
IMGS = {  # id: (arquivo, recorte x0,y0,x1,y1 ou None)
 'au-1953': ('b4def7f7-image.png', (0, 900, 984, 1480)),
 'bh-2002': ('b124ad10-image.png', None),
 'sa-2021': ('c2384f32-image.png', None),
 'cn-2004': ('39e20831-image.png', None),
 'mc-1929': ('05cb6062-image.png', None),
 'ae-2009': ('c2778f23-image.png', None),
 'qa-2004': ('ff64311d-image.png', None),
 'ca-1978': ('4ef08480-image.png', None),
 'us-2022': ('73193c4e-image.png', None),
 'us-2012': ('7e773804-image.png', None),
 'us-2023': ('e39e9956-image.png', None),
}
def carrega(f, crop):
    im = Image.open(UP+f).convert('RGBA')
    bg = Image.new('RGBA', im.size, (255,255,255,255)); bg.alpha_composite(im)
    im = bg.convert('RGB')
    if crop: im = im.crop(crop)
    a = np.asarray(im).astype(float)
    lum = a[...,0]*.299 + a[...,1]*.587 + a[...,2]*.114
    return im, lum < 85
def pontos_dados(i, n=400):
    pr, p = load(i); q = resample(p, n)
    return np.array([(x, -y) for x, y in q])  # y para baixo
def rot(P, th):
    c, s = math.cos(th), math.sin(th)
    return P @ np.array([[c, s], [-s, c]])
def avalia(P, dt, tree):
    h, w = dt.shape
    xi = np.clip(P[:,0].round().astype(int), 0, w-1); yi = np.clip(P[:,1].round().astype(int), 0, h-1)
    d1 = dt[yi, xi].mean()
    d2, _ = cKDTree(P).query(tree, k=1)
    return d1 + 0.5*np.median(d2)
def casa(i):
    f, crop = IMGS[i]
    im, m = carrega(f, crop)
    m = ndimage.binary_opening(m, iterations=1)
    dt = ndimage.distance_transform_edt(~m)
    ys, xs = np.nonzero(m)
    x0, x1 = np.percentile(xs, [0.5, 99.5]); y0, y1 = np.percentile(ys, [0.5, 99.5])
    amostra = np.column_stack([xs, ys])[np.random.default_rng(1).choice(len(xs), min(3000, len(xs)), replace=False)]
    D = pontos_dados(i)
    best = None
    for esp in (False, True):
        D0 = D * np.array([-1, 1]) if esp else D
        for g in range(0, 360, 2):
            P = rot(D0, math.radians(g))
            bx0, by0 = P.min(0); bx1, by1 = P.max(0)
            s = math.sqrt((x1-x0)*(y1-y0) / ((bx1-bx0)*(by1-by0)))
            P = (P - [(bx0+bx1)/2, (by0+by1)/2]) * s + [(x0+x1)/2, (y0+y1)/2]
            sc = avalia(P, dt, amostra)
            if best is None or sc < best[0]: best = (sc, esp, g, s, (x0+x1)/2 - (bx0+bx1)/2*s, (y0+y1)/2 - (by0+by1)/2*s)
    sc, esp, g, s, tx, ty = best
    # refino local
    D0 = D * np.array([-1, 1]) if esp else D
    par = [float(g), s, tx, ty]; passo = [1.0, s*0.02, 4.0, 4.0]
    def custo(pp): return avalia(rot(D0, math.radians(pp[0])) * pp[1] + [pp[2], pp[3]], dt, amostra)
    cur = custo(par)
    for it in range(60):
        melhorou = False
        for k in range(4):
            for sg in (-1, 1):
                t = par[:]; t[k] += sg*passo[k]; c = custo(t)
                if c < cur: cur, par, melhorou = c, t, True
        if not melhorou: passo = [x*0.5 for x in passo]
    return dict(id=i, espelho=esp, graus=par[0], s=par[1], tx=par[2], ty=par[3], custo=cur, crop=crop)
if __name__ == '__main__':
    res = {}
    for i in IMGS:
        r = casa(i); res[i] = r; print(i, 'espelho' if r['espelho'] else '', round(r['graus'],1), round(r['custo'],2))
    json.dump(res, open('/tmp/trk/casa.json','w'), indent=1)

import json, math
IDS = ['au-1953','cn-2004','jp-1962','bh-2002','sa-2021','us-2022','ca-1978','mc-1929','es-1991','at-1969','gb-1948','be-1925','hu-1986','nl-1948','it-1922','es-2026','az-2016','sg-2008','us-2012','mx-1962','br-1940','us-2023','qa-2004','ae-2009']
def load(i):
    d = json.load(open(f'/tmp/f1c/circuits/{i}.geojson'))
    f = d['features'][0]
    g = f['geometry']
    cs = g['coordinates'] if g['type']=='LineString' else max(g['coordinates'], key=len)
    lat0 = sum(c[1] for c in cs)/len(cs); lon0 = sum(c[0] for c in cs)/len(cs)
    k = math.cos(math.radians(lat0))
    pts = [((c[0]-lon0)*111320*k, (c[1]-lat0)*110540) for c in cs]  # x east, y north (m)
    return f['properties'], pts
def length(p, closed=True):
    L = sum(math.dist(p[i], p[i+1]) for i in range(len(p)-1))
    if closed: L += math.dist(p[-1], p[0])
    return L
def resample(p, n):
    q = p + [p[0]]
    seg = [math.dist(q[i], q[i+1]) for i in range(len(q)-1)]
    L = sum(seg); out = []; j = 0; acc = 0
    for s in range(n):
        t = L*s/n
        while acc + seg[j] < t: acc += seg[j]; j += 1
        u = (t-acc)/seg[j] if seg[j] else 0
        out.append((q[j][0]+(q[j+1][0]-q[j][0])*u, q[j][1]+(q[j+1][1]-q[j][1])*u))
    return out
def area(p):
    return sum(p[i][0]*p[(i+1)%len(p)][1]-p[(i+1)%len(p)][0]*p[i][1] for i in range(len(p)))/2

# Gera pistas.js com os traçados reais (dados abertos: github.com/bacinger/f1-circuits, licença MIT)
import sys, json, math; sys.path.insert(0, '.')
import numpy as np
from geo import load, resample
casa = json.load(open('/tmp/trk/casa.json'))
# id do jogo -> (id do GeoJSON, ponto da largada em 1/200 de volta, inverter sentido?)
MAPA = {
 'aus': ('au-1953', 195, 0), 'chn': ('cn-2004', 192, 0), 'jpn': ('jp-1962', 0, 0), 'bhr': ('bh-2002', 4, 0),
 'sau': ('sa-2021', 0, 0), 'mia': ('us-2022', 194, 0), 'can': ('ca-1978', 8, 0), 'mon': ('mc-1929', 145, 0),
 'esp': ('es-1991', 0, 0), 'aut': ('at-1969', 0, 0), 'gbr': ('gb-1948', 0, 0), 'bel': ('be-1925', 0, 0),
 'hun': ('hu-1986', 0, 0), 'ned': ('nl-1948', 0, 0), 'ita': ('it-1922', 0, 0), 'mad': ('es-2026', 0, 0),
 'aze': ('az-2016', 0, 0), 'sgp': ('sg-2008', 2, 1), 'usa': ('us-2012', 188, 0), 'mex': ('mx-1962', 0, 0),
 'bra': ('br-1940', 0, 0), 'lvg': ('us-2023', 195, 0), 'qat': ('qa-2004', 0, 0), 'abu': ('ae-2009', 194, 0),
}
W, H, M, N = 640, 400, 30, 240
def rot(P, th):
    c, s = math.cos(th), math.sin(th)
    return P @ np.array([[c, s], [-s, c]])
def encaixa(P):
    x0, y0 = P.min(0); x1, y1 = P.max(0)
    k = min((W - 2*M) / (x1 - x0), (H - 2*M) / (y1 - y0))
    return (P - [(x0+x1)/2, (y0+y1)/2]) * k + [W/2, H/2], k
def sep_min(P):
    # distância típica entre trechos que não são vizinhos (ignora cruzamentos de ponte, como em Suzuka)
    n = len(P); ds = []
    for i in range(n):
        d = np.hypot(*(P - P[i]).T)
        j = np.arange(n); gap = np.minimum(abs(j - i), n - abs(j - i))
        ds.append(d[gap > n * 0.06].min())
    return float(np.percentile(ds, 4))
out = {}
for jid, (gid, ini, inv) in MAPA.items():
    pr, p = load(gid)
    q = resample(p, 200)
    if inv: q = q[::-1]; ini = (200 - ini) % 200
    q = q[ini:] + q[:ini]
    q = resample(q, N)
    D = np.array([(x, -y) for x, y in q])
    if gid in casa:
        th = math.radians(casa[gid]['graus'])
    else:
        cand = []
        for g in range(0, 360, 1):
            _, k = encaixa(rot(D, math.radians(g)))
            ang = min(g, 360 - g)
            cand.append((k, -ang, g))
        kmax = max(c[0] for c in cand)
        g = max((c for c in cand if c[0] >= kmax * 0.97), key=lambda c: c[1])[2]
        th = math.radians(g)
    P, k = encaixa(rot(D, th))
    sm = sep_min(P)
    larg = float(np.clip(sm * 0.75, 7, 16))
    larg = {'sgp': 9.5}.get(jid, larg)  # em Singapura as pontes Anderson e Esplanade quase se encostam
    # lado do box: o que tem mais espaço livre perto da largada
    def folga(lado):
        tot = 1e9
        for f in range(-14, 13):
            a, b = P[f % N], P[(f + 1) % N]
            t = (b - a) / (np.hypot(*(b - a)) or 1)
            nrm = np.array([-t[1], t[0]]) * lado
            pt = a + nrm * (larg / 2 + 5)
            d = np.hypot(*(P - pt).T)
            j = np.arange(N); gap = np.minimum(abs(j - f % N), N - abs(j - f % N))
            d = d[gap > 20]
            tot = min(tot, d.min())
        return tot
    box = 1 if folga(1) >= folga(-1) else -1
    out[jid] = {'p': [int(round(v)) for xy in P for v in xy], 'l': round(larg, 1), 'b': box, 'km': round(pr['length'] / 1000, 3), 'nome': pr['Name']}
    print(jid, gid, 'larg', round(larg, 1), 'sep', round(sm, 1), 'box', box, 'esc', round(k * 1000, 1), 'px/km')
js = '/* Traçados reais (dados abertos de github.com/bacinger/f1-circuits, licença MIT), simplificados para a tela 640x400 */\nconst PISTAS = ' + json.dumps({k: {kk: vv for kk, vv in v.items() if kk != 'nome'} for k, v in out.items()}, separators=(',', ':')) + ';\n'
open('/home/claude/boxbox/pistas.js', 'w').write(js)
json.dump({k: v['nome'] for k, v in out.items()}, open('/tmp/trk/nomes.json', 'w'), ensure_ascii=False, indent=1)
print(len(js), 'bytes')

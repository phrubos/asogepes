"""Lakitelek 2026: NDVI strips (April, June) and the NDVI along each plot for the site, from the Pix4Dfields NDVI layers.
Every date has its own scale: 2nd..98th percentile of the plots without the headlands -> 0..100 ("weaker .. stronger within the field").
Also the check with the 35 soil points. Usage: P4_ROOT=<apphoz_2026> py -I scripts/drone/ndvi_strips.py <out dir>"""
import json, math, os, sys
sys.stdout.reconfigure(encoding='utf-8')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy import ndimage as ndi
import draft as D

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
W = 1800; X0, X1, Y0, Y1 = 116, 1682, 120, 474  # same window as strips.py
geom = D.load_geom('LK'); aff, *_ = D.frame_for(geom); dpx = math.hypot(aff.a, aff.d)
s = (X1 - X0) / W; H = round((Y1 - Y0) / s); a2 = aff * Affine.translation(X0, Y0) * Affine.scale(s); inv = ~a2; M = dpx * s
plots = sorted([(n, np.array([inv * tuple(q) for q in p])) for n, p in geom['polys']], key=lambda t: t[1][:, 1].mean())
lab = np.zeros((H, W), int); core = np.zeros((H, W), int); stat = np.zeros((H, W), int)
for i, (n, p) in enumerate(plots):
    m = rasterize([({'type': 'Polygon', 'coordinates': [p.tolist()]}, 1)], out_shape=(H, W)).astype(bool)
    lab[m] = i + 1; c = ndi.binary_erosion(m, iterations=int(1.5 / M)); core[c] = i + 1
    xs = np.where(m.any(0))[0]; d = c.copy(); d[:, :xs.min() + int(18 / M)] = False; d[:, xs.max() - int(18 / M):] = False; stat[d] = i + 1
ok = ndi.binary_closing(lab > 0, iterations=4)
stops = np.array([[58, 40, 27], [126, 92, 58], [205, 176, 116], [128, 152, 84], [54, 92, 46]], float)
BIN = 5.0; n_bin = int(W * M // BIN); prof = {}; F = {}
for key, date, d in (('LK_0410', '2026-04-10', 'apr'), ('LK_0605', '2026-06-05', 'jun')):
    arc = D.Arc(D.arc_path(D.FLIGHTS[key]['arc']))
    with arc.open('NDVI') as ds:
        v, _ = D.render(ds, a2, W, H)
    v = v[0]; good = ok & (v > -1)
    f = ndi.gaussian_filter(np.where(good, v, 0), 0.6 / M) / np.maximum(ndi.gaussian_filter(good.astype(float), 0.6 / M), 1e-3); F[d] = f
    lo, hi = np.percentile(f[stat > 0], [2, 98]); t = np.clip((f - lo) / (hi - lo), 0, 1); u = t * 4; i = np.minimum(u.astype(int), 3); fr = (u - i)[..., None]
    rgb = stops[i] * (1 - fr) + stops[i + 1] * fr; rgb[~ok] = (32, 26, 22)
    Image.fromarray(rgb.astype(np.uint8)).save(f'{out}/ndvi_{date}.jpg', quality=84, optimize=True, progressive=True)
    z = (f - lo) / (hi - lo) * 100; rows = []
    for k in range(1, 8):
        r = []
        for b in range(n_bin):
            sl = slice(int(b * BIN / M), int((b + 1) * BIN / M)); m = stat[:, sl] == k
            r.append(int(round(float(np.clip(z[:, sl][m].mean(), 0, 100)))) if m.sum() > 60 else None)
        rows.append(r)
    prof[d] = rows; print(date, 'NDVI scale %.3f..%.3f' % (lo, hi))
first = min(b for b in range(n_bin) if all(prof[d][k][b] is not None for d in prof for k in range(7)))
last = max(b for b in range(n_bin) if all(prof[d][k][b] is not None for d in prof for k in range(7)))
res = dict(binM=BIN, lengthM=round(W * M, 1), from_=first * BIN, to=(last + 1) * BIN, **{d: [r[first:last + 1] for r in prof[d]] for d in prof})
json.dump(res, open(f'{out}/profiles.json', 'w'), separators=(',', ':'))
print('bins', first, last, 'gaps', sum(x is None for d in prof for r in res[d] for x in r), 'r per plot apr-jun', [round(float(np.corrcoef(res['apr'][k], res['jun'][k])[0, 1]), 2) for k in range(7)])
# the 35 soil points of 2026 (lat, lon, water 10 cm Apr/May, 20 cm Apr/May, loose layer Apr/May)
P = """1 46.913649 20.006401 9.3 18.0 10.2 16.3 41 20;1 46.913312 20.006947 5.9 16.6 8.4 15.7 39 26;1 46.913023 20.007584 4.9 14.4 7.2 14.1 43 21;1 46.912630 20.008166 6.7 13.8 5.4 13.0 43 27;1 46.912246 20.008807 6.2 15.3 9.8 14.6 39 20
2 46.912144 20.009011 6.9 14.4 9.3 15.8 29 19;2 46.912389 20.008493 4.8 15.3 6.2 13.2 36 22;2 46.912686 20.007800 4.4 15.0 5.5 15.0 23 23;2 46.913022 20.007214 6.7 16.2 8.0 16.2 25 20;2 46.913322 20.006672 7.8 18.1 11.1 17.7 25 18
3 46.913496 20.006254 9.8 17.8 12.7 17.6 24 20;3 46.913124 20.006805 7.9 18.5 8.4 16.2 23 18;3 46.912862 20.007233 8.8 18.2 9.6 17.2 23 20;3 46.912503 20.007898 7.2 16.5 6.9 16.4 22 22;3 46.912223 20.008468 5.2 16.0 6.4 15.7 23 18
4 46.912196 20.008414 6.1 16.3 10.1 13.3 34 23;4 46.912481 20.007834 6.3 17.1 8.6 17.3 32 21;4 46.912760 20.007287 7.0 17.0 9.9 18.1 30 20;4 46.912984 20.006807 8.8 17.0 10.6 17.0 36 19;4 46.913261 20.006269 7.4 16.6 8.8 17.5 32 24
5 46.913333 20.006014 10.7 18.6 11.5 18.7 31 22;5 46.913031 20.006564 9.2 19.3 8.8 18.4 32 22;5 46.912738 20.007075 7.6 18.2 7.3 17.2 36 22;5 46.912425 20.007589 7.7 17.9 8.0 16.4 34 24;5 46.912104 20.008118 10.0 15.9 10.5 16.0 36 24
6 46.912101 20.008096 10.8 16.4 12.9 15.2 37 23;6 46.912352 20.007563 7.3 17.3 8.5 16.9 36 24;6 46.912592 20.007020 9.7 17.4 9.2 16.9 34 23;6 46.912882 20.006468 6.4 16.9 11.3 17.4 33 23;6 46.913177 20.005936 9.3 16.6 9.3 16.6 35 21
7 46.913193 20.005775 11.0 17.5 12.7 17.4 34 20;7 46.912884 20.006308 10.3 17.0 11.0 15.7 31 23;7 46.912608 20.006824 9.3 18.7 9.5 17.7 33 19;7 46.912305 20.007320 8.9 16.7 8.9 14.8 32 20;7 46.911997 20.007769 13.6 17.6 14.0 17.6 32 23"""
A = np.array([[float(x) for x in l.split()] for l in P.replace('\n', ';').split(';')])
xy = D.to_utm(A[:, [2, 1]]); px = np.array([inv * tuple(q) for q in xy]); pl = A[:, 0].astype(int)
hit = [lab[int(np.clip(y, 0, H - 1)), int(np.clip(x, 0, W - 1))] for x, y in px]
print('points in their own plot', sum(a == b for a, b in zip(hit, pl)), 'of 35', 'x m', (px[:, 0] * M).round().astype(int).tolist(), 'y m', (px[:, 1] * M).round().astype(int).tolist())
g = {d: ndi.gaussian_filter(F[d], 2 / M) for d in F}
val = {d: np.array([g[d][int(np.clip(y, 0, H - 1)), int(np.clip(x, 0, W - 1))] for x, y in px]) for d in g}
demean = lambda v: v - np.array([v[pl == k].mean() for k in pl])
rng = np.random.default_rng(1)
for d in val:
    for nm, c in (('water10 apr', 3), ('water10 may', 4), ('water20 apr', 5), ('water20 may', 6), ('loose apr', 7), ('loose may', 8)):
        a, b = demean(val[d]), demean(A[:, c]); r = np.corrcoef(a, b)[0, 1]
        perm = []
        for _ in range(4000):
            q = b.copy()
            for k in range(1, 8): q[pl == k] = rng.permutation(q[pl == k])
            perm.append(abs(np.corrcoef(a, q)[0, 1]))
        print('points', d, nm, 'within plots r=%.2f p=%.3f' % (r, np.mean(np.array(perm) >= abs(r))), '| all r=%.2f' % np.corrcoef(val[d], A[:, c])[0, 1])
print('NDVI apr-jun at the points within plots r=%.2f' % np.corrcoef(demean(val['apr']), demean(val['jun']))[0, 1])

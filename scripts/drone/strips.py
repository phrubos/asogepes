"""Lakitelek 2026: the whole field lying down at the three dates (plots horizontal, I. on top), as orthophoto and as a greenness map.
Greenness = (2G - R - B) / (R + G + B) of the orthophoto, smoothed with sigma 1.5 m over the plots only; every date has its own
colour scale (2nd..98th percentile of that date). Also writes grid.json: percentile rank (0..100) of each 2.5 m cell within its date.
Usage: P4_ROOT=<apphoz_2026> py -I scripts/drone/strips.py <out dir> [width px]"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy import ndimage as ndi
import draft as D

out = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 1800
X0, X1, Y0, Y1 = 116, 1682, 120, 474  # draft px
geom = D.load_geom('LK'); aff, *_ = D.frame_for(geom); dpx = math.hypot(aff.a, aff.d); inv = ~aff
s = (X1 - X0) / W; H = round((Y1 - Y0) / s); a2 = aff * Affine.translation(X0, Y0) * Affine.scale(s); m_px = dpx * s; inv2 = ~a2
os.makedirs(out, exist_ok=True)
print('size', W, H, '%.1f x %.1f m' % (W * m_px, H * m_px))
plots = sorted([(n, np.array([inv2 * tuple(q) for q in p])) for n, p in geom['polys']], key=lambda t: t[1][:, 1].mean())
meta = []
lab = np.zeros((H, W), int)
for i, (n, p) in enumerate(plots):
    ys = np.sort(p[:, 1]); xs = np.sort(p[:, 0])
    meta.append(dict(n=n, top=round(100 * ys[:2].mean() / H, 2), bottom=round(100 * ys[-2:].mean() / H, 2), left=round(100 * xs[:2].mean() / W, 2), right=round(100 * xs[-2:].mean() / W, 2)))
    lab[rasterize([({'type': 'Polygon', 'coordinates': [p.tolist()]}, 1)], out_shape=(H, W)).astype(bool)] = i + 1
print(json.dumps(meta))
# site palette: dark soil brown -> brown -> straw -> green
stops = np.array([[58, 40, 27], [126, 92, 58], [205, 176, 116], [128, 152, 84], [54, 92, 46]], float)
grid = {}
CW = max(1, round(2.5 / m_px))
for key, date in {'LK_0410': '04-10', 'LK_0605': '06-05', 'LK_0725': '07-25'}.items():
    arc = D.Arc(D.arc_path(D.FLIGHTS[key]['arc']))
    with arc.open(D.FLIGHTS[key]['ortho']) as ds:
        arr, nod = D.render(ds, a2, W, H)
    print(key, 'empty', round(float((arr[3] == 0).mean()), 4) if arr.shape[0] == 4 else 0)
    D.to_rgb(arr, nod, 'o').save(f'{out}/orto_{date}.jpg', quality=80, optimize=True, progressive=True)
    f = arr[:3].astype(float); g = (2 * f[1] - f[0] - f[2]) / (f.sum(0) + 1)
    ok = ndi.binary_closing(lab > 0, iterations=4); sg = 1.5 / m_px
    g = ndi.gaussian_filter(np.where(ok, g, 0), sg) / np.maximum(ndi.gaussian_filter(ok.astype(float), sg), 1e-3)
    lo, hi = np.percentile(g[ok], [2, 98]); t = np.clip((g - lo) / (hi - lo), 0, 1) * (len(stops) - 1)
    i = np.minimum(t.astype(int), len(stops) - 2); fr = (t - i)[..., None]
    rgb = stops[i] * (1 - fr) + stops[i + 1] * fr; rgb[~ok] = (32, 26, 22)
    Image.fromarray(rgb.astype(np.uint8)).save(f'{out}/zold_{date}.jpg', quality=84, optimize=True, progressive=True)
    srt = np.sort(g[ok]); rank = np.searchsorted(srt, g) / len(srt) * 100
    rows = []
    for q in range(1, 8):
        m = lab == q
        rows.append([int(round(rank[:, c:c + CW][m[:, c:c + CW]].mean())) if m[:, c:c + CW].sum() > 20 else -1 for c in range(0, W, CW)])
    grid[date] = rows
    print(date, 'range %.3f..%.3f' % (lo, hi), 'plot mean rank', [round(float(rank[lab == q].mean())) for q in range(1, 8)])
json.dump(dict(cols=len(grid['04-10'][0]), plots=meta, ranks=grid), open(f'{out}/grid.json', 'w'))

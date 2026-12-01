"""Lakitelek 2026: the Pix4Dfields index layers of the three flights on one grid, with checks.
1 registration between the dates, 2 plot statistics, 3 plot share of the variance, 4 repeat of the patches between dates (block bootstrap),
5 step at the plot borders against placebo lines inside the plots. Saves <out>/<index>_<date>.npy and a contact sheet.
Usage: P4_ROOT=<apphoz_2026> py -I scripts/drone/indices.py <out dir>"""
import math, os, sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from rasterio.features import rasterize
from rasterio.transform import Affine
from scipy import ndimage as ndi
import draft as D

out = sys.argv[1]; os.makedirs(out, exist_ok=True)
M = 0.25
X0, X1, Y0, Y1 = 116, 1682, 120, 474
geom = D.load_geom('LK'); aff, *_ = D.frame_for(geom); dpx = math.hypot(aff.a, aff.d); s = M / dpx
W, H = int((X1 - X0) / s), int((Y1 - Y0) / s)
a2 = aff * Affine.translation(X0, Y0) * Affine.scale(s); inv = ~a2
plots = sorted([(n, np.array([inv * tuple(q) for q in p])) for n, p in geom['polys']], key=lambda t: t[1][:, 1].mean())
lab = np.zeros((H, W), int); core = np.zeros((H, W), int)
HEAD = int(18 / M)
for i, (n, p) in enumerate(plots):
    m = rasterize([({'type': 'Polygon', 'coordinates': [p.tolist()]}, 1)], out_shape=(H, W)).astype(bool)
    lab[m] = i + 1; c = ndi.binary_erosion(m, iterations=int(1.5 / M)); xs = np.where(m.any(0))[0]
    c[:, :xs.min() + HEAD] = False; c[:, xs.max() - HEAD:] = False; core[c] = i + 1
DATES = {'LK_0410': 'apr', 'LK_0605': 'jun', 'LK_0725': 'jul'}
IDX = ['NDVI', 'NDRE', 'GNDVI', 'LCI', 'MCARI']
R, gray = {}, {}
for key, d in DATES.items():
    arc = D.Arc(D.arc_path(D.FLIGHTS[key]['arc']))
    print(key, os.path.basename(os.path.dirname(arc.path)))
    multi = [n for n in arc.byname if n.lower().endswith('_multi') and n.startswith(('0410', '0605', '0726')[list(DATES).index(key)])][0]
    with arc.open(multi) as ds:
        b, _ = D.render(ds, a2, W, H); bad = b[3] <= 0
    calc = {'NDVI': (b[3] - b[1]) / (b[3] + b[1] + 1e-9), 'NDRE': (b[3] - b[2]) / (b[3] + b[2] + 1e-9), 'GNDVI': (b[3] - b[0]) / (b[3] + b[0] + 1e-9)}
    gray[d] = b[1]
    print('  reflectance median G R RE NIR', [round(float(np.median(b[k][core > 0])), 3) for k in range(4)], 'bad %.4f' % bad.mean())
    for ix in IDX:
        with arc.open(ix) as ds:
            v, nod = D.render(ds, a2, W, H)
        v = v[0]; v[(v < -2) | (v > 5)] = np.nan; R[ix, d] = v
        np.save(f'{out}/{ix}_{d}.npy', v)
        if ix in calc:
            df = (v - calc[ix])[core > 0]; print('  ', ix, 'layer vs own formula: median diff %.4f, p99 |diff| %.4f' % (np.nanmedian(df), np.nanpercentile(abs(df), 99)))
# 1 registration (phase correlation of the high-passed NDVI)
def shift(a, b):
    f = lambda z: (lambda y: (y - ndi.gaussian_filter(y, 12)))(np.nan_to_num(z, nan=float(np.nanmedian(z))))
    A, B = np.fft.fft2(f(a)), np.fft.fft2(f(b)); cc = np.abs(np.fft.ifft2(A * B.conj() / (abs(A * B.conj()) + 1e-9)))
    cc = ndi.gaussian_filter(cc, 1); y, x = np.unravel_index(cc.argmax(), cc.shape)
    return ((y + H // 2) % H - H // 2) * M, ((x + W // 2) % W - W // 2) * M, cc.max() / cc.std()
for p, q in (('apr', 'jun'), ('jun', 'jul'), ('apr', 'jul')):
    print('shift', p, q, 'NDVI y %.2f x %.2f m, peak/sd %.1f' % shift(R['NDVI', p], R['NDVI', q]), '| red y %.2f x %.2f m, peak/sd %.1f' % shift(gray[p], gray[q]))
# 2-3
def smooth(v, sig_m, mask):
    ok = mask & np.isfinite(v)
    return ndi.gaussian_filter(np.where(ok, v, 0), sig_m / M) / np.maximum(ndi.gaussian_filter(ok.astype(float), sig_m / M), 1e-3)
S = {}
for ix in IDX:
    for d in DATES.values():
        v = R[ix, d]; f = smooth(v, 2, lab > 0); S[ix, d] = f; L = core[core > 0]; y = f[core > 0]
        mean = np.array([np.nanmean(v[core == k]) for k in range(1, 8)]); med = [y[L == k].mean() for k in range(1, 8)]
        print(ix, d, 'plot means', mean.round(3), 'range %.3f' % (mean.max() - mean.min()), '| field sd(2m) %.3f' % y.std(), '| within-plot sd', np.round([y[L == k].std() for k in range(1, 8)], 3),
              '| plot share %.0f%%' % (100 * np.var(np.array(med)[L - 1]) / y.var()))
# 4: repeat between dates: within-plot residuals, 10 m blocks, bootstrap over 30 m columns
rng = np.random.default_rng(1); bl = int(10 / M)
def blocks(f):
    out_ = []
    for k in range(1, 8):
        for c in range(0, W, bl):
            m = core[:, c:c + bl] == k
            out_.append(f[:, c:c + bl][m].mean() if m.sum() > 400 else np.nan)
    return np.array(out_).reshape(7, -1)
for ix in ('NDVI', 'NDRE', 'GNDVI'):
    B = {d: blocks(S[ix, d]) for d in DATES.values()}
    for p, q in (('apr', 'jun'), ('jun', 'jul'), ('apr', 'jul')):
        a, b = (B[d] - np.nanmean(B[d], 1, keepdims=True) for d in (p, q)); ok = np.isfinite(a) & np.isfinite(b)
        r = np.corrcoef(a[ok], b[ok])[0, 1]; n = a.shape[1]; bs = []
        for _ in range(800):
            c = np.concatenate([np.arange(g * 3, min(n, g * 3 + 3)) for g in rng.integers(0, math.ceil(n / 3), math.ceil(n / 3))]); o = ok[:, c]
            bs.append(np.corrcoef(a[:, c][o], b[:, c][o])[0, 1])
        print('repeat', ix, p, q, 'r=%.2f  95%% CI %.2f..%.2f' % (r, *np.percentile(bs, [2.5, 97.5])), 'per plot', [round(float(np.corrcoef(a[k][ok[k]], b[k][ok[k]])[0, 1]), 2) for k in range(7)])
    for d in DATES.values():
        prof = np.array([np.nanmean(B[d][k]) for k in range(7)]); b = B[d]
        print('neighbours', ix, d, [round(float(np.corrcoef(b[k][(o := np.isfinite(b[k]) & np.isfinite(b[k + 1]))], b[k + 1][o])[0, 1]), 2) for k in range(6)], '| along-field column share %.0f%%' % (100 * np.nanvar(np.nanmean(b - np.nanmean(b, 1, keepdims=True), 0)) / np.nanvar(b - np.nanmean(b, 1, keepdims=True))))
# 5 border step: mean of the 1.5-4.5 m band below minus above each border, against the same at lines inside the plots
tops = [np.median(np.sort(p[:, 1])[:2]) for _, p in plots] + [np.median(np.sort(plots[-1][1][:, 1])[-2:])]
xs = np.arange(HEAD + 20, W - HEAD - 20)
def step(v, y):
    y = int(round(y)); g0, g1 = int(1.5 / M), int(4.5 / M)
    dd = np.nanmean(v[y + g0:y + g1, xs], 0) - np.nanmean(v[y - g1:y - g0, xs], 0)
    seg = np.array([np.nanmean(x) for x in np.array_split(dd, 14)]); return np.nanmean(dd), (np.sign(seg) == np.sign(np.nanmean(dd))).mean()
for ix in ('NDVI', 'NDRE'):
    for d in DATES.values():
        v = R[ix, d]; st = [step(v, t) for t in tops[1:7]]; pl = []
        for k in range(7):
            for y in np.arange(tops[k] + 4.5 / M, tops[k + 1] - 4.5 / M, 1 / M): pl.append(abs(step(v, y)[0]))
        print('border step', ix, d, [f'{a:+.3f} ({b:.0%})' for a, b in st], '| inside plots |step| median %.3f p90 %.3f n=%d' % (np.median(pl), np.percentile(pl, 90), len(pl)))
# contact sheet, each date stretched to its own 2-98 %
stops = np.array([[58, 40, 27], [126, 92, 58], [205, 176, 116], [128, 152, 84], [54, 92, 46]], float)
sheet = Image.new('RGB', (W, (H + 26) * 9), (20, 16, 12)); dr = ImageDraw.Draw(sheet); y = 0
for ix in ('NDVI', 'NDRE', 'GNDVI'):
    for d in DATES.values():
        f = smooth(R[ix, d], 0.5, lab > 0); lo, hi = np.nanpercentile(f[core > 0], [2, 98]); t = np.clip((f - lo) / (hi - lo), 0, 1) * 4; i = np.minimum(t.astype(int), 3); fr = (t - i)[..., None]
        sheet.paste(Image.fromarray((stops[i] * (1 - fr) + stops[i + 1] * fr).astype(np.uint8)), (0, y + 26)); dr.text((6, y + 2), f'{ix} {d}  {lo:.3f}..{hi:.3f}', fill=(255, 230, 160), font=D.FONT_S)
        for tt in tops[1:7]: dr.line([(0, y + 26 + tt), (W, y + 26 + tt)], fill=(255, 255, 255))
        y += H + 26
sheet.save(f'{out}/sheet.png'); print('grid', W, H)

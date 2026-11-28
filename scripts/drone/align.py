"""Offset of the thermal layer against the ortho of the same flight, from field edges and roads (whole field, 10 cm/px).
Prints the shift in draft px to add to the thermal window in cut.py (--th-dx/--th-dy).
Usage: P4_ROOT=<apphoz_2026> py -I scripts/drone/align.py <flight> [<flight> ...]"""
import math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from rasterio.transform import Affine
import draft as D

def blur(v, s):
    ky = np.fft.fftfreq(v.shape[0])[:, None]; kx = np.fft.fftfreq(v.shape[1])[None, :]
    return np.fft.ifft2(np.fft.fft2(v) * np.exp(-2 * (np.pi * s) ** 2 * (kx ** 2 + ky ** 2))).real

def edges(a):
    g = a[:3].astype(float).mean(0) if a.dtype == np.uint8 else a[0].astype(float)
    g = blur(g, 2); gy, gx = np.gradient(g); m = np.hypot(gx, gy)
    return (m - m.mean()) / (m.std() + 1e-9)

CORNERS = {'HE': [(125, 125), (1675, 135), (125, 1285), (1675, 1285)]}  # field corners in draft px
if os.environ.get('AT'):  # one window centre 'x,y' in draft px instead of the corners
    CORNERS = {k: [tuple(map(float, os.environ['AT'].split(',')))] for k in ('HE', 'LK', 'VD')}


def shift(o, t, R):
    F = np.fft.fft2(o) * np.conj(np.fft.fft2(t)); r = np.fft.fftshift(np.fft.ifft2(F / (abs(F) + 1e-9)).real)
    cy, cx = r.shape[0] // 2, r.shape[1] // 2
    sub = r[cy - R:cy + R + 1, cx - R:cx + R + 1]; iy, ix = np.unravel_index(sub.argmax(), sub.shape)
    return ix - R, iy - R, sub.max() / (np.median(abs(r)) + 1e-12)


for key in sys.argv[1:]:
    cfg = D.FLIGHTS[key]; geom = D.load_geom(cfg['geom']); aff, *_ = D.frame_for(geom)
    dpx = math.hypot(aff.a, aff.d); cm = 0.05; s = cm / dpx; half = 30 / dpx   # 60 m windows
    arc = D.Arc(D.arc_path(cfg['arc'])); res = []
    for cx0, cy0 in CORNERS[cfg['geom']]:
        n = int(2 * half / s); caff = aff * Affine.translation(cx0 - half, cy0 - half) * Affine.scale(s)
        im = {}
        for role in ('ortho', 'termal'):
            with arc.open(cfg[role]) as ds:
                arr, _ = D.render(ds, caff, n, n)
            im[role] = edges(arr) * ((arr[3] > 0) if arr.shape[0] == 4 else 1)
        dx, dy, q = shift(im['ortho'], im['termal'], int(12 / cm))
        res.append((-dx * cm, -dy * cm, q))     # metres to move the thermal window
        print(f'  {key} corner ({cx0},{cy0}): thermal window {-dx*cm:+.2f} m x, {-dy*cm:+.2f} m y   peak/median {q:.0f}', flush=True)
    mx = float(np.median([r[0] for r in res])); my = float(np.median([r[1] for r in res]))
    print(f'{key}: median {mx:+.2f} m x, {my:+.2f} m y  ->  --th-dx {mx/dpx:+.1f} --th-dy {my/dpx:+.1f} (draft px)', flush=True)

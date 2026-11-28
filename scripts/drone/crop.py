"""Full-resolution crop of one flight by draft-grid cells (25 m, A=col 0, row 1 = first).
Usage: P4_ROOT=<apphoz_2026> py -I crop.py <out dir> <flight> <cell-from> <cell-to> <name> [roles...]"""
import json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from rasterio.transform import Affine
import draft as D

out, key, c0, c1, name = sys.argv[1:6]
roles = sys.argv[6:] or ['ortho', 'termal']
GRID_PX = {'HE': 0.216, 'LK': 0.245, 'VD': 0.234}  # m/px of the draft the grid was drawn on


def cell(s):
    m = re.fullmatch(r'([A-Z])(\d+)', s.upper())
    return ord(m[1]) - 65, int(m[2]) - 1


cfg = D.FLIGHTS[key]
geom = D.load_geom(cfg['geom'])
aff, w, h, deg = D.frame_for(geom)
draft_px = math.hypot(aff.a, aff.d)
step = 25 / GRID_PX[key[:2]] * (GRID_PX[key[:2]] / draft_px)  # 25 m in draft pixels
(ca, ra), (cb, rb) = cell(c0), cell(c1)
x0, x1 = min(ca, cb) * step, (max(ca, cb) + 1) * step
y0, y1 = min(ra, rb) * step, (max(ra, rb) + 1) * step
os.makedirs(out, exist_ok=True)
arc = D.Arc(D.arc_path(cfg['arc']))
meta = dict(flight=key, cells=f'{c0}-{c1}', size_m=[round((x1 - x0) * draft_px, 1), round((y1 - y0) * draft_px, 1)], layers={})
for role in roles:
    with arc.open(cfg[role]) as ds:
        native = ds.res[0]
        W = int(round((x1 - x0) * draft_px / native)); H = int(round((y1 - y0) * draft_px / native))
        caff = aff * Affine.translation(x0, y0) * Affine.scale((x1 - x0) / W, (y1 - y0) / H)
        arr, nod = D.render(ds, caff, W, H)
    img = D.to_rgb(arr, nod, cfg[role])
    fn = f'{name}_{role}.png'
    img.save(os.path.join(out, fn), optimize=True)
    # sample points / polygons as % of the crop (for web overlays)
    inv = ~caff
    pts = {n: [round(100 * (inv * tuple(p))[0] / W, 2), round(100 * (inv * tuple(p))[1] / H, 2)] for n, p in geom['points']}
    pts = {n: v for n, v in pts.items() if 0 <= v[0] <= 100 and 0 <= v[1] <= 100}
    meta['layers'][role] = dict(file=fn, w=W, h=H, cm_per_px=round(native * 100, 2), layer=cfg[role], points_pct=pts)
    prev = img.copy(); prev.thumbnail((1400, 1400))
    D.overlay(prev, dict(polys=[], points=geom['points']), caff * Affine.scale(W / prev.width, H / prev.height))
    prev.save(os.path.join(out, f'{name}_{role}_preview.jpg'), quality=85)
    print(role, f'{W}x{H}', f'{native*100:.1f} cm/px', 'pontok:', list(pts), flush=True)
json.dump(meta, open(os.path.join(out, f'{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

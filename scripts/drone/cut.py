"""Final web pair from a rectangle in draft-pixel coords (x0 x1 y0 y1 of the draft.py frame): ortho + thermal at native
resolution, pixel-aligned, saved as 2560 px wide JPEGs; prints sampling points and the control strip as % of the image.
Usage: P4_ROOT=<apphoz_2026> py -I scripts/drone/cut.py <out dir> <flight> <x0> <x1> <y0> <y1> <file prefix> [th_dx th_dy]
th_dx/th_dy: draft px to move the thermal window. The thermal mosaic of a flight is not pixel-aligned with its ortho and
the error changes along the field (2026-05-15: ~12 m at the field end; 06-24: ~5 m at 200 m, ~19 m at the end), so it is
measured per cut on features seen in both (weed patches, row ends, field-edge notches)."""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from rasterio.transform import Affine
import draft as D

out, key = sys.argv[1], sys.argv[2]
x0, x1, y0, y1 = map(float, sys.argv[3:7]); prefix = sys.argv[7]
th_dx, th_dy = (map(float, sys.argv[8:10]) if len(sys.argv) > 9 else (0.0, 0.0))
# optional 3rd value: shift of the window's bottom edge (draft px) when the thermal mosaic is stretched across the
# field (2026 tomato: +2.8 m at the north edge, -2.9 m at the south one); default = same as the top
th_dy1 = float(sys.argv[10]) if len(sys.argv) > 10 else th_dy
CONTROL = (442, 496)  # onion control strip in draft px, traced on the 2026-03-01 image (same frame for every HE flight)
cfg = D.FLIGHTS[key]; geom = D.load_geom(cfg['geom']); aff, *_ = D.frame_for(geom)
dpx = math.hypot(aff.a, aff.d)
os.makedirs(out, exist_ok=True)
arc = D.Arc(D.arc_path(cfg['arc']))
OUT_W = 2560
OUT_H = round(OUT_W * (y1 - y0) / (x1 - x0))
# RIGHT=<layer name> (e.g. SIPI2) puts an index layer in place of the thermal; colours like PIX4Dfields (red low -> green high)
RIGHT = os.environ.get('RIGHT')
for role, suffix in (('ortho', 'orto'), ('termal', RIGHT.lower() if RIGHT else 'termal')):
    with arc.open(RIGHT if (RIGHT and role == 'termal') else cfg[role]) as ds:
        W = int(round((x1 - x0) * dpx / ds.res[0])); H = int(round((y1 - y0) * dpx / ds.res[0]))
        ox, oy, oy1 = (th_dx, th_dy, th_dy1) if role == 'termal' else (0.0, 0.0, 0.0)
        caff = aff * Affine.translation(x0 + ox, y0 + oy) * Affine.scale((x1 - x0) / W, (y1 + oy1 - y0 - oy) / H)
        arr, nod = D.render(ds, caff, W, H)
    if arr.dtype != np.uint8:
        v = arr[0]; ok = np.isfinite(v) & (v > -5)
        lo, hi = map(float, os.environ['STRETCH'].split(',')) if os.environ.get('STRETCH') else np.percentile(v[ok], [2, 98]); g = np.clip((v - lo) / (hi - lo), 0, 1)[..., None]
        ramp = np.array([[200, 40, 30], [245, 150, 40], [250, 230, 60], [120, 200, 60]], float)
        k = np.minimum((g * 3).astype(int), 2); f = g * 3 - k
        rgb = ramp[k[..., 0]] + (ramp[k[..., 0] + 1] - ramp[k[..., 0]]) * f
        rgb[~ok] = (20, 20, 20); img = Image.fromarray(rgb.astype(np.uint8))
        print(f'{RIGHT} stretch {lo:.4f} .. {hi:.4f}')
    else:
        img = D.to_rgb(arr, nod, cfg[role])
    # ROTATE=ccw: turn the crop 90° counter-clockwise so long strips run vertically (as the 2025 photos), the
    # window's top edge becomes the left one; the output stays 2560 px wide
    if os.environ.get('ROTATE') == 'ccw':
        img = img.transpose(Image.ROTATE_90).resize((OUT_W, round(OUT_W * (x1 - x0) / (y1 - y0))), Image.LANCZOS)
    else:
        img = img.resize((OUT_W, OUT_H), Image.LANCZOS)
    img.save(f'{out}/{prefix}_{suffix}.jpg', quality=82, optimize=True, progressive=True)
    print(role, f'native {W}x{H}', f'-> {img.size[0]}x{img.size[1]}', f'{os.path.getsize(f"{out}/{prefix}_{suffix}.jpg")//1024} KB')
inv = ~aff
pct = lambda x, y: [round(100 * (x - x0) / (x1 - x0), 1), round(100 * (y - y0) / (y1 - y0), 1)]
pts = {n: pct(*(inv * tuple(p))) for n, p in geom['points']}
print(json.dumps({'points': {n: v for n, v in pts.items() if 0 <= v[0] <= 100 and 0 <= v[1] <= 100},
                  'control_y_pct': [round(100 * (c - y0) / (y1 - y0), 1) for c in CONTROL],
                  'size_m': [round((x1 - x0) * dpx, 1), round((y1 - y0) * dpx, 1)]}, ensure_ascii=False))

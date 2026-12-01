"""Draft panels for the 9 PIX4Dfields flights: rotate field horizontal, crop, overlay annotations.
Usage: py -I scripts/drone/draft.py <apphoz_2026 dir> <out dir> [flight-key ...]"""
import io, json, math, os, struct, sys, zipfile, glob
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.transform import Affine
from rasterio.warp import reproject, transform as warp_xy
from rasterio.windows import from_bounds
from PIL import Image, ImageDraw, ImageFont

ROOT = os.environ.get('P4_ROOT') or sys.argv[1]
OUT = sys.argv[2] if __name__ == '__main__' else None
ONLY = sys.argv[3:] if __name__ == '__main__' else []
UTM = 'EPSG:32634'
W_PX = 1800  # output long side

# flight key -> archive name fragment, layer names, geometry source
FLIGHTS = {
    'HE_0301': dict(arc='MK_HE_1', ortho='orto_0301_1121', termal='termal_0301_1121', geom='HE'),
    'HE_0515': dict(arc='MK_HE_2', ortho='0515_1220_tiff_ortho', termal='0515_1220_termal', geom='HE'),
    'HE_0624': dict(arc='MK_HE_3', ortho='0624_Erno_Asogepes_1030_ortho', termal='0624_Erno_Asogepes_1030_termal', geom='HE'),
    'LK_0410': dict(arc='Univer-I.', ortho='0410_11_00_ortho', termal='0410_11_00_termal', index='NDVI', geom='LK'),
    'LK_0605': dict(arc='Univer-II.', ortho='0605_1110_multi_ortho', termal='0605_1110_termal', geom='LK'),
    'LK_0725': dict(arc='Univer-III', ortho='0726_asogepes_Lakitelek_10_40_ortho', termal='0726_asogepes_Lakitelek_10_40_termal', geom='LK'),
    'VD_0410': dict(arc='VD-Or-Th-1', ortho='0410_11_30_ortho', termal='0410_11_30_termal', geom='VD'),
    'VD_0522': dict(arc='VD-Or-Th-2b', ortho='0522_11_30_tiff_ortho', termal='0522_11_30_termal', geom='VD'),
    'VD_0725': dict(arc='VD-3', ortho='0726_Asogepes_VorosM_10_12_ortho', termal='0726_Asogepes_VorosM_10_12_termal', index='GNDVI', index2='SIPI2', geom='VD'),
}

archives = sorted(glob.glob(os.path.join(ROOT, 'pix4dfields-export-*', '*.p4z')))


def arc_path(frag):
    m = [p for p in archives if frag in os.path.basename(p)]
    assert m, frag
    return os.path.abspath(sorted(m)[-1])  # several exports of one flight: the newest


class Arc:
    def __init__(self, path):
        self.path = path
        self.z = zipfile.ZipFile(path)
        self.meta = json.loads(self.z.read([n for n in self.z.namelist() if n.endswith('.p4f')][0]))
        self.byname = {l['displayName']: 'Data/' + l['fileName'] for l in self.meta['layers']}
        self.f = open(path, 'rb')

    def open(self, name):
        i = self.z.getinfo(self.byname[name])
        self.f.seek(i.header_offset)
        h = self.f.read(30)
        n, e = struct.unpack('<HH', h[26:30])
        return rasterio.open(f'/vsisubfile/{i.header_offset + 30 + n + e}_{i.file_size},{self.path}')

    def geojsons(self):
        out = []
        for n in self.z.namelist():
            if n.endswith('.geojson'):
                out.append(json.loads(self.z.read(n)))
        return out

    def boundary(self):
        for n in self.z.namelist():
            if '/bdr_' in n and n.endswith('.zip'):
                bz = zipfile.ZipFile(io.BytesIO(self.z.read(n)))
                prj = bz.read('boundaries.prj').decode()
                return read_shp_polys(bz.read('boundaries.shp')), prj
        return None, None


def read_shp_polys(b):
    polys, pos = [], 100
    while pos < len(b):
        _, clen = struct.unpack('>ii', b[pos:pos + 8]); pos += 8
        rec = b[pos:pos + clen * 2]; pos += clen * 2
        st = struct.unpack('<i', rec[:4])[0]
        if st not in (5, 15, 25):
            continue
        nparts, npts = struct.unpack('<ii', rec[36:44])
        parts = list(struct.unpack(f'<{nparts}i', rec[44:44 + 4 * nparts])) + [npts]
        o = 44 + 4 * nparts
        pts = np.frombuffer(rec[o:o + 16 * npts], dtype='<f8').reshape(-1, 2)
        for a, c in zip(parts[:-1], parts[1:]):
            polys.append(pts[a:c])
    return polys


def to_utm(xy, crs='EPSG:4326'):
    xy = np.asarray(xy, float)
    x, y = warp_xy(crs, UTM, xy[:, 0].tolist(), xy[:, 1].tolist())
    return np.c_[x, y]


# ---- geometry per site (UTM) ----
def load_geom(kind):
    g = dict(polys=[], lines=[], points=[])
    if kind == 'HE':
        a = Arc(arc_path('MK_HE_1'))
        polys, prj = a.boundary()
        g['polys'] = [('határ', to_utm(p, 'EPSG:4326' if 'GEOGCS' in prj and 'PROJCS' not in prj else prj)) for p in polys]
        pts = json.load(open(os.path.join(ROOT, 'HE-MK-hagyma-2026-pontok.geojson'), encoding='utf-8'))
        for f in pts['features']:
            nm = f['properties']['name'].split()[0]
            g['points'].append((nm, to_utm([f['geometry']['coordinates'][:2]])[0]))
    elif kind == 'LK':
        a = Arc(arc_path('Univer-I.'))
        seen = set()
        for gj in a.geojsons():
            for f in gj['features']:
                t, nm = f['geometry']['type'], f['properties'].get('name', '')
                if (t, nm) in seen:
                    continue
                seen.add((t, nm))
                if t == 'Polygon':
                    g['polys'].append((nm, to_utm(f['geometry']['coordinates'][0])))
    elif kind == 'VD':
        a = Arc(arc_path('VD-Or-Th-1'))
        polys, prj = a.boundary()
        g['polys'] = [('határ', to_utm(p, 'EPSG:4326' if 'PROJCS' not in prj else prj)) for p in polys]
    return g


def frame_for(geom, margin=0.08):
    """Min-area rectangle of all geometry -> rotated destination affine (long side horizontal)."""
    pts = np.vstack([p for _, p in geom['polys']] + [np.array([p for _, p in geom['points']])] if geom['points'] else [p for _, p in geom['polys']])
    best = None
    for deg in np.arange(0, 180, 0.25):
        t = math.radians(deg)
        u = np.array([math.cos(t), math.sin(t)]); v = np.array([-u[1], u[0]])
        pu, pv = pts @ u, pts @ v
        area = (pu.max() - pu.min()) * (pv.max() - pv.min())
        if best is None or area < best[0]:
            best = (area, t, pu.min(), pu.max(), pv.min(), pv.max())
    _, t, u0, u1, v0, v1 = best
    if (u1 - u0) < (v1 - v0):  # make u the long side
        t += math.pi / 2
        u = np.array([math.cos(t), math.sin(t)]); v = np.array([-u[1], u[0]])
        pu, pv = pts @ u, pts @ v
        u0, u1, v0, v1 = pu.min(), pu.max(), pv.min(), pv.max()
    u = np.array([math.cos(t), math.sin(t)])
    if u[0] < 0:  # keep west on the left
        t += math.pi
    u = np.array([math.cos(t), math.sin(t)]); v = np.array([-u[1], u[0]])  # v points "up" in image
    pu, pv = pts @ u, pts @ v
    L, H = pu.max() - pu.min(), pv.max() - pv.min()
    L2, H2 = L * (1 + 2 * margin), H + L * 2 * margin
    c = u * (pu.min() + pu.max()) / 2 + v * (pv.min() + pv.max()) / 2
    px = L2 / W_PX
    w, h = W_PX, int(round(H2 / px))
    origin = c - u * L2 / 2 + v * H2 / 2
    aff = Affine(px * u[0], -px * v[0], origin[0], px * u[1], -px * v[1], origin[1])
    return aff, w, h, math.degrees(t)


def render(ds, aff, w, h):
    corners = np.array([aff * (0, 0), aff * (w, 0), aff * (0, h), aff * (w, h)])
    win = from_bounds(corners[:, 0].min(), corners[:, 1].min(), corners[:, 0].max(), corners[:, 1].max(), ds.transform)
    win = win.round_offsets().round_lengths()
    px_dst = math.hypot(aff.a, aff.d)
    k = max(1.0, px_dst / 2 / ds.res[0])  # read at ~2x output resolution
    oh, ow = max(1, int(win.height / k)), max(1, int(win.width / k))
    src = ds.read(window=win, out_shape=(ds.count, oh, ow), resampling=Resampling.nearest, boundless=True,
                  fill_value=ds.nodata if ds.nodata is not None else 0)
    st = ds.window_transform(win) * Affine.scale(win.width / ow, win.height / oh)
    dst = np.zeros((ds.count, h, w), dtype=np.float32 if src.dtype != np.uint8 else np.uint8)
    nod = ds.nodata if ds.nodata is not None else 0
    for b in range(ds.count):
        reproject(src[b], dst[b], src_transform=st, src_crs=ds.crs, dst_transform=aff, dst_crs=ds.crs,
                  src_nodata=nod, dst_nodata=nod, resampling=Resampling.bilinear)
    return dst, nod


def to_rgb(arr, nod, kind):
    if arr.dtype == np.uint8:
        rgb = np.moveaxis(arr[:3], 0, -1).copy()
        if arr.shape[0] == 4:
            rgb[arr[3] == 0] = (245, 240, 230)
        return Image.fromarray(rgb)
    v = arr[0]; m = v > -9999
    lo, hi = np.percentile(v[m], [2, 98]) if m.any() else (0, 1)
    g = np.clip((v - lo) / (hi - lo + 1e-9), 0, 1)
    # earth-tone ramp: brown -> gold -> green
    stops = np.array([[120, 72, 40], [214, 170, 80], [70, 120, 50]], float)
    a = np.where(g[..., None] < .5, stops[0] + (stops[1] - stops[0]) * (g[..., None] * 2), stops[1] + (stops[2] - stops[1]) * ((g[..., None] - .5) * 2))
    rgb = a.astype(np.uint8); rgb[~m] = (245, 240, 230)
    img = Image.fromarray(rgb)
    ImageDraw.Draw(img).text((12, img.height - 34), f'{kind}  {lo:.2f} … {hi:.2f}', fill=(40, 30, 20), font=FONT_S)
    return img


FONT = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 26)
FONT_S = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 22)


def overlay(img, geom, aff):
    inv = ~aff
    d = ImageDraw.Draw(img)
    for nm, p in geom['polys']:
        pp = [inv * tuple(q) for q in p]
        d.line(pp + [pp[0]], fill=(255, 255, 255), width=3)
        if nm != 'határ':
            cx, cy = np.mean(pp, axis=0)
            d.text((cx, cy), nm, fill=(255, 255, 255), font=FONT, anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
    for nm, p in geom['points']:
        x, y = inv * tuple(p)
        col = (230, 60, 40) if '-K-' in nm else (250, 210, 60)
        d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=col, outline=(0, 0, 0), width=2)
        d.text((x + 12, y), nm.replace('MK-', ''), fill=(255, 255, 255), font=FONT_S, anchor='lm', stroke_width=3, stroke_fill=(0, 0, 0))
    return img


archives = sorted(glob.glob(os.path.join(ROOT, 'pix4dfields-export-*', '*.p4z')))
geoms = {}
for key, cfg in (FLIGHTS.items() if __name__ == '__main__' else []):
    os.makedirs(OUT, exist_ok=True)
    if ONLY and key not in ONLY:
        continue
    geom = geoms.setdefault(cfg['geom'], load_geom(cfg['geom']))
    aff, w, h, deg = frame_for(geom)
    arc = Arc(arc_path(cfg['arc']))
    panels = []
    for role in ('ortho', 'termal', 'index', 'index2'):
        if role not in cfg:
            continue
        with arc.open(cfg[role]) as ds:
            arr, nod = render(ds, aff, w, h)
        img = overlay(to_rgb(arr, nod, cfg[role]), geom, aff)
        ImageDraw.Draw(img).text((12, 12), f'{key}  {role}', fill=(255, 255, 255), font=FONT, stroke_width=3, stroke_fill=(0, 0, 0))
        img.save(os.path.join(OUT, f'{key}_{role}.jpg'), quality=85)
        panels.append(img)
    sheet = Image.new('RGB', (w, sum(p.height for p in panels) + 8 * (len(panels) - 1)), (30, 24, 18))
    y = 0
    for p in panels:
        sheet.paste(p, (0, y)); y += p.height + 8
    sheet.save(os.path.join(OUT, f'{key}.jpg'), quality=82)
    print(key, f'forgatás {deg:.1f}°', f'{w}x{h}', 'px=%.1fcm' % (math.hypot(aff.a, aff.d) * 100), flush=True)

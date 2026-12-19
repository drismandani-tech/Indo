"""Buat path SVG peta Indonesia dari Natural Earth 1:50m (domain publik).
python3 -I peta_indonesia.py <countries.geojson> <out.json>"""
import json, sys
g = json.load(open(sys.argv[1]))
LON0, LON1, LAT0, LAT1 = 94.5, 141.5, -11.5, 6.5
W = 1000; H = W * (LAT1 - LAT0) / (LON1 - LON0)
def xy(lon, lat): return ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)
paths = {}
for f in g['features']:
    nm = f['properties']['ADMIN']
    if nm not in ('Indonesia', 'Malaysia', 'Timor-Leste', 'Papua New Guinea', 'Brunei', 'Philippines', 'Singapore'): continue
    geom = f['geometry']; polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]
    d = []
    for poly in polys:
        ring = poly[0]
        pts = [xy(*c) for c in ring]
        if max(p[0] for p in pts) < 0 or min(p[0] for p in pts) > W or max(p[1] for p in pts) < 0 or min(p[1] for p in pts) > H: continue
        d.append('M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z')
    paths[nm] = ''.join(d)
bx, by = xy(106.25, -6.55)  # Kanekes, Lebak, Banten (perkiraan)
json.dump({'width': W, 'height': round(H, 1), 'indonesia': paths.pop('Indonesia'), 'tetangga': ''.join(paths.values()), 'banten': [round(bx, 1), round(by, 1)]}, open(sys.argv[2], 'w'))
print(W, H, bx, by)

#!/usr/bin/env python3
"""Baut engine/designs/karte-welt.js (Landkarte für das Design "karte") aus Natural Earth 1:50m, gemeinfrei (naturalearthdata.com).

Vorher laden (github.com/nvkelso/natural-earth-vector, Ordner geojson) und den Ordner angeben:
    python engine/assets/make_karte.py ORDNER
Gebraucht: ne_50m_admin_0_countries.json, ne_50m_lakes.json, ne_50m_rivers_lake_centerlines.json, ne_10m_populated_places.json
"""
import json, os, sys

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'designs', 'karte-welt.js')
P = 50  # Schritte pro Grad


def load(n):
    return json.load(open(os.path.join(SRC, n + '.json'), encoding='utf-8'))['features']


def dp(pts, tol):
    """Linie vereinfachen (Douglas-Peucker), ohne Rekursion."""
    keep = [False] * len(pts); keep[0] = keep[-1] = True; st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop(); ax, ay = pts[a]; bx, by = pts[b]; dx, dy = bx - ax, by - ay; l = dx * dx + dy * dy; m, k = 0, -1
        for i in range(a + 1, b):
            x, y = pts[i]
            if l:
                t = max(0, min(1, ((x - ax) * dx + (y - ay) * dy) / l)); d = (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2
            else:
                d = (x - ax) ** 2 + (y - ay) ** 2
            if d > m: m, k = d, i
        if m > tol * tol: keep[k] = True; st += [(a, k), (k, b)]
    return [p for p, q in zip(pts, keep) if q]


def ring(pts, tol):
    if pts[0] == pts[-1]:  # geschlossen: an der entferntesten Ecke teilen, sonst fällt alles zusammen
        k = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
        return dp(pts[:k + 1], tol) + dp(pts[k:], tol)[1:]
    return dp(pts, tol)


def enc(pts):
    """Wie Googles Polyline-Format: Abstände in 1/50 Grad, druckbare Zeichen."""
    o, px, py = [], 0, 0
    for x, y in pts:
        X, Y = round(x * P), round(y * P)
        for d in (X - px, Y - py):
            v = ~(d << 1) if d < 0 else d << 1
            while v >= 32: o.append(chr((32 | (v & 31)) + 63)); v >>= 5
            o.append(chr(v + 63))
        px, py = X, Y
    return ''.join(o)


def rings(g):
    return [r for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']) for r in p]


def area(r):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1]))) / 2


L, n = {}, 0
for f in load('ne_50m_admin_0_countries'):
    p = f['properties']; R = sorted((r for r in rings(f['geometry'])), key=area, reverse=True)
    tol = .08 if p['ADM0_A3'] == 'ATA' else .018
    R = [ring(r, tol) for i, r in enumerate(R) if i == 0 or area(r) > (.4 if p['ADM0_A3'] in ('ATA', 'CAN', 'GRL') else .006)]
    n += sum(map(len, R)); L[p['ADM0_A3']] = [p['NAME_DE'] or p['NAME'], p['NAME_EN'] or p['NAME'], (p.get('ISO_A2_EH') or '').replace('-99', ''), [enc(r) for r in R]]
S = [enc(ring(r, .03)) for f in load('ne_50m_lakes') if (f['properties'].get('scalerank') or 9) <= 3 for r in rings(f['geometry'])[:1] if area(r) > .05]
FL = [enc(dp(l, .035)) for f in load('ne_50m_rivers_lake_centerlines') if f['geometry'] and (f['properties'].get('scalerank') or 9) <= 5
      for l in ([f['geometry']['coordinates']] if f['geometry']['type'] == 'LineString' else f['geometry']['coordinates']) if len(l) > 3]
O = []
for f in sorted(load('ne_10m_populated_places'), key=lambda f: -(f['properties']['POP_MAX'] or 0)):
    p = f['properties']; r = p['SCALERANK']
    if r <= 4 or 'Admin-0' in p['FEATURECLA'] or (r <= 7 and p['ADM0_A3'] in ('DEU', 'AUT', 'CHE')) or (r <= 6 and p['POP_MAX'] > 400000):
        de = p['NAME_DE'] or ''; x, y = f['geometry']['coordinates'][:2]
        O.append(p['NAME'] + ('=' + de if de and de != p['NAME'] else '') + '|%g|%g' % (round(x, 2), round(y, 2)))
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w', encoding='utf-8').write(
    '/* Landkarte: Natural Earth 1:50m (gemeinfrei, naturalearthdata.com). Erzeugt von engine/assets/make_karte.py, nicht von Hand ändern.\n'
    '   L = Länder: Code → [deutsch, englisch, ISO, Ringe], S = Seen, F = Flüsse (Linien in 1/50 Grad), O = Orte "Name=deutsch|Länge|Breite", größte zuerst */\n'
    'const KARTE={P:%d,L:%s,S:%s,F:%s,O:%s.split(";")};\n' % (P, js(L), js(S), js(FL), js(';'.join(O))))
print(n, 'Punkte,', len(S), 'Seen,', len(FL), 'Flüsse,', len(O), 'Orte,', os.path.getsize(OUT) // 1024, 'KB')

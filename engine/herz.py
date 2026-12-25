"""Baut engine/library/herz.glb (Leitobjekt "model", "src": "lib:herz") aus BodyParts3D 4.0.

Quelle: BodyParts3D, (c) The Database Center for Life Science, Lizenz CC BY 4.0. Vereinfachte Netze aus github.com/ashemag/human-atlas
(atlas.json und body-NUMMER.bin). Die Nennung steht in library.json ("credit") und kommt von selbst ins Quellenverzeichnis jeder Präsentation, die das Herz zeigt.

Aufruf: python engine/herz.py ORDNER        ORDNER enthält atlas.json und die body-*.bin (nur nötig, wenn das Modell neu gebaut werden soll, braucht numpy)

Jedes Teil ist ein Knoten mit eigenem Namen. Alle Netze sind geschlossen, deshalb zeigt der Schnitt (cut) die echte Wanddicke und die Hohlräume."""
import json, os, struct, sys
import numpy as np

# Name: (Farbe, Netze, einmal verfeinern, Grenzen {Achse: (kleinster, größter Wert)} in Metern: Gefäße enden dort glatt)
KRANZ = lambda P, vene: [i for i, p in P.items() if 'FJ2631' <= i <= 'FJ2737' and vene == any(w in p['name'].lower() for w in ('vein', 'sinus'))]
TEILE = {
    'kammern': ('#A5453C', ['FJ2428'], 0, {}),
    'vorhof-links': ('#B9635A', ['FJ2438'], 0, {}),
    'vorhof-rechts': ('#A0585C', ['FJ2439'], 0, {}),
    'aorta': ('#C2473B', ['FJ3413', 'FJ3411', 'FJ3427'], 1, {1: (1.262, 9)}),
    'lungenarterie': ('#4F6FA6', ['FJ2966', 'FJ2924', 'FJ3019'], 1, {0: (-.046, .07), 1: (1.326, 9)}),
    'lungenvenen': ('#C46A62', ['FJ2925', 'FJ2933', 'FJ2944', 'FJ2950', 'FJ2955', 'FJ3020', 'FJ3040'], 1, {0: (-.036, .07)}),
    'hohlvene-oben': ('#45639A', ['FJ3645'], 1, {}),
    'hohlvene-unten': ('#45639A', ['FJ3441'], 1, {1: (1.234, 9)}),
    'kranzarterien': ('#D2503F', lambda P: KRANZ(P, False), 0, {}),
    'kranzvenen': ('#4A689E', lambda P: KRANZ(P, True), 0, {}),
    'mitralklappe': ('#E6D3B8', ['FJ2420', 'FJ2432'], 0, {}),
    'trikuspidalklappe': ('#E6D3B8', ['FJ2421', 'FJ2433', 'FJ2436'], 0, {}),
    'aortenklappe': ('#E6D3B8', ['FJ2426', 'FJ2431', 'FJ2435'], 0, {}),
    'pulmonalklappe': ('#E6D3B8', ['FJ2417', 'FJ2427', 'FJ2434'], 0, {}),
    'papillarmuskeln': ('#8C3B35', ['FJ2418', 'FJ2419', 'FJ2429', 'FJ2430', 'FJ2437'], 0, {}),
}

def verschmelzen(V, I):
    """Punkte an derselben Stelle zusammenlegen, damit die Schattierung glatt wird"""
    _, erste, zu = np.unique(np.round(V * 1e5).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    J = zu.ravel()[I]; J = J[(J[:, 0] != J[:, 1]) & (J[:, 1] != J[:, 2]) & (J[:, 0] != J[:, 2])]
    return V[erste].astype(np.float64), J

def verfeinern(V, I):
    """Eine Runde Loop-Unterteilung: aus kantigen Röhren werden runde"""
    E = np.sort(np.concatenate([I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]), axis=1); O = np.concatenate([I[:, 2], I[:, 0], I[:, 1]])
    U, zu = np.unique(E, axis=0, return_inverse=True); zu = zu.ravel(); n = len(V)
    s = np.zeros((len(U), 3)); np.add.at(s, zu, V[O]); m = np.bincount(zu, minlength=len(U))[:, None]
    neu = np.where(m == 2, .375 * (V[U[:, 0]] + V[U[:, 1]]) + .125 * s, .5 * (V[U[:, 0]] + V[U[:, 1]]))
    nb = np.zeros((n, 3)); np.add.at(nb, U[:, 0], V[U[:, 1]]); np.add.at(nb, U[:, 1], V[U[:, 0]])
    k = np.bincount(U.ravel(), minlength=n)[:, None]; b = np.where(k == 3, 3 / 16, 3 / (8 * np.maximum(k, 1)))
    alt = V * (1 - k * b) + nb * b; f = len(I); a, c, d = (n + zu[:f], n + zu[f:2 * f], n + zu[2 * f:])
    return np.concatenate([alt, neu]), np.concatenate([np.stack(t, 1) for t in ((I[:, 0], a, d), (I[:, 1], c, a), (I[:, 2], d, c), (a, c, d))])

def naht(oben, unten, y, dicke=.0015):
    """Zwei Röhren, die sich auf der Höhe y berühren, zu einer machen: Deckel weg, Ränder mit Dreiecken verbinden. Sonst bleibt dort eine sichtbare Rille"""
    (A, F), (B, G) = oben, unten; m = B[np.abs(B[:, 1] - y) < dicke].mean(0)
    def offen(V, I):
        nah = (np.abs(V[:, 1] - y) < dicke) & (np.hypot(V[:, 0] - m[0], V[:, 2] - m[2]) < .02); I = I[~nah[I].all(1)]
        K = {(a, b) for t in I for a, b in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0]))}; N = {b: a for a, b in K if (b, a) not in K}; ring = [next(iter(N))]
        while N[ring[-1]] != ring[0]: ring.append(N[ring[-1]])
        return I, ring
    F, r = offen(A, F); G, q = offen(B, G); V = np.concatenate([A, B]); q = [k + len(A) for k in q][::-1]
    start = min(range(len(q)), key=lambda k: np.linalg.norm(V[q[k]] - V[r[0]])); q = q[start:] + q[:start]
    T, i, j = [], 0, 0; R, Q = r + r[:1], q + q[:1]
    while i < len(r) or j < len(q):
        if j == len(q) or i < len(r) and np.linalg.norm(V[R[i + 1]] - V[Q[j]]) <= np.linalg.norm(V[Q[j + 1]] - V[R[i]]): T.append((R[i], R[i + 1], Q[j])); i += 1
        else: T.append((R[i], Q[j + 1], Q[j])); j += 1
    return V, np.concatenate([F, G + len(A), np.array(T)])

def normalen(V, I):
    n = np.cross(V[I[:, 1]] - V[I[:, 0]], V[I[:, 2]] - V[I[:, 0]]); N = np.zeros_like(V)
    for j in range(3): np.add.at(N, I[:, j], n)
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)

def linear(h): return [round(((c / 255 + .055) / 1.055) ** 2.4 if c > 10 else c / 255 / 12.92, 4) for c in (int(h[i:i + 2], 16) for i in (1, 3, 5))]

def main(src):
    P = {p['id']: p for p in json.load(open(os.path.join(src, 'atlas.json'), encoding='utf-8'))['parts']}; roh = {}
    def netz(i):
        p = P[i]; c = p['chunk']
        if c not in roh: roh[c] = open(os.path.join(src, f'body-{c}.bin'), 'rb').read()
        return (np.frombuffer(roh[c], '<f4', p['vertexCount'] * 3, p['positions']).reshape(-1, 3), np.frombuffer(roh[c], '<u4', p['indexCount'], p['indices']).reshape(-1, 3))
    fertig = {}
    for name, (farbe, ids, fein, grenzen) in TEILE.items():
        Vs, Is, o = [], [], 0
        stuecke = [verschmelzen(*netz(i)) for i in (ids(P) if callable(ids) else ids)]
        if name == 'aorta': stuecke = [naht(naht(stuecke[1], stuecke[0], 1.36), stuecke[2], 1.36)]  # Bogen + aufsteigender + absteigender Teil
        for V, I in stuecke:
            if fein: V, I = verfeinern(V, I)
            for ax, (lo, hi) in grenzen.items(): V[:, ax] = np.clip(V[:, ax], lo, hi)
            Vs.append(V); Is.append(I + o); o += len(V)
        fertig[name] = (farbe, np.concatenate(Vs), np.concatenate(Is))
    alle = np.concatenate([v for _, v, _ in fertig.values()]); mitte = (alle.min(0) + alle.max(0)) / 2; mass = (alle.max(0) - alle.min(0)).max() / 2
    J = {'asset': {'version': '2.0', 'generator': 'engine/herz.py', 'copyright': 'BodyParts3D 4.0, (c) The Database Center for Life Science, CC BY 4.0'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
         'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'accessors': [], 'bufferViews': [], 'buffers': []}; B = bytearray()
    def ablegen(a, ziel, **q):
        while len(B) % 4: B.append(0)
        v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': a.nbytes, 'target': ziel}
        if ziel == 34962: v['byteStride'] = a.strides[0]
        J['bufferViews'].append(v); B.extend(a.tobytes()); J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'count': q.pop('n'), **q}); return len(J['accessors']) - 1
    for k, (name, (farbe, V, I)) in enumerate(fertig.items()):
        N = normalen(V, I); q = np.zeros((len(V), 4), '<i2'); q[:, :3] = np.round((V - mitte) / mass * 32767); m = np.zeros((len(V), 4), 'i1'); m[:, :3] = np.round(N * 127); kurz = len(V) < 65536; ix = I.astype('<u2' if kurz else '<u4').ravel()
        lo, hi = q[:, :3].min(0), q[:, :3].max(0)
        a = {'POSITION': ablegen(q, 34962, n=len(V), type='VEC3', componentType=5122, normalized=True, min=[int(x) for x in lo], max=[int(x) for x in hi]), 'NORMAL': ablegen(m, 34962, n=len(V), type='VEC3', componentType=5120, normalized=True)}
        J['materials'].append({'name': name, 'pbrMetallicRoughness': {'baseColorFactor': linear(farbe) + [1], 'metallicFactor': 0, 'roughnessFactor': .48}})
        J['meshes'].append({'name': name, 'primitives': [{'attributes': a, 'indices': ablegen(ix, 34963, n=len(ix), type='SCALAR', componentType=5123 if kurz else 5125), 'material': k}]})
        J['nodes'].append({'name': name, 'mesh': k}); J['scenes'][0]['nodes'].append(k); print(f'  {name}: {len(V)} Punkte, {len(I)} Dreiecke')
    while len(B) % 4: B.append(0)
    J['buffers'] = [{'byteLength': len(B)}]; t = json.dumps(J, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4)
    ziel = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'library', 'herz.glb')
    with open(ziel, 'wb') as f: f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(t) + len(B)) + struct.pack('<I4s', len(t), b'JSON') + t + struct.pack('<I4s', len(B), b'BIN\0') + B)
    print(f'{ziel}: {os.path.getsize(ziel) / 1e6:.2f} MB')

if __name__ == '__main__':
    if len(sys.argv) != 2: sys.exit(__doc__)
    main(sys.argv[1])

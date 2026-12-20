"""Bibliothek echter 3D-Modelle für das Leitobjekt "model" (statt selbst gezeichneter Formen).

Die Modelle kommen von Poly Haven (https://polyhaven.com, Lizenz CC0: frei für alles, auch kommerziell, ohne Namensnennung).
Heruntergeladen über die öffentliche Poly Haven API (Powered by Poly Haven). Die fertigen .glb-Dateien liegen in
engine/library/ und stecken im Repo, damit Bauen und die App ohne Internet funktionieren.

Im JSON-Deck: "object": {"obj": "model", "state": {"src": "lib:bust"}}  (kein Eintrag in "media" nötig).

Aufruf (im Projektordner):
  python engine/lib.py                       Liste aller Modelle mit Größe und Themen
  python engine/lib.py add POLYHAVEN_ID NAME --title "Titel" --topics "Thema1,Thema2"
                                             Modell herunterladen (1k-Texturen), zu einer .glb packen, in library.json eintragen
  python engine/lib.py add POLYHAVEN_ID NAME --res 2k   schärfere Texturen (Datei wird etwa 3x so groß)

Braucht nur Python. Ist Pillow installiert (pip install pillow), werden die Texturen zusätzlich kleiner gespeichert."""
import io, json, os, struct, sys, urllib.request

H = os.path.dirname(os.path.abspath(__file__))
LIB = os.path.join(H, 'library')
CAT = os.path.join(LIB, 'library.json')
UA = {'User-Agent': 'model-library-fetch/1.0'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
        return r.read()


def load_cat():
    if not os.path.exists(CAT):
        return {'models': {}}
    return json.load(open(CAT, encoding='utf-8'))


def save_cat(cat):
    cat['models'] = dict(sorted(cat['models'].items()))
    json.dump(cat, open(CAT, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)


def shrink(data, name):
    """Textur verkleinert neu speichern (nur mit Pillow). Normal-Maps mit höherer Qualität, sonst entstehen Blockmuster im Licht."""
    try:
        from PIL import Image
    except ImportError:
        return data
    try:
        im = Image.open(io.BytesIO(data))
        if im.format != 'JPEG':
            return data
        out = io.BytesIO()
        im.save(out, 'JPEG', quality=90 if '_nor' in name else 80, optimize=True, progressive=False)
        return out.getvalue() if out.tell() < len(data) else data
    except Exception:
        return data


def pack_glb(gltf, files):
    """glTF (JSON) + Dateien (Puffer, Bilder) -> eine .glb-Datei. Reines Python, ohne Zusatzprogramme."""
    blob, views = bytearray(), []
    pad = lambda: blob.extend(b'\0' * (-len(blob) % 4))
    # alle Puffer hintereinander in einen
    starts = []
    for b in gltf.get('buffers', []):
        pad(); starts.append(len(blob)); blob.extend(files[b['uri']])
    for v in gltf.get('bufferViews', []):
        v['byteOffset'] = v.get('byteOffset', 0) + starts[v.get('buffer', 0)]
        v['buffer'] = 0
    # Bilder als bufferViews einbetten
    for im in gltf.get('images', []):
        uri = im.pop('uri', None)
        if uri is None:
            continue
        data = files[uri]
        pad(); off = len(blob); blob.extend(data)
        gltf['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(data)})
        im['bufferView'] = len(gltf['bufferViews']) - 1
        im['mimeType'] = 'image/png' if uri.lower().endswith('.png') else 'image/jpeg'
    pad()
    gltf['buffers'] = [{'byteLength': len(blob)}]
    js = json.dumps(gltf, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    total = 12 + 8 + len(js) + 8 + len(blob)
    return (struct.pack('<4sII', b'glTF', 2, total) + struct.pack('<I4s', len(js), b'JSON') + js
            + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob))


def add(ph_id, name, res='1k', title=None, topics=None):
    files_info = json.loads(get(f'https://api.polyhaven.com/files/{ph_id}'))
    g = files_info['gltf'][res]['gltf']
    info = json.loads(get(f'https://api.polyhaven.com/info/{ph_id}'))
    gltf = json.loads(get(g['url']))
    files = {}
    for rel, meta in g['include'].items():
        print('  lade', rel)
        data = get(meta['url'])
        files[rel] = shrink(data, rel) if rel.lower().endswith(('.jpg', '.jpeg')) else data
    glb = pack_glb(gltf, files)
    os.makedirs(LIB, exist_ok=True)
    open(os.path.join(LIB, name + '.glb'), 'wb').write(glb)
    cat = load_cat()
    old = cat['models'].get(name, {})
    cat['models'][name] = {
        'file': name + '.glb', 'title': title or old.get('title') or info.get('name', ph_id),
        'topics': [t.strip() for t in topics.split(',')] if topics else old.get('topics', []),
        'view': old.get('view', {}), 'source': f'https://polyhaven.com/a/{ph_id}', 'asset': ph_id,
        'authors': list((info.get('authors') or {}).keys()), 'license': 'CC0', 'res': res,
        'kb': round(len(glb) / 1024)}
    save_cat(cat)
    print(f'{name}.glb  {len(glb)/1e6:.2f} MB  ({info.get("name", ph_id)}, {", ".join(cat["models"][name]["authors"])})')


def listing():
    cat = load_cat()
    tot = 0
    for k, m in cat['models'].items():
        f = os.path.join(LIB, m['file'])
        sz = os.path.getsize(f) if os.path.exists(f) else 0
        tot += sz
        print(f'{k:12s} {sz/1e6:5.2f} MB  {m["title"]}: {", ".join(m.get("topics", []))}' + ('' if sz else '  (DATEI FEHLT)'))
    print(f'{len(cat["models"])} Modelle, {tot/1e6:.1f} MB')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        listing()
    elif a[0] == 'add' and len(a) >= 3:
        opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
        add(a[1], a[2], opt('--res', '1k'), opt('--title'), opt('--topics'))
    else:
        sys.exit(__doc__)

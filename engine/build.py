"""Baut alle Präsentationen nach decks/.  Aufruf: python build.py   (oder: python build.py NAME  für nur eine)

Neue Präsentationen: engine/decks/NAME.json (Format: docs/JSON.md). Decks als Code: engine/decks/NAME.js (+ optional NAME.css). Erste Zeile der .js-Datei:
  /* @deck {"title": "Titel", "lang": "de", "fonts": ["display", "body"], "media": {"VID": "video.mp4"}} */
"lang" = Sprache der Präsentation (de, en, fr, es …): Silbentrennung, Beschriftung der Quellen-Folie.
Gebaut wird daraus: Baukasten (kit.js) + [Weltkarte] + Leitobjekte (objects.js) + Effekte (fx.js, fx.css) + Deck + allgemeiner Kern (coreP.js) + gemeinsamer Teil (common.js).
Ältere Präsentationen mit eigenem Kern stehen unten in LEGACY."""
import base64, glob, json, os, re, sys
H = os.path.dirname(os.path.abspath(__file__))
A = os.path.join(H, 'assets')
OUT = os.path.join(H, '..', 'decks')
def unpack():
    """Skill-ZIP: claude.ai erlaubt höchstens 200 Dateien, darum stecken designs/, styles/ und die Schriften dort in paket.json (schreibt skill/sync.py). Fehlendes hier auspacken."""
    p = os.path.join(H, 'paket.json')
    if not os.path.exists(p): return
    for rel, d in json.load(open(p, encoding='utf-8')).items():
        f = os.path.join(H, *rel.split('/'))
        if os.path.exists(f): continue
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, 'wb') as o: o.write(base64.b64decode(d['b64']) if 'b64' in d else d['text'].encode('utf-8'))
unpack()
b64 = lambda f: base64.b64encode(open(os.path.join(A, f), 'rb').read()).decode()
def ff(name, f, w='400', style='normal'):
    kind = 'woff2' if f.endswith('.woff2') else 'ttf'
    fmt = 'woff2' if kind == 'woff2' else 'truetype'
    return f'@font-face{{font-family:{name};src:url(data:font/{kind};base64,{b64(f)}) format("{fmt}");font-weight:{w};font-style:{style};font-display:block}}'
rd = lambda f: open(os.path.join(H, f), encoding='utf-8').read()
NL = chr(10)
shell, common = rd('shell.html'), rd('common.js')
# Schlüssel in "fonts" -> (Familie im CSS, Datei, Stärken, kursive Datei) oder (Familie, [(Datei, Stärken, Stil), ...]).
# Eingebettet wird nur, was ein Deck anfordert. Lizenzen: SIL Open Font License oder Apache 2.0 (engine/assets/fonts/*-OFL.txt, *-APACHE.txt).
# Die neueren Schriften sind auf lateinische Schrift (mit Griechisch und Sonderzeichen) verkleinert und als WOFF2 gespeichert.
F = 'fonts/'
FONTS = {
    'display':   ('Display', 'display.ttf', '400'),                     # Archivo Black: breit, sehr kräftig
    'body':      ('Body', 'body.ttf', '100 1000'),                      # DM Sans: ruhig, klar (Text)
    'mont':      ('Mont', 'montserrat.ttf', '100 900'),                 # Montserrat: geometrisch
    'serif':     ('Serif', F + 'InstrumentSerif-Regular.ttf', '400', F + 'InstrumentSerif-Italic.ttf'),  # Instrument Serif: elegant, redaktionell (groß)
    'lora':      ('Lora', F + 'Lora-VF.ttf', '400 700', F + 'Lora-Italic-VF.ttf'),  # Lora: warme Serifen-Schrift (Text)
    'grotesk':   ('Grotesk', F + 'SpaceGrotesk-VF.ttf', '300 700'),   # Space Grotesk: technisch, eigenwillig
    'condensed': ('Condensed', F + 'Oswald-VF.ttf', '200 700'),       # Oswald: schmal, plakativ, große Zahlen
    'mono':      ('Mono', F + 'JetBrainsMono-VF.ttf', '100 800'),     # JetBrains Mono: Daten, Code, Protokoll
    'hand':      ('Hand', F + 'Caveat-VF.ttf', '400 700'),            # Caveat: Handschrift für Anmerkungen
    'rounded':   ('Rounded', F + 'Nunito-VF.ttf', '200 1000'),        # Nunito: rund, freundlich
    'syne':      ('Syne', F + 'Syne-VF.ttf', '400 800'),              # Syne: kunstvoll, ungewöhnlich (Display)
    'manrope':   ('Manrope', F + 'Manrope-VF.ttf', '200 800'),        # Manrope: modern, sachlich
    # --- neu (WOFF2, verkleinert) ---
    'playfair':  ('Playfair', F + 'PlayfairDisplay-VF.woff2', '400 900', F + 'PlayfairDisplay-Italic-VF.woff2'),  # Playfair Display: hoher Kontrast, edel, Magazin, Geschichte
    'garamond':  ('Garamond', F + 'EBGaramond-VF.woff2', '400 800', F + 'EBGaramond-Italic-VF.woff2'),  # EB Garamond: klassische Buchschrift, Literatur, Religion, Zitate
    'bebas':     ('Bebas', F + 'BebasNeue-Regular.woff2', '400'),                 # Bebas Neue: schmale Großbuchstaben, Plakat, große Zahlen
    'typewriter':('Typewriter', F + 'SpecialElite-Regular.woff2', '400'),         # Special Elite: Schreibmaschine mit Farbspuren, Akten, Krimi, Zeitgeschichte
    'marker':    ('Marker', F + 'PermanentMarker-Regular.woff2', '400'),          # Permanent Marker: Filzstift, Protest, Notizen
    'chalk':     ('Chalk', [(F + 'CabinSketch-Regular.woff2', '400', 'normal'), (F + 'CabinSketch-Bold.woff2', '700', 'normal')]),  # Cabin Sketch: wie mit Kreide skizziert, Schule
    'script':    ('Script', F + 'DancingScript-VF.woff2', '400 700'),             # Dancing Script: geschwungene Schreibschrift, Briefe, Einladungen
    'pixel':     ('Pixel', F + 'PressStart2P-Regular.woff2', '400'),              # Press Start 2P: Pixel, Videospiele, Computergeschichte (wirkt groß, sparsam)
    'terminal':  ('Terminal', F + 'VT323-Regular.woff2', '400'),                  # VT323: alter Bildschirm, Hacker, Daten
    'roman':     ('Roman', F + 'Cinzel-VF.woff2', '400 900'),                     # Cinzel: römische Inschrift (nur Großbuchstaben), Antike, Recht, Denkmal
    'fraktur':   ('Fraktur', F + 'UnifrakturMaguntia-Book.woff2', '400'),         # UnifrakturMaguntia: Fraktur, Gutenberg, Mittelalter (nur für historische Titel)
    'wide':      ('Wide', F + 'Unbounded-VF.woff2', '200 900'),                   # Unbounded: sehr breit, futuristisch, Technik, Sport
    'fatface':   ('Fatface', F + 'AbrilFatface-Regular.woff2', '400'),            # Abril Fatface: fette Didone, Titelseite, Mode
    'slab':      ('Slab', F + 'Bitter-VF.woff2', '100 900', F + 'Bitter-Italic-VF.woff2'),  # Bitter: Serifenbetonte Schrift, Zeitung, robust
    'bricolage': ('Bricolage', F + 'BricolageGrotesque-VF.woff2', '200 800'),     # Bricolage Grotesque: modern, ausdrucksstark
    'comic':     ('Comic', F + 'Bangers-Regular.woff2', '400'),                   # Bangers: Comic, Pop-Art (nur Großbuchstaben)
    'stencil':   ('Stencil', [(F + 'StardosStencil-Regular.woff2', '400', 'normal'), (F + 'StardosStencil-Bold.woff2', '700', 'normal')]),  # Stardos Stencil: Schablone, Militär, Industrie, Protest
    'deco':      ('Deco', F + 'PoiretOne-Regular.woff2', '400'),                  # Poiret One: Art déco, 1920er (dünn, nur groß verwenden)
    'western':   ('Western', F + 'Rye-Regular.woff2', '400'),                     # Rye: Wilder Westen, Americana, Zirkus
    'neon':      ('Neon', F + 'Monoton-Regular.woff2', '400'),                    # Monoton: Neonröhren, 80er, Retro (nur groß)
    'tafel':     ('Tafel', F + 'PlaypenSans-VF.woff2', '100 800'),         # Playpen Sans: ordentliche Lehrer-Handschrift, gut lesbar, für Tafel und Schule
    'comictext': ('ComicText', F + 'ComicNeue-Bold.woff2', '700'),        # Comic Neue: Text in Comic-Kästen und Sprechblasen (Überschriften: comic)
    'arabic':    ('Arabic', [(F + 'Amiri-Regular.woff2', '400', 'normal'), (F + 'Amiri-Bold.woff2', '700', 'normal')]),  # Amiri: klassisches arabisches Naskh (mit lateinischer Schrift), Zitate
    # --- Dezember 2026: weniger "Standard-KI-Schriften", mehr Lesbarkeit ---
    'atkinson':  ('Atkinson', F + 'AtkinsonNext-VF.woff2', '200 800', F + 'AtkinsonNext-Italic-VF.woff2'),  # Atkinson Hyperlegible Next: für Lesbarkeit gebaut (auch hinten im Raum), Fließtext
    'news':      ('News', F + 'Newsreader-VF.woff2', '200 800', F + 'Newsreader-Italic-VF.woff2'),  # Newsreader: redaktionelle Serifen mit optischen Größen (groß fein, klein robust)
    'archivo':   ('Archivo', F + 'Archivo-VF.woff2', '100 900'),          # Archivo: Grotesk mit Breiten-Achse (font-variation-settings "wdth" 62–125), schmal bis breit
    'jost':      ('Jost', F + 'Jost-VF.woff2', '100 900'),                # Jost: geometrisch wie Futura, wirkt wie ein Filmtitel, auch klein gut lesbar
    'plexmono':  ('PlexMono', [(F + 'IBMPlexMono-Regular.woff2', '400', 'normal'), (F + 'IBMPlexMono-Medium.woff2', '500', 'normal'), (F + 'IBMPlexMono-SemiBold.woff2', '600', 'normal')]),  # IBM Plex Mono: Daten, Technik, Beschriftungen
    'jersey':    ('Jersey', F + 'Jersey10-Regular.woff2', '400'),        # Jersey 10: kräftige Pixelschrift, auch als Text gut lesbar (Spiele)
    'arimo':     ('Arimo', F + 'Arimo-VF.woff2', '400 700'),             # Arimo: sachlich wie Arial, alte Computer, Formulare
}
def fontface(key):
    fam, f, *rest = FONTS[key]
    if isinstance(f, list): return NL.join(ff(fam, file, w, st) for file, w, st in f)
    w, *it = rest
    return ff(fam, f, w) + (NL + ff(fam, it[0], w, 'italic') if it else '')
DB, MO = [fontface('display'), fontface('body')], [fontface('mont')]
# Grundlage für alle Decks mit dem allgemeinen Kern: Bühne, Klick-Elemente, Standard-Textklassen.
# Farben und Schriften setzt jedes Deck über die Variablen in seiner .css-Datei.
BASE_P = '''
:root{--bg:#fff;--ink:#1B2233;--mute:#707B92;--soft:#9AA2B5;--accent:#2E48C9;--fd:Display;--fb:Body;--startbg:var(--bg);--startink:var(--ink)}
.stage{background:var(--bg)}#aud{background:var(--bg)}
.pcv{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1}
.slide>[data-step],.slide>[data-until]{inset:0}
.slide [data-step]>*,.slide [data-until]>*{position:absolute;margin:0}
.h{font-family:var(--fd),sans-serif;font-weight:var(--fdw,400);line-height:.95;color:var(--ink);letter-spacing:var(--h-track,-.012em);text-wrap:balance}
.t{font-family:var(--fb),system-ui,sans-serif;font-weight:var(--fbw,500);color:var(--mute);line-height:1.25;text-wrap:pretty}
.src{font-family:var(--fb),system-ui,sans-serif;font-size:22px;color:var(--soft);left:200px;top:1000px}
.tag{font-family:var(--fb),system-ui,sans-serif;font-weight:500;font-size:26px;color:var(--soft);left:200px;top:70px;letter-spacing:0;text-transform:none}
.hand{font-family:var(--fb),system-ui,sans-serif;font-weight:700;font-style:italic;color:var(--accent)}
.acc{color:var(--accent)}.ink{color:var(--ink)}
/* Ein einzelnes Wort in der Überschrift einzufärben wirkt wie eine KI-Vorlage: in Überschriften bleibt **Akzent** in Textfarbe */
.h .acc{color:inherit}'''
CSS_X = '''
:root{--startbg:#0E1424;--startink:#E8ECF5;--bg:#0E1424;--ink:#E8ECF5;--mute:#9AA6C2;--soft:#6E7A98;--accent:#7FE0C2;--fd:Mont;--fdw:800;--fb:Mont}#aud{background:#0E1424}
.x-stage{background:radial-gradient(ellipse at 60% 40%,#17213A 0%,#0E1424 60%,#0A0F1C 100%)}
.pcv{position:absolute;left:0;top:0;width:1920px;height:1080px;z-index:1}
.x-disp{font-family:Mont,sans-serif;font-weight:800;line-height:1;color:#E8ECF5;letter-spacing:-.01em}
.x-txt{font-family:Mont,sans-serif;font-weight:500;color:#E8ECF5;line-height:1.25}
.x-src{font-family:Mont,sans-serif;font-size:22px;color:#6E7A98;left:180px;top:1000px}'''
CSS_Y = '''
:root{--startbg:#EEF1EC;--startink:#22302C;--bg:#EEF1EC;--ink:#22302C;--mute:#5E716B;--soft:#8A9A94;--accent:#E07A5F;--fd:Display;--fb:Body}#aud{background:#EEF1EC}
.y-stage{background:#EEF1EC}.y-cam{position:absolute;left:0;top:0;transform-origin:0 0}
.y-base{fill:none;stroke:#D5DCD5;stroke-width:34;stroke-linecap:round}
.y-road{fill:none;stroke:#33433E;stroke-width:34;stroke-linecap:round}
.y-mid{fill:none;stroke:#fff;stroke-width:4;stroke-dasharray:26 30;opacity:.75}
.y-stop{opacity:0}
.y-big{font-family:Display,sans-serif;fill:#22302C}.y-sign{font-family:Body,sans-serif;font-weight:700;fill:#22302C}
.y-small{font-family:Body,sans-serif;font-weight:500;fill:#5E716B}.y-src{font-family:Body,sans-serif;font-size:calc(24px / var(--z,1));fill:#8A9A94}
.y-gx{transform-box:fill-box;transform-origin:0 50%}.y-gy{transform-box:fill-box;transform-origin:50% 100%}
.y-ring{animation:yr 2.2s ease-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes yr{from{transform:scale(1);opacity:.8}to{transform:scale(2.8);opacity:0}}
.y-flag{animation:yf 2.6s ease-in-out infinite;transform-box:fill-box;transform-origin:0 50%}@keyframes yf{50%{transform:scaleX(.8)}}'''
CSS_Z = '''
:root{--startbg:#ECEAF4;--startink:#241F3A;--bg:#ECEAF4;--ink:#241F3A;--mute:#7D7898;--soft:#9C97B5;--accent:#5B45D6;--fd:Mont;--fdw:800;--fb:Mont}#aud{background:#ECEAF4}.z-stage{background:#ECEAF4}
.z-meas{position:absolute;left:0;top:0;visibility:hidden}
.z-line{position:absolute;white-space:pre;font-family:Mont,sans-serif;font-weight:800;line-height:1}.z-line span{display:inline-block}
.z-l{position:absolute;font-family:Mont,sans-serif;font-weight:800;line-height:1;transform-origin:0 0;z-index:2;outline:.35em solid transparent;animation:zf 7s ease-in-out infinite;animation-delay:calc(var(--k,0)*-.61s)}
@keyframes zf{0%,100%{translate:0 0;rotate:0deg}33%{translate:0 -5px;rotate:.6deg}66%{translate:0 3px;rotate:-.5deg}}.instant .z-l{animation:none}
.z-bar{position:absolute;left:0;top:0;width:100px;height:14px;border-radius:7px;background:#5B45D6;transform-origin:0 0;z-index:1}
.z-txt{font-family:Mont,sans-serif;font-weight:500;color:#7D7898;line-height:1.25}
.z-src{font-family:Mont,sans-serif;font-size:22px;color:#9C97B5;left:175px;top:1000px}'''
LEGACY = [  # Dateiname, Titel, Sprache, Schriften, Kern-Dateien, CSS  (eigene Kerne, nicht der allgemeine)
    ('sternbild', 'Sternbild', 'en', MO, ['coreX.js'], CSS_X),
    ('roadtrip', 'Roadtrip', 'en', DB, ['coreY.js'], CSS_Y),
    ('schrift', 'Schrift', 'en', MO, ['coreZ.js'], CSS_Z),
]
def media_file(f, name):
    """Bilder/Videos eines Decks: zuerst engine/decks/NAME/, dann engine/assets/."""
    for p in (os.path.join(H, 'decks', name or '', f), os.path.join(A, f)):
        if os.path.exists(p): return p
    sys.exit(f'{name}: Mediendatei {f} nicht gefunden (in engine/decks/{name}/ oder engine/assets/ ablegen)')
def page(title, fonts, core, css, media=None, name=None, lang='de'):
    h = (shell.replace('__LANG__', lang).replace('__TITLE__', title).replace('__HEADING__', title).replace('__FONTFACES__', NL.join(fonts))
         .replace('__THEME_CSS__', css).replace('__CORE__', core).replace('__COMMON__', common))
    for key, f in (media or {}).items():
        h = h.replace('__' + key + '__', base64.b64encode(open(media_file(f, name), 'rb').read()).decode())
    return h
def write(name, h):
    open(os.path.join(OUT, name + '.html'), 'w', encoding='utf-8', newline=NL).write(h)
    print(f'{name}.html  {len(h)/1e6:.2f} MB')
only = sys.argv[1] if len(sys.argv) > 1 else None
PLAYER = None
os.makedirs(OUT, exist_ok=True)
OBJ_NAMES = set(re.findall(r'^OBJ\.(\w+)\s*=', rd('objects.js') + NL + rd('objects2.js'), re.M))
JSON_LAYOUTS = ['title', 'number', 'text', 'big', 'quote', 'question', 'compare', 'cards', 'chart', 'image', 'stage', 'figure', 'custom']
LIBDIR = os.path.join(H, 'library')
EARTH_TEX = ['lib:earth-day', 'lib:earth-data', 'lib:earth-night', 'lib:earth-clouds']
def obj_states(spec):
    """Alle Zustände des Leitobjekts (Start und Folien)"""
    o = spec.get('object') or {}
    states = [o.get('state') or {}]
    for sl in spec.get('slides') or []:
        ob = sl.get('obj')
        states += [x for x in (ob if isinstance(ob, list) else [ob]) if isinstance(x, dict)]
    return states
def deck_models(spec): return [m for m in (spec.get('models') or {}).values() if isinstance(m, dict)]
def lib_refs(spec):
    o = spec.get('object') or {}
    states = obj_states(spec)
    refs = {st['src'] for st in states if isinstance(st.get('src'), str) and st['src'].startswith('lib:')}
    # 3D-Baukasten ("models"): fertige Dateien ("file": "lib:NAME") und die Wortliste des Vektorraums
    for m in deck_models(spec):
        if str(m.get('file') or '').startswith('lib:'): refs.add(m['file'])
        if m.get('kind') == 'vectors': refs.add('lib:worte-' + ('de' if str(m.get('lang') or spec.get('lang') or 'de').lower().startswith('de') else 'en'))
    if o.get('obj') == 'earth': refs |= set(EARTH_TEX)
    return refs
def lib_cat():
    f = os.path.join(LIBDIR, 'library.json')
    return json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {'models': {}}
def lib_data(key, name):
    n = key[4:]
    for ext, mime in (('.glb', 'model/gltf-binary'), ('.jpg', 'image/jpeg'), ('.bin', 'application/octet-stream')):
        f = os.path.join(LIBDIR, n + ext)
        if os.path.exists(f): return f'data:{mime};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
    if n in lib_cat().get('models', {}) or n in ('worte-de', 'worte-en'):
        # Skill ohne Modell-Dateien (claude.ai): Das Modell steht im Katalog, die Datei fehlt nur hier. Die App setzt es beim Import selbst ein.
        print(f'  Hinweis: {key} steht im Katalog, die Datei fehlt hier. Die Vorschau zeigt das Modell nicht, die App setzt es beim Import der .json selbst ein.')
        return None
    have = sorted(os.path.splitext(f)[0] for f in os.listdir(LIBDIR) if f.endswith('.glb')) if os.path.isdir(LIBDIR) else []
    sys.exit(f'{name}: Modell "{key}" gibt es nicht in engine/library/. Vorhanden: {", ".join(have)}')
def fetch_data(url, MIME):
    """Datei aus dem Netz als data:-Adresse (höchstens 40 MB), sonst None"""
    import urllib.request
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'praesi-build'})
        with urllib.request.urlopen(req, timeout=60) as r:
            b = r.read(40 * 1024 * 1024 + 1)
            if len(b) > 40 * 1024 * 1024: raise ValueError('größer als 40 MB')
            ct = (r.headers.get_content_type() or '').lower()
        ext = url.split('?')[0].rsplit('.', 1)[-1].lower()
        mime = MIME.get(ext) or ('image/jpeg' if ext in ('jpg', 'jpeg') else ct if ct and ct != 'application/octet-stream' else 'application/octet-stream')
        print(f'  geladen und eingebettet: {url} ({len(b) / 1e6:.1f} MB)')
        return f'data:{mime};base64,' + base64.b64encode(b).decode()
    except Exception as e:
        print(f'  Hinweis: {url} ließ sich nicht laden ({e}). Die Präsentation lädt die Datei beim Abspielen (braucht Internet).')
        return None
MIMES = {'png': 'image/png', 'webp': 'image/webp', 'gif': 'image/gif', 'svg': 'image/svg+xml', 'mp4': 'video/mp4', 'm4v': 'video/mp4', 'mov': 'video/quicktime', 'webm': 'video/webm', 'glb': 'model/gltf-binary'}
def embed_media(spec, name):
    """Dateien aus "media" als data:-Adressen in die Daten legen"""
    spec['media'] = {k: f if re.match(r'data:|https?:', f) else f'data:{MIMES.get(f.rsplit(".", 1)[-1].lower(), "image/jpeg")};base64,' + base64.b64encode(open(media_file(f, name), 'rb').read()).decode()
                     for k, f in (spec.get('media') or {}).items()}
def model_errors(spec):
    """3D-Baukasten: "src": "bau:NAME" muss unter "models" stehen, Teile in hl, focus, labels und show müssen einen Namen haben, den es gibt"""
    M = spec.get('models') or {}; err = []
    for k, m in M.items():
        if not isinstance(m, dict) or not (m.get('parts') or m.get('kind') or m.get('file')): err.append(f'"models": "{k}" braucht "parts", "kind" oder "file"')
        elif isinstance(m.get('parts'), list) and not m.get('file'):
            ids = [str(p.get('id') or p.get('name') or '') for p in m['parts']]
            if len(set(ids)) < len(ids) or '' in ids: err.append(f'"models": "{k}": jedes Teil braucht eine eigene "id"')
    cur = ((spec.get('object') or {}).get('state') or {}).get('src')
    for i, sl in enumerate(spec.get('slides') or []):
        ob = sl.get('obj')
        for st in (ob if isinstance(ob, list) else [ob]):
            if not isinstance(st, dict): continue
            cur = st.get('src', cur)
            if not str(cur or '').startswith('bau:'): continue
            m = M.get(cur[4:])
            if m is None: err.append(f'Folie {i+1}: Modell "{cur}" steht nicht unter "models"'); continue
            if m.get('kind') or m.get('file') or not isinstance(m.get('parts'), list): continue
            ids = {str(p.get('id') or p.get('name') or '').lower() for p in m['parts'] if isinstance(p, dict)}
            for f in ('hl', 'focus', 'labels', 'show'):
                v = st.get(f)
                for q in (v if isinstance(v, list) else [v] if isinstance(v, str) else []):
                    q = str(q.get('part') or q.get('id')) if isinstance(q, dict) else str(q)
                    if q and q != 'all' and q.lower() not in ids: err.append(f'Folie {i+1}: "{f}" nennt das Teil "{q}", das es in "{cur}" nicht gibt. Vorhanden: {", ".join(sorted(ids))}')
    return err
def missing_words(spec):
    """Vektorraum: Wörter, die nicht in der mitgelieferten Liste stehen, erscheinen nicht. Gleiche Regel wie wort() in bau.js (Grundform ohne Endung zählt)"""
    M = spec.get('models') or {}; cur = None; miss = []
    for st in obj_states(spec):
        cur = st.get('src', cur); m = M.get(str(cur or '')[4:]) if str(cur or '').startswith('bau:') else None; W = st.get('words')
        if not (isinstance(m, dict) and m.get('kind') == 'vectors' and W): continue
        l = 'de' if str(m.get('lang') or spec.get('lang') or 'de').lower().startswith('de') else 'en'; f = os.path.join(LIBDIR, f'worte-{l}.bin')
        if not os.path.exists(f): continue
        b = open(f, 'rb').read(); n = int.from_bytes(b[:4], 'little'); have = set(b[4 + n:4 + n + json.loads(b[4:4 + n])['bytes']].decode().split('\n')); have |= {w.lower() for w in have}
        ends = ('', 'es', 's', 'en', 'n', 'ern', 'er', 'e') if l == 'de' else ('', 'es', 's', 'ing', 'ed', 'ly', 'd')
        for w in (W.get(l) or [] if isinstance(W, dict) else W):
            t = re.sub(r'[.,;:!?"„“]', '', str(w).strip())
            if not any((t[:len(t) - len(e)] in have or t[:len(t) - len(e)].lower() in have) for e in ends if t.endswith(e) and (not e or len(t) - len(e) > 2)): miss.append(w)
    return list(dict.fromkeys(miss))
def json_deck(name, path):
    """JSON-Deck (Format stagelo-deck/1, docs/JSON.md) prüfen und in Deck-Quelltext für den allgemeinen Kern verwandeln."""
    try: spec = json.load(open(path, encoding='utf-8-sig'))  # utf-8-sig: auch Dateien mit BOM (Windows-Editor) lesen
    except json.JSONDecodeError as e: sys.exit(f'{name}.json: kein gültiges JSON ({e.msg}, Zeile {e.lineno}, Spalte {e.colno})')
    err = []
    if not isinstance(spec.get('slides'), list) or not spec['slides']: err.append('"slides" fehlt oder ist leer')
    if not spec.get('title'): err.append('"title" fehlt')
    if not spec.get('sources'): err.append('"sources" fehlt (jede Präsentation endet mit dem Quellenverzeichnis)')
    obj = (spec.get('object') or {}).get('obj')
    if spec.get('object') and obj not in OBJ_NAMES: err.append(f'unbekanntes Leitobjekt "{obj}". Vorhanden: {", ".join(sorted(OBJ_NAMES))}')
    for i, sl in enumerate(spec.get('slides') or []):
        lay = sl.get('layout') or ('custom' if sl.get('html') else 'text')
        if lay not in JSON_LAYOUTS: err.append(f'Folie {i+1}: unbekannte Vorlage "{lay}". Vorhanden: {", ".join(JSON_LAYOUTS)}')
        if not sl.get('notes'): err.append(f'Folie {i+1}: "notes" (Sprechtext) fehlt')
        im = sl.get('img')
        if im and not re.match(r'data:|https?:', im) and im not in (spec.get('media') or {}): err.append(f'Folie {i+1}: Bild "{im}" steht nicht in "media"')
    err += model_errors(spec)
    if err: sys.exit(f'{name}.json:\n  ' + '\n  '.join(err))
    if (w := missing_words(spec)): print(f'  Hinweis: Diese Wörter stehen nicht in der Wortliste und fehlen im Vektorraum: {", ".join(w)}. Ein allgemeineres Wort nehmen.')
    # Bilder direkt als data:-Adresse in die Daten legen (die Präsentation läuft offline und ist eine einzige Datei)
    MIME = MIMES; embed_media(spec, name)
    # Dateien aus dem Netz ("src": "https://…/modell.glb", Bilder, Videos) einmal laden und einbetten: Die Präsentation läuft danach offline.
    # Klappt das Laden nicht, bleibt die Adresse stehen (dann lädt die Präsentation sie beim Abspielen, mit Internet).
    for k, f in list(spec['media'].items()):
        if re.match(r'https?:', f): spec['media'][k] = fetch_data(f, MIME) or f
    for u in [st.get('src') for st in obj_states(spec)] + [m.get('file') for m in deck_models(spec)]:
        if isinstance(u, str) and re.match(r'https?:', u) and u not in spec['media']:
            d = fetch_data(u, MIME)
            if d: spec['media'][u] = d
    for sl in spec.get('slides') or []:
        u = sl.get('img')
        if isinstance(u, str) and re.match(r'https?:', u) and u not in spec['media']:
            d = fetch_data(u, MIME)
            if d: spec['media'][u] = d
    # Modelle und Texturen aus der Bibliothek (engine/library/): "src": "lib:NAME" braucht keinen Eintrag in "media"
    refs = lib_refs(spec)
    for k in sorted(refs):
        d = lib_data(k, name)
        if d: spec['media'][k] = d
    views = {k: v.get('view', {}) for k, v in (lib_cat()['models'].items()) if 'lib:' + k in refs}
    if views: spec['views'] = {'lib:' + k: v for k, v in views.items()}
    meta = {k: spec[k] for k in ('title', 'lang', 'style', 'fonts') if k in spec}
    css = ''
    cols = spec.get('colors') or {}
    if cols: css += ':root{' + ';'.join(f'--{k.lstrip("-")}:{v}' for k, v in sorted(cols.items())) + '}' + NL
    css += spec.get('css', '')
    return spec, css
# ---------- Abspieler für JSON-Decks ----------
# Ein JSON-Deck wird immer gleich zusammengesetzt: feste Vorlage + Style + Schriften + [Weltkarte] + die JSON-Daten.
# Genau diese Teile bekommt auch die iPad-App (python engine/build.py --player), die damit .json-Dateien selbst in
# Präsentationen verwandelt (app/Praesi/JSONDeckBuilder.swift macht dasselbe wie assemble() hier). Beides muss gleich bleiben.
# Designs (engine/designs/): Aufbau, Bewegung und Folienübergang. NAME.js = Code, NAME.css = eigene Farben, Schriften und Regeln.
# "design" im Deck wählt eins davon, "style" liefert dazu nur noch Farben (siehe docs/DESIGNS.md).
DESIGNS = os.path.join(H, 'designs')
def design_js(name):
    """Code eines Designs: erst die Zutaten NAME-*.js, dann NAME.js. Eingebettet wird nur das Design, das ein Deck benutzt."""
    return NL.join(open(os.path.join(DESIGNS, f), encoding='utf-8').read() for f in sorted(os.listdir(DESIGNS)) if f.endswith('.js') and (f[:-3] == name or f.startswith(name + '-')))
def style_file(path):
    c = open(path, encoding='utf-8').read(); sm = re.match(r'\s*/\*\s*@style\s*(\{.*?\})\s*\*/', c, re.S); sj = json.loads(sm.group(1)) if sm else {}
    return {'css': c, 'fonts': sj.get('fonts', []), 'preload': sj.get('preload', [])}
COLOR_VARS = ('bg', 'ink', 'mute', 'soft', 'accent', 'accent2', 'startbg', 'startink', 'halo', 'halo-a')
def style_colors(css):
    m = re.search(r':root\s*\{(.*?)\}', css, re.S); v = dict(re.findall(r'--([\w-]+)\s*:\s*([^;}]+)', m.group(1))) if m else {}
    return ':root{' + ';'.join(f'--{k}:{v[k].strip()}' for k in COLOR_VARS if k in v) + '}'
def deck_style(styles, spec):
    """CSS, Schriften und Vorladen für "design" und "style". Mit Design liefert der Style nur seine Farben."""
    st = styles.get(spec.get('style') or '', {'css': '', 'fonts': [], 'preload': []}); d = spec.get('design')
    if not d: return st
    ds = styles.get('design-' + d)
    if not ds: raise ValueError(f'unbekanntes Design "{d}". Vorhanden: ' + ', '.join(sorted(k[7:] for k in styles if k.startswith('design-'))))
    return {**ds, 'css': ds['css'] + (NL + st['colors'] if st.get('colors') else '')}
def player_parts():
    css_head = NL.join([BASE_P, rd('fx.css'), rd('fx2.css'), rd('looks.css'), rd('json.css')])
    core = NL.join([rd('kit.js'), '__P_WORLD__', rd('objects.js'), rd('objects2.js'), rd('bau.js'), rd('fx.js'), rd('fx2.js'), rd('formen.js'), rd('json.js'), rd('design.js'), '__P_DESIGN__', '__P_DECK__', rd('coreP.js')])
    tpl = shell.replace('__COMMON__', common).replace('__THEME_CSS__', css_head + NL + '__P_STYLE__').replace('__CORE__', core)
    for t in ('__P_STYLE__', '__P_WORLD__', '__P_DESIGN__', '__P_DECK__', '__FONTFACES__', '__LANG__', '__TITLE__', '__HEADING__'):
        if tpl.count(t) != max(1, shell.count(t)): sys.exit(f'Vorlage: Platzhalter {t} kommt unerwartet oft vor')
    styles = {}
    for f in sorted(os.listdir(os.path.join(H, 'styles'))):
        if not f.endswith('.css'): continue
        s = style_file(os.path.join(H, 'styles', f)); styles[f[:-4]] = {**s, 'colors': style_colors(s['css'])}
    for f in sorted(os.listdir(DESIGNS)):
        if f.endswith('.css'): styles['design-' + f[:-4]] = {**style_file(os.path.join(DESIGNS, f)), 'js': design_js(f[:-4])}
    return {'template': tpl, 'styles': styles, 'fonts': {k: fontface(k) for k in FONTS}, 'world': open(os.path.join(A, 'world.js'), encoding='utf-8').read(), 'three': open(os.path.join(A, 'three.js'), encoding='utf-8').read()}
def assemble(P, spec, data, deck_css=''):
    """data = die JSON-Daten als Text (Bilder schon als data:-Adressen). Gibt die fertige HTML-Seite zurück."""
    st = deck_style(P['styles'], spec)
    want = list(dict.fromkeys((spec.get('fonts') or ([] if st['fonts'] else ['display', 'body'])) + st['fonts']))
    if '"pen"' in data and 'hand' not in want: want.append('hand')  # Handschrift für Anmerkungen
    bad = [f for f in want if f not in P['fonts']]
    if bad: raise ValueError(f'unbekannte Schrift {bad}')
    pre = st['preload'] or ([] if st['fonts'] else ['400 100px Display', '500 40px Body'])
    data = data.replace('</', '<\\/')
    deck = 'const DECK=(()=>{' + NL + 'const DECK=PJ.fromJSON(' + data + ');' + NL + ';return DECK})();' + (NL + 'DECK.fonts=(DECK.fonts||[]).concat(' + json.dumps(pre) + ');' if pre else '')
    obj = (spec.get('object') or {}).get('obj')
    world = obj in ('globe', 'earth') or 'K.world(' in data or '"country"' in data or '"countries"' in data
    # Designs zeigen 3D-Modelle auch einzeln pro Folie ("obj": {"src": …}), ohne "object" für das ganze Deck
    three = obj in ('model', 'earth') or bool(spec.get('design') and any(s.get('src') for s in obj_states(spec)))
    title = str(spec.get('title', '')).replace('&', '&amp;').replace('<', '&lt;')
    return (P['template'].replace('__P_STYLE__', st['css'] + (NL + deck_css if deck_css else '')).replace('__P_WORLD__', (P['world'] if world else '') + (NL + P['three'] if three else ''))
            .replace('__FONTFACES__', NL.join(P['fonts'][f] for f in want)).replace('__LANG__', spec.get('lang') or 'de')
            .replace('__TITLE__', title).replace('__HEADING__', title).replace('__P_DESIGN__', st.get('js', '')).replace('__P_DECK__', deck))
# ---------- Vorlagen-Galerie (Startbildschirm der App) ----------
# engine/galerie/galerie.json: Kategorien und pro Design Name, seine eine Kategorie und Beispiel-Deck. Designs, die dort fehlen, sind aus der Galerie genommen.
# Aussehen und "Passt zu" stehen schon in der Kommentarzeile jedes Designs, Farben in seinen Variablen: die werden hier gelesen.
GALDIR = os.path.join(H, 'galerie')
def to_english(x, texts, miss, key=''):
    """Beispiel-Deck auf Englisch: jeder sichtbare Text über engine/galerie/en.json. Technische Felder (layout, form, src eines Modells …) bleiben."""
    if isinstance(x, dict): return {k: v if k in ('id', 'media', 'models', 'object', 'obj', 'format', 'design', 'layout', 'lang', 'url', 'accessed', 'img', 'part', 'form', 'country', 'color', 'off', 'd', 'fit', 'kind', 'build', 'depth') else to_english(v, texts, miss, k) for k, v in x.items()}
    if isinstance(x, list): return [to_english(v, texts, miss, key) for v in x]
    if not isinstance(x, str) or not re.search(r'[^\W\d_]{2}|%|\d\.\d', x) or re.match(r'[\w ]*(lorem|dolor|amet|sit |sed do|ut enim|tempor)', x, re.I) or x == 'alle': return x
    if x not in texts: miss.add(x)
    return texts.get(x, x)
def gallery(lang='de'):
    """lang 'en': Namen, Kategorien, Beschreibungen und Beispiele aus engine/galerie/en.json übersetzt"""
    en = json.load(open(os.path.join(GALDIR, 'en.json'), encoding='utf-8')) if lang == 'en' else None; miss = set()
    g = json.load(open(os.path.join(GALDIR, 'galerie.json'), encoding='utf-8'))
    ids = sorted(f[:-4] for f in os.listdir(DESIGNS) if f.endswith('.css'))
    unknown = [k for k in g['designs'] if k not in ids]
    if unknown: sys.exit(f'galerie.json: unbekannte Designs: {", ".join(unknown)}')
    missing = [k for k in ids if k not in g['designs']]
    if missing: print(f'Hinweis: nicht in der Galerie: {", ".join(missing)}')
    templates, samples = [], {}
    for did, d in g['designs'].items():
        if d.get('group') not in g['groups'][:-1]: sys.exit(f'galerie.json: {did}: unbekannte oder fehlende Kategorie {d.get("group")}')
        c = open(os.path.join(DESIGNS, did + '.css'), encoding='utf-8').read()
        look, _, fits = next(x for x in re.findall(r'/\*(.*?)\*/', c, re.S) if 'Passt zu:' in x).partition('Passt zu:')
        col = lambda k: (re.search(r'--' + k + r':\s*(#[0-9A-Fa-f]{6})', c) or [None, ''])[1]
        spec = json.load(open(os.path.join(H, 'decks', d['deck'] + '.json'), encoding='utf-8')); embed_media(spec, d['deck']); spec['id'] = 'beispiel-' + did
        name, group = d['name'], d['group']
        if en:
            if did not in en['designs']: miss.add('designs: ' + did); continue
            spec = {**to_english(spec, en['texts'], miss), 'lang': 'en'}; e = en['designs'][did]; name, group, look, fits = e['name'], en['groups'][group], e['look'], e['fits']
        templates.append({'id': did, 'name': name, 'group': group, 'look': look.strip().rstrip('. '), 'fits': fits.strip().rstrip('.'),
                          'title': spec['title'], 'bg': col('bg'), 'ink': col('ink'), 'accent': col('accent'), 'show': bool(d.get('show'))})
        samples[did] = spec
    if miss: sys.exit('engine/galerie/en.json: Übersetzung fehlt für ' + ', '.join(f'"{m}"' for m in sorted(miss)))
    return {'groups': [en['groups'][x] for x in g['groups']] if en else g['groups'], 'templates': templates}, samples
def export_player(dest):
    """Teile des Abspielers für die App schreiben (Ordner, der ins App-Bundle kommt)."""
    P = player_parts(); import shutil
    if os.path.isdir(dest): shutil.rmtree(dest)
    for sub in ('styles', 'fonts'): os.makedirs(os.path.join(dest, sub))
    w = lambda rel, t: open(os.path.join(dest, rel), 'w', encoding='utf-8', newline=NL).write(t)
    w('template.html.txt', P['template']); w('world.js.txt', P['world']); w('three.js.txt', P['three'])
    for k, v in P['styles'].items():
        w(f'styles/{k}.css.txt', v['css'])
        if v.get('js'): w(f'styles/{k}.js.txt', v['js'])  # Code eines Designs (design-NAME)
    # Modell-Bibliothek: die App bettet "lib:NAME" selbst ein (JSONDeckBuilder.swift)
    os.makedirs(os.path.join(dest, 'library'))
    for f in sorted(os.listdir(LIBDIR)):
        if f.endswith(('.glb', '.jpg', '.bin')) or f == 'library.json': shutil.copy(os.path.join(LIBDIR, f), os.path.join(dest, 'library', f))
    for k, v in P['fonts'].items(): w(f'fonts/{k}.css.txt', v)
    w('styles.json', json.dumps({k: {'fonts': v['fonts'], 'preload': v['preload'], 'colors': v.get('colors', '')} for k, v in P['styles'].items()}, ensure_ascii=False, indent=1))
    # Vorlagen-Galerie: Liste, Beispiel-Decks (baut die App selbst, wenn man "Beispiel ansehen" tippt) und Vorschaubilder
    # Ein Ordner je Sprache: gallery/de und gallery/en mit gallery.json, samples/ und previews/
    for lang in ('de', 'en'):
        cat, samples = gallery(lang); d = f'gallery/{lang}'
        os.makedirs(os.path.join(dest, d, 'samples')); os.makedirs(os.path.join(dest, d, 'previews'))
        w(f'{d}/gallery.json', json.dumps(cat, ensure_ascii=False, indent=1))
        for k, v in samples.items(): w(f'{d}/samples/{k}.json', json.dumps(v, ensure_ascii=False))
        prev = os.path.join(GALDIR, 'previews', *(['en'] if lang == 'en' else []))
        for f in sorted(os.listdir(prev)) if os.path.isdir(prev) else []:
            if f.endswith('.jpg'): shutil.copy(os.path.join(prev, f), os.path.join(dest, d, 'previews', f))
    print(f'Abspieler für die App: {dest} ({sum(len(x) for x in [P["template"], P["world"]] + list(P["fonts"].values())) / 1e6:.1f} MB)')
def build(name, src, meta, deck_css, world, is_json=False, three=False):
    lang = meta.get('lang', 'de')
    if not re.fullmatch(r'[a-z]{2}(-[A-Z]{2})?', lang): sys.exit(f'{name}: "lang" muss ein Sprachcode sein, z. B. "de" oder "en"')
    # Design-Style (engine/styles/NAME.css): Farben, Schriften, Hintergrund. Das Deck-CSS kommt danach und darf alles überschreiben.
    style_css, style_fonts, style_pre = '', [], []
    if meta.get('style'):
        sf = os.path.join(H, 'styles', meta['style'] + '.css')
        if not os.path.exists(sf): sys.exit(f'{name}: unbekannter Style "{meta["style"]}". Vorhanden: {", ".join(sorted(os.path.splitext(f)[0] for f in os.listdir(os.path.join(H, "styles"))))}')
        style_css = open(sf, encoding='utf-8').read()
        sm = re.match(r'\s*/\*\s*@style\s*(\{.*?\})\s*\*/', style_css, re.S)
        if sm: sj = json.loads(sm.group(1)); style_fonts, style_pre = sj.get('fonts', []), sj.get('preload', [])
    css = BASE_P + NL + rd('fx.css') + NL + rd('fx2.css') + NL + rd('looks.css') + (NL + rd('json.css') if is_json else '') + NL + style_css + (NL + deck_css if deck_css else '')
    want = list(dict.fromkeys(meta.get('fonts', [] if style_fonts else ['display', 'body']) + style_fonts))
    bad = [f for f in want if f not in FONTS]
    if bad: sys.exit(f'{name}: unbekannte Schrift {bad}. Vorhanden: {", ".join(FONTS)}')
    fonts = [fontface(f) for f in want]
    pre = style_pre or (['400 100px Display', '500 40px Body'] if is_json and not style_fonts else [])
    # Deck in eigenen Bereich packen: seine Namen (z. B. "state") können nicht mit common.js zusammenstoßen
    deck = 'const DECK=(()=>{' + NL + src + NL + ';return DECK})();' + (NL + 'DECK.fonts=(DECK.fonts||[]).concat(' + json.dumps(pre) + ');' if pre else '')
    # Weltkarte (60 KB) nur, wenn die Präsentation sie braucht (Globus oder K.world)
    wd = [open(os.path.join(A, 'world.js'), encoding='utf-8').read()] if world else []
    # three.js (0,8 MB) nur für Präsentationen mit echtem 3D-Modell (obj: 'model')
    if three: wd = wd + [open(os.path.join(A, 'three.js'), encoding='utf-8').read()]
    parts = [rd('kit.js')] + wd + [rd('objects.js'), rd('objects2.js'), rd('bau.js'), rd('fx.js'), rd('fx2.js')] + ([rd('formen.js'), rd('json.js'), rd('design.js')] if is_json else []) + [deck, rd('coreP.js')]
    write(name, page(meta['title'], fonts, NL.join(parts), css, meta.get('media'), name, lang))
if only == '--gallery':
    # Beispiel-Decks der Galerie als HTML (für engine/previews.py). Ziel: checks/galerie (nicht im Repo, nicht in der App)
    dest = sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, '..', 'checks', 'galerie')
    os.makedirs(dest, exist_ok=True); P = player_parts(); samples = {**gallery()[1], **{f'en-{k}': v for k, v in gallery('en')[1].items()}}
    for sid, spec in samples.items():
        src = os.path.join(dest, sid + '.json'); json.dump(spec, open(src, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        sp, jcss = json_deck(sid, src)
        open(os.path.join(dest, sid + '.html'), 'w', encoding='utf-8', newline=NL).write(assemble(P, sp, json.dumps(sp, ensure_ascii=False), jcss))
    print(f'Galerie: {len(samples)} Beispiel-Decks in {os.path.abspath(dest)}'); sys.exit(0)
if only == '--player':
    export_player(sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, '..', 'app', 'Praesi', 'Player')); sys.exit(0)
decks = sorted(glob.glob(os.path.join(H, 'decks', '*.js')) + glob.glob(os.path.join(H, 'decks', '*.json')))
names = [os.path.splitext(os.path.basename(p))[0] for p in decks]
dup = sorted({n for n in names if names.count(n) > 1})
if dup: sys.exit(f'Doppelt als .js und .json: {", ".join(dup)}. Eine der beiden Dateien löschen.')
for path in decks:
    name = os.path.splitext(os.path.basename(path))[0]
    if only and name != only: continue
    cssf = os.path.splitext(path)[0] + '.css'
    own_css = open(cssf, encoding='utf-8').read() if os.path.exists(cssf) else ''
    if path.endswith('.json'):
        spec, jcss = json_deck(name, path)
        if spec.get('style') and not os.path.exists(os.path.join(H, 'styles', spec['style'] + '.css')): sys.exit(f'{name}: unbekannter Style "{spec["style"]}". Vorhanden: {", ".join(sorted(os.path.splitext(f)[0] for f in os.listdir(os.path.join(H, "styles"))))}')
        if spec.get('design') and not os.path.exists(os.path.join(DESIGNS, spec['design'] + '.css')): sys.exit(f'{name}: unbekanntes Design "{spec["design"]}". Vorhanden: {", ".join(sorted(f[:-4] for f in os.listdir(DESIGNS) if f.endswith(".css")))}')
        if not re.fullmatch(r'[a-z]{2}(-[A-Z]{2})?', spec.get('lang') or 'de'): sys.exit(f'{name}: "lang" muss ein Sprachcode sein, z. B. "de" oder "en"')
        PLAYER = PLAYER or player_parts()
        try: write(name, assemble(PLAYER, spec, json.dumps(spec, ensure_ascii=False), (jcss + NL + own_css).strip()))
        except ValueError as e: sys.exit(f'{name}: {e}')
        continue
    src = open(path, encoding='utf-8').read()
    m = re.match(r'\s*/\*\s*@deck\s*(\{.*?\})\s*\*/', src, re.S)
    if not m: sys.exit(f'{name}.js: erste Zeile muss /* @deck {{...}} */ sein')
    meta = json.loads(m.group(1))
    build(name, src, meta, own_css, bool(re.search(r"K\.world\(|obj\s*:\s*['\"](globe|earth)", src)), three=bool(re.search(r"obj\s*:\s*['\"](model|earth)", src)))
for name, title, lang, fonts, cores, css in LEGACY:
    if only and name != only: continue
    if not all(os.path.exists(os.path.join(H, c)) for c in cores): continue  # z. B. in der Skill-Kopie ohne alte Kerne
    write(name, page(title, fonts, NL.join(rd(c) for c in ['kit.js'] + cores), css, {'VID': 'video.mp4'}, None, lang))

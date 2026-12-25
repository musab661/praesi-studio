"""Baut die Wortlisten für den Vektorraum: engine/library/worte-de.bin und worte-en.bin.  Nur nötig, wenn sich die Auswahl ändern soll.

Aufruf: python engine/worte.py ORDNER_DE ORDNER_EN SCOWL_DATEI   (braucht numpy, msgpack und spacy)
  ORDNER_* = Ordner "vocab" aus de_core_news_lg bzw. en_core_web_lg 3.8.0 (key2row, vectors, strings.json)
  SCOWL_DATEI = einfache englische Wortliste (Paket wamerican-small)
Herkunft: Wortvektoren von Explosion (spaCy 3.8), Lizenz CC0. Englische Wortauswahl: SCOWL, Copyright 2000-2011 Kevin Atkinson (frei nutzbar, Hinweis bleibt stehen).

Datei: 4 Byte Länge n (little endian), n Byte JSON {"lang", "count", "dims", "src"}, dann die Wörter (UTF-8, durch Zeilenumbruch getrennt, häufige zuerst, "bytes" lang),
dann count × dims Zahlen als int8 (jede Zeile mit eigener Skala: nach dem Lesen auf Länge 1 bringen), dann count Bytes "rest" (r = Byte / 255).
Von 300 Zahlen pro Wort bleiben DIMS übrig (Hauptachsen), r sagt, wie viel vom Wort darin steckt. 
Ähnlichkeit (Kosinus) zweier Wörter, p = Skalarprodukt: p × r1 × r2 + 0,8 × max(0, p)³ × √((1 − r1²)(1 − r2²)). Der zweite Teil schätzt, was beim Verkleinern
verloren ging (gemessen: Fehler bei zufälligen Paaren im Mittel 0,02, bei sehr ähnlichen 0,05). Der mittlere Fehler der Ähnlichkeit wird am Ende ausgegeben."""
import json, os, re, struct, sys
import numpy as np, msgpack
from spacy.strings import hash_string
DIMS = 64
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'library')
# Im Klassenzimmer tippt jemand garantiert so etwas. Diese Wörter und alles, was ihnen sehr ähnlich ist, fehlen in der Liste
BAD = {'de': 'Porno Sex Fotze Hure Nutte Schlampe Penis Vagina Titten Arschloch Wichser Neger Kanake Vergewaltigung Dildo Orgasmus Sperma Erotik Bordell Bastard Nigger Faschist Nazi Hitler Holocaust Selbstmord ficken blasen bumsen geil',
       'en': 'porn sex fuck cunt whore slut penis vagina tits asshole nigger rape dildo orgasm sperm erotic brothel bastard faggot nazi hitler holocaust suicide horny blowjob bitch dick cock pussy retard'}
STEM = {'de': r'porn|sex|fick|hure|nutt|penis|vagin|titte|arsch|wichs|neger|vergewalt|orgas|sperma|erotik|nazi|hitler|selbstm|suizid|schlampe|masturb|nackt|bumse|möse|muschi|dildo|escort|callgirl',
        'en': r'porn|sex|fuck|cunt|whore|slut|penis|vagin|tits|titt|asshole|nigg|rape|rapi|orgas|sperm|eroti|nazi|hitler|suicid|masturb|naked|nude|dildo|faggot|bitch|horny|escort|shit|piss|pussy|boob|semen|genital|prostitut'}
OK = set('Sextant Essex Sussex essex grape grapes grapefruit scrape drape trapeze'.split())
# Alltagswörter, die selten geschrieben, aber gern genannt werden
EXTRA = {'de': '''Fußballtrikot Wasserflasche Thermoskanne Thermobecher Trinkflasche Pausenbrot Federmäppchen Bleistift Radiergummi Taschenrechner Schulranzen Schulhof Klassenarbeit Hausaufgabe Zeugnis Tafel Kreide
Turnschuh Fußballschuh Fußballtor Torwart Handball Basketball Tischtennis Skateboard Kopfhörer Ladekabel Smartwatch Döner Pizza Pommes Spaghetti Cola Energydrink Kaugummi Gummibärchen Giraffe Elefant Nashorn Pinguin
Hamster Meerschweinchen Zahnbürste Kühlschrank Waschmaschine Staubsauger Sofa Regenschirm Sonnenbrille Rucksack Fahrrad Motorrad Hubschrauber Rakete Satellit Vulkan Erdbeben Regenbogen Schneemann Weihnachtsbaum
Banane Erdbeere Wassermelone Ananas Gurke Tomate Kartoffel Gitarre Schlagzeug Klavier Geige Roboter Programmierer Algorithmus Datenbank Neuron Vektor Matrix Mathematik Informatik Physik Chemie Biologie'''.split(), 'en': []}
def load(d):
    V = np.load(os.path.join(d, 'vectors'), mmap_mode='r')
    rows = dict(msgpack.unpackb(open(os.path.join(d, 'key2row'), 'rb').read(), strict_map_key=False))
    D = {}
    for s in json.load(open(os.path.join(d, 'strings.json'), encoding='utf-8')):
        r = rows.get(hash_string(s))
        if r is not None: D[s] = r
    return D, V
def unit(D, V, W):
    X = np.array([V[D[w]] for w in W], dtype='f4')
    return X / (np.linalg.norm(X, axis=1)[:, None] + 1e-9)
def clean(W, X, D, V, l):
    B = unit(D, V, [b for b in BAD[l].split() if b in D])
    near = (X @ B.T).max(1)
    keep = [i for i, w in enumerate(W) if w in OK or (near[i] < .6 and not re.search(STEM[l], w.lower()))]
    return [W[i] for i in keep], X[keep]
def german(D):
    """Großgeschriebene Wörter (Hauptwörter, Namen, Orte) und häufige kleine, ohne gebeugte Formen, deren Grundform schon da ist"""
    N = [w for w in sorted(D, key=D.get) if (re.fullmatch('[A-ZÄÖÜ][a-zäöüß]{2,}', w) and D[w] < 70000 and D[w] < D.get(w.lower(), 1 << 40)) or (re.fullmatch('[a-zäöüß]{3,}', w) and D[w] < 9000 and D[w] < D.get(w[0].upper() + w[1:], 1 << 40))]
    return list(dict.fromkeys(N + [w for w in EXTRA['de'] if w in D]))
def english(D, scowl):
    W = [w.strip() for w in open(scowl, encoding='utf-8')]
    return [w for w in W if re.fullmatch('[A-Za-z][a-z]{2,}', w) and w in D]
def stems(w, l):
    e = ('es', 's', 'en', 'n', 'ern', 'er', 'e') if l == 'de' else ('es', 's', 'ing', 'ed', 'ly', 'd')
    return [w[:-len(x)] for x in e if w.endswith(x) and len(w) - len(x) >= 3]
def thin(W, X, l):
    ix = {w: i for i, w in enumerate(W)}
    keep = [i for i, w in enumerate(W) if w in EXTRA[l] or not any(b in ix and float(X[i] @ X[ix[b]]) > .55 for b in stems(w, l))]
    return [W[i] for i in keep], X[keep]
def write(W, X, l):
    r = np.random.default_rng(1); n = len(W)
    _, _, Vt = np.linalg.svd(X[r.permutation(n)[:12000]], full_matrices=False)
    Y = X @ Vt[:DIMS].T
    Q = np.round(Y / np.abs(Y).max(1)[:, None] * 127).astype('i1')
    a, b = r.integers(0, n, 40000), r.integers(0, n, 40000); R = np.round(np.linalg.norm(Y, axis=1).clip(0, 1) * 255).astype('u1'); F = Q / np.linalg.norm(Q.astype('f4'), axis=1)[:, None] * (R / 255.)[:, None]
    t = '\n'.join(W).encode()
    h = json.dumps({'lang': l, 'count': n, 'dims': DIMS, 'bytes': len(t), 'src': 'spaCy vectors (Explosion), CC0'}).encode()
    f = os.path.join(OUT, f'worte-{l}.bin')
    open(f, 'wb').write(struct.pack('<I', len(h)) + h + t + Q.tobytes() + R.tobytes())
    S = X[:400] @ X.T; S[np.arange(400), np.arange(400)] = -1; nb = S.argmax(1)
    print(f'nächste Nachbarn: echt {S.max(1).mean():.2f}, gespeichert {(F[:400] * F[nb]).sum(1).mean():.2f}')
    print(f'{f}: {n} Wörter, {os.path.getsize(f) / 1e6:.2f} MB, mittlerer Fehler der Ähnlichkeit {np.abs((X[a] * X[b]).sum(1) - (F[a] * F[b]).sum(1)).mean():.3f}')
if __name__ == '__main__':
    for l, d in (('de', sys.argv[1]), ('en', sys.argv[2])):
        D, V = load(d); W = german(D) if l == 'de' else english(D, sys.argv[3])
        X = unit(D, V, W); n0 = len(W); W, X = clean(W, X, D, V, l); n1 = len(W); W, X = thin(W, X, l)
        print(l, n0, 'nach Filter', n1, 'ohne Beugungen', len(W)); write(W, X, l)

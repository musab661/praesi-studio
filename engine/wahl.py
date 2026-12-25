"""Auswahl prüfen: Welche Designs waren zuletzt dran, und passt die Auswahl eines Decks zu den Regeln? Damit nicht jede Präsentation gleich aussieht.

Aufruf (im Projektordner):
  python engine/wahl.py          vor dem Konzept: Welche Designs und 3D-Modelle haben die eigenen Präsentationen schon benutzt?
  python engine/wahl.py NAME     nach dem Schreiben der .json: Konzept, Design, Abwechslung der Folien, Effekte, 3D (läuft auch in pruefen.py)

Beispiele (demo-…, vorlagen) und Testdecks (zz-…, …-test) zählen nicht. Das Skript zählt nur, ob die Idee gut ist, musst du selbst beurteilen."""
import glob, json, os, sys

E = os.path.dirname(os.path.abspath(__file__)); DECKS = os.path.join(E, 'decks')
WUNSCH = ('chat', 'editor', 'desktop', 'pixel', 'anzeigetafel')     # docs/DESIGNS.md, „Nur auf Wunsch“
FREI = ('custom', 'figure', 'stage')                                 # zeigen jedes Mal ein anderes Bild
MIT_3D = ('modell', 'vitrine', 'einzelteile')                       # brauchen ein 3D-Modell


def load(p):
    try: d = json.load(open(p, encoding='utf-8'))
    except (OSError, ValueError): return None
    return d if isinstance(d, dict) and isinstance(d.get('slides'), list) else None

def bauweise(d): return d.get('design') or 'klassisch' + (f' ({d["style"]})' if d.get('style') else '')

def modelle(d):
    """Alle 3D-Quellen eines Decks, in der Reihenfolge ihres Auftritts."""
    o = d.get('object') or {}; out = ['earth'] if o.get('obj') == 'earth' else []
    states = [o.get('state') or {}] + [q for s in d['slides'] for q in ([s.get('obj')] if isinstance(s.get('obj'), dict) else s.get('obj') or []) if isinstance(q, dict)]
    for q in states:
        if q.get('src') and q['src'] not in out: out.append(q['src'])
    return [m if len(m) < 60 else m[:57] + '…' for m in out]

def eigene(ohne=None):
    L = []
    for p in glob.glob(os.path.join(DECKS, '*.json')):
        n = os.path.splitext(os.path.basename(p))[0]
        if n == ohne or n == 'vorlagen' or n.startswith(('demo-', 'zz-')) or '-test' in n: continue
        d = load(p)
        if d: L.append((os.path.getmtime(p), n, d))
    return [(n, d) for _, n, d in sorted(L, key=lambda q: -q[0])]

def effekte(x, out):
    if isinstance(x, dict):
        if isinstance(x.get('fx'), str): out.add(x['fx'])
        for v in x.values(): effekte(v, out)
    elif isinstance(x, list):
        for v in x: effekte(v, out)
    return out

def pruefe(name):
    d = load(os.path.join(DECKS, name + '.json'))
    if not d: return []  # Deck als Code: nichts zu zählen
    out, S, art = [], d['slides'], d.get('design')
    lay = [s.get('layout', '?') + (':' + s['kind'] if s.get('kind') else '') for s in S]
    if len(str(d.get('concept', '')).split()) < 12: out.append('WARNUNG concept fehlt oder ist zu kurz: Was bedeutet das durchgehende Element, und wie sieht es am Anfang und am Ende aus?')
    for i in range(1, len(lay)):
        if lay[i] == lay[i - 1] and lay[i] not in FREI: out.append(f'WARNUNG Folie {i} und {i + 1} haben dieselbe Vorlage ({lay[i]})')
    if len(S) >= 6:
        top = max(set(lay), key=lay.count)
        if top not in FREI and lay.count(top) / len(S) > .4: out.append(f'WARNUNG {lay.count(top)} von {len(S)} Folien sind "{top}": mehr Abwechslung im Aufbau')
        if len(set(lay)) < 4: out.append(f'WARNUNG nur {len(set(lay))} verschiedene Vorlagen')
    fx = effekte(S, set())
    if len(fx) > 3: out.append(f'WARNUNG {len(fx)} verschiedene Effekte ({", ".join(sorted(fx))}), zwei bis drei reichen')
    if art in WUNSCH: out.append(f'HINWEIS Design "{art}" nur, wenn es ausdrücklich gewünscht ist')
    if d.get('wild') is True: out.append('HINWEIS "wild": true nur, wenn es ausdrücklich gewünscht ist')
    same = [n for n, q in eigene(name)[:5] if bauweise(q) == bauweise(d)]
    if same: out.append(f'HINWEIS dieselbe Bauweise ({bauweise(d)}) wie {", ".join(same)}: nur lassen, wenn sie wirklich am besten passt')
    mine = modelle(d)
    alt = [n for n, q in eigene(name)[:5] if set(mine) & {m for m in modelle(q) if not m.startswith('bau:')}]
    if alt: out.append(f'HINWEIS dasselbe 3D-Modell wie in {", ".join(alt)}')
    if mine and (art in MIT_3D or not art):  # Das Modell soll etwas zeigen, nicht nur dastehen
        still = [i + 1 for i, s in enumerate(S) if not s.get('obj')]
        if len(still) > len(S) / 2: out.append(f'WARNUNG 3D-Modell steht auf {len(still)} von {len(S)} Folien nur da (kein "obj"): Es soll auf den Inhalt reagieren')
    return out

def main():
    names = [a for a in sys.argv[1:] if not a.startswith('--')]
    if names:
        r = pruefe(names[0]); print(f'{names[0]}: ' + ('Auswahl in Ordnung' if not r else f'{len(r)} Punkte')); print(''.join(f'  {l}\n' for l in r), end=''); return
    L = eigene()
    if not L: print('Noch keine eigenen Präsentationen in engine/decks/.'); return
    print('Schon benutzt (neueste zuerst):')
    for n, d in L[:12]: print(f'  {n}: {bauweise(d)}' + (f', 3D: {", ".join(modelle(d)[:3])}' if modelle(d) else ', ohne 3D'))
    print('Für die nächste Präsentation etwas anderes nehmen, außer das Thema verlangt genau das.')


if __name__ == '__main__':
    main()

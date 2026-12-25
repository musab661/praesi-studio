"""Testdecks für die Designs: jede Folienvorlage in allen Varianten, damit man ein Design komplett prüfen kann.
Aufruf (im Projektordner): python engine/testdeck_designs.py trennlinie [weitere …]   → engine/decks/zz-d-NAME.json (nicht im Repo)
Danach: python engine/build.py zz-d-NAME und python engine/snap.py zz-d-NAME bzw. python engine/bogen.py zz-d-NAME.
Mit --voll entsteht stattdessen zz-d-v-NAME: wenige Folien, aber so voll wie in einem echten Referat (5 Stichpunkte, lange Wörter).
Damit prüft man die Ruhe-Regeln aus docs/DESIGNS.md.
Inhalte sind Füllwörter, keine Fakten."""
import base64, io, json, os, sys
H = os.path.dirname(os.path.abspath(__file__))


def picture(box):
    """Ausschnitt aus dem Satellitenbild der Erde als Testfoto."""
    from PIL import Image
    im = Image.open(os.path.join(H, 'library', 'earth-day.jpg')).convert('RGB'); w, h = im.size
    im = im.crop((int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h))).resize((1600, 900)); b = io.BytesIO(); im.save(b, 'JPEG', quality=82)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def deck(name):
    n = lambda k=1: [{'short': f'• Klick {i}', 'long': f'Sprechtext zu Klick {i}.'} for i in range(k)]
    S = [
        {'layout': 'title', 'title': 'Übergänge prüfen', 'sub': 'Jede Vorlage, jede Variante', 'tag': 'Test'},
        {'layout': 'text', 'title': 'Drei Punkte', 'points': ['Erster Gedanke', 'Zweiter, etwas längerer Gedanke', 'Dritter'], 'notes': n(3)},
        {'layout': 'number', 'value': '1.240', 'label': 'Menschen in der Halle', 'src': 'Quelle: Beispiel'},
        {'layout': 'text', 'title': 'Zwei Sätze Fließtext', 'text': 'Manchmal braucht eine Folie einen ganzen Satz. Dann muss er groß und ruhig stehen.', 'points': ['Groß', 'Ruhig'], 'notes': n(2)},
        {'layout': 'image', 'img': 'a', 'title': 'Bild mit Text', 'text': 'Eine Zeile dazu, was man hier sieht.', 'credit': 'Foto: NASA'},
        {'layout': 'number', 'value': ['20 %', '45 %', '80 %'], 'label': 'sind dafür', 'notes': n(3)},
        {'layout': 'text', 'title': 'Nur Text', 'text': 'Eine Folie ganz ohne Punkte, nur mit einem kurzen Absatz.'},
        {'layout': 'chart', 'title': 'Balken mit zwei Ständen', 'suf': ' %', 'bars': [{'label': 'Nord', 'value': [20, 35]}, {'label': 'Ost', 'value': [45, 30], 'hl': True}, {'label': 'Süd', 'value': [60, 72]}, {'label': 'West', 'value': [10, 25]}], 'notes': n(2)},
        {'layout': 'compare', 'title': 'Früher und heute', 'left': {'head': 'Früher', 'points': ['Langsam', 'Teuer', 'Selten']}, 'right': {'head': 'Heute', 'points': ['Schnell', 'Billig', 'Überall']}, 'notes': n(3)},
        {'layout': 'big', 'text': 'Ein Satz, der bleibt.'},
        {'layout': 'number', 'value': '3,5 Mio.', 'label': 'Tonnen im Jahr'},
        {'layout': 'quote', 'quote': 'Ich denke, also bin ich.', 'author': 'René Descartes'},
        {'layout': 'cards', 'title': 'Vier Karten', 'cards': [{'head': 'Eins', 'text': 'Kurzer Text'}, {'head': 'Zwei', 'text': 'Noch ein kurzer Text'}, {'head': 'Drei', 'text': 'Text'}, {'head': 'Vier', 'text': 'Letzter Text dazu'}], 'notes': n(4)},
        {'layout': 'image', 'img': 'b', 'fit': 'full', 'title': 'Vollbild', 'text': 'Text auf dem Bild'},
        {'layout': 'chart', 'kind': 'ring', 'title': 'Anteil', 'value': [30, 65], 'label': 'nutzen es täglich', 'notes': n(2)},
        {'layout': 'question', 'question': 'Was würdet ihr tun?', 'answer': 'Nachfragen und zuhören', 'notes': n(2)},
        {'layout': 'title', 'title': 'Zweites Kapitel', 'sub': 'Neuer Abschnitt'},
        {'layout': 'big', 'text': 'Größer geht es kaum'},
    ]
    for s in S: s.setdefault('notes', n(1)[0])
    if name == 'karte':  # Orte: Länder, Städte, Koordinaten, Diagramm mit Orten, Halte pro Karte, dazwischen Folien ohne Ort
        for i, g in {1: 'Italien', 2: 'Rom', 3: 'Griechenland', 4: [31.1, 30.0], 5: 'Ägypten', 9: 'Japan', 11: 'Paris', 13: 'USA', 16: 'Brasilien'}.items(): S[i]['geo'] = g
        S[7]['bars'] = [{'label': l, 'value': v, **({'hl': True} if l == 'Spanien' else {})} for l, v in (('Deutschland', [45, 30]), ('Spanien', [60, 72]), ('Polen', [20, 35]), ('Norwegen', [10, 25]))]
        S[8]['left']['geo'], S[8]['right']['geo'] = 'Berlin', 'Peking'
        for c, g in zip(S[12]['cards'], ('Lissabon', 'Kapstadt', 'Indien', 'Australien')): c['geo'] = g
    if name == 'museum': S[1]['img'], S[11]['img'] = 'a', 'b'  # Bild neben dem Text
    extra = {'object': {'obj': 'model', 'state': {'src': 'lib:microscope'}}} if name in ('vitrine', 'einzelteile') else {}
    json.dump({**extra, 'format': 'stagelo-deck/1', 'title': f'Test {name}', 'lang': 'de', 'design': name, 'media': {'a': picture((.46, .1, .62, .26)), 'b': picture((.1, .18, .3, .36))}, 'slides': S,
               'sources': [{'title': f'Testquelle {i} mit einem etwas längeren Titel', 'author': 'Muster, Max', 'site': 'Beispiel', 'url': f'https://example.org/quelle-{i}', 'accessed': '2026-12-22'} for i in range(1, 12)]},
              open(os.path.join(H, 'decks', f'zz-d-{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def voll(name):
    n = lambda k=1: [{'short': f'• Klick {i}', 'long': f'Sprechtext zu Klick {i}.'} for i in range(k)]
    P = ['Datenschutzgrundverordnung', 'Speicherung nur mit Einwilligung', 'Recht auf Auskunft und Löschung', 'Verantwortung der Schulleitung', 'Folgen für den Unterrichtsalltag']
    S = [
        {'layout': 'title', 'title': 'Datenschutz in der Schule', 'sub': 'Referat · Klasse 10b', 'notes': n(1)[0]},
        {'layout': 'text', 'title': 'Was sich dadurch ändert', 'points': P, 'src': 'Beispielquelle', 'notes': n(5)},
        {'layout': 'number', 'value': '75 %', 'label': 'Lorem ipsum dolor sit amet', 'src': 'Beispielquelle', 'notes': n(1)[0]},
        {'layout': 'cards', 'title': 'Drei Grundsätze', 'cards': [{'head': 'Zweckbindung', 'text': 'Nur für das, was vorher feststeht'}, {'head': 'Sparsamkeit', 'text': 'So wenig wie nötig'}, {'head': 'Transparenz', 'text': 'Jeder darf nachfragen'}], 'notes': n(3)},
    ]
    if name == 'karte': S[0]['geo'], S[1]['geo'], S[2]['geo'], S[3]['geo'] = 'Deutschland', 'Berlin', 'Frankreich', 'Italien'
    extra = {'object': {'obj': 'model', 'state': {'src': 'lib:microscope'}}} if name in ('vitrine', 'einzelteile') else {}
    json.dump({**extra, 'format': 'stagelo-deck/1', 'title': 'Datenschutz in der Schule', 'lang': 'de', 'design': name, 'slides': S,
               'sources': [{'title': 'Beispielquelle', 'author': 'Muster, Max', 'site': 'Beispiel', 'url': 'https://example.org', 'accessed': '2026-12-24'}]},
              open(os.path.join(H, 'decks', f'zz-d-v-{name}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    if len(sys.argv) < 2: sys.exit(__doc__)
    V = '--voll' in sys.argv
    for a in sys.argv[1:]:
        if a == '--voll': continue
        (voll if V else deck)(a); print(f"engine/decks/zz-d-{'v-' if V else ''}{a}.json")

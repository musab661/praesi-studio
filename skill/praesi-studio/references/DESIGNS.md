# Designs: sieben Bauweisen für eine Präsentation

Ein **Design** bestimmt, wie eine Präsentation gebaut ist: wo Text steht, was sich bewegt, wie eine Folie zur nächsten wird und welches Element sich durch alles zieht. Ein **Style** (`KATALOG.md`, Abschnitt 3) ändert nur Farben und Schrift beim klassischen Aufbau.

```json
{ "format": "stagelo-deck/1", "title": "…", "design": "plakat", "style": "hud", "slides": [ … ] }
```

- `design` wählt die Bauweise. `style` ist dazu optional und liefert dann nur noch seine Farben (`colors` geht weiterhin). Ohne `style` hat jedes Design eigene, darauf abgestimmte Farben: das ist meist die beste Wahl.
- Die Folien haben dieselben Vorlagen und Felder wie immer (`JSON.md`, „Vorlagen“). Man kann ein Deck umstellen, ohne den Text anzufassen.
- Dieselbe Vorlage sieht beim zweiten Mal anders aus als beim ersten. Vorlagen trotzdem abwechseln.
- `object`, `dots`, `line`, `shapes`, `road`, `field` und `place` gehören zum klassischen Aufbau. Designs bringen ihr Element selbst mit und lesen davon nur, was unten steht.

## Welches Design passt

| `design` | Element, das sich durchzieht | Bewegung | Übergang | Passt zu | Braucht |
|---|---|---|---|---|---|
| `trennlinie` | die Kante zwischen zwei Flächen | schnell, hart, präzise | Kante kippt und dreht sich, Text verschwindet dahinter | Pro und Contra, vorher/nachher, Debatten, Anteile | nichts |
| `schwarm` | immer dieselben 1500 Punkte | organisch, fließend | Punkte fliegen und werden zum nächsten Bild | Menschen, Mengen, Statistik, Zellen, Netzwerke | nichts (gut: Zahlen, 1–2 Fotos) |
| `tiefenfahrt` | ein Lot, an dem es nach unten geht | gleitende Fahrt | es gibt keine Folien, nur ein hohes Bild | Meer, Erde, Bergbau, Archäologie, Geschichte rückwärts, Psyche | eine Reihenfolge von oben nach unten |
| `vitrine` | ein 3D-Modell auf dem Drehteller | Kameraflug | Kamera fliegt zur nächsten Ansicht | Geräte, Anatomie, Kunstwerke, Erfindungen, Funde | ein passendes Modell |
| `plakat` | ein riesiges Wort oder eine Zahl | wuchtig, Buchstaben werden breit und schmal | Fahrt durch den Buchstaben | Thesen, Rekorde, Popkultur, Sport, kurze Vorträge | sehr wenig Text |
| `pinnwand` | der rote Faden von Nadel zu Nadel | von Hand: anpinnen, umdrehen, einkreisen | Kamera fährt über die Wand | Kriminalfälle, Biografien, Geschichte, Projekte, Zusammenhänge | gut: 2–4 Fotos |
| `fenster` | ein Bildausschnitt, der sein Format wechselt | langsam wie im Film | Fenster schließt sich zum Spalt und öffnet sich neu | Orte, Reisen, Natur, Geschichte mit Fotos, Reportage | mindestens 4 gute Fotos oder Videos |

Beispiele mit echten Inhalten: `engine/decks/demo-NAME.json`.

## Was jedes Design zusätzlich versteht

**trennlinie.** Ein Anteil teilt die Fläche: `"value": "71 %"` = 71 % des Bildschirms. Mehrere Werte (`["20 %", "45 %"]`) schieben die Kante pro Klick.

**schwarm.** `"dots": {"n": 1500}` am Deck ändert die Zahl der Punkte (höchstens 2600). Zahlen, Balken, Anteile und Fotos entstehen aus denselben Punkten.

**tiefenfahrt.** Am Deck `"depth": {"unit": " m", "world": "meer"}` (oder `"erde"`), pro Folie `"depth": 200`: die Zahl läuft beim Hinabfahren mit. Auch Text geht (`"depth": "Bronzezeit"`) und eine Liste mit einem Wert pro Klick. Ein 3D-Modell nur auf einer Folie: `"obj": {"src": "lib:shell"}`.

**vitrine.** Am Deck `"object": {"obj": "model", "state": {"src": "lib:microscope"}}`. Punkte und Karten zeigen auf ein Teil: `{"text": "Okular", "at": [0.4, 0.1]}` (0, 0 = links oben am Modell in der Grundansicht). Eigene Ansicht pro Folie: `"obj": {"rotY": 90, "zoom": 2, "fx": 0, "fy": 0.3}`.

**plakat.** Überschriften so kurz wie möglich (ein bis drei Wörter), der Rest gehört in `sub`, `text` oder den Sprechtext. Ein Anteil füllt das Zeichen bis zu seiner Höhe.

**pinnwand.** Fotos mit `credit`. `question` mit `answer` ist eine Karte, die umgedreht wird. Zum Schluss sieht man die ganze Wand.

**fenster.**
- `"img"` geht auf **jeder** Folie. Ohne `img` bleibt das Bild der vorigen Folie und das Fenster zeigt einen anderen Teil davon. `"at": [0.4, 0.3]` und `"zoom": 1.8` bestimmen den Ausschnitt.
- Karten und Vergleichsseiten können eigene Bilder haben: `{"head": "Geysir", "text": "…", "img": "FOTO"}`.
- `image` mit `points` ist eine Kamerafahrt im Bild: `"points": [{"text": "Hinten: der Wasserfall", "at": [0.43, 0.33], "zoom": 3}]`. Jeder Punkt ist ein Klick, sein Text läuft als Untertitel.
- Hochkant-Fotos bekommen von selbst ein hohes Fenster. Statt eines Fotos geht auch ein Video (`"media": {"MEER": "meer.mp4"}`), es läuft stumm in Schleife.
- Fotos mindestens 1600 Pixel breit, als JPEG unter etwa 500 KB.

## Neues Design bauen

`engine/design.js` erklärt im Kopf, was ein Design liefern muss (`setup`, `slide`, `end`, `layer`, `way`, `mount`). Ein Design = `engine/designs/NAME.js` (Code, dazu beliebige `NAME-*.js` mit Material) und `NAME.css` (erste Zeile `@style` mit Schriften, zweite Zeile Beschreibung mit „Passt zu:“). Eingebettet wird nur das Design, das ein Deck benutzt. Die App bekommt alles über `build.py --player`.

Prüfen: `python engine/testdeck_designs.py NAME` baut ein Deck mit jeder Vorlage in jeder Variante (`zz-d-NAME`), dann `build.py`, `bogen.py` (kleine Bilder) und `snap.py` (jedes Zwischenbild). In `engine/galerie/galerie.json` unter `designs` eintragen, dann `python engine/previews.py NAME`.

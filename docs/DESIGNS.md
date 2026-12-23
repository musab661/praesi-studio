# Designs: 17 Bauweisen für eine Präsentation

Ein **Design** bestimmt, wie eine Präsentation gebaut ist: wo Text steht, was sich bewegt, wie eine Folie zur nächsten wird und welches Element sich durch alles zieht. Ein **Style** (`KATALOG.md`, Abschnitt 3) ändert nur Farben und Schrift beim klassischen Aufbau. Die Galerie der App zeigt nur noch Designs.

```json
{ "format": "stagelo-deck/1", "title": "…", "design": "plakat", "style": "hud", "slides": [ … ] }
```

- `design` wählt die Bauweise. `style` ist dazu optional und liefert dann nur noch seine Farben (`colors` geht weiterhin). Ohne `style` hat jedes Design eigene, darauf abgestimmte Farben: das ist meist die beste Wahl.
- Die Folien haben dieselben Vorlagen und Felder wie immer (`JSON.md`, „Vorlagen“). Man kann ein Deck umstellen, ohne den Text anzufassen.
- Dieselbe Vorlage sieht beim zweiten Mal anders aus als beim ersten. Vorlagen trotzdem abwechseln.
- `object`, `dots`, `line`, `shapes`, `road`, `field` und `place` gehören zum klassischen Aufbau. Designs bringen ihr Element selbst mit und lesen davon nur, was unten steht.

## Welches Design passt

Nicht immer dasselbe nehmen. Erst das Thema ansehen (gibt es Orte, einen Gegenstand, viele Zahlen, zwei Seiten, Kapitel?), dann das Design wählen. Wenn der Vortrag selbst wirken soll oder unklar ist, was passt: eins aus „Schlicht“.

| `design` | Element, das sich durchzieht | Bewegung | Übergang | Passt zu | Braucht | Kategorie |
|---|---|---|---|---|---|---|
| `klartext` | ein kurzer Strich, der auf die aktuelle Zeile zeigt | ruhig, Zeilen rücken nach oben | die Spalte schiebt weiter, der Strich bleibt stehen | jedes Thema, Referat, Verteidigung | nichts | Schlicht, Gesellschaft |
| `punkt` | ein roter Punkt | hüpft, wächst, teilt sich | der Punkt springt an seine neue Aufgabe | wenige klare Aussagen, kurzer Vortrag | kurze Texte | Schlicht |
| `kacheln` | 100 Kacheln | bauen sich um | jede Kachel wandert an ihren neuen Platz | Statistik, Umfragen, Wirtschaft, Mathe | Zahlen (Anteile, Balken) | Schlicht, Schule, Technik |
| `gliederung` | die Kapitelliste links mit grüner Marke | ruhig wie beim Lesen | bei jedem Kapitel wird die Liste groß | GFS, Facharbeit, längeres Referat | mindestens zwei Kapitel | Schlicht, Schule |
| `tafel` | Kreide auf der Schultafel, Strichliste pro Folie | wird angeschrieben | ein Schwamm wischt in vier Bahnen | Unterricht, Mathe, Physik, Schritt für Schritt | nichts | Schule |
| `schwarm` | immer dieselben 1500 Punkte | organisch, fließend | Punkte fliegen und werden zum nächsten Bild | Menschen, Mengen, Statistik, Zellen, Netzwerke | nichts (gut: Zahlen, 1–2 Fotos) | Schule, Technik, Kreativ |
| `buch` | ein Buch mit Lesebändchen | schwer, wie Papier | echte Seiten werden umgeblättert | Geschichte, Literatur, Biografie, Religion | nichts (gut: Bilder) | Geschichte |
| `pinnwand` | der rote Faden von Nadel zu Nadel | von Hand: anpinnen, umdrehen, einkreisen | Kamera fährt über die Wand | Kriminalfälle, Biografien, Geschichte, Projekte, Zusammenhänge | gut: 2–4 Fotos | Geschichte, Kreativ |
| `cockpit` | ein großes Instrument | dreht sich, rastet ein, misst | die Skala dreht zum nächsten Wert | Technik, Informatik, Raumfahrt, Autos, Physik | gut: Messwerte | Technik |
| `vitrine` | ein 3D-Modell auf dem Drehteller | Kameraflug | Kamera fliegt zur nächsten Ansicht | Geräte, Anatomie, Kunstwerke, Erfindungen, Funde | ein passendes Modell | Technik, Natur & Reise |
| `karte` | eine echte Weltkarte mit roter Route | Kameraflug von Ort zu Ort | Blätter schieben sich vom Rand auf die Karte | Erdkunde, Reisen, Migration, Entdecker, Handel | Orte (`geo`) | Natur & Reise, Geschichte |
| `fenster` | ein Bildausschnitt, der sein Format wechselt | langsam wie im Film | Fenster schließt sich zum Spalt und öffnet sich neu | Orte, Reisen, Natur, Geschichte mit Fotos, Reportage | mindestens 4 gute Fotos oder Videos | Natur & Reise, Geschichte |
| `tiefenfahrt` | ein Lot, an dem es nach unten geht | gleitende Fahrt | es gibt keine Folien, nur ein hohes Bild | Meer, Erde, Bergbau, Archäologie, Geschichte rückwärts, Psyche | eine Reihenfolge von oben nach unten | Natur & Reise |
| `comic` | die Comicseite mit schrägen Panels | laut, schnell, federnd | die Seite schneidet sich neu zu | Medien, Kunst, lustige Themen, jüngeres Publikum | kurze Texte | Kreativ |
| `plakat` | ein riesiges Wort oder eine Zahl | wuchtig, Buchstaben werden breit und schmal | Fahrt durch den Buchstaben | Thesen, Rekorde, Popkultur, Sport, kurze Vorträge | sehr wenig Text | Kreativ, Gesellschaft |
| `chat` | ein Chatverlauf, der nach oben läuft | Tipp-Punkte, dann springt die Blase auf | der Verlauf läuft einfach weiter | Social Media, Jugend, Meinungen, Interviews | Fragen und Antworten | Gesellschaft |
| `trennlinie` | die Kante zwischen zwei Flächen | schnell, hart, präzise | Kante kippt und dreht sich, Text verschwindet dahinter | Pro und Contra, vorher/nachher, Debatten, Anteile | nichts | Gesellschaft |

Beispiele mit echten Inhalten: `engine/decks/demo-NAME.json`.

## Was jedes Design zusätzlich versteht

**Die vier schlichten (klartext, punkt, kacheln, gliederung).** Regeln: heller Grund, eine Schrift, eine Akzentfarbe, viel freie Fläche, ein Gedanke pro Klick, Älteres tritt zurück. Darum hier keine eigenen Farben, keine Effekte (`fx`) und höchstens ein Bild pro Folie.

**gliederung.** Kapitel kommen aus den `title`-Folien (ab der zweiten) oder aus `"chapter": "Aufbau"` an einer Folie. Zwei bis sechs Kapitel mit kurzen Namen.

**kacheln.** Anteile sind genau: 9 % = 9 von 100 Kacheln. In Diagrammen steht unten, wie viel eine Kachel ist. Kurze Zahlen (bis vier Zeichen, `"6,3"`) entstehen aus Kacheln, längere stehen als Text daneben.

**punkt.** Zahlen stehen im roten Punkt: `value` kurz halten, die Einheit darf dazu (`"−153 °C"`).

**tafel.** `cards` werden zur Gedankenkarte: Titel in der Mitte, höchstens acht Äste.

**buch.** Jede Folie ist eine Doppelseite: links Überschrift, Zahl oder Bild, rechts der Text. Die erste `title`-Folie ist der Einband.

**cockpit.** Zahlen mit Einheit (`"2.160 km/h"`). Balken werden zu Ringen, `cards` drehen sich auf dem Rad nach vorn.

**karte.**
- Ort pro Folie: `"geo": "Rom"`, `"geo": "Brasilien"` (Land wird hervorgehoben) oder `"geo": {"name": "Mactan", "at": [123.97, 10.3]}` (Länge, Breite). Kennt die Karte einen Namen nicht, bricht der Bau mit Hinweis ab. `"zoom"` von 1 (Welt) bis 8 (Region).
- Die rote Route verbindet die Orte in der Reihenfolge der Folien und nimmt den kürzeren Weg um die Erde. `"via": [[-20, 8], [-33, -9]]` führt sie über Zwischenpunkte (Seeweg statt quer übers Land). `"geo": "alle"` zeigt die ganze Strecke, gut für die letzte Folie.
- Orte gehen auch an `cards[]`, `left`/`right` und `bars[]`. Ein Diagramm, dessen Balken alle Ortsnamen haben, wird zu Kreisen auf der Karte.
- Ganz ohne Orte wandert die Karte nur ruhig mit. Dann lieber ein anderes Design.

**comic.** Jeder Klick füllt ein weiteres Panel. Zahlen explodieren, Zitate stehen in der Sprechblase. Überschriften kurz und laut.

**chat.** Links schreibt die Gruppe (Überschriften, Fragen), rechts antwortet, wer vorträgt. `cards` mit `head` und `text` sind Nachrichten verschiedener Leute, `quote` ist eine Sprachnachricht, Anteile und Balken sind Umfragen. Nur echte Zitate echten Namen zuordnen.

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

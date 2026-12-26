# Engine: wie die Präsentationen technisch funktionieren

## Aufbau
- `engine/shell.html`: Grundgerüst mit Start, Publikums- und Referentenansicht.
- `engine/common.js`: gemeinsamer Teil für alle Präsentationen: Bewegung von Text, Referentenansicht (Skript, Zeitplan, Üben, Übersicht, Rückfragen), Klick-Schritte, Synchronisation.
- `engine/kit.js`: Baukasten `K`. Farben, Formen, Diagramm-Bausteine, Karten, themenunabhängig.
- `engine/coreP.js`: allgemeiner Kern. Ebenen (Punkte, Faden, Flächen, Hintergrund, Leitobjekt), die sich von Folie zu Folie verwandeln, dazu eine Kamera.
- `engine/objects.js`: Leitobjekte (Buch, DNA, Globus, Waage, Baum, Sanduhr), 3D-Hilfen `O3`, Weltkarte `K.world`.
- `engine/fx.js` + `engine/fx.css`: Effekte auf der Folie (Schreibmaschine, Fallblatt, Zählwerk, Buchstaben-Umbau, Karte, Spotlight).
- `engine/fx2.js` + `engine/fx2.css`: 34 weitere Effekte (Text, Anmerken, Daten, Bild, Ablauf), siehe „Mehr Effekte“.
- `engine/objects2.js`: 19 weitere Leitobjekte (Zahnräder, Rakete, Glühbirne, Atom, Münzen …), siehe „Mehr Leitobjekte“.
- `engine/bau.js`: **3D-Baukasten** `BAU`: Modelle, die mit der Präsentation entstehen, und alles, was sich an benannten Teilen bewegt (Zerlegen, Schnitt, Hervorheben, Beschriftung, Vektorraum), siehe „3D-Baukasten“.
- `engine/looks.css`: Bild-Behandlungen (`img-*`) und Hintergründe (`bg-*`), siehe „Looks“.
- `engine/styles/NAME.css`: 28 Farbwelten (Farben, Schriften, Hintergrund) für den klassischen Aufbau, im Deck mit `"style": "NAME"`. Seit Phase 3b nicht mehr in der Galerie der App; ältere Decks laufen weiter damit. Neue Präsentationen nehmen ein Design (`docs/DESIGNS.md`).
- `docs/KATALOG.md`: **welcher Baustein wofür**: Konzepte, Layouts, Auswahlregeln. Vor jeder neuen Präsentation lesen.
- `engine/assets/world.js`: Ländergrenzen aller Staaten (Natural Earth 1:110 Mio., gemeinfrei). Wird nur eingebettet, wenn ein Deck `K.world(`, `"country"` oder `obj: 'globe'` benutzt.
- `engine/formen.js`: fertige Formen für Punkte, Linie und Flächen (`FORM`), aus denen JSON-Decks ihr durchgehendes Element bauen (`docs/JSON.md`, „Punkte, Linie, Flächen“).
- `engine/json.js` + `engine/json.css`: **JSON-Decks** (Format in `docs/JSON.md`): Folienvorlagen, die aus reinen Daten eine Präsentation bauen. **Neue Präsentationen entstehen so.**
- `engine/design.js` + `engine/designs/`: **Designs** (`docs/DESIGNS.md`): 43 Bauweisen (38 in der Galerie, 5 nur auf Wunsch) mit eigenem Aufbau, eigener Bewegung, eigenem Folienübergang und eigenem durchgehenden Element, im JSON-Deck mit `"design": "NAME"`.
- `engine/decks/NAME.js` (+ optional `NAME.css`, Medien in `engine/decks/NAME/`): eine Präsentation als Code (nur noch für Sonderfälle, die JSON nicht kann). Neu: `engine/decks/NAME.json`.
- `engine/build.py` baut alles nach `decks/`: eine HTML-Datei pro Präsentation, Schriften und Medien eingebettet, offline lauffähig.
- `engine/motion.py` prüft jeden Übergang und Klick etwa 60-mal pro Sekunde: Überlappung von Alt und Neu, Leitobjekt über Text, Sprünge, Aufblitzen. Text, der an einer Kante abgeschnitten ist (`clip-path: polygon`, Design `trennlinie`), zählt nur dort, wo er zu sehen ist (`python engine/motion.py NAME`, Bericht in `checks/NAME/bewegung.txt`).
- `engine/snap.py` spielt jede Bewegung mit angehaltener Uhr Bild für Bild ab (vor, zurück, schnell geklickt): harte Sprünge, Aufblitzen, abgeschnittene Buchstaben (`python engine/snap.py NAME`, Bericht in `checks/NAME/spruenge.txt`). `engine/testdeck_bewegung.py` baut dafür ein Testdeck mit einer Folie pro Effekt.
- `engine/bogen.py` macht in Sekunden ein Blatt mit kleinen Bildern jeder Folie und jedes Klicks, auf Wunsch mit Zwischenbildern (`python engine/bogen.py NAME 2-5 300,900,1500`, Ergebnis `checks/NAME/bogen.jpg`). `--fertig` springt direkt zu den fertigen Bildern und nimmt drei Browser zugleich, das ist der Weg für Decks mit 3D-Modell.
- `engine/galerie/`: Vorlagen-Galerie für den Startbildschirm der App: `galerie.json` (Kategorien, welches Design in welche, Beispiel-Deck) und `previews/NAME.jpg` (Vorschaubilder, gemacht von `engine/previews.py`). Siehe „Vorlagen-Galerie“.
- `engine/pruefen.py` ruft alles nacheinander auf (Auswahl, bauen, check, motion, snap) und zeigt nur, was zu tun ist. `engine/wahl.py` zeigt, welche Designs und Modelle schon benutzt wurden, und zählt in einem Deck Vorlagen und Effekte nach.
- `engine/check.py` klickt Präsentationen automatisch durch, prüft sie, macht Bilder und auf Wunsch das PDF für die Lehrkraft (nur die Folien).
- Ältere Präsentationen mit eigenem Kern (Beispiele, nicht für neue Präsentationen): `coreX.js` (Sternbild), `coreY.js` (Roadtrip), `coreZ.js` (Schrift). Sie stehen in `build.py` unter `LEGACY`.

## Neue Präsentation
**Standard ist jetzt JSON:** `engine/decks/NAME.json` nach `docs/JSON.md`, dann Schritte 2–4. Das Folgende beschreibt Decks als Code.

1. `engine/decks/NAME.js` schreiben (Aufbau unten), Farben und Schriften in `engine/decks/NAME.css`.
2. `python engine/build.py NAME` erzeugt `decks/NAME.html`.
3. `python engine/check.py NAME` prüft und macht Bilder in `checks/NAME/`. Mit `--pdf` entsteht `handouts/NAME.pdf` (nur die Folien, für die Lehrkraft).
4. Bilder ansehen (`checks/NAME/uebersicht.jpg`, einzelne Zustände `01-0.jpg` …), Fehler beheben, wiederholen.

Beispiele: `engine/decks/leitobjekte.js` (alle Leitobjekte, ein eigenes Objekt, alle Effekte), `leitobjekte2.js` (die 19 neuen Leitobjekte), `effekte.js` (die 34 neuen Effekte), `looks.js` (Bild-Behandlungen und Hintergründe), `punkte.js` (Punkte verschmelzen und teilen sich), `roter-faden.js` (ein Faden formt jede Folie), `klick-aufbau.js` (alle Klick-Techniken, Video).

### Deck-Datei
```js
/* @deck {"title": "Titel im Browser", "lang": "de", "fonts": ["display", "body"], "media": {"FOTO": "foto.jpg"}} */
const DECK = {
  id: 'abc',                                   // kurz und eindeutig (Kanal für die Synchronisation)
  fonts: ['400 100px Display', '500 40px Body'], // vor dem Start laden (CSS-Kurzform)
  stageClass: 'meine-buehne bg-grid',          // optional: CSS-Klassen der Bühne (Hintergrundverlauf, bg-* aus looks.css)
  layers: { ... },                             // Grafik-Ebenen, Reihenfolge = Zeichenreihenfolge (erste ganz unten)
  slides: [ ... ],
  duration: 10,                                // Vortragsdauer in Minuten (Referentenansicht streckt ihren Zeitplan darauf)
  speakers: ['Musab', 'Lena'],                 // optional: mehrere Vortragende
  questions: [{ q: 'Frage?', a: 'Antwort.' }], // optional: allgemeine Rückfragen
  sourceLevel: 'web',                          // Quellen-Stufe: 'web', 'mixed' oder 'academic' (siehe Quellenverzeichnis)
  sources: [{ title: 'Titel', site: 'Herausgeber', date: '2026-11-04', url: 'https://…', accessed: '2026-12-04' }], // Quellenverzeichnis
  video: 'data:video/mp4;base64,__VID__'       // optional, Platz auf der Folie: <div class="video-slot" style="…">
};
```
- Erste Zeile ist immer der `@deck`-Kopf (JSON). `"style": "museum"` lädt einen Design-Style aus `engine/styles/` samt seiner Schriften (Liste in „Design-Styles“). Eigene `fonts` kommen dazu, `NAME.css` überschreibt den Style. `lang` ist die Sprache der Präsentation (`de`, `en`, `fr`, `es` …, Standard `de`): Sie steuert die Beschriftung der Quellen-Folie und die Silbentrennung. `fonts` sind Schlüssel aus `FONTS` in `build.py`. Eingebettet wird nur, was angefordert ist (jede Schrift macht die Datei größer: 15–400 KB). Alle stehen unter der SIL Open Font License oder Apache 2.0 (frei nutzbar). Die neueren (ab `playfair`) sind auf lateinische Schrift mit Griechisch und Sonderzeichen verkleinert (WOFF2). Schriften mit „nur groß“ taugen für Überschriften und Zahlen, nicht für Fließtext.

| Schlüssel | Familie im CSS | Schrift | Stärken | Charakter |
|---|---|---|---|---|
| `display` | `Display` | Archivo Black | 400 | breit, sehr kräftig |
| `body` | `Body` | DM Sans | 100–1000 | ruhig, klar (Text) |
| `mont` | `Mont` | Montserrat | 100–900 | geometrisch |
| `serif` | `Serif` | Instrument Serif | 400 + kursiv | elegant, redaktionell, für große Überschriften |
| `lora` | `Lora` | Lora | 400–700 + kursiv | warme Serifen-Schrift (Text) |
| `grotesk` | `Grotesk` | Space Grotesk | 300–700 | technisch, eigenwillig |
| `condensed` | `Condensed` | Oswald | 200–700 | schmal, plakativ, große Zahlen |
| `mono` | `Mono` | JetBrains Mono | 100–800 | Daten, Code, Protokoll |
| `hand` | `Hand` | Caveat | 400–700 | Handschrift für Anmerkungen |
| `rounded` | `Rounded` | Nunito | 200–1000 | rund, freundlich |
| `syne` | `Syne` | Syne | 400–800 | kunstvoll, ungewöhnlich (ß sieht eigen aus) |
| `manrope` | `Manrope` | Manrope | 200–800 | modern, sachlich |
| `playfair` | `Playfair` | Playfair Display | 400–900 + kursiv | hoher Kontrast, edel: Geschichte, Kultur, Magazin |
| `garamond` | `Garamond` | EB Garamond | 400–800 + kursiv | klassische Buchschrift: Literatur, Religion, Philosophie, Zitate |
| `bebas` | `Bebas` | Bebas Neue | 400 | schmale Großbuchstaben: Plakat, Sport, große Zahlen |
| `typewriter` | `Typewriter` | Special Elite | 400 | Schreibmaschine: Akten, Krimi, Zeitgeschichte (Apache) |
| `marker` | `Marker` | Permanent Marker | 400 | Filzstift: Protest, Notizen, Jugend (Apache) |
| `chalk` | `Chalk` | Cabin Sketch | 400, 700 | wie mit Kreide: Schule, Erklären |
| `script` | `Script` | Dancing Script | 400–700 | Schreibschrift: Briefe, Einladung, Romantik |
| `pixel` | `Pixel` | Press Start 2P | 400 | Pixel: Videospiele, Computergeschichte (nur groß, sparsam) |
| `terminal` | `Terminal` | VT323 | 400 | alter Bildschirm: Hacker, Daten, 80er |
| `roman` | `Roman` | Cinzel | 400–900 | römische Inschrift (nur Großbuchstaben): Antike, Recht |
| `fraktur` | `Fraktur` | UnifrakturMaguntia | 400 | Fraktur: Gutenberg, Mittelalter, Reformation (nur kurze historische Titel) |
| `wide` | `Wide` | Unbounded | 200–900 | sehr breit, futuristisch: Technik, Raumfahrt, Sport |
| `fatface` | `Fatface` | Abril Fatface | 400 | fette Schlagzeile: Zeitung, Mode (nur groß) |
| `slab` | `Slab` | Bitter | 100–900 + kursiv | robuste Serifen: Zeitung, Bericht (auch Text) |
| `bricolage` | `Bricolage` | Bricolage Grotesque | 200–800 | modern, ausdrucksstark: Kultur, Kreatives |
| `comic` | `Comic` | Bangers | 400 | Comic, Pop-Art (nur Großbuchstaben, nur groß) |
| `stencil` | `Stencil` | Stardos Stencil | 400, 700 | Schablone: Militär, Industrie, Protest |
| `deco` | `Deco` | Poiret One | 400 | Art déco, 1920er (dünn, nur groß) |
| `western` | `Western` | Rye | 400 | Wilder Westen, Zirkus (nur groß) |
| `neon` | `Neon` | Monoton | 400 | Neonröhren, 80er, Retro (nur groß) |
| `arabic` | `Arabic` | Amiri | 400, 700 | arabische Schrift (Naskh) mit lateinischer: Islam, Koran-Zitate, Arabisch |
| `atkinson` | `Atkinson` | Atkinson Hyperlegible Next | 200–800 + kursiv | für Lesbarkeit gebaut, auch hinten im Raum: der ruhige Fließtext vieler Styles |
| `news` | `News` | Newsreader | 200–800 + kursiv | redaktionelle Serifen (groß fein, klein robust): Zitate, Zahlen, Geschichte |
| `archivo` | `Archivo` | Archivo | 100–900 | Grotesk mit Breiten-Achse: `font-variation-settings: "wdth" 62` (schmal) bis `125` (breit) |
| `plexmono` | `PlexMono` | IBM Plex Mono | 400, 500, 600 | Daten, Technik, Quellenzeilen |

  Neue Schrift: Datei (OFL oder Apache, am besten WOFF2) nach `engine/assets/fonts/`, Lizenztext daneben, Eintrag in `FONTS`.
- `media`: Platzhalter `__FOTO__` wird durch die Datei in Base64 ersetzt, z. B. `<img src="data:image/jpeg;base64,__FOTO__" style="…">`. Dateien liegen in `engine/decks/NAME/` oder `engine/assets/`.
- Die Datei läuft in einem eigenen Bereich. Eigene Hilfsfunktionen und Konstanten sind erlaubt und stoßen nicht mit der Engine zusammen.

### Folie
```js
{
  html: `<h1 class="h" data-in="0" style="left:200px;top:300px;font-size:150px">Titel</h1>`,
  notes: { short: '• Stichpunkt', long: 'Ausformulierter Sprechtext.', speaker: 'Musab' },
  steps: 2,                       // zusätzliche Klicks auf dieser Folie (Klick 0, 1, 2)
  speaker: 'Lena',                // optional, gilt für die ganze Folie
  questions: [{ q: '…', a: '…' }],// Rückfragen zu dieser Folie
  dots: k => [...],               // Form für die Ebene "dots" (Wert oder Funktion des Klicks k)
  camera: { x: 960, y: 540, z: 1 }, // Bildmitte und Zoom, auch k => {...}
  dyn: (u, o, t, T, k) => {},     // Bewegung während der Folie (nur Ebenen vom Typ dots)
  order: 'x'                      // Reihenfolge, in der Elemente losfahren
}
```
- `notes`: Text, Liste mit einem Eintrag pro Klick-Zustand, oder Objekt `{short, long, speaker}` (auch als Listeneintrag). Die Referentenansicht schaltet zwischen Stichpunkten (`short`) und ausformuliert (`long`) um. Mit `speakers` wählt jede Person auf ihrem Gerät „Skript: Name“ und sieht, wann sie dran ist. Zeilen-Markierungen im Sprechtext (am Zeilenanfang): `~ ` kürzbar (verschwindet, wenn man hinter dem Plan ist), `+ ` Zusatz (erscheint nur, wenn man vor dem Plan ist), `! ` Regieanweisung (grau, wird nicht gesprochen), `!! ` wichtige Regieanweisung (rot, fett), `@3` = 3 Sekunden Pause (zählt für den Zeitplan). Siehe „Referentenansicht“.
- Fehlt die Form einer Ebene auf einer Folie, parkt die Ebene (`park` in den Ebenen-Optionen).
- `dyn(u, o, t, T, k)`: `u` = Einheit mit allen eigenen Feldern, `o` = Ausgabe `{x, y, w, c, a}` (ändern), `t` = Sekunden seit dem Wechsel, `T` = laufende Zeit in Sekunden (0 in der Vorschau), `k` = Klick. Für mehrere Ebenen: `dyn: {dots: fn}`.
- `order`: `'x'` (links nach rechts, Standard), `'y'`, `'index'`, `'random'` oder `[x, y]` (von diesem Punkt aus nach außen). Rückwärts läuft es umgekehrt.

### Text auf der Folie
Jedes Element der obersten Ebene ist absolut positioniert (`left`, `top` in px auf der 1920 × 1080-Bühne, `width` für Umbrüche).
- Klassen aus der Grundlage: `.h` Überschrift (Display-Schrift), `.t` Text, `.src` Quellenzeile unten links (22 px), `.tag` kleines Etikett oben links, `.hand` Anmerkung (kursiv, Akzentfarbe), `.acc` Akzentfarbe, `.ink` Textfarbe.
- Farben und Schriften über Variablen in `NAME.css`: `:root{--bg; --ink; --mute; --soft; --accent; --fd (Überschriften-Familie); --fdw (deren Stärke); --fb (Text-Familie); --startbg; --startink}`. Eigene Klassen sind erlaubt.
- `data-in="300"`: Text wird 300 ms nach dem Wechsel Wort für Wort scharf (ohne Hereinfliegen). Text ohne `data-in` ist sofort da.
- `data-step="1"`: erscheint ab Klick 1. `data-until="2"`: verschwindet mit Klick 2. Kinder eines solchen Behälters sind selbst absolut positioniert.
- `data-count="42"` (+ `data-dec`, `data-pre`, `data-suf`): Zahl zählt hoch.
- `data-id="titel"`: Steht dieselbe `data-id` auf der nächsten Folie, wandert das Element dorthin und ändert dabei Größe und Farbe (z. B. große Überschrift wird kleines Etikett).
- Stift-Anmerkung: `<svg …><path class="draw" pathLength="1" d="…" fill="none" stroke="…"/></svg>` in einem `data-step`-Behälter zeichnet sich beim Klick.
- Video: `<div class="video-slot" data-in="400" style="left:…;top:…;width:…;height:…"></div>` und `video` im DECK.
- `data-past="0.4"` auf einem Kind eines `data-step`-Behälters: tritt auf diese Deckkraft zurück, sobald der Punkt besprochen ist. `data-now` auf einem Kind: bekommt die CSS-Variable `--now` (0 bis 1), solange der Punkt der neueste ist (für Akzentlinien). Der Behälter selbst trägt dazu die Klassen `st-now` und `st-past`.
- `data-whole` (zusammen mit `data-in`): Der Block wird als Ganzes scharf statt Wort für Wort (für längere Texte, z. B. Listen).

### Effekte auf der Folie (`data-fx`, aus `fx.js`)
Text und Elemente, die sich selbst verwandeln. `data-v` = Zustände, getrennt mit `|`. Zustand 0 gilt, sobald das Element sichtbar ist, jeder weitere kommt mit einem Klick (gezählt ab dem Klick, an dem das Element erscheint, also ab `data-step` des umgebenden Behälters). Eigene Klicks: `data-at="1,3"` (ab Klick 1 Zustand 1, ab Klick 3 Zustand 2). Mit `data-in` läuft beim Erscheinen eine Einleitung (nur vorwärts auf Klick 0, sonst wird es weich scharf). Rückwärts läuft jeder Effekt denselben Weg zurück. Im Ruhezustand ist alles schlichtes HTML, darum sehen Vorschau, PDF und Prüfung den echten Text. Bei reduzierter Bewegung erscheinen nur die Endzustände.
- **`type`** Schreibmaschine: `<h1 class="h" data-fx="type" data-in="200" data-v="Erst das|Dann das">`. Tippt mit leicht unregelmäßigem Tempo und Pausen nach Satzzeichen, löscht beim Wechsel bis zum gemeinsamen Anfang. `data-mode="strike"`: Das Alte wird durchgestrichen und bleibt stehen, das Neue wird dahinter getippt (Irrtum → Korrektur). `data-speed` = Zeichen pro Sekunde (16).
- **`flap`** Fallblatt-Anzeige wie am Bahnhof: `<div data-fx="flap" data-len="8" data-v="BERLIN|NEW YORK">`. Jedes Feld klappt über Zufallsbuchstaben zum neuen Zeichen. Farben: `--flap-bg`, `--flap-ink`, Feldgröße `--flap-w`, `--flap-h`, Abstand `--flap-gap`, Schriftgröße über `font-size` des Elements oder Behälters. `data-speed` = ms pro Blatt (90).
- **`roll`** Zählwerk: `<p data-fx="roll" data-in="300" data-v="60|3.600|86.400">`. Ziffern rollen wie ein Kilometerzähler (die Einerstellen drehen extra Runden), Punkte, Kommas und Text bleiben stehen. Für große Zahlen `font-variant-numeric: lining-nums` setzen, wenn die Schrift Mediävalziffern hat (z. B. Playfair).
- **`letters`** Buchstaben-Umbau: `<p data-fx="letters" data-v="Minute|Stunde">`. Gleiche Buchstaben wandern im Bogen an ihren neuen Platz, neue spalten sich vom nächstgelegenen ab, übrige verschwinden. Ideal für Anagramme und Begriffe, die sich wandeln (Wort für Wort, eine Zeile).
- **`flip`** Karte dreht sich um: `<div data-fx="flip" data-at="1" style="left:…;top:…;width:280px;height:380px"><div class="karte">Vorne</div><div class="karte">Hinten</div></div>`. Kinder = Seiten (erste vorne, beliebig viele). Feste Breite und Höhe nötig. `data-dir="x"` kippt nach oben statt zur Seite, `data-delay` = ms Versatz (für mehrere Karten nacheinander).
- **`spot`** Spotlight über der ganzen Folie: `<div data-fx="spot" data-v="off|1070,520,260|1390,520,260" data-dim=".55"></div>` (x, y, Radius in Bühnen-Pixeln oder `off`). Das Licht gleitet mit Feder von Ziel zu Ziel, der Rest wird abgedunkelt. `data-color="12,14,22"` = Farbe der Abdunkelung (RGB). Lenkt den Blick auf ein Detail eines Bildes, einer Karte oder einer Grafik.

### Mehr Effekte (`data-fx`, aus `fx2.js`)
Gleiche Regeln wie oben: Zustände in `data-v` (mit `|`) oder als Kinder, ein Klick = ein Zustand, `data-at` für eigene Klicks, `data-in` für die Einleitung, rückwärts denselben Weg zurück. Effekte mit Bild, Grafik oder SVG brauchen eine **feste Breite und Höhe** im `style`. Beispiele für alle: `engine/decks/effekte.js`.

**Text**
- **`scramble`** Zufallszeichen werden zu Text (Code, Geheimnis, Daten): `<p data-fx="scramble" data-in="300" data-v="ENIGMA|GEKNACKT">`. Am besten mit `mono`. `data-chars` = Zeichenvorrat, `data-speed` = ms (1500).
- **`slot`** ein Wort im Satz rollt wie ein Spielautomat: `Wir brauchen <span data-fx="slot" data-v="Energie|Wasser|Zeit">Energie</span>.`
- **`words`** Wörter stellen sich um (Satzbau, Formel, Reihenfolge): `data-v="Gestern habe ich gelernt|Ich habe gestern gelernt"`. Gleiche Wörter wandern, eine Zeile.
- **`glitch`** kurzes digitales Flackern beim Wechsel (Fake News, Fehler). Sparsam, höchstens einmal pro Präsentation.
- **`write`** Text schreibt sich wie von Hand (mit `hand`, `script`, `chalk`, `marker`), eine Zeile.
- **`neon`** Leuchtschrift flackert an (mit `neon`-Schrift, auf dunklem Grund). Farbe = `color`.
- **`fill`** Schrift füllt sich wie ein Gefäß: `<p data-fx="fill" data-v="20|71">71%</p>` (Prozent). Farbe `--fill-c`.

**Anmerken**
- **`mark`** Wörter in `<mark>` werden Klick für Klick markiert. `data-shape` am Element oder am einzelnen `<mark>`: `highlight` (Textmarker, Standard), `underline`, `circle` (eingekreist), `box`, `strike`. Farbe `--mark`.
- **`redact`** geschwärzte Akte: `<mark>` ist schwarz und wird aufgedeckt. `data-mode="cover"` schwärzt nacheinander (Zensur). Farbe `--redact`.
- **`stamp`** Stempel knallt auf die Folie: `<p data-fx="stamp" data-v="|ABGELEHNT|ANERKANNT">` (leer = noch kein Stempel), `data-rot` = Drehung. Farbe `--stamp`.
- **`focus`** Kinder = Punkte. Zustand 0 alle gleich, dann je Klick einer im Fokus, Rest tritt zurück („on the one hand … on the other“). Farbe `--focus`.
- **`check`** Kinder = Punkte, je Klick ein gezeichneter Haken.
- **`link`** Linien zwischen Elementen mit `data-node`: `<svg data-fx="link" data-v="a>b, a>c|c-d"></svg>` (`>` mit Pfeil, `-` ohne; jeder Zustand fügt Linien hinzu). Für Begriffsnetze, Ursache → Wirkung. `data-curve` = Biegung, Farbe `--link`.
- **`ping`** pulsierende Orte auf Bild oder Karte: `data-v="300,400|1050,330; 700,620"` (Pixel im Element, `;` trennt Orte). Kinder mit `class="fx-pl"` werden als Beschriftung daneben gesetzt. Farbe `--ping`.

**Daten**
- **`meter`** Tacho mit federndem Zeiger: `data-v="22|87"`, `data-min`, `data-max`, `data-suf`. Größe der Zahl über `font-size` (≈ 0,22 × font-size).
- **`ring`** Prozent-Ring mit Zahl: `data-v="38|64"` (quadratisch, Zahl über `font-size`).
- **`waffle`** 100 Kästchen, n gefüllt: `data-v="23|61"`, `data-n`, `data-cols`. Farben `--waffle-on`, `--waffle-off`.
- **`race`** Balken-Rennen: Kinder `<div data-v="12|30|55" data-c="#hex">Name</div>`, sortieren sich nach Wert um. `data-row` (Zeilenhöhe), `data-max`, `data-suf`, `data-dec`, Breite der Namen `--rc-l`.
- **`tally`** Strichliste: `data-v="4|13"`. Größe über `font-size`, Farbe über `color`.
- **`clock`** Uhr: `data-v="10:10|11:55"`, Zeiger drehen vorwärts. `data-num="roman"` oder `"none"`.
- **`calendar`** Abreißkalender: `data-v="9 NOV 1989|3 OKT 1990"` (erstes Wort groß, Rest oben). Größe der Zahl über `font-size`, Farben `--cal-head`, `--cal-paper`.
- **`chat`** Nachrichtenverlauf: Kinder `<p>`, eigene `<p class="me">`. Zustand 0 = erste Nachricht, je Klick die nächste mit Tipp-Punkten. Farben `--chat-them`, `--chat-me`.

**Bild** (erstes Kind = `<img>` oder ein anderes Element)
- **`compare`** Vorher/Nachher-Schieber: zwei Kinder, `data-v="100|50|0"` = Lage der Trennlinie in %.
- **`lens`** Lupe: `data-v="off|640,200,150,2.4"` (x, y, Radius, Zoom in Pixeln im Element).
- **`pan`** Kamerafahrt über ein Bild (Ken Burns): `data-v=".5,.5,1|.72,.3,2.2"` (Bildmitte 0–1, Zoom). `data-drift` = leises Weiterzoomen.
- **`develop`** Foto entwickelt sich wie ein Polaroid (0 blass, 1 fertig). Schön mit `img-polaroid`.
- **`colorize`** Schwarzweiß wird mit einer Lichtkante farbig (damals → heute).
- **`tiles`** Bild zerfällt in Kacheln: `data-v="0|1"`, `data-grid="8x5"`. Mit `data-in` setzt es sich beim Erscheinen zusammen.
- **`pixel`** verpixeln oder scharf: `data-v="1|36"` (Pixelgröße).

**Ablauf**
- **`signal`** laufende Kurve: `data-kind="ecg|sine|noise"`, `data-v="62|140,1.2|0"` (pro Minute, optional Ausschlag; 0 = Nulllinie). Läuft dauerhaft (nur sichtbar, nie bei „Bewegung reduzieren“). Farbe `--signal`.
- **`route`** Weg zeichnet sich mit wanderndem Punkt: `<svg data-fx="route" data-v="0|.45|1" viewBox="0 0 1920 1080" style="left:0;top:0;width:1920px;height:1080px"><path d="…"/></svg>`. Farbe `--route`.
- **`fan`** Kartenstapel: Kinder mit fester Breite und Höhe, `data-v="stack|fan|row"`.

### 3D-Modelle in Teile zerlegen (`objects2.js`)
Setzt ein Design in `setup` `OBJ.model.split = 8` (höchstens so viele Teile), wird das Modell beim Laden zerlegt: Hat die Datei mindestens fünf benannte Teile, sind das die Teile. Sonst trennt die Engine dort, wo sich Flächen nicht berühren, und legt Kleinkram zum nächsten größeren Teil. `OBJ.model.teile(src)` liefert die Liste (größtes zuerst: `n` Name, `c` Mitte, `h` halbe Größe, `pt` Stichprobe der Oberfläche), `null` solange geladen wird. Gezeichnet wird mit `parts: [{x, y, z, k, rx, ry, rz, a}]` im Zustand (eine Bildhöhe = 1, `k` = Größe, `a` = Deckkraft), dazu optional `sil: {x, y, a, c}` als weicher Schatten. Namen und Reihenfolge für das Design `einzelteile` stehen in `library.json` unter `view.teile` und `view.folge`. Ohne `split` ändert sich für andere Decks nichts.

Gezeichnet wird alles in einem Durchgang auf der Grafikkarte (`m3TeileEins`) und nur einmal auf die Bühne kopiert. Blasse Teile werden dafür mit `bg` übermalt, der Zustand braucht also die echte Hintergrundfarbe, und sie muss einfarbig sein. Nur mit einem anderen `look` als `real` gilt noch der alte Weg (`m3Teile`, ein Vollbild je Deckkraft): Der ruckelt auf dem iPad.

### 3D-Baukasten (`bau.js`)
Beschreibung der Felder für Decks: `docs/JSON.md`, „3D-Baukasten“. Hier, wie es funktioniert:
- **Aufteilung:** `objects2.js` macht Kamera, Licht und Looks (`OBJ.model`), `bau.js` die Teile. `BAU.deck(spec)` macht die Modelle des Decks bekannt, `BAU.quellen(spec)` hängt Pflicht-Quellen an (`view.credit` in `library.json`). Ein Modell hat Teile (`E.stk`), wenn es unter `models` steht oder das Deck eins der Felder `explode`, `cut`, `hl`, `focus`, `labels`, `show` benutzt. Alle anderen Decks laufen unverändert.
- **Bewegung:** Jeder Wert läuft auf einer eigenen Feder (`lauf`) vom sichtbaren Stand mit dem vorhandenen Schwung weiter, auch beim Zurückklicken. Zerlegen und Schnitt laufen je Modell, damit ein neues Modell nicht die halbe Bewegung des alten erbt.
- **Schnitt:** eine Schnittebene je Teil. Die Schnittfläche entsteht im Schablonenspeicher: Rückseiten zählen +1, Vorderseiten −1, wo etwas übrig bleibt, liegt die Ebene im Inneren. Das klappt nur bei geschlossenen Netzen (`dicht` prüft das). Jede Form im Baukasten muss geschlossen sein, neue Formen damit prüfen.
- **Gleiche Ebene:** Bei Teilen, die genau aufeinanderliegen, liegt immer das kleinere vorn (`t.rang`), sonst flackern dort beide Farben.
- **Beschriftung:** `karte` zeichnet das Modell einmal klein und unsichtbar, jedes Teil in eigener Farbe. So trifft jede Linie eine Stelle, die man sieht. Berechnet wird nur bei einem neuen Zustand, nicht pro Bild.
- **Wörter:** `library/worte-de.bin` und `worte-en.bin` (aus `engine/worte.py`, Vektoren von spaCy/Explosion, CC0) werden nur eingebettet, wenn ein Deck einen Vektorraum hat.
- **Herz:** `engine/herz.py` baut `library/herz.glb` aus BodyParts3D 4.0 (CC BY 4.0).

### Mehr Leitobjekte (aus `objects2.js`)
Wie die fertigen Objekte: `{type: 'object', obj: 'NAME', state: {…}, park: {a: 0}}`. Listen (`stacks`, `shells`) auf allen Folien gleich lang lassen. Die Objekte zeichnen keinen Text, Zahlen und Namen kommen als HTML daneben. Beispiele: `engine/decks/leitobjekte2.js`.
- `gears` Zahnräder: `size, n` (1–4 Räder, neue wachsen aus dem Eingriff), `turn, spin, jam` (0 → 1 blockiert), Farben `c1–c4, hub`.
- `rocket` Rakete: `size, rot, thrust` (Flamme), `lift` (Höhe in px), `trail` (Rauch), Farben `c, c2, win, flame, smoke`.
- `bulb` Glühbirne: `size, glow, rays, flick` (Flackern), Farben `c, glass, base, wire`.
- `atom` Atom: `size, shells` (z. B. `[2,8,1]`), `p` (Protonen), `spin, excite` (Elektron springt), `split` (Kernspaltung), `hl` (Schale), Farben `cp, cn, ce, orb`.
- `coins` Münzen: `size, stacks` (Münzen je Stapel), `gap, flip` (Münzwurf), Farben `c, edge`.
- `compass` Kompass: `size, dir` (Grad), `wobble, letters` (`'N,O,S,W'`), Farben `c, ink, face, ring`.
- `candle` Kerze: `size, burn` (0 → 1), `lit` (1/0, aus = Rauch), `wind`, Farben `c, flame, smoke`.
- `orbit` Sonnensystem: `scale, n` (Planeten 0–8), `focus` (0 = Merkur), `tilt, spin`, Farben `sun, orb`. Nicht maßstabsgetreu (im Vortrag sagen).
- `skyline` Stadt: `w, n, grow, lights, seed`, Farben `c, c2, win`. `y` = Boden.
- `vessel` Gefäß mit Pegel: `size, level` (0–1), `wave, marks, bubbles`, Farben `c, glass`.
- `battery` Batterie: `size, charge` (unter 0,16 blinkt sie), `seg, bolt` (lädt), Farben `c, full, low`.
- `lock` Schloss: `size, open, key` (Schlüssel kommt und dreht), `glow`, Farben `c, dark`.
- `domino` Dominosteine: `w, n, size, fall` (0 → 1 nacheinander), `hl` (ein Stein farbig), Farben `c, dot, hc`. `y` = Boden.
- `mountain` Berg mit Weg: `w, h, prog` (Aufstieg), `flag, snow`, Farben `c, c2, path, snowc`. `y` = Boden.
- `quill` Feder schreibt: `w, lines, write` (0 → 1), `pot` (Tintenfass), Farben `ink, feather, vane`.
- `thermo` Thermometer: `h, temp, lo, hi`, Farben `cold, hot, glass`.
- `heart` Herz: `size, bpm` (0 = steht), `ecg` (Linie), `crack` (bricht), Farbe `c`.
- `chain` Kette: `w, n, at` (welches Glied), `brk` (bricht), `sway`, Farben `c, hc`.
- `cloud` Wolke: `size, rain, storm` (dunkel, Blitze), `sun`, Farben `c, dark, sunc, drop`.

### Looks: Bild-Behandlungen und Hintergründe (aus `looks.css`)
Bild: `<div class="img-duotone" data-in="200" style="left:…;top:…;width:…;height:…"><img src="data:image/jpeg;base64,__FOTO__"></div>`. Klassen lassen sich kombinieren (`img-mono img-grain img-vignette`). Übersicht: `engine/decks/looks.js`.
- Farbe: `img-duotone` (zwei Farben `--duo-light`, `--duo-dark`), `img-mono`, `img-sepia`, `img-tint` (Akzentfarbe), `img-blueprint`, `img-riso` (zwei Druckfarben, versetzt)
- Struktur: `img-halftone` (Rasterpunkte), `img-grain` (Körnung), `img-vignette`, `img-crt` (alter Bildschirm)
- Form: `img-circle`, `img-arch` (Bogen), `img-blob` (organisch), `img-round`, `img-fade-left`, `img-fade-right`, `img-fade-bottom` (Bild läuft in den Hintergrund aus), `img-torn` (gerissener Rand)
- Rahmen: `img-polaroid` (`--tilt`), `img-museum` (Passepartout, Goldrahmen), `img-tape` (Klebestreifen), `img-sticker` (für freigestellte PNG), `img-window` (Browserfenster, für Screenshots), `img-phone` (Handy, für Social Media; hochkant)

Hintergrund: `stageClass: 'bg-grid'` (mehrere mit Leerzeichen) oder als Fläche in einer Folie. Farben aus `--bg`, Linien `--bg-line`.
`bg-paper`, `bg-grid` (Karopapier), `bg-dots`, `bg-lines` (Heft mit Rand, `--bg-margin`), `bg-blueprint`, `bg-chalk`, `bg-newsprint`, `bg-topo` (Höhenlinien), `bg-mesh` (weiche Farbflecken, `--accent2`), `bg-glow`, `bg-linen`, `bg-sunburst`, `bg-stripes`, `bg-split` (`--split`, `--bg2`), `bg-halftone`, `bg-kraft` (Packpapier), `bg-space`.
Alles ist statisches CSS und kostet auf dem iPad praktisch keine Leistung.

### Design-Styles (`"style"` im `@deck`-Kopf)
Ein Style setzt Farben (`--bg`, `--ink`, `--mute`, `--soft`, `--accent`, oft `--accent2`), Schriften und Hintergrund und lädt seine Schriften selbst. `NAME.css` des Decks kommt danach und darf alles ändern (z. B. nur `--accent`). Wann welcher passt: `docs/KATALOG.md`.
`swiss`, `editorial`, `bauhaus`, `brutalist`, `blueprint`, `chalkboard`, `newspaper`, `dossier`, `museum`, `riso`, `neon`, `botanical`, `mono`, `retro70`, `deco`, `comic`, `terminal`, `datajournal`, `zen`, `science`, `manuscript`, `sport`, `pastel`, `luxury`, `kraft`, `space`, `hud`, `reise`.

### Quellenverzeichnis (letzte Folie)
Jede Präsentation endet mit ihren Quellen. Aus `sources` baut die Engine automatisch die letzte Folie, im Design der Präsentation: Farben aus `--ink`, `--mute`, `--soft`, `--accent`, Schriften aus `--fd`/`--fb` (darum diese Variablen in `NAME.css` immer setzen), Überschrift in der Sprache aus `lang` („Quellen“, „Sources“ …). Bei vielen Quellen entstehen zwei Spalten und mehrere Folien („Quellen 1/2“).
- Ein Eintrag ist ein Objekt (oder einfach ein Text):
  - Internetquelle: `{title, site, author, date, url, accessed}`. `date` = veröffentlicht, `accessed` = abgerufen, beides als `'JJJJ-MM-TT'` (`date` auch `'JJJJ'` oder `'JJJJ-MM'`).
  - Buch: `{type: 'book', author: 'Nachname, Vorname', year, title, publisher, isbn}`
  - Studie oder Fachartikel: `{type: 'paper', author, year, title, journal, doi}`
  - Video: `{type: 'video', title, site, date, url, accessed}`
  - `short`: Kurzname, wie er in den Quellenzeilen auf den Folien steht (z. B. `'AP Voter Poll'`), falls er nicht schon im Herausgeber oder in der Adresse steckt.
  - `given: true`: von der Person selbst mitgegeben. Wird nie als „passt nicht zur Stufe“ gemeldet.
- Angezeigt wird pro Eintrag: Titel, darunter Herausgeber und Datum, darunter der Link (ohne `https://`, `www.` und Werbe-Anhänge). Haben alle Links dasselbe Abrufdatum, steht es einmal unten („Alle Links abgerufen am …“), sonst bei jedem Eintrag.
- `sourceLevel` (Quellen-Stufe, passend zum Anlass): `'web'` = Internetquellen, keine Bücher und Studien; `'mixed'` = dazu amtliche Statistik, Fachportale, einzelne Bücher oder Studien; `'academic'` = Fachliteratur. `check.py` prüft danach.
- **Eigene Gestaltung:** eine letzte Folie `{quellen: true, notes, dots: …, thread: …, camera: …, html: …}`. Die Engine fügt die Liste dazu. Auf der automatischen Folie parken die Ebenen. Schöner ist eine ruhige Form des Konzepts, z. B. eine Linie unter der Überschrift. Feste Plätze: Überschrift links oben (x 200, y 120, 110 px), freie Zeile bei y ≈ 262, Liste ab y 300 bis etwa 950, Fußzeile bei y 1000.
- Optionen im DECK: `sourcesTitle` (andere Überschrift), `sourcesNotes` (Sprechtext, Standard: Danke und Fragen), `sourcesPerSlide` (höchstens so viele Einträge pro Folie).
- Kurze Quellenzeile auf der Folie (`.src`): nennt Herausgeber oder `short` und das Jahr, z. B. „Source: AP Voter Poll, Nov. 2026“. `check.py` meldet Zeilen, die zu keinem Eintrag passen.

### Ebenen
Alle Ebenen bleiben über die ganze Präsentation bestehen und verwandeln sich. Darum erscheint nichts aus dem Nichts.

**`dots`**: Teilchen, die zu Einheiten verschmelzen und sich teilen.
- Optionen: `n` (Teilchenzahl, fest für die ganze Präsentation), `origin {x, y, r, c}` (Start auf Folie 1), `color`, `r`, `look` (`'dot'`, `'star'`, `'square'`, `'card'` = Zettel, der sich beim Farbwechsel umdreht, `'bar'` = Balken, oder eigene Zeichenfunktion `(g, p, r, v, T) => {}`), `drift` (leises Treiben in px, 0 = aus, Standard 2,4), `lineColor`, `lineAlpha`, `lineWidth`, `park {x, y, r, c, a}`.
- Form pro Folie: Liste von Einheiten `{x, y, r, c, a, wt, r0, key, focus, …eigene Felder}` oder `{units: [...], lines: [[i, j, Farbe?], …]}`. Die Linien zeichnen sich nacheinander wie mit einem Stift. `wt` verteilt die Teilchen (mehr Gewicht = mehr Teilchen). Mit `r0` wächst eine Einheit mit ihrer Teilchenzahl (Fläche passt zur Menge). Weniger Einheiten als vorher = Teilchen verschmelzen, mehr = sie teilen sich.

- Zettel und Balken: Einheiten haben dann Breite und Höhe (`bw`, `bh`), Drehung (`rot`), Stapelabstand (`pile`, px pro Teilchen), Eckenrundung (`round`, 0 bis 0,5) und können mit `lk` ein anderes Aussehen als die Ebene haben. `id` = feste Rolle: Wer auf der Folie davor hervorgehoben war, ist es danach wieder.
- Fertige Formen und Bewegungen (Raster, Säulen, Karte, Netz …) baut `formen.js`: `FORM.build('dots', {form: 'grid', n: 100, hl: 67}, {n: 400, look: 'dot', k: 0})` gibt `{units, lines, labels}`, `FORM.dyn` ist die passende `dyn`-Funktion. JSON-Decks benutzen genau das.

**`thread`**: ein einziger Faden, der in jede Form gezogen wird.
- Optionen: `n` (Punkte, z. B. 1800), `width`, `color`, `pale` (Farbe der Verbindungsstücke), `start [x, y]`, `tremble` (Zittern, 0 = aus), `park {y}`.
- Form pro Folie: Stücke `[[Punkte, Farbe oder 'pale'], …]` (der Reihe nach verbunden) oder eine Punktliste.

**`shapes`**: Flächen und Linien, die sich ineinander verwandeln (Kreise, Balken, Tortenstücke, Länder, Blobs, Diagrammkurven).
- Optionen: `n` (Punkte pro Fläche, Standard 120), `color`, `stroke`, `strokeColor`, `width` (für offene Linien, Standard 5), `drift` (Standard 1,6), `origin {x, y}` (woraus die ersten Flächen wachsen).
- Form pro Folie: Liste `{key, pts, c, a, stroke, sc, open, from}`. Gleicher `key` = dieselbe Fläche verwandelt sich. Neue Flächen wachsen aus `from` (oder der nächstgelegenen) heraus. Wegfallende verschmelzen mit der nächstgelegenen. `open: true` = Linie statt Fläche. Ecken bleiben exakt.
- Beispiel Torte → Balken: `K.pieShapes(werte, …)` und `K.barShapes(werte, …)` erzeugen dieselben keys.

**`road`**: eine Straße unter der ganzen Präsentation, jede Folie ist eine Station (früher nur in `coreY.js`). Die Ebene muss `road` heißen, weil die Folien an ihr hängen und mitfahren (`glide(el, 'road', …)`).
- Optionen: `look` (`'road'` oder `'line'`), `gap` (Abstand der Stationen, 2400 px), `at` (x des Punkts, 420), `y` (968), `amp`, `width`, `hills: false`, `flagAt`, `pal` (Farben und Schriften, setzt `json.js` aus dem Style).
- Pro Folie `road: {label, marks: {n, hl, ends, x, w}, flag}`.

**`object`** (Leitobjekt): ein Gegenstand zum Thema, der durch die ganze Präsentation bleibt und sich verwandelt (heiliges Buch bei Religion, DNA bei Genetik, Globus bei Globalisierung). Siehe auch `docs/DESIGN.md`.
- Ebene: `buch: {type: 'object', obj: 'book', state: {…Startwerte}, park: {…}}`. Pro Folie ein Zustand (Wert oder `k => ({…})`), z. B. `buch: k => ({open: 1, page: k})`. Nur die genannten Felder ändern sich.
- **Hält an:** Eine Folie ohne Eintrag behält den Zustand der letzten Folie mit Eintrag (das Objekt bleibt einfach da). `'park'` setzt den `park`-Zustand (z. B. `{a: 0}` oder aus dem Bild geschoben).
- Bewegung: Zahlen, Zahlenlisten und Farben (`'#hex'`) gleiten mit Federn, alles andere (Texte, Listen von Ländern) springt in der Mitte um. `_dur: 2.6` = Dauer in Sekunden für diesen Wechsel, `_d: 0.4` = Verzögerung. Pro Feld eine eigene Kurve: `ease: {tilt: 'bouncy'}` in der Ebene (`'spring'`, `'soft'`, `'bouncy'`, `'eio'`, `'out'`, `'linear'`, `'step'` oder `{e, d, dur}`).
- Fertige Objekte (`obj`), Felder mit Standardwerten in `engine/objects.js`:
  - `book` Buch: `x, y, w, h, scale, open` (0 zu, 1 offen), `page` (wie viele Blätter umgeschlagen sind, Zwischenwerte = Blatt in der Luft, biegt sich), `leaves, pitch, yaw, roll` (Drehung im Raum in Grad), `glow` (Lichtschein mit Strahlen), `motes` (schwebende Lichtpunkte), `shadow, thick, cover, paper, edge, ink, gold, title, font, style` (`'text'`, `'verse'` zweispaltig mit Versnummern, `'none'`), `bg` (Hintergrundfarbe, für Kanten). Eigener Seiteninhalt: in der Ebene `pageDraw(g, n, w, h, s)` (Seite n, 0 = Innenseite des Deckels; `OBJ.book.text(g, n, w, h, farbe, stil)` zeichnet Textzeilen) und `coverDraw(g, w, h, s)`.
  - `helix` DNA: `x, y, len, r, ang` (Neigung), `pitch` (Länge einer Windung), `turn, spin` (Drehung pro Sekunde), `w, unzip` (0 → 1 öffnet wie ein Reißverschluss), `rep` (0 → 1 neue Stränge, zwei Helices), `gap, hl: [von, bis]` (Abschnitt hervorheben, 0–1), `mut` (Position einer Mutation, −1 = keine), `bend, dim, fade, labels` (Buchstaben A/T/G/C, für die Kamera nah dran), `seq, seed`, Farben `c1, c2, cA, cT, cG, cC, mutc, bg`.
  - `globe` Globus mit echten Grenzen: `x, y, r` (größer = heranzoomen), `lon, lat` (Blickmitte), `spin` (Grad pro Sekunde), `hl: ['DEU', 'Frankreich']` (Länder leuchten auf), `pts: [[lon, lat], …]` (Orte), `ptr` (Größe der Orte, 8), `arcs: [[lon1, lat1, lon2, lat2], …]` (Bögen), `arcp` (0 → 1 zeichnet die Bögen), Farben `sea, land, line, hlc, ptc, arcc`, `grid, glow, shade`.
  - `scale` Waage: `x, y, w, h, tilt` (Grad, negativ = links schwerer, schwingt nach), `l, r` (Gewichte in den Schalen, neue fallen hinein), `sway, scale`, Farben `c, pan, lw, rw`.
  - `tree` Baum: `x, y, h, grow` (0 → 1 wächst), `leaf, fall` (0 → 1 Blätter segeln zu Boden), `wind, roots, fruit, ground, seed, depth`, Farben `c, lc, lc2` (Herbst: Farben ändern), `fc, gc`.
  - `hourglass` Sanduhr: `x, y, h, w, down` (Anteil Sand unten, dazwischen rinnt er sichtbar), `flip` (wie oft umgedreht, dreht mit Schwung), `run` (rinnt auch im Stillstand), Farben `glass, frame, sand`.
- **Eigenes Objekt** (wenn kein fertiges passt, z. B. Herz, Zahnrad, Rakete, Glühbirne): `{type: 'object', state: {…Startwerte}, draw(g, s, T, o) {…}, ease: {…}, park: {…}}`. `g` = Canvas-Kontext (Bühne 1920 × 1080), `s` = aktueller Zustand (Farben als `[r, g, b]`, mit `K.css(c, alpha)` zu CSS), `T` = laufende Zeit in Sekunden (für Dauerbewegung wie Pulsieren, Drehen), `o = {t, dt, k, i, stat, mem}` (`stat`: Vorschau ohne Bewegung, dann T = 0; `mem`: eigener Speicher, bleibt erhalten). Beispiel: `heart` in `leitobjekte.js`.
- 3D-Hilfen für eigene Objekte: `O3.cam(pitch, yaw, roll, f)` → Projektion `p(x, y, z)` → `[x, y, Tiefe]`, `O3.warp(g, bild, punkt, nu, nv)` (Bild verzerrt auf eine gebogene Fläche legen), `O3.poly`, `O3.canvas(w, h)`.

**`field`**: ruhige Hintergrund-Teilchen (Sterne, Staub), die mit der Kamera Tiefe zeigen. Optionen: `n`, `color`, `alpha`, `size [min, max]`, `parallax`, `twinkle` (false = aus), `seed`. Keine Form pro Folie.

### Baukasten K
- Farben: `K.rgb('#hex')`, `K.mix(a, b, t)`, `K.css(c, alpha)`.
- Zeit und Zufall: `K.clamp`, `K.eio` (weich rein und raus), `K.eout`, `K.rng(seed)`, `K.rank(n, seed)`, `K.pulse(t, len, amt)`, `K.after(t, at, d)`, `K.drift(T, x, y, a)`.
- Geometrie: `K.arc(cx, cy, rx, ry, a0, a1, n)`, `K.circle(cx, cy, r)`, `K.wave(x0, x1, y, amp, len, ph)`, `K.chart(werte, x, y, w, h, lo, hi)` (Kurvenpunkte), `K.resample(P, n)`, `K.move(pts, dx, dy, s, cx, cy)`, `K.inPoly(x, y, pg)`.
- Karten: `K.geo(lonlat, x, y, w, h, align)` → `{pg, at(lon, lat), x, y, w, h}` (Umriss aus Längen-/Breitengraden). Umrisse nie erfinden, sondern aus echten Koordinaten. `K.world('Frankreich')` (deutscher oder englischer Name oder Code wie `'FRA'`) → `{code, de, en, rings, main}`: echter Umriss jedes Staates (`main` = größte Fläche als `[[lon, lat], …]`, passt direkt in `K.geo`).
- Einheiten für `dots`: `K.grid(n, x, y, cols, abstand, r, f)`, `K.stack(n, cx, unten, cols, abstand, r, c)`, `K.ringOf(n, cx, cy, R, r, f)`, `K.along(P, n, r, c)`, `K.inside(pg, n, r, c)`, `K.bars(werte, einheit, x0, unten, lücke, cols, abstand, r, farben)`, `K.fill(pg, n)`, `K.textPts(text, größe, cx, cy, max, font)`.
- Faden-Stücke: `K.scribble`, `K.circleFill`, `K.disc(cx, cy, r, gefüllt)`, `K.box(x0, y0, x1, y1, gefüllt)`, `K.curl(cx, cy)`, `K.glyphs(text, x, y, s)` (Ziffern, ? % . - + als Linien), `K.glyphWidth`.
- Umrisse für `shapes`: `K.rect(x, y, w, h, radius)`, `K.pie(cx, cy, r, a0, a1, rInnen)`, `K.ngon(n, cx, cy, r)`, `K.star(cx, cy, r1, r2, n)`, `K.blob(cx, cy, r, seed, amp)`, `K.pieShapes(werte, cx, cy, r, farben, {keys, inner, start})`, `K.barShapes(werte, x, unten, breite, lücke, maxHöhe, farben, {keys, max, radius, horizontal})`.

## Prüfen
`python engine/check.py NAME` öffnet die Präsentation unsichtbar in Edge, Chrome oder Chromium (sucht auch in `PATH` und in Playwright- und Puppeteer-Ordnern; eigener Pfad über die Umgebungsvariable `BROWSER`), klickt jeden Zustand durch (wartet, bis die Bewegung fertig ist), klickt dann schnell vor und zurück und geht die Referentenansicht durch. Ergebnis in `checks/NAME/`: `01-0.jpg` … (Folie 1, Klick 0), `uebersicht.jpg`, `referent.jpg`, `vorschau.jpg`, `bericht.txt`.
- **FEHLER** (beheben): JavaScript-Fehler, Text ragt aus der Folie, Texte überlappen, kein Quellenverzeichnis, Quellenverzeichnis nicht auf der letzten Folie.
- **WARNUNG** (Bild ansehen): Text sehr nah am Rand, Schrift unter 22 px, Text liegt auf Grafik, mehr als 30 Wörter, fehlender oder falsch aufgeteilter Sprechtext. Quellen: Titel oder Abrufdatum fehlt, Link ungültig, Buch, Studie oder fehlender Link bei Stufe `web`.
- **HINWEIS**: Zahl ohne sichtbare Quelle, Quellenzeile passt zu keinem Eintrag im Verzeichnis, sehr kurzer Sprechtext, `sourceLevel` fehlt, Wikipedia als Quelle, doppelter Link.
- `--pdf`: `handouts/NAME.pdf` für die Lehrkraft: nur die Folien, jede fertig aufgebaut auf einer Seite (16:9, 960 × 540 pt), ohne Sprechtext. Gedruckt aus der Ansicht `#pdf`, Text bleibt Text. Dazu `handouts/NAME-quellen.txt`.
- `--sprechtext`: zusätzlich `handouts/NAME-sprechtext.pdf` zum Üben (jede Folie mit ausformuliertem Sprechtext, Rückfragen, Quellen). `--mid`: zusätzlich je ein Bild mitten in der Bewegung.
- `python engine/pruefen.py NAME [3-5] [--schnell]`: alles in einem Lauf, Ergebnis in `checks/NAME/pruefung.txt`.
- `check.py` sucht auch die Ursachen von Fehlern, die nur Safari zeigt (`SAFARI` im Skript): CSS-Übergänge, CSS-Animationen und große weiche Verläufe ohne Korn. Am Bild ist das nicht zu prüfen: Chromium körnt Verläufe selbst, dort sehen sie immer sauber aus.
- `python engine/snap.py NAME` (mit `--vor` nur vorwärts, `3-5,8` nur diese Folien, `--referent` für die Referentenansicht): findet harte Sprünge, Aufblitzen und abgeschnittene Buchstaben in den Zwischenbildern. **Nach jeder Änderung an Bewegungen laufen lassen.** Was dort „in Safari“ heißt, sieht man auf dem PC in Edge oder Chrome nicht, auf dem iPad schon.
- Was die Prüfung nicht sieht: ob das Konzept gut ist, ob es einen klaren Fokus gibt, ob die Bewegung schön ist. Dafür die Bilder ansehen.

## Bewegung (gemeinsam in `common.js`)
**Regel: Nichts springt.** Jede Bewegung startet beim gerade sichtbaren Stand, kommt genau am Ziel an und läuft vorwärts wie rückwärts. Wer mitten in der Bewegung klickt, lenkt sie um (mit dem vorhandenen Schwung).

**Keine CSS-Übergänge (`transition`) und keine Web Animations (`element.animate`) für etwas, das ein Ziel hat.** Safari rechnet sie in einem eigenen Prozess. In der Safari-Engine (nachgestellt mit WebKitGTK 2.52) bleiben Überblendungen unter Kästen mit Hintergrund oder Rahmen stehen und springen am Ende hart um. Nur Dauerbewegungen ohne Ende (pulsierender Punkt) dürfen `@keyframes` sein.

Werkzeuge (überall in der Engine und in Decks benutzbar):
- `MO`: eine Uhr für alles. Hängt der Browser kurz (großes 3D-Modell), bleibt sie stehen und läuft danach weiter, statt den verpassten Teil zu überspringen. `MO.add(f, true)` für Dauerbewegungen, `MO.after(ms, f)` statt `setTimeout`, `MO.busy()`.
- `flow(el, 'name', ziel, ms, paint, {from, dl, ease, done})`: lässt eine Zahl oder Zahlenliste gleiten, `paint(werte)` zeichnet. Damit sind alle Effekte gebaut.
- `glide(el, 'kanal', {o, x, y, s, b}, {from, duration, delay, easing, flat, done})`: bewegt ein HTML-Element (Deckkraft, Versatz, Größe, Unschärfe). Jeder Anlass hat einen eigenen Kanal, alle Kanäle werden verrechnet und stören sich nicht. `fade(el, an, delay, ms)` blendet, `tint(el, an, ms, farbe)` färbt Text um. Kommt ein Klick-Element zurück, während es noch verschwindet, ruft die Engine `WAY.in` in `kehrt(e, fn)` auf: `from` zählt dann nicht, alles geht vom sichtbaren Stand weiter.
- `EZ.soft`, `EZ.bouncy`, `EZ.firm` (Federn als Kurve), `EZ.in`, `EZ.out`, `EZ.pen`; eigene Kurve: `K.bez(x1, y1, x2, y2)`. `springF(z)` = echte Feder.
- `wordsIn(el, delay, dir)`, `reveal(el, base, dir)`: Text wird Wort für Wort scharf (Unschärfe → scharf), leicht in Richtung der Kamerafahrt (`dir` 1 vor, -1 zurück). Alles mit einem Kasten (Hintergrund, Rahmen, Schatten) blendet als Ganzes ein, sonst stünde der Kasten mit einem Schlag da. Bewusst ohne Größenänderung: Was mit falscher Größe in eine eigene Ebene gemalt wird, zeichnet der Browser erst am Ende scharf nach.
- `textOut(el, dir)`: alte Folie verschwimmt und gleitet gegen die Fahrtrichtung weg. Klickt man schnell zurück, holt `secIn(el)` genau diese Folie wieder.
- `morph(alteFolie, neueFolie)`: Elemente mit gleicher `data-id` wandern herüber.
- In den Ebenen hängen Teilchen, Fadenpunkte und Flächen an Federn (folgen einem Führungspunkt mit etwas Verzögerung, schwingen beim Ankommen nach). Zwischen den Klicks leises Treiben, nie hektisch. Bei „Bewegung reduzieren“ im System gibt es nur Endzustände.

**Buchstaben nicht abschneiden:** Safari schneidet Text am Rand seines Kastens ab, sobald er eine eigene Ebene bekommt oder durchscheinend ist (Umlautpunkte, Unterlängen, der Haken vom j). `glide` gibt solchen Elementen deshalb die Klasse `mv` (bewegt sich, eigene Ebene) und `lu` (durchscheinend oder unscharf, auch im Stand). Beide haben eine unsichtbare Kontur, die die Ebene größer macht (`shell.html`). Wer selbst Text mit `will-change`, `filter` oder `opacity` bewegt, nimmt dieselbe Kontur. Nie `overflow: hidden` um bewegten Text, der genau in den Kasten passt.

**Ganze Pixel:** Chrome und Edge setzen alles, was eine eigene Ebene hat, auf ganze Pixel. Ein Kasten bei x = 120,4 fuhr daneben und rutschte am Ende mit einem kleinen Ruck an seinen Platz. Deshalb rückt `mvOn` alles, was sich bewegt, vor dem ersten Bild auf einen ganzen Bühnen-Pixel (höchstens ½ Pixel, bleibt so), und die Buchstaben der Effekte machen dasselbe mit `FX.whole`. Wer selbst Elemente mit `will-change: transform` bewegt, nimmt `mvOn(el)`.

**Text, der sich verwandelt** (`FX.glyphs`, `FX.ghost`, `FX.at` in `fx.js`): Der echte Text steht unsichtbar schon am Ziel, darüber laufen Kopien der Zeichen an genau gemessenen Plätzen. So rutscht am Ende nichts nach. Zählende Zahlen (`countUp`, `FX.tally`) geben jeder Ziffer einen festen Platz, damit beim Zählen nichts seitlich wackelt.

**Hintergrundverläufe:** Weiche Verläufe der Bühne rechnet `softBg` beim Start neu (weicher Auslauf, feines Korn), sonst zeigt Safari Ringe. Muster, Papier und Verläufe mit harten Kanten bleiben, wie sie im CSS stehen. In Leitobjekten: `K.soft` für Verläufe und `K.glow` für Leuchten statt eigener `createRadialGradient` mit zwei Farben.

## Eigener Kern (nur wenn der allgemeine wirklich nicht reicht)
```js
const Core = {
  id: 'K', fonts: ['400 100px Display'],
  slides: [{ notes: '...', steps: 1 }],
  video: 'data:video/mp4;base64,...',     // optional
  speakers, questions, sources, sourceLevel, // wie im DECK (sources ist Pflicht)
  init(stage, live) {},                   // live=true: Publikum, sonst Vorschau
  renderStatic(stage, i, step) {},        // Endzustand ohne Animation (Vorschau)
  show(stage, i, dir, step, now) {},      // animiert zu Folie i, Klick step; now = sofort im Endzustand
  live: true,                             // optional: show darf auch in der Referentenansicht laufen (sonst zeigt sie Standbilder)
  pollChanged(stage) {}                   // optional
};
```
Die Bühne ist immer 1920 × 1080 und wird skaliert. Eintrag in `LEGACY` in `build.py`.
Das Quellenverzeichnis legt die Engine bei eigenen Kernen als deckende Ebene über die letzte Folie (Hintergrund `--bg`). `htmlSlides: true` nur setzen, wenn der Kern Folien zeigen kann, die nur aus `html` bestehen (wie der allgemeine Kern).

## Referentenansicht (`#referent`, Code in `common.js` ab „Referent:“, Aussehen in `shell.html`)
**Sprache:** Startseite und Referentenansicht folgen dem Gerät, nicht der Präsentation: Deutsch bei deutschem Gerät, sonst Englisch. Die App gibt ihre Sprache mit `window.__praesiUI` vor. Im Code steht Deutsch: `U('Folie {0} von {1}', i, n)`, die englische Fassung kommt in `UI_EN` (Anfang von `common.js`), feste Texte aus `shell.html` werden beim Start über dieselbe Tabelle ersetzt. Beschriftungen auf den Folien (Quellen-Folie, Anführungszeichen) richten sich weiter nach `lang` der Präsentation.

Aufbau im Querformat (iPad im Vollbild): links groß das Skript („Jetzt“ und „Mit dem nächsten Klick“), rechts die aktuelle Folie, darunter die nächste, darunter „Falls gefragt“ (Rückfragen der Folie) oder „Ablauf“ (die nächsten Folien mit geplanter Startzeit). Oben Uhr, Plan, Folie „n / m“ mit Titel und ein Fortschrittsbalken (Füllung = verstrichene Zeit, Strich = wo man laut Plan sein sollte). Unten die Werkzeuge und Zurück/Weiter.
- **Bewegung:** Die aktuelle Folie läuft live mit, mit denselben Übergängen wie beim Publikum (Videos als Platzhalter, im Ruhezustand nur jedes zweite Bild). Die nächste Folie ist ein Standbild und blendet kurz nach dem Klick über. Kerne ohne `live: true` zeigen auch links Standbilder, die überblenden.
- **Farben** kommen aus dem Deck (`--bg`, `--ink`, `--accent`; ältere Decks `--startbg`/`--startink`). `themeUI()` prüft den Kontrast: Schrift auf dem Weiter-Knopf wird schwarz oder weiß, ein zu schwacher Akzent fällt auf die Schriftfarbe zurück. In der App meldet die Seite `{type:'theme', bg, dark}`, damit die Leiste oben dieselbe Farbe bekommt.
- **Zeitplan** pro Klick-Zustand: Wörter ÷ 2,3 pro Sekunde + Pausen (`@N`) + 1,5 s. Mit `duration` wird alles auf die Zielzeit gestreckt („Ziel 10:00“), ohne heißt es „Ziel ≈ m:ss“. Bei unter 20 Wörtern Sprechtext gibt es keinen Plan, nur die Uhr. Ein Probelauf, der bis zum Ende geht und mindestens 3/4 der Zielzeit dauert, wird gespeichert (`localStorage` `praesi-runs-ID`, die letzten 5); danach rechnet der Plan mit den gemessenen Zeiten.
- **Abweichung:** „Im Plan“ (unter 5 s), sonst „+m:ss hinter Plan“ bzw. „−m:ss vor Plan“. Ab 20 s hinter dem Plan werden `~`-Zeilen ausgeblendet, ab 20 s davor `+`-Zeilen eingeblendet (Chip oben sagt es an). Die Uhr startet mit dem ersten Weiter; Antippen hält sie an, „Uhr auf 0“ setzt Uhr und Probelauf zurück.
- **Werkzeuge:** Stichpunkte/Ausformuliert (Standard: ausformuliert), Üben (jedes Antippen schaltet weiter: nur Anfangsbuchstaben → nur die Folie, Antippen des Skripts zeigt den Text → aus; Übungen nutzen immer den ausformulierten Text), Rückfragen (alle als Liste), Übersicht (alle Folien mit Titel), Video, A−/A+ (Skript-Größe, gespeichert), Umfrage, Wörter eingeben (nur auf Folien mit Vektorraum: Panel links oben, Vorschläge beim Tippen, das Publikum sieht jedes Wort sofort).
- **Quellen-Folie:** Hat das Deck `questions`, zeigt das Skript dort statt des Sprechtexts die Rückfragen als Karten (Antippen vergrößert eine), weil dort meist die Diskussion beginnt.
- **Folientitel** für Zähler und Ablauf: `title` der Folie, sonst die erste Überschrift (`h1, h2, .h, h3`). JSON-Decks setzen `title` selbst (aus `title`, `question`, `tag`, Zahl + Beschriftung …).
- **Größen:** Hochformat (ab 601 px Breite): beide Folien oben nebeneinander, darunter Skript und Rückfragen. Handy (bis 600 px Breite, z. B. Partner per Link): Skript groß, Folien klein, ohne Rückfragen-Kasten. Querformat unter 500 px Höhe: ohne nächste Folie und Rückfragen.
- **Vorgabe für App-Vorschaubilder und PDF:** `Thumbnails.swift` und `PDFExport.swift` blenden alles außer `#cur` aus und ziehen `#cur` auf die volle Fläche. Darum muss `#cur` allein in seinem Behälter in `#pres>.left` liegen (keine Geschwister mit `position`, keine `::before/::after` daneben), und `#pres` wird beim Start `display:grid`. Das erste Bild und jeder `state` mit `step` über dem letzten Klick (PDF: 9999) stehen sofort im Endzustand.

## Vorlagen-Galerie (Startbildschirm der App)
`engine/galerie/galerie.json` nennt jedes Design aus `engine/designs/` mit Name, Kategorie und Beispiel-Deck: `"karte": {"name": "Karte", "group": "Kamera & Raum", "deck": "demo-karte"}`. Die Kategorien (`groups`) sind nach Aussehen sortiert, nicht nach Thema: Schlicht, Bewegte Formen, Papier & Handgemacht, Kamera & Raum, Laut & Plakativ, Technologie, Alle. Jedes Design steht in genau einer, „Alle“ kommt von selbst dazu. Wozu es inhaltlich passt, steht bei „Passt zu“. Reihenfolge in der Datei = Reihenfolge in der App. Ein Design, das nicht in der Datei steht, ist nur aus der Galerie genommen, läuft in Engine und App weiter und wird auf Wunsch benutzt (`build.py` gibt einen Hinweis aus). `"show": true` gibt einer auffälligen Vorlage in der App das Label „Show“. Eine unbekannte Kategorie bricht den Bau ab. Die 28 alten Farbwelten (`engine/styles/`) stehen nicht mehr in der Galerie.
- `python engine/build.py --player ORDNER` schreibt zusätzlich je Sprache einen Ordner `gallery/de` und `gallery/en` in den Player-Ordner der App: `gallery.json` (Name, Kategorien, Look, „Passt zu“ und Farben aus dem CSS des Designs), `samples/NAME.json` (Beispiel-Deck) und `previews/NAME.jpg`.
- **Beispiele** (`engine/decks/demo-NAME.json`) enthalten nur Platzhalter („Titel der Präsentation“, „Erster Gedanke“, Lorem ipsum), überall dieselben. **Englisch** kommt aus `engine/galerie/en.json`: `texts` übersetzt jeden Text der Beispiele, `groups` und `designs` die Kategorien, Namen und Beschreibungen. Fehlt etwas, bricht der Bau mit der Liste der fehlenden Texte ab.
- `python engine/build.py --gallery [ORDNER]` baut alle Beispiel-Decks als HTML (Standard `checks/galerie/`), zum Ansehen am PC.
- `python engine/previews.py [NAME …]` macht die Vorschaubilder neu (768 × 432 JPEG, Publikumsansicht nach dem Einschweben, deutsch in `previews/`, englisch in `previews/en/`), löscht Bilder von Designs, die es nicht mehr gibt, und setzt daraus das Übersichtsbild `skill/praesi-studio/references/styles.jpg` zusammen. Nötig nach Änderungen an einem Design oder an `galerie.json`, danach `python skill/sync.py`.
- Die App baut ein Beispiel erst beim Antippen von „Beispiel ansehen“ (mit `JSONDeckBuilder`, Zwischenspeicher `Caches/Vorlagen/`). Es landet nicht in „Meine Präsentationen“.

## Synchronisation (Reihenfolge)
1. **App** (WKWebView): Nachrichten gehen als JSON-String an `window.webkit.messageHandlers.praesi.postMessage(...)`. Die App reicht sie an die andere Ansicht weiter, indem sie dort `window.__praesiRecv(objekt)` aufruft. In der App ist der BroadcastChannel abgeschaltet (sonst kämen Nachrichten doppelt an).
2. **Gleiches Safari** (zwei Fenster): BroadcastChannel `praesi-<id>`.
3. **Server**: `GET sync/ping` → `ok`, `POST sync/msg`, `GET sync/events` (Server-Sent Events). Der Server merkt sich den letzten Stand pro Präsentation. Die Server nehmen IPv4 und IPv6 an (im iPhone-Hotspot ab iOS 18 erreichen sich Geräte nur über IPv6). So arbeiten `decks/server.py` am PC und der Partner-Server der iPad-App (Adresse mit Zugangscode, siehe `docs/APP.md`).

Nachrichten: `{type:'state', idx, step, deck}`, `{type:'hello', role:'audience'|'presenter'}`, `{type:'ask'}`, `{type:'video'}`, `{type:'live', i, w}` (im Vektorraum eingetippte Wörter für Folie `i`, `w: null` = wieder die aus dem Deck). Jeder `state` trägt in `live` alle eingetippten Wörter mit, so bekommt sie auch, wer später dazukommt. In der App darf ein Partner, der nur zuschaut, keine Wörter schicken.

**Dazukommen mitten im Vortrag:** Eine Referentenansicht fragt beim Start zuerst nach dem Stand (`ask`). Ihren eigenen Stand sendet sie nur, wenn nach 0,7 s niemand geantwortet hat. So springt nicht alles auf Folie 1, wenn ein Partner später dazukommt oder neu lädt.

## Ansicht wählen
URL-Hash `#publikum` startet direkt die Publikumsansicht, `#referent` die Referentenansicht. Ohne Hash erscheint die Auswahl.
`#pdf` (auf der Startseite: „Nur die Folien als PDF“) zeigt alle Folien untereinander, jede im Endzustand (`Core.renderStatic` mit dem letzten Klick), ohne Sprechtext. Drucken gibt eine Folie pro Seite (`@page` 1280 × 720 px = 960 × 540 pt). Die Seiten-Boxen haben `contain:strict`, sonst zählt Chrome beim Drucken die 1920 px breite Bühne mit und verkleinert alles. Diese Ansicht sendet und empfängt keine Sync-Nachrichten und reagiert nicht auf Tasten.
Die App macht ihr PDF anders: Sie lädt `#referent` unsichtbar, schaltet jede Folie über `__praesiRecv` in den Endzustand und erzeugt pro Folie eine Seite. Das klappt auch mit älteren Präsentationen ohne `#pdf`.
Wie sich die Referentenansicht an Handy, Hochformat und Querformat anpasst: „Referentenansicht“.

## Startposition
Wer eine Ansicht mitten im Vortrag neu lädt (z. B. die App beim An- oder Abstecken des Fernsehers), setzt vor dem Laden der Seite `window.__praesiStart = {idx, step, h, c}` (in der App per `WKUserScript` zu Dokumentbeginn). Die Ansicht startet dann auf dieser Folie bzw. diesem Klick statt auf Folie 1. `h`/`c` sind optional (Umfrage-Werte), `live` auch (eingetippte Wörter, `{Folie: [Wörter]}`). Ungültige Werte werden ignoriert.

## Lesezugang für Werkzeuge
`window.__praesi = {core, state, mode, lang, quellen, sources()}` (nur lesen): `quellen` = Nummern der Quellen-Folien, `sources()` = Einträge fertig formatiert. Wird von `check.py` benutzt.

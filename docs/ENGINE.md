# Engine: wie die Präsentationen technisch funktionieren

## Aufbau
- `engine/shell.html`: Grundgerüst mit Start, Publikums- und Referentenansicht.
- `engine/common.js`: gemeinsamer Teil für alle Präsentationen: Bewegung von Text, Referentenansicht (Skript, Timer, Übersicht, Rückfragen), Klick-Schritte, Synchronisation.
- `engine/kit.js`: Baukasten `K`. Farben, Formen, Diagramm-Bausteine, Karten, themenunabhängig.
- `engine/coreP.js`: allgemeiner Kern. Ebenen (Punkte, Faden, Flächen, Hintergrund), die sich von Folie zu Folie verwandeln, dazu eine Kamera.
- `engine/decks/NAME.js` (+ optional `NAME.css`, Medien in `engine/decks/NAME/`): **eine Präsentation = eine Datei.**
- `engine/build.py` baut alles nach `decks/`: eine HTML-Datei pro Präsentation, Schriften und Medien eingebettet, offline lauffähig.
- `engine/check.py` klickt Präsentationen automatisch durch, prüft sie, macht Bilder und auf Wunsch das PDF für die Lehrkraft (nur die Folien).
- Ältere Präsentationen mit eigenem Kern (Beispiele, nicht für neue Präsentationen): `coreX.js` (Sternbild), `coreY.js` (Roadtrip), `coreZ.js` (Schrift). Sie stehen in `build.py` unter `LEGACY`.

## Neue Präsentation
1. `engine/decks/NAME.js` schreiben (Aufbau unten), Farben und Schriften in `engine/decks/NAME.css`.
2. `python engine/build.py NAME` erzeugt `decks/NAME.html`.
3. `python engine/check.py NAME` prüft und macht Bilder in `checks/NAME/`. Mit `--pdf` entsteht `handouts/NAME.pdf` (nur die Folien, für die Lehrkraft).
4. Bilder ansehen (`checks/NAME/uebersicht.jpg`, einzelne Zustände `01-0.jpg` …), Fehler beheben, wiederholen.

Beispiele: `engine/decks/punkte.js` (Punkte verschmelzen und teilen sich), `roter-faden.js` (ein Faden formt jede Folie), `klick-aufbau.js` (alle Klick-Techniken, Video).

### Deck-Datei
```js
/* @deck {"title": "Titel im Browser", "lang": "de", "fonts": ["display", "body"], "media": {"FOTO": "foto.jpg"}} */
const DECK = {
  id: 'abc',                                   // kurz und eindeutig (Kanal für die Synchronisation)
  fonts: ['400 100px Display', '500 40px Body'], // vor dem Start laden (CSS-Kurzform)
  stageClass: 'meine-buehne',                  // optional: CSS-Klasse der Bühne (z. B. Hintergrundverlauf)
  layers: { ... },                             // Grafik-Ebenen, Reihenfolge = Zeichenreihenfolge (erste ganz unten)
  slides: [ ... ],
  duration: 10,                                // Vortragsdauer in Minuten (Timer zeigt "von 10:00")
  speakers: ['Musab', 'Lena'],                 // optional: mehrere Vortragende
  questions: [{ q: 'Frage?', a: 'Antwort.' }], // optional: allgemeine Rückfragen
  sourceLevel: 'web',                          // Quellen-Stufe: 'web', 'mixed' oder 'academic' (siehe Quellenverzeichnis)
  sources: [{ title: 'Titel', site: 'Herausgeber', date: '2026-11-04', url: 'https://…', accessed: '2026-12-04' }], // Quellenverzeichnis
  video: 'data:video/mp4;base64,__VID__'       // optional, Platz auf der Folie: <div class="video-slot" style="…">
};
```
- Erste Zeile ist immer der `@deck`-Kopf (JSON). `lang` ist die Sprache der Präsentation (`de`, `en`, `fr`, `es` …, Standard `de`): Sie steuert die Beschriftung der Quellen-Folie und die Silbentrennung. `fonts` sind Schlüssel aus `FONTS` in `build.py`. Eingebettet wird nur, was angefordert ist (jede Schrift macht die Datei größer: 70–400 KB). Alle stehen unter der SIL Open Font License.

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

  Neue Schrift: Datei (OFL) nach `engine/assets/fonts/`, Lizenztext daneben, Eintrag in `FONTS`.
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
- `notes`: Text, Liste mit einem Eintrag pro Klick-Zustand, oder Objekt `{short, long, speaker}` (auch als Listeneintrag). Die Referentenansicht schaltet zwischen Stichpunkten (`short`) und ausformuliert (`long`) um. Mit `speakers` wählt jede Person auf ihrem Gerät „Skript: Name“ und sieht, wann sie dran ist.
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
- `data-whole` (zusammen mit `data-in`): Der Block wird als Ganzes scharf statt Wort für Wort (für längere Texte, z. B. Listen).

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
- Optionen: `n` (Teilchenzahl, fest für die ganze Präsentation), `origin {x, y, r, c}` (Start auf Folie 1), `color`, `r`, `look` (`'dot'`, `'star'`, `'square'` oder eigene Zeichenfunktion `(g, p, r, v, T) => {}`), `drift` (leises Treiben in px, 0 = aus, Standard 2,4), `lineColor`, `lineAlpha`, `lineWidth`, `park {x, y, r, c, a}`.
- Form pro Folie: Liste von Einheiten `{x, y, r, c, a, wt, r0, key, focus, …eigene Felder}` oder `{units: [...], lines: [[i, j, Farbe?], …]}`. Die Linien zeichnen sich nacheinander wie mit einem Stift. `wt` verteilt die Teilchen (mehr Gewicht = mehr Teilchen). Mit `r0` wächst eine Einheit mit ihrer Teilchenzahl (Fläche passt zur Menge). Weniger Einheiten als vorher = Teilchen verschmelzen, mehr = sie teilen sich.

**`thread`**: ein einziger Faden, der in jede Form gezogen wird.
- Optionen: `n` (Punkte, z. B. 1800), `width`, `color`, `pale` (Farbe der Verbindungsstücke), `start [x, y]`, `tremble` (Zittern, 0 = aus), `park {y}`.
- Form pro Folie: Stücke `[[Punkte, Farbe oder 'pale'], …]` (der Reihe nach verbunden) oder eine Punktliste.

**`shapes`**: Flächen und Linien, die sich ineinander verwandeln (Kreise, Balken, Tortenstücke, Länder, Blobs, Diagrammkurven).
- Optionen: `n` (Punkte pro Fläche, Standard 120), `color`, `stroke`, `strokeColor`, `width` (für offene Linien, Standard 5), `drift` (Standard 1,6), `origin {x, y}` (woraus die ersten Flächen wachsen).
- Form pro Folie: Liste `{key, pts, c, a, stroke, sc, open, from}`. Gleicher `key` = dieselbe Fläche verwandelt sich. Neue Flächen wachsen aus `from` (oder der nächstgelegenen) heraus. Wegfallende verschmelzen mit der nächstgelegenen. `open: true` = Linie statt Fläche. Ecken bleiben exakt.
- Beispiel Torte → Balken: `K.pieShapes(werte, …)` und `K.barShapes(werte, …)` erzeugen dieselben keys.

**`field`**: ruhige Hintergrund-Teilchen (Sterne, Staub), die mit der Kamera Tiefe zeigen. Optionen: `n`, `color`, `alpha`, `size [min, max]`, `parallax`, `twinkle` (false = aus), `seed`. Keine Form pro Folie.

### Baukasten K
- Farben: `K.rgb('#hex')`, `K.mix(a, b, t)`, `K.css(c, alpha)`.
- Zeit und Zufall: `K.clamp`, `K.eio` (weich rein und raus), `K.eout`, `K.rng(seed)`, `K.rank(n, seed)`, `K.pulse(t, len, amt)`, `K.after(t, at, d)`, `K.drift(T, x, y, a)`.
- Geometrie: `K.arc(cx, cy, rx, ry, a0, a1, n)`, `K.circle(cx, cy, r)`, `K.wave(x0, x1, y, amp, len, ph)`, `K.chart(werte, x, y, w, h, lo, hi)` (Kurvenpunkte), `K.resample(P, n)`, `K.move(pts, dx, dy, s, cx, cy)`, `K.inPoly(x, y, pg)`.
- Karten: `K.geo(lonlat, x, y, w, h, align)` → `{pg, at(lon, lat), x, y, w, h}` (Umriss aus Längen-/Breitengraden). Umrisse nie erfinden, sondern aus echten Koordinaten.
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
- Was die Prüfung nicht sieht: ob das Konzept gut ist, ob es einen klaren Fokus gibt, ob die Bewegung schön ist. Dafür die Bilder ansehen.

## Bewegung (gemeinsam in `common.js`)
- `springF(z)` / `SPR.soft`, `SPR.bouncy`, `SPR.firm`: Federn statt fester Kurven. Sie schwingen leicht über und pendeln sich ein. Als CSS-Variablen `--spr-soft` usw. auch für Transitions nutzbar.
- `wordsIn(el, delay, dir)`, `reveal(el, base, dir)`: Text wird Wort für Wort scharf (Unschärfe → scharf), leicht in Richtung der Kamerafahrt (`dir` 1 vor, -1 zurück).
- `textOut(el, dir)`: alte Folie verschwimmt und gleitet gegen die Fahrtrichtung weg.
- `morph(alteFolie, neueFolie)`: Elemente mit gleicher `data-id` wandern herüber.
- In den Ebenen hängen Teilchen, Fadenpunkte und Flächen an Federn (folgen einem Führungspunkt mit etwas Verzögerung, schwingen beim Ankommen nach). Zwischen den Klicks leises Treiben, nie hektisch. Bei „Bewegung reduzieren“ im System gibt es nur Endzustände.

## Eigener Kern (nur wenn der allgemeine wirklich nicht reicht)
```js
const Core = {
  id: 'K', fonts: ['400 100px Display'],
  slides: [{ notes: '...', steps: 1 }],
  video: 'data:video/mp4;base64,...',     // optional
  speakers, questions, sources, sourceLevel, // wie im DECK (sources ist Pflicht)
  init(stage, live) {},                   // live=true: Publikum, sonst Vorschau
  renderStatic(stage, i, step) {},        // Endzustand ohne Animation (Vorschau)
  show(stage, i, dir, step) {},           // animiert zu Folie i, Klick step
  pollChanged(stage) {}                   // optional
};
```
Die Bühne ist immer 1920 × 1080 und wird skaliert. Eintrag in `LEGACY` in `build.py`.
Das Quellenverzeichnis legt die Engine bei eigenen Kernen als deckende Ebene über die letzte Folie (Hintergrund `--bg`). `htmlSlides: true` nur setzen, wenn der Kern Folien zeigen kann, die nur aus `html` bestehen (wie der allgemeine Kern).

## Synchronisation (Reihenfolge)
1. **App** (WKWebView): Nachrichten gehen als JSON-String an `window.webkit.messageHandlers.praesi.postMessage(...)`. Die App reicht sie an die andere Ansicht weiter, indem sie dort `window.__praesiRecv(objekt)` aufruft. In der App ist der BroadcastChannel abgeschaltet (sonst kämen Nachrichten doppelt an).
2. **Gleiches Safari** (zwei Fenster): BroadcastChannel `praesi-<id>`.
3. **Server**: `GET sync/ping` → `ok`, `POST sync/msg`, `GET sync/events` (Server-Sent Events). Der Server merkt sich den letzten Stand pro Präsentation. Die Server nehmen IPv4 und IPv6 an (im iPhone-Hotspot ab iOS 18 erreichen sich Geräte nur über IPv6). So arbeiten `decks/server.py` am PC und der Partner-Server der iPad-App (Adresse mit Zugangscode, siehe `docs/APP.md`).

Nachrichten: `{type:'state', idx, step, deck}`, `{type:'hello', role:'audience'|'presenter'}`, `{type:'ask'}`, `{type:'video'}`.

**Dazukommen mitten im Vortrag:** Eine Referentenansicht fragt beim Start zuerst nach dem Stand (`ask`). Ihren eigenen Stand sendet sie nur, wenn nach 0,7 s niemand geantwortet hat. So springt nicht alles auf Folie 1, wenn ein Partner später dazukommt oder neu lädt.

## Ansicht wählen
URL-Hash `#publikum` startet direkt die Publikumsansicht, `#referent` die Referentenansicht. Ohne Hash erscheint die Auswahl.
`#pdf` (auf der Startseite: „Nur die Folien als PDF“) zeigt alle Folien untereinander, jede im Endzustand (`Core.renderStatic` mit dem letzten Klick), ohne Sprechtext. Drucken gibt eine Folie pro Seite (`@page` 1280 × 720 px = 960 × 540 pt). Die Seiten-Boxen haben `contain:strict`, sonst zählt Chrome beim Drucken die 1920 px breite Bühne mit und verkleinert alles. Diese Ansicht sendet und empfängt keine Sync-Nachrichten und reagiert nicht auf Tasten.
Die App macht ihr PDF anders: Sie lädt `#referent` unsichtbar, schaltet jede Folie über `__praesiRecv` in den Endzustand und erzeugt pro Folie eine Seite. Das klappt auch mit älteren Präsentationen ohne `#pdf`.
Auf Handys (unter 600 px Breite oder 500 px Höhe) zeigt die Referentenansicht das Skript groß und beide Folien klein. Am iPad im Vollbild greift das nie.

## Startposition
Wer eine Ansicht mitten im Vortrag neu lädt (z. B. die App beim An- oder Abstecken des Fernsehers), setzt vor dem Laden der Seite `window.__praesiStart = {idx, step, h, c}` (in der App per `WKUserScript` zu Dokumentbeginn). Die Ansicht startet dann auf dieser Folie bzw. diesem Klick statt auf Folie 1. `h`/`c` sind optional (Umfrage-Werte). Ungültige Werte werden ignoriert.

## Lesezugang für Werkzeuge
`window.__praesi = {core, state, mode, lang, quellen, sources()}` (nur lesen): `quellen` = Nummern der Quellen-Folien, `sources()` = Einträge fertig formatiert. Wird von `check.py` benutzt.

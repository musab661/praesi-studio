# Fortschritt: große Überarbeitung (ab 22.12.2026)

Zuerst lesen, wenn du an diesem Auftrag weiterarbeitest. Immer nur **eine Phase auf einmal**: fertig machen, hier eintragen, committen, Musab kurz berichten, stoppen.

| Phase | Inhalt | Status |
|---|---|---|
| 1 | Animations- und Renderfehler | fertig, PR 12 gemergt (22.12.2026) |
| 2 | Frühere Elemente zurückholen (Punkte, Linien …) | fertig, PR 13 gemergt (22.12.2026), Rückmeldung vom iPad offen |
| 3 | Wirklich verschiedene Stile | fertig, PR 14 gemergt (23.12.2026) |
| 3b | Galerie aufräumen: alte 28 raus, zehn neue Designs, Kategorien, „Schlicht“ | fertig, PR 14 gemergt (23.12.2026), Musab: „gefallen mir an sich, sind aber nicht endgültig“ |
| 3c | Galerie nach Aussehen sortieren, 6 Vorlagen pro Kategorie | Runde 1 (Schlicht, Bewegte Formen, je 6): gebaut und in der Cloud geprüft, iPad-Test von Musab offen. Runde 2, Teil 1 (PR 17) gemergt, Rückmeldung dazu in PR 18. Runde 2: Liste am 24.12. freigegeben, eine Kategorie nach der anderen. Papier & Handgemacht (6) und das zerlegbare 3D-Modell gebaut, iPad-Test offen. PR 18 gemergt. Laut & Plakativ (6, PR 19) gemergt, iPad-Test offen. Digital (6) gebaut, seit 3d nur auf Wunsch. Zoom und Museum gebaut am 25.12.2026 (nach den Ruhe-Regeln), damit ist 3c fertig gebaut. iPad-Test offen |
| 3d | Vorlagen beruhigen, „Digital“ wird „Technologie“ | Schritt a freigegeben, Schritt b (Technologie, Papierschnitt) und Schritt c, Runde 1 (Schlicht, Bewegte Formen) mit PR 20 am 25.12.2026 gemergt. Runde 2 (Papier & Handgemacht, Kamera & Raum) mit PR 21 am 25.12.2026 gemergt. iPad-Test von Musab offen |
| 4 | Interaktive 3D-Modelle | fertig, PR 23 am 25.12.2026 gemergt, IPA in `builds\2026-12-25-3`, Musab nach dem iPad-Test: „alles klappt“ |
| 5 | Skill praesi-studio anpassen, zwei Test-Präsentationen | gebaut am 25.12.2026, in der Cloud geprüft, Musabs Rückmeldung offen |

## Regeln für alle Phasen (von Musab)
- Die 3D-Darstellung ist gut und bleibt. Gründlich arbeiten, Zeit ist egal.
- Nur relevante Dateien und Abschnitte lesen (erst suchen), gezielt editieren, Subagents nur nach den Regeln in `CLAUDE.md`.
- Prüfen möglichst per Skript. Screenshots nur gezielt und klein.
- Ursache beheben, nicht kaschieren. Fixes allgemein in der Engine, nicht in einzelnen Decks.
- Nicht auf dem echten iPad gelaufen = ungetestet.

## Der Auftrag

### Phase 1: Animations- und Renderfehler
- a) Animationen laufen an und springen dann hart zum Endzustand. Jeder Übergang muss flüssig bis zum Ende laufen, auch bei schnellem Weiterklicken und Zurückgehen.
- b) Zahlen und Buchstaben sind während der Animation abgeschnitten (auch Ober- und Unterlängen, Umlaute).
- c) Hintergrundverläufe zeigen sichtbare Kanten und Stufen (Banding).
- Zwischenbilder jeder Animationsart prüfen, nicht nur das Endbild. Gilt für Publikums- und Referentenansicht.

### Phase 2: Frühere Elemente zurückholen
Am Anfang gab es unter anderem Animationen mit Punkten und Linien, die rausgeflogen sind. In der Git-Historie und alten Decks suchen, was verloren ging, auflisten und als wiederverwendbare Bausteine wieder einbauen. Nichts gefunden: Musab fragen.

### Phase 3: Wirklich verschiedene Stile
Problem: Alle Vorlagen sind gleich (links Text, rechts ein Bild oder Modell, das sich verschiebt), nur Farben, Schrift und Modell wechseln.
Ziel: Stile, die sich grundlegend unterscheiden in Layout/Komposition, Bewegungssprache, Folienübergang, Typografie, Darstellung von Inhalten und durchgehendem Element.
- Jede Präsentation hat ein Element, das sich durch das Ganze zieht und sich dabei weiterentwickelt. Das kann ein 3D-Modell oder Bild sein, muss aber nicht (z. B. Linie, Punktenetz, Zeitstrahl, Form, Zahl, Kamerafahrt).
- 3D-Modelle dürfen auch nur auf einzelnen Folien vorkommen. Es gibt auch Stile ganz ohne 3D.
- Auch innerhalb einer Präsentation wechselt der Folienaufbau.
- Test: In Graustufen und ohne Text müssen die Stile trotzdem klar unterscheidbar sein.
- Zuerst mindestens 5 Stilkonzepte (je 3 Zeilen) zeigen und auf das OK warten. Dann einzeln bauen, je mit kurzem Demo-Deck.

### Phase 3c: Galerie nach Aussehen (23.12.2026)
- Kategorien nach Aussehen, jede Vorlage in genau einer, dazu „Alle“: Schlicht, Bewegte Formen, Papier & Handgemacht (Tafel, Buch, Pinnwand), Kamera & Raum (Fenster, Karte, Tiefenfahrt, Vitrine), Laut & Plakativ (Plakat, Comic), Digital (Cockpit, Chat). Startvorschlag, darf verbessert werden. „Passt zu“ bleibt bei jeder Vorlage stehen.
- Ziel 6 pro Kategorie. Vorhandene Designs dürfen geändert, verschoben, entfernt oder ersetzt werden, aber nur, wenn die Kategorie dadurch besser wird. Entfernte verschwinden aus Galerie und Skill, bleiben in der Engine.
- Vorlagen einer Kategorie sind Geschwister. Mindestens 3 von 5 Punkten sind anders: Aufbau, durchgehendes Element, Bewegung/Übergang, Schrift, Farbstimmung. Nur Element oder nur Farbe tauschen reicht nicht. Der Graustufen-Test gilt nur noch zwischen den Kategorien.
- Gemeinsamen Code wiederverwenden (`engine/design.js`, `engine/formen.js`), keine Dateien kopieren.
- Runde 1: Kategorien umstellen, Schlicht und Bewegte Formen auf 6. Erst Liste zeigen, auf OK warten, bauen, stoppen (iPad-Test). Runde 2 nach seinem Go: die anderen vier, wieder mit Liste vorher. Weitere 3D-Vorlagen erst nach Phase 4.
- Fertig, wenn: Beispiel-Deck mit echten Quellen und Vorschaubild je neuer oder geänderter Vorlage, check.py und snap.py ohne Fehler, Stichproben in der Safari-Engine, DESIGNS.md und Skill aktuell (ZIP anhängen), App-Build grün, IPA in builds\<datum>. Ehrlich sagen, was nicht getestet ist.

### Phase 4: Interaktive 3D-Modelle
Klickgesteuert und weich animiert, auch rückwärts: Modell in Teile zerlegen (Explosionsansicht) und zusammensetzen, Kamerazoom auf ein bestimmtes Teil, Teil hervorheben (Rest abdimmen), Beschriftung am Teil, Drehen, Schnittansicht. Modelle brauchen dafür benannte Einzelteile. Saubere Beleuchtung und Schattierung ohne Kanten oder Flackern.

### Phase 5: Skill praesi-studio anpassen
Er soll passend zum Thema Stil, durchgehendes Element und 3D-Einsatz wählen (nicht immer dasselbe), die neuen Bausteine nutzen und Phase-1-Fehler automatisch prüfen. Danach zwei Test-Präsentationen zu verschiedenen Themen erzeugen, die deutlich verschieden aussehen müssen.

## Entscheidungen und Ergebnisse

### Phase 1 (22.12.2026)
**Gemessen vorher:** Testdeck mit 48 Folien (jeder Effekt allein), jedes Zwischenbild verglichen: 104 von 186 Aufnahmen hatten einen harten Sprung.

**Ursachen und Lösung**
| Fehler | Ursache | Lösung |
|---|---|---|
| a) läuft an, springt dann ans Ende | Safari rechnet CSS-Übergänge und Web Animations in einem eigenen Prozess. Unter Kästen mit Hintergrund oder Rahmen bleiben Überblendungen dort stehen und springen am Ende um (in WebKitGTK 2.52 jedes Mal nachstellbar). Dazu: Bei kurzem Stocken (neues 3D-Modell) lief die Uhr weiter, der verpasste Teil fehlte | Eigener Bewegungskern in `common.js` (`MO`, `flow`, `glide`, `fade`, `tint`). Eine Uhr für alles, sie wartet bei Stocken. Keine `transition` und kein `element.animate` mehr |
| a) Sprung beim schnellen Klicken und Zurück | Effekte starteten neu statt beim sichtbaren Stand | Jede Bewegung geht vom sichtbaren Stand mit dem vorhandenen Schwung weiter, rückwärts denselben Weg |
| a) Elemente mit gleicher `data-id` wechselten Farbe und Form beim Klick hart | nur Lage und Schriftgröße wurden bewegt | Altes und Neues liegen auf demselben Weg übereinander und gehen ineinander über |
| a) Zahlen wackelten beim Zählen | Ziffern sind verschieden breit | Jede Ziffer hat ihren festen Platz |
| a) kleiner Ruck am Ende (Chrome, Edge) | Chrome setzt alles mit eigener Ebene auf ganze Pixel | Was sich bewegt, liegt auf ganzen Bühnen-Pixeln (`mvOn` in `common.js`, `FX.whole` in `fx.js`) |
| a) Überschrift im Vergleich wurde beim Klick schlagartig farbig | Umfärben startete beim ersten Mal am Ziel | `tint` beginnt bei der eigenen Farbe |
| a) große Zahlen sprangen beim Zählen 12 bis 16 Pixel nach unten und am Ende zurück | In zentrierten Kästen und auf Klick-Elementen maß die Engine die Zeile falsch | `place` in `fx.js` misst jetzt immer die echte Zeile |
| a) einzelne Punkte wechselten schlagartig die Farbe | vom Deck geschaltet, ohne Übergang | Farbe und Größe gehen in `coreP.js` weich über |
| b) abgeschnittene Buchstaben | Safari schneidet Text am Kastenrand ab, sobald er eine eigene Ebene hat oder durchscheinend ist | unsichtbare Kontur (`mv`, `lu` in `shell.html`) |
| c) Ringe im Hintergrund | Safari rastert Verläufe ohne Korn, dazu Knicke in den Verläufen | `softBg`, `K.soft`, `K.glow`: weicher Auslauf und feines Korn |

**Referentenansicht:** Die laufende Folie links zeigt dieselben Bewegungen live, die Vorschau rechts blendet über.

**Prüfwerkzeuge:** `engine/testdeck_bewegung.py` (Testdeck), `engine/snap.py` (jedes Zwischenbild: Sprünge, Aufblitzen, harter Anfang oder Halt, abgeschnittene Buchstaben; vor, zurück, schnell durcheinander; auch `--referent`).

**Geprüft (nur am Rechner):** in Chrome jedes Zwischenbild, vor, zurück und schnell durcheinander: alle Effekte (Testdeck), alle 24 Folienlayouts, die Demo-Decks; bei den Decks mit 3D-Modell und Video nur einzelne Folien. In der Safari-Engine (WebKitGTK) die Effekte, die drei alten Decks und die Referentenansicht mit 3D und Video.

**Nicht geprüft:** echtes iPad und AirPlay (Musab). `swiss` hat im Hintergrund noch Stufen von einem Farbwert, mit bloßem Auge nicht zu sehen.
Letzter Lauf: 0 Fehler, 2 Warnungen (teilt sich eine Fläche, wird ihr Rand im ersten Bild um höchstens einen Pixel kräftiger).

### Phase 2 (22.12.2026)
**Gesucht in:** Git-Historie (alle gelöschten Dateien, Vergleich der Meilensteine 4.12. bis 22.12.), allen Decks, `/mnt/project-files`, Musabs erstem Claude-Chat vom 3./4.12. (Versionen, die nie im Repo lagen).

**Warum es weg war:** Fast nichts wurde gelöscht. Seit dem 16.12. entstehen Präsentationen als JSON, und JSON kannte nur zwei Ebenen: Leitobjekt (`object`) und Sternenstaub (`field`). Punkte, Faden und Flächen gingen nur noch in Decks als Code, die seitdem niemand mehr schreibt. Dadurch blieb überall „links Text, rechts Modell“ übrig.

| Element (wann) | Stand vor Phase 2 | Jetzt in jeder Präsentation (JSON) |
|---|---|---|
| Punkteschwarm: Linie, Karte, Zeitreihe, Säulen, Anteil, Zahl aus Punkten, ein Punkt (3./4.12.) | nur im Code-Deck `punkte`, aus JSON nicht erreichbar | `dots` mit 16 Formen |
| Sechs Klick-Techniken: daneben aufbauen, neu skalieren, verwandeln, hineinzoomen, Anmerkung einzeichnen, Fokus wechseln (4.12.) | nur im Code-Deck `klick-aufbau` | Liste in `dots`/`line`/`shapes` (ein Eintrag pro Klick), `groups`, `focus`, `zoom`, `unit`, `pen` |
| Eine Linie durchs ganze Deck: Balken, Kurve mit Ausschlägen, Ring, Waage, Rahmen (3.12.) | Kurve, Waage, Ring und Rahmen ganz weg (nie im Repo), der Rest nur im Code-Deck `roter-faden` | `line` mit 16 Formen |
| Stimmzettel: Stapel, Zettel, die sich umdrehen (4.12.) | ganz weg | `dots` mit `look: "card"` |
| Balken: 160 Balken wie eine Stimme, Streifen, Stufen (4.12.) | ganz weg | `dots` mit `look: "bar"` |
| Sternbild: Sterne verbinden sich Strich für Strich (4.12.) | nur als eigener Kern `coreX.js` | `look: "star"` mit `stars` oder `net` |
| Roadtrip: Straße, Punkt fährt von Station zu Station, Kamera fährt mit (4.12.) | nur als eigener Kern `coreY.js` (Style `reise` hat nur die Farben) | `road` |
| Schrift: Buchstaben fliegen von Folie zu Folie, Strich wandert mit (4.12.) | nur als eigener Kern `coreZ.js` | `letters` |
| Flächen: Torte wird zu Balken, Kreise nach Größe (4.12.) | nur im Code (`shapes`), aus JSON nicht erreichbar | `shapes` mit 10 Formen |

**Bewusst nicht zurückgeholt** (Musab am 4.12.: gefällt nicht oder soll raus): Kamerafahrt mit gelbem Stern, Farbkreise als Folienwechsel, Hände zählen.

**Neu gebaut:** `engine/formen.js` (alle Formen und ihre Bewegungen), Zettel, Balken und Stapel in den Punkten (`coreP.js`), Ebene `road` (`coreP.js`), fliegende Buchstaben (`FX.fly` in `fx.js`), Beschriftung, Stift und Vorlage `figure` (`json.js`). Beschreibung in `docs/JSON.md` („Punkte, Linie, Flächen“), Auswahlhilfe nach Thema in `docs/KATALOG.md` (2b). Die alten Code-Decks laufen unverändert weiter.

**Demo-Decks:** `demo-punkte`, `demo-linie`, `demo-flaechen` (mit fliegenden Buchstaben), `demo-strasse` in `engine/decks/`. Inhalte sind Beispiele ohne echte Fakten. Seltene Formen und alle Stift-Arten: `zz-qa-formen` aus `engine/testdeck_bewegung.py`.

**Dabei gefunden und behoben:** Buchstaben ohne Partner in der neuen Überschrift wechselten beim Losfliegen schlagartig die Größe. Die Straße sprang bei einem Klick innerhalb einer Folie zurück zur vorigen Station. Beschriftungen wurden am Ende des Umfärbens schlagartig heller. Verschmolzen Hunderte Punkte zu einem, flackerte seine Farbe (Rundungsfehler, auch in den alten Decks). Klickte man schnell vor und zurück, wurden gemeinsame Überschriften mit einem Schlag blasser. Titel saßen in schmalen Schriften zu hoch (jetzt gemessen statt geschätzt, gilt für alle Decks).

**Geprüft (nur am Rechner, Endstand):** Sprungprüfung `snap.py` in Chrome vor, zurück und schnell durcheinander: `demo-punkte`, `demo-linie`, `demo-flaechen`, `demo-strasse`, `zz-qa-formen` und vier Folien aus `zz-qa-bewegung` mit 0 Fehlern. Alte Decks nur vorwärts: `punkte`, `klick-aufbau`, `roter-faden`, `schrift` und zwei Folien `demo-reise` (3D) mit 0 Fehlern. `schrift` hat auf Folie 4 eine Warnung (Bewegung läuft ohne weichen Anfang los), die es vor Phase 2 schon gab. In der Safari-Engine (WebKitGTK) nur ausgewählte Folien der Demos, ohne Sprung. Referentenansicht der vier Demos angesehen. App-Build grün.

**Nicht geprüft:** echtes iPad und AirPlay (Musab), die übrigen 3D-Decks und Styles nach den letzten Änderungen.

**Grenzen:** Der Leuchtpunkte-Look (`star`) gilt nur fürs ganze Deck. Kleine Länder sind grob (Karte 1:110 Mio.). Punkte fliegen beim Wechsel kurz über schon sichtbaren Text.

### Phase 3 (ab 22.12.2026)
**Befund:** Alle 28 Styles setzen nur Farbe, Schrift, Hintergrund und Look (CSS-Variablen, je unter 1 KB, `hud` 2 KB). Kein einziger ändert Aufbau, Bewegung oder Folienübergang. Die Plätze stehen fest in `json.js` (`PLACES`, `FIG_PLACE`) und `json.css`. Deshalb sieht alles gleich aus.

**Lösung (von Musab freigegeben: „Alle 7“):** Eine neue Ebene „Stil“ (im Deck `"design"`) legt Aufbau, Bewegung, Übergang und durchgehendes Element fest. Die 28 alten Styles bleiben als Farbwelten darunter. Skizzenblatt in Graustufen ohne Text: `/mnt/project-files/phase-3-konzepte/stilkonzepte.jpg`.

| # | Stil | Aufbau | Bewegung und Übergang | Durchgehendes Element | 3D |
|---|---|---|---|---|---|
| 1 | Trennlinie | zwei Flächen hell und dunkel, ihre Größe ist der Wert (70 zu 30), Text gespiegelt | Kante schiebt, kippt, dreht; eine Seite drückt die andere aus dem Bild | die Kante: Grenze, Waage, Horizont | nein |
| 2 | Schwarm | Punkte randlos, nur eine ruhige Zeile unten Mitte | kein Folienwechsel, Punkte teilen sich, verschmelzen, ordnen sich neu | dieselben Punkte von Anfang bis Ende | nein |
| 3 | Tiefenfahrt | ein einziges hohes Bild aus Schichten, Text abwechselnd links und rechts | nur senkrecht nach unten, wird dunkler, am Ende ein Zug nach oben | Lot mit Skala (Meter, Jahre, Ebenen) | einzelne Fundstücke |
| 4 | Interaktive 3D-Modelle | fertig, PR 23 am 25.12.2026 gemergt, IPA in `builds\2026-12-25-3`, Musab nach dem iPad-Test: „alles klappt“ |
| 5 | Skill praesi-studio anpassen, zwei Test-Präsentationen | gebaut am 25.12.2026, in der Cloud geprüft, Musabs Rückmeldung offen |
| 6 | Pinnwand | Fotos und Zettel schräg übereinander, Handschrift | anheften, umdrehen, einkreisen; Kamera fährt am Faden weiter | der Faden, am Ende die ganze Wand | nein |
| 7 | Fenster | Foto oder Video in einem Ausschnitt mit wechselndem Format, Schrift wie Untertitel | langsam wie im Film, das Fenster ändert die Form | das Fenster, vom Schlitz bis Vollbild | nein |

**Technik-Notiz für Stil 4:** Das 3D-Bild wird heute an einem quadratischen Bereich in der Mitte abgeschnitten, auch wenn `place` die ganze Bühne nennt. Muss dafür über die volle Bühne gehen.

**Gebaut:** `engine/design.js` (Grundlage), `engine/designs/` (die sieben, je Code und CSS), Doku `docs/DESIGNS.md`. Demo-Decks mit echten Quellen: `engine/decks/demo-trennlinie`, `-schwarm`, `-tiefenfahrt`, `-vitrine`, `-plakat`, `-pinnwand`, `-fenster`. Fotos: Smithsonian Open Access (CC0), Material Poly Haven (CC0), Schriften unter freier Lizenz.

**Entscheidungen**
- Im Deck: `"design": "plakat"`, dazu optional `"style": "hud"` nur für die Farben. Ohne `design` bleibt alles wie vorher, alte Decks laufen weiter.
- Eingebettet wird nur das Design, das ein Deck benutzt.
- App: Galerie öffnet mit „Stile“ (die sieben, Beispiel = Demo-Deck), dahinter die alten Kategorien. Beim Erstellen wählt man Stil und auf Wunsch Farben.

**Nebenbei gefundene Fehler (allgemein behoben):** Zählwerk und andere Texteffekte maßen auf gedrehten Flächen falsch und rutschten am Ende (`level` in `fx.js`); eine zweite Quellen-Seite (ab 7 Quellen) hatte in Designs keinen Zustand (`common.js`); harter Stopp beim schnellen Klicken im Plakat; Text der dunklen Seite blitzte in Balken auf (Trennlinie). Fenster klappte bei sehr schnellem Klicken schlagartig zu (`x.re` blieb vom vorigen Klick stehen). Zahlen über Balken (Pinnwand) landeten bis zu einem Pixel daneben: Platz immer auf ganzen Pixeln, bewegt wird mit `translate`.

**`check.py` kennt die Designs:** gespiegelter Text der Trennlinie zählt einmal, die Rückseite einer Karte und die kleine Wand am Schluss zählen nicht. Quellenzeilen stehen jetzt über y 1044 (außer Plakat, dort geht alles bis an den Rand).

**Offen für später:** Phase 5 muss dem Skill beibringen, wann er welches `design` nimmt.

### Phase 3b (23.12.2026)
**Musab dazu:** Phase 3 „gefällt mir an sich“. Aber: nur fünf neue Vorlagen sichtbar, die alten gleich aussehenden noch da, keine Kategorien bei den neuen, und es fehlt Schlichtheit („simple Präsentationen, wie im Skill von meinem Kollegen“). Phase 4 erst danach.

**Befund:** Alle sieben waren da, die Wischreihe lief nur aus dem Bild.

**Gebaut**
- Galerie zeigt nur noch Designs (17), als Raster mit Anzahl pro Kategorie. Kategorien: Schlicht, Schule, Geschichte, Technik, Natur & Reise, Kreativ, Gesellschaft, Alle. Jede hat vier, ein Design darf in mehreren stehen. Farbwahl beim Erstellen ist weg.
- Die 28 alten Farbwelten (`engine/styles/`) bleiben in der Engine, damit alte Decks laufen. In der App und im Skill stehen sie nicht mehr zur Auswahl.
- Zehn neue Designs mit eigenem Beispiel (`engine/decks/demo-NAME.json`, echte Quellen):

| Design | Kategorie | Idee |
|---|---|---|
| Klartext | Schlicht | nur Schrift, ein Strich hält die aktuelle Zeile immer an derselben Stelle |
| Punkt | Schlicht | ein roter Punkt ist Schlusspunkt, Zahl, Kreisdiagramm, Bildfenster |
| Kacheln | Schlicht, Schule, Technik | 100 Kacheln bauen sich um, Anteile sind abzählbar |
| Gliederung | Schlicht, Schule | Kapitelliste steht immer links und wird bei jedem Kapitel groß |
| Tafel | Schule | Kreide, Schwamm wischt in Bahnen, Gedankenkarte |
| Buch | Geschichte | Doppelseiten, die wirklich umgeblättert werden, Lesebändchen zeigt auf die Zeile |
| Cockpit | Technik | großes Instrument, das sich dreht und misst |
| Karte | Natur & Reise, Geschichte | Weltkarte (Natural Earth, gemeinfrei), Kamera fliegt, rote Route, auch über den Pazifik |
| Comic | Kreativ | jede Folie schneidet die Seite in neue Panels |
| Chat | Gesellschaft | Verlauf mit Tipp-Punkten, Umfragen, Sprachnachrichten |

**Regeln für „Schlicht“** (aus dem Skill „praesentation“ des Freundes, nur die Regeln, nicht der Code): heller Grund, eine Schrift, eine Akzentfarbe, viel freie Fläche, ein Gedanke pro Klick, Älteres tritt zurück. Kein Verlauf, kein Leuchten, keine Schattenkarten, kein 3D als Deko.

**Gemeinsame Werkzeuge** in `engine/design.js`: `feder` (gedämpfte Federn), `weg` (Standard-Übergang), `act` (Balken, Fokus und Wege pro Klick), `bars`, `rect`, `lay`. Neuer Texteffekt `blend` (alte Zahl geht, neue kommt).

**Geprüft (23.12.2026):** `check.py` über die zehn Beispiele (0 Fehler), `snap.py` über Testdecks mit allen Folientypen, gefundene Sprünge behoben und die betroffenen Folien nachgeprüft. Safari-Engine: Stichproben Tafel, Buch, Chat, Comic, Cockpit, Karte. Graustufen ohne Text: alle 17 unterscheidbar. Referentenansicht von zwölf Designs, altes Deck libyen (Folien 2 und 3) unverändert sauber. **Nicht geprüft:** echtes iPad.

**Gelernt**
- Kreis mit krummem Startwinkel und Strichmuster (`arc(r, a, a + 2π)` mit `setLineDash`) fehlt in Chrome in einzelnen Bildern ganz. Immer bei 0 anfangen und über `lineDashOffset` drehen.
- Liegt die Schrift eines Designs auf Papier und nicht auf dem Grund (Buch), passte sie in der Referentenansicht nicht zum Hintergrund. `themeUI` in common.js sorgt jetzt immer für Kontrast.
- Text nie skalieren (rutscht am Ende um Bruchteile), nur die Fläche dahinter.

### Phase 3c, Runde 1 (23.12.2026, Musabs OK zur Liste: „mach alles einfach find ich gut“)
| Schlicht | | Unterschied zu den Geschwistern |
|---|---|---|
| Klartext | bleibt | professionell: Weiß/Blau, Grotesk, Zeilen rücken hoch, Strich bleibt stehen |
| Gliederung | geändert | Kapitel als Gerüst, Serifen, Weiß/Grün. Kapitelnamen und Text größer, Titel zeigt gleich die Kapitel statt der grünen Fläche |
| Punkt | kommt aus „Bewegte Formen“, geändert | extrem reduziert: immer nur ein Satz, gesagte Zeilen schrumpfen zu kleinen Punkten |
| Tageslicht | neu | weich: runde Schrift, Pastell, große Sonne wandert über den Vortrag vom Morgen zum Abend, Säulen wachsen vom Horizont |
| Magazin | neu | edel: Playfair groß, viel Weiß, eine schmale Bild- oder Farbspalte wechselt Breite und Platz wie ein Vorhang |
| Nachtlicht | neu | dunkles Pflaume, ein großer Textblock, nichts bewegt sich, nur die gesprochenen Worte werden hell |

| Bewegte Formen | | Unterschied zu den Geschwistern |
|---|---|---|
| Schwarm | leicht geändert | Punkte auf Blau. Text nicht mehr immer mittig unten, Schwarm steht auch mal links oder rechts |
| Kacheln | geändert | Vierecke. Vergleich zeigt echte Mengen (2 gegen 380 sah gleich aus), eigene Farben (Flieder/Violett), weil es neben Trennlinie zu ähnlich wirkt |
| Trennlinie | bleibt | zwei Flächen, eine Kante |
| Faden | neu | eine Linie ohne Ende, biegt sich zu Kurve, Zahl, Waage, Ring (LINE aus `engine/formen.js`), Gelb/Tintenblau |
| Tropfen | neu | Kreise teilen sich und verschmelzen, Text steht in den Tropfen, Gesamtfläche bleibt gleich, Koralle/Weiß |
| Wellen | neu | 50 Linien über die ganze Folie, werden dick, wo Zahl, Foto oder Karte erscheint, Schwarz/Weiß mit einer Farbe |

Raus: keines. Offene Risiken: Nachtlicht auf schwachem Beamer, Magazin ohne gute Fotos.

**Gebaut**
- Galerie: sechs Kategorien nach Aussehen plus „Alle“, jedes Design in genau einer (`"group"` in `engine/galerie/galerie.json`, gelesen von `TemplateGallery.swift`). 23 Designs, keins entfernt.
- Sechs neue Designs: `tageslicht`, `magazin`, `nachtlicht`, `faden`, `tropfen`, `wellen`. Vier geänderte: `gliederung`, `punkt`, `schwarm`, `kacheln`. Je ein Beispiel mit echten Quellen (Schlaf, Venedig, Lichtverschmutzung, Seide, Wasser, Lautstärke), Fotos für Magazin von Poly Haven (CC0).
- Neu in `engine/design.js` für alle: `mengen` (erkennt in `compare` zwei Mengen mit gleicher Einheit, damit Kacheln, Faden, Tropfen und Wellen sie im echten Verhältnis zeigen), `textRect` misst jetzt die Schrift statt des Kastens, `feder` rechnet den Start einer verzögerten Feder genau (vorher Treppen in Wellen über viele Punkte), `zeilen` mit Verzögerung (`dl`).

**Gelernt**
- Wellen, die durch viele Punkte laufen, brauchen für jeden Punkt den genauen Startzeitpunkt, nicht das nächste Bild. Sonst entstehen Treppen.
- Figuren mit mehreren Klicks (Säulen, Ringe, Schlaufen) müssen über alle Klicks dieselbe Punktaufteilung behalten, sonst zerknüllt die Linie zwischen zwei Klicks.
- `update` einer Ebene bekommt an fünfter Stelle die Folien-Daten, nicht den Klick. Den Klick in `show` selbst merken. Der Fehler zeigte sich nur in der Referentenansicht (alles leer), darum jede neue Vorlage dort ansehen.
- `python engine/check.py` öffnet auch die Referentenansicht und findet so etwas. Vor der Sprungprüfung laufen lassen.
- Federn und Kurven dürfen am Ende nicht lange kriechen: Die letzten Pixel rasten sonst einzeln ein, das sieht wie ein Nachruckeln aus. Für Vorhänge und Einblendungen `K.bez(.22,.5,.66,1)`.
- Eine Welle, die mit vollem Hub startet, ruckt im ersten Bild. Den Hub mit einer Feder anstoßen (`wellen.js`, `S.w`).
- Nicht gebrauchte Tropfen, Punkte oder Balken behalten ihre Farbe, bis sie ganz weg sind, und verschwinden hinter etwas, nicht im Freien.
- Kommt ein Klick-Element zurück, während es noch verschwindet, darf die Eingangsbewegung nicht von vorn beginnen. Dafür gibt es `kehrt()` in `common.js` (gilt für alle Designs).
- Jedes Wort mit eigener Deckkraft braucht in Safari Luft (`outline:.35em solid transparent`), sonst sind Unterlängen und Anführungszeichen abgeschnitten.

**Geprüft (Cloud)**
- `check.py` auf den zehn neuen oder geänderten Beispiel-Decks: 0 Fehler, 0 Warnungen. Referentenansicht der sechs neuen angesehen.
- `snap.py` (vor, zurück, schnell) auf einem Prüf-Deck mit 20 Folien je Vorlage: Alle zehn neuen oder geänderten Vorlagen ohne Fund, nach mehreren behobenen Rucklern (Tageslicht, Magazin, Nachtlicht, Tropfen, Wellen, Punkt). Im Prüfskript selbst ein Fehlalarm behoben (große Flächen, die gleichmäßig überblenden).
- Safari-Engine (WebKitGTK): 15 Übergänge quer durch die Vorlagen gefilmt, 4 nach Fixes wiederholt. Dabei gefunden: Text sprang bei schnellem Vor-Zurück-Vor auf volle Deckkraft, betraf alle Designs, behoben in `common.js`/`coreP.js`.
- Graustufen-Vergleich aller Designs: Die Kategorien sind zu unterscheiden. Am ähnlichsten sind sich die Diagramme von Punkt und Tropfen (beide Kreise).

- Stichprobe in alten Vorlagen wegen der Engine-Änderung: Klartext, Comic, Fenster, `libyen` ohne Fund. **Tafel** hat einen alten Fehler (auch vor dieser Runde): Klickt man sehr schnell hin und zurück (0,2 s), steht die halb gewischte Zahl mit einem Schlag wieder da. Kommt in Runde 2 dran, dort wird die Tafel ohnehin angefasst.

**Nicht geprüft**
- Echtes iPad und Fernseher: gar nichts aus dieser Runde. Offen vor allem, ob Wellen und Tropfen (viel Zeichenarbeit pro Bild) flüssig laufen.
- Safari-Engine nur in Stichproben, nicht jede Folie.
- Nachtlicht auf einem schwachen Beamer.

### Phase 3c, Runde 2 (Liste freigegeben am 24.12.2026)
Musab: „Ja, du kannst eigentlich alle machen. Ich will aber nur auf jeden Fall, dass es eine gibt, die so mit einem 3D-Modell, der sich aber so aufteilt und dann so bestimmte Komponente so irgendwie nur angezeigt werden.“ Damit ist diese eine 3D-Vorlage vor Phase 4 erlaubt. Reihenfolge: Papier zuerst, nach jeder Kategorie stoppen (iPad-Test).

| Kategorie | Vorlage | Idee | Stand |
|---|---|---|---|
| Papier & Handgemacht | Papierschnitt | Bögen mit Löchern, jede Folie eine Schicht tiefer, Blau/Orange, runde fette Schrift | gebaut |
| | Aquarell | Farbe läuft ins Papier, Fotos im Farbfleck, Blau/Grün, feine Serifen | gebaut |
| | Faltplan | großes gefaltetes Blatt, jeder Klick klappt ein Feld auf, Gelb/Weiß, schmale Schrift | gebaut |
| | Pinnwand | Kork statt graugrünem Stoff (war der Tafel zu ähnlich) | geändert |
| Kamera & Raum | Einzelteile | 3D-Modell zerlegt sich, einzelne Teile groß, der Rest weg | gebaut |
| | Zoom | nächste Folie steckt winzig in der jetzigen, endloser Zoom, jede Ebene ein anderer Ton (Pflaume, hell bis dunkel) | gebaut |
| | Museum | heller Raum mit Bildern, Kamera dreht sich von Wand zu Wand, das Licht wandert mit | gebaut |
| Laut & Plakativ | Laufband | schräge Bänder mit riesigem Text, Schwarz/Gelb | gebaut |
| | Schlagzeile | Titelseite einer Boulevardzeitung, neue Ausgabe knallt drauf, Weiß/Rot | gebaut |
| | Siebdruck | Fotos als grobes Raster, Farbe für Farbe gedruckt | gebaut |
| | Schwerkraft | Wörter fallen als schwere Blöcke, stapeln sich, Blau/Limette | gebaut |
| Digital | Editor | der Vortrag als Code-Datei, Cursor tippt, Violett/Gelb | gebaut |
| | Desktop | Fenster und Taskleiste eines alten Computers, Türkis/Grau | gebaut |
| | Pixel | 8-Bit-Spiel, Figur läuft durchs Level (Figur: Generic RPG Pack, CC0) | gebaut |
| | Anzeigetafel | Klapptafel wie am Bahnhof, Schwarz/Weiß/Gelb | gebaut |

**Gebaut (Papier und Einzelteile)**
- Engine: 3D-Modelle lassen sich in Teile zerlegen (`docs/ENGINE.md`, „3D-Modelle in Teile zerlegen“). Andere Decks bleiben unverändert.
- Beispiele nur mit Platzhaltern. Kork ist selbst gerechnet (Poly Haven hat keinen), das Foto im Aquarell-Beispiel ist von Poly Haven (CC0).
- Tafel: Beim schnellen Zurückklicken wischte sie schneller zurück als hin, eine ganze Zeile stand mit einem Schlag da. Jetzt gleich schnell.
- Pinnwand: Bei `cards` schnitt die Kamera Überschrift und erste Karte an. Sie rückt jetzt nur noch ein kleines Stück.

**Gelernt**
- Felder, die im Raum wegklappen, sind nicht bei 90° unsichtbar, sondern wenn man genau auf ihre Kante schaut. Der Winkel hängt von der Lage auf der Bühne ab (`rand` in `faltplan.js`), sonst taucht ein Feld mit einem Schlag auf.
- Löcher im Papier mit `evenodd` heben sich auf, wo sie sich überdecken. Das Kleine nur außerhalb der großen Öffnung zeichnen (`bogen` in `papierschnitt.js`).
- Aquarell rechnet auf der Grafikkarte und nur, solange sich etwas ändert. In der Cloud ohne Grafikkarte dauert die Sprungprüfung deshalb lange.
- Safari zeichnet verzögert: Wer eine kleine Leinwand mehrmals pro Bild neu füllt und jedes Mal ins Bild kopiert, bekommt überall den letzten Inhalt. Jeder Durchgang braucht eine eigene (`m3Teile`, Schatten der Einzelteile). Chromium zeigt den Fehler nicht.
- Eine Drehrichtung darf nur wechseln, wenn das Blatt flach oder ganz weggeklappt ist, sonst kippt es beim schnellen Klicken auf die andere Seite.

**Geprüft (nur in der Cloud, 24.12.2026)**
- `check.py` auf demo-papierschnitt, demo-aquarell, demo-faltplan, demo-einzelteile, demo-pinnwand, demo-tafel: 0 Fehler. Warnungen nur bei demo-pinnwand (alter Inhalt: Quellenliste klein, eine Folie mit 31 Wörtern).
- `snap.py` (vor, zurück, schnell) auf Test-Decks mit allen 20 Folienarten: Papierschnitt, Aquarell, Einzelteile 0 Fehler. Faltplan: 4 Funde, 2 behoben (Blatt kippte um), 2 waren ein Irrtum der Prüfung bei gekippten Flächen (Prüfung verbessert), Nachprüfung 0 Fehler.
- Tafel `number` und Pinnwand `cards` einzeln mit `snap.py`.
- Safari-Engine (WebKitGTK, je ein Folienwechsel mit drei Klicks): Papierschnitt und Aquarell ohne Sprung, Einzelteile nach dem Schatten-Fix ohne Sprung. Faltplan: Am Ende rückt ein Blattrand um höchstens einen Bildpunkt ein (bei halber Auflösung gemessen).
- Referentenansicht der vier neuen Vorlagen angesehen.
- Ältere Vorlagen als Stichprobe (je 2 bis 3 Folien, `snap.py`): Fenster, Faden, Libyen ohne Fund. Magazin hatte noch einen Fehler aus Runde 1: Das Foto verschwand mit einem Schlag, wenn danach ein Diagramm kam. Behoben und nachgeprüft (`magazin.js`, Foto liegt jetzt über den Säulen).

**Nicht geprüft**
- Nichts davon lief auf dem echten iPad oder Fernseher. Offen ist vor allem, ob Aquarell (rechnet auf der Grafikkarte) und Einzelteile dort flüssig laufen.
- Einzelteile: Voll geprüft nur mit dem Mikroskop. Kamera und Laptop aus der Bibliothek zerlegt die Engine von selbst sauber (nur als Standbilder angesehen), Teile dort per Nummer ansprechen.

### Rückmeldung zu Runde 2 (24.12.2026, PR 18)
Musab nach dem ersten Ansehen: Einzelteile „hängt noch extrem“, alle Beispiele sollen Platzhalter haben wie die neuen, und alles soll auf Deutsch oder Englisch sein, je nach eingestellter Sprache.

**Gebaut**
- **Ruckeln:** Jede Deckkraft war ein eigenes Vollbild samt eigenem Schatten, beim Klick bis zu 9 Durchgänge und rund 12 Vollbild-Kopien pro Bild. Jetzt ein Durchgang auf der Grafikkarte und eine Kopie (`m3TeileEins` in `objects2.js`, Beschreibung in `docs/ENGINE.md`, „3D-Modelle in Teile zerlegen“).
- **Platzhalter:** alle 27 Beispiele mit denselben Texten. Übersetzung in `engine/galerie/en.json`, Vorschaubilder in beiden Sprachen.
- **Sprache:** App (`Texte.swift`, `en.lproj`), Galerie, Beispiele, Auftrag für Claude und Referentenansicht (`U()` in `common.js`). Deutsch bei deutscher Einstellung, sonst Englisch. Eigene Präsentationen bleiben, wie sie sind.

**Gelernt**
- Auf dem iPad kostet nicht das 3D-Modell, sondern wie oft pro Bild ein Vollbild gezeichnet und kopiert wird. Ziel: höchstens ein Durchgang und eine Kopie pro Bild.
- Neuer deutscher Text braucht immer die englische Zeile, sonst brechen `build.py` (Beispiele) oder `app/texte.py` (App) ab.

**Geprüft (nur in der Cloud, 24.12.2026)**
- Einzelteile: `snap.py` über alle 20 Folienarten (vor, zurück, schnell) 0 Fehler, Safari-Engine über zwei Folienwechsel ohne Sprung.
- `check.py` auf den 24 umgestellten Beispielen: 0 Fehler. Warnungen nur bei Plakat, Fenster und Pinnwand (Text am Rand, kleine Quellen), gehört zum Aufbau dieser Designs.
- Endzustand aller Folien aller 27 Beispiele auf Englisch und der umgestellten auf Deutsch angesehen. Referentenansicht mit deutschem, englischem und französischem Browser.
- App kompiliert (Swift), 168 Texte übersetzt.

**Nicht geprüft**
- Echtes iPad: ob Einzelteile jetzt flüssig läuft, wie die App auf Englisch aussieht (lange Wörter in Knöpfen), Umschalten der Sprache.

### Laut & Plakativ (24.12.2026)
**Gebaut:** Laufband, Schlagzeile, Siebdruck, Schwerkraft (jetzt 31 Vorlagen). Beispiele mit den üblichen Platzhaltern, deutsch und englisch. Das Foto in Schlagzeile und Siebdruck ist von Poly Haven (CC0).

| Vorlage | Aufbau | Element | Bewegung | Schrift | Farben |
|---|---|---|---|---|---|
| Plakat | ein Wort füllt alles | Riesenwort | Fahrt durch den Buchstaben | Archivo | wechselnd |
| Comic | schräge Panels | Comicseite | Seite schneidet sich neu | Bangers | bunt |
| Laufband | Zeilen auf schrägen Bändern | Laufschrift | seitlich, sehr schnell | Syne | Schwarz, Gelb |
| Schlagzeile | Zeitungsseite | Stapel Ausgaben | knallt von oben drauf | Archivo schmal, Serifen | Weiß, Rot |
| Siebdruck | Formen, die sich überlappen | zwei Druckfarben | Rakel zieht Farbe auf | Bebas, Manrope | Grün, Koralle |
| Schwerkraft | Stapel vom Boden aus | Klötze | fällt und bebt | Archivo Black | Blau, Limette |

**Gelernt**
- Kommt ein Element rückwärts herein, ohne sich zu bewegen, kennt sein `flow`-Kanal keinen Startwert. Beim nächsten Zurück springt es dann. Vor dem Loslaufen einen Ruhewert setzen.
- `check.py` kann jetzt Folien messen, die als Ganzes schräg stehen (`data-schief`).

**Geprüft (nur in der Cloud, 24.12.2026)**
- `check.py` auf den vier Beispielen: 0 Fehler, 0 Warnungen.
- `snap.py` (vor, zurück, schnell) auf Test-Decks mit allen 20 Folienarten. Funde behoben und die betroffenen Folien nachgeprüft: Klötze hielten zu hart an (Schwerkraft), Wechsel zur Quellenseite sprang (Schlagzeile), Unterkante einer Fläche fehlte kurz (Siebdruck).
- Beim Siebdruck bleiben 3 Warnungen: Die Bögen fahren zügig an. Das ist gewollt.
- Safari-Engine (WebKitGTK): je zwei bis drei Folienwechsel mit allen Klicks. Zwei Ruckler in Schlagzeile und einer in Schwerkraft behoben, danach kein Sprung.
- Endzustand aller Beispielfolien auf Deutsch und Englisch und die Referentenansicht angesehen.

**Nicht geprüft**
- Echtes iPad und Fernseher. Offen vor allem, ob alle vier dort flüssig laufen. Siebdruck rechnet die Rasterpunkte vor, solange nichts läuft (rund 60 ms am Rechner). Wer sehr schnell durchklickt, erwischt die Rechnung mitten in der Bewegung.
- Siebdruck mit dunklen Fotos: wird sehr dunkel, darum helle Fotos nehmen.

### Digital (24.12.2026)
**Gebaut:** Editor, Desktop, Pixel, Anzeigetafel (jetzt 35 Vorlagen). Beispiele mit den üblichen Platzhaltern, deutsch und englisch. Figuren, Bäume, Kisten und Boden in Pixel stammen aus dem „Generic RPG Pack“ von Bakudas und Gabe Fern (CC0). Neue Schriften: Jersey 10 und Arimo (beide OFL).

| Vorlage | Aufbau | Element | Bewegung | Schrift | Farben |
|---|---|---|---|---|---|
| Cockpit | Werte rund um ein Instrument | Rundskala | dreht und rastet ein | Grotesk | Schwarz, Cyan |
| Chat | Nachrichten links und rechts | Verlauf | läuft nach oben | DM Sans | Hellblau |
| Editor | Codezeilen | Zeilennummern, Schreibmarke, Übersicht | tippen, markieren, löschen | JetBrains Mono | Violett, Gelb |
| Desktop | Fenster | Leiste und Mauszeiger | Fenster gehen auf und schrumpfen | Arimo | Türkis, Grau |
| Pixel | Level von der Seite | laufende Figur | die Welt rollt seitlich | Jersey (Pixel) | Gelborange, Pflaume |
| Anzeigetafel | Reihen aus Klappen | gelbes Schild mit Zähler | Klappen blättern | Archivo | Schwarz, Gelb |

**Gelernt**
- Pixelbilder rasten auf ganzen Bildpunkten ein. Eine Feder kriecht am Ende, das sah wie einzelne Rucke aus. `auslauf` in `pixel.js` bremst auf den letzten Punkten gleichmäßig ab und kommt wirklich an.
- Text und Zeichenfläche, die zusammen rollen, müssen ihre Lage aus demselben Wert im selben Bild bekommen (`rueck` in `pixel.js`).
- Tippen geht mit einer Schablone (`clip-path`) über dem fertigen Text. So verrutscht nichts und `check.py` sieht ganze Sätze statt einzelner Buchstaben.

**Geprüft (nur in der Cloud, 24.12.2026)**
- `check.py` auf den vier Beispielen: 0 Fehler, 0 Warnungen.
- `snap.py` (vor, zurück, schnell) auf Test-Decks mit allen 20 Folienarten. Funde behoben und Stichproben der betroffenen Folien nachgeprüft: Welt ruckte beim Anhalten (Pixel), Schreibmarke startete und stoppte zu hart (Editor).
- Bei Pixel bleiben Meldungen, wenn die Figur von Laufen auf Stehen wechselt oder nach einem Sprung landet. Das ist ein Bildwechsel wie in einem echten Spiel und gewollt.
- Safari-Engine (WebKitGTK): je zwei bis drei Folienwechsel mit allen Klicks, kein Sprung außer den Figurenbildern.
- Endzustand aller Beispielfolien auf Deutsch und Englisch und die Referentenansicht angesehen.

**Nicht geprüft**
- Echtes iPad und Fernseher, vor allem ob Pixel (die ganze Welt rollt) und Anzeigetafel (bis zu 200 Klappen gleichzeitig) dort flüssig laufen.
- Sehr lange Texte in Anzeigetafel: Sie passen nur klein auf die Klappen, darum kurz halten.

### Phase 3d: Vorlagen beruhigen, „Technologie“ (Auftrag vom 24.12.2026)
In den Vorlagen ist insgesamt zu viel los (Farben, Kontrast, großer Text, Objekte, Bewegung). Jede muss in einem normalen Referat funktionieren: krass, aber edel und aufgeräumt.

**Ruhe-Regeln (Standard für Vorlagen, keine Sperre in der Engine)**
- Farben: ruhiger Grund, eine Akzentfarbe auf kleinen Flächen. Nichts Knalliges über die ganze Folie, keine zwei grellen Farben nebeneinander.
- Kontrast: Text auch auf schwachem Beamer lesbar, alles andere zurückhaltend. Keine dicken Umrandungen, keine harten Schlagschatten.
- Text: nur EIN großes Element pro Folie, höchstens 3 Schriftgrößen, normale Schnitte, nichts schräg.
- Objekte: ein Hauptelement, sonst höchstens ein kleines Detail. Keine Muster hinter Text.
- Platz: rund ein Drittel frei, klare Ränder, gemeinsame Kanten.
- Bewegung: pro Klick eine Sache, kurz und weich, danach Stillstand. Text tippt, fliegt und wackelt nicht.
- Überschrift plus 3 bis 5 Stichpunkte müssen passen, auch lange Wörter. Prüfen mit `python engine/testdeck_designs.py --voll NAME`.

**Dazu**
- Höchstens 2 Vorlagen pro Kategorie dürfen wild sein, Label „Show“ in der Galerie (`"show": true` in `galerie.json`). Beruhigt behält jede ihre Idee. **Ausnahme (Musab, 24.12., 17:20): „Laut & Plakativ“ bleibt komplett laut und behält den Namen.**
- **3D-Objekte sind nie „zu viel“** (Musab, 24.12.): Bei Vitrine und Einzelteile höchstens Text und Kontrast verbessern.
- „Raus“ heißt nur raus aus der Galerie. Kein Code und kein Beispiel-Deck wird gelöscht. In Skill und `docs/DESIGNS.md` stehen sie unter „Nur auf Wunsch“, Claude schlägt sie nie von selbst vor. Am Ende prüfen: `"design": "pixel"` baut und läuft.
- Die laute Fassung bleibt über `"wild": true` im Deck erreichbar (Klasse `wild` an `<html>`, CSS `:root:where(.wild)`, im Code `spec.wild`). Keine doppelten Dateien.
- Technologie: Netz, Neuronales Netz 3D, Schichten, Jarvis (aus `cockpit`), Leiterbahn, Tech Hell. Wenige Knoten, gedämpft, Netz nie voll hinter Text, mindestens 2 hell, 3 von 5 Punkten verschieden.
- Reihenfolge: a) Tabelle und Standbilder, OK abwarten. b) Technologie und die 3 Vorlagen fertig, Stopp für iPad-Test. c) nach Go der Rest, höchstens zwei Kategorien pro Runde.

**Liste (freigegeben am 24.12.2026)**
- passt, nur Kleinigkeiten: klartext (Überschrift verschwindet bei 5 Punkten), gliederung, punkt (roter Kreis kleiner), magazin (Titel nicht über die Farbkante), tafel, buch (Text bei 5 Punkten größer), fenster
- Show: schwarm, wellen, pinnwand (Text auf den Zetteln größer)
- bleibt laut: plakat, comic, laufband, schlagzeile, siebdruck, schwerkraft
- nur auf Wunsch: chat, editor, desktop, pixel, anzeigetafel
- fertig in Schritt b: netz, netz3d, schichten, cockpit (heißt in der Galerie „Leuchtring“), leiterbahn, techhell, papierschnitt
- fertig in Schritt c, Runde 1 (Schlicht, Bewegte Formen): tageslicht, nachtlicht, kacheln, trennlinie, faden, tropfen (alle mit `"wild": true` für die laute Fassung), dazu die Kleinigkeiten bei klartext, gliederung, punkt, magazin und lesbarer gesagter Text bei schwarm, wellen
- fertig in Schritt c, Runde 2 (Papier & Handgemacht, Kamera & Raum):
  - ruhig als Standard, laut mit `"wild": true`: aquarell (ein blauer Fleck neben dem Text), faltplan (weißes Blatt, Gelb nur als Streifen, keine Falze hinter Text), karte (blass, Text ohne Kästen auf weichem Schleier oder Blatt, nur der Weg zum aktuellen Ort), tiefenfahrt (kleinere Schrift, keine Partikel, feines Lot)
  - vitrine: höchstens drei Texte am Modell, ab vier eine Liste daneben; einzelteile: kleinere Schrift, besserer Kontrast; 3D unverändert. Beide ohne laute Fassung
  - tafel, fenster: nur Kontrast; buch: Text bei 5 Punkten größer; pinnwand: größere Zettel und Schrift
- Gilt für alle aus Schritt c: Gesagte Stichpunkte sind auf hellem Grund zu blass (gemessen 1,8:1 bis 2,4:1), Ziel mindestens 4,5:1.

**Stand im Code nach Schritt b**
- `DESIGN.grund()` in `design.js` liefert ruhige Folienvorlagen für Designs, deren Element neben dem Text steht. Schritt c kann sie mitbenutzen.
- `"wild"`: laut auf Wunsch bei papierschnitt, cockpit, tageslicht, nachtlicht, kacheln, trennlinie, faden, tropfen, aquarell, faltplan, karte und tiefenfahrt, ruhig auf Wunsch (`false`) bei comic und schwerkraft.
- Behoben: `fit()` in `design.js` lief endlos, wenn die größte Schrift Kommastellen hatte. Laufband blieb dadurch bei 5 Stichpunkten hängen (steckt in jeder IPA von builds\2026-12-24-4 und -5).
- `DESIGN.balken()` in `design.js`: Balken wechseln Platz, Länge und Farbe weich, auch von Diagramm zu Diagramm und beim Verlassen der Folie.

**Geprüft (Schritt b, Cloud)**
- `check.py` auf den 6 Technologie-Beispielen und Papierschnitt: 0 Fehler, 0 Warnungen.
- `snap.py` über alle 20 Folienarten der 6 Technologie-Vorlagen. Funde behoben (Farbsprung bei Diagrammen, Signalweg beim Vergleich in Schichten, Kontakte in Leiterbahn), die betroffenen Folien nachgeprüft. Stichproben: Comic, Schwerkraft, Laufband, Klartext, Kacheln, Faden, laute Fassung von Cockpit und Papierschnitt.
- Volle Folie mit 5 Stichpunkten als Standbild, Kontrast gerechnet: gesagter Text mindestens 4,6:1.
- Safari-Engine: je 1 bis 3 Folienwechsel, Referentenansicht von vier Vorlagen.
- `"design": "pixel"` baut und läuft, die Meldungen dort sind dieselben wie in PR 20.

**Nicht geprüft:** echtes iPad und Fernseher. Offen ist vor allem, ob Netz 3D dort flüssig dreht und ob die feinen Linien auf einem schwachen Beamer zu sehen sind.

**Geprüft (Schritt c, Runde 1, Cloud)**
- `check.py` auf den 12 Beispielen von Schlicht und Bewegte Formen: 0 Fehler, 0 Warnungen.
- `snap.py` über alle 20 Folienarten von tageslicht, nachtlicht, klartext, kacheln, trennlinie, faden, tropfen. Stichproben: gliederung, punkt, magazin, schwarm, wellen und die laute Fassung der sechs beruhigten.
- Kontrast jedes Textes auf jeder Folie und bei jedem Klick gerechnet: mindestens 4,5:1 (eine Ausnahme: Bildtitel bei schwarm mit 4,47:1).
- Safari-Engine: je 1 bis 3 Folienwechsel der sieben Vorlagen. Fund behoben: Bei Faden rückte die Strichstärke am Ende in einer sichtbaren Stufe.
- Volle Folie mit 5 Stichpunkten, Referentenansicht (4 Vorlagen), `"design": "pixel"` baut und läuft.
- Nebenbei behoben: Quellenfolie von Trennlinie zeigte die Zeile „Alle Links abgerufen am …“ nicht. `previews.py` wartet jetzt, bis alle Bilder der Übersicht geladen sind.

**Nicht geprüft (Runde 1):** echtes iPad und Fernseher.

**Geprüft (Schritt c, Runde 2, Cloud)**
- `check.py` auf den zehn Beispielen beider Kategorien und demo-pixel: 0 Fehler, 0 Warnungen. Funde vorher behoben: Quellen zu klein (Pinnwand, Vitrine), Text zu nah am Rand (Fenster).
- `snap.py` über alle 20 Folienarten von aquarell, faltplan, karte, tiefenfahrt. Stichproben mit 2 bis 3 Folien: buch, tafel, fenster, pinnwand, vitrine, einzelteile und die laute Fassung der vier beruhigten. Funde behoben und nachgeprüft: Schatten sprang bei Faltplan (Folie 16 zurück), Text verschwand bei Tiefenfahrt mit einem Ruck (Folien 2 und 4 zurück).
- Angesehen und so gelassen, 2 Fehlermeldungen: Karte Diagramm (die Prozentzahl zählt hoch, gewollt), Tafel Folie 13 beim sehr schnellen Durchklicken (der Schwamm wischt schnell zurück und deckt die Schrift in einem Zug auf; an dieser Bewegung wurde nichts geändert). Dazu 4 Warnungen „ohne weichen Anfang“: 3 Kamerafahrten der Karte, 1 Wischen der Tafel, beide Bewegungen wie vorher.
- Kontrast jedes Textes auf jeder Folie und bei jedem Klick gerechnet: mindestens 4,5:1.
- Safari-Engine: Stichproben bei karte, tiefenfahrt, aquarell, faltplan, vitrine. Drei Meldungen, alle ein Nachrücken um 1 Pixel am Ende, mit bloßem Auge nicht zu sehen.
- Volle Folie mit 5 Stichpunkten bei allen zehn, Referentenansicht (4 Vorlagen), `"design": "pixel"` baut und läuft.

**Nicht geprüft (Runde 2):** echtes iPad und Fernseher.

### Phase 3c, Rest: Zoom und Museum (25.12.2026)
- `museum`: Raum, Boden und Licht zeichnet die Ebene, alles an der Wand ist HTML und wird mit derselben Kamera verzerrt (`matrix3d`). `img` geht auch auf Titel, Text, Zahl, Satz und Zitat.
- `zoom`: Die nächste Folie steckt als Feld in der jetzigen. Bei einem Anteil ist die Fläche des Feldes der Wert.
- Beide sind von sich aus ruhig, `"wild": true` macht sie farbig. 42 Designs, 37 in der Galerie, Kamera & Raum hat jetzt 7.
- Neu in `engine/design.js`: `kette()`. Folien liegen auf Plätzen nebeneinander, auch beim Sprung von Folie 2 zu Folie 9. Eine Folie, die übersprungen wird, bevor sie zu sehen war, bekommt trotzdem ihren Platz.

**Geprüft (Cloud)**
- `check.py` auf beiden Beispielen: 0 Fehler, 0 Warnungen.
- `snap.py` über alle 20 Folienarten beider Vorlagen (vor, zurück, schnell): 0 Fehler, 0 Warnungen. Nach der letzten Änderung an Zoom (Plätze nach einem Sprung) die Folien 2, 3 und 5 noch einmal.
- Kontrast jedes Textes auf jeder Folie und bei jedem Klick: mindestens 4,5:1. Laute Fassung: Zoom ebenso, beim Museum zuletzt zwei kleine Zeilen auf der Quellenfolie knapp darunter, Farbe danach aufgehellt, nicht noch einmal gerechnet.
- Safari-Engine: Museum Folien 1, 2, 3 und 6, Zoom Folien 2 bis 5, dazu schnelles Klicken. Keine Sprünge.
- Schnelles Durchklicken und Sprünge über die Übersicht (Folie 1 zu 8, zu 3, zu 4) angesehen, Referentenansicht beider angesehen.

**Nicht geprüft:** echtes iPad und Fernseher. Offen ist vor allem, ob die Drehung im Museum auf dem großen Bild angenehm ist und auf dem iPad flüssig läuft.

### Phase 4: Interaktive 3D-Modelle (25.12.2026)
**Musabs Auftrag (überholt den ursprünglichen Plan mit festen Modellen):** Zu jedem Thema soll das passende 3D-Modell mit der Präsentation gebaut oder geladen werden, interaktiv oder nicht. Sein Beispiel: Vektorraum als Kugel, daneben Wörter eingeben, Wasserflasche liegt nah an Thermoskanne und weit weg von Fußballtrikot. „Bau alle 3“ (Erklärmodelle, Technik mit Innenleben, Organisches aus Dateien), Wort-Eingabe live im Vortrag.

**Gebaut**
- `engine/bau.js`, **3D-Baukasten:** `models` im Deck beschreibt Teile (17 Formen, 8 Materialien) oder nennt ein Erklärmodell (Vektorraum, neuronales Netz, Molekül) oder eine Datei. Befehle pro Klick: `explode`, `cut`, `hl`, `show`, `focus`, `labels`, `flow`, `words`. Beschreibung in `docs/JSON.md`, Technik in `docs/ENGINE.md`.
- Design `modell` (Kamera & Raum, jetzt 43 Designs, 38 in der Galerie). Nur eine neue Vorlage statt zwei: Der Baukasten geht in jedem Deck mit `model`.
- `lib:herz`: 15 Teile mit echtem Innenleben aus BodyParts3D 4.0 (CC BY 4.0, Quelle setzt die Engine selbst), gebaut mit `engine/herz.py`. `lib:microscope` hat benannte Teile für den Baukasten.
- Wortlisten Deutsch (30.564 Wörter) und Englisch (25.020), `engine/worte.py`, CC0. Nur in Decks mit Vektorraum eingebettet (rund 2 MB).
- Referentenansicht: Knopf „Wörter eingeben“ auf Folien mit Vektorraum. App und Partner-Server reichen die Wörter weiter (`live`).

**Entscheidungen**
- Organisches wird nie aus Körpern nachgebaut, immer Datei. Technisches, Schichten und Erklärmodelle baut der Baukasten.
- Die Zahlen im Vektorraum kommen aus echten Wortvektoren (gespeichert sind 64 von 300 Werten pro Wort, also leicht vereinfacht). Die Lage auf der Kugel ist nur angenähert: So viele Richtungen passen nicht verlustfrei auf eine Kugel. So auch im Vortrag sagen.

**Geprüft (Cloud, 25.12.2026)**
- `check.py` auf demo-modell, demo-einzelteile, demo-vitrine, demo-tiefenfahrt, punkte, sternbild: 0 Fehler, 0 Warnungen.
- `snap.py` (vor, zurück, schnell) auf demo-modell, demo-einzelteile, demo-vitrine, demo-tiefenfahrt: 0 Fehler. 3 Warnungen „ohne weichen Anfang“ bei demo-modell (Folie 3 und 4, erste 40 ms): angesehen, das Modell beschleunigt weich, die feinen Streifen der Wicklung ändern sich nur schon bei wenigen Pixeln stark.
- Härtetest mit acht Modellen, die nicht im Beispiel stehen (Vulkan, Motor, Zahnräder, Umlaufbahnen, Zelle, Erdschichten, Wasser, Mikroskop). Gefunden und behoben: Rohre, Teilstücke und Gelände ohne Schnittfläche, `cut: 0.5` traf nicht die Mitte, breite Modelle ragten aus dem Bild, Flackern bei Schichten in einer Ebene, doppeltes Pendeln beim Modellwechsel (kleiner Sprung am Ende), Linien quer durch das Modell, dunkles Metall.
- `motion.py` auf demo-modell: 15 Übergänge, 0 Fehler, 0 Warnungen.
- Safari-Engine (WebKitGTK): 12 Klicks in demo-modell (Schnitt, Zerlegen, Herz, Wörter, Netz), kein Sprung.
- Live-Eingabe zwischen Publikums- und Referentenansicht im Browser: Hinzufügen, Vorschläge, unbekanntes Wort, später geöffnete Ansicht, Zurücksetzen.
- Skill-ZIP entpackt und das Beispiel daraus gebaut (Herz fehlt dort wie alle Modelle, die App setzt es beim Import ein).

**Nicht geprüft:** echtes iPad und Fernseher. Offen ist vor allem, ob das Herz flüssig läuft, ob die Eingabe mit der iPad-Tastatur neben dem Fernseher klappt und ob der Partner-Link die Wörter richtig weitergibt.

### Phase 5: Skill anpassen, zwei Test-Präsentationen (25.12.2026)
**Skill**
- Weg vom Thema zum Design: Steckbrief (Kern, Form, Material, Rahmen), dann drei Kandidaten aus mindestens zwei Kategorien, dann eins mit Begründung im Feld `concept`. Tabelle „Form der Informationen → Design → 3D“ in `docs/DESIGNS.md`.
- 3D nur, wenn ohne Modell ein Stück Erklärung fehlt. Damit `docs/DESIGN.md` und Skill sich nicht mehr widersprechen, heißt es dort jetzt „durchgehendes Element“ statt „Leitobjekt“.
- `engine/wahl.py` zeigt, was die letzten Präsentationen benutzt haben, und meldet Wiederholungen.
- `engine/pruefen.py NAME` macht alle Prüfungen in einem Lauf. `check.py` sucht dabei nach den Ursachen der Fehler aus Phase 1 (CSS-Übergänge, CSS-Animationen, große ungekörnte Verläufe).
- Neu nach dem Testbau: Zählungen und Zuständigkeiten gezielt auf die letzte Änderung prüfen. „7 von 16 Ländern“ stand in zwei Quellen von 2026 und war trotzdem überholt (Nordrhein-Westfalen hat am 17.12.2025 beschlossen).

**Zwei Test-Präsentationen** (Themen von Claude gewählt, Musab hatte keine genannt)
| | Kernreaktor (Physik) | Wählen ab 16? (Politik) |
|---|---|---|
| Design | `modell`, dunkel, 3D trägt alles | `trennlinie`, hell, ohne 3D |
| Element | der Druckbehälter: zu, aufgeschnitten, hinein bis zum Urankern, zurück zum Kraftwerk, wieder zu | die Kante ist die Altersgrenze: Sie wandert, teilt, kippt und bleibt am Ende offen |
| Umfang | 11 Folien und Quellen, 1.051 Wörter | 13 Folien und Quellen, 879 Wörter |

**Beim Testbau gefunden und allgemein behoben**
- `modell`: Diagramme zeigten keine Balken, Anteile keine Linie, auf der Quellenfolie lag das Modell über der zweiten Spalte.
- `trennlinie`: Quellenzeile lief durch die Kante (`big`, `compare`), Quellen in zwei Spalten waren mit 19 px zu klein, kurze Köpfe bei `cards` sind jetzt groß.
- Alle JSON-Decks: Zahl und Einheit („75 %“, „326 °C“) brechen nicht mehr auseinander.
- `motion.py` hielt abgeschnittenen Text für sichtbar und meldete bei `trennlinie` 60 falsche Fehler. `bogen.py --fertig` zeigt auch 3D-Decks in rund einer Minute.
- PDF für die Lehrkraft (Chrome, Edge): Bei den hinteren Folien fehlte der Hintergrund, bei dunklen Designs waren sie dadurch unlesbar. Zeichenflächen werden jetzt als fertiges Bild gedruckt, und `check.py --pdf` rechnet sie doppelt so fein. PDFs aus älteren Präsentationen mit dunklem Design lohnt es sich neu zu machen.

**Geprüft (Cloud, 25.12.2026)**
- `check.py`: Wählen ab 16? 25 Zustände, 0 Fehler. Kernreaktor 27 Zustände, 0 Fehler. Ältere Decks mit demselben Code (libyen, vorlagen, demo-klartext, demo-trennlinie, demo-modell): 0 Fehler.
- `motion.py` vor und zurück: Kernreaktor 52 Übergänge, Wählen ab 16? 48 Übergänge, je 0 Fehler.
- `snap.py` (vor, zurück, schnell): Wählen ab 16? alle 15 Folien, 0 Funde. Kernreaktor alle 13 Folien, 0 Funde.
- Safari-Engine: je ein Übergang (Kante, Balken neben dem Modell), sauber.
- Beide Decks aus der entpackten Skill-ZIP gebaut, Ergebnis gleich.
- Alle Zahlen und Zitate gegen die Quellen, Tabellen in `handouts/NAME-faktencheck.md` (nur lokal und in den Projektdateien).

**Nicht geprüft:** echtes iPad und Fernseher. Der Skill wurde nur in dieser Sitzung benutzt, nicht frisch auf claude.ai.

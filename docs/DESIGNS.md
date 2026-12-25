# Designs: 43 Bauweisen für eine Präsentation (38 in der Galerie, 5 nur auf Wunsch)

Ein **Design** bestimmt, wie eine Präsentation gebaut ist: wo Text steht, was sich bewegt, wie eine Folie zur nächsten wird und welches Element sich durch alles zieht. Ein **Style** (`KATALOG.md`, Abschnitt 3) ändert nur Farben und Schrift beim klassischen Aufbau. Die Galerie der App zeigt nur noch Designs.

```json
{ "format": "stagelo-deck/1", "title": "…", "design": "plakat", "style": "hud", "slides": [ … ] }
```

- `design` wählt die Bauweise. `style` ist dazu optional und liefert dann nur noch seine Farben (`colors` geht weiterhin). Ohne `style` hat jedes Design eigene, darauf abgestimmte Farben: das ist meist die beste Wahl.
- Die Folien haben dieselben Vorlagen und Felder wie immer (`JSON.md`, „Vorlagen“). Man kann ein Deck umstellen, ohne den Text anzufassen.
- Dieselbe Vorlage sieht beim zweiten Mal anders aus als beim ersten. Vorlagen trotzdem abwechseln.
- `object`, `dots`, `line`, `shapes`, `road`, `field` und `place` gehören zum klassischen Aufbau. Designs bringen ihr Element selbst mit und lesen davon nur, was unten steht.

## Vom Thema zum Design

Nicht vom Aussehen ausgehen („was sieht gut aus?“), sondern vom Inhalt: **Welche Form haben die Informationen?** Das Design ist richtig, wenn sein Element diese Form zeigt. Erst die Zeile suchen, die den Kern des Vortrags trifft, nicht nur eine einzelne Folie.

| Der Kern des Vortrags ist … | zuerst ansehen | auch möglich | 3D |
|---|---|---|---|
| ein Gegenstand mit Innenleben, Schichten, „wie funktioniert …“ | `modell` | `einzelteile`, `tiefenfahrt`, `leiterbahn` | trägt alles: für das Thema bauen |
| ein Gegenstand von außen: Fund, Kunstwerk, Gerät, Erfindung | `vitrine` | `museum`, `magazin` | trägt alles: Bibliothek oder `.glb` |
| ein unsichtbares Prinzip: Molekül, Vektorraum, neuronales Netz | `modell` | `schichten`, `netz3d`, `schwarm` | trägt alles, wenn es ein Erklärmodell gibt |
| Orte, Wege, Ausbreitung | `karte` | `faltplan`, `fenster`, klassisch mit `earth` | nur, wenn der Globus selbst etwas zeigt |
| Größenordnungen, Ursache hinter der Ursache | `zoom` | `tiefenfahrt`, `papierschnitt` | höchstens einmal |
| Tiefe oder Rückblick: Meer, Boden, Ausgrabung, Vorgeschichte | `tiefenfahrt` | `zoom`, `buch` | einmal als Fundstück |
| zwei Seiten: Streitfrage, vorher und nachher, Vergleich | `trennlinie` | `tropfen`, `techhell`, `klartext` | nein |
| Anteile, Umfragen, Mengen | `kacheln` | `tropfen`, `techhell`, `schwarm` (Show) | nein |
| ein Verlauf über Jahre, eine Entwicklung | `faden` | `tageslicht`, `buch`, `karte` | nein |
| ein Leben, eine Person | `buch` | `faden`, `magazin`, `museum`, `pinnwand` (Show) | höchstens einmal |
| ein Ablauf in festen Schritten | `faltplan` | `leiterbahn`, `schichten`, `tafel` | höchstens einmal |
| Zusammenhänge, Akteure, Abhängigkeiten | `netz` | `netz3d`, `pinnwand` (Show), `gliederung` | nein |
| eine Herleitung, eine Rechnung | `tafel` | `techhell`, `klartext` | nein |
| ein Text: Gedicht, Rede, Roman | `nachtlicht` | `buch`, `magazin`, `punkt` | nein |
| Bilder: Reportage, Epoche, Kunst | `fenster` | `museum`, `magazin`, `aquarell` | nein |
| Natur, Wasser, Klima, Landschaft | `aquarell` | `tageslicht`, `tropfen`, `papierschnitt` | nur mit eigenem Aufbau zum Zeigen |
| Gefühle, Gesundheit, Erziehung | `tageslicht` | `papierschnitt`, `tropfen`, `klartext` | nein |
| Begriffe und Argumente: Recht, Ethik, Politik | `klartext` | `gliederung`, `punkt`, `trennlinie` | nein |
| Klang, Schwingung, Energie | `wellen` (Show, hier passt es) | `cockpit`, `techhell` | nein |

„Zuerst ansehen“ ist ein Startpunkt, kein Automatismus. So wird entschieden:

1. **Drei Kandidaten** aufschreiben, aus mindestens zwei Kategorien.
2. **Aussortieren**, was an einer dieser Fragen scheitert:
   - Zeigt das Element den Inhalt, oder bewegt es sich nur daneben? Satz ergänzen: „Der Faden (die Kante, das Feld …) **ist** hier …“
   - Ist das Material da, das in der Spalte „Braucht“ steht (Fotos, Orte, Modell, Zahlen)?
   - Passt es zu Raum und Anlass? Heller Raum mit schwachem Beamer: kein `nachtlicht`, `netz3d`, `cockpit`, `leiterbahn`, `modell` ohne Not. Ernstes Thema: nichts Verspieltes.
   - War es bei einer der letzten Präsentationen schon dran? (`python engine/wahl.py`) Dann nur, wenn kein anderer Kandidat ähnlich gut passt.
3. Bleiben zwei gleich gute, das nehmen, auf das man **nicht** als Erstes gekommen wäre. Der erste Einfall ist fast immer der, den jede Präsentation zu dem Thema hat.

**3D ist eine eigene Entscheidung**, unabhängig vom Design:

| | wann | wie |
|---|---|---|
| **3D trägt alles** | Man versteht das Thema besser, wenn man den Gegenstand sieht, dreht, aufschneidet oder zerlegt, und das auf mindestens jeder zweiten Folie | `modell`, `vitrine`, `einzelteile` |
| **3D einmal** | Ein einziger Moment braucht den Gegenstand | `tiefenfahrt` mit `obj` auf einer Folie |
| **kein 3D** | Alles andere, also die meisten Themen: Zahlen, Argumente, Texte, Verläufe, Zusammenhänge | jedes andere Design |

Gegenprobe: Würde ohne das Modell ein Stück Erklärung fehlen? Wenn nur etwas Hübsches fehlt, kein 3D. Ein Megafon bei „Demokratie“ oder eine Glühbirne bei „Ideen“ ist Deko.

## Alle Designs

Die Kategorien sind dieselben wie in der Galerie der App und nach Aussehen sortiert, nicht nach Thema. Designs einer Kategorie sind Geschwister: gleiche Grundidee, aber eigener Aufbau, eigene Schrift und eigene Bewegung.

| Kategorie | `design` | Element, das sich durchzieht | Bewegung | Übergang | Passt zu | Braucht |
|---|---|---|---|---|---|---|
| Schlicht | `klartext` | ein kurzer Strich, der auf die aktuelle Zeile zeigt | ruhig, Zeilen rücken nach oben, solange die Überschrift im Bild bleibt | die Spalte schiebt weiter, der Strich rückt mit | jedes Thema, Referat, Verteidigung | nichts |
| Schlicht | `gliederung` | die Kapitelliste links mit grüner Marke | ruhig wie beim Lesen | bei jedem Kapitel wird die Liste groß | GFS, Facharbeit, längeres Referat | mindestens zwei Kapitel |
| Schlicht | `punkt` | ein roter Punkt, sonst fast nichts: ein Satz in der Mitte | der Punkt wächst, teilt sich, wird Schlusspunkt | Gesagtes schrumpft zu kleinen Punkten | kurzer Vortrag, wenige klare Aussagen | sehr kurze Texte |
| Schlicht | `tageslicht` | eine Sonne, die vom Morgen bis zum Abend wandert | weich und langsam | Himmel und Hügel ändern ihre Farbe, die Sonne zieht weiter | Gesundheit, Psychologie, Umwelt, Ethik, Vorstellung, jüngeres Publikum | nichts |
| Schlicht | `magazin` | eine Spalte aus Foto oder Farbe über die volle Höhe | wie ein Vorhang: eine Kante fährt vor, die andere folgt | die Spalte wechselt Breite und Platz | Kunst, Mode, Film, Architektur, Literatur, Porträts | gut: 2–4 schöne Fotos |
| Schlicht | `nachtlicht` | Zeilen im Dunkeln, das Wort ist die Hauptsache | nichts bewegt sich, Worte werden hell | der Text geht aus und der nächste geht an | Gedicht, Rede, ernste Themen, Musik, Astronomie | dunkler Raum oder starker Beamer |
| Bewegte Formen | `schwarm` | immer dieselben 1500 Punkte, mal in der Mitte, mal neben dem Text | organisch, fließend | Punkte fliegen und werden zum nächsten Bild | Menschen, Mengen, Statistik, Zellen, Netzwerke | nichts (gut: Zahlen, 1–2 Fotos) |
| Bewegte Formen | `kacheln` | 100 Kacheln | bauen sich um | jede Kachel wandert an ihren neuen Platz | Statistik, Umfragen, Wirtschaft, Mathe | Zahlen (Anteile, Balken, Mengen) |
| Bewegte Formen | `trennlinie` | die Kante zwischen zwei Flächen | schnell, hart, präzise | Kante kippt und dreht sich, Text verschwindet dahinter | Pro und Contra, vorher/nachher, Debatten, Anteile | nichts |
| Bewegte Formen | `faden` | ein einziger Faden ohne Ende | fließt wie mit dem Stift gezogen | derselbe Faden biegt sich zur nächsten Form | Zeitverlauf, Biografie, Zusammenhänge, Geschichte mit rotem Faden | nichts (gut: Zahlen über Jahre) |
| Bewegte Formen | `tropfen` | ein weicher Tropfen um den Gedanken, um den es gerade geht | fließt weiter, teilt sich, verschmilzt | Tropfen fließen zur nächsten Aufteilung | Biologie, Wasser, Ernährung, Gesundheit, Anteile | kurze Texte |
| Bewegte Formen | `wellen` | fünfzig Linien über die ganze Folie | schwingen, werden dick und wieder dünn | die Linien öffnen sich um den nächsten Text | Musik, Schall, Physik, Kunst, Meer, Energie | gut: Zahlen, 1 kontrastreiches Foto |
| Papier & Handgemacht | `tafel` | Kreide auf der Schultafel, Strichliste pro Folie | wird angeschrieben | ein Schwamm wischt in vier Bahnen | Unterricht, Mathe, Physik, Schritt für Schritt | nichts |
| Papier & Handgemacht | `buch` | ein Buch mit Lesebändchen | schwer, wie Papier | echte Seiten werden umgeblättert | Geschichte, Literatur, Biografie, Religion | nichts (gut: Bilder) |
| Papier & Handgemacht | `pinnwand` | eine Korkwand, der rote Faden von Nadel zu Nadel | von Hand: anpinnen, umdrehen, einkreisen | Kamera fährt über die Wand | Kriminalfälle, Biografien, Geschichte, Projekte, Zusammenhänge | gut: 2–4 Fotos |
| Papier & Handgemacht | `papierschnitt` | Bögen aus buntem Papier mit ausgeschnittenen Löchern | Löcher gehen weich auf und zu | der Bogen wird aufgeschnitten, darunter liegt der nächste | Umwelt, Kinder und Erziehung, Kunst, Märchen, Gesundheit, Vorstellung | kurze Texte |
| Papier & Handgemacht | `aquarell` | ein Fleck nasser blauer Farbe auf weißem Papier, auf jeder Folie an einer anderen Stelle | läuft aus und trocknet am Rand | alte Farbe wird ausgewaschen, neue läuft hinein | Natur, Wasser, Kunst, Reise, Biologie, Klima, Literatur | gut: 1–3 Fotos |
| Papier & Handgemacht | `faltplan` | ein großes gefaltetes Blatt in Weiß, ein schmaler gelber Streifen zeigt, worum es geht | Felder klappen an ihrer Kante auf | alles faltet sich zusammen, das Blatt wird umgedreht | Stadt, Verkehr, Anleitungen, Ablauf in Schritten, Projekte, Erdkunde | nichts |
| Kamera & Raum | `fenster` | ein Bildausschnitt, der sein Format wechselt | langsam wie im Film | Fenster schließt sich zum Spalt und öffnet sich neu | Orte, Reisen, Natur, Geschichte mit Fotos, Reportage | mindestens 4 gute Fotos oder Videos |
| Kamera & Raum | `karte` | eine echte, blasse Weltkarte mit roter Route zum aktuellen Ort | Kameraflug von Ort zu Ort | Blätter schieben sich vom Rand auf die Karte | Erdkunde, Reisen, Migration, Entdecker, Handel | Orte (`geo`) |
| Kamera & Raum | `tiefenfahrt` | ein Lot, an dem es nach unten geht | gleitende Fahrt | es gibt keine Folien, nur ein hohes Bild | Meer, Erde, Bergbau, Archäologie, Geschichte rückwärts, Psyche | eine Reihenfolge von oben nach unten |
| Kamera & Raum | `vitrine` | ein 3D-Modell auf dem Drehteller | Kameraflug | Kamera fliegt zur nächsten Ansicht | Geräte, Anatomie, Kunstwerke, Erfindungen, Funde | ein passendes Modell |
| Kamera & Raum | `einzelteile` | ein 3D-Modell, das sich in seine Teile zerlegt | Teile schweben auseinander und setzen sich wieder zusammen | ein Teil kommt groß nach vorn, der Rest verschwindet | Technik, Geräte, Aufbau und Funktion, Physik, Produkte | ein 3D-Modell aus mehreren Teilen |
| Kamera & Raum | `modell` | ein 3D-Modell, das für dieses Thema gebaut ist, ruhig auf Dunkelblau | wird aufgeschnitten, zerlegt, beschriftet, dreht sich leise | das Modell dreht sich auf eine neue Seite oder verwandelt sich ins nächste | Technik, Biologie, Medizin, Chemie, Erdkunde, KI, alles mit einem Innenleben | ein Modell aus dem 3D-Baukasten, eine Datei mit Teilen oder ein Erklärmodell |
| Kamera & Raum | `museum` | ein weicher Lichtkegel an der Wand eines hellen Ausstellungsraums | das Licht wandert zum aktuellen Punkt oder Rahmen | die Kamera dreht sich zur nächsten Wand | Kunst, Geschichte, Architektur, Literatur, Biografien | gut: 2–5 Bilder |
| Kamera & Raum | `zoom` | ein kleines Feld, in dem die nächste Folie steckt, darin die übernächste | ruhig, nur das Feld wächst bei Anteilen | die Kamera fährt in das Feld hinein, zurück wieder heraus | Größenordnungen, Ursachen Schicht für Schicht, Biologie, Physik, Technik | nichts |
| Laut & Plakativ | `plakat` | ein riesiges Wort oder eine Zahl | wuchtig, Buchstaben werden breit und schmal | Fahrt durch den Buchstaben | Thesen, Rekorde, Popkultur, Sport, kurze Vorträge | sehr wenig Text |
| Laut & Plakativ | `comic` | die Comicseite mit schrägen Panels | laut, schnell, federnd | die Seite schneidet sich neu zu | Medien, Kunst, lustige Themen, jüngeres Publikum | kurze Texte |
| Laut & Plakativ | `laufband` | schräge gelbe Bänder auf Schwarz, oben und unten läuft der Titel mit | schießt quer durchs Bild | die Bänder ziehen weiter und nehmen den Text mit | Sport, Musik, Protest, Stadt, Verkehr, Werbung | kurze Texte |
| Laut & Plakativ | `schlagzeile` | ein Stapel Titelseiten einer Boulevardzeitung | knallt drauf und federt kurz nach | die nächste Ausgabe fällt auf den Stapel | Medien, Politik, Skandale, Geschichte als Meldung, Fußball | gut: 1–3 Fotos |
| Laut & Plakativ | `siebdruck` | zwei Druckfarben auf Papier, wo sie sich treffen, entsteht die dritte | ein Rakel zieht erst Grün, dann Koralle übers Blatt | ein leerer Bogen fährt herein und wird bedruckt | Kunst, Musik, Protest, Umwelt, Mode, 60er und 70er | gut: 1–3 helle, kontrastreiche Fotos |
| Laut & Plakativ | `schwerkraft` | schwere Klötze auf einem Boden | fallen, schlagen auf, der Boden bebt | der Stapel fällt durch, der nächste kommt von oben | Physik, Bauen, Wirtschaft, Argumente aufbauen, Sport | kurze Texte |
| Technologie | `netz` | wenige Punkte und feine Linien neben dem Text, helles Blaugrau | eine Linie wächst zum nächsten Punkt | das Netz ordnet sich zur nächsten Form | Informatik, Netzwerke, Soziologie, Zusammenhänge, Biologie | nichts |
| Technologie | `netz3d` | ein räumliches Netz links, dunkel mit Bernstein | dreht sich sehr langsam, pro Klick leuchtet ein Knoten | die Kamera fährt ruhig zu einem anderen Knoten | KI, Gehirn, Internet, Weltall, Forschung, Zukunft | nichts |
| Technologie | `schichten` | ein neuronales Netz mit Ein- und Ausgabe, warmes Weiß mit Pflaume | pro Klick läuft ein Signal eine Schicht weiter | das Netz bekommt so viele Schichten, wie die Folie Punkte hat | KI, Informatik, Abläufe, Ursache und Folge | gut: 3–5 Punkte in fester Reihenfolge |
| Technologie | `cockpit` („Leuchtring“) | ein feiner Leuchtring auf Dunkel, der den Titel fasst | der helle Bogen zeigt auf die aktuelle Zeile oder misst | der Ring gleitet an seinen neuen Platz | Technik, KI, Raumfahrt, Autos, Energie, Physik | gut: Anteile |
| Technologie | `leiterbahn` | dünne Kupferbahnen aus einem Baustein, dunkles Grün | die Bahn wächst zum aktuellen Punkt | der Baustein rückt weiter, die Bahnen legen sich neu | Elektronik, Robotik, Energie, Physik, Maschinenbau | nichts |
| Technologie | `techhell` | weiß, feines Raster am Rand, eine blaue Zelle | die Zelle rückt pro Klick ein Feld weiter | die Zelle fährt an ihren neuen Platz | Uni, Informatik, Mathe, Wirtschaft, Statistik | nichts |

## Nur auf Wunsch

Diese fünf stehen nicht in der Galerie, laufen in Engine und App aber ganz normal (`"design": "pixel"`). **Claude schlägt sie nie von selbst vor**, auch nicht als Alternative. Benutzt werden sie nur, wenn jemand ausdrücklich so etwas will, zum Beispiel „mach es wie ein Videospiel“, „wie ein Chat“ oder „wie die Tafel am Bahnhof“.

| Kategorie | `design` | Element, das sich durchzieht | Bewegung | Übergang | Passt zu | Braucht |
|---|---|---|---|---|---|---|
| Nur auf Wunsch | `chat` | ein Chatverlauf, der nach oben läuft | Tipp-Punkte, dann springt die Blase auf | der Verlauf läuft einfach weiter | Social Media, Jugend, Meinungen, Interviews | Fragen und Antworten |
| Nur auf Wunsch | `editor` | eine Code-Datei mit Zeilennummern und Übersicht am Rand | eine Schreibmarke tippt jeden Text | alter Text wird markiert und gelöscht, der neue an seine Stelle getippt | Programmieren, Informatik, KI, Sprache, Logik | kurze Texte |
| Nur auf Wunsch | `desktop` | ein alter Computer mit Leiste und Mauszeiger | Fenster gehen auf, der Zeiger hakt ab | das Fenster schrumpft in seine Taste, das nächste geht aus einer neuen auf | Computergeschichte, Internet, Datenschutz, Neunziger, Büro | gut: 1–3 Fotos |
| Nur auf Wunsch | `pixel` | eine Pixelfigur, die durch ein Level läuft | rennt, springt, sammelt ein | die Welt rollt weiter, der Text rollt mit | Spiele, Informatik, Motivation, Schritte und Etappen | kurze Texte |
| Nur auf Wunsch | `anzeigetafel` | eine Klapptafel wie am Bahnhof | jeder Buchstabe blättert auf seinen Platz | alle Klappen werden leer und blättern neu | Reisen, Verkehr, Zeitgeschichte, Europa, Ablauf | sehr wenig Text |

**Laut statt ruhig.** `"wild": true` am Deck holt die laute Fassung zurück: `papierschnitt` (bunte Bögen), `cockpit` (großes Instrument), `tageslicht` (riesige Sonne, kräftige Farben), `nachtlicht` (ein großer Textblock), `kacheln` (violette Wand auf dem Titel, Streifen am Rand), `trennlinie` (Kante mitten durch Titel und Zahl), `faden` (gelber Grund, dicker Faden), `tropfen` (Koralle, jeder Punkt in einem Tropfen), `aquarell` (satte Farben, mehrere Flecken, Titel weiß auf dunkler Farbe), `faltplan` (gelbe Felder, Knicke durch jedes Feld), `karte` (kräftige Karte, Text auf Schildern), `tiefenfahrt` (große Schrift, Schwebteilchen, dickes Lot), `museum` (farbige Wände, Goldrahmen), `zoom` (jede Ebene eine kräftige Farbe). Umgekehrt macht `"wild": false` aus `comic` und `schwerkraft` eine ruhige Fassung. Bei allen anderen Designs ändert `wild` nichts. Kräftige eigene Farben gehen überall mit `colors` (`JSON.md`). Auch das nur, wenn es ausdrücklich gewünscht ist.

## Ruhe-Regeln

Sie sind der Standard für alle Vorlagen, keine Sperre: Wer es ausdrücklich wild will, bekommt es. Ausgenommen sind die Kategorie „Laut & Plakativ“ und die Vorlagen mit dem Label „Show“ (`schwarm`, `wellen`, `pinnwand`). Ein 3D-Modell als Hauptelement ist nie „zu viel“.

- **Farbe:** ruhiger Grund und eine Akzentfarbe auf kleinen Flächen. Keine knalligen Farben über die ganze Folie, keine zwei grellen nebeneinander.
- **Kontrast:** Text mindestens 4,5 : 1, auch Text, der schon gesagt ist. Flächen, Linien und Deko sind zurückhaltend. Keine dicken Umrandungen, keine harten Schlagschatten.
- **Text:** nur ein großes Element pro Folie, Überschrift oder Zahl. Höchstens drei Schriftgrößen, normale Schriftschnitte, nichts schräg.
- **Objekte:** ein Hauptelement, dazu höchstens ein kleines Detail. Was nichts erklärt, kommt weg. Keine Muster hinter Text.
- **Platz:** grob ein Drittel der Folie bleibt frei, klare Ränder, gemeinsame Kanten.
- **Bewegung:** pro Klick bewegt sich eine Sache, kurz und weich, danach steht das Bild. Text tippt, fliegt und wackelt nicht. Ausnahme: `netz3d` dreht sich sehr langsam weiter.
- **Normale Schultexte passen:** Überschrift plus drei bis fünf Stichpunkte, auch mit langen Wörtern.

Beispiele: `engine/decks/demo-NAME.json`. Alle haben nur Platzhalter-Text: Aufbau abschauen, Text und Zahlen nie übernehmen. Englische Fassung: `engine/galerie/en.json`.

## Was jedes Design zusätzlich versteht

**Die sechs aus „Schlicht“.** Regeln: viel freie Fläche, eine Schrift (magazin zwei), eine Akzentfarbe, ein Gedanke pro Klick, Älteres tritt zurück. Darum hier keine eigenen Farben, keine Effekte (`fx`) und höchstens ein Bild pro Folie.

**gliederung.** Kapitel kommen aus den `title`-Folien (ab der zweiten) oder aus `"chapter": "Aufbau"` an einer Folie. Zwei bis sechs Kapitel mit kurzen Namen.

**punkt.** Pro Klick steht nur ein Satz da, darum Punkte und Karten sehr kurz halten. Zahlen stehen im roten Punkt: `value` kurz, die Einheit darf dazu (`"−153 °C"`).

**tageslicht.** Der Tag läuft von selbst über alle Folien. Mindestens fünf Folien, sonst springt er zu schnell vom Morgen zum Abend.

**magazin.** `"img"` geht auch auf `title`, `text` und `number`: Dann zeigt die Spalte das Foto statt der Farbe. Hochkant-Fotos passen am besten.

**nachtlicht.** Kommendes ist noch ganz dunkel und wird beim Klicken Wort für Wort hell, Gesagtes glimmt nach. Auf schwachen Beamern in hellen Räumen ein helles Design nehmen.

**Echte Mengen im Vergleich (kacheln, faden, tropfen, wellen).** Steht in `compare` links und rechts am Anfang von `text` eine Zahl mit derselben Einheit (`"2 Millionen Tonnen"` und `"380 Millionen Tonnen"`), zeigt das Design die Mengen im echten Verhältnis: Kacheln, Waage, Kreisflächen, Balken. Sonst geht auch `"value": 380` an der Seite. Bei verschiedenen Einheiten bleibt es ein Vergleich mit Text.

**kacheln.** Anteile sind genau: 9 % = 9 von 100 Kacheln. In Diagrammen steht unten, wie viel eine Kachel ist. Kurze Zahlen (`"6,3"`, `"1.240"`) entstehen aus Kacheln, längere stehen als Text daneben.

**faden.** Zahlen werden vom Faden geschrieben (Ziffern, Komma, Punkt; die Einheit steht daneben). Ein Diagramm mit mindestens drei Balken, die alle Jahreszahlen heißen, wird zur Kurve, sonst zu Säulen. `cards` sind Schlaufen am Faden, gut für eine Reihenfolge.

**tropfen.** Anteile und Diagramme sind Kreisflächen: doppelter Wert = doppelte Fläche. Sehr kleine Werte bekommen ihre Zahl daneben.

**wellen.** Ein Anteil ist die Zahl der dicken Linien (eine Linie = 2 %). `big` macht die Folie schwarz, darum höchstens zweimal pro Vortrag. Fotos mit klaren Hell-Dunkel-Flächen wählen.

**tafel.** `cards` werden zur Gedankenkarte: Titel in der Mitte, höchstens acht Äste.

**buch.** Jede Folie ist eine Doppelseite: links Überschrift, Zahl oder Bild, rechts der Text. Die erste `title`-Folie ist der Einband.

**Die sechs aus „Technologie“.** Text steht immer auf freier Fläche, das Element daneben. Drei bis fünf Punkte wirken am besten, denn jeder Klick bewegt das Element einen Schritt. Keine Effekte (`fx`), höchstens ein Bild pro Folie.

**netz.** `cards` und `compare` hängen als Knoten an einer Linie, Säulen sind Stäbe mit Punkt. Kein Bezug zwischen den Linien und dem Inhalt behaupten: Sie zeigen nur den Fortschritt.

**schichten.** Pro Punkt eine Schicht, darum gut für Abläufe. Es ist ein Bild und kein echtes Modell: Wer über neuronale Netze vorträgt, prüft die Erklärung mit einer Quelle.

**cockpit („Leuchtring“).** Die Überschrift steht im Ring, darum kurz halten (bis etwa 30 Zeichen). Anteile füllen den Ring. Mit `"wild": true` kommt das große Instrument: Balken werden zu Ringen, `cards` drehen sich auf dem Rad nach vorn, Zahlen mit Einheit (`"2.160 km/h"`).

**techhell.** Ein Anteil ist genau: eine Zelle im Hunderterfeld = 1 %.

**karte.**
- Ort pro Folie: `"geo": "Rom"`, `"geo": "Brasilien"` (Land wird hervorgehoben) oder `"geo": {"name": "Mactan", "at": [123.97, 10.3]}` (Länge, Breite). Kennt die Karte einen Namen nicht, bricht der Bau mit Hinweis ab. `"zoom"` von 1 (Welt) bis 8 (Region).
- Die rote Route verbindet die Orte in der Reihenfolge der Folien und nimmt den kürzeren Weg um die Erde. Zu sehen ist nur der Weg zum aktuellen Ort, mit `"wild": true` die ganze bisherige Strecke. `"via": [[-20, 8], [-33, -9]]` führt sie über Zwischenpunkte (Seeweg statt quer übers Land). `"geo": "alle"` zeigt die ganze Strecke, gut für die letzte Folie.
- Orte gehen auch an `cards[]`, `left`/`right` und `bars[]`. Ein Diagramm, dessen Balken alle Ortsnamen haben, wird zu Kreisen auf der Karte.
- Ganz ohne Orte wandert die Karte nur ruhig mit. Dann lieber ein anderes Design.

**comic.** Jeder Klick füllt ein weiteres Panel. Zahlen explodieren, Zitate stehen in der Sprechblase. Überschriften kurz und laut.

**laufband.** Die Bänder oben und unten laufen nur während eines Klicks, danach stehen sie. Darauf steht der Titel der Präsentation, darum kurz halten. Bei `compare` und `question` ist immer nur ein Band gelb.

**schlagzeile.** Oben auf jeder Seite stehen der Titel der Präsentation als Zeitungsname und die Folie als Ausgabe (Nr. 3). Überschriften wie echte Schlagzeilen schreiben: kurz, mit Verb. Nichts übertreiben, was die Quelle nicht hergibt.

**siebdruck.** Fotos werden zu groben Punkten in zwei Farben. Kleine Details und Schrift im Bild gehen dabei verloren, klare Formen wirken am besten. Karten, Diagramme und technische Zeichnungen lieber in einem anderen Design zeigen.

**schwerkraft.** Punkte stapeln sich von unten nach oben: Der erste ist das Fundament, der letzte liegt oben. Die Antwort auf eine `question` landet auf der Frage. Ein Anteil sind 100 Würfel.

**chat.** Links schreibt die Gruppe (Überschriften, Fragen), rechts antwortet, wer vorträgt. `cards` mit `head` und `text` sind Nachrichten verschiedener Leute, `quote` ist eine Sprachnachricht, Anteile und Balken sind Umfragen. Nur echte Zitate echten Namen zuordnen.

**editor.** `compare` sieht aus wie zwei Fassungen einer Datei, links Minus, rechts Plus. Passt gut zu vorher und nachher. Überschriften stehen hinter `//`, Punkte in Anführungszeichen: selbst keine dazuschreiben.

**desktop.** Überschriften stehen in der Kopfzeile des Fensters, darum kurz halten. In der Leiste unten stehen die letzten sieben Folien. Bei `image` steht der Bildnachweis (`credit`) in der Kopfzeile. `cards` sind einzelne Fenster, 2 bis 4 wirken am besten.

**pixel.** Punkte sind Fundstücke, die die Figur einsammelt (gut: 2 bis 5). Karten stecken in Kisten, ein Anteil ist ein Energiebalken, Säulen sind Kistenstapel. Beim `quote` spricht eine Figur: Das wirkt verspielt, also nicht für ernste Zitate nehmen.

**anzeigetafel.** Alles steht in Großbuchstaben auf Klappen. Nur kurze Texte: Überschriften bis etwa 40 Zeichen, Punkte bis etwa 45. `cards` stehen untereinander wie Abfahrten, links das Stichwort (kurz, z. B. eine Uhrzeit oder Jahreszahl), rechts der Text. `fx` wirkt hier nicht.

**trennlinie.** Ein Anteil teilt die Fläche: `"value": "71 %"` = 71 % des Bildschirms. Mehrere Werte (`["20 %", "45 %"]`) schieben die Kante pro Klick, die Zahl steht immer auf der größeren Seite. `cards` mit kurzen Köpfen (höchstens 5 Zeichen: „14“, „1970“) zeigt sie groß auf der Kante, ideal für Altersgrenzen, Jahre und Mengen.

**schwarm.** `"dots": {"n": 1500}` am Deck ändert die Zahl der Punkte (höchstens 2600). Zahlen, Balken, Anteile und Fotos entstehen aus denselben Punkten.

**tiefenfahrt.** Am Deck `"depth": {"unit": " m", "world": "meer"}` (oder `"erde"`), pro Folie `"depth": 200`: die Zahl läuft beim Hinabfahren mit. Auch Text geht (`"depth": "Bronzezeit"`) und eine Liste mit einem Wert pro Klick. Ein 3D-Modell nur auf einer Folie: `"obj": {"src": "lib:shell"}`.

**vitrine.** Am Deck `"object": {"obj": "model", "state": {"src": "lib:microscope"}}`. Punkte und Karten zeigen auf ein Teil: `{"text": "Okular", "at": [0.4, 0.1]}` (0, 0 = links oben am Modell in der Grundansicht). Höchstens drei Punkte oder Karten hängen mit Linien am Modell. Ab vier stehen sie als Liste daneben, `at` wird dann nicht gebraucht. Eigene Ansicht pro Folie: `"obj": {"rotY": 90, "zoom": 2, "fx": 0, "fy": 0.3}`.

**einzelteile.** Am Deck `"object": {"obj": "model", "state": {"src": "lib:microscope"}}`.
- `"part"` an Punkt, Karte, Seite (`left`/`right`) oder Folie bestimmt, welches Teil zu sehen ist: `{"text": "Hier schaut man hinein", "part": "tubus"}`. Entweder ein Name oder eine Nummer (1 = größtes Teil). Ohne `part` kommt das nächste Teil dran.
- Namen hat bisher nur `lib:microscope`: `tubus`, `tisch`, `revolver`, `triebknopf`, `fuss`, `kondensor`, `spiegel`, `spiegelarm`. Für andere Modelle Nummern nehmen, sie nach dem ersten Bau ansehen (`bogen.py`) oder am Deck benennen: `"object": {…, "names": {"griff": 3}}`.
- Gut zerlegen lassen sich `microscope`, `multimeter`, `camera`, `compass`, `oillamp`, `gamepad` und `bulb`. `watch`, `laptop` und `circuit` gehen, haben aber viele winzige Teile. `"parts": 6` am `object` begrenzt die Zahl der Teile (Standard 8), kleine werden dann zusammengelegt.
- Die Teile sind die Teile des 3D-Modells, kein technischer Plan. Behauptungen über den Aufbau immer mit einer Quelle prüfen.

**modell.** Der Ort für den 3D-Baukasten (`JSON.md`): Unter `models` das passende Modell zum Thema bauen, `"object": {"obj": "model", "state": {"src": "bau:NAME"}}`, pro Klick ein Befehl in `obj`. Balken (`chart`) und Anteile (`"33 %"`, `meter`) zeichnet das Design links neben dem Modell, auf der Quellenfolie steht das Modell klein oben rechts.
- `stage` zeigt das Modell groß mit Überschrift (für Schnitt, Zerlegen, Beschriftung, Vektorraum). Sonst steht es rechts neben dem Text, bei `compare` über den beiden Seiten, bei `image` blendet es aus.
- Auf jeder neuen Folie steht das Modell wieder ganz und ohne Beschriftung da. Innerhalb einer Folie gilt jeder Klick zusätzlich zu den vorigen.
- Bei `text` zu jedem Punkt das Teil hervorheben, um das es geht: `"obj": [{"cut": 0.5, "hl": ["kathode"], "labels": ["kathode"]}, {"hl": ["anode"], "labels": ["anode"]}]`.
- Mehrere Modelle pro Deck gehen (`"obj": {"src": "bau:ANDERES"}`), zwei bis drei reichen.
- Unterschied zu `einzelteile` und `vitrine`: Die beiden zeigen fertige Scans von Gegenständen. `modell` nehmen, wenn man hineinschauen soll oder es den Gegenstand nicht als Datei gibt.

**museum.**
- `"img"` geht auch auf `title`, `text`, `quote`, `big` und `number`: Das Bild hängt dann gerahmt rechts neben dem Text, in seinem eigenen Seitenverhältnis. `image` macht es groß, mit `"fit": "full"` füllt es die Wand.
- `cards`: Alle Rahmen hängen schon, jeder Klick beleuchtet das nächste Blatt. Höchstens acht, ab fünf in zwei Reihen. Ein Anteil füllt ein gerahmtes Blatt von unten.
- Mit `"wild": true` farbige Wände und Goldrahmen wie in einer alten Gemäldegalerie.

**zoom.** Jede Folie hat von selbst einen anderen Ton (fünf der Reihe nach, hell bis dunkel), der Text passt sich an. Bei einem Anteil ist die Fläche des Feldes der Wert. Fotos sind schon vorher klein im Feld zu sehen, die Überraschung also nicht auf ein Foto setzen. Mit `"wild": true` kräftige Farben.

**plakat.** Überschriften so kurz wie möglich (ein bis drei Wörter), der Rest gehört in `sub`, `text` oder den Sprechtext. Ein Anteil füllt das Zeichen bis zu seiner Höhe.

**papierschnitt.** Jede Folie hat von selbst einen anderen Bogen (Petrol, Creme, helles Mint, Weiß, Mint der Reihe nach), der Text passt sich an. Mit `"wild": true` sind es kräftige Farben (Blau, Orange, Gelb). Säulen, Karten, Ringe und Fotos sind Ausschnitte. Höchstens sechs Karten, `chart` höchstens acht Säulen.

**aquarell.** Fotos bekommen einen Rand wie ausgelaufene Farbe, darum nichts Wichtiges an den Bildrand. Text steht neben dem Fleck auf dem Papier. Mit `"wild": true` stehen `title` und `big` weiß auf dunkler Farbe, dann `big` höchstens zweimal. Ein Diagramm hat höchstens sieben Balken.

**faltplan.** Jeder Punkt und jede Karte ist ein eigenes Feld, das aufklappt. Gut für Schritte in fester Reihenfolge. `question` mit `answer` klappt die Antwort auf. Höchstens acht Punkte, sechs Karten.

**pinnwand.** Fotos mit `credit`. `question` mit `answer` ist eine Karte, die umgedreht wird. Zum Schluss sieht man die ganze Wand.

**fenster.**
- `"img"` geht auf **jeder** Folie. Ohne `img` bleibt das Bild der vorigen Folie und das Fenster zeigt einen anderen Teil davon. `"at": [0.4, 0.3]` und `"zoom": 1.8` bestimmen den Ausschnitt.
- Karten und Vergleichsseiten können eigene Bilder haben: `{"head": "Geysir", "text": "…", "img": "FOTO"}`.
- `image` mit `points` ist eine Kamerafahrt im Bild: `"points": [{"text": "Hinten: der Wasserfall", "at": [0.43, 0.33], "zoom": 3}]`. Jeder Punkt ist ein Klick, sein Text läuft als Untertitel.
- Hochkant-Fotos bekommen von selbst ein hohes Fenster. Statt eines Fotos geht auch ein Video (`"media": {"MEER": "meer.mp4"}`), es läuft stumm in Schleife.
- Fotos mindestens 1600 Pixel breit, als JPEG unter etwa 500 KB.

## Neues Design bauen

`engine/design.js` erklärt im Kopf, was ein Design liefern muss (`setup`, `slide`, `end`, `layer`, `way`, `mount`). Ein Design = `engine/designs/NAME.js` (Code, dazu beliebige `NAME-*.js` mit Material) und `NAME.css` (erste Zeile `@style` mit Schriften, zweite Zeile Beschreibung mit „Passt zu:“). Es hält die Ruhe-Regeln ein. Steht das Element neben dem Text, liefert `DESIGN.grund({…})` alle Folienvorlagen fertig, das Design zeichnet dann nur noch sein Element (Vorbild: `netz.js`, `techhell.js`). Eingebettet wird nur das Design, das ein Deck benutzt. Die App bekommt alles über `build.py --player`.

Steht eine ganze Folie schräg, bekommt der gedrehte Kasten `data-schief`. Dann misst `check.py` Überlappungen gerade gerichtet (Beispiel `laufband.js`). Bewegungen mit eigenem `flow`-Kanal brauchen vor dem ersten Weglaufen einen Ruhewert, sonst springt ein Element, das rückwärts hereinkam und gleich wieder zurück soll (Beispiel `legen` in `schlagzeile.js`).

Prüfen: `python engine/testdeck_designs.py NAME` baut ein Deck mit jeder Vorlage in jeder Variante (`zz-d-NAME`), dann `build.py`, `bogen.py` (kleine Bilder) und `snap.py` (jedes Zwischenbild). In `engine/galerie/galerie.json` unter `designs` eintragen, dann `python engine/previews.py NAME`.

# Design: was eine Präsentation von mir ausmacht

Diese Regeln habe ich Claude Schritt für Schritt beigebracht. Sie gelten für jede Präsentation, egal welches Thema.

## Grundsatz
- **Die Folien ergänzen das Gesprochene, nicht umgekehrt.** So wenig Text wie möglich. Konzepte werden bildlich gezeigt.
- Man darf nie erkennen, dass eine KI die Präsentation gemacht hat. Keine Vorlagen-Optik.
- Claude trifft Design-Entscheidungen **selbst** und fragt mich nicht nach dem Stil. Aus einem Thema soll die bestmögliche Präsentation entstehen.

## Wirkung
- Angenehm fürs Auge, leicht zu folgen, nicht zu viel los. Keine grellen Farben (kein knallrotes Rot).
- Hintergrund und Farben frei wählbar: hell, dunkel oder farbig, auch mehr als zwei Farben. „Weiß mit 1–2 Farben“ war nur ein Beispiel für die gewünschte Ruhe, keine Regel.
- **Immer ein klarer Fokuspunkt** pro Moment: Worauf soll das Publikum gerade schauen?

## Animationen
- Lebendig, smooth und trotzdem simpel. Keine typischen PowerPoint-Effekte (einfach reinfliegen, einblenden von unten) und keine harten, plötzlichen Wechsel.
- **Nichts erscheint aus dem Nichts und nichts verschwindet ins Nichts.** Elemente stammen voneinander ab: Wenn aus 100 Punkten 20 werden, verschmelzen je 5 zu einem größeren. Wenn aus wenigen viele werden, teilen sie sich.
- Ein Element, das sich durch die ganze Präsentation zieht und sich verwandelt, wirkt wie eine durchgehende Folie.
- Tempo: Text baut sich in etwa einer halben Sekunde auf, Folienwechsel unter einer Sekunde. Lieber wenige, gute Bewegungen als viele.
- Formwechsel, Farbwechsel, Hervorheben und Rest zurücknehmen: Was schon besprochen ist, tritt zurück (wird blasser), das Neue steht vorn. Wo es passt: ruhige Dauerbewegung oder interaktive Elemente.
- Nicht ständig Bewegung. Bewegung hat einen Grund.

## Durchgehendes Element (in jeder Präsentation)
- **Jede Präsentation hat ein Element, das sich durch das Ganze zieht und sich dabei weiterentwickelt** (22.12.2026). Das kann ein 3D-Modell oder ein Bild sein, muss aber nicht: eine Linie, ein Punktenetz, eine Form, eine Zahl, eine Kamerafahrt gehen genauso. Auch innerhalb einer Präsentation wechselt der Folienaufbau.
- **Was es ist, entscheidet das Thema,** nicht die Gewohnheit. Nicht immer links Text und rechts ein Modell, nicht immer dasselbe Design.
- **3D-Modelle nur, wenn sie etwas erklären.** Dann mit dem Modell, das wirklich zum Thema passt: gebaut oder geladen, zerlegbar, aufschneidbar, beschriftet (25.12.2026). Sie dürfen auch nur auf einzelnen Folien vorkommen.

**Wenn es ein Gegenstand ist (Leitobjekt):**
- Er passt zum Thema und Kontext, ist durch die ganze Präsentation da und wird animiert. Beispiele: eine Taschenuhr bei Zeit und Geschichte, ein Mikroskop bei Biologie, die Erde bei Globalisierung, eine Marmorbüste bei Antike oder Philosophie, eine Glühbirne bei Erfindungen.
- **Das Leitobjekt ist echt, nicht gezeichnet.** Ein echtes 3D-Modell (Bibliothek in `engine/library/`, eigene `.glb`, eine Adresse zu einer `.glb` oder für Technik, Schichten und Prinzipien der 3D-Baukasten), die Erde oder ein echtes Video. Claude zeichnet keine Objekte mehr selbst (keine Formen aus Kreisen und Rechtecken): Die sahen nach „Basic Shapes“ und nach KI aus.
- **Echt heißt nicht foto-realistisch.** Hyperrealistisch wirkt schnell tot. Dasselbe Modell gibt es in mehreren Looks, passend zur Präsentation: Foto (`real`), Hologramm wie Jarvis (`holo`), Comic/Fantasy (`toon`), Skulptur (`clay`), Strichzeichnung (`ink`), flache Illustration wie „Roadtrip“ (`flat`); die Erde als Satellitenbild, Hologramm oder flache Illustration. Der Style bringt einen passenden Look mit (`JSON.md`, „Looks“).
- Das Objekt **spielt mit**: Es reagiert auf den Inhalt jeder Folie (dreht sich zu einem Detail, zoomt hinein, das Licht wechselt, die Glühbirne geht an, die Erde dreht sich zum Land), statt nur Deko in der Ecke zu sein. Es wandert, wenn der Text Platz braucht, und bleibt dabei dasselbe Objekt. Es darf sich in ein anderes verwandeln (Überblendung, z. B. Fernseher → Laptop für „Medien im Wandel“).
- Passt kein Modell aus der Bibliothek, wird es mit dem 3D-Baukasten gebaut (Technik, Schichten, Prinzipien) oder ein echtes dazugeholt (kostenlos, freie Lizenz: Poly Haven mit `python engine/lib.py add …`, Videos von Pexels). Organisches wird nie nachgebaut.
- Dazu Effekte direkt auf der Folie, wo sie etwas bedeuten: Text, der sich selbst tippt und korrigiert, eine Fallblatt-Anzeige, ein Zählwerk, Buchstaben, die sich zu einem neuen Wort umbauen, ein Spotlight, das den Blick lenkt.
- Schriften passend zum Thema wählen (Fraktur für Gutenberg, Schreibmaschine für Akten, Kreide für Schule), aber immer gut lesbar. Fließtext in einer Schrift, die man auch hinten im Raum liest.

## Was nicht passieren darf (aus meiner Kritik, Stand 20.12.2026)
| Kritik | Regel |
|---|---|
| Leitobjekte sind „Basic Shapes“, „richtig KI“, „erstell die nicht selber“ | Nur echte 3D-Modelle, die echte Erde, echte Videos oder Fotos. Die alten gezeichneten Objekte (`book`, `gears`, `bulb`, `globe` …) nicht mehr verwenden. |
| „Es muss clean aussehen, es muss gut aussehen“ | Ruhige Flächen mit Licht statt Deko-Formen (keine Kreise, Strahlen, Rahmen als Schmuck). Das Objekt ist der Star, Text und Hintergrund bleiben still. |
| Alles sieht nach KI-Vorlage aus | Kein eingefärbtes Einzelwort in Überschriften, keine Etiketten in Großbuchstaben, keine gleichförmigen Karten-Kästen, keine Nummern 01/02/03, wenn es keine Reihenfolge ist, keine Standard-Farbkombi (Creme + Serifen + Terrakotta, Fast-Schwarz + Neon). |
| Folieninhalte überlappen beim Übergang („alles, auch Text“) | Die alte Folie ist weg, bevor die neue kommt. Fixes immer allgemein in der Engine, nie nur in einem Deck. |
| „So verbuggt“ | Jede Änderung: `check.py`, `motion.py` und `snap.py` ohne Fehler, Bilder ansehen. Was nicht auf dem echten iPad lief, gilt als ungetestet. |
| „Nach der Animation glitscht es in Position“ (iPad, 21.12.2026) | Animationen enden genau dort, wo der Text danach steht: Der echte Text steht während der Animation schon unsichtbar an seinem Platz, gemessen wird im durchgehenden Text (`FX.ghost` in `fx.js`), nie Text am Ende gegen anders gesetzte `<span>` austauschen. |
| „Immer nur diese bestimmten Modelle, alles hyperrealistisch“ (21.12.2026) | Jede `.glb` geht (auch per Adresse), jedes Modell in mehreren Looks, 3D ist kein Muss. |
| „Jarvis-mäßig“, „Fantasie oder wie Roadtrip“ (21.12.2026) | Style `hud` (Helm-Display, Objekt als Hologramm) und Style `reise` (flach wie Roadtrip, Look `flat`). Gezeichnet wird dabei nichts: Es ist immer ein echtes Modell, nur anders dargestellt. |
| Kosten | Nur kostenlose, freie Quellen und Programme (CC0, CC BY, OFL, MIT). Keine Abos, kein Freemium. |

## Klick-Aufbau innerhalb einer Folie
Folien bauen sich per Klick auf (Beispiel: erst ein Graph, ich erkläre, Klick, daneben erscheint der Vergleich). Bewährte Techniken:
1. Daneben aufbauen (zweiter Graph spaltet sich vom ersten ab)
2. Platz machen und neu skalieren
3. Verwandeln (dieselben Daten als Raster, Ring, Balken)
4. Hineinzoomen (das Wichtige tritt nach vorne, der Rest verschmilzt)
5. Anmerkung einzeichnen (wie mit einem Stift)
6. Fokus wechseln („on one hand … on the other“)

## Kreativität
- **Jede Präsentation bekommt ein eigenes Konzept**: eigenes Design, eigene Symbole, eigene Übergänge, eigener Fokus. Nicht immer Punkte.
- Unterschiedliche Versionen müssen sich wirklich unterscheiden, nicht nur das Grundobjekt tauschen (Punkt → Zettel → Strich ist zu wenig).
- Symbole müssen etwas bedeuten. Ein Element, das nur herumwandert, ohne etwas zu zeigen, ist schlecht.
- Bisherige Konzepte als Beispiele (nicht kopieren): Punkte, die verschmelzen; Sternbilder mit sich zeichnenden Linien; ein Roadtrip, bei dem ein Punkt die Geschichte abfährt; Buchstaben, die sich von Wort zu Wort umbauen; ein Buch, das sich öffnet und umblättert; ein DNA-Strang, der sich teilt.

## Inhalt
- Fakten nur mit Quelle. Nie Zahlen oder Zitate erfinden.
- Graphen und Diagramme statt typischer Zeitstrahle.
- Sprechtext pro Folie und pro Klick (Stichpunkte und ausformuliert umschaltbar), mögliche Rückfragen mit Antworten.
- Englisch auf LK-Niveau, ohne Aussprachehilfen.
- Keine Elemente, die eine unvorhersehbare Zahl brauchen (z. B. „wie viele Schüler sind heute da“).
- Bei politischen Themen: ausgewogen, Argumente beider Seiten, keine eigene Wertung.

## Quellen
- **Jede Präsentation endet mit einem Quellenverzeichnis** als letzter Folie. Dazu steht direkt bei jeder Info eine kleine Quellenangabe.
- **Die Quellen passen zum Anlass**, sie sollen nicht möglichst wissenschaftlich klingen. Für eine normale Englisch-Präsentation sind das seriöse Internetquellen (Nachrichtenseiten, offizielle Seiten), keine wissenschaftlichen Arbeiten und keine Bücher. Je anspruchsvoller der Anlass (Sachfach-Referat, GFS, Seminarkurs), desto fachlicher dürfen die Quellen sein.
- **Manchmal gebe ich die Quellen selbst vor.** Dann sind sie die Grundlage. Ergänzt wird nur, was sonst unbelegt wäre, und ich erfahre, was ergänzt wurde.

## Vortrag
- Publikum sieht nur die Folien. Referentenansicht: aktuelle Folie, nächster Klick, Skript, Timer, Übersicht.
- Partner sollen ihr eigenes Skript auf ihrem eigenen Gerät sehen können.
- Für Lehrkräfte: PDF nur mit den Folien (jede fertig aufgebaut, ohne Sprechtext), damit sie die Präsentation vorher hat. Geht aus der App (lange drücken → „PDF für Lehrkraft“), im Browser („Nur die Folien als PDF“) und mit `check.py --pdf`.

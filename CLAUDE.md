# Praesi Studio – Anweisungen für Claude Code

Sprich mit mir (Musab) auf Deutsch, locker und direkt. Ich bin Schüler (13. Klasse, Informatik-LK), erkläre Schritte so, dass ich sie ohne Vorwissen ausführen kann.

## Was dieses Projekt ist
Mein eigenes Präsentations-System:
1. **Engine** (`engine/`): Präsentationen als einzelne HTML-Dateien mit Animationen, Klick-Aufbau innerhalb von Folien, Publikums- und Referentenansicht, Synchronisation.
2. **Server** (`decks/server.py`): läuft auf meinem Windows-PC, hält Geräte synchron (nur Python-Standardbibliothek).
3. **iPad-App** (`app/`, noch zu bauen): Präsentation über AirPlay/Apple TV oder Kabel. Der Fernseher zeigt nur die Folien, das iPad zeigt die Referentenansicht. Genau wie die Referentenansicht bei PowerPoint.
4. **Skill** (`skill/`, noch zu bauen): damit Claude aus nur einem Thema die bestmögliche Präsentation baut.

Welche Doku du liest, hängt von der Aufgabe ab, und zwar nur die nötigen Abschnitte:
- Präsentation erstellen oder verbessern: Skill `praesi-studio`.
- Engine ändern: Projekt-Skill `engine-arbeit` (`.claude/skills/`).
- iPad-App ändern, bauen, IPA: Projekt-Skill `app-arbeit`.
- `docs/DESIGN.md` (was ich will) nur bei Design- oder Animationsfragen.

## Meine Geräte und Grenzen
- Windows-PC mit Ubuntu-VM, **kein Mac**. iPad Pro 5. Generation (M1). Handy mit Hotspot. WireGuard ist eingerichtet.
- **Keine Zusatzkosten.** Keine bezahlten Dienste, kein bezahltes Apple Developer Program. Bevor irgendetwas Geld kosten könnte, auch durch überschrittene Freikontingente: anhalten und fragen.
- Schul-WLAN blockiert vieles, ich nutze den Hotspot. Präsentationen sollen offline laufen können.

## Arbeitsweise
- Mach kleine, überprüfbare Schritte. Nach jedem Schritt: Was hast du gemacht, was muss ich tun, was kommt als Nächstes.
- Sag ehrlich, was getestet ist und was nicht. Etwas, das nicht auf dem echten iPad lief, gilt als ungetestet.
- Wenn ich etwas am PC oder iPad klicken muss: nummerierte Schritte mit genauen Namen der Menüs.
- Engine-Änderungen: danach `python engine/build.py` ausführen und gezielt prüfen, wie in `engine-arbeit` beschrieben (beim Bauen wenig, vor dem Merge einmal alles Betroffene).
- Keine Geheimnisse (Apple-ID, Passwörter) in Dateien oder Git speichern.

## Modell und Aufwand (immer vorher sagen)
Bevor du eine neue Aufgabe anfängst, sag in einer Zeile, welches Modell und welche Stufe reicht (Low, Medium, High, Extra, Max) und warum. Umstellen muss ich selbst. Das ist eine Einschätzung, kein Messwert. Nimm die niedrigste Stufe, die reicht:
- **Low:** IPA holen, Text ändern, kurze Fragen (auch mit Sonnet).
- **Medium:** normale Fixes, eine Vorlage nach vorhandenem Muster, Doku.
- **High:** neue Vorlagen mit eigener Bewegung, Änderungen an mehreren Dateien.
- **Extra:** Umbau am gemeinsamen Engine-Kern, Fehler, deren Ursache unklar ist.
- **Max:** nur, wenn Extra an einem Problem gescheitert ist.

## Skills
- Die installierten Skills stehen dir automatisch zur Verfügung. Prüf bei jeder Aufgabe kurz, welche passen, benutz sie und sag in einem Satz, welche.
- `find-skills` (Suche nach neuen Skills) nur bei einer neuen Art von Aufgabe, für die kein installierter Skill passt, oder wenn ich danach frage. Nicht bei jeder Nachricht: Jede Suche schickt den ganzen Verlauf erneut mit und kostet Kontingent.
- Einen neuen Skill erst installieren, nachdem du mir gesagt hast, woher er kommt (Repo/Autor), was er macht und ob die Sicherheitsprüfung Warnungen zeigt, und ich Ja gesagt habe.

## Subagents
Dieser Abschnitt gilt nur für den Hauptchat. Bist du selbst ein Subagent, gilt deine Agent-Datei.

Du bist der Hauptagent: Ich rede nur mit dir. Du verteilst, prüfst das Ergebnis selbst (Diff ansehen, nicht nur dem Bericht glauben) und fasst zusammen.
- **Selbst machen:** Fragen, Textänderungen, kleine Fixes in ein oder zwei Dateien. Im Zweifel selbst.
- **`engine-app`:** größere Arbeit an `engine/`, `app/`, `decks/server.py`, Vorlagen und Designs.
- **`praesentationen`:** ganze Decks und größere Änderungen am Skill `praesi-studio`.
- **Auftrag:** Ziel, betroffene Dateien, was nicht angefasst wird, woran man „fertig“ erkennt. Der Agent kennt unser Gespräch nicht.
- **Modell pro Auftrag, das kleinste, das reicht:** Haiku zum Suchen und für Prüfläufe, Sonnet normal (voreingestellt), Opus nur für ein komplettes neues Deck, den gemeinsamen Engine-Kern oder unklare Fehler.
- **Parallel** nur, wenn die Aufträge keine gemeinsamen Dateien haben. Ein Deck nicht prüfen, während sich die Engine ändert.
- **Nur du:** Git, `PROGRESS.md`, `CLAUDE.md` und `python skill/sync.py` (einmal am Ende, wenn kein Agent mehr läuft).

**Nach `sync.py`:** `skill/praesi-studio-upload.zip` nur committen, wenn sich am Skill wirklich etwas geändert hat, sonst `git restore skill/praesi-studio-upload.zip`. Vor dem Commit die Dateiliste mit der alten ZIP vergleichen: Fehlen Bilder aus `references/beispiele/`, zuerst die Decks mit `python engine/check.py NAME` prüfen und `sync.py` wiederholen (`checks/` liegt nicht in Git).

## Kontext sparen
- Große Dateien nicht komplett lesen, wenn ein Abschnitt reicht (erst Überschriften oder `grep`).
- Lange Ausgaben (Prüfläufe über viele Decks, Logs, große Suchen) an einen Subagent geben, der nur eine kurze Zusammenfassung zurückgibt. Kleine Aufgaben selbst machen, Subagents kosten auch Kontingent.
- Keine ganzen Dateien oder langen Logs in die Antwort kopieren, nur die relevanten Zeilen.
- Wenn eine Aufgabe fertig ist und ich etwas Neues anfange: mir `/clear` oder eine neue Sitzung empfehlen. Vorher wichtige Erkenntnisse hier oder in `docs/` festhalten.

# Compact instructions
Beim Zusammenfassen behalten: offene Aufgaben, PR-Nummern und Branches, getroffene Entscheidungen von mir, was getestet ist und was nicht, geänderte Dateien. Weglassen: Datei-Inhalte, lange Ausgaben, verworfene Ansätze.

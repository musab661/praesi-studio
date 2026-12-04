# Prompts für Claude Code (in dieser Reihenfolge)

Jeden Prompt erst eingeben, wenn der vorherige fertig ist und du getestet hast.

---------------------------------------------------------------
## Prompt 1: Einrichten
---------------------------------------------------------------
Lies CLAUDE.md, docs/DESIGN.md, docs/ENGINE.md und docs/APP.md.
Prüfe auf meinem Windows-PC, was installiert ist: Git, Python, GitHub CLI (gh).
Erklär mir Schritt für Schritt, was ich noch installieren oder einrichten muss
(GitHub-Konto, Anmeldung mit gh), und warte nach jedem Schritt auf mein OK.
Danach: Git-Repository in diesem Ordner anlegen, sinnvolle .gitignore,
ersten Commit machen und ein ÖFFENTLICHES GitHub-Repository "praesi-studio"
erstellen und pushen. Speichere keine Passwörter oder Apple-IDs in Dateien.

---------------------------------------------------------------
## Prompt 2: iPad-App bauen
---------------------------------------------------------------
Baue jetzt die iPad-App nach docs/APP.md im Ordner app/.
Plane zuerst kurz (Dateien, Ablauf, Risiken) und zeig mir den Plan.
Dann:
1. Swift-Projekt mit XcodeGen (project.yml), Decks aus decks/ ins Bundle.
2. GitHub-Actions-Workflow, der auf einem macOS-Runner eine unsignierte IPA baut
   und als Artefakt hochlädt. Prüfe im Workflow die Xcode- und SDK-Version und
   gib sie im Log aus.
3. Pushen, Build abwarten (gh run watch), Fehler aus dem Log lesen, beheben,
   wiederholen, bis der Build grün ist.
4. IPA herunterladen (gh run download) und mir Schritt für Schritt erklären,
   wie ich sie mit Sideloadly auf mein iPad bekomme, inklusive Entwicklermodus
   und "Entwickler vertrauen".
Sag mir ehrlich, was du nicht testen konntest.

---------------------------------------------------------------
## Prompt 3: App auf dem iPad testen und verbessern
---------------------------------------------------------------
Die App läuft auf meinem iPad. Hier ist, was passiert ist: [beschreiben,
Fotos/Bildschirmaufnahmen anhängen]. Behebe die Probleme, baue neu, und sag mir,
was ich erneut testen soll.

---------------------------------------------------------------
## Prompt 4: Skill erstellen
---------------------------------------------------------------
Erstelle aus diesem Projekt einen Skill im Ordner skill/praesi-studio/:
- SKILL.md: Wenn ich nur ein Thema gebe (plus optional Vorgaben, Material,
  Partner, Dauer, Sprache), recherchiert Claude die Fakten mit Quellen, entscheidet
  Konzept, Design und Klick-Aufbau SELBST nach docs/DESIGN.md, schreibt Sprechtext
  und Rückfragen, baut die Präsentation mit der Engine, prüft sie per Screenshot
  und liefert: Präsentation (HTML), PDF mit Sprechtext für die Lehrkraft,
  Quellenverzeichnis.
- references/: DESIGN.md, ENGINE.md und Beispiele der vorhandenen Kerne.
- assets/ oder scripts/: Engine-Dateien und build.py.
Kopiere den Skill zusätzlich nach ~/.claude/skills/praesi-studio/ und erstelle
skill/praesi-studio.zip zum Hochladen in Claude (der ZIP muss den Ordner
praesi-studio/ als oberste Ebene enthalten).

---------------------------------------------------------------
## Prompt 5: Testlauf mit dem Skill
---------------------------------------------------------------
Mach mit dem Skill eine Präsentation zum Thema "[Thema]". Frag mich nur, was
du wirklich nicht selbst entscheiden kannst.

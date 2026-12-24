---
name: app-arbeit
description: Änderungen an der iPad-App (app/, Swift, XcodeGen) und alles rund um App-Builds, IPA und Sideloadly.
---

# iPad-App ändern

## Was du liest
- `docs/APP.md` (Spezifikation, kurz) und `app/README.md` (welche Datei was macht). Nur die Swift-Dateien öffnen, die die Änderung betreffen.
- `docs/ENGINE.md` nur die Abschnitte „Synchronisation“, „Ansicht wählen“, „Startposition“, wenn die Brücke zwischen App und Seiten betroffen ist.

## Texte (Deutsch und Englisch)
Jeder sichtbare Text steht als `L("deutscher Text")` im Code und mit Übersetzung in `app/Praesi/en.lproj/Localizable.strings`. Danach `python3 app/texte.py`, der Build bricht sonst ab.

## Bauen (kein Mac vorhanden)
1. Gebaut wird nur auf GitHub Actions (Workflow „iPad-App bauen“, `.github/workflows/ios.yml`). Er läuft bei Push auf `main` und von Hand per `workflow_dispatch` auf einem Branch. Das Repo ist öffentlich, die macOS-Runner sind kostenlos.
2. Für einen PR: den Workflow auf dem PR-Branch **einmal am Ende** starten, wenn die Prüfungen durch sind und nichts mehr geändert wird. Ein zweiter Build nur, wenn der erste rot ist oder danach noch ein Fix in die App muss. Ausnahme: Bei größeren Swift-Änderungen früh einmal bauen, weil sich Swift sonst nirgends kompilieren lässt.
3. Nach einem erfolgreichen Build auf `main`: im Ordner `C:\Users\musab\Desktop\praesi-studio` erst `git pull`, dann
   `gh run download <run-id> -R musab661/praesi-studio -n Praesi-ipa -D builds\<datum>`.
   Musab will die IPA IMMER direkt dort haben, nie nur einen Link zu GitHub.
4. Aufs iPad kommt sie nur per Sideloadly mit Musabs Apple-ID. Das macht Musab selbst. Nie die Apple-ID eingeben oder speichern.
5. Was nicht auf dem echten iPad lief, ist ungetestet.

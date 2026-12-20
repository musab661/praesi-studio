# Praesi Studio – Anweisungen für Claude Code

Sprich mit mir (Musab) auf Deutsch, locker und direkt. Ich bin Schüler (13. Klasse, Informatik-LK), erkläre Schritte so, dass ich sie ohne Vorwissen ausführen kann.

## Was dieses Projekt ist
Mein eigenes Präsentations-System:
1. **Engine** (`engine/`): Präsentationen als einzelne HTML-Dateien mit Animationen, Klick-Aufbau innerhalb von Folien, Publikums- und Referentenansicht, Synchronisation.
2. **Server** (`decks/server.py`): läuft auf meinem Windows-PC, hält Geräte synchron (nur Python-Standardbibliothek).
3. **iPad-App** (`app/`, noch zu bauen): Präsentation über AirPlay/Apple TV oder Kabel. Der Fernseher zeigt nur die Folien, das iPad zeigt die Referentenansicht. Genau wie die Referentenansicht bei PowerPoint.
4. **Skill** (`skill/`, noch zu bauen): damit Claude aus nur einem Thema die bestmögliche Präsentation baut.

Lies vor jeder größeren Aufgabe `docs/DESIGN.md` (was ich will) und je nach Aufgabe `docs/APP.md` oder `docs/ENGINE.md`. Für neue Präsentationen zusätzlich `docs/JSON.md` (Präsentationen entstehen als JSON-Datei) und `docs/KATALOG.md` (welcher Baustein wofür).

## Meine Geräte und Grenzen
- Windows-PC mit Ubuntu-VM, **kein Mac**. iPad Pro 5. Generation (M1). Handy mit Hotspot. WireGuard ist eingerichtet.
- **Keine Zusatzkosten.** Keine bezahlten Dienste, kein bezahltes Apple Developer Program. Bevor irgendetwas Geld kosten könnte, auch durch überschrittene Freikontingente: anhalten und fragen.
- Schul-WLAN blockiert vieles, ich nutze den Hotspot. Präsentationen sollen offline laufen können.

## Arbeitsweise
- Mach kleine, überprüfbare Schritte. Nach jedem Schritt: Was hast du gemacht, was muss ich tun, was kommt als Nächstes.
- Sag ehrlich, was getestet ist und was nicht. Etwas, das nicht auf dem echten iPad lief, gilt als ungetestet.
- Wenn ich etwas am PC oder iPad klicken muss: nummerierte Schritte mit genauen Namen der Menüs.
- Engine-Änderungen: danach `python engine/build.py` ausführen und die Decks in `decks/` prüfen.
- Keine Geheimnisse (Apple-ID, Passwörter) in Dateien oder Git speichern.

## Skills immer zuerst prüfen
- Bei jeder Nachricht, jedem Befehl und jedem Prompt von mir zuerst prüfen, welche Skills helfen können: erst die installierten Skills (Skill-Liste), dann mit dem Skill `find-skills` nach weiteren passenden suchen.
- Alle passenden Skills benutzen, so viele wie sinnvoll zur Aufgabe beitragen. Kurz sagen, welche Skills du benutzt und warum.
- Einen neuen Skill erst installieren, nachdem du mir gesagt hast, woher er kommt (Repo/Autor), was er macht und ob die Sicherheitsprüfung Warnungen zeigt, und ich Ja gesagt habe.

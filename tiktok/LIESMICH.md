# TikToks für Stagelo

`film.py` macht aus einer fertigen Präsentation ein Hochkant-Video (1080 × 1920, ohne Ton): oben die Folien, unten die Referentenansicht. Alles sind echte Aufnahmen der Engine.

- Ganzes Video: `python tiktok/film.py tiktok/skripte/kernreaktor.json video.mp4` (rund 2,5 Minuten für 20 Sekunden Video)
- Nur einzelne Bilder: `python tiktok/film.py tiktok/skripte/kernreaktor.json --bilder 0.1,2,5 ordner`

Braucht ffmpeg, Pillow und die Schrift Inter unter `/usr/share/fonts/opentype/inter/`, läuft also in der Cloud, nicht auf dem Windows-PC.

## Regeln für ein neues Video
1. Ein Video, eine Idee, 12 bis 20 Sekunden. Im ersten Bild steht schon etwas Interessantes, der erste Klick kommt vor 0,5 s.
2. Schulthema, das viele kennen. Fakten nur aus einer Präsentation mit Quellen.
3. Der Hook ist ein kurzer Satz über das Referat, nicht über „ich habe eine App gebaut“ (das erreicht App-Bauer statt Schüler).
4. Nichts behaupten, was nicht stimmt: keine erfundenen Nutzerzahlen, Noten, Bewertungen oder Reaktionen. Musab nichts erzählen lassen, was er nicht erlebt hat.
5. Musik und Bilder nur mit passender Lizenz. Das Video bleibt ohne Ton, den Sound wählt Musab beim Hochladen.
6. Nicht zweimal hintereinander dasselbe Fach oder derselbe Hook.
7. Vor dem Abgeben Bilder ansehen: Text lesbar, nichts verdeckt. Rechts und unten liegen bei TikTok Knöpfe und Beschreibung.

## Hochladen
Macht Musab selbst. TikTok sperrt Videos aus nicht geprüften Programmen auf „privat“ und lässt Programme nur für die eigenen Konten laut [Richtlinien](https://developers.tiktok.com/doc/content-sharing-guidelines) nicht zu.

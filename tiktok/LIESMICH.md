# TikToks für Stagelo

## Format „Dein Referat als Note 6, 4, 2, 1“
`noten/noten.py` baut ein Hochkant-Video (1080 × 1920, 13 s, mit eigenem Ton): drei Folien, die immer besser werden, dann bildfüllend die echte Präsentation aus der Engine.

1. Präsentation ohne Titel und Beschriftung bauen: `noten/kernreaktor.json` nach `engine/decks/zz-qa-tiktok1.json` kopieren, dann `python engine/build.py zz-qa-tiktok1`
2. Einzelbilder prüfen: `python tiktok/noten/noten.py decks/zz-qa-tiktok1.html x --bilder 0.1,3,6 ordner`
3. Video: `python tiktok/noten/noten.py decks/zz-qa-tiktok1.html video.mp4` (rund 2 Minuten)

Für ein anderes Thema: Folien in `noten.html`, Klicks und Kamera oben in `noten.py`. Braucht ffmpeg, Pillow, numpy.

## Regeln für jedes Video
1. **Kein Erklärvideo.** Das erste Format (Folie oben, Referentenansicht unten, ruhig durchgeklickt) hat Musab am 26.12.2026 abgelehnt: kein Hook, kein Engagement.
2. Das erste Bild muss ohne Ton und ohne Vorwissen in einer Sekunde sitzen: großes Wort, knallige Farbe, etwas, das Schüler kennen oder peinlich finden.
3. Ein Grund, bis zum Ende zu schauen (Steigerung, Rangliste, offene Frage), alle 1 bis 2 Sekunden etwas Neues.
4. Die Animation bildfüllend zeigen, nicht als kleine 16:9-Folie. Das Beste kommt zuletzt.
5. Am Ende eine Frage, auf die man in einem Wort antworten kann. Höchstens 15 Sekunden.
6. Nichts behaupten, was nicht stimmt: keine erfundenen Noten, Nutzer oder Reaktionen, nicht „live gefilmt“ schreiben.
7. Nur eigene oder frei lizenzierte Musik und Bilder. Rechts und unten Platz für die TikTok-Knöpfe lassen.

## Hochladen
Macht Musab selbst. TikTok sperrt Videos aus nicht geprüften Programmen auf „privat“ und lässt Programme nur für die eigenen Konten laut [Richtlinien](https://developers.tiktok.com/doc/content-sharing-guidelines) nicht zu.

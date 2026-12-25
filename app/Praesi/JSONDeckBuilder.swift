import Foundation

/// Verwandelt eine JSON-Präsentation (Format "stagelo-deck/1", siehe docs/JSON.md) in eine fertige HTML-Präsentation.
///
/// Macht genau dasselbe wie `assemble()` in engine/build.py, mit den Teilen aus dem Ordner "Player" im App-Bundle
/// (erzeugt beim Bauen der App mit `python3 engine/build.py --player`). Die fertige HTML-Datei behandelt die App danach
/// wie jede andere Präsentation (Vorschaubild, PDF, Partner, Fernseher), dafür muss sonst nichts geändert werden.
/// Wer hier etwas ändert, ändert `assemble()` in build.py mit.
enum JSONDeckBuilder {
    struct BuildError: LocalizedError {
        let message: String
        var errorDescription: String? { message }
    }

    /// Ergebnis: HTML-Text und Titel der Präsentation
    static func build(fromJSON data: Data) throws -> (html: String, title: String) {
        guard let text = String(data: data, encoding: .utf8) else {
            throw BuildError(message: L("Die Datei ist kein Text (UTF-8)."))
        }
        let parsed: Any
        do {
            parsed = try JSONSerialization.jsonObject(with: data)
        } catch {
            throw BuildError(message: L("Kein gültiges JSON (Klammer oder Komma vergessen?)."))
        }
        guard let spec = parsed as? [String: Any] else {
            throw BuildError(message: L("Ganz außen muss ein JSON-Objekt { … } stehen."))
        }

        var problems: [String] = []
        let title = spec["title"] as? String ?? ""
        if title.isEmpty { problems.append(L("„title“ fehlt")) }
        if (spec["slides"] as? [Any])?.isEmpty ?? true { problems.append(L("„slides“ fehlt oder ist leer")) }
        if let format = spec["format"] as? String, !format.hasPrefix("stagelo-deck/") {
            problems.append(L("unbekanntes Format „{0}“", format))
        }
        // Bilder müssen in der Datei stecken (data:-Adresse). Dateien neben der JSON-Datei kennt die App nicht.
        if let media = spec["media"] as? [String: Any] {
            for (key, value) in media {
                let v = value as? String ?? ""
                if !v.hasPrefix("data:") && !v.hasPrefix("http") {
                    problems.append(L("Bild „{0}“ ({1}) ist nicht in die Datei eingebettet", key, v))
                }
            }
        }
        let lang = (spec["lang"] as? String).flatMap { $0.isEmpty ? nil : $0 } ?? "de"
        if lang.range(of: #"^[a-z]{2}(-[A-Z]{2})?$"#, options: .regularExpression) == nil {
            problems.append(L("„lang“ muss ein Sprachcode sein, z. B. „de“ oder „en“"))
        }

        let player = try Player.shared()
        let styleName = spec["style"] as? String ?? ""
        var style = Player.Style(css: "", fonts: [], preload: [], colors: "", js: "")
        if !styleName.isEmpty {
            if let s = player.style(styleName) { style = s } else { problems.append(L("unbekannter Style „{0}“", styleName)) }
        }
        // Design (Aufbau, Bewegung, Folienübergang): bringt eigenes CSS, eigene Schriften und Code mit, der Style liefert dann
        // nur noch seine Farben. Wie deck_style() in build.py.
        let designName = spec["design"] as? String ?? ""
        if !designName.isEmpty {
            if let d = player.style("design-" + designName) {
                style = Player.Style(css: d.css + (style.colors.isEmpty ? "" : "\n" + style.colors),
                                     fonts: d.fonts, preload: d.preload, colors: "", js: d.js)
            } else {
                problems.append(L("unbekannter Stil „{0}“ (die App kennt: {1})", designName, player.designNames.joined(separator: ", ")))
            }
        }

        // Schriften: die des Decks (oder Grundschriften, wenn der Style keine hat), dann die des Styles, ohne Doppelte
        let deckFonts = (spec["fonts"] as? [String]).flatMap { $0.isEmpty ? nil : $0 }
        var want: [String] = []
        for f in (deckFonts ?? (style.fonts.isEmpty ? ["display", "body"] : [])) + style.fonts where !want.contains(f) {
            want.append(f)
        }
        // Handschrift für Anmerkungen mit dem Stift ("pen")
        let usesPen = (spec["slides"] as? [[String: Any]] ?? []).contains { $0["pen"] != nil }
        if usesPen && !want.contains("hand") { want.append("hand") }
        var faces: [String] = []
        for f in want {
            if let face = player.font(f) { faces.append(face) } else { problems.append(L("unbekannte Schrift „{0}“", f)) }
        }
        // Modelle und Texturen aus der Bibliothek (Player/library): "src": "lib:NAME" braucht keinen Eintrag in "media".
        // Wie lib_refs() und json_deck() in build.py.
        let object = (spec["object"] as? [String: Any])?["obj"] as? String
        var libMedia: [String: String] = [:]
        for ref in libraryRefs(spec, object: object).sorted() {
            if let uri = player.libraryData(ref) {
                libMedia[ref] = uri
            } else {
                problems.append(ref.hasPrefix("lib:earth-") ? L("Die Bilder der Erde fehlen im Abspieler")
                                                            : L("Modell „{0}“ gibt es in der App nicht (Liste: KATALOG.md, Abschnitt 2a)", ref))
            }
        }
        if !problems.isEmpty {
            throw BuildError(message: problems.joined(separator: "\n"))
        }
        let preload = style.preload.isEmpty ? (style.fonts.isEmpty ? ["400 100px Display", "500 40px Body"] : []) : style.preload

        // Eigene Farben und eigenes CSS des Decks
        var deckCSS = ""
        if let colors = spec["colors"] as? [String: Any], !colors.isEmpty {
            let pairs = colors.keys.sorted().map { key -> String in
                let name = key.hasPrefix("--") ? String(key.dropFirst(2)) : (key.hasPrefix("-") ? String(key.dropFirst()) : key)
                return "--\(name):\(colors[key].map { "\($0)" } ?? "")"
            }
            deckCSS += ":root{" + pairs.joined(separator: ";") + "}\n"
        }
        deckCSS += spec["css"] as? String ?? ""
        deckCSS = deckCSS.trimmingCharacters(in: .whitespacesAndNewlines)

        // Die JSON-Daten kommen als JavaScript-Ausdruck in die Seite; "</" darf nicht wie ein Ende von <script> aussehen
        let deckData = text.replacingOccurrences(of: "</", with: "<\\/")
        var deck: String
        if libMedia.isEmpty {
            deck = "const DECK=(()=>{\nconst DECK=PJ.fromJSON(" + deckData + ");\n;return DECK})();"
        } else {
            // Bibliotheksdateien kommen in "media", die Grundansichten der Modelle in "views" (wie json_deck() in build.py)
            var views: [String: Any] = [:]
            for ref in libMedia.keys { if let v = player.libraryView(ref) { views[ref] = v } }
            let mediaJS = "{" + libMedia.keys.sorted().map { "\"\($0)\":\"\(libMedia[$0] ?? "")\"" }.joined(separator: ",") + "}"
            let viewsJS = (try? JSONSerialization.data(withJSONObject: views)).flatMap { String(data: $0, encoding: .utf8) } ?? "{}"
            deck = "const DECK=(()=>{\nconst S=" + deckData + ";\nS.media=Object.assign(S.media||{}," + mediaJS + ");S.views=" + viewsJS
                + ";\nconst DECK=PJ.fromJSON(S);\n;return DECK})();"
        }
        if !preload.isEmpty {
            deck += "\nDECK.fonts=(DECK.fonts||[]).concat([" + preload.map { "\"\($0)\"" }.joined(separator: ", ") + "]);"
        }
        let world = object == "globe" || object == "earth" || deckData.contains("K.world(")
            || deckData.contains("\"country\"") || deckData.contains("\"countries\"")
        var worldJS = ""
        if world { worldJS = try player.world() }
        // three.js nur für echte 3D-Modelle (obj "model") und die echte Erde (obj "earth").
        // Designs zeigen Modelle auch einzeln pro Folie ("obj": {"src": …}), ohne "object" für das ganze Deck
        let modelOnSlide = !designName.isEmpty && objectStates(spec).contains { ($0["src"] as? String)?.isEmpty == false }
        if object == "model" || object == "earth" || modelOnSlide { worldJS += "\n" + (try player.three()) }
        let safeTitle = title.replacingOccurrences(of: "&", with: "&amp;").replacingOccurrences(of: "<", with: "&lt;")

        let html = player.template
            .replacingOccurrences(of: "__P_STYLE__", with: style.css + (deckCSS.isEmpty ? "" : "\n" + deckCSS))
            .replacingOccurrences(of: "__P_WORLD__", with: worldJS)
            .replacingOccurrences(of: "__FONTFACES__", with: faces.joined(separator: "\n"))
            .replacingOccurrences(of: "__LANG__", with: lang)
            .replacingOccurrences(of: "__TITLE__", with: safeTitle)
            .replacingOccurrences(of: "__HEADING__", with: safeTitle)
            .replacingOccurrences(of: "__P_DESIGN__", with: style.js)
            .replacingOccurrences(of: "__P_DECK__", with: deck)
        return (html, title)
    }

    static let earthTextures = ["lib:earth-day", "lib:earth-data", "lib:earth-night", "lib:earth-clouds"]

    /// Alle "lib:NAME"-Verweise (Startzustand und Zustände der Folien), dazu die Erd-Texturen für obj "earth". Wie lib_refs() in build.py.
    static func libraryRefs(_ spec: [String: Any], object: String?) -> Set<String> {
        var refs = Set(objectStates(spec).compactMap { $0["src"] as? String }.filter { $0.hasPrefix("lib:") })
        if object == "earth" { refs.formUnion(earthTextures) }
        // 3D-Baukasten ("models"): fertige Dateien ("file": "lib:NAME") und die Wortliste des Vektorraums
        for case let model as [String: Any] in (spec["models"] as? [String: Any] ?? [:]).values {
            if let file = model["file"] as? String, file.hasPrefix("lib:") { refs.insert(file) }
            if model["kind"] as? String == "vectors" {
                let lang = (model["lang"] as? String) ?? (spec["lang"] as? String) ?? "de"
                refs.insert(lang.lowercased().hasPrefix("de") ? "lib:worte-de" : "lib:worte-en")
            }
        }
        return refs
    }

    /// Alle Zustände des Leitobjekts (Start und Folien). Wie obj_states() in build.py.
    static func objectStates(_ spec: [String: Any]) -> [[String: Any]] {
        var states: [[String: Any]] = []
        if let s = (spec["object"] as? [String: Any])?["state"] as? [String: Any] { states.append(s) }
        for case let slide as [String: Any] in spec["slides"] as? [Any] ?? [] {
            if let o = slide["obj"] as? [String: Any] { states.append(o) }
            if let list = slide["obj"] as? [Any] { states += list.compactMap { $0 as? [String: Any] } }
        }
        return states
    }

    /// Die festen Teile aus dem App-Bundle (Ordner "Player"), einmal geladen
    final class Player {
        /// colors = nur die Farb-Variablen eines Styles (für Decks mit "design"), js = Code eines Designs
        struct Style { let css: String; let fonts: [String]; let preload: [String]; let colors: String; let js: String }
        private struct StyleMeta: Decodable { let fonts: [String]; let preload: [String]; let colors: String? }

        let template: String
        private let dir: URL
        private let meta: [String: StyleMeta]
        private var fonts: [String: String] = [:]
        private var worldJS: String?
        private var threeJS: String?
        private var catalog: [String: Any]?
        private static var loaded: Player?

        static func shared() throws -> Player {
            if let loaded { return loaded }
            guard let dir = Bundle.main.url(forResource: "Player", withExtension: nil) else {
                throw BuildError(message: L("Der Abspieler für JSON-Präsentationen fehlt in der App (beim Bauen: python3 engine/build.py --player)."))
            }
            let player = try Player(dir: dir)
            loaded = player
            return player
        }

        private init(dir: URL) throws {
            self.dir = dir
            do {
                template = try String(contentsOf: dir.appendingPathComponent("template.html.txt"), encoding: .utf8)
                meta = try JSONDecoder().decode([String: StyleMeta].self,
                                                from: Data(contentsOf: dir.appendingPathComponent("styles.json")))
            } catch {
                throw BuildError(message: L("Der Abspieler für JSON-Präsentationen ist beschädigt."))
            }
        }

        func style(_ name: String) -> Style? {
            guard let m = meta[name],
                  let css = try? String(contentsOf: dir.appendingPathComponent("styles/\(name).css.txt"), encoding: .utf8)
            else { return nil }
            var js = ""
            if name.hasPrefix("design-") {
                guard let code = try? String(contentsOf: dir.appendingPathComponent("styles/\(name).js.txt"), encoding: .utf8) else { return nil }
                js = code
            }
            return Style(css: css, fonts: m.fonts, preload: m.preload, colors: m.colors ?? "", js: js)
        }

        /// Namen der Designs ("design-plakat" → "plakat")
        var designNames: [String] {
            meta.keys.filter { $0.hasPrefix("design-") }.map { String($0.dropFirst(7)) }.sorted()
        }

        func font(_ key: String) -> String? {
            if let f = fonts[key] { return f }
            guard key.range(of: #"^[a-z0-9]+$"#, options: .regularExpression) != nil,
                  let f = try? String(contentsOf: dir.appendingPathComponent("fonts/\(key).css.txt"), encoding: .utf8)
            else { return nil }
            fonts[key] = f
            return f
        }

        func world() throws -> String {
            if let worldJS { return worldJS }
            guard let w = try? String(contentsOf: dir.appendingPathComponent("world.js.txt"), encoding: .utf8) else {
                throw BuildError(message: L("Die Weltkarte fehlt im Abspieler."))
            }
            worldJS = w
            return w
        }

        /// Modell oder Textur aus der Bibliothek als data:-Adresse ("lib:bulb" → library/bulb.glb)
        func libraryData(_ ref: String) -> String? {
            let name = String(ref.dropFirst(4))
            guard ref.hasPrefix("lib:"), name.range(of: #"^[a-z0-9-]+$"#, options: .regularExpression) != nil else { return nil }
            for (ext, mime) in [("glb", "model/gltf-binary"), ("jpg", "image/jpeg"), ("bin", "application/octet-stream")] {
                if let data = try? Data(contentsOf: dir.appendingPathComponent("library/\(name).\(ext)")) {
                    return "data:\(mime);base64," + data.base64EncodedString()
                }
            }
            return nil
        }

        /// Gute Grundansicht eines Bibliotheksmodells ("view" in library/library.json)
        func libraryView(_ ref: String) -> [String: Any]? {
            if catalog == nil {
                let data = try? Data(contentsOf: dir.appendingPathComponent("library/library.json"))
                catalog = data.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] } ?? [:]
            }
            let models = catalog?["models"] as? [String: Any]
            return (models?[String(ref.dropFirst(4))] as? [String: Any])?["view"] as? [String: Any]
        }

        func three() throws -> String {
            if let threeJS { return threeJS }
            guard let t = try? String(contentsOf: dir.appendingPathComponent("three.js.txt"), encoding: .utf8) else {
                throw BuildError(message: L("three.js (für 3D-Modelle) fehlt im Abspieler."))
            }
            threeJS = t
            return t
        }
    }
}

import Foundation

struct Deck: Identifiable, Hashable {
    let url: URL
    let title: String
    let builtIn: Bool
    /// Seit wann die Präsentation in der App ist (Import oder erstes Auftauchen)
    let added: Date
    /// Zuletzt zum Vortragen geöffnet (nil = noch nie)
    let lastOpened: Date?
    /// Änderungsdatum und Größe der Datei (für das Vorschaubild)
    let modified: Date
    let size: Int

    var id: URL { url }
    var fileName: String { url.lastPathComponent }
    /// Schlüssel für gemerkte Angaben (Datum, zuletzt geöffnet)
    var key: String { (builtIn ? "b:" : "i:") + fileName }
    /// Schlüssel für das Vorschaubild: ändert sich, sobald sich die Datei ändert
    var thumbnailKey: String { "\(key)|\(size)|\(Int(modified.timeIntervalSince1970))" }
}

/// Findet die Präsentationen: mitgelieferte (im App-Bundle, Ordner "decks") und importierte
/// (im Dokumente-Ordner der App, sichtbar in der Dateien-App unter "Auf meinem iPad → Praesi").
/// Mitgelieferte lassen sich nicht wirklich löschen (das App-Bundle ist schreibgeschützt):
/// Die App merkt sich, welche ausgeblendet sind, und kann sie wiederherstellen.
@MainActor
final class DeckLibrary: ObservableObject {
    static let shared = DeckLibrary()

    /// Alle sichtbaren Präsentationen (unsortiert; sortiert und gefiltert wird in der Ansicht)
    @Published private(set) var decks: [Deck] = []
    /// Zahl der ausgeblendeten mitgelieferten Präsentationen
    @Published private(set) var hiddenCount = 0
    /// Meldung für den Nutzer (Import erfolgreich/fehlgeschlagen)
    @Published var message: String?

    private let fm = FileManager.default
    private let defaults = UserDefaults.standard
    private var titles: [String: String] = [:]   // "Pfad|Änderungsdatum" → Titel (spart erneutes Lesen)
    var documents: URL { fm.urls(for: .documentDirectory, in: .userDomainMask)[0] }

    private enum Keys {
        static let added = "deckAdded"
        static let opened = "deckOpened"
        static let hidden = "hiddenBuiltInDecks"
    }

    private init() {
        reload()
    }

    func reload() {
        collectInbox()
        convertLooseJSON()
        var added = defaults.dictionary(forKey: Keys.added) as? [String: Double] ?? [:]
        let opened = defaults.dictionary(forKey: Keys.opened) as? [String: Double] ?? [:]
        let hidden = Set(defaults.stringArray(forKey: Keys.hidden) ?? [])

        var found: [Deck] = []
        var hiddenFound = 0
        let sources: [(URL?, Bool)] = [(Bundle.main.url(forResource: "decks", withExtension: nil), true), (documents, false)]
        for (dir, builtIn) in sources {
            guard let dir else { continue }
            for file in htmlFiles(in: dir) {
                if builtIn && file.url.lastPathComponent.lowercased() == "index.html" { continue }
                if builtIn && hidden.contains(file.url.lastPathComponent) { hiddenFound += 1; continue }
                let key = (builtIn ? "b:" : "i:") + file.url.lastPathComponent
                // Unbekannt: Dateidatum als "hinzugefügt" nehmen (beim Import setzt importDeck "jetzt")
                if added[key] == nil { added[key] = file.modified.timeIntervalSince1970 }
                found.append(Deck(url: file.url,
                                  title: title(of: file.url, modified: file.modified),
                                  builtIn: builtIn,
                                  added: Date(timeIntervalSince1970: added[key]!),
                                  lastOpened: opened[key].map { Date(timeIntervalSince1970: $0) },
                                  modified: file.modified,
                                  size: file.size))
            }
        }
        // Angaben zu Dateien, die es nicht mehr gibt, vergessen
        let keys = Set(found.map(\.key))
        added = added.filter { keys.contains($0.key) || $0.key.hasPrefix("b:") }
        defaults.set(added, forKey: Keys.added)
        defaults.set(opened.filter { keys.contains($0.key) || $0.key.hasPrefix("b:") }, forKey: Keys.opened)

        if found != decks { decks = found }
        if hiddenFound != hiddenCount { hiddenCount = hiddenFound }
        ThumbnailStore.shared.prune(keeping: Set(found.map(\.thumbnailKey)))
    }

    func importDeck(from url: URL) {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }

        if Self.isJSON(url) {
            if let deck = convertJSON(at: url) {
                if url.path.contains("/Inbox/") || url.deletingLastPathComponent().standardizedFileURL.path == documents.standardizedFileURL.path {
                    try? fm.removeItem(at: url)
                }
                message = L("„{0}“ wurde {1}.", deck.title, deck.replaced ? L("aktualisiert") : L("importiert"))
            }
            reload()
            return
        }
        guard Self.isHTML(url) else {
            message = L("„{0}“ ist weder eine HTML- noch eine JSON-Präsentation.", url.lastPathComponent)
            return
        }
        // Liegt schon in unserem Ordner (z. B. aus der Dateien-App heraus geöffnet)
        if url.deletingLastPathComponent().standardizedFileURL.path == documents.standardizedFileURL.path {
            reload()
            return
        }
        let destination = documents.appendingPathComponent(url.lastPathComponent)
        let replaced = fm.fileExists(atPath: destination.path)
        do {
            if replaced { try fm.removeItem(at: destination) }
            try fm.copyItem(at: url, to: destination)
            if url.path.contains("/Inbox/") { try? fm.removeItem(at: url) }
            setDate(Date(), for: "i:" + destination.lastPathComponent, in: Keys.added)
            message = L("„{0}“ wurde {1}.", Self.title(of: destination), replaced ? L("aktualisiert") : L("importiert"))
        } catch {
            message = L("Import fehlgeschlagen: {0}", error.localizedDescription)
        }
        reload()
    }

    /// Importierte: Datei löschen. Mitgelieferte: ausblenden (wiederherstellbar).
    func delete(_ decks: [Deck]) {
        var hidden = defaults.stringArray(forKey: Keys.hidden) ?? []
        for deck in decks {
            if deck.builtIn {
                if !hidden.contains(deck.fileName) { hidden.append(deck.fileName) }
            } else {
                try? fm.removeItem(at: deck.url)
            }
        }
        defaults.set(hidden, forKey: Keys.hidden)
        reload()
    }

    /// Alle ausgeblendeten mitgelieferten Präsentationen wieder anzeigen
    func restoreBuiltIn() {
        defaults.removeObject(forKey: Keys.hidden)
        reload()
    }

    /// Merkt sich, wann eine Präsentation zuletzt geöffnet wurde (für "Zuletzt geöffnet")
    func markOpened(_ deck: Deck) {
        setDate(Date(), for: deck.key, in: Keys.opened)
        reload()
    }

    // MARK: - Hilfsfunktionen

    private func setDate(_ date: Date, for key: String, in store: String) {
        var values = defaults.dictionary(forKey: store) as? [String: Double] ?? [:]
        values[key] = date.timeIntervalSince1970
        defaults.set(values, forKey: store)
    }

    private func htmlFiles(in dir: URL) -> [(url: URL, modified: Date, size: Int)] {
        let keys: [URLResourceKey] = [.contentModificationDateKey, .fileSizeKey, .isRegularFileKey]
        let urls = (try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: keys,
                                                options: [.skipsHiddenFiles])) ?? []
        return urls.compactMap { url -> (url: URL, modified: Date, size: Int)? in
            guard Self.isHTML(url), let values = try? url.resourceValues(forKeys: Set(keys)),
                  values.isRegularFile == true else { return nil }
            return (url, values.contentModificationDate ?? Date(timeIntervalSince1970: 0), values.fileSize ?? 0)
        }
    }

    private func title(of url: URL, modified: Date) -> String {
        let cacheKey = "\(url.path)|\(modified.timeIntervalSince1970)"
        if let title = titles[cacheKey] { return title }
        let title = Self.title(of: url)
        titles[cacheKey] = title
        return title
    }

    /// Dateien, die das System beim "Öffnen in" in Documents/Inbox ablegt, in den Hauptordner holen
    private func collectInbox() {
        let inbox = documents.appendingPathComponent("Inbox")
        guard let items = try? fm.contentsOfDirectory(at: inbox, includingPropertiesForKeys: nil) else { return }
        for item in items where Self.isHTML(item) || Self.isJSON(item) {
            let destination = documents.appendingPathComponent(item.lastPathComponent)
            try? fm.removeItem(at: destination)
            if (try? fm.moveItem(at: item, to: destination)) != nil {
                setDate(Date(), for: "i:" + destination.lastPathComponent, in: Keys.added)
            }
        }
    }

    // MARK: - JSON-Präsentationen

    /// JSON-Dateien, die neben dem Import im Ordner der App liegen (Dateien-App, iTunes, Inbox), in HTML verwandeln.
    /// Klappt es, wird die JSON-Datei gelöscht (sonst käme eine gelöschte Präsentation beim nächsten Mal wieder).
    /// Klappt es nicht, bleibt sie liegen und die Meldung erscheint einmal.
    private var failedJSON: Set<String> = []

    private func convertLooseJSON() {
        let keys: [URLResourceKey] = [.contentModificationDateKey]
        let urls = (try? fm.contentsOfDirectory(at: documents, includingPropertiesForKeys: keys, options: [.skipsHiddenFiles])) ?? []
        for url in urls where Self.isJSON(url) {
            let stamp = "\(url.lastPathComponent)|\((try? url.resourceValues(forKeys: Set(keys)).contentModificationDate?.timeIntervalSince1970) ?? 0)"
            if failedJSON.contains(stamp) { continue }
            if convertJSON(at: url) != nil {
                try? fm.removeItem(at: url)
            } else {
                failedJSON.insert(stamp)
            }
        }
    }

    /// Macht aus einer JSON-Präsentation eine HTML-Datei gleichen Namens im Ordner der App. nil = Fehler (steht in `message`).
    @discardableResult
    private func convertJSON(at url: URL) -> (title: String, replaced: Bool)? {
        do {
            let result = try JSONDeckBuilder.build(fromJSON: Data(contentsOf: url))
            let destination = documents.appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".html")
            let replaced = fm.fileExists(atPath: destination.path)
            try result.html.write(to: destination, atomically: true, encoding: .utf8)
            setDate(Date(), for: "i:" + destination.lastPathComponent, in: Keys.added)
            return (result.title, replaced)
        } catch {
            message = L("„{0}“ ließ sich nicht öffnen:\n{1}", url.lastPathComponent, error.localizedDescription)
            return nil
        }
    }

    private static func isJSON(_ url: URL) -> Bool {
        url.pathExtension.lowercased() == "json"
    }

    private static func isHTML(_ url: URL) -> Bool {
        ["html", "htm"].contains(url.pathExtension.lowercased())
    }

    /// Liest den <title> aus dem Anfang der Datei, sonst den Dateinamen
    static func title(of url: URL) -> String {
        if let handle = try? FileHandle(forReadingFrom: url) {
            defer { try? handle.close() }
            let data = (try? handle.read(upToCount: 16_384)) ?? Data()
            let text = String(decoding: data, as: UTF8.self)
            if let start = text.range(of: "<title>", options: .caseInsensitive),
               let end = text.range(of: "</title>", options: .caseInsensitive,
                                    range: start.upperBound..<text.endIndex) {
                let title = text[start.upperBound..<end.lowerBound]
                    .trimmingCharacters(in: .whitespacesAndNewlines)
                    .replacingOccurrences(of: "&amp;", with: "&")
                if !title.isEmpty { return title }
            }
        }
        return url.deletingPathExtension().lastPathComponent
    }
}

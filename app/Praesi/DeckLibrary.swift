import Foundation

struct Deck: Identifiable, Hashable {
    let url: URL
    let title: String
    let builtIn: Bool
    var id: URL { url }
}

/// Findet die Präsentationen: mitgelieferte (im App-Bundle, Ordner "decks") und importierte
/// (im Dokumente-Ordner der App, sichtbar in der Dateien-App unter "Auf meinem iPad → Praesi").
@MainActor
final class DeckLibrary: ObservableObject {
    static let shared = DeckLibrary()

    @Published private(set) var builtIn: [Deck] = []
    @Published private(set) var imported: [Deck] = []
    /// Meldung für den Nutzer (Import erfolgreich/fehlgeschlagen)
    @Published var message: String?

    private let fm = FileManager.default
    var documents: URL { fm.urls(for: .documentDirectory, in: .userDomainMask)[0] }

    private init() {
        reload()
    }

    func reload() {
        collectInbox()
        if let dir = Bundle.main.url(forResource: "decks", withExtension: nil) {
            builtIn = decks(in: dir, builtIn: true)
        }
        imported = decks(in: documents, builtIn: false)
    }

    func importDeck(from url: URL) {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }

        guard Self.isHTML(url) else {
            message = "„\(url.lastPathComponent)“ ist keine HTML-Datei."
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
            message = "„\(Self.title(of: destination))“ wurde \(replaced ? "aktualisiert" : "importiert")."
        } catch {
            message = "Import fehlgeschlagen: \(error.localizedDescription)"
        }
        reload()
    }

    func delete(_ deck: Deck) {
        guard !deck.builtIn else { return }
        try? fm.removeItem(at: deck.url)
        reload()
    }

    // MARK: - Hilfsfunktionen

    private func decks(in dir: URL, builtIn: Bool) -> [Deck] {
        let urls = (try? fm.contentsOfDirectory(at: dir, includingPropertiesForKeys: nil,
                                                options: [.skipsHiddenFiles])) ?? []
        return urls
            .filter { Self.isHTML($0) && !(builtIn && $0.lastPathComponent.lowercased() == "index.html") }
            .map { Deck(url: $0, title: Self.title(of: $0), builtIn: builtIn) }
            .sorted { $0.title.localizedStandardCompare($1.title) == .orderedAscending }
    }

    /// Dateien, die das System beim "Öffnen in" in Documents/Inbox ablegt, in den Hauptordner holen
    private func collectInbox() {
        let inbox = documents.appendingPathComponent("Inbox")
        guard let items = try? fm.contentsOfDirectory(at: inbox, includingPropertiesForKeys: nil) else { return }
        for item in items where Self.isHTML(item) {
            let destination = documents.appendingPathComponent(item.lastPathComponent)
            try? fm.removeItem(at: destination)
            try? fm.moveItem(at: item, to: destination)
        }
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

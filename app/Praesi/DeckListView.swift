import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// Reihenfolge in der Übersicht
enum DeckSort: String, CaseIterable, Identifiable {
    case newest, oldest, recent, nameAZ, nameZA

    var id: Self { self }

    var label: String {
        switch self {
        case .newest: return "Neueste zuerst"
        case .oldest: return "Älteste zuerst"
        case .recent: return "Zuletzt geöffnet"
        case .nameAZ: return "Name A–Z"
        case .nameZA: return "Name Z–A"
        }
    }

    var icon: String {
        switch self {
        case .newest: return "calendar.badge.plus"
        case .oldest: return "calendar"
        case .recent: return "clock"
        case .nameAZ: return "textformat"
        case .nameZA: return "textformat"
        }
    }

    func sorted(_ decks: [Deck]) -> [Deck] {
        let byName: (Deck, Deck) -> Bool = { $0.title.localizedStandardCompare($1.title) == .orderedAscending }
        switch self {
        case .newest:
            return decks.sorted { $0.added != $1.added ? $0.added > $1.added : byName($0, $1) }
        case .oldest:
            return decks.sorted { $0.added != $1.added ? $0.added < $1.added : byName($0, $1) }
        case .recent:
            return decks.sorted { a, b in
                switch (a.lastOpened, b.lastOpened) {
                case let (x?, y?): return x != y ? x > y : byName(a, b)
                case (.some, .none): return true
                case (.none, .some): return false
                case (.none, .none): return a.added != b.added ? a.added > b.added : byName(a, b)
                }
            }
        case .nameAZ:
            return decks.sorted(by: byName)
        case .nameZA:
            return decks.sorted { byName($1, $0) }
        }
    }
}

/// Welche Präsentationen die Übersicht zeigt
enum DeckFilter: String, CaseIterable, Identifiable {
    case all, imported, builtIn

    var id: Self { self }

    var label: String {
        switch self {
        case .all: return "Alle"
        case .imported: return "Importiert"
        case .builtIn: return "Mitgeliefert"
        }
    }

    func matches(_ deck: Deck) -> Bool {
        switch self {
        case .all: return true
        case .imported: return !deck.builtIn
        case .builtIn: return deck.builtIn
        }
    }
}

/// Startbildschirm wie bei PowerPoint: oben "Neu erstellen" (neue Präsentation und Designs in Kategorien),
/// darunter die eigenen Präsentationen als Raster (mit Vorschaubild) oder Liste,
/// mit Suche, Sortieren, Filtern, Auswählen und Löschen. Öffnen, Importieren, Teilen und PDF
/// übernimmt der RootViewController.
struct DeckListView: View {
    @ObservedObject var library: DeckLibrary
    let onOpen: (Deck) -> Void
    /// Beispiel-Deck eines Designs zeigen (zählt nicht als "zuletzt geöffnet")
    let onPreview: (Deck) -> Void
    let onImport: () -> Void
    let onShare: (Deck) -> Void
    let onPDF: (Deck) -> Void

    @AppStorage("deckSort") private var sort: DeckSort = .newest
    @AppStorage("deckFilter") private var filter: DeckFilter = .all
    @AppStorage("deckGrid") private var grid = true
    @State private var query = ""
    @State private var selecting = false
    @State private var selection = Set<URL>()
    @State private var pendingDelete: [Deck] = []
    @State private var confirmDelete = false
    @State private var showHelp = false
    @State private var shownTemplate: DesignTemplate?
    @State private var newRequest: NewDeckRequest?

    // Ausdrücklich, weil die privaten @State-Werte den automatischen Initializer privat machen würden
    init(library: DeckLibrary, onOpen: @escaping (Deck) -> Void, onPreview: @escaping (Deck) -> Void,
         onImport: @escaping () -> Void, onShare: @escaping (Deck) -> Void, onPDF: @escaping (Deck) -> Void) {
        _library = ObservedObject(wrappedValue: library)
        self.onOpen = onOpen
        self.onPreview = onPreview
        self.onImport = onImport
        self.onShare = onShare
        self.onPDF = onPDF
    }

    /// Gefiltert, durchsucht und sortiert
    private var visible: [Deck] {
        let text = query.trimmingCharacters(in: .whitespacesAndNewlines)
        let list = library.decks.filter { deck in
            filter.matches(deck) && (text.isEmpty
                || deck.title.localizedStandardContains(text)
                || deck.fileName.localizedStandardContains(text))
        }
        return sort.sorted(list)
    }

    var body: some View {
        NavigationStack {
            content
                .navigationTitle(selecting ? "\(selection.count) ausgewählt" : "Präsentationen")
                .navigationBarTitleDisplayMode(selecting ? .inline : .automatic)
                .searchable(text: $query, placement: .navigationBarDrawer(displayMode: .always),
                            prompt: "Titel oder Dateiname")
                .toolbar { toolbar }
                .confirmationDialog(deleteTitle, isPresented: $confirmDelete, titleVisibility: .visible) {
                    Button(pendingDelete.count == 1 ? "Löschen" : "\(pendingDelete.count) löschen", role: .destructive) {
                        library.delete(pendingDelete)
                        selection.subtract(pendingDelete.map(\.url))
                        if selection.isEmpty { selecting = false }
                    }
                    Button("Abbrechen", role: .cancel) {}
                } message: {
                    Text(deleteMessage)
                }
                .alert("Praesi", isPresented: Binding(
                    get: { library.message != nil },
                    set: { if !$0 { library.message = nil } }
                )) {
                    Button("OK", role: .cancel) {}
                } message: {
                    Text(library.message ?? "")
                }
                .sheet(isPresented: $showHelp) { HelpSheet() }
                .sheet(item: $shownTemplate) { template in
                    TemplateSheet(template: template, onPreview: preview, onCreate: { template in
                        shownTemplate = nil
                        // Erst das eine Blatt schließen, dann das nächste öffnen
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.45) { newRequest = NewDeckRequest(template: template) }
                    })
                }
                .sheet(item: $newRequest) { request in
                    NewDeckSheet(template: request.template, onImport: onImport)
                }
        }
    }

    /// "Neu erstellen" nur ohne Suche und ohne Auswahl, und nur, wenn die App die Galerie mitbringt
    private var showCreate: Bool {
        !selecting && query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty && TemplateGallery.available
    }

    private var createSection: some View {
        CreateSection(onNew: { newRequest = NewDeckRequest(template: $0) },
                      onTemplate: { shownTemplate = $0 })
    }

    /// Beispiel-Deck bauen und zeigen
    private func preview(_ template: DesignTemplate) {
        shownTemplate = nil
        do {
            onPreview(try TemplateGallery.sampleDeck(template))
        } catch {
            library.message = "Das Beispiel ließ sich nicht öffnen:\n\(error.localizedDescription)"
        }
    }

    // MARK: Inhalt

    @ViewBuilder
    private var content: some View {
        let decks = visible
        if grid {
            ScrollView {
                VStack(alignment: .leading, spacing: 30) {
                    if showCreate { createSection }
                    VStack(alignment: .leading, spacing: 16) {
                        if showCreate {
                            Text("Meine Präsentationen")
                                .font(.title2.bold())
                        }
                        header
                        if library.decks.isEmpty {
                            emptyLibrary
                        } else if decks.isEmpty {
                            noResults.padding(.top, 8)
                        } else {
                            LazyVGrid(columns: [GridItem(.adaptive(minimum: 240, maximum: 360), spacing: 20, alignment: .top)],
                                      alignment: .leading, spacing: 26) {
                                ForEach(decks) { deck in
                                    Button { tap(deck) } label: {
                                        DeckCard(deck: deck, subtitle: subtitle(deck), selecting: selecting,
                                                 selected: selection.contains(deck.url))
                                    }
                                    .buttonStyle(.plain)
                                    .contextMenu { menu(for: deck) }
                                }
                            }
                        }
                    }
                    .padding(.horizontal, 20)
                }
                .padding(.top, 6)
                .padding(.bottom, 32)
            }
        } else {
            List {
                if showCreate {
                    Section {
                        createSection
                            .padding(.vertical, 8)
                            .listRowInsets(EdgeInsets())
                            .listRowBackground(Color.clear)
                    }
                }
                Section {
                    if library.decks.isEmpty {
                        emptyLibrary.listRowBackground(Color.clear)
                    } else if decks.isEmpty {
                        noResults.listRowBackground(Color.clear)
                    }
                    ForEach(decks) { deck in row(deck) }
                } header: {
                    VStack(alignment: .leading, spacing: 10) {
                        if showCreate {
                            Text("Meine Präsentationen")
                                .font(.title2.bold())
                                .foregroundStyle(.primary)
                        }
                        header
                    }
                    .textCase(nil)
                }
            }
        }
    }

    /// Noch keine einzige Präsentation in der App
    private var emptyLibrary: some View {
        ContentUnavailableView {
            Label("Noch keine Präsentationen", systemImage: "rectangle.stack")
        } description: {
            Text("Oben eine neue anfangen, oder importieren: Knopf oben rechts, „Teilen → Praesi“ oder die Dateien-App (Auf meinem iPad → Praesi).")
        } actions: {
            Button("Importieren", action: onImport)
                .buttonStyle(.borderedProminent)
            if library.hiddenCount > 0 {
                Button("Mitgelieferte wiederherstellen") { library.restoreBuiltIn() }
            }
        }
    }

    /// Filter (Alle / Importiert / Mitgeliefert) und Anzahl
    private var header: some View {
        HStack(spacing: 14) {
            Picker("Anzeigen", selection: $filter) {
                ForEach(DeckFilter.allCases) { Text($0.label).tag($0) }
            }
            .pickerStyle(.segmented)
            .frame(maxWidth: 380)
            Spacer(minLength: 0)
            Text(countText)
                .font(.subheadline)
                .foregroundStyle(.secondary)
                .monospacedDigit()
        }
    }

    private var countText: String {
        let shown = visible.count
        return shown == 1 ? "1 Präsentation" : "\(shown) Präsentationen"
    }

    @ViewBuilder
    private var noResults: some View {
        if !query.trimmingCharacters(in: .whitespaces).isEmpty {
            ContentUnavailableView.search(text: query)
        } else if filter == .imported {
            ContentUnavailableView {
                Label("Noch keine importierten", systemImage: "square.and.arrow.down")
            } description: {
                Text("Über den Knopf oben rechts, „Teilen → Praesi“ oder die Dateien-App (Auf meinem iPad → Praesi).")
            } actions: {
                Button("Importieren", action: onImport)
            }
        } else {
            ContentUnavailableView {
                Label("Keine mitgelieferten", systemImage: "shippingbox")
            } description: {
                Text(library.hiddenCount > 0 ? "Du hast alle mitgelieferten Präsentationen gelöscht." : "")
            } actions: {
                if library.hiddenCount > 0 {
                    Button("Wiederherstellen") { library.restoreBuiltIn() }
                }
            }
        }
    }

    private func row(_ deck: Deck) -> some View {
        Button { tap(deck) } label: {
            HStack(spacing: 14) {
                if selecting {
                    Image(systemName: selection.contains(deck.url) ? "checkmark.circle.fill" : "circle")
                        .font(.title2)
                        .foregroundStyle(selection.contains(deck.url) ? Color.accentColor : Color.secondary)
                }
                DeckThumbnail(deck: deck, cornerRadius: 8)
                    .frame(width: 128)
                VStack(alignment: .leading, spacing: 3) {
                    Text(deck.title)
                        .font(.headline)
                        .foregroundStyle(.primary)
                        .lineLimit(2)
                    Text(subtitle(deck))
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                Spacer(minLength: 0)
            }
            .padding(.vertical, 4)
        }
        .contextMenu { menu(for: deck) }
        .swipeActions(edge: .trailing) {
            Button { askDelete([deck]) } label: {
                Label("Löschen", systemImage: "trash")
            }
            .tint(.red)
        }
    }

    @ViewBuilder
    private func menu(for deck: Deck) -> some View {
        Button { onOpen(deck) } label: { Label("Präsentieren", systemImage: "play.fill") }
        Button { onShare(deck) } label: { Label("Teilen …", systemImage: "square.and.arrow.up") }
        Button { onPDF(deck) } label: { Label("PDF für Lehrkraft", systemImage: "doc.richtext") }
        Divider()
        Button(role: .destructive) { askDelete([deck]) } label: { Label("Löschen", systemImage: "trash") }
    }

    private func subtitle(_ deck: Deck) -> String {
        let when: String
        if sort == .recent {
            when = deck.lastOpened.map { "Geöffnet " + $0.formatted(.relative(presentation: .named)) } ?? "Noch nie geöffnet"
        } else {
            when = deck.added.formatted(date: .abbreviated, time: .omitted)
        }
        return deck.builtIn ? "Mitgeliefert · " + when : when
    }

    // MARK: Leiste oben

    @ToolbarContentBuilder
    private var toolbar: some ToolbarContent {
        if selecting {
            ToolbarItem(placement: .cancellationAction) {
                Button("Fertig") {
                    selecting = false
                    selection.removeAll()
                }
            }
            ToolbarItemGroup(placement: .primaryAction) {
                Button(allSelected ? "Keine auswählen" : "Alle auswählen") {
                    selection = allSelected ? [] : Set(visible.map(\.url))
                }
                Button(selection.isEmpty ? "Löschen" : "Löschen (\(selection.count))", role: .destructive) {
                    askDelete(library.decks.filter { selection.contains($0.url) })
                }
                .disabled(selection.isEmpty)
            }
        } else {
            ToolbarItemGroup(placement: .primaryAction) {
                Menu {
                    Picker("Sortieren", selection: $sort) {
                        ForEach(DeckSort.allCases) { Label($0.label, systemImage: $0.icon).tag($0) }
                    }
                } label: {
                    Label("Sortieren", systemImage: "arrow.up.arrow.down")
                }
                Menu {
                    Picker("Darstellung", selection: $grid) {
                        Label("Raster", systemImage: "square.grid.2x2").tag(true)
                        Label("Liste", systemImage: "list.bullet").tag(false)
                    }
                    Button { selecting = true } label: { Label("Auswählen", systemImage: "checkmark.circle") }
                    if library.hiddenCount > 0 {
                        Button { library.restoreBuiltIn() } label: {
                            Label("Mitgelieferte wiederherstellen (\(library.hiddenCount))", systemImage: "arrow.uturn.backward")
                        }
                    }
                    Divider()
                    Button { showHelp = true } label: { Label("Hilfe", systemImage: "questionmark.circle") }
                } label: {
                    Label("Mehr", systemImage: "ellipsis.circle")
                }
                Button(action: onImport) {
                    Label("Importieren", systemImage: "square.and.arrow.down")
                }
            }
        }
    }

    private var allSelected: Bool {
        let shown = Set(visible.map(\.url))
        return !shown.isEmpty && shown.isSubset(of: selection)
    }

    // MARK: Aktionen

    private func tap(_ deck: Deck) {
        guard selecting else { onOpen(deck); return }
        if selection.contains(deck.url) {
            selection.remove(deck.url)
        } else {
            selection.insert(deck.url)
        }
    }

    private func askDelete(_ decks: [Deck]) {
        guard !decks.isEmpty else { return }
        pendingDelete = decks
        confirmDelete = true
    }

    private var deleteTitle: String {
        pendingDelete.count == 1 ? "„\(pendingDelete[0].title)“ löschen?" : "\(pendingDelete.count) Präsentationen löschen?"
    }

    private var deleteMessage: String {
        let builtIn = pendingDelete.contains { $0.builtIn }
        let imported = pendingDelete.contains { !$0.builtIn }
        var parts: [String] = []
        if imported { parts.append("Importierte Präsentationen werden vom iPad gelöscht.") }
        if builtIn { parts.append("Mitgelieferte holst du jederzeit über ⋯ → „Mitgelieferte wiederherstellen“ zurück.") }
        return parts.joined(separator: " ")
    }
}

/// Karte im Raster: Vorschaubild, Titel, Datum
private struct DeckCard: View {
    let deck: Deck
    let subtitle: String
    let selecting: Bool
    let selected: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 10) {
            DeckThumbnail(deck: deck)
                .overlay {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .strokeBorder(selected ? Color.accentColor : Color.primary.opacity(0.12), lineWidth: selected ? 3 : 1)
                }
                .overlay(alignment: .topTrailing) {
                    if selecting {
                        Image(systemName: selected ? "checkmark.circle.fill" : "circle")
                            .font(.title)
                            .foregroundStyle(selected ? Color.accentColor : Color.white)
                            .background(Circle().fill(Color.black.opacity(selected ? 0 : 0.25)))
                            .padding(10)
                    }
                }
                .shadow(color: .black.opacity(0.12), radius: 8, y: 3)
            VStack(alignment: .leading, spacing: 3) {
                Text(deck.title)
                    .font(.headline)
                    .foregroundStyle(.primary)
                    .lineLimit(2)
                    .multilineTextAlignment(.leading)
                Text(subtitle)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            .padding(.horizontal, 2)
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityAddTraits(selected ? [.isSelected] : [])
    }
}

/// Vorschaubild der ersten Folie (16:9), mit Platzhalter, solange es noch entsteht
@MainActor
struct DeckThumbnail: View {
    let deck: Deck
    let cornerRadius: CGFloat
    @State private var image: UIImage?

    init(deck: Deck, cornerRadius: CGFloat = 14) {
        self.deck = deck
        self.cornerRadius = cornerRadius
        _image = State(initialValue: ThumbnailStore.shared.cached(deck))
    }

    var body: some View {
        Color.black
            .aspectRatio(16.0 / 9.0, contentMode: .fit)
            .overlay {
                if let image {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFill()
                } else {
                    LinearGradient(colors: [Color(white: 0.27), Color(white: 0.14)],
                                   startPoint: .topLeading, endPoint: .bottomTrailing)
                        .overlay {
                            Image(systemName: "play.rectangle")
                                .font(.system(size: 28))
                                .foregroundStyle(.white.opacity(0.45))
                        }
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .task(id: deck.thumbnailKey) {
                if let loaded = await ThumbnailStore.shared.thumbnail(for: deck) {
                    image = loaded
                }
            }
    }
}

/// Kurze Hilfe (früher stand das unten in der Liste)
private struct HelpSheet: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                Section("Neu erstellen") {
                    Label("Neue Präsentation: oben auf die Kachel mit dem Plus tippen, Thema, Dauer und Design wählen, „Auftrag für Claude kopieren“ und in Claude einfügen. Die fertige .json-Datei danach importieren. Später erstellt die App sie selbst.", systemImage: "plus.rectangle")
                    Label("Stile: Unter „Stile“ stehen sieben, die ganz verschieden gebaut sind. Antippen, dann „Beispiel ansehen“. Die anderen Kategorien (Schule, Geschichte …) haben den klassischen Aufbau, ihre Farben passen auch zu den sieben Stilen.", systemImage: "square.grid.2x2")
                }
                Section("Referentenansicht") {
                    Label("Groß steht, was du jetzt sagst, darunter, was mit dem nächsten Klick kommt (auch „Übergabe an …“ bei Partnern). Rechts die Folien, der Ablauf und Rückfragen zur Folie.", systemImage: "text.alignleft")
                    Label("Die Uhr startet mit dem ersten Weiter und zeigt, ob du hinter oder vor dem Plan bist. Mit Dauer in der Präsentation rechnet der Plan auf diese Zeit hin.", systemImage: "timer")
                    Label("„Üben“ blendet den Text schrittweise aus: erst nur Anfangsbuchstaben, dann nur die Folie (antippen zeigt den Text kurz).", systemImage: "graduationcap")
                }
                Section("Vortragen") {
                    Label("Apple TV: Kontrollzentrum öffnen, „Bildschirmsynchronisierung“ antippen und das Apple TV wählen. Oder ein Kabel anstecken. Dann die Präsentation öffnen.", systemImage: "tv")
                    Label("Der Fernseher zeigt nur die Folien, das iPad die Referentenansicht. Ohne Fernseher zeigt das iPad die Folien: rechts tippen für weiter, im linken Drittel für zurück.", systemImage: "ipad.landscape")
                    Label("Referentenansicht ohne Fernseher, z. B. zum Üben: oben rechts auf den runden Knopf mit dem Zettel tippen. Zurück mit „Folien auf dem iPad zeigen“. Die App merkt sich deine Wahl. Sobald du den Bildschirm teilst, zeigt der Fernseher trotzdem automatisch nur die Folien.", systemImage: "note.text")
                    Label("Partner: In der Präsentation oben auf „Partner“ tippen (ohne Fernseher: runder Knopf neben dem X). Dein Partner scannt den QR-Code und sieht die Referentenansicht auf seinem Handy, mit seinem eigenen Skript.", systemImage: "person.2")
                }
                Section("Präsentationen") {
                    Label("Importieren: Knopf oben rechts, „Teilen → Praesi“ oder in der Dateien-App unter „Auf meinem iPad → Praesi“ ablegen.", systemImage: "square.and.arrow.down")
                    Label("Suchen, sortieren (Datum, Name, zuletzt geöffnet) und zwischen Raster und Liste wechseln: oben rechts.", systemImage: "arrow.up.arrow.down")
                    Label("Lange auf eine Präsentation drücken: Präsentieren, Teilen, PDF, Löschen. Mehrere auf einmal: ⋯ → Auswählen.", systemImage: "hand.tap")
                    Label("PDF für die Lehrkraft: lange drücken → „PDF für Lehrkraft“. Nur die Folien, jede fertig aufgebaut, ohne Sprechtext. Danach per Mail, AirDrop oder „In Dateien sichern“ weitergeben.", systemImage: "doc.richtext")
                    Label("Gelöschte mitgelieferte Präsentationen holst du über ⋯ → „Mitgelieferte wiederherstellen“ zurück.", systemImage: "arrow.uturn.backward")
                }
            }
            .navigationTitle("Hilfe")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Fertig") { dismiss() }
                }
            }
        }
    }
}

/// UIKit-Hülle um die Übersicht, damit die Präsentation als echter UIKit-View-Controller
/// bildschirmfüllend darüber erscheint (nötig für den Scene Accessory ab iPadOS 27).
final class RootViewController: UIViewController, UIDocumentPickerDelegate {
    override func viewDidLoad() {
        super.viewDidLoad()
        let list = DeckListView(
            library: DeckLibrary.shared,
            onOpen: { [weak self] deck in self?.open(deck) },
            onPreview: { [weak self] deck in self?.open(deck, remember: false) },
            onImport: { [weak self] in self?.showImporter() },
            onShare: { [weak self] deck in self?.share(deck.url) },
            onPDF: { [weak self] deck in self?.exportPDF(deck) }
        )
        let host = UIHostingController(rootView: list)
        addChild(host)
        host.view.frame = view.bounds
        host.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(host.view)
        host.didMove(toParent: self)
        // Vorschaubilder werden verdeckt hinter der Übersicht gezeichnet
        ThumbnailStore.shared.hostView = view
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        ThumbnailStore.shared.paused = false   // z. B. nach dem Beenden einer Präsentation
    }

    private func open(_ deck: Deck, remember: Bool = true, attempt: Int = 0) {
        // Ein Menü oder Blatt (z. B. lange gedrückt → Präsentieren, Design ansehen) schließt gerade noch: kurz warten
        if presentedViewController != nil {
            guard attempt < 25 else { return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in
                self?.open(deck, remember: remember, attempt: attempt + 1)
            }
            return
        }
        ThumbnailStore.shared.paused = true
        if remember { DeckLibrary.shared.markOpened(deck) }
        let presentation = PresentationViewController(deck: deck)
        presentation.modalPresentationStyle = .fullScreen
        present(presentation, animated: true)
    }

    /// Teilen-Menü für eine Datei (Präsentation oder PDF): AirDrop, Mail, In Dateien sichern …
    private func share(_ file: URL, attempt: Int = 0) {
        if presentedViewController != nil {
            guard attempt < 15 else { return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in self?.share(file, attempt: attempt + 1) }
            return
        }
        let activity = UIActivityViewController(activityItems: [file], applicationActivities: nil)
        if let popover = activity.popoverPresentationController {
            popover.sourceView = view
            popover.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            popover.permittedArrowDirections = []
        }
        present(activity, animated: true)
    }

    /// Läuft gerade ein PDF-Export? (nur einer gleichzeitig)
    private var exporter: PDFExporter?

    /// PDF für die Lehrkraft erzeugen (mit Fortschritt und Abbrechen), danach das Teilen-Menü zeigen
    private func exportPDF(_ deck: Deck, attempt: Int = 0) {
        if presentedViewController != nil {
            guard attempt < 15 else { return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in self?.exportPDF(deck, attempt: attempt + 1) }
            return
        }
        guard exporter == nil else { return }
        let exporter = PDFExporter()
        self.exporter = exporter
        ThumbnailStore.shared.paused = true

        let alert = UIAlertController(title: "PDF wird erstellt", message: deck.title, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Abbrechen", style: .cancel) { [weak self] _ in
            exporter.cancel()
            self?.finishExport(exporter)
        })
        present(alert, animated: true)

        Task {
            do {
                let file = try await exporter.export(deck, in: self.view) { done, total in
                    alert.message = "\(deck.title)\nFolie \(done) von \(total)"
                }
                guard !exporter.cancelled else { return }
                self.finishExport(exporter)
                self.closeAlert(alert) { self.share(file) }
            } catch {
                guard !exporter.cancelled, !(error is CancellationError) else { return }
                self.finishExport(exporter)
                self.closeAlert(alert) {
                    let failed = UIAlertController(title: "PDF konnte nicht erstellt werden",
                                                   message: error.localizedDescription, preferredStyle: .alert)
                    failed.addAction(UIAlertAction(title: "OK", style: .default))
                    self.present(failed, animated: true)
                }
            }
        }
    }

    private func finishExport(_ finished: PDFExporter) {
        guard exporter === finished else { return }
        exporter = nil
        ThumbnailStore.shared.paused = false
    }

    /// Fortschrittsfenster schließen, danach `next` (auch wenn es schon zu ist)
    private func closeAlert(_ alert: UIAlertController, then next: @escaping () -> Void) {
        if alert.presentingViewController != nil {
            alert.dismiss(animated: true, completion: next)
        } else {
            next()
        }
    }

    private func showImporter(attempt: Int = 0) {
        // Ein Blatt (z. B. "Neue Präsentation") schließt gerade noch: kurz warten
        if presentedViewController != nil {
            guard attempt < 25 else { return }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in self?.showImporter(attempt: attempt + 1) }
            return
        }
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.html, .json], asCopy: true)
        picker.allowsMultipleSelection = true
        picker.delegate = self
        present(picker, animated: true)
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        for url in urls {
            DeckLibrary.shared.importDeck(from: url)
        }
    }
}

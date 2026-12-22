import SwiftUI
import UIKit

/// Eine Vorlage in der Galerie des Startbildschirms: einer der sieben Stile ("design" der Engine, eigene Bauweise)
/// oder eine Farbwelt ("style" der Engine, klassischer Aufbau; ihre Farben passen auch zu jedem der sieben Stile).
/// Kommt aus Player/gallery.json (erzeugt von `python3 engine/build.py --player` aus engine/galerie/galerie.json).
struct DesignTemplate: Identifiable, Hashable, Decodable {
    let id: String
    let name: String
    let group: String
    let pick: Bool
    /// "design" = einer der sieben Stile, sonst Farbwelt
    let kind: String?
    /// Wie es aussieht (aus der Kommentarzeile des Styles)
    let look: String
    /// "Passt zu: …"
    let fits: String
    /// Titel des Beispiel-Decks
    let title: String
    let bg: String
    let ink: String
    let accent: String

    var isDesign: Bool { kind == "design" }
}

/// Galerie: Kategorien, Vorlagen, Vorschaubilder, Beispiel-Decks und der Prompt für Claude.
/// Wird nur vom Startbildschirm aus benutzt (Hauptthread).
enum TemplateGallery {
    private struct Catalog: Decodable {
        let groups: [String]
        let templates: [DesignTemplate]
    }

    static let recommended = "Stile"
    static let all = "Alle"

    private static let player = Bundle.main.url(forResource: "Player", withExtension: nil)
    private static let catalog: Catalog? = {
        guard let url = player?.appendingPathComponent("gallery.json"),
              let data = try? Data(contentsOf: url) else { return nil }
        return try? JSONDecoder().decode(Catalog.self, from: data)
    }()
    private static var previews: [String: UIImage] = [:]

    static var available: Bool { !(catalog?.templates.isEmpty ?? true) }
    static var groups: [String] { catalog?.groups ?? [] }
    static var templates: [DesignTemplate] { catalog?.templates ?? [] }

    static func templates(in group: String) -> [DesignTemplate] {
        switch group {
        case recommended: return templates.filter(\.pick)
        case all: return templates
        default: return templates.filter { $0.group == group }
        }
    }

    /// Titelfolie des Beispiel-Decks (Player/previews/NAME.jpg, erzeugt mit engine/previews.py)
    static func preview(_ template: DesignTemplate) -> UIImage? {
        if let image = previews[template.id] { return image }
        guard let url = player?.appendingPathComponent("previews/\(template.id).jpg"),
              let image = UIImage(contentsOfFile: url.path) else { return nil }
        previews[template.id] = image
        return image
    }

    /// Baut das Beispiel-Deck eines Designs (Player/samples/NAME.json) als HTML in den Cache-Ordner
    static func sampleDeck(_ template: DesignTemplate) throws -> Deck {
        guard let url = player?.appendingPathComponent("samples/\(template.id).json") else {
            throw JSONDeckBuilder.BuildError(message: "Das Beispiel für „\(template.name)“ fehlt in der App.")
        }
        let built = try JSONDeckBuilder.build(fromJSON: Data(contentsOf: url))
        let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("Vorlagen", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appendingPathComponent("beispiel-\(template.id).html")
        try built.html.write(to: file, atomically: true, encoding: .utf8)
        let now = Date()
        return Deck(url: file, title: "Beispiel: \(template.name)", builtIn: true, added: now,
                    lastOpened: nil, modified: now, size: built.html.utf8.count)
    }

    /// Farbwelten, die man mit einem der sieben Stile kombinieren kann
    static var palettes: [DesignTemplate] { templates.filter { !$0.isDesign } }

    /// Auftrag für Claude (Skill praesi-studio). Später ersetzt die App das durch eigenes Erstellen.
    static func prompt(topic: String, subject: String, minutes: Int, template: DesignTemplate?, palette: DesignTemplate?, notes: String) -> String {
        var lines = ["Erstelle mit dem Skill „praesi-studio“ eine Präsentation als JSON-Datei (Format stagelo-deck/1) für meine App."]
        lines.append("Thema: \(topic)")
        if !subject.isEmpty { lines.append("Fach oder Anlass: \(subject)") }
        if minutes > 0 { lines.append("Dauer: \(minutes) Minuten") }
        if let template {
            if template.isDesign {
                lines.append("Stil: \"design\": \"\(template.id)\" (\(template.name)).")
                if let palette { lines.append("Farben: \"style\": \"\(palette.id)\" (\(palette.name)).") }
            } else {
                lines.append("Stil: klassischer Aufbau mit \"style\": \"\(template.id)\" (\(template.name)).")
            }
        } else {
            lines.append("Stil: Such selbst den aus, der zum Thema passt (\"design\").")
        }
        if !notes.isEmpty {
            lines.append("Meine Quellen und Notizen (nutze sie, recherchiere nur, was fehlt):\n\(notes)")
        }
        lines.append("Schreib den Sprechtext so, dass ich frei vortragen kann, und gib mir am Ende die fertige .json-Datei.")
        return lines.joined(separator: "\n")
    }
}

extension Color {
    /// "#RRGGBB" aus gallery.json
    init?(hexString: String) {
        let digits = hexString.trimmingCharacters(in: CharacterSet(charactersIn: "# "))
        guard digits.count == 6, let value = UInt32(digits, radix: 16) else { return nil }
        self.init(red: Double((value >> 16) & 0xFF) / 255,
                  green: Double((value >> 8) & 0xFF) / 255,
                  blue: Double(value & 0xFF) / 255)
    }
}

// MARK: - Startbildschirm: "Neu erstellen"

/// Oben im Startbildschirm: Kategorien wie bei PowerPoint, darunter "Neue Präsentation" und die Designs der Kategorie
struct CreateSection: View {
    let onNew: (DesignTemplate?) -> Void
    let onTemplate: (DesignTemplate) -> Void

    @AppStorage("templateGroup") private var group = TemplateGallery.recommended

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("Neu erstellen")
                .font(.title2.bold())
                .padding(.horizontal, 20)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(TemplateGallery.groups, id: \.self) { name in
                        Button { group = name } label: {
                            Text(name)
                                .font(.subheadline.weight(.semibold))
                                .padding(.horizontal, 16)
                                .padding(.vertical, 9)
                                .foregroundStyle(group == name ? Color.white : Color.primary)
                                .background(Capsule().fill(group == name ? Color.accentColor : Color(.secondarySystemFill)))
                        }
                        .buttonStyle(.plain)
                        .accessibilityAddTraits(group == name ? [.isSelected] : [])
                    }
                }
                .padding(.horizontal, 20)
            }
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(alignment: .top, spacing: 18) {
                    Button { onNew(nil) } label: { NewTile() }
                        .buttonStyle(.plain)
                    ForEach(TemplateGallery.templates(in: shownGroup)) { template in
                        Button { onTemplate(template) } label: { TemplateTile(template: template) }
                            .buttonStyle(.plain)
                    }
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 4)
            }
        }
    }

    /// Gemerkte Kategorie, die es nicht mehr gibt: Stile
    private var shownGroup: String {
        TemplateGallery.groups.contains(group) ? group : TemplateGallery.recommended
    }
}

private let tileWidth: CGFloat = 224

/// Erste Kachel: neue Präsentation (heute über Claude, später direkt in der App)
private struct NewTile: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .fill(Color.accentColor.opacity(0.08))
                .overlay {
                    RoundedRectangle(cornerRadius: 14, style: .continuous)
                        .strokeBorder(Color.accentColor.opacity(0.55), style: StrokeStyle(lineWidth: 1.5, dash: [6, 5]))
                }
                .overlay {
                    Image(systemName: "plus")
                        .font(.system(size: 34, weight: .medium))
                        .foregroundStyle(Color.accentColor)
                }
                .aspectRatio(16.0 / 9.0, contentMode: .fit)
            VStack(alignment: .leading, spacing: 2) {
                Text("Neue Präsentation")
                    .font(.headline)
                Text("Thema eingeben, Design wählen")
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            .padding(.horizontal, 2)
        }
        .frame(width: tileWidth)
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
    }
}

/// Kachel eines Designs: Vorschaubild, Name, wozu es passt
private struct TemplateTile: View {
    let template: DesignTemplate

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            TemplatePreview(template: template, cornerRadius: 14)
                .shadow(color: .black.opacity(0.12), radius: 6, y: 2)
            VStack(alignment: .leading, spacing: 2) {
                Text(template.name)
                    .font(.headline)
                Text(template.fits)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            .padding(.horizontal, 2)
        }
        .frame(width: tileWidth)
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityHint("Zeigt das Design")
    }
}

/// Vorschaubild eines Designs; fehlt es, eine Karte in seinen Farben
struct TemplatePreview: View {
    let template: DesignTemplate
    var cornerRadius: CGFloat = 14

    var body: some View {
        let bg = Color(hexString: template.bg) ?? Color(white: 0.2)
        bg.aspectRatio(16.0 / 9.0, contentMode: .fit)
            .overlay {
                if let image = TemplateGallery.preview(template) {
                    Image(uiImage: image).resizable().scaledToFill()
                } else {
                    VStack(alignment: .leading, spacing: 8) {
                        Capsule().fill(Color(hexString: template.accent) ?? .accentColor).frame(width: 28, height: 4)
                        Text(template.title)
                            .font(.system(size: 17, weight: .bold))
                            .foregroundStyle(Color(hexString: template.ink) ?? .white)
                            .lineLimit(2)
                    }
                    .padding(14)
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
                }
            }
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .overlay {
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .strokeBorder(Color.primary.opacity(0.1), lineWidth: 1)
            }
    }
}

// MARK: - Design ansehen

/// Ein Design groß: Beispiel ansehen oder damit eine neue Präsentation anfangen
struct TemplateSheet: View {
    let template: DesignTemplate
    let onPreview: (DesignTemplate) -> Void
    let onCreate: (DesignTemplate) -> Void
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    TemplatePreview(template: template, cornerRadius: 16)
                        .shadow(color: .black.opacity(0.15), radius: 10, y: 4)
                    VStack(alignment: .leading, spacing: 6) {
                        Text(template.name)
                            .font(.largeTitle.bold())
                        Text(template.group)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    if !template.isDesign {
                        Text("Klassischer Aufbau. Die Farben kannst du auch mit jedem der sieben Stile kombinieren.")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    if !template.look.isEmpty {
                        Text(template.look + ".")
                            .font(.body)
                    }
                    if !template.fits.isEmpty {
                        Text("**Passt zu:** \(template.fits)")
                            .font(.body)
                            .foregroundStyle(.secondary)
                    }
                    HStack(spacing: 12) {
                        Button {
                            onCreate(template)
                        } label: {
                            Label("Mit diesem Design erstellen", systemImage: "plus")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)
                        .controlSize(.large)
                        Button {
                            onPreview(template)
                        } label: {
                            Label("Beispiel ansehen", systemImage: "play.fill")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .controlSize(.large)
                    }
                    Text((template.isDesign ? "Das Beispiel ist ein kurzes, echtes Deck mit Quellen." : "Das Beispiel zeigt das Design mit Platzhaltern statt echter Fakten.") + " Tippe dort oben rechts auf den Zettel-Knopf, um die Referentenansicht auszuprobieren.")
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                .padding(24)
            }
            .navigationTitle("Design")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Fertig") { dismiss() }
                }
            }
        }
    }
}

// MARK: - Neue Präsentation

/// Wunsch für eine neue Präsentation (optional mit festem Design)
struct NewDeckRequest: Identifiable {
    let id = UUID()
    let template: DesignTemplate?
}

/// "Neue Präsentation": Thema, Fach, Dauer, Design und Notizen. Heute entsteht daraus ein Auftrag für Claude,
/// den man kopiert; die fertige .json-Datei importiert man danach. Später erstellt die App die Präsentation hier selbst.
struct NewDeckSheet: View {
    let onImport: () -> Void
    @Environment(\.dismiss) private var dismiss

    @State private var topic = ""
    @State private var subject = ""
    @State private var minutes = 10
    @State private var styleID: String
    @State private var paletteID = ""
    @State private var notes = ""
    @State private var copied = false

    init(template: DesignTemplate?, onImport: @escaping () -> Void) {
        self.onImport = onImport
        _styleID = State(initialValue: template?.id ?? "")
    }

    private var template: DesignTemplate? { TemplateGallery.templates.first { $0.id == styleID } }
    private var palette: DesignTemplate? { TemplateGallery.palettes.first { $0.id == paletteID } }
    private var cleanTopic: String { topic.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Thema, z. B. Photosynthese", text: $topic)
                        .font(.title3)
                    TextField("Fach oder Anlass (optional), z. B. Bio, Klasse 9", text: $subject)
                } header: {
                    Text("Worum geht es?")
                }
                Section {
                    Picker("Dauer", selection: $minutes) {
                        Text("Offen").tag(0)
                        ForEach([3, 5, 10, 15, 20, 30], id: \.self) { Text("\($0) Minuten").tag($0) }
                    }
                    Picker("Stil", selection: $styleID) {
                        Text("Passend zum Thema").tag("")
                        Section("Stile") {
                            ForEach(TemplateGallery.templates.filter(\.isDesign)) { Text($0.name).tag($0.id) }
                        }
                        Section("Klassischer Aufbau") {
                            ForEach(TemplateGallery.palettes) { Text($0.name).tag($0.id) }
                        }
                    }
                    if template?.isDesign == true {
                        Picker("Farben", selection: $paletteID) {
                            Text("Farben des Stils").tag("")
                            ForEach(TemplateGallery.palettes) { Text($0.name).tag($0.id) }
                        }
                    }
                    if let template {
                        TemplatePreview(template: template, cornerRadius: 10)
                            .frame(maxWidth: 320)
                            .listRowInsets(EdgeInsets(top: 10, leading: 20, bottom: 10, trailing: 20))
                    }
                } header: {
                    Text("Rahmen")
                }
                Section {
                    TextEditor(text: $notes)
                        .frame(minHeight: 110)
                } header: {
                    Text("Quellen und Notizen (optional)")
                } footer: {
                    Text("Links, Stichpunkte oder Text aus dem Unterricht. Claude nutzt sie und recherchiert nur, was fehlt.")
                }
                Section {
                    Button {
                        UIPasteboard.general.string = TemplateGallery.prompt(topic: cleanTopic, subject: subject.trimmingCharacters(in: .whitespacesAndNewlines),
                                                                             minutes: minutes, template: template, palette: palette,
                                                                             notes: notes.trimmingCharacters(in: .whitespacesAndNewlines))
                        copied = true
                    } label: {
                        Label(copied ? "Auftrag kopiert" : "Auftrag für Claude kopieren", systemImage: copied ? "checkmark" : "doc.on.doc")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .disabled(cleanTopic.isEmpty)
                    .listRowInsets(EdgeInsets(top: 12, leading: 16, bottom: 12, trailing: 16))
                    if let claude = URL(string: "https://claude.ai/new") {
                        Link(destination: claude) {
                            Label("Claude öffnen", systemImage: "arrow.up.right.square")
                        }
                    }
                    Button {
                        dismiss()
                        onImport()
                    } label: {
                        Label("Fertige .json-Datei importieren", systemImage: "square.and.arrow.down")
                    }
                } footer: {
                    Text("So geht es: 1. Auftrag kopieren. 2. In Claude einfügen, der Skill „praesi-studio“ baut die Präsentation. 3. Die .json-Datei hier importieren. Später erstellt die App die Präsentation direkt selbst.")
                }
            }
            .navigationTitle("Neue Präsentation")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Abbrechen") { dismiss() }
                }
            }
            .onChange(of: topic) { copied = false }
            .onChange(of: subject) { copied = false }
            .onChange(of: minutes) { copied = false }
            .onChange(of: styleID) { copied = false }
            .onChange(of: paletteID) { copied = false }
            .onChange(of: notes) { copied = false }
        }
    }
}

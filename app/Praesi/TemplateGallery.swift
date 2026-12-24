import SwiftUI
import UIKit

/// Eine Vorlage in der Galerie des Startbildschirms: ein "design" der Engine mit eigener Bauweise.
/// Kommt aus Player/gallery/de|en/gallery.json (erzeugt von `python3 engine/build.py --player` aus engine/galerie/galerie.json).
struct DesignTemplate: Identifiable, Hashable, Decodable {
    let id: String
    let name: String
    /// Kategorie nach Aussehen (jedes Design steht in genau einer, dazu in „Alle“)
    let group: String
    /// Wie es aussieht (aus der Kommentarzeile des Designs)
    let look: String
    /// "Passt zu: …"
    let fits: String
    /// Titel des Beispiel-Decks
    let title: String
    let bg: String
    let ink: String
    let accent: String
    /// Darf auffallen: bekommt in der Galerie das Label „Show“
    let show: Bool
}

/// Galerie: Kategorien, Vorlagen, Vorschaubilder, Beispiel-Decks und der Prompt für Claude.
/// Wird nur vom Startbildschirm aus benutzt (Hauptthread).
enum TemplateGallery {
    private struct Catalog: Decodable {
        let groups: [String]
        let templates: [DesignTemplate]
    }

    /// Die letzte Kategorie zeigt alle Vorlagen
    static var all: String { groups.last ?? "" }

    /// Ordner der App-Sprache (gallery/de, gallery/en): Liste, Beispiele und Vorschaubilder
    private static let player = Bundle.main.url(forResource: "Player", withExtension: nil)?.appendingPathComponent("gallery/\(appLanguage)")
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
        group == all ? templates : templates.filter { $0.group == group }
    }

    /// Titelfolie des Beispiel-Decks (previews/NAME.jpg, erzeugt mit engine/previews.py)
    static func preview(_ template: DesignTemplate) -> UIImage? {
        if let image = previews[template.id] { return image }
        guard let url = player?.appendingPathComponent("previews/\(template.id).jpg"),
              let image = UIImage(contentsOfFile: url.path) else { return nil }
        previews[template.id] = image
        return image
    }

    /// Baut das Beispiel-Deck eines Designs (samples/NAME.json) als HTML in den Cache-Ordner
    static func sampleDeck(_ template: DesignTemplate) throws -> Deck {
        guard let url = player?.appendingPathComponent("samples/\(template.id).json") else {
            throw JSONDeckBuilder.BuildError(message: L("Das Beispiel für „{0}“ fehlt in der App.", template.name))
        }
        let built = try JSONDeckBuilder.build(fromJSON: Data(contentsOf: url))
        let folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("Vorlagen", isDirectory: true)
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let file = folder.appendingPathComponent("beispiel-\(template.id)-\(appLanguage).html")
        try built.html.write(to: file, atomically: true, encoding: .utf8)
        let now = Date()
        return Deck(url: file, title: L("Beispiel: {0}", template.name), builtIn: true, added: now,
                    lastOpened: nil, modified: now, size: built.html.utf8.count)
    }

    /// Auftrag für Claude (Skill praesi-studio). Später ersetzt die App das durch eigenes Erstellen.
    static func prompt(topic: String, subject: String, minutes: Int, template: DesignTemplate?, notes: String) -> String {
        var lines = [L("Erstelle mit dem Skill „praesi-studio“ eine Präsentation als JSON-Datei (Format stagelo-deck/1) für meine App.")]
        lines.append(L("Thema: {0}", topic))
        if !subject.isEmpty { lines.append(L("Fach oder Anlass: {0}", subject)) }
        if minutes > 0 { lines.append(L("Dauer: {0} Minuten", minutes)) }
        if let template {
            lines.append(L("Design: \"design\": \"{0}\" ({1}).", template.id, template.name))
        } else {
            lines.append(L("Design: Such selbst das aus, das zum Thema passt (\"design\")."))
        }
        if !notes.isEmpty {
            lines.append(L("Meine Quellen und Notizen (nutze sie, recherchiere nur, was fehlt):\n{0}", notes))
        }
        lines.append(L("Schreib den Sprechtext so, dass ich frei vortragen kann, und gib mir am Ende die fertige .json-Datei."))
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

    @AppStorage("templateGroup") private var group = ""

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text(L("Neu erstellen"))
                .font(.title2.bold())
                .padding(.horizontal, 20)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(TemplateGallery.groups, id: \.self) { name in
                        let active = shownGroup == name
                        let count = TemplateGallery.templates(in: name).count
                        Button { group = name } label: {
                            HStack(spacing: 7) {
                                Text(name)
                                    .font(.subheadline.weight(.semibold))
                                Text("\(count)")
                                    .font(.footnote.weight(.medium).monospacedDigit())
                                    .opacity(0.65)
                            }
                            .padding(.horizontal, 16)
                            .padding(.vertical, 9)
                            .foregroundStyle(active ? Color.white : Color.primary)
                            .background(Capsule().fill(active ? Color.accentColor : Color(.secondarySystemFill)))
                        }
                        .buttonStyle(.plain)
                        .accessibilityLabel(L("{0}, {1} Vorlagen", name, count))
                        .accessibilityAddTraits(active ? [.isSelected] : [])
                    }
                }
                .padding(.horizontal, 20)
            }
            // Raster statt Wischreihe: Alle Vorlagen der Kategorie sind auf einen Blick da
            LazyVGrid(columns: [GridItem(.adaptive(minimum: 200, maximum: 300), spacing: 18, alignment: .top)], alignment: .leading, spacing: 20) {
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

    /// Noch keine gemerkte Kategorie, oder eine, die es nicht mehr gibt: die erste
    private var shownGroup: String {
        TemplateGallery.groups.contains(group) ? group : TemplateGallery.groups.first ?? TemplateGallery.all
    }
}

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
                Text(L("Neue Präsentation"))
                    .font(.headline)
                Text(L("Thema eingeben, Design wählen"))
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            .padding(.horizontal, 2)
        }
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
                HStack(spacing: 7) {
                    Text(template.name)
                        .font(.headline)
                    if template.show { ShowBadge() }
                }
                Text(template.fits)
                    .font(.caption)
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
            .padding(.horizontal, 2)
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityHint(L("Zeigt das Design"))
    }
}

/// Kennzeichnet auffällige Vorlagen. Alle anderen sind ruhig genug für ein normales Referat.
private struct ShowBadge: View {
    var body: some View {
        Text(L("Show"))
            .font(.caption2.weight(.semibold))
            .foregroundStyle(.secondary)
            .padding(.horizontal, 7)
            .padding(.vertical, 2)
            .background(Capsule().fill(Color(.secondarySystemFill)))
            .accessibilityLabel(L("Auffällige Vorlage"))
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
                        HStack(spacing: 10) {
                            Text(template.name)
                                .font(.largeTitle.bold())
                            if template.show { ShowBadge() }
                        }
                        Text(template.group)
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    if !template.look.isEmpty {
                        Text(template.look + ".")
                            .font(.body)
                    }
                    if !template.fits.isEmpty {
                        (Text(L("Passt zu:")).bold() + Text(" " + template.fits))
                            .font(.body)
                            .foregroundStyle(.secondary)
                    }
                    HStack(spacing: 12) {
                        Button {
                            onCreate(template)
                        } label: {
                            Label(L("Mit diesem Design erstellen"), systemImage: "plus")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.borderedProminent)
                        .controlSize(.large)
                        Button {
                            onPreview(template)
                        } label: {
                            Label(L("Beispiel ansehen"), systemImage: "play.fill")
                                .frame(maxWidth: .infinity)
                        }
                        .buttonStyle(.bordered)
                        .controlSize(.large)
                    }
                    Text(L("Das Beispiel zeigt die Vorlage mit Platzhaltern. Tippe dort oben rechts auf den Zettel-Knopf, um die Referentenansicht auszuprobieren."))
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                .padding(24)
            }
            .navigationTitle(L("Design"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(L("Fertig")) { dismiss() }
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
    @State private var notes = ""
    @State private var copied = false

    init(template: DesignTemplate?, onImport: @escaping () -> Void) {
        self.onImport = onImport
        _styleID = State(initialValue: template?.id ?? "")
    }

    private var template: DesignTemplate? { TemplateGallery.templates.first { $0.id == styleID } }
    private var cleanTopic: String { topic.trimmingCharacters(in: .whitespacesAndNewlines) }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField(L("Thema, z. B. Photosynthese"), text: $topic)
                        .font(.title3)
                    TextField(L("Fach oder Anlass (optional), z. B. Bio, Klasse 9"), text: $subject)
                } header: {
                    Text(L("Worum geht es?"))
                }
                Section {
                    Picker(L("Dauer"), selection: $minutes) {
                        Text(L("Offen")).tag(0)
                        ForEach([3, 5, 10, 15, 20, 30], id: \.self) { Text(L("{0} Minuten", $0)).tag($0) }
                    }
                    Picker(L("Design"), selection: $styleID) {
                        Text(L("Passend zum Thema")).tag("")
                        ForEach(TemplateGallery.groups.filter { $0 != TemplateGallery.all }, id: \.self) { group in
                            Section(group) {
                                ForEach(TemplateGallery.templates(in: group)) { Text($0.name).tag($0.id) }
                            }
                        }
                    }
                    if let template {
                        TemplatePreview(template: template, cornerRadius: 10)
                            .frame(maxWidth: 320)
                            .listRowInsets(EdgeInsets(top: 10, leading: 20, bottom: 10, trailing: 20))
                    }
                } header: {
                    Text(L("Rahmen"))
                }
                Section {
                    TextEditor(text: $notes)
                        .frame(minHeight: 110)
                } header: {
                    Text(L("Quellen und Notizen (optional)"))
                } footer: {
                    Text(L("Links, Stichpunkte oder Text aus dem Unterricht. Claude nutzt sie und recherchiert nur, was fehlt."))
                }
                Section {
                    Button {
                        UIPasteboard.general.string = TemplateGallery.prompt(topic: cleanTopic, subject: subject.trimmingCharacters(in: .whitespacesAndNewlines),
                                                                             minutes: minutes, template: template,
                                                                             notes: notes.trimmingCharacters(in: .whitespacesAndNewlines))
                        copied = true
                    } label: {
                        Label(copied ? L("Auftrag kopiert") : L("Auftrag für Claude kopieren"), systemImage: copied ? "checkmark" : "doc.on.doc")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
                    .disabled(cleanTopic.isEmpty)
                    .listRowInsets(EdgeInsets(top: 12, leading: 16, bottom: 12, trailing: 16))
                    if let claude = URL(string: "https://claude.ai/new") {
                        Link(destination: claude) {
                            Label(L("Claude öffnen"), systemImage: "arrow.up.right.square")
                        }
                    }
                    Button {
                        dismiss()
                        onImport()
                    } label: {
                        Label(L("Fertige .json-Datei importieren"), systemImage: "square.and.arrow.down")
                    }
                } footer: {
                    Text(L("So geht es: 1. Auftrag kopieren. 2. In Claude einfügen, der Skill „praesi-studio“ baut die Präsentation. 3. Die .json-Datei hier importieren. Später erstellt die App die Präsentation direkt selbst."))
                }
            }
            .navigationTitle(L("Neue Präsentation"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(L("Abbrechen")) { dismiss() }
                }
            }
            .onChange(of: topic) { copied = false }
            .onChange(of: subject) { copied = false }
            .onChange(of: minutes) { copied = false }
            .onChange(of: styleID) { copied = false }
            .onChange(of: notes) { copied = false }
        }
    }
}

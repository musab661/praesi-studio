import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// Startbildschirm: Liste der Präsentationen. Öffnen und Importieren übernimmt der RootViewController.
struct DeckListView: View {
    @ObservedObject var library: DeckLibrary
    let onOpen: (Deck) -> Void
    let onImport: () -> Void

    var body: some View {
        NavigationStack {
            List {
                Section {
                    ForEach(library.builtIn) { row($0) }
                } header: {
                    Text("Mitgeliefert")
                }

                Section {
                    if library.imported.isEmpty {
                        Text("Noch keine. Importieren geht über den Knopf oben rechts, über „Teilen → Praesi“ oder indem du HTML-Dateien in der Dateien-App unter „Auf meinem iPad → Praesi“ ablegst.")
                            .foregroundStyle(.secondary)
                    }
                    ForEach(library.imported) { row($0) }
                        .onDelete { offsets in
                            offsets.map { library.imported[$0] }.forEach(library.delete)
                        }
                } header: {
                    Text("Importiert")
                }

                Section {
                    Label("Apple TV: Kontrollzentrum öffnen, „Bildschirmsynchronisierung“ antippen und das Apple TV wählen. Oder ein Kabel anstecken. Dann die Präsentation öffnen.", systemImage: "tv")
                    Label("Der Fernseher zeigt nur die Folien, das iPad die Referentenansicht. Ohne Fernseher zeigt das iPad die Folien: rechts tippen für weiter, im linken Drittel für zurück.", systemImage: "ipad.landscape")
                } header: {
                    Text("Vortragen")
                }
                .foregroundStyle(.secondary)
            }
            .navigationTitle("Präsentationen")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button(action: onImport) {
                        Label("Importieren", systemImage: "square.and.arrow.down")
                    }
                }
            }
            .alert("Praesi", isPresented: Binding(
                get: { library.message != nil },
                set: { if !$0 { library.message = nil } }
            )) {
                Button("OK", role: .cancel) {}
            } message: {
                Text(library.message ?? "")
            }
        }
    }

    private func row(_ deck: Deck) -> some View {
        Button {
            onOpen(deck)
        } label: {
            HStack(spacing: 14) {
                Image(systemName: "play.rectangle.fill")
                    .font(.title2)
                    .foregroundStyle(.tint)
                VStack(alignment: .leading, spacing: 2) {
                    Text(deck.title)
                        .font(.headline)
                        .foregroundStyle(.primary)
                    Text(deck.url.lastPathComponent)
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
            .padding(.vertical, 6)
        }
    }
}

/// UIKit-Hülle um die Liste, damit die Präsentation als echter UIKit-View-Controller
/// bildschirmfüllend darüber erscheint (nötig für den Scene Accessory ab iPadOS 27).
final class RootViewController: UIViewController, UIDocumentPickerDelegate {
    override func viewDidLoad() {
        super.viewDidLoad()
        let list = DeckListView(
            library: DeckLibrary.shared,
            onOpen: { [weak self] deck in self?.open(deck) },
            onImport: { [weak self] in self?.showImporter() }
        )
        let host = UIHostingController(rootView: list)
        addChild(host)
        host.view.frame = view.bounds
        host.view.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(host.view)
        host.didMove(toParent: self)
    }

    private func open(_ deck: Deck) {
        let presentation = PresentationViewController(deck: deck)
        presentation.modalPresentationStyle = .fullScreen
        present(presentation, animated: true)
    }

    private func showImporter() {
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.html], asCopy: true)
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

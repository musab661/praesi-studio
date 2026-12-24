import Combine
import CoreImage.CIFilterBuiltins
import SwiftUI
import UIKit

/// Partner-Modus einer laufenden Präsentation: startet den PartnerServer und hält fest,
/// was das Fenster „Partner verbinden“ anzeigt.
@MainActor
final class PartnerSession: ObservableObject {
    let server: PartnerServer
    /// Fertige Adressen zum Öffnen im Browser (meist genau eine: das WLAN)
    @Published private(set) var addresses: [String] = []
    /// iPhone-Hotspot, in dem sich Geräte nicht erreichen (nur 192.0.0.x, kein IPv6)
    @Published private(set) var isolated = false
    @Published private(set) var connected = 0
    @Published private(set) var running = false
    @Published private(set) var problem: String?
    @Published var allowControl = true {
        didSet { server.allowControl = allowControl }
    }
    /// Für den Knopf in der Präsentation (zeigt die Zahl der verbundenen Geräte)
    var onConnectedChange: ((Int) -> Void)?

    init(deckURL: URL, currentState: @escaping () -> DeckState) {
        server = PartnerServer(deckURL: deckURL)
        server.currentState = currentState
        server.onChange = { [weak self] in self?.refresh() }
        server.start()
        refresh()
    }

    func refresh() {
        var newAddresses = addresses
        var newIsolated = false
        var newRunning = false
        var newProblem: String?
        switch server.status {
        case .starting:
            break
        case .running(let port):
            newRunning = true
            let network = PartnerServer.localNetwork()
            newAddresses = network.hosts.map { "http://\($0):\(port)/\(server.code)/" }
            newIsolated = network.isolated
        case .failed(let text):
            newProblem = text
        }
        // Nur bei echten Änderungen veröffentlichen (sonst zeichnet SwiftUI ständig neu)
        if newAddresses != addresses { addresses = newAddresses }
        if newIsolated != isolated { isolated = newIsolated }
        if newRunning != running { running = newRunning }
        if newProblem != problem { problem = newProblem }
        if server.connectedDevices != connected {
            connected = server.connectedDevices
            onConnectedChange?(connected)
        }
    }

    func stop() {
        server.stop()
    }
}

/// Fenster „Partner verbinden“: QR-Code und Adresse für das zweite Gerät
struct PartnerSheet: View {
    @ObservedObject var session: PartnerSession
    let onDone: () -> Void
    private let timer = Timer.publish(every: 3, on: .main, in: .common).autoconnect()

    init(session: PartnerSession, onDone: @escaping () -> Void) {
        _session = ObservedObject(wrappedValue: session)
        self.onDone = onDone
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 24) {
                    Text(L("Dein Partner sieht die Referentenansicht auf seinem eigenen Gerät: Skript, nächste Folie und Timer, immer auf derselben Folie wie du."))
                        .multilineTextAlignment(.center)
                        .foregroundStyle(.secondary)
                    connection
                    steps
                }
                .padding(24)
                .frame(maxWidth: 560)
                .frame(maxWidth: .infinity)
            }
            .navigationTitle(L("Partner verbinden"))
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button(L("Fertig"), action: onDone)
                }
            }
        }
        .onReceive(timer) { _ in session.refresh() }   // z. B. wenn das iPad gerade erst ins WLAN kommt
    }

    @ViewBuilder
    private var connection: some View {
        if let problem = session.problem {
            Label(problem, systemImage: "exclamationmark.triangle.fill")
                .foregroundStyle(.red)
        } else if !session.running {
            ProgressView(L("Startet …"))
        } else if let address = session.addresses.first {
            VStack(spacing: 16) {
                QRCodeView(text: address + "#referent")
                    .frame(width: 240, height: 240)
                    .padding(14)
                    .background(.white, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                    .accessibilityLabel(L("QR-Code mit der Adresse"))
                Text(address)
                    .font(address.count > 34 ? .body.monospaced().weight(.semibold) : .title3.monospaced().weight(.semibold))
                    .textSelection(.enabled)
                    .multilineTextAlignment(.center)
                if let link = URL(string: address + "#referent") {
                    // Lange IPv6-Adressen tippt niemand ab: Link per AirDrop, Nachricht usw. schicken
                    ShareLink(item: link) {
                        Label(L("Link senden, z. B. per AirDrop"), systemImage: "square.and.arrow.up")
                    }
                }
                ForEach(session.addresses.dropFirst(), id: \.self) { other in
                    Text(L("Falls das nicht klappt: {0}", other))
                        .font(.footnote.monospaced())
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)
                        .textSelection(.enabled)
                }
                Label(connectedText, systemImage: session.connected > 0 ? "checkmark.circle.fill" : "circle.dotted")
                    .foregroundStyle(session.connected > 0 ? Color.green : Color.secondary)
                    .font(.headline)
                VStack(alignment: .leading, spacing: 4) {
                    Toggle(L("Partner darf weiterschalten"), isOn: $session.allowControl)
                    Text(session.allowControl
                         ? L("Ihr könnt beide umblättern.")
                         : L("Dein Partner sieht alles mit, kann aber nicht umblättern."))
                        .font(.footnote)
                        .foregroundStyle(.secondary)
                }
                .padding(14)
                .background(Color.secondary.opacity(0.12), in: RoundedRectangle(cornerRadius: 14, style: .continuous))
            }
        } else if session.isolated {
            Label(L("In diesem iPhone-Hotspot können sich Geräte gerade nicht direkt erreichen (ab iOS 18 geht das dort nur über IPv6, und der Hotspot hat gerade kein IPv6). Nimm ein anderes WLAN, z. B. das WLAN zu Hause oder einen Android-Hotspot."),
                  systemImage: "wifi.exclamationmark")
                .foregroundStyle(.orange)
        } else {
            Label(L("Das iPad ist mit keinem WLAN verbunden. Verbinde das iPad und das Gerät deines Partners mit demselben WLAN oder Hotspot."),
                  systemImage: "wifi.exclamationmark")
                .foregroundStyle(.orange)
        }
    }

    private var connectedText: String {
        switch session.connected {
        case 0: return L("Noch kein Gerät verbunden")
        case 1: return L("1 Gerät verbunden")
        default: return L("{0} Geräte verbunden", session.connected)
        }
    }

    private var steps: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(L("So geht’s")).font(.headline)
            step(1, L("Beide Geräte ins selbe WLAN oder in denselben Hotspot, z. B. den Hotspot deines Handys."))
            step(2, L("Dein Partner scannt den Code mit der Kamera und tippt auf den Link. Oder du schickst ihm den Link per AirDrop."))
            step(3, L("Haben die Folien mehrere Vortragende, wählt er oben „Skript: Name“. Dann sieht er, wann er dran ist."))
            step(4, L("Tipp: Auf seinem Handy die automatische Sperre ausschalten, sonst geht der Bildschirm aus (iPhone: Einstellungen → Anzeige & Helligkeit → Automatische Sperre → Nie)."))
            Text(L("Dieses Fenster kannst du schließen. Die Verbindung bleibt, bis du die Präsentation beendest."))
                .font(.footnote)
                .foregroundStyle(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    private func step(_ number: Int, _ text: String) -> some View {
        HStack(alignment: .firstTextBaseline, spacing: 10) {
            Text("\(number).").font(.body.monospacedDigit().weight(.semibold))
            Text(text)
        }
    }
}

/// QR-Code als Bild (scharfe Pixel, ohne Weichzeichnen)
struct QRCodeView: View {
    let text: String

    var body: some View {
        if let image = Self.image(for: text) {
            Image(uiImage: image)
                .interpolation(.none)
                .resizable()
                .scaledToFit()
        } else {
            Image(systemName: "qrcode").resizable().scaledToFit().foregroundStyle(.secondary)
        }
    }

    private static var cache: [String: UIImage] = [:]

    private static func image(for text: String) -> UIImage? {
        if let image = cache[text] { return image }
        let filter = CIFilter.qrCodeGenerator()
        filter.message = Data(text.utf8)
        filter.correctionLevel = "M"
        guard let output = filter.outputImage else { return nil }
        let scaled = output.transformed(by: CGAffineTransform(scaleX: 10, y: 10))
        guard let cgImage = CIContext().createCGImage(scaled, from: scaled.extent) else { return nil }
        let image = UIImage(cgImage: cgImage)
        cache[text] = image
        return image
    }
}

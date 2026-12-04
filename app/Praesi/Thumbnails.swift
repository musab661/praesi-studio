import CryptoKit
import UIKit
import WebKit

/// Vorschaubilder (erste Folie) für die Übersicht.
/// Erzeugt sie nacheinander mit einer unsichtbaren WKWebView und speichert sie im Cache-Ordner,
/// damit das nur einmal pro Präsentation (bzw. nach jeder Änderung der Datei) passiert.
@MainActor
final class ThumbnailStore {
    static let shared = ThumbnailStore()

    /// Ansicht, in die die unsichtbare WKWebView zum Zeichnen gelegt wird (WebKit zeichnet nur in einem Fenster)
    weak var hostView: UIView?
    /// Während einer Präsentation keine Vorschaubilder erzeugen
    var paused = false

    private let memory = NSCache<NSString, UIImage>()
    private var running: [String: Task<UIImage?, Never>] = [:]
    private var last: Task<UIImage?, Never>?
    private var queued = 0
    private var failed = Set<String>()
    private var renderer: ThumbnailRenderer?
    private let folder: URL

    private init() {
        memory.countLimit = 80
        folder = FileManager.default.urls(for: .cachesDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("Vorschaubilder", isDirectory: true)
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
    }

    /// Schon geladenes Bild (ohne Warten), z. B. damit die Übersicht beim Scrollen nicht flackert
    func cached(_ deck: Deck) -> UIImage? {
        memory.object(forKey: deck.thumbnailKey as NSString)
    }

    /// Vorschaubild der Präsentation; erzeugt es bei Bedarf (kann einige Sekunden dauern)
    func thumbnail(for deck: Deck) async -> UIImage? {
        let key = deck.thumbnailKey
        if let image = memory.object(forKey: key as NSString) { return image }
        if let data = try? Data(contentsOf: file(for: key)), let image = UIImage(data: data) {
            memory.setObject(image, forKey: key as NSString)
            return image
        }
        if failed.contains(key) { return nil }
        if let task = running[key] { return await task.value }

        // Eine WebView für alle: Aufträge laufen nacheinander
        let previous = last
        let url = deck.url
        queued += 1
        let task = Task { () async -> UIImage? in
            _ = await previous?.value
            let image = await self.render(key: key, url: url)
            self.queued -= 1
            self.running[key] = nil
            if self.queued == 0 { self.renderer?.detach() }
            return image
        }
        running[key] = task
        last = task
        return await task.value
    }

    /// Vorschaubilder löschen, die zu keiner vorhandenen Präsentation mehr gehören
    func prune(keeping keys: Set<String>) {
        let keep = Set(keys.map { file(for: $0).lastPathComponent })
        let files = (try? FileManager.default.contentsOfDirectory(at: folder, includingPropertiesForKeys: nil)) ?? []
        for file in files where !keep.contains(file.lastPathComponent) {
            try? FileManager.default.removeItem(at: file)
        }
    }

    // MARK: - Erzeugen

    private func render(key: String, url: URL) async -> UIImage? {
        if let image = memory.object(forKey: key as NSString) { return image }
        // Warten, solange eine Präsentation läuft oder die Übersicht nicht im Fenster ist
        while paused || hostView?.window == nil {
            try? await Task.sleep(nanoseconds: 500_000_000)
        }
        guard let hostView else { return nil }
        let renderer = self.renderer ?? ThumbnailRenderer()
        self.renderer = renderer
        renderer.attach(to: hostView)
        guard let image = await renderer.render(url), !Self.isBlank(image) else {
            failed.insert(key)
            return nil
        }
        memory.setObject(image, forKey: key as NSString)
        if let data = image.jpegData(compressionQuality: 0.82) {
            try? data.write(to: file(for: key), options: .atomic)
        }
        return image
    }

    private func file(for key: String) -> URL {
        let name = SHA256.hash(data: Data(key.utf8)).map { String(format: "%02x", $0) }.joined()
        return folder.appendingPathComponent(name + ".jpg")
    }

    /// Ganz einfarbiges Bild = die Seite wurde nicht gezeichnet (dann lieber den Platzhalter zeigen)
    private static func isBlank(_ image: UIImage) -> Bool {
        guard let cgImage = image.cgImage else { return true }
        let width = 16, height = 9
        var pixels = [UInt8](repeating: 0, count: width * height * 4)
        let drawn: Bool = pixels.withUnsafeMutableBytes { buffer in
            guard let context = CGContext(data: buffer.baseAddress, width: width, height: height,
                                          bitsPerComponent: 8, bytesPerRow: width * 4,
                                          space: CGColorSpaceCreateDeviceRGB(),
                                          bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return false }
            context.interpolationQuality = .medium
            context.draw(cgImage, in: CGRect(x: 0, y: 0, width: width, height: height))
            return true
        }
        guard drawn else { return false }
        for channel in 0..<3 {
            var low = UInt8.max, high = UInt8.min
            for i in stride(from: channel, to: pixels.count, by: 4) {
                low = min(low, pixels[i])
                high = max(high, pixels[i])
            }
            if high - low > 2 { return false }
        }
        return true
    }
}

/// Lädt eine Präsentation unsichtbar in der Referentenansicht und fotografiert deren
/// Standbild der aktuellen Folie (ohne Animation), auf die ganze Fläche vergrößert.
@MainActor
private final class ThumbnailRenderer: NSObject, WKNavigationDelegate {
    private let webView: WKWebView

    /// Zeigt nur die aktuelle Folie der Referentenansicht, bildschirmfüllend
    private static let css = """
    #pres{display:block!important;padding:0!important;background:#000!important}\
    #pres>.top,#pres>.right,#pres>.bottom,#pres .nav,#start,#over,#qa{display:none!important}\
    #pres>.left{position:fixed!important;inset:0!important;display:block!important}\
    #cur{position:fixed!important;inset:0!important;border-radius:0!important}
    """

    override init() {
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = .all
        config.allowsInlineMediaPlayback = true
        let controller = WKUserContentController()
        // Mit diesem Handler hält sich die Seite für die App (kein BroadcastChannel, kein Vollbild-Knopf);
        // ihre Nachrichten werden ignoriert, sie erreichen keine laufende Präsentation.
        controller.add(IgnoreMessages(), name: "praesi")
        controller.addUserScript(WKUserScript(
            source: "(function(){var s=document.createElement('style');s.textContent=\(Self.jsString(Self.css));document.documentElement.appendChild(s)})();",
            injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        config.userContentController = controller
        webView = WKWebView(frame: CGRect(x: 0, y: 0, width: 800, height: 450), configuration: config)
        super.init()
        webView.navigationDelegate = self
        webView.isUserInteractionEnabled = false
        webView.accessibilityElementsHidden = true
        webView.isOpaque = true
        webView.backgroundColor = .black
        webView.scrollView.contentInsetAdjustmentBehavior = .never
    }

    /// Unter alle anderen Ansichten legen: im Fenster (damit WebKit zeichnet), aber verdeckt
    func attach(to host: UIView) {
        guard webView.superview !== host else { return }
        webView.frame = CGRect(x: 0, y: 0, width: 800, height: 450)
        host.insertSubview(webView, at: 0)
    }

    func detach() {
        webView.stopLoading()
        webView.loadHTMLString("", baseURL: nil)
        webView.removeFromSuperview()
    }

    func render(_ url: URL) async -> UIImage? {
        var components = URLComponents(url: url, resolvingAgainstBaseURL: false)
        components?.fragment = "referent"
        webView.loadFileURL(components?.url ?? url, allowingReadAccessTo: url.deletingLastPathComponent())

        // Warten, bis die Referentenansicht steht (Präsentationen aus dieser Engine); andere Seiten nach 6 s
        var ready = false
        let start = Date()
        while Date().timeIntervalSince(start) < 6 {
            try? await Task.sleep(nanoseconds: 250_000_000)
            if webView.isLoading { continue }
            let result = try? await webView.evaluateJavaScript("!!(window.__praesi&&window.__praesi.mode==='presenter')")
            if (result as? Bool) == true { ready = true; break }
        }
        if webView.isLoading { return nil }
        try? await Task.sleep(nanoseconds: ready ? 700_000_000 : 300_000_000)   // Schriften und Zeichenfläche

        let config = WKSnapshotConfiguration()
        config.snapshotWidth = NSNumber(value: 320)
        config.afterScreenUpdates = true
        let webView = self.webView
        return await withCheckedContinuation { continuation in
            webView.takeSnapshot(with: config) { image, _ in
                continuation.resume(returning: image)
            }
        }
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // Nur die Präsentation selbst laden, keine fremden Seiten
        if let url = navigationAction.request.url, url.isFileURL || url.scheme == "about" {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
        }
    }

    private static func jsString(_ text: String) -> String {
        let data = try? JSONSerialization.data(withJSONObject: [text])
        let array = data.flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        return String(array.dropFirst().dropLast())   // ["…"] → "…"
    }
}

/// Nimmt Nachrichten der Vorschau-Seite an und verwirft sie
@MainActor
private final class IgnoreMessages: NSObject, WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {}
}

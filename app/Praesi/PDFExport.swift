import UIKit
import WebKit

/// „PDF für die Lehrkraft“: alle Folien fertig aufgebaut, eine pro Seite (16:9), ohne Sprechtext.
///
/// Lädt die Präsentation unsichtbar in der Referentenansicht (wie die Vorschaubilder; klappt auch mit älteren
/// Präsentationen), schaltet über den normalen Sync-Empfang (`__praesiRecv`) jede Folie in ihren Endzustand
/// und lässt WebKit daraus je eine PDF-Seite machen. Text bleibt dabei Text (scharf und durchsuchbar).
/// Am Ende werden die Seiten zu einem PDF im Format 960 × 540 pt zusammengesetzt (wie PowerPoint 16:9).
@MainActor
final class PDFExporter: NSObject, WKNavigationDelegate {
    enum ExportError: LocalizedError {
        case notLoaded
        case notPraesi
        case empty

        var errorDescription: String? {
            switch self {
            case .notLoaded: return L("Die Präsentation ließ sich nicht laden.")
            case .notPraesi: return L("Das ist keine Präsentation aus Praesi Studio. Das PDF geht nur mit diesen.")
            case .empty: return L("Es ist keine Seite entstanden.")
            }
        }
    }

    /// Seitengröße im fertigen PDF (Punkte)
    static let pageSize = CGSize(width: 960, height: 540)
    /// Größe der unsichtbaren Ansicht (CSS-Pixel); die Bühne (1920 × 1080) wird darauf verkleinert
    private static let viewport = CGSize(width: 1280, height: 720)

    /// Zeigt nur die aktuelle Folie der Referentenansicht, bildschirmfüllend (wie bei den Vorschaubildern)
    private static let css = """
    #pres{display:block!important;padding:0!important;background:#000!important}\
    #pres>.top,#pres>.right,#pres>.bottom,#pres .nav,#start,#over,#qa{display:none!important}\
    #pres>.left{position:fixed!important;inset:0!important;display:block!important}\
    #cur{position:fixed!important;inset:0!important;border-radius:0!important}
    """

    private let webView: WKWebView
    private(set) var cancelled = false

    override init() {
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = .all
        config.allowsInlineMediaPlayback = true
        let controller = WKUserContentController()
        // Mit diesem Handler hält sich die Seite für die App; ihre Nachrichten werden verworfen
        controller.add(DropMessages(), name: "praesi")
        controller.addUserScript(WKUserScript(
            source: "(function(){var s=document.createElement('style');s.textContent=\(Self.jsString(Self.css));document.documentElement.appendChild(s)})();",
            injectionTime: .atDocumentEnd, forMainFrameOnly: true))
        config.userContentController = controller
        webView = WKWebView(frame: CGRect(origin: .zero, size: Self.viewport), configuration: config)
        super.init()
        webView.navigationDelegate = self
        webView.isUserInteractionEnabled = false
        webView.accessibilityElementsHidden = true
        webView.isOpaque = true
        webView.backgroundColor = .black
        webView.scrollView.contentInsetAdjustmentBehavior = .never
    }

    /// Abbrechen: beendet das Laden; ein laufendes `export` endet mit `CancellationError`
    func cancel() {
        cancelled = true
        webView.stopLoading()
        webView.removeFromSuperview()
    }

    /// Erzeugt das PDF und gibt den Ort der Datei zurück (im temporären Ordner der App).
    /// `host` muss im Fenster sein: WebKit zeichnet nur dort zuverlässig (die Ansicht liegt verdeckt darunter).
    func export(_ deck: Deck, in host: UIView, progress: @escaping (_ done: Int, _ total: Int) -> Void) async throws -> URL {
        webView.frame = CGRect(origin: .zero, size: Self.viewport)
        host.insertSubview(webView, at: 0)
        defer {
            webView.stopLoading()
            webView.removeFromSuperview()
        }

        var components = URLComponents(url: deck.url, resolvingAgainstBaseURL: false)
        components?.fragment = "referent"
        webView.loadFileURL(components?.url ?? deck.url, allowingReadAccessTo: deck.url.deletingLastPathComponent())

        // Warten, bis die Referentenansicht steht (startPresenter setzt #pres auf display:grid)
        let start = Date()
        var ready = false
        while Date().timeIntervalSince(start) < 15 {
            try await pause(0.25)
            if webView.isLoading { continue }
            let result = try? await webView.evaluateJavaScript(
                "(function(){var p=document.getElementById('pres');return !!(p&&p.style.display==='grid'&&window.__praesiRecv)})()")
            if (result as? Bool) == true { ready = true; break }
        }
        guard ready else { throw webView.isLoading ? ExportError.notLoaded : ExportError.notPraesi }

        let count = (try? await webView.evaluateJavaScript(
            "(function(){var C=(window.__praesi&&window.__praesi.core)||(typeof Core!=='undefined'?Core:null);return C&&C.slides?C.slides.length:0})()"
        )) as? Int ?? 0
        guard count > 0 else { throw ExportError.notPraesi }
        try await pause(0.7)   // Schriften und Zeichenflächen

        var pages: [Data] = []
        for index in 0..<count {
            progress(index + 1, count)
            // Folie im Endzustand (alle Klicks); die Seite begrenzt den Klick selbst auf den letzten
            _ = try? await webView.evaluateJavaScript("window.__praesiRecv({type:'state',idx:\(index),step:9999});0")
            try await pause(0.4)
            pages.append(try await pdfPage())
        }
        try Task.checkCancellation()
        if cancelled { throw CancellationError() }
        return try Self.compose(pages, title: deck.title)
    }

    // MARK: - Hilfsfunktionen

    private func pause(_ seconds: Double) async throws {
        try await Task.sleep(nanoseconds: UInt64(seconds * 1_000_000_000))
        if cancelled { throw CancellationError() }
    }

    /// Die sichtbare Fläche (= die aktuelle Folie) als einseitiges PDF
    private func pdfPage() async throws -> Data {
        let config = WKPDFConfiguration()
        config.rect = CGRect(origin: .zero, size: Self.viewport)
        let webView = self.webView
        return try await withCheckedThrowingContinuation { continuation in
            webView.createPDF(configuration: config) { result in
                continuation.resume(with: result)
            }
        }
    }

    /// Setzt die Einzelseiten zu einem PDF zusammen (als Vektoren, nicht als Bilder)
    private static func compose(_ pages: [Data], title: String) throws -> URL {
        let bounds = CGRect(origin: .zero, size: pageSize)
        let format = UIGraphicsPDFRendererFormat()
        format.documentInfo = [kCGPDFContextTitle as String: title, kCGPDFContextCreator as String: "Praesi"]
        let renderer = UIGraphicsPDFRenderer(bounds: bounds, format: format)

        let folder = FileManager.default.temporaryDirectory.appendingPathComponent("PDF", isDirectory: true)
        try? FileManager.default.removeItem(at: folder)   // alte Exporte wegräumen
        try FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let url = folder.appendingPathComponent(fileName(for: title))

        var drawn = 0
        try renderer.writePDF(to: url) { context in
            for data in pages {
                guard let provider = CGDataProvider(data: data as CFData),
                      let document = CGPDFDocument(provider),
                      let page = document.page(at: 1) else { continue }
                context.beginPage()
                let cg = context.cgContext
                let box = page.getBoxRect(.mediaBox)
                guard box.width > 0, box.height > 0 else { continue }
                cg.saveGState()
                // UIKit zählt von oben, PDF von unten: umdrehen und auf die Seitengröße bringen
                cg.translateBy(x: 0, y: bounds.height)
                cg.scaleBy(x: bounds.width / box.width, y: -bounds.height / box.height)
                cg.translateBy(x: -box.minX, y: -box.minY)
                cg.drawPDFPage(page)
                cg.restoreGState()
                drawn += 1
            }
        }
        guard drawn > 0 else { throw ExportError.empty }
        return url
    }

    /// Dateiname aus dem Titel, ohne Zeichen, die Dateisysteme oder Mailprogramme stören
    private static func fileName(for title: String) -> String {
        let forbidden = CharacterSet(charactersIn: "/\\:?%*|\"<>").union(.newlines).union(.controlCharacters)
        var name = title.components(separatedBy: forbidden).joined(separator: "-")
            .trimmingCharacters(in: .whitespaces)
        if name.count > 80 { name = String(name.prefix(80)).trimmingCharacters(in: .whitespaces) }
        if name.isEmpty || name.hasPrefix(".") { name = L("Präsentation") }
        return name + ".pdf"
    }

    private static func jsString(_ text: String) -> String {
        let data = try? JSONSerialization.data(withJSONObject: [text])
        let array = data.flatMap { String(data: $0, encoding: .utf8) } ?? "[\"\"]"
        return String(array.dropFirst().dropLast())   // ["…"] → "…"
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
}

/// Nimmt Nachrichten der PDF-Seite an und verwirft sie (sie erreichen keine laufende Präsentation)
@MainActor
private final class DropMessages: NSObject, WKScriptMessageHandler {
    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {}
}

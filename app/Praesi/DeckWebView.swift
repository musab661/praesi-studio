import UIKit
import WebKit

/// Aktueller Stand der Präsentation, wie ihn die App aus den Nachrichten mitliest.
struct DeckState {
    var idx = 0
    var step = 0
    var pollYes: Int?
    var pollClass: Int?
    /// Live eingegebene Wörter des Vektorraums: Foliennummer (ab 0) → Wörter
    var live: [String: [String]] = [:]

    /// Für window.__praesiStart (siehe docs/ENGINE.md)
    var json: String {
        var parts = ["\"idx\":\(idx)", "\"step\":\(step)"]
        if let pollYes, let pollClass { parts += ["\"h\":\(pollYes)", "\"c\":\(pollClass)"] }
        if !live.isEmpty, let data = try? JSONSerialization.data(withJSONObject: live),
           let text = String(data: data, encoding: .utf8) {
            // "</" darf im Skript der Seite nicht wie das Ende von <script> aussehen
            parts.append("\"live\":" + text.replacingOccurrences(of: "</", with: "<\\/"))
        }
        return "{" + parts.joined(separator: ",") + "}"
    }

    mutating func update(fromMessage json: String) {
        guard let object = try? JSONSerialization.jsonObject(with: Data(json.utf8)),
              let message = object as? [String: Any],
              let type = message["type"] as? String else { return }
        if type == "state" {
            if let idx = (message["idx"] as? NSNumber)?.intValue { self.idx = idx }
            step = (message["step"] as? NSNumber)?.intValue ?? 0
        }
        if type == "state" || type == "poll",
           let yes = (message["h"] as? NSNumber)?.intValue,
           let total = (message["c"] as? NSNumber)?.intValue {
            pollYes = yes
            pollClass = total
        }
        // Wörter live eingeben: einzeln beim Eintippen, komplett mit jedem Stand
        if type == "live", let slide = (message["i"] as? NSNumber)?.intValue {
            live[String(slide)] = message["w"] as? [String]
        } else if type == "state", let all = message["live"] as? [String: [String]] {
            live = all
        }
    }
}

/// Eine Ansicht einer Präsentation (Publikum oder Referent) in einer WKWebView,
/// mit der Brücke aus docs/ENGINE.md: Nachrichten kommen über den Handler "praesi"
/// als JSON-String an und werden mit deliver(_:) an window.__praesiRecv weitergegeben.
@MainActor
final class DeckWebView: UIView, WKNavigationDelegate {
    enum Mode: String {
        case audience = "publikum"
        case presenter = "referent"
    }

    let mode: Mode
    private let deckURL: URL
    private let webView: WKWebView
    /// Hinweis, falls die Präsentation nicht geladen werden konnte (statt schwarzem Bildschirm)
    private let errorLabel = UILabel()
    /// Jede Nachricht, die die Seite an die App schickt (JSON-String)
    var onMessage: ((String) -> Void)?
    /// Der Web-Prozess ist abgestürzt; die Ansicht sollte mit dem aktuellen Stand neu laden
    var onCrash: (() -> Void)?

    init(deckURL: URL, mode: Mode, start: DeckState) {
        self.deckURL = deckURL
        self.mode = mode

        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []   // Video startet auf Knopfdruck vom iPad aus
        config.allowsPictureInPictureMediaPlayback = false
        config.userContentController = WKUserContentController()
        webView = WKWebView(frame: .zero, configuration: config)

        super.init(frame: .zero)

        config.userContentController.add(WeakScriptHandler(self), name: "praesi")
        installScripts(start: start)

        backgroundColor = .black
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.backgroundColor = .black
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.navigationDelegate = self
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        webView.frame = bounds
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        addSubview(webView)

        errorLabel.numberOfLines = 0
        errorLabel.textAlignment = .center
        errorLabel.textColor = .white
        errorLabel.font = .preferredFont(forTextStyle: .title3)
        errorLabel.adjustsFontForContentSizeCategory = true
        errorLabel.isHidden = true
        errorLabel.translatesAutoresizingMaskIntoConstraints = false
        addSubview(errorLabel)
        NSLayoutConstraint.activate([
            errorLabel.centerXAnchor.constraint(equalTo: centerXAnchor),
            errorLabel.centerYAnchor.constraint(equalTo: centerYAnchor),
            errorLabel.leadingAnchor.constraint(greaterThanOrEqualTo: leadingAnchor, constant: 40),
            errorLabel.trailingAnchor.constraint(lessThanOrEqualTo: trailingAnchor, constant: -40),
        ])

        load()
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) wird nicht benutzt") }

    /// Gibt eine Nachricht der anderen Ansicht an diese Seite weiter
    func deliver(_ json: String) {
        webView.evaluateJavaScript("window.__praesiRecv&&window.__praesiRecv(\(json));void 0", completionHandler: nil)
    }

    /// Lädt die Seite neu und startet dabei auf dem angegebenen Stand
    func reload(start: DeckState) {
        installScripts(start: start)
        load()
    }

    private func load() {
        guard FileManager.default.fileExists(atPath: deckURL.path) else {
            showError(L("Die Präsentationsdatei fehlt.\n{0}", deckURL.lastPathComponent))
            return
        }
        errorLabel.isHidden = true
        var components = URLComponents(url: deckURL, resolvingAgainstBaseURL: false)
        components?.fragment = mode.rawValue
        let url = components?.url ?? deckURL
        webView.loadFileURL(url, allowingReadAccessTo: deckURL.deletingLastPathComponent())
    }

    private func installScripts(start: DeckState) {
        let controller = webView.configuration.userContentController
        controller.removeAllUserScripts()
        // Vor dem Engine-Code: Startfolie setzen
        controller.addUserScript(WKUserScript(source: "window.__praesiUI='\(appLanguage)';window.__praesiStart=\(start.json);",
                                              injectionTime: .atDocumentStart, forMainFrameOnly: true))
        // Falls der #hash beim Laden verloren ging: Ansicht über den Startknopf wählen
        let hash = "#" + mode.rawValue
        let button = mode == .audience ? "goAud" : "goPres"
        controller.addUserScript(WKUserScript(
            source: "if(location.hash!=='\(hash)'){var b=document.getElementById('\(button)');if(b)b.click();}",
            injectionTime: .atDocumentEnd, forMainFrameOnly: true))
    }

    fileprivate func received(_ body: Any) {
        if let json = body as? String { onMessage?(json) }
    }

    // MARK: WKNavigationDelegate

    private func showError(_ text: String) {
        errorLabel.text = L("Präsentation konnte nicht geladen werden.\n\n") + text
        errorLabel.isHidden = false
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        errorLabel.isHidden = true
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        showError(error.localizedDescription)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        showError(error.localizedDescription)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        onCrash?()
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        // Nur die Präsentation selbst laden, keine fremden Seiten (z. B. Links in Quellenangaben)
        if let url = navigationAction.request.url, url.isFileURL || url.scheme == "about" {
            decisionHandler(.allow)
        } else {
            decisionHandler(.cancel)
        }
    }
}

/// WKUserContentController hält seinen Handler fest; dieser Umweg verhindert einen Speicherkreis.
@MainActor
private final class WeakScriptHandler: NSObject, WKScriptMessageHandler {
    weak var target: DeckWebView?

    init(_ target: DeckWebView) { self.target = target }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        target?.received(message.body)
    }
}

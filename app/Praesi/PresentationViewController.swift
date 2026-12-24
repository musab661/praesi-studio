import SwiftUI
import UIKit

/// Läuft, während eine Präsentation offen ist.
/// - Mit Fernseher: iPad zeigt die Referentenansicht, der Fernseher die Publikumsansicht.
/// - Ohne Fernseher: iPad zeigt die Folien (tippen = weiter) oder, wenn gewählt, die Referentenansicht.
///   Die Wahl merkt sich die App für die nächste Präsentation.
/// - Partner (optional): ein zweites Gerät öffnet die Referentenansicht im Browser (PartnerServer).
/// Leitet Nachrichten zwischen allen Ansichten weiter und merkt sich den Stand,
/// damit beim An- und Abstecken nichts auf Folie 1 zurückspringt.
@MainActor
final class PresentationViewController: UIViewController {
    private let deck: Deck
    private var state = DeckState()
    private var iPadView: DeckWebView?
    private var tvView: DeckWebView?
    /// Partner-Modus, sobald jemand auf „Partner“ getippt hat
    private var partner: PartnerSession?
    /// UISceneAccessoryRegistration (gibt es erst ab iPadOS 27, daher als AnyObject gespeichert)
    private var accessoryRegistration: AnyObject?

    private let container = UIView()
    private let bar = UIView()
    private let titleLabel = UILabel()
    private let tvLabel = UILabel()
    private let showHereButton = UIButton(type: .system)
    private let partnerButton = UIButton(type: .system)
    private let floatingPartner = UIButton(type: .system)
    private let floatingPresenter = UIButton(type: .system)
    private let endButton = UIButton(type: .system)
    private let floatingClose = UIButton(type: .system)
    private var containerBelowBar: NSLayoutConstraint!
    private var containerFullScreen: NSLayoutConstraint!
    /// War in dieser Präsentation schon ein Fernseher verbunden? (für "getrennt" statt "kein Fernseher")
    private var tvWasConnected = false
    /// Die Referentenansicht meldet ihre Farben (Nachricht "theme"); die Leiste oben passt sich an
    private var barIsDark = true
    /// Sicherheitsnetz, siehe screenSharingChanged()
    private var sharingCheck: Task<Void, Never>?
    /// Gemerkte Wahl: Referentenansicht auch ohne Fernseher
    private static let presenterWithoutTVKey = "referentOhneFernseher"

    init(deck: Deck) {
        self.deck = deck
        super.init(nibName: nil, bundle: nil)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) wird nicht benutzt") }

    // MARK: Lebenszyklus

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black
        setUpChrome()
        registerExternalDisplay()
        ExternalDisplay.shared.presentationStarted(self)
        if iPadView == nil {
            // Ohne Fernseher: was zuletzt gewählt war. Wird der Bildschirm gerade geteilt (die Fernseher-Szene
            // kommt dann gleich), erst die Folien, damit das Publikum nie das Skript sieht.
            let presenter = UserDefaults.standard.bool(forKey: Self.presenterWithoutTVKey) && !screenIsShared
            loadIPad(presenter ? .presenter : .audience)
        }
        registerForTraitChanges([UITraitSceneCaptureState.self]) { (controller: PresentationViewController, _: UITraitCollection) in
            controller.screenSharingChanged()
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        UIApplication.shared.isIdleTimerDisabled = true   // Bildschirm bleibt während des Vortrags an
    }

    override func viewDidDisappear(_ animated: Bool) {
        super.viewDidDisappear(animated)
        UIApplication.shared.isIdleTimerDisabled = false
    }

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .bottom }

    // MARK: Fernseher anmelden

    private func registerExternalDisplay() {
        if #available(iOS 27.0, *) {
            // Ab iPadOS 27 bekommt die App die Fernseher-Szene nur, wenn sie einen Scene Accessory registriert.
            // Konfiguration komplett im Code (die Variante über einen Namen aus der Info.plist macht laut
            // Apple-Forum Probleme).
            let config = UISceneConfiguration(name: nil, sessionRole: .windowExternalDisplayNonInteractive)
            config.delegateClass = ExternalSceneDelegate.self
            let accessory = UISceneAccessory.externalNonInteractive(sceneConfiguration: config)
            accessoryRegistration = registerSceneAccessory(accessory)
        }
        // Bis iPadOS 26: Das System verbindet die Szene von selbst (AppDelegate), nichts zu tun.
    }

    private func unregisterExternalDisplay() {
        if #available(iOS 27.0, *), let registration = accessoryRegistration as? UISceneAccessoryRegistration {
            unregisterSceneAccessory(registration)
        }
        accessoryRegistration = nil
    }

    func externalDisplayConnected(_ scene: ExternalSceneDelegate) {
        let tv = makeView(.audience)
        tvView = tv
        scene.show(AudienceViewController(content: tv))
        tvWasConnected = true
        sharingCheck?.cancel()
        if iPadView?.mode != .presenter { loadIPad(.presenter) }
        updateChrome()
    }

    func externalDisplayDisconnected() {
        tvView = nil
        // Die Referentenansicht bleibt (z. B. falls AirPlay kurz aussetzt). Wer will, tippt
        // "Folien auf dem iPad zeigen".
        updateChrome()
        screenSharingChanged()
    }

    // MARK: Bildschirm geteilt?

    /// Wird der iPad-Bildschirm gerade gespiegelt, per AirPlay gesendet oder aufgenommen?
    private var screenIsShared: Bool {
        let scene = view.window?.windowScene
            ?? presentingViewController?.view.window?.windowScene
            ?? UIApplication.shared.connectedScenes.lazy.compactMap { $0 as? UIWindowScene }
                .first { $0.session.role == .windowApplication }
        return scene?.traitCollection.sceneCaptureState == .active
    }

    /// Sicherheitsnetz: Das iPad zeigt die Referentenansicht, der Bildschirm wird geteilt, aber die App hat
    /// (noch) keinen eigenen Fernseher-Bildschirm bekommen. Normalerweise kommt der gleich (dann Referentenansicht
    /// hier, Folien dort). Kommt er nicht, würde der Fernseher das iPad spiegeln, also nach kurzer Zeit auf die
    /// Folien wechseln, damit das Publikum nicht das Skript sieht.
    private func screenSharingChanged() {
        sharingCheck?.cancel()
        sharingCheck = nil
        guard tvView == nil, iPadView?.mode == .presenter, screenIsShared else { return }
        sharingCheck = Task { [weak self] in
            try? await Task.sleep(nanoseconds: 1_500_000_000)
            guard let self, !Task.isCancelled,
                  self.tvView == nil, self.iPadView?.mode == .presenter, self.screenIsShared else { return }
            self.loadIPad(.audience)
        }
    }

    // MARK: Ansichten

    private func makeView(_ mode: DeckWebView.Mode) -> DeckWebView {
        let deckView = DeckWebView(deckURL: deck.url, mode: mode, start: state)
        deckView.onMessage = { [weak self, weak deckView] json in
            guard let self, let deckView else { return }
            self.route(json, from: deckView)
        }
        deckView.onCrash = { [weak self, weak deckView] in
            guard let self, let deckView else { return }
            deckView.reload(start: self.state)
        }
        return deckView
    }

    private func loadIPad(_ mode: DeckWebView.Mode) {
        iPadView?.removeFromSuperview()
        let deckView = makeView(mode)
        deckView.frame = container.bounds
        deckView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        container.addSubview(deckView)
        iPadView = deckView
        updateChrome()
    }

    /// Brücke: Nachricht mitlesen und an die jeweils andere Ansicht und die Partner-Geräte weitergeben
    private func route(_ json: String, from sender: DeckWebView) {
        if applyTheme(json, from: sender) { return }
        state.update(fromMessage: json)
        let receiver = sender === iPadView ? tvView : iPadView
        if let receiver, receiver !== sender { receiver.deliver(json) }
        partner?.server.broadcast(json)
    }

    /// Farben der Präsentation für die Leiste über der Referentenansicht: {"type":"theme","bg":"#rrggbb","dark":true}.
    /// Gibt true zurück, wenn es eine solche Nachricht war (sie geht dann nicht an andere Ansichten weiter).
    private func applyTheme(_ json: String, from sender: DeckWebView) -> Bool {
        guard json.contains("\"theme\""),
              let object = try? JSONSerialization.jsonObject(with: Data(json.utf8)) as? [String: Any],
              object["type"] as? String == "theme" else { return false }
        guard sender === iPadView, let hex = object["bg"] as? String, let color = Self.color(hex: hex) else { return true }
        barIsDark = object["dark"] as? Bool ?? true
        bar.backgroundColor = color
        bar.overrideUserInterfaceStyle = barIsDark ? .dark : .light
        titleLabel.textColor = barIsDark ? .white : .black
        updateChrome()
        return true
    }

    private static func color(hex: String) -> UIColor? {
        let digits = hex.trimmingCharacters(in: CharacterSet(charactersIn: "# "))
        guard digits.count == 6, let value = UInt32(digits, radix: 16) else { return nil }
        return UIColor(red: CGFloat((value >> 16) & 0xFF) / 255,
                       green: CGFloat((value >> 8) & 0xFF) / 255,
                       blue: CGFloat(value & 0xFF) / 255, alpha: 1)
    }

    /// Nachricht von einem Partner-Gerät (vom PartnerServer schon geprüft) an beide Ansichten
    private func routeFromPartner(_ json: String) {
        state.update(fromMessage: json)
        iPadView?.deliver(json)
        tvView?.deliver(json)
    }

    // MARK: Partner

    @objc private func showPartner() {
        let session = partner ?? startPartner()
        let sheet = UIHostingController(rootView: PartnerSheet(session: session, onDone: { [weak self] in
            self?.presentedViewController?.dismiss(animated: true)
        }))
        sheet.modalPresentationStyle = .formSheet
        present(sheet, animated: true)
    }

    private func startPartner() -> PartnerSession {
        let session = PartnerSession(deckURL: deck.url, currentState: { [weak self] in self?.state ?? DeckState() })
        session.server.onMessage = { [weak self] json in self?.routeFromPartner(json) }
        session.onConnectedChange = { [weak self] count in self?.updatePartnerButtons(connected: count) }
        partner = session
        return session
    }

    private func updatePartnerButtons(connected: Int) {
        var inBar = partnerButton.configuration ?? .gray()
        inBar.title = connected > 0 ? "Partner: \(connected)" : "Partner"
        partnerButton.configuration = inBar
        var floating = floatingPartner.configuration ?? .filled()
        floating.baseBackgroundColor = connected > 0
            ? UIColor(red: 0.2, green: 0.55, blue: 0.3, alpha: 0.75)
            : UIColor(white: 0.5, alpha: 0.35)
        // Nicht nur Farbe: die Zahl der verbundenen Partner steht als Text im Knopf
        floating.title = connected > 0 ? "\(connected)" : nil
        floating.imagePadding = connected > 0 ? 4 : 0
        floatingPartner.configuration = floating
        floatingPartner.accessibilityLabel = connected > 0
            ? (connected == 1 ? L("1 Partner verbunden") : L("{0} Partner verbunden", connected))
            : L("Partner verbinden")
    }

    // MARK: Bedienelemente

    private func setUpChrome() {
        container.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(container)

        bar.backgroundColor = UIColor(red: 0.08, green: 0.086, blue: 0.11, alpha: 1)   // wie die Referentenansicht
        bar.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(bar)

        titleLabel.text = deck.title
        titleLabel.textColor = .white
        titleLabel.font = .preferredFont(forTextStyle: .headline)
        titleLabel.setContentCompressionResistancePriority(.defaultLow, for: .horizontal)

        tvLabel.font = .preferredFont(forTextStyle: .subheadline)

        var showHere = UIButton.Configuration.tinted()
        showHere.title = L("Folien auf dem iPad zeigen")
        showHereButton.configuration = showHere
        showHereButton.addTarget(self, action: #selector(showSlidesHere), for: .touchUpInside)

        var end = UIButton.Configuration.gray()
        end.title = L("Beenden")
        endButton.configuration = end
        endButton.addTarget(self, action: #selector(confirmEnd), for: .touchUpInside)

        var partnerConfig = UIButton.Configuration.gray()
        partnerConfig.title = "Partner"
        partnerConfig.image = UIImage(systemName: "person.2.fill")
        partnerConfig.imagePadding = 6
        partnerButton.configuration = partnerConfig
        partnerButton.accessibilityHint = L("Referentenansicht auf einem zweiten Gerät öffnen")
        partnerButton.addTarget(self, action: #selector(showPartner), for: .touchUpInside)

        let spacer = UIView()
        spacer.setContentHuggingPriority(.init(1), for: .horizontal)
        let stack = UIStackView(arrangedSubviews: [titleLabel, spacer, tvLabel, partnerButton, showHereButton, endButton])
        stack.axis = .horizontal
        stack.alignment = .center
        stack.spacing = 14
        stack.translatesAutoresizingMaskIntoConstraints = false
        bar.addSubview(stack)

        var close = UIButton.Configuration.filled()
        close.image = UIImage(systemName: "xmark")
        close.cornerStyle = .capsule
        close.baseBackgroundColor = UIColor(white: 0.5, alpha: 0.35)
        close.baseForegroundColor = .white
        floatingClose.configuration = close
        floatingClose.accessibilityLabel = L("Präsentation beenden")
        floatingClose.addTarget(self, action: #selector(confirmEnd), for: .touchUpInside)
        floatingClose.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(floatingClose)

        var partnerRound = UIButton.Configuration.filled()
        partnerRound.image = UIImage(systemName: "person.2.fill")
        partnerRound.cornerStyle = .capsule
        partnerRound.baseBackgroundColor = UIColor(white: 0.5, alpha: 0.35)
        partnerRound.baseForegroundColor = .white
        floatingPartner.configuration = partnerRound
        floatingPartner.accessibilityLabel = L("Partner verbinden")
        floatingPartner.addTarget(self, action: #selector(showPartner), for: .touchUpInside)
        floatingPartner.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(floatingPartner)

        var presenterRound = UIButton.Configuration.filled()
        presenterRound.image = UIImage(systemName: "note.text")
        presenterRound.cornerStyle = .capsule
        presenterRound.baseBackgroundColor = UIColor(white: 0.5, alpha: 0.35)
        presenterRound.baseForegroundColor = .white
        floatingPresenter.configuration = presenterRound
        floatingPresenter.accessibilityLabel = L("Referentenansicht zeigen")
        floatingPresenter.addTarget(self, action: #selector(showPresenterHere), for: .touchUpInside)
        floatingPresenter.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(floatingPresenter)

        containerBelowBar = container.topAnchor.constraint(equalTo: bar.bottomAnchor)
        containerFullScreen = container.topAnchor.constraint(equalTo: view.topAnchor)
        NSLayoutConstraint.activate([
            bar.topAnchor.constraint(equalTo: view.topAnchor),
            bar.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            bar.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 52),

            stack.leadingAnchor.constraint(equalTo: bar.safeAreaLayoutGuide.leadingAnchor, constant: 16),
            stack.trailingAnchor.constraint(equalTo: bar.safeAreaLayoutGuide.trailingAnchor, constant: -16),
            stack.bottomAnchor.constraint(equalTo: bar.bottomAnchor),
            stack.heightAnchor.constraint(equalToConstant: 52),

            container.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            container.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            container.bottomAnchor.constraint(equalTo: view.bottomAnchor),

            floatingClose.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor, constant: 12),
            floatingClose.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor, constant: -12),
            floatingClose.widthAnchor.constraint(equalToConstant: 44),
            floatingClose.heightAnchor.constraint(equalToConstant: 44),

            floatingPartner.topAnchor.constraint(equalTo: floatingClose.topAnchor),
            floatingPartner.trailingAnchor.constraint(equalTo: floatingClose.leadingAnchor, constant: -10),
            floatingPartner.widthAnchor.constraint(greaterThanOrEqualToConstant: 44),
            floatingPartner.heightAnchor.constraint(equalToConstant: 44),

            floatingPresenter.topAnchor.constraint(equalTo: floatingClose.topAnchor),
            floatingPresenter.trailingAnchor.constraint(equalTo: floatingPartner.leadingAnchor, constant: -10),
            floatingPresenter.widthAnchor.constraint(equalToConstant: 44),
            floatingPresenter.heightAnchor.constraint(equalToConstant: 44),
        ])
        updateChrome()
    }

    private func updateChrome() {
        let presenter = iPadView?.mode == .presenter
        bar.isHidden = !presenter
        floatingClose.isHidden = presenter
        floatingPartner.isHidden = presenter
        floatingPresenter.isHidden = presenter
        containerBelowBar.isActive = false
        containerFullScreen.isActive = false
        if presenter {
            containerBelowBar.isActive = true
        } else {
            containerFullScreen.isActive = true
        }

        let tvConnected = tvView != nil
        // Farben passend zur Leiste (dunkel oder hell, je nach Präsentation)
        if tvConnected {
            tvLabel.text = L("● Fernseher verbunden")
            tvLabel.textColor = barIsDark ? UIColor(red: 0.62, green: 0.88, blue: 0.65, alpha: 1)
                                          : UIColor(red: 0.12, green: 0.45, blue: 0.25, alpha: 1)
        } else if tvWasConnected {
            tvLabel.text = L("● Fernseher getrennt")
            tvLabel.textColor = barIsDark ? UIColor(red: 1.0, green: 0.7, blue: 0.7, alpha: 1)
                                          : UIColor(red: 0.72, green: 0.18, blue: 0.16, alpha: 1)
        } else {
            tvLabel.text = L("Kein Fernseher")
            tvLabel.textColor = barIsDark ? UIColor(white: 0.65, alpha: 1) : UIColor(white: 0.38, alpha: 1)
        }
        showHereButton.isHidden = !(presenter && !tvConnected)
        setNeedsStatusBarAppearanceUpdate()
    }

    /// Ohne Fernseher: Referentenansicht auf dem iPad (z. B. zum Üben). Die App merkt sich das.
    @objc private func showPresenterHere() {
        UserDefaults.standard.set(true, forKey: Self.presenterWithoutTVKey)
        loadIPad(.presenter)
        screenSharingChanged()
    }

    /// Ohne Fernseher: zurück zu den Folien. Die App merkt sich das.
    @objc private func showSlidesHere() {
        UserDefaults.standard.set(false, forKey: Self.presenterWithoutTVKey)
        sharingCheck?.cancel()
        loadIPad(.audience)
    }

    @objc private func confirmEnd() {
        let alert = UIAlertController(title: L("Präsentation beenden?"), message: nil, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: L("Abbrechen"), style: .cancel))
        alert.addAction(UIAlertAction(title: L("Beenden"), style: .destructive) { [weak self] _ in self?.end() })
        present(alert, animated: true)
    }

    private func end() {
        sharingCheck?.cancel()
        partner?.stop()
        partner = nil
        ExternalDisplay.shared.presentationEnded(self)
        unregisterExternalDisplay()
        tvView = nil
        dismiss(animated: true)
    }
}

/// Inhalt des Fernsehers: nur die Publikumsansicht, bildschirmfüllend.
final class AudienceViewController: UIViewController {
    private let content: UIView

    init(content: UIView) {
        self.content = content
        super.init(nibName: nil, bundle: nil)
    }

    @available(*, unavailable)
    required init?(coder: NSCoder) { fatalError("init(coder:) wird nicht benutzt") }

    override func loadView() {
        view = UIView()
        view.backgroundColor = .black
        content.frame = view.bounds
        content.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        view.addSubview(content)
    }

    override var prefersStatusBarHidden: Bool { true }
}

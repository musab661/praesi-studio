import UIKit

/// Fenster auf dem Fernseher (AirPlay zum Apple TV oder Kabel). Nicht interaktiv: zeigt nur die Folien.
final class ExternalSceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private weak var windowScene: UIWindowScene?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        self.windowScene = windowScene
        ExternalDisplay.shared.sceneConnected(self)
    }

    func sceneDidDisconnect(_ scene: UIScene) {
        ExternalDisplay.shared.sceneDisconnected(self)
        window?.isHidden = true
        window = nil
    }

    /// Zeigt einen View-Controller auf dem Fernseher, oder mit nil nichts mehr
    /// (dann spiegelt das System wieder den iPad-Bildschirm, alter Weg).
    func show(_ viewController: UIViewController?) {
        guard let windowScene else { return }
        if let viewController {
            let window = self.window ?? UIWindow(windowScene: windowScene)
            window.rootViewController = viewController
            window.isHidden = false
            self.window = window
        } else {
            window?.isHidden = true
            window = nil
        }
    }
}

/// Verbindet die Fernseher-Szene mit der gerade laufenden Präsentation.
@MainActor
final class ExternalDisplay {
    static let shared = ExternalDisplay()

    private(set) weak var scene: ExternalSceneDelegate?
    private weak var presentation: PresentationViewController?

    func sceneConnected(_ scene: ExternalSceneDelegate) {
        self.scene = scene
        presentation?.externalDisplayConnected(scene)
    }

    func sceneDisconnected(_ scene: ExternalSceneDelegate) {
        guard self.scene === scene else { return }
        self.scene = nil
        presentation?.externalDisplayDisconnected()
    }

    func presentationStarted(_ presentation: PresentationViewController) {
        self.presentation = presentation
        // Alter Weg: Die Szene kann schon verbunden sein, bevor die Präsentation startet
        if let scene { presentation.externalDisplayConnected(scene) }
    }

    func presentationEnded(_ presentation: PresentationViewController) {
        guard self.presentation === presentation else { return }
        self.presentation = nil
        scene?.show(nil)
    }
}

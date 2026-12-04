import UIKit

/// Hauptfenster auf dem iPad: Liste der Präsentationen.
final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession,
               options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = RootViewController()
        window.makeKeyAndVisible()
        self.window = window
        importFiles(connectionOptions.urlContexts)
    }

    /// "Teilen → Praesi" oder "Öffnen in" aus der Dateien-App
    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        importFiles(URLContexts)
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        // Jemand könnte in der Dateien-App Präsentationen in den Praesi-Ordner gelegt haben
        DeckLibrary.shared.reload()
    }

    private func importFiles(_ contexts: Set<UIOpenURLContext>) {
        for context in contexts {
            DeckLibrary.shared.importDeck(from: context.url)
        }
    }
}

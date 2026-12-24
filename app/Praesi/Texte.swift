import Foundation

/// Sprache der App: Deutsch, wenn sie in den iPad-Einstellungen gilt (System oder Einstellungen → Apps → Praesi → Sprache), sonst Englisch
let appLanguage = Bundle.main.preferredLocalizations.first?.hasPrefix("de") == true ? "de" : "en"

/// Text der Oberfläche. Im Code steht Deutsch, Englisch in en.lproj/Localizable.strings. {0}, {1} … sind die eingesetzten Werte.
/// Fehlt eine Übersetzung, meldet das python3 app/texte.py (läuft vor jedem App-Build).
func L(_ key: String, _ values: Any...) -> String {
    var text = Bundle.main.localizedString(forKey: key, value: key, table: nil)
    for (index, value) in values.enumerated() {
        text = text.replacingOccurrences(of: "{\(index)}", with: "\(value)")
    }
    return text
}

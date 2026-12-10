import SwiftUI
import Capacitor
import WidgetKit

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CanlessBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Registriert das Canless-eigene Plugin für die Widgets.
class CanlessBridgeViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(CanlessWidgetPlugin())
    }
}

/// Speichert die Widget-Daten (Serie, gespart, Tag) in der gemeinsamen App-Gruppe
/// und lädt die Widgets neu. App-Gruppe: group.ch.canless.app
@objc(CanlessWidgetPlugin)
public class CanlessWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "CanlessWidgetPlugin"
    public let jsName = "CanlessWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setData", returnType: CAPPluginReturnPromise)
    ]

    @objc func setData(_ call: CAPPluginCall) {
        var dict: [String: Any] = [:]
        for (k, v) in call.options ?? [:] { if let key = k as? String { dict[key] = v } }
        if let data = try? JSONSerialization.data(withJSONObject: dict) {
            UserDefaults(suiteName: "group.ch.canless.app")?.set(data, forKey: "widget")
        }
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve()
    }
}

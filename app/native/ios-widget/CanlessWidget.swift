// Canless Widgets für das iPhone (WidgetKit)
// In Xcode: File → New → Target → Widget Extension, Name «CanlessWidget».
// Den Inhalt der erzeugten Datei CanlessWidget.swift durch diese Datei ersetzen.
// Bei beiden Targets (App und CanlessWidget) unter «Signing & Capabilities» die
// App-Gruppe «group.ch.canless.app» hinzufügen.
import WidgetKit
import SwiftUI

struct CanlessData {
    var streak = 0, day = 1
    var saved = "", lStreak = "Tage am Stück", lSaved = "Gespart", lDay = "Tag 1"
    static func load() -> CanlessData {
        var d = CanlessData()
        guard let raw = UserDefaults(suiteName: "group.ch.canless.app")?.data(forKey: "widget"),
              let j = try? JSONSerialization.jsonObject(with: raw) as? [String: Any] else { return d }
        d.streak = j["streak"] as? Int ?? 0
        d.day = j["day"] as? Int ?? 1
        d.saved = j["saved"] as? String ?? ""
        d.lStreak = j["lStreak"] as? String ?? d.lStreak
        d.lSaved = j["lSaved"] as? String ?? d.lSaved
        d.lDay = j["lDay"] as? String ?? d.lDay
        return d
    }
}

struct Entry: TimelineEntry { let date: Date; let data: CanlessData }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date(), data: CanlessData(streak: 5, day: 12, saved: "CHF 18.50")) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) { completion(Entry(date: Date(), data: .load())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        let next = Calendar.current.date(byAdding: .hour, value: 1, to: Date())!
        completion(Timeline(entries: [Entry(date: Date(), data: .load())], policy: .after(next)))
    }
}

let teal = Color(red: 0.055, green: 0.624, blue: 0.557)
let green = Color(red: 0.31, green: 0.62, blue: 0.33)

/// Normales Widget: Krebs, Serie und gespartes Geld
struct CanlessView: View {
    let e: Entry
    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack { Text("🦀").font(.system(size: 28)); Spacer(); Text("Canless").font(.caption2.bold()).foregroundStyle(.white.opacity(0.85)) }
            Spacer(minLength: 0)
            Text("\(e.data.streak)").font(.system(size: 34, weight: .heavy, design: .rounded)).foregroundStyle(.white)
            Text(e.data.lStreak).font(.caption.bold()).foregroundStyle(.white.opacity(0.9))
            if !e.data.saved.isEmpty {
                Text("\(e.data.lSaved): \(e.data.saved)").font(.caption2.bold()).foregroundStyle(.white.opacity(0.85))
            }
        }
        .containerBackground(for: .widget) { LinearGradient(colors: [green, teal], startPoint: .topLeading, endPoint: .bottomTrailing) }
    }
}

/// Neutrales Widget: nur Krebs und «Tag 12», niemand sieht, worum es geht
struct NeutralView: View {
    let e: Entry
    var body: some View {
        VStack(spacing: 4) {
            Text("🦀").font(.system(size: 40))
            Text(e.data.lDay).font(.system(size: 20, weight: .heavy, design: .rounded)).foregroundStyle(.white)
        }
        .containerBackground(for: .widget) { green }
    }
}

struct CanlessWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "CanlessWidget", provider: Provider()) { CanlessView(e: $0) }
            .configurationDisplayName("Canless")
            .description("Serie und gespartes Geld")
            .supportedFamilies([.systemSmall])
    }
}

struct CanlessNeutralWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "CanlessNeutralWidget", provider: Provider()) { NeutralView(e: $0) }
            .configurationDisplayName("Canless (neutral)")
            .description("Nur dein Krebs und der Tag")
            .supportedFamilies([.systemSmall])
    }
}

@main
struct CanlessWidgets: WidgetBundle {
    var body: some Widget { CanlessWidget(); CanlessNeutralWidget() }
}

# Canless als iPhone- und Android-App

Dieser Ordner verpackt die Web-App (eine Ebene höher) mit **Capacitor** als echte App.
Neu in der App gegenüber der Web-Version:

- **Erinnerungen:** freundliche Mitteilungen, freiwillig, höchstens 1 pro Tag zwischen 9 und 21 Uhr, nie mit dem Wort «Snus», kein Nachhaken nach einem Tag über dem Limit, seltener je länger die Serie läuft. Einstellbar unter Zahnrad → «Erinnerungen».
- **Widgets:** «Canless» (Krebs, Serie, gespart) und «Canless (neutral)» (nur Krebs und «Tag 12»).
- **Trinkgeld «Unterstütze Canless»:** 3 Stufen über die Käufe in der App von Apple und Google.

---

## 1. Einmal einrichten (auf dem Mac)

1. **Xcode** aus dem Mac App Store installieren (gratis) und einmal öffnen.
2. **Node.js 24** von [nodejs.org](https://nodejs.org) installieren.
3. Das Repo holen, z. B. mit GitHub Desktop: «Clone repository» → `levinandrey1/snus-tracker`.
4. Im Terminal:
   ```
   cd Pfad/zu/snus-tracker/app
   npm install
   ```

## 2. Auf dem eigenen iPhone testen

1. `npm run ios` – kopiert die Web-App hinein und öffnet Xcode.
2. In Xcode links auf **App** klicken → Reiter **Signing & Capabilities** → bei **Team** deine Apple-ID wählen
   (zum Testen auf dem eigenen iPhone reicht eine normale Apple-ID, gratis).
3. iPhone per Kabel anschliessen, oben als Ziel auswählen, auf **▶︎** klicken.
4. Auf dem iPhone beim ersten Mal: Einstellungen → Allgemein → VPN & Geräteverwaltung → deinem Entwicklerprofil vertrauen.

## 3. Widgets einrichten (einmalig in Xcode)

1. **File → New → Target… → Widget Extension**, Name `CanlessWidget`, «Include Configuration App Intent» **aus**. Bei der Frage «Activate scheme?» → Activate.
2. Im neuen Ordner `CanlessWidget` alle erzeugten `.swift`-Dateien löschen und stattdessen
   `app/native/ios-widget/CanlessWidget.swift` hineinziehen (Häkchen bei Target «CanlessWidget»).
3. Target **App** → Signing & Capabilities → **+ Capability → App Groups** → `group.ch.canless.app` hinzufügen.
4. Dasselbe beim Target **CanlessWidget** (gleiche Gruppe).
5. App neu starten → auf dem Home-Bildschirm lange tippen → **+** → «Canless» suchen.

Android: Die Widgets sind schon fertig eingebaut (lange auf den Home-Bildschirm tippen → Widgets → Canless).

## 4. Android testen

1. [Android Studio](https://developer.android.com/studio) installieren.
2. `npm run android` – öffnet das Projekt in Android Studio.
3. Handy per USB (Entwickleroptionen + USB-Debugging an) oder Emulator wählen → **▶︎ Run**.

## 5. Nach jeder Änderung an der Web-App

```
cd app
npm run sync
```
Danach in Xcode bzw. Android Studio neu starten.

---

## 6. Für die Stores

### Konten
- **Apple Developer Program** (99 USD/Jahr): [developer.apple.com](https://developer.apple.com/programs/)
- **Google Play Console** (einmalig 25 USD): [play.google.com/console](https://play.google.com/console)

### Trinkgeld-Produkte anlegen
In **App Store Connect** (Apps → Canless → In-App-Käufe) und in der **Google Play Console**
(Monetarisieren → Produkte → In-App-Produkte) je drei Produkte anlegen,
Typ **Verbrauchsartikel / Consumable** (Apple) bzw. **In-App-Produkt** (Google):

| Produkt-ID | Name | Preis (Vorschlag) |
|---|---|---|
| `canless.tip.small` | Kleines Trinkgeld | Stufe ca. CHF 2 |
| `canless.tip.medium` | Mittleres Trinkgeld | Stufe ca. CHF 5 |
| `canless.tip.large` | Grosses Trinkgeld | Stufe ca. CHF 10 |

Die Karte «Unterstütze Canless» erscheint automatisch, sobald die Produkte freigegeben sind.
Wichtig: Bezeichnung als **Trinkgeld**, nicht als «Spende» (Spenden dürfen nur anerkannte Hilfsorganisationen sammeln).

### Noch offen vor dem Store-Start
- **Mit Google / Apple anmelden in der App:** Im Browser klappt Google schon, in der App braucht es die native Anmeldung
  (Plugin `@capacitor-firebase/authentication`, iOS- und Android-App in Firebase registrieren). Bis dahin zeigt die App nur
  «Mit E-Mail anmelden». Apple verlangt «Mit Apple anmelden», sobald Google-Login angeboten wird.
- **Gruppen-Mitteilungen** (z. B. «Marco hat reagiert») brauchen Push über Firebase Cloud Messaging und den Firebase-Tarif «Blaze».
- **Datenschutz-Seite:** Kontakt (Name, E-Mail) eintragen.
- **Store-Texte, Screenshots, Altersfreigabe** (bei Nikotin-Bezug wahrscheinlich 18+).

## Technische Eckdaten
- App-ID: `ch.canless.app`, App-Gruppe (iOS): `group.ch.canless.app`
- Capacitor 9, Plugins: local-notifications, app, preferences, splash-screen, status-bar, cordova-plugin-purchase
- Eigenes Plugin `CanlessWidget` (iOS: in `ios/App/App/CapacitorView.swift`, Android: `CanlessWidgetPlugin.java`)
- App-Brücke: `native/canless-native.js` (wird beim Kopieren in die Seite eingefügt)

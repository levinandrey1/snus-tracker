# Canless: eigenständige Version

Diese Version läuft ohne Claude. Sie speichert alles auf dem Gerät, funktioniert offline und lässt sich wie eine App auf den Home-Bildschirm installieren.

## Was im Ordner ist

| Datei | Wofür |
|---|---|
| `index.html` | Die App selbst |
| `manifest.webmanifest` | Name, Farben und Icons, damit sie sich wie eine App installieren lässt |
| `sw.js` | Macht die App offline nutzbar |
| `icon-*.png`, `apple-touch-icon.png` | App-Icons |
| `nunito-*.woff2` | Die Schrift, lokal, damit keine fremden Server nötig sind |
| `datenschutz.html` | Datenschutzerklärung (vor dem Veröffentlichen unten deinen Kontakt eintragen) |

## Gratis online stellen mit GitHub Pages (ca. 10 Minuten)

1. Erstelle ein kostenloses Konto auf **github.com**.
2. Klicke oben rechts auf **+** → **New repository**. Gib ihm einen Namen, zum Beispiel `snus-zaehler`, wähle **Public** und klicke auf **Create repository**.
3. Klicke auf **uploading an existing file** und ziehe **alle Dateien** aus diesem ZIP hinein (nicht den äusseren Ordner selbst). Unten auf **Commit changes** klicken.
4. Öffne **Settings** → **Pages**. Wähle bei «Branch» **main** und **/ (root)**, dann **Save**.
5. Nach ein bis zwei Minuten erscheint dort deine Adresse, etwa `https://deinname.github.io/snus-zaehler/`.

Diese Adresse kannst du an alle schicken. Jeder hat seinen eigenen Zähler mit eigenem Plan, und niemand sieht die Daten der anderen.

## Auf dem Handy installieren

- **iPhone:** Adresse in Safari öffnen → Teilen → **Zum Home-Bildschirm**.
- **Android:** Adresse in Chrome öffnen → Menü (drei Punkte) → **App installieren** bzw. **Zum Startbildschirm hinzufügen**.

## Deine bisherigen Einträge mitnehmen

1. Im Claude-Zähler: **Zahnrad oben rechts** → **Daten kopieren (für die eigene App)**.
2. In der neuen App: **Zahnrad oben rechts** → **Daten sichern** → **Einfügen**, Text einfügen, **Importieren**.

Ab dann trägst du nur noch in der neuen App ein.

## Wichtig zu wissen

- Die Daten liegen **nur auf dem jeweiligen Gerät**. Wer die App oder die Browser-Daten löscht, verliert sie. Darum ab und zu unter **Zahnrad → Daten sichern** → **Exportieren** eine Sicherung machen.
- Wenn du später etwas an der App änderst: die neue Datei hochladen und in `sw.js` die Zahl in `snus-zaehler-v1` erhöhen (z. B. auf `v2`), damit die Handys die neue Version laden.

## Nächster Schritt: Google Play und App Store

Diese Version ist die Grundlage dafür. Mit **Capacitor** (capacitorjs.com) wird aus genau diesen Dateien eine Android- und eine iPhone-App. Dafür brauchst du Entwicklerkonten (Google einmalig 25 USD, Apple 99 USD pro Jahr, jeweils ab 18 Jahren oder über ein Elternteil), bei Google einen 14-tägigen Test mit mindestens 12 Testern und für die iPhone-Version einen Mac.

## Konten einrichten (Firebase)

Die Anmeldung mit Apple, Google oder E-Mail läuft über Firebase von Google. Der Gratis-Tarif reicht für den Anfang.

1. Auf https://console.firebase.google.com ein Projekt erstellen (z. B. «freeshell»). Google Analytics kannst du ausschalten.
2. Im Projekt auf «Web-App hinzufügen» (Symbol `</>`) klicken, Namen eingeben, die angezeigte `firebaseConfig` kopieren.
3. In `index.html` die Zeile `const FB_CONFIG=null;` ersetzen durch `const FB_CONFIG={ … };` mit deinen kopierten Werten.
4. Firebase-Konsole → Authentication → Anmeldemethode: «E-Mail/Passwort» und «Google» aktivieren.
5. Authentication → Einstellungen → Autorisierte Domains: `levinandrey1.github.io` hinzufügen.
6. Firestore Database → Datenbank erstellen (Standort Europa, z. B. `europe-west6` Zürich) und unter «Regeln» Folgendes einfügen und veröffentlichen:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

7. Apple-Anmeldung: braucht eine Mitgliedschaft im Apple Developer Program. Dort eine Services ID anlegen, als Return URL `https://DEIN-PROJEKT.firebaseapp.com/__/auth/handler` eintragen, einen Schlüssel für «Sign in with Apple» erstellen und Services ID, Team ID, Key ID und Schlüssel in Firebase bei «Apple» eintragen.
8. Danach `index.html` und `sw.js` hochladen.

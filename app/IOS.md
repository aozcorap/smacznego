# iPhone-App (Capacitor)

Die Web-App wird wie bei Airbike mit Capacitor in eine iPhone-App verpackt. Bundle-ID `de.ozcorapci.smacznego`, Team wie bei Airbike (`tools/ExportOptions.plist`). Der Ordner `ios/` entsteht auf dem Mac und steht nicht im Repo.

## Auf dem Mac (einmal im Ordner `app/`)

Voraussetzung: Xcode mit angemeldetem Apple-Konto, Node 24 oder neuer (Capacitor 9).

```bash
npm run ios:testflight
```

Das Skript installiert, baut (`npm run build:native` → `www/`), legt beim ersten Mal `ios/` an, setzt Icon, Hochformat, nur iPhone, Deutsch und lädt den Build zu TestFlight hoch. Schlägt der Upload fehl, öffnet es den Xcode-Organizer.

## Einmalig in App Store Connect
Neue App „Smacznego“ mit der Bundle-ID `de.ozcorapci.smacznego` anlegen (Datenschutz-URL, Beschreibung, Bildschirmfotos).

## Nicht geprüft (Stand 21.12.2026)
- Alles auf dem Mac/iPhone: `cap add ios`, Build, Upload, Verhalten im Gerät (Speicher, Bild wählen, Bildschirm wach).
- Die Supabase-Funktion `ig-post` muss `capacitor://localhost` zulassen (im Code ergänzt, aber noch nicht deployt).
- Apple kann Apps ablehnen, die nur eine Webseite einpacken (Richtlinie 4.2).

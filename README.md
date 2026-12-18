# Smacznego

Web-App (installierbar auf dem iPhone-Home-Bildschirm), um Rezepte aus Instagram zu katalogisieren. Gebaut mit Expo / React Native Web. Die Daten liegen im Browser des jeweiligen Geräts.

## Lokal ausprobieren (Rechner)

Voraussetzung: Node.js 20 oder neuer.

```bash
git clone -b claude/festive-goodall-4hakvy https://github.com/aozcorap/smacznego.git
cd smacznego/app
npm install
npm run build:web
npm run serve:web
```

Dann `http://localhost:8081` im Browser öffnen. Zum Entwickeln mit Live-Reload: `npx expo start --web`.

## Auf dem iPhone ausprobieren

Rechner und iPhone im selben WLAN. Auf dem iPhone in Safari `http://<IP-des-Rechners>:8081` öffnen, dann Teilen → „Zum Home-Bildschirm“.

Achtung: Die Daten gehören zur Adresse. Wenn die App später unter einer anderen Adresse läuft, sind die Rezepte dort leer.

## Veröffentlichen (GitHub Pages)

Adresse nach dem Einrichten: `https://aozcorap.github.io/smacznego/`

Einmalig einrichten:
1. Branch `claude/festive-goodall-4hakvy` nach `main` mergen (der Workflow läuft nur auf `main`).
2. Im Repo: Settings → Pages → Source: **GitHub Actions**.
3. Tab Actions → „Deploy to GitHub Pages“ → Run workflow (oder einen neuen Push auf `main` abwarten).

Danach baut und veröffentlicht jeder Push auf `main`, der `app/` ändert, die App neu. Das Repo ist öffentlich, damit ist auch der Code öffentlich. Rezepte sind es nicht: Sie liegen nur im Browser des jeweiligen Geräts.

## Testliste

1. Plus-Button, Caption einfügen, „Aus Caption übernehmen“. Prüfen, ob Titel, Zutaten, Zubereitung und Tags stimmen.
2. Bild auswählen, speichern.
3. Rezept in der Liste öffnen, „Original-Post öffnen“ prüfen.
4. Suchen nach Titel, Zutat, Tag, auch mit Umlauten.
5. Bearbeiten und Löschen.
6. App vom Home-Bildschirm schließen und neu öffnen: Rezepte müssen noch da sein.

## Stand

Funktioniert:
- Rezeptliste mit Suche (Titel, Zutat, Tag)
- Anlegen, Bearbeiten, Löschen
- Caption einfügen füllt Titel, Zutaten, Zubereitung und Tags vor (Heuristik, erwartet die Überschriften „Zutaten“ und „Zubereitung“/„Anleitung“)
- Felder: Titel, Bild, Link, Portionen, Minuten, Zutaten, Schritte, Tags, Notizen

Geprüft: Typecheck, Web-Build, kompletter Ablauf im Browser (Chromium mit iPhone-Emulation: anlegen, Caption, Bild, Suche, Bearbeiten, Neuladen, Löschen), Datenbank-Logik der nativen Variante.
Nicht geprüft: echtes iPhone und Safari.

## Grenzen der Web-Version

- Daten liegen nur im Browser dieses Geräts. Kein Abgleich zwischen Geräten. Jede Person in der Familie hat ihren eigenen Katalog.
- Speicherplatz ca. 5 MB. Bilder werden deshalb auf 720 px verkleinert.
- Safari kann Daten von Webseiten löschen, die lange nicht geöffnet wurden. Für Apps auf dem Home-Bildschirm gilt das nach Apples Regeln nicht (nicht auf einem Gerät geprüft). Darum die App sofort zum Home-Bildschirm hinzufügen.
- Kein Start ohne Internet (Offline-Modus nicht gebaut).
- Kein „Teilen“-Button von Instagram: iPhone-Web-Apps können das nach meinem Kenntnisstand nicht. Caption bleibt Kopieren und Einfügen.
- Das App-Icon ist noch das Standard-Icon von Expo.

## Noch offen

- Pages einschalten und den ersten Deploy auslösen (siehe oben). Der Workflow ist noch nie gelaufen.
- Eigenes Icon.
- Native iOS-Variante (`src/lib/recipes.ts`, `images.ts`) ist weiter im Code, wird aber nicht gebraucht, wenn es bei Web bleibt.

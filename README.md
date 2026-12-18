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

## Instagram-Link an die App weiterleiten

Die App öffnet sich mit ausgefülltem Link, wenn du sie so aufrufst:

`https://aozcorap.github.io/smacznego/?url=<Instagram-Link>`

Optional mit Text: `…&text=<Beschreibung>`. Tracking-Teile wie `?igsh=…` werden entfernt.

**iPhone-Kurzbefehl** (aus dem Gedächtnis beschrieben, nicht auf einem Gerät geprüft):
1. App Kurzbefehle → „+“, Name „Zu Smacznego“.
2. Info-Symbol → „Im Share Sheet anzeigen“, akzeptierte Typen: nur URLs.
3. Aktion „Text“: `https://aozcorap.github.io/smacznego/?url=` und danach die Variable „Kurzbefehl-Eingabe“ einfügen.
4. Aktion „URLs öffnen“ mit diesem Text.

In Instagram: Beitrag → Teilen → „Zu Smacznego“ (eventuell unter „Mehr“).

**Grenze:** Instagram gibt beim Teilen nur den Link heraus, nicht den Text. Titel, Zutaten, Zubereitung, Kategorie und Tags entstehen erst, wenn du den Text des Posts in das Feld einfügst. Dann füllt die App alles automatisch aus. Kategorie (Frühstück, Hauptgericht, Suppe, Salat, Snack, Dessert, Gebäck, Getränk) und Ernährung (vegan, vegetarisch, Fleisch, Fisch) sind Stichwort-Vorschläge und änderbar.

## Testliste

1. Link einfügen, „Hinzufügen“.
2. Text des Posts einfügen: Felder und Kategorie werden gefüllt.
3. Prüfen, anpassen, speichern.
4. In der Liste nach Kategorie filtern und suchen.
5. Rezept öffnen, bearbeiten, löschen.
6. App schließen und neu öffnen: Rezepte sind noch da.

## Stand

Funktioniert:
- Rezeptliste mit Suche (Titel, Zutat, Tag)
- Anlegen, Bearbeiten, Löschen
- Text einfügen füllt Titel, Zutaten, Zubereitung, Kategorie und Tags (Heuristik, erwartet die Überschriften „Zutaten“ und „Zubereitung“/„Anleitung“)
- Felder: Titel, Bild, Link, Portionen, Minuten, Zutaten, Schritte, Tags, Notizen

Geprüft: Typecheck, Web-Build, kompletter Ablauf im Browser (Chromium mit iPhone-Emulation: anlegen, Caption, Bild, Suche, Bearbeiten, Neuladen, Löschen), Kategorisierung.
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

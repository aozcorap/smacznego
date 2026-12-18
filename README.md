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

## Instagram-Post an die App weiterleiten (iPhone-Kurzbefehl)

Der Kurzbefehl lädt die Instagram-Seite auf deinem iPhone, liest die Beschreibung aus und öffnet damit die App. Die App trägt Titel, Zutaten, Zubereitung, Kategorie und Tags selbst ein.

Aufbau in der App „Kurzbefehle“ (aus dem Gedächtnis beschrieben, **nicht auf einem Gerät geprüft**; die Namen der Aktionen können leicht abweichen):

1. Neuer Kurzbefehl „Zu Smacznego“. Info-Symbol → „Im Share Sheet anzeigen“, akzeptierte Typen: nur **URLs**.
2. **Inhalt von URL abrufen**: URL = Kurzbefehl-Eingabe, Methode GET.
3. **Text abgleichen**: Muster `og:description" content="([^"]*)"`, Text = Inhalt von URL.
4. **Gruppe aus übereinstimmendem Text abrufen**: Gruppe 1.
5. **Base64 codieren**: Eingabe = Ergebnis aus Schritt 4, Zeilenumbrüche: keine.
6. **Text**: `https://aozcorap.github.io/smacznego/?url=` + Variable „Kurzbefehl-Eingabe“ + `#t=` + Variable „Base64-codierter Text“.
7. **URLs öffnen** mit dem Text aus Schritt 6.

Nutzen: In Instagram Beitrag → Teilen → „Zu Smacznego“ (eventuell unter „Mehr“).

Was die App mit dem Text macht: Sonderzeichen und Emojis entschlüsseln, den Vorspann („… Likes, … Kommentare – …“) entfernen, Abschnitte „Zutaten“ und „Zubereitung“ trennen, Kategorie und Ernährung (vegan, vegetarisch, Fleisch, Fisch) per Stichwort vorschlagen. Alles ist im Formular änderbar.

**Grenzen:**
- Instagram bietet dafür keine offizielle Schnittstelle. Wenn Instagram den Abruf blockt oder die Seite umbaut, liefert Schritt 2–4 nichts. Dann öffnet sich die App nur mit dem Link, und du fügst den Text von Hand ein.
- Nur öffentliche Posts. Gelesen wird nur die Beschreibung. Steht das Rezept im Video oder in den Kommentaren, kommt es nicht an.
- Der Text aus der Vorschau kann gekürzt sein (nicht geprüft).
- Test von Hand ohne Kurzbefehl: `…/smacznego/?url=<Link>` öffnen und den Text einfügen.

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

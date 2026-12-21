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

Adresse: `https://aozcorap.github.io/smacznego/`

Jeder Push auf `main`, der `app/` ändert, baut und veröffentlicht die App neu (Workflow „Deploy to GitHub Pages“, Pages-Quelle: GitHub Actions). Per Hand: Actions → Workflow → Run workflow. Schlägt ein Lauf fehl, den Workflow neu starten statt „Re-run failed jobs“ (das erzeugt ein doppeltes Paket und der Deploy scheitert erneut). Browser halten die Seite bis zu 10 Minuten im Zwischenspeicher.

Das Repo ist öffentlich, damit ist auch der Code öffentlich. Rezepte sind es nicht: Sie liegen nur im Browser des jeweiligen Geräts.

## Link einfügen, Rest macht die App

Link in das Feld auf der Startseite einfügen (oder in Instagram „Link kopieren“ und in der App auf „Einfügen“ tippen). Die App fragt dann die Supabase-Funktion `ig-post` ab. Sie holt Beschreibung und Bild des öffentlichen Posts, die App trägt Titel, Zutaten, Zubereitung, Tags, Kategorie und Ernährungsform ein.

Die Funktion liegt in `supabase/functions/ig-post/` und läuft im Supabase-Projekt `brw-weihnachtsfeier` (eigenständig, ohne Tabellen). Die Adresse steht in `app/src/config.ts`.

**Grenzen:**
- Inoffiziell. Instagram kann Abfragen von Servern jederzeit blockieren. Dann zeigt die App „Der Post konnte nicht geladen werden“, und du fügst den Text von Hand ein.
- Nur öffentliche Posts. Gelesen wird die Beschreibung (og:description). Steht das Rezept im Video oder in den Kommentaren, kommt es nicht an.
- Die Funktion ist öffentlich aufrufbar, nimmt aber nur Instagram-Beitragslinks an und antwortet nur der App-Adresse (CORS). Ein Missbrauch von außen ist damit nicht ausgeschlossen, aber wenig lohnend.
- Teilen aus Instagram direkt in die App geht bei iPhone-Web-Apps nicht. „Link kopieren“ und „Einfügen“ ersetzt es.
- Rechtlich eine Grauzone (Nutzungsbedingungen von Instagram).

### Alternative: iPhone-Kurzbefehl

Der Kurzbefehl lädt die Instagram-Seite auf deinem iPhone und öffnet die App mit dem Text: `…/smacznego/?url=<Link>#t=<Base64>`. Die App entschlüsselt den Text. Aufbau (aus dem Gedächtnis, nicht auf einem Gerät geprüft):

1. Neuer Kurzbefehl „Zu Smacznego“, im Share Sheet anzeigen, nur URLs.
2. **Inhalt von URL abrufen** (Kurzbefehl-Eingabe, GET).
3. **Text abgleichen**: `og:description" content="([^"]*)"`.
4. **Gruppe aus übereinstimmendem Text abrufen**: Gruppe 1.
5. **Base64 codieren** (Zeilenumbrüche: keine).
6. **Text**: `https://aozcorap.github.io/smacznego/?url=` + Kurzbefehl-Eingabe + `#t=` + Base64-Text.
7. **URLs öffnen**.

## Testliste

1. Link einfügen, „Hinzufügen“: Felder werden gefüllt.
2. Prüfen, anpassen, speichern.
3. Suchen (ohne Rücksicht auf Umlaute und Groß-/Kleinschreibung), nach Kategorie, „Unter 30 Min.“ und Ernährungsform filtern, sortieren.
4. Favorit setzen, Filter „Favoriten“.
5. Rezept öffnen, Zutaten abhaken, bearbeiten, löschen.
6. App schließen und neu öffnen: Rezepte sind noch da.

## Stand

Funktioniert:
- Startseite mit Suche, „Beliebt“-Tags, Filtern (Favoriten, Kategorien, Unter 30 Min., vegan/vegetarisch/Fleisch/Fisch) und Sortierung (Neueste, A–Z, Schnellste)
- Link einfügen lädt Titel, Zutaten, Zubereitung, Bild, Kategorie, Tags und Zeiten automatisch
- Anlegen, Bearbeiten, Löschen, Favoriten
- Detailseite mit abhakbaren Zutaten und nummerierten Schritten
- Text von Hand einfügen als Ausweg (Heuristik, erwartet Überschriften wie „Zutaten“ und „Zubereitung“/„Anleitung“)
- Felder: Titel, Bild, Link, Kategorie, Portionen, Minuten, Zutaten, Schritte, Tags, Notizen

Geprüft: Typecheck, Web-Build, kompletter Ablauf in Chromium (Handy- und Desktop-Größe) lokal und auf der veröffentlichten Seite, echter Reel-Link über die Funktion.
Nicht geprüft: echtes iPhone und Safari, Kurzbefehl.

## Grenzen der Web-Version

- Daten liegen nur im Browser dieses Geräts. Kein Abgleich zwischen Geräten. Jede Person in der Familie hat ihren eigenen Katalog.
- Speicherplatz ca. 5 MB. Bilder werden deshalb auf 720 px verkleinert.
- Safari kann Daten von Webseiten löschen, die lange nicht geöffnet wurden. Für Apps auf dem Home-Bildschirm gilt das nach Apples Regeln nicht (nicht auf einem Gerät geprüft). Darum die App sofort zum Home-Bildschirm hinzufügen.
- Kein Start ohne Internet (Offline-Modus nicht gebaut).
- Kein „Teilen“-Button von Instagram: iPhone-Web-Apps können das nach meinem Kenntnisstand nicht. Caption bleibt Kopieren und Einfügen.

## Noch offen

- Auf dem iPhone ausprobieren (Safari → Teilen → Zum Home-Bildschirm).
- Optional: Kurzbefehl einrichten.

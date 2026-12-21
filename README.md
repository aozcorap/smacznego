# Smacznego

Web-App (installierbar auf dem iPhone-Home-Bildschirm), um Rezepte aus Instagram zu katalogisieren. Gebaut mit Expo / React Native Web. Jede Person hat unter ihrem Namen einen eigenen Katalog in Supabase (ohne Anmeldung), der Browser dient als Zwischenspeicher.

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

Beim ersten Start fragt die App nach einem Namen (siehe „Katalog pro Name“).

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

## Katalog pro Name

Beim ersten Start gibt jede Person einen Namen ein. „Neu anlegen“ meldet, wenn der Name vergeben ist. Auf einem zweiten Gerät nimmt man „Ich habe schon einen Namen“ und sieht dieselben Rezepte. Rezepte und eigene Kategorien liegen in Supabase (Projekt `oyvsbuynoyhawtzrutbs`, Tabellen `smacznego_users`, `smacznego_recipes`, `smacznego_categories`). Die Tabellen sind für den Web-Schlüssel gesperrt, Zugriff nur über die Funktionen `smacznego_*`, die den Namen kennen müssen.

- Der Name ist kein Passwort: Wer ihn kennt, sieht und ändert den Katalog (so gewollt).
- Der Browser speichert eine Kopie. Gespeichert wird erst lokal, dann im Netz. Fehlt das Netz, wird es beim nächsten Start nachgeholt. Abgleich beim Öffnen der Startseite.
- Ändern zwei Geräte derselben Person dasselbe Rezept gleichzeitig, gilt der zuletzt gespeicherte Stand.
- Rezepte aus der Zeit vor der Cloud werden beim ersten Anlegen eines Namens hochgeladen.
- Kostenloses Supabase-Projekt: wird nach meinem Kenntnisstand pausiert, wenn lange niemand zugreift.

## Kochmodus

Auf der Rezeptseite „Jetzt kochen“: ein Schritt groß, „Zurück“ und „Nächster Schritt“, oben rechts Umschalter auf die Zutaten. Der Bildschirm bleibt an (Screen Wake Lock, nach meinem Kenntnisstand ab iOS 16.4). Auf dem iPhone noch nicht geprüft.

## Testliste

1. Namen anlegen, Link einfügen, „Hinzufügen“: Felder werden gefüllt.
2. Kategorie selbst wählen oder neu anlegen, speichern.
3. Suchen, nach Kategorie, „Unter 30 Min.“ und Ernährungsform filtern, sortieren (Neueste/Schnellste/A–Z, zweiter Tipp dreht die Richtung).
4. Favorit setzen, Filter „Favoriten“.
5. Rezept öffnen, Zutaten abhaken, „Jetzt kochen“, bearbeiten, löschen.
6. Zweites Gerät oder Browser: „Ich habe schon einen Namen“, Rezepte sind da.

## Stand

Funktioniert:
- Startseite mit Suche (Titel, Zutaten, Schritte), Filtern (Favoriten, Kategorien, Unter 30 Min., vegan/vegetarisch/Fleisch/Fisch), Sortierung mit sichtbarer Richtung. Filter erscheinen nur, wenn sie Treffer ergeben.
- Link einfügen lädt Titel, Zutaten, Zubereitung, Bild und Zeiten automatisch. Die Kategorie wählst du selbst, eigene Kategorien sind möglich. Hashtags werden nicht gespeichert.
- Anlegen, Bearbeiten, Löschen, Favoriten, Kochmodus
- Katalog pro Name mit Abgleich über mehrere Geräte
- Text von Hand einfügen als Ausweg (Heuristik, erwartet Überschriften wie „Zutaten“ und „Zubereitung“/„Anleitung“)
- Felder: Titel, Bild, Link, Kategorie, Ernährung, Portionen, Minuten, Zutaten, Schritte, Notizen

Geprüft: Typecheck, Web-Build, kompletter Ablauf in Chromium (Handy- und Desktop-Größe), Katalog mit echter Datenbank (anlegen, vergebener und unbekannter Name, zweites Gerät, Löschen), echter Reel-Link über die Funktion.
Nicht geprüft: echtes iPhone und Safari (vor allem Bildschirm im Kochmodus), Kurzbefehl.

## Grenzen

- Speicherplatz im Browser ca. 5 MB. Bilder werden auf 720 px verkleinert.
- Eigene Kategorien lassen sich noch nicht umbenennen oder löschen.
- Kein Start ohne Internet (Offline-Modus nicht gebaut).
- Kein „Teilen“-Button von Instagram: iPhone-Web-Apps können das nach meinem Kenntnisstand nicht. Caption bleibt Kopieren und Einfügen.
- Instagram-Abfrage ist inoffiziell und kann blockiert werden; rechtlich eine Grauzone.
- App Store: nicht umgesetzt. Eine Vorbereitung mit Capacitor liegt im Git-Commit `c7b05a4` (Branch `claude/festive-goodall-4hakvy`).

## Noch offen

- Auf dem iPhone ausprobieren (Safari → Teilen → Zum Home-Bildschirm).
- Optional: Kurzbefehl einrichten, App Store später.

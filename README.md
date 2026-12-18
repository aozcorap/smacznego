# Smacznego

iOS-App (Expo / React Native), um Rezepte aus Instagram zu katalogisieren. Daten liegen lokal auf dem Handy (SQLite).

## Auf dem iPhone testen

Voraussetzungen: Rechner mit Node.js (20 oder neuer), iPhone mit der App **Expo Go** (App Store), beide im selben WLAN.

```bash
git clone -b claude/festive-goodall-4hakvy https://github.com/aozcorap/smacznego.git
cd smacznego/app
npm install
npx expo start
```

QR-Code mit der Kamera-App scannen, Expo Go öffnet die App.

**Probleme**

| Symptom | Lösung |
| --- | --- |
| Handy verbindet nicht | `npx expo start --tunnel` (WLAN blockt oft Verbindungen zwischen Geräten) |
| Meldung „Project is incompatible with this version of Expo Go“ | Expo Go ist älter als SDK 58. App-Store-Update prüfen. Sonst melden, dann stellen wir das Projekt um. |
| `npm install` meldet Versionskonflikt | `npm install --legacy-peer-deps` und melden |
| Rotes Fehlerfenster in der App | Screenshot schicken |

## Testliste

1. Plus-Button, Caption aus Instagram einfügen, „Aus Caption übernehmen“. Prüfen, ob Titel, Zutaten, Zubereitung und Tags stimmen.
2. Felder korrigieren, Bild auswählen, speichern.
3. Rezept erscheint in der Liste. Öffnen, Details prüfen, „Original-Post öffnen“ tippen.
4. Suchen nach Titel, Zutat, Tag, auch mit Umlauten (zum Beispiel „äpfel“).
5. Bearbeiten und Löschen.
6. Expo Go komplett schließen und neu öffnen: Rezepte und Bilder müssen noch da sein.
7. Tastatur: Beim Tippen in „Notizen“ darf das Feld nicht verdeckt werden.

## Stand

Funktioniert (Entwurf):
- Rezeptliste mit Suche (Titel, Zutat, Tag)
- Anlegen, Bearbeiten, Löschen
- Caption einfügen füllt Titel, Zutaten, Zubereitung und Tags vor (Heuristik, erwartet die Überschriften „Zutaten“ und „Zubereitung“/„Anleitung“)
- Felder: Titel, Bild, Link, Portionen, Minuten, Zutaten, Schritte, Tags, Notizen

Geprüft: Typecheck, iOS-Bundle, Datenbank-Logik (gegen SQLite in Node), Caption-Erkennung.
Nicht geprüft: Lauf auf einem echten iPhone, Bildauswahl, Expo-Go-Kompatibilität.

## Noch offen

- Share-Extension (Instagram → Teilen → Smacznego). Instagram liefert dabei nur den Link, nicht die Caption. Braucht einen Development Build, läuft nicht in Expo Go.
- Verteilung an die Familie: Apple-Developer-Account (99 USD/Jahr) und TestFlight, sonst läuft die App nach wenigen Tagen ab.
- Bilder gelöschter Rezepte bleiben im App-Ordner liegen.

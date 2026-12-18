# Smacznego

iOS-App (Expo / React Native), um Rezepte aus Instagram zu katalogisieren. Daten liegen lokal auf dem Handy (SQLite).

## Starten

```bash
cd app
npm install
npx expo start
```

Dann mit Expo Go auf dem iPhone den QR-Code scannen.

## Stand (erster Entwurf)

- Rezeptliste mit Suche (Titel, Zutat, Tag)
- Rezept anlegen / bearbeiten / löschen
- Instagram-Caption einfügen → Titel, Zutaten, Zubereitung und Tags werden vorbefüllt (Heuristik, korrigierbar)
- Felder: Titel, Bild, Link, Portionen, Minuten, Zutaten, Schritte, Tags, Notizen

## Noch offen

- Share-Extension (Instagram → „Teilen“ → Smacznego): braucht Development Build, läuft nicht in Expo Go
- Verteilung an Familie: Apple-Developer-Account + TestFlight
- Nicht auf einem echten iPhone getestet; nur Typecheck und JS-Bundle geprüft

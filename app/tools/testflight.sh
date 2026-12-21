#!/bin/bash
# Baut Smacznego für iOS und lädt es zu App Store Connect (TestFlight) hoch.
# Läuft auf dem Mac. Voraussetzungen: Xcode (Apple-Konto angemeldet), Node 22 oder neuer. Nicht auf einem Mac getestet.
# Bei einem Fehler den Text der letzten Zeilen weitergeben.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "== Pakete installieren"
npm install

echo "== App für das iPhone bauen (Ordner www)"
npm run build:native

[ -d ios ] || { echo "== iOS-Projekt anlegen"; npx cap add ios; }
echo "== App-Dateien ins iOS-Projekt kopieren"
npx cap sync ios

echo "== iOS-Projekt vorbereiten"
node tools/prepare-ios.mjs || echo "Hinweis: Vorbereiten meldete Warnungen, siehe oben. Es geht trotzdem weiter."

BUILD="$(date +%y%m%d%H%M)" # wird bei jedem Upload größer (Apple verlangt das)
VERSION="$(node -p "require('./app.json').expo.version")"
echo "== Version $VERSION, Build-Nummer $BUILD"

echo "== Archiv bauen (dauert einige Minuten)"
rm -rf build/App.xcarchive
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release \
  -destination 'generic/platform=iOS' -archivePath build/App.xcarchive \
  CURRENT_PROJECT_VERSION="$BUILD" MARKETING_VERSION="$VERSION" -allowProvisioningUpdates archive

echo "== Zu App Store Connect hochladen"
if ! xcodebuild -exportArchive -archivePath build/App.xcarchive \
  -exportOptionsPlist tools/ExportOptions.plist -allowProvisioningUpdates; then
  echo "== Automatischer Upload gescheitert. Das Archiv wird im Xcode-Organizer geöffnet:"
  echo "== Archiv wählen, Distribute App, App Store Connect, Distribute."
  open build/App.xcarchive
  exit 1
fi
echo "== Fertig. In App Store Connect unter TestFlight erscheint der Build nach der Verarbeitung (einige Minuten)."

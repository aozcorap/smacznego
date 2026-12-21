// Bereitet das iOS-Projekt (Ordner ios/, entsteht mit "npx cap add ios") für TestFlight und den App Store vor.
// Läuft auf dem Mac, darf beliebig oft laufen. Setzt: App-Symbol, Verschlüsselungsangabe, nur Hochformat, nur iPhone, Sprache Deutsch.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ios = join(root, 'ios');
const iconSrc = join(root, 'ios-assets', 'AppIcon-1024.png');
const setDir = join(ios, 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
const plistPath = join(ios, 'App', 'App', 'Info.plist');
const pbxPath = join(ios, 'App', 'App.xcodeproj', 'project.pbxproj');
let problems = 0;
const say = (m) => console.log(m);
const warn = (m) => { problems++; console.error('WARNUNG:', m); };

if (!existsSync(ios)) {
  console.error('Der Ordner ios/ fehlt. Zuerst "npx cap add ios" ausführen.');
  process.exit(1);
}

try { // 1. App-Symbol
  const contentsPath = join(setDir, 'Contents.json');
  const contents = JSON.parse(readFileSync(contentsPath, 'utf8'));
  const big = (contents.images || []).find((i) => i.size === '1024x1024') || (contents.images || [])[0];
  if (!big) throw new Error('keine Bildeinträge in Contents.json');
  if (!big.filename) { big.filename = 'AppIcon-1024.png'; writeFileSync(contentsPath, JSON.stringify(contents, null, 2) + '\n'); }
  copyFileSync(iconSrc, join(setDir, big.filename));
  say(`App-Symbol gesetzt: ${big.filename}`);
} catch (e) {
  warn(`App-Symbol nicht gesetzt (${e.message}). In Xcode unter Assets, AppIcon die Datei ios-assets/AppIcon-1024.png hineinziehen.`);
}

try { // 2. Info.plist
  let plist = readFileSync(plistPath, 'utf8');
  const before = plist;
  const add = (key, xml) => { if (!plist.includes(key)) plist = plist.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${key}</key>\n\t${xml}\n</dict>\n</plist>\n`); };
  add('ITSAppUsesNonExemptEncryption', '<false/>'); // nur Standard-HTTPS
  add('CFBundleLocalizations', '<array>\n\t\t<string>de</string>\n\t</array>');
  plist = plist.replace(/(<key>CFBundleDevelopmentRegion<\/key>\s*<string>)en(<\/string>)/, '$1de$2');
  const re = /<key>UISupportedInterfaceOrientations<\/key>\s*<array>[\s\S]*?<\/array>/;
  if (re.test(plist)) plist = plist.replace(re, '<key>UISupportedInterfaceOrientations</key>\n\t<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t</array>');
  if (plist !== before) writeFileSync(plistPath, plist);
  say('Info.plist angepasst (Verschlüsselung, Hochformat, Deutsch)');
} catch (e) {
  warn(`Info.plist nicht angepasst (${e.message}).`);
}

try { // 3. Nur iPhone, Sprache Deutsch
  let pbx = readFileSync(pbxPath, 'utf8');
  pbx = pbx.replace(/TARGETED_DEVICE_FAMILY = "1,2";/g, 'TARGETED_DEVICE_FAMILY = 1;').replace(/developmentRegion = en;/, 'developmentRegion = de;');
  pbx = pbx.replace(/knownRegions = \(\s*en,\s*Base,\s*\);/, 'knownRegions = (\n\t\t\t\tde,\n\t\t\t\tBase,\n\t\t\t);');
  writeFileSync(pbxPath, pbx);
  say('Xcode-Projekt: nur iPhone, Deutsch');
} catch (e) {
  warn(`Xcode-Projekt nicht angepasst (${e.message}).`);
}

console.log(problems ? `Fertig mit ${problems} Warnung(en).` : 'Fertig.');
process.exit(problems ? 2 : 0);

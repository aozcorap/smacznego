// Läuft nach `expo export`: kopiert die Schriften, fügt Schrift- und Meta-Tags ein
// (Expo Router ignoriert +html.tsx im Single-Page-Modus) und legt 404.html für GitHub Pages an.
const fs = require('fs');
const path = require('path');

const file = 'dist/index.html';
const base = (JSON.parse(fs.readFileSync('app.json', 'utf8')).expo.experiments?.baseUrl ?? '').replace(/\/$/, '');

// Schriften aus node_modules nach dist/fonts kopieren (nur der lateinische Teil, enthält Umlaute und ß)
const fonts = [
  ['@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', 'Bricolage Grotesque', '200 800'],
  ['@fontsource-variable/figtree', 'figtree-latin-wght-normal.woff2', 'Figtree', '300 900'],
];
fs.mkdirSync('dist/fonts', { recursive: true });
const faces = fonts.map(([pkg, name, family, weight]) => {
  fs.copyFileSync(path.join('node_modules', pkg, 'files', name), path.join('dist/fonts', name));
  return `@font-face{font-family:'${family}';src:url(${base}/fonts/${name}) format('woff2');font-weight:${weight};font-style:normal;font-display:swap}`;
});
const preloads = fonts
  .map(([, name]) => `<link rel="preload" href="${base}/fonts/${name}" as="font" type="font/woff2" crossorigin />`)
  .join('\n    ');

const tags = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Smacznego" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <link rel="manifest" href="${base}/manifest.json" />
    <link rel="apple-touch-icon" href="${base}/apple-touch-icon.png" />
    ${preloads}
    <style>${faces.join('')}html,body{background:#FFF7F4}body{font-family:'Figtree',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}</style>
`;

let html = fs.readFileSync(file, 'utf8');
html = html
  .replace('<html lang="en">', '<html lang="de">')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />');
if (!html.includes('rel="manifest"')) html = html.replace('</head>', `${tags}  </head>`);

fs.writeFileSync(file, html);
// Kennung dieser Version: die App fragt sie ab und zeigt „Neue Version verfügbar“, wenn sie von ihrer eigenen abweicht.
fs.writeFileSync('dist/version.json', JSON.stringify({ id: process.env.EXPO_PUBLIC_BUILD_ID || 'dev' }));
fs.writeFileSync('dist/404.html', html);
console.log('PWA-Tags und Schriften eingefügt in', file);

// Fügt nach `expo export` die Meta-Tags ein, die das iPhone für „Zum Home-Bildschirm“ braucht.
// (Expo Router ignoriert +html.tsx im Single-Page-Modus.)
const fs = require('fs');
const file = 'dist/index.html';
const base = (JSON.parse(fs.readFileSync('app.json', 'utf8')).expo.experiments?.baseUrl ?? '').replace(/\/$/, '');
let html = fs.readFileSync(file, 'utf8');

const tags = `
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="Smacznego" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <link rel="manifest" href="${base}/manifest.json" />
    <link rel="apple-touch-icon" href="${base}/apple-touch-icon.png" />
`;

html = html
  .replace('<html lang="en">', '<html lang="de">')
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />');
if (!html.includes('rel="manifest"')) html = html.replace('</head>', `${tags}  </head>`);

fs.writeFileSync(file, html);
// GitHub Pages kennt keine Rewrites: Unterseiten (z. B. /recipe/1) bekommen beim Neuladen 404.html.
fs.writeFileSync('dist/404.html', html);
console.log('PWA-Tags eingefügt in', file);

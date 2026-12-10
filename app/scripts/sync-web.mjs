// Kopiert die Web-App (Ordner darüber) nach www/ und hängt die App-Brücke an.
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..', '..'), www = join(here, '..', 'www');
rmSync(www, { recursive: true, force: true }); mkdirSync(www, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'datenschutz.html', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'nunito-600.woff2', 'nunito-700.woff2', 'nunito-800.woff2', 'nunito-900.woff2'])
  if (existsSync(join(root, f))) cpSync(join(root, f), join(www, f));
cpSync(join(here, '..', 'native', 'canless-native.js'), join(www, 'canless-native.js'));
let h = readFileSync(join(www, 'index.html'), 'utf8');
h = h.replace('</body>', '<script src="canless-native.js"></script>\n</body>');
writeFileSync(join(www, 'index.html'), h);
console.log('Web-Dateien nach www/ kopiert.');

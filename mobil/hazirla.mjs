// İki platform da yalnız paketlenmiş kaynakları kullanır. WKWebView file: üzerinde
// modül içe aktarmadığı için oyun ile kuralları tek bir klasik betikte birleştir.
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
const web = new URL('../public/', import.meta.url), hedef = new URL('www/', import.meta.url);
mkdirSync(hedef, { recursive: true });
const oku = ad => readFileSync(new URL(ad, web), 'utf8');
const yaz = (ad, deger) => writeFileSync(new URL(ad, hedef), deger);
const oyun = oku('oyun.js').replace(/^import .* from '.\/denge.js';\n/, '');
const denge = oku('denge.js').replace(/^export /gm, '');
yaz('oyun.js', "'use strict';\n" + denge + '\n' + oyun);
yaz('index.html', oku('index.html').replace('type="module"', 'defer'));
for (const ad of ['rota.js','nota.js','liman.js','iskele.js','iskele.css','stil.css', 'baslik.svg', 'simge.svg', 'bogaz.webp', 'dikey.webp', 'istanbul.webp',
  'nunito-latin.woff2', 'nunito-latin-ext.woff2', 'Nunito-OFL.txt']) {
  copyFileSync(new URL(ad, web), new URL(ad, hedef));
}

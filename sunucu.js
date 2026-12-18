import { odalar } from './odalar.js';
import http from 'node:http';
import { readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const TIP = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', svg: 'image/svg+xml', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
const KOK = new URL('./public/', import.meta.url);
const BASLIK = {
  'x-content-type-options': 'nosniff', 'referrer-policy': 'same-origin', 'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' wss://simit.kaandikec.com; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
};
const KABA = /(amk|am[ıi]na|orospu|s[iı]kt[iı]r|s[iı]k[eiı]r|yarra|yarak|piç|göt|ibne|pezevenk|kahpe|gavat|fuck|nigg)/i;

export function adTemizle(s) {
  if (typeof s !== 'string') return null;
  const a = [...s.normalize('NFC').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, 16).join('').trim();
  return a.length >= 2 && !KABA.test(a.replace(/[ ._'-]/g, '')) ? a : null;
}
// Oyunun verebileceği puanın cömert üst sınırı; amacı elle yazılmış uçuk skorları elemek.
export const makul = (skor, dalga, sn) => Number.isSafeInteger(skor) && Number.isSafeInteger(dalga) && skor >= 0 && dalga >= 1
  && dalga <= 2 + sn / 4 && skor <= 3000 + sn * 1800 + Math.floor(dalga / 5) * 64000;

export function sunucuKur({ db = ':memory:', simdi = Date.now } = {}) {
  const d = new DatabaseSync(db);
  d.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS skor(id INTEGER PRIMARY KEY, ad TEXT NOT NULL, skor INTEGER NOT NULL, dalga INTEGER NOT NULL, sure INTEGER NOT NULL, zaman INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS skor_sira ON skor(skor DESC);`);
  // Eski kurulumdaki bütün skorlar Klasik modda kalır.
  if (!d.prepare('PRAGMA table_info(skor)').all().some(c => c.name === 'mod')) {
    d.exec("ALTER TABLE skor ADD COLUMN mod TEXT NOT NULL DEFAULT 'klasik'");
  }
  d.exec('CREATE INDEX IF NOT EXISTS skor_mod ON skor(mod, skor DESC)');
  const ekle = d.prepare('INSERT INTO skor(ad,skor,dalga,sure,zaman,mod) VALUES(?,?,?,?,?,?)');
  const tablo = d.prepare('SELECT ad, MAX(skor) skor, dalga FROM skor WHERE mod = ? GROUP BY ad ORDER BY skor DESC, MIN(id) LIMIT 20');
  const ustte = d.prepare('SELECT COUNT(*) n FROM (SELECT ad, MAX(skor) m FROM skor WHERE mod = ? GROUP BY ad) WHERE m > ?');
  const dosya = new Map();
  for (const f of readdirSync(KOK)) { const v = readFileSync(new URL(f, KOK)); dosya.set('/' + f, { v, t: TIP[f.split('.').pop()] || 'application/octet-stream', e: `"${createHash('sha1').update(v).digest('hex').slice(0, 16)}"` }); }
  dosya.set('/', dosya.get('/index.html'));

  const bilet = new Map(), istek = new Map();
  const sinir = (ip, tur, n) => { const k = tur + ip, t = simdi(), l = (istek.get(k) || []).filter(x => t - x < 60000); if (l.length >= n) return false; l.push(t); istek.set(k, l); return true; };
  const supur = setInterval(() => {
    const t = simdi();
    for (const [k, v] of bilet) if (t - v.bas > 6 * 3600e3) bilet.delete(k);
    for (const [k, l] of istek) if (t - l.at(-1) > 60000) istek.delete(k);
  }, 60000); supur.unref();
  const json = (r, kod, o) => { r.writeHead(kod, { ...BASLIK, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(JSON.stringify(o)); };

  const s = http.createServer(async (q, r) => {
    try {
      const yol = q.url.split('?')[0], ip = q.headers['cf-connecting-ip'] || q.socket.remoteAddress || '?';
      if (yol === '/healthz') { d.prepare('SELECT 1').get(); return json(r, 200, { durum: 'tamam' }); }
      const mod = new URLSearchParams(q.url.split('?')[1]).get('mod') === 'rahat' ? 'rahat' : 'klasik';
      if (yol === '/api/skor' && q.method === 'GET') return json(r, 200, { tablo: tablo.all(mod) });
      if (yol === '/api/basla' && q.method === 'POST') {
        if (!sinir(ip, 'b', 20) || bilet.size > 50000) return json(r, 429, { hata: 'Çok hızlı, biraz soluklan.' });
        const k = randomBytes(18).toString('base64url'); bilet.set(k, { bas: simdi(), mod }); return json(r, 200, { bilet: k });
      }
      if (yol === '/api/skor' && q.method === 'POST') {
        if (!sinir(ip, 's', 10)) return json(r, 429, { hata: 'Çok hızlı, bir dakika sonra dene.' });
        if (!/^application\/json/.test(q.headers['content-type'] || '')) return json(r, 415, { hata: 'Geçersiz istek.' });
        let g = ''; q.setEncoding('utf8'); for await (const p of q) { g += p; if (g.length > 1000) return json(r, 413, { hata: 'Geçersiz istek.' }); }
        let b; try { b = JSON.parse(g); } catch { b = null; }
        if (!b || typeof b !== 'object') return json(r, 400, { hata: 'Geçersiz istek.' });
        const oyun = bilet.get(b.bilet); if (!oyun) return json(r, 400, { hata: 'Bu oyun kaydedilemiyor: süresi dolmuş ya da zaten kaydedilmiş.' });
        const ad = adTemizle(b.ad); if (!ad) return json(r, 400, { hata: 'Bu ad olmadı, başka bir ad yaz.' });
        const sn = (simdi() - oyun.bas) / 1000; bilet.delete(b.bilet);
        if (!makul(b.skor, b.dalga, sn)) return json(r, 400, { hata: 'Bu skor doğrulanamadı.' });
        ekle.run(ad, b.skor, b.dalga, Math.round(sn), simdi(), oyun.mod);
        return json(r, 200, { sira: ustte.get(oyun.mod, b.skor).n + 1 });
      }
      const f = dosya.get(yol);
      if (!f || (q.method !== 'GET' && q.method !== 'HEAD')) return json(r, yol.startsWith('/api/') && !f ? 404 : f ? 405 : 404, { hata: 'Bulunamadı.' });
      const h = { ...BASLIK, 'content-type': f.t, etag: f.e, 'cache-control': 'no-cache' };
      if (q.headers['if-none-match']?.includes(f.e)) { r.writeHead(304, h); return r.end(); }
      r.writeHead(200, { ...h, 'content-length': f.v.length }); r.end(q.method === 'HEAD' ? undefined : f.v);
    } catch (x) { console.error(x); if (!r.headersSent) json(r, 500, { hata: 'Sunucu hatası.' }); else r.destroy(); }
  });
  s.disconnectPlayers = odalar(s, adTemizle, sinir, d);
  s.requestTimeout = 15000; s.headersTimeout = 10000;
  s.on('close', () => { clearInterval(supur); d.close(); });
  return s;
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:///').href) {
  const v = process.env.VERI || './veri'; mkdirSync(v, { recursive: true });
  const s = sunucuKur({ db: v + '/skor.db' }), p = +(process.env.PORT || 8080);
  s.listen(p, process.env.ADRES || '0.0.0.0', () => console.log('Simit Savaşları :' + p));
  for (const k of ['SIGTERM', 'SIGINT']) process.on(k, () => { s.close(() => process.exit(0)); s.disconnectPlayers(); s.closeAllConnections(); });
}

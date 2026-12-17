import test from 'node:test'; import assert from 'node:assert/strict'; import { once } from 'node:events'; import { sunucuKur, adTemizle, makul } from '../sunucu.js';
let t = 1e12;
const ac = async f => { const s = sunucuKur({ simdi: () => t }); s.listen(0, '127.0.0.1'); await once(s, 'listening'); const u = 'http://127.0.0.1:' + s.address().port; try { await f(u); } finally { s.close(); s.closeAllConnections(); } };
const yolla = (u, b, ip = '1.1.1.1') => fetch(u + '/api/skor', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip }, body: typeof b === 'string' ? b : JSON.stringify(b) });
const al = async u => (await (await fetch(u + '/api/basla', { method: 'POST' })).json()).bilet;
test('skor kaydı, sıralama ve tek kullanımlık bilet', () => ac(async u => {
  const b = await al(u), c = await al(u); t += 90e3;
  assert.equal((await (await yolla(u, { bilet: b, ad: 'Şükrü', skor: 5000, dalga: 4 })).json()).sira, 1);
  assert.equal((await yolla(u, { bilet: b, ad: 'Şükrü', skor: 5000, dalga: 4 })).status, 400);
  assert.equal((await (await yolla(u, { bilet: c, ad: 'İnci', skor: 4000, dalga: 3 })).json()).sira, 2);
  assert.deepEqual((await (await fetch(u + '/api/skor')).json()).tablo.map(x => x.ad), ['Şükrü', 'İnci']);
}));
test('uydurma ve bozuk istekler reddedilir', () => ac(async u => {
  const b = await al(u); t += 5e3;
  assert.equal((await yolla(u, { bilet: b, ad: 'Hile', skor: 9999999, dalga: 2 }, 'a')).status, 400);
  for (const x of ['{', 'null', '[]', '"a"', { bilet: 'yok', ad: 'Ali', skor: 1, dalga: 1 }, { bilet: { a: 1 }, ad: 'Ali' }]) assert.equal((await yolla(u, x, 'b')).status, 400);
  assert.equal((await yolla(u, 'x'.repeat(2000), 'c')).status, 413);
  assert.equal((await (await fetch(u + '/api/skor')).json()).tablo.length, 0);
}));
test('kötü ad bileti yakmaz', () => ac(async u => { const b = await al(u); t += 60e3; assert.equal((await yolla(u, { bilet: b, ad: '<>', skor: 100, dalga: 1 })).status, 400); assert.equal((await yolla(u, { bilet: b, ad: 'Ali', skor: 100, dalga: 1 })).status, 200); }));
test('hız sınırı', () => ac(async u => { let s; for (let i = 0; i < 11; i++) s = (await yolla(u, '{', 'z')).status; assert.equal(s, 429); assert.equal((await yolla(u, '{', 'y')).status, 400); }));
test('sabit dosyalar, gizli dosyalar ve başlıklar', () => ac(async u => {
  const r = await fetch(u + '/'); assert.equal(r.status, 200); assert.match(r.headers.get('content-security-policy'), /script-src 'self'/); assert.equal((await fetch(u + '/', { headers: { 'if-none-match': r.headers.get('etag') } })).status, 304);
  for (const y of ['/sunucu.js', '/..%2fsunucu.js', '/veri/skor.db', '/yok']) assert.equal((await fetch(u + y)).status, 404);
  assert.equal((await fetch(u + '/healthz')).status, 200);
}));
test('ad ve makullük', () => { assert.equal(adTemizle('  Kara\u0000  <b>Martı '), 'Kara bMartı'); assert.equal(adTemizle('a'), null); assert.equal(adTemizle('a.m.k'), null); assert.equal([...adTemizle('x'.repeat(50))].length, 16); assert.ok(makul(60000, 8, 240)); assert.ok(!makul(1.5, 1, 60)); assert.ok(!makul(10, 99, 60)); });
test('mod bilete bağlıdır, tablolar ve sıralar birbirini etkilemez', () => ac(async u => {
  const k = await al(u);
  const r = (await (await fetch(u + '/api/basla?mod=rahat', { method: 'POST' })).json()).bilet;
  t += 60e3;
  await yolla(u, { bilet: k, ad: 'Eski', skor: 6000, dalga: 4 });
  const sonuc = await yolla(u, { bilet: r, ad: 'Yeni', skor: 1000, dalga: 2, mod:'klasik' });
  assert.equal((await sonuc.json()).sira, 1);
  const adlar = async s => (await (await fetch(u + '/api/skor' + s)).json()).tablo.map(x => x.ad);
  assert.deepEqual(await adlar(''), ['Eski']);
  assert.deepEqual(await adlar('?mod=klasik'), ['Eski']);
  assert.deepEqual(await adlar('?mod=rahat'), ['Yeni']);
}));

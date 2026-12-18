const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdirSync } = require('node:fs');
(async () => {
  mkdirSync('cikti/test', { recursive: true });
  const { sunucuKur } = await import('../sunucu.js');
  const s = sunucuKur();
  s.listen(0, '127.0.0.1');
  await once(s, 'listening');
  const root = process.env.LIVE || 'http://127.0.0.1:' + s.address().port;
  const b = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  const errors = [];
  const shot = (p, id) => p.screenshot({ path: 'cikti/test/' + id + '.png' });
  const page = async (mobile, name) => {
    const p = await b.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      isMobile: mobile,
      hasTouch: mobile,
    });
    p.setDefaultTimeout(10000);
    p.on('pageerror', (x) => errors.push(x.message));
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 140));
    });
    await p.goto(root);
    await p.click('#profil');
    await p.fill('#isim', name);
    await p.click('#kimlik button.ana');
    return p;
  };
  try {
    const [a, c] = await Promise.all([page(false, 'Kaptan'), page(true, 'Mavi')]);
    await a.click('#kur');
    await a.waitForSelector('#odakod');
    const code = await a.innerText('#odakod');
    assert.match(code, /^\d{6}$/);
    await c.tap('#katil');
    await c.fill('#kod', code);
    await c.tap('#kodgir button');
    await a.getByText('Mavi', { exact: true }).waitFor();
    await shot(c, 'oda');
    await shot(a, 'odaWeb');
    await a.click('#hazir');
    await c.waitForSelector('#mac');
    await a.waitForFunction(() => document.querySelector('#duyuru').textContent === 'Uç!');
    await a.keyboard.down('ArrowLeft');
    await a.keyboard.press('Space');
    await c.tap('#it');
    await c.waitForSelector('#it.bekle');
    await a.waitForSelector('#atla.bekle');
    await a.keyboard.up('ArrowLeft');
    await shot(c, 'mac');
    await shot(a, 'macWeb');
    await c.setViewportSize({ width: 844, height: 390 });
    await shot(c, 'yatay');
    await c.setViewportSize({ width: 390, height: 844 });
    console.log('Oda, maç, iki kontrol ve dönüş tamam', errors);
    if (process.env.FULL) {
      await a.waitForSelector('#siralar>div', { timeout: 105000 });
      await c.waitForSelector('#siralar>div');
      assert.equal(await a.locator('#siralar>div').count(), 8);
      await shot(c, 'sonuc');
      await a.click('#hazir');
      await c.tap('#hazir');
      await a.waitForSelector('#mac');
      await c.waitForSelector('#mac');
      console.log('Sonuç ve rövanş tamam');
    }
    for (const p of [a, c]) {
      await p.click('#mac-cik');
      await p.click('#cik');
      await p.waitForSelector('#menu');
    }
    if (!process.env.LIVE) {
      await Promise.all([a.click('#hizli'), c.tap('#hizli')]);
      await c.getByText('Kaptan', { exact: true }).waitFor();
      await a.waitForSelector('#mac', { timeout: 15000 });
      console.log('Hızlı eşleşme tamam');
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log(errors);
    for (const c of b.contexts())
      for (const p of c.pages()) console.log((await p.locator('body').innerText()).slice(0, 240));
    throw e;
  } finally {
    await b.close();
    s.disconnectPlayers();
    s.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

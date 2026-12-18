const { chromium } = require('playwright'),
  { once } = require('node:events'),
  assert = require('node:assert/strict');
(async () => {
  const { sunucuKur } = await import('../sunucu.js'),
    s = sunucuKur();
  s.listen(0, '127.0.0.1');
  await once(s, 'listening');
  const b = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.setDefaultTimeout(12000);
  const shot = (name) => p.screenshot({ path: 'cikti/test/' + name + '.png' });
  await p.addInitScript(() => {
    window.notes = [];
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.notes.push(this.type);
      return start.apply(this, args);
    };
  });
  try {
    await p.goto('http://127.0.0.1:' + s.address().port);
    await shot('menu4');
    await p.setViewportSize({ width: 740, height: 360 });
    await p.waitForTimeout(500);
    await shot('short');
    await p.setViewportSize({ width: 390, height: 844 });
    await p.tap('#liman');
    await p.waitForSelector('#icerik .satir');
    await shot('profile4');
    const click = (t) => p.getByText(t, { exact: true }).tap();
    for (const t of ['Arkadaş', 'Sürü', 'Lig', 'Dükkan', 'Ses']) {
      await click(t);
      await p.waitForSelector('#icerik .satir, #icerik h3');
    }
    await shot('ses');
    for (const t of [
      'Kadıköy Hicazı',
      'Köprü Funk',
      'Kulede Hicaz',
      'Gece Ekspresi',
      'Karga Marşı',
      'Moda Groove',
      'Tünel 03:00',
      'Dokuz Sekiz',
      'Kara Kanat',
      'Son Vapur',
      'Sisler İçinde',
      'Çatıdan Çatıya',
      'Lodosun Gözü',
      'Kara Filo',
      'Boğazın Kanatları',
    ]) {
      const n = await p.evaluate(() => notes.length);
      await click(t);
      await p.waitForTimeout(420);
      assert.ok((await p.evaluate(() => notes.length)) > n, t);
    }
    await click('Sonraki ›');
    await p.waitForSelector('.muzikCal strong:has-text("Kadıköy Hicazı")');
    await click('Durdur');
    assert.equal(await p.evaluate(() => Simit.track), 15);
    await click('Otomatik');
    await p.tap('#ayril');
    for (const kind of ['school', 'team', 'royale', 'raid', 'duel', 'cup']) {
      await p.tap('#modlar');
      await p.tap('[data-kind=' + kind + ']');
      if (kind === 'team') {
        await shot('selector');
        await p.locator('#icerik .sekme button').last().tap();
      }
      if (['cup', 'school'].includes(kind)) await p.tap('#hazir');
      else {
        await click('Özel oda kur');
        await p.tap('#hazir');
      }
      await p.waitForSelector('#mac');
      await p.waitForFunction(() => document.querySelector('#duyuru').textContent === 'Uç!');
      const n = await p.evaluate(() => notes.length);
      await p.waitForTimeout(1150);
      assert.ok((await p.evaluate(() => notes.length)) > n);
      await shot(kind);
      console.log(kind, await p.innerText('#sira'));
      await p.tap('#mac-cik');
      await p.tap('#cik');
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    await shot('failure');
    console.log((await p.innerText('body')).slice(0, 300));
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

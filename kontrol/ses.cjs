const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  { once } = require('node:events');
(async () => {
  const { sunucuKur } = await import('../sunucu.js'),
    s = sunucuKur();
  s.listen(0, '127.0.0.1');
  await once(s, 'listening');
  const b = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(7000);
    await p.addInitScript(() => {
      const proto = AudioContext.prototype,
        comp = proto.createDynamicsCompressor,
        resume = proto.resume;
      proto.createDynamicsCompressor = function () {
        window.ctx = this;
        const node = comp.call(this);
        window.meter = this.createAnalyser();
        node.connect(meter);
        window.energy = () => {
          const x = new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(x);
          return Math.max(...x.map(Math.abs));
        };
        return node;
      };
      proto.resume = function () {
        return window.blocked ? Promise.reject(Error('gesture required')) : resume.call(this);
      };
      window.lock = (hidden) => {
        Object.defineProperty(document, 'hidden', { value: hidden, configurable: true });
        document.dispatchEvent(new Event('visibilitychange'));
      };
    });
    await p.goto('http://127.0.0.1:' + s.address().port);
    assert.equal(await p.locator('#menu').evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
    const audible = () => p.waitForFunction(() => ctx.state === 'running' && energy() > 0.002);
    const suspend = async () => {
      await p.evaluate(() => lock(true));
      await p.waitForFunction(() => ctx.state === 'suspended');
    };
    await p.tap('#basla');
    await audible();
    await suspend();
    await p.evaluate(() => lock(false));
    await p.tap('#devam');
    await audible();
    console.log('Tek oyunculu geri dönüş');
    await p.tap('#b-dur');
    await p.tap('#vazgec');
    await p.tap('#kur');
    await p.tap('#hazir');
    await p.waitForSelector('#mac');
    await audible();
    await suspend();
    await p.evaluate(() => {
      window.blocked = true;
      lock(false);
    });
    await p.waitForTimeout(700);
    assert.equal(await p.evaluate(() => ctx.state), 'suspended');
    await p.evaluate(() => (window.blocked = false));
    await p.tap('#it');
    await audible();
    console.log('Çok oyunculu ilk dokunuşla kurtarma');
    await p.evaluate(() => ctx.close());
    await p.evaluate(() => dispatchEvent(new Event('pageshow')));
    await audible();
    await p.keyboard.press('m');
    await suspend();
    await p.evaluate(() => lock(false));
    await p.waitForTimeout(550);
    assert.equal(await p.evaluate(() => localStorage.simit_ses), '0');
    assert.ok(await p.evaluate(() => ctx.state === 'suspended' || energy() < 0.0001));
    await p.keyboard.press('m');
    await audible();
    assert.deepEqual(errors, []);
    console.log('Kapalı ses motoru ve sessiz ayarı');
  } finally {
    await b.close();
    s.disconnectPlayers();
    s.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

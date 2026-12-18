const { chromium } = require('playwright'),
  { once } = require('node:events'),
  assert = require('node:assert/strict');
(async () => {
  const { sunucuKur } = await import('../sunucu.js'),
    s = sunucuKur();
  s.listen(0, '127.0.0.1');
  await once(s, 'listening');
  const b = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const c = await p.context().newCDPSession(p);
    let x;
    p.on('websocket', (w) =>
      w.on('framereceived', ({ payload }) => {
        let m = JSON.parse(payload);
        if (m.b) x = m.b[0][0];
      }),
    );
    await p.addInitScript(() => {
      let proto = CanvasRenderingContext2D.prototype,
        fill = proto.fillText;
      proto.fillText = function (str, ...args) {
        if (String(str).startsWith('SEN')) window.screenXBird = this.getTransform().e / devicePixelRatio;
        return fill.call(this, str, ...args);
      };
      window.samples = [];
      let last;
      requestAnimationFrame(function loop(t) {
        if (last) window.samples.push(t - last);
        last = t;
        requestAnimationFrame(loop);
      });
    });
    await p.goto('http://127.0.0.1:' + s.address().port);
    await p.tap('#kur');
    await p.tap('#hazir');
    await p.waitForFunction(() => document.querySelector('#duyuru').textContent === 'Uç!');
    const touch = (type, x) =>
      c.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y: 670 }] : [] });
    const read = async () => [x, Math.round(await p.evaluate(() => window.screenXBird))];
    await touch('touchStart', 97);
    await touch('touchMove', 42);
    await p.waitForTimeout(810);
    const a = await read();
    await p.waitForTimeout(680);
    const d = await read();
    await touch('touchMove', 145);
    await p.waitForTimeout(580);
    const f = await read();
    await touch('touchEnd');
    const samples = await p.evaluate(() => window.samples.slice(-120).sort((a, b) => a - b));
    console.log({ a, d, f, median: samples[60], p95: samples[114] });
    assert.ok(a[0] - d[0] > 75 && f[0] - d[0] > 65);
    assert.ok(a[1] - d[1] > 28 && f[1] - d[1] > 22);
  } finally {
    await b.close();
    s.disconnectPlayers();
    s.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

// Yerel test. Harici bağımlılık olarak Playwright ve Chrome gerektirir.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const cikti = resolve('cikti','test');
mkdirSync(cikti, {recursive:true});

async function dene(b, url, mobil) {
  const etiket = mobil ? 'dokunma' : 'klavye';
  const p = await b.newPage({
    viewport: mobil ? {width:390,height:844} : {width:1366,height:768},
    isMobile:mobil, hasTouch:mobil, reducedMotion:'reduce',
  });
  const hatalar = [];
  p.on('pageerror', e => hatalar.push(e.message));
  p.on('response', r => { if (!r.ok()) hatalar.push(r.status() + ' ' + r.url()); });
  await p.addInitScript(() => {
    let n = 71;
    Math.random = () => (n = n * 16807 % 2147483647) / 2147483647;
    localStorage.setItem('simit_rekor','8200');
    localStorage.setItem('simit_rahat_rekor','bozuk');
    localStorage.setItem('simit_ses','0');
  });
  await p.goto(url + '/?test=1');
  const oku = () => p.evaluate(() => window.__s.oku());
  const resim = ad => p.screenshot({path:resolve(cikti, etiket + '-' + ad + '.png')});
  const bas = s => mobil ? p.tap(s) : p.click(s);
  p.setDefaultTimeout(6000);
  await p.evaluate(()=>document.fonts.ready);
  await resim('menu');
  assert.equal(await p.isVisible('#menu-rekor'),false);
  await bas('#klasik');
  assert.match(await p.innerText('#menu-rekor'),/8\.200/);
  await bas('#rahat'); await bas('#yardim'); await bas('#bilgi .kapat');
  await bas('#skorlar'); await bas('#lider .kapat');
  await bas('#basla');
  const start = await oku();
  assert.equal(start.hp,6); assert.equal(start.ch,2);
  if (mobil) {
    const dev = await p.context().newCDPSession(p);
    const dokun = (type,...touchPoints) => dev.send('Input.dispatchTouchEvent',{type,touchPoints});
    const a = {x:300,y:360,id:1}, h = {x:260,y:360,id:1};
    await dokun('touchStart',a); await dokun('touchMove',h);
    await p.waitForTimeout(240);
    assert.ok((await oku()).x < start.x - 10);
    const kutu = await p.locator('#b-bomba').boundingBox();
    await dokun('touchStart',h,{x:kutu.x+30,y:kutu.y+30,id:2});
    assert.equal((await oku()).bomba,2);
    assert.equal((await oku()).dalis,0);
    await dokun('touchCancel');
    assert.equal((await oku()).cubuk,false);
    await bas('#b-dal');
  } else {
    await p.keyboard.down('ArrowLeft'); await p.waitForTimeout(250); await p.keyboard.up('ArrowLeft');
    assert.ok((await oku()).x < start.x - 10);
    await p.keyboard.press('Space');
  }
  assert.ok((await oku()).ch < 2);
  await bas('#b-dur');
  const dur = await oku(); await p.waitForTimeout(200);
  assert.equal(dur.st,'dur'); assert.equal((await oku()).sure,dur.sure);
  await bas('#devam');
  if (mobil) {
    await p.setViewportSize({width:844,height:390});
    await p.waitForSelector('#dur'); await bas('#devam');
    await p.setViewportSize({width:390,height:844});
    await p.waitForSelector('#dur'); await bas('#devam');
    const n = await oku(); assert.ok(n.x >= 0 && n.x <= n.W && n.y <= n.H);
  }
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await p.waitForSelector('#dur'); await bas('#yenile');
  assert.equal((await oku()).skor, 0);
  await p.waitForTimeout(2600); await resim('oyun');
  let dalis;
  if (mobil) {
    dalis = await p.context().newCDPSession(p);
    const kutu = await p.locator('#b-dal').boundingBox();
    await dalis.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:kutu.x+42,y:kutu.y+42,id:1}]});
  } else await p.keyboard.down('Space');
  await p.waitForTimeout(1950);
  assert.equal((await oku()).dalis,1, 'Basılı tutma tekrar dalış yapmamalı');
  if (mobil) await dalis.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  else await p.keyboard.up('Space');
  for (let i=0;i<175;i++) {
    const durum=await oku();
    if (durum.st !== 'play') break;
    if (durum.hedef && durum.ch) {
      if (mobil) await bas('#b-dal'); else await p.keyboard.press('Space');
    }
    await p.waitForTimeout(150);
  }
  await p.waitForSelector('#kart',{timeout:3000});
  const son = await oku();
  console.log(etiket, 'dalga sonu', son);
  assert.ok(son.skor > 0 && son.dalga === 1);
  await p.waitForTimeout(400); await resim('kart');
  if (mobil) await bas('.bilet:first-child'); else await p.keyboard.press('Digit1');
  assert.equal((await oku()).dalga,2);
  await bas('#b-dur'); await bas('#vazgec'); await bas('#klasik'); await bas('#basla');
  assert.equal((await oku()).hp,5);
  // Klasik modda son karga oyuncuyu takip eder. Yüksel, sonra saldırı almaya bırak.
  await p.keyboard.down('ArrowUp'); await p.waitForTimeout(1700); await p.keyboard.up('ArrowUp');
  try { await p.waitForSelector('#bitti',{timeout:60000}); }
  catch (e) { console.error(etiket, await oku(), hatalar); throw e; }
  await resim('son');
  await bas('#tekrar'); const yeni = await oku();
  assert.equal(yeni.skor,0); assert.equal(yeni.dalga,1); assert.equal(yeni.hp,5);
  assert.deepEqual(hatalar, []);
  console.log(etiket, 'tamam'); await p.close();
}
(async () => {
  const { sunucuKur } = await import('../sunucu.js');
  const s = sunucuKur();
  s.listen(0, '127.0.0.1'); await once(s,'listening');
  const browser = await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
  try {
    const sonuc = await Promise.allSettled([true,false].map(m => dene(browser,'http://127.0.0.1:'+s.address().port,m)));
    for (const d of sonuc) if (d.status === 'rejected') {console.error(d.reason); process.exitCode = 1;}
  } finally {await browser.close(); s.close();}
})().catch(e=>{console.error(e);process.exit(1);});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODLAR, canHesapla, dalgaPlani, hedefSec, rekorOku } from '../public/denge.js';

const { rahat, klasik } = MODLAR;
test('Rahat modun ilk dalgası üç rakip veya dört simit', () => {
  const plan = dalgaPlani(1, rahat);
  assert.deepEqual(plan.sira, ['karga', 'guvercin', 'karga']);
  assert.equal(plan.sinir, 2);
  assert.equal(plan.hedef, 4);
  assert.equal(dalgaPlani(1, klasik).hedef, 0);
  assert.ok(rahat.can > klasik.can && rahat.dolum < klasik.dolum);
  assert.equal(canHesapla(2,2,false,klasik),2);
});
test('patron sırası korunur, simitle atlanamaz, yeni döngü zorlaşır', () => {
  for (const mod of Object.values(MODLAR)) {
    for (const [n, ad] of [[5,'kral'],[10,'kedi'],[15,'amir'],[20,'kral']]) {
      const plan = dalgaPlani(n, mod);
      assert.deepEqual(plan.sira, [ad]);
      assert.equal(plan.hedef, 0);
    }
    assert.ok(canHesapla(64,20,true,mod) > canHesapla(64,5,true,mod));
  }
  assert.ok(canHesapla(64,5,true,rahat) < canHesapla(64,5,true,klasik));
});
test('her dalgada rakip çıkar, ilk tekneler altıncı dalgada gelir', () => {
  for (let n = 1; n <= 60; n++) {
    const plan = dalgaPlani(n, rahat, () => .99);
    assert.ok(plan.sira.length && plan.sinir <= 6 && plan.hedef <= 12);
    if (n < 6) assert.ok(!plan.sira.includes('tekne'));
    if (n === 6) assert.equal(plan.sira[0], 'tekne');
  }
});
test('kilit, yönü ve menzili gözetir, ölü ve görünmeyenleri atlar', () => {
  const p = {x:25,y:100}, yakin = {x:15,y:100,r:18}, ileri = {x:230,y:100,r:18};
  const sec = (rakip,x=0) => hedefSec(p, rakip, {w:500,deniz:320},{x,y:0},270);
  assert.equal(sec([ileri,yakin]), yakin);
  assert.equal(sec([ileri,yakin],1), ileri);
  assert.equal(sec([{...yakin,dead:true},{...yakin,alt:true},{...yakin,x:-1},{...ileri,x:330}]), null);
});
test('geçerli eski rekor korunur, hatalı kayıtlar sıfırlanır', () => {
  assert.equal(rekorOku('4300'),4300);
  for (const v of [null,'hata',-1,1.5,'Infinity','1e80']) assert.equal(rekorOku(v),0);
});

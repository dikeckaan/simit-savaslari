import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { bird, match, step, snapshot, HZ } from '../arena.js';
import { sunucuKur } from '../sunucu.js';

test('Simit Kapmaca 8 koltuk, manuel dalış, düşen simit ve 90 saniyelik sınır', () => {
  const a = bird(0, 'Ada', 1),
    b = bird(1, 'Bora', 2),
    m = match([a, b]);
  assert.equal(m.birds.filter((x) => x.bot).length, 6);
  Object.assign(a, { x: 420, y: 180, input: { x: 1, y: 0, score: 88 } });
  Object.assign(b, { x: 475, y: 180, score: 3 });
  step(m);
  assert.equal(a.dash, 0);
  assert.equal(a.score, 0);
  a.input.dash = true;
  step(m);
  assert.equal(b.score, 1);
  assert.equal(a.hits, 1);
  assert.equal(m.food.filter((x) => x.lock).length, 2);
  for (let i = 0; i < 10; i++) {
    a.input.dash = true;
    step(m);
  }
  assert.equal(a.dash, 0);
  for (let i = m.tick; i < 90 * HZ; i++) {
    step(m);
    if (m.tick <= 75 * HZ) assert.ok(m.food.every((f) => [1,-1,-2].includes(f.value)));
    assert.ok(m.food.length <= 40);
  }
  const last = snapshot(m);
  step(m);
  assert.deepEqual(snapshot(m), last);
});
test('Altın simit 3 puan verir, aynı simit iki kez sayılmaz', () => {
  const a = bird(0, 'Ada', 1),
    m = match([a]);
  m.food.push({ x: a.x, y: a.y, value: 3, vx: 0, vy: 0 });
  step(m);
  step(m);
  assert.equal(a.score, 3);
  assert.equal(a.taken, 1);
});
test(
  'WebSocket: kod, sekiz gerçek istemci, oda limiti, yetki ve bağlantı yenileme',
  { timeout: 10000 },
  async (t) => {
    const s = sunucuKur();
    s.listen(0, '127.0.0.1');
    await once(s, 'listening');
    const sockets = [];
    t.after(() => {
      for (const w of sockets) w.close();
      s.disconnectPlayers();
      s.close();
    });
    function join(input) {
      const w = new WebSocket('ws://127.0.0.1:' + s.address().port + '/arena');
      sockets.push(w);
      w.sendObj = (d) => w.send(JSON.stringify(d));
      w.addEventListener('open', () => w.sendObj({ v: 2, name: 'Ada', ...input }));
      w.read = (check) =>
        new Promise((resolve) => {
          function on(e) {
            const d = JSON.parse(e.data);
            if (check(d)) {
              w.removeEventListener('message', on);
              resolve(d);
            }
          }
          w.addEventListener('message', on);
        });
      return w;
    }
    const a = join({ mode: 'create' });
    const { code } = await a.read((d) => d.type === 'room');
    const b = join({ mode: 'join', code });
    const { token, id } = await b.read((d) => d.type === 'seat');
    b.sendObj({ type: 'start' });
    await new Promise((r) => setTimeout(r, 90));
    for (let i = 2; i < 8; i++) {
      const c = join({ mode: 'join', code });
      assert.equal((await c.read((d) => d.type === 'room')).phase, 'wait');
    }
    const extra = join({ mode: 'join', code });
    assert.equal((await once(extra, 'close'))[0].code, 4006);
    b.close();
    await once(b, 'close');
    const reconnect = join({ token });
    assert.equal((await reconnect.read((d) => d.type === 'seat')).id, id);
    a.sendObj({ type: 'start' });
    const begin = await reconnect.read((d) => d.phase === 'count');
    assert.equal(begin.roster.filter((p) => !p.bot).length, 8);
    await reconnect.read((d) => d.phase === 'run');
    reconnect.sendObj({ type: 'move', x: 1, y: 0, score: 9999, dash: true });
    const f = await a.read((d) => d.type === 'frame' && d.b[id][4] > 0);
    assert.equal(f.b[id][3], 0);
    assert.ok(f.b[id][4] > 0);
  },
);

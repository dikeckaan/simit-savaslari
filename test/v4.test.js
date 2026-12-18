import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { once } from 'node:events';
import { league } from '../lig.js';
import { adTemizle, sunucuKur } from '../sunucu.js';
import { bird, match, step, results } from '../arena.js';

const player = (i) => bird(i, 'Ada', 1);
test('Her mod ve harita biter, sınırları ve kapasiteyi korur', () => {
  for (const [kind, [, cap]] of Object.entries(Simit.modes))
    for (let map = 0; map < 4; map++) {
      const m = match([player(0)], kind, map);
      assert.equal(m.birds.length, cap);
      for (let t = 0; t < m.max && !m.done; t++) step(m);
      assert.ok(m.done);
      assert.equal(results(m).length, cap);
      for (const p of m.birds) assert.ok(p.x >= 30 && p.x <= m.width - 30 && p.y >= 40 && p.y <= 569);
      if (kind === 'royale') assert.ok(m.zone < 940);
    }
});
test('Okulda manuel dalış ve rüzgâr gerekir', () => {
  const p = player(0),
    m = match([p], 'school');
  for (const x of [380, 630, 500, 670]) {
    p.x = x;
    step(m);
  }
  assert.equal(m.task, 3);
  p.dx = 1;
  p.input.dash = true;
  step(m);
  assert.equal(m.task, 4);
  p.input.wind = true;
  step(m);
  assert.equal(m.task, 5);
  assert.ok(m.done);
});
test('Düello 3 isabette biter, 3v3 yalnız kendi yuvana teslim edildiğinde puan verir', () => {
  const p = player(0),
    q = player(1),
    m = match([p, q], 'duel');
  p.hits = 2;
  p.x = 260;
  p.input.dash = true;
  step(m);
  assert.ok(m.done);
  assert.equal(results(m)[0].place, 1);
  const a = player(0),
    k = match([a], 'team');
  a.bag = 3;
  a.y = 305;
  a.x = 945;
  step(k);
  assert.equal(a.score, 0);
  a.x = 55;
  step(k);
  assert.equal(results(k)[2].team, 3);
});
test('Karga iki aşamada yenilir, tek dalış yalnız bir hasar verir', () => {
  const p = player(0),
    m = match([p], 'raid');
  p.x = 540;
  p.y = 280;
  p.input.dash = true;
  m.boss.hp = 1;
  step(m);
  step(m);
  assert.equal(m.round, 2);
  assert.equal(m.boss.hp, 22);
  p.dives++;
  m.boss.hp = 1;
  step(m);
  assert.ok(m.done);
  assert.equal(results(m)[1].place, 1);
});
test('Sezon, tek seferlik ödül, arkadaş onayı, sürü, kuş ve silme', () => {
  let now = Date.UTC(2026, 8, 1);
  const d = new DatabaseSync(':memory:'),
    l = league(d, adTemizle, () => now);
  const a = l.identify('a'.repeat(48), 'Ada').id,
    b = l.identify('b'.repeat(48), 'Bora').id;
  const hub = (id, op, code) => l.hub(id, { op, code, title: 'Ekip', skin: 1 }, () => 123);
  assert.equal(hub(a, 'friend', b).friends[0].room, undefined);
  assert.equal(hub(b, 'friend', a).friends[0].room, 123);
  const clan = hub(a, 'newClan').clan;
  assert.equal(hub(b, 'joinClan', clan.id).clan.members.length, 2);
  assert.equal(hub(b, 'skin').me.coins, 0);
  assert.equal(hub(b, 'skin').me.coins, 0);
  const r = { place: 1, score: 15, hits: 3, taken: 10 };
  assert.equal(l.finish(a, 'ranked', r).bonus, 30);
  assert.equal(l.finish(a, 'cup', r).bonus, 0);
  assert.equal(hub(a).me.rating, 522);
  assert.equal(hub(a).cup[0].cup, 15);
  now += 35 * 86400000;
  assert.equal(hub(a).me.rating, 500);
  assert.equal(hub(a).cup.length, 0);
  hub(b, 'delete');
  assert.equal(hub(a).friends.length, 0);
  d.close();
});
test(
  'Dereceli iki gerçek koltuk bekler, ayrılana yenilgi yazar. Seyirci oda başlatamaz',
  { timeout: 10000 },
  async (t) => {
    const s = sunucuKur();
    s.listen(0, '127.0.0.1');
    await once(s, 'listening');
    t.after(() => {
      s.disconnectPlayers();
      s.close();
    });
    function open(k, mode, code) {
      const w = new WebSocket('ws://127.0.0.1:' + s.address().port + '/arena'),
        list = [];
      w.emit = (data) => w.send(JSON.stringify(data));
      w.onopen = () =>
        w.emit({
          v: 4,
          name: 'Ada',
          auth: k.repeat(48),
          kind: mode === 'quick' ? 'ranked' : 'classic',
          mode,
          code,
        });
      w.onmessage = (e) => list.push(JSON.parse(e.data));
      w.next = async (check) => {
        for (let i = 0; i < 300; i++) {
          const r = list.find(check);
          if (r) return r;
          await new Promise((r) => setTimeout(r, 10));
        }
        throw Error('İleti gelmedi');
      };
      return w;
    }
    const a = open('a', 'quick');
    const lobby = await a.next((r) => r.phase === 'wait');
    assert.ok(lobby.left > 45);
    const b = open('b', 'quick');
    const m = await b.next((r) => r.phase === 'count');
    assert.ok(m.roster.every((p) => !p.bot));
    b.emit({ type: 'leave' });
    const end = await a.next((r) => r.phase === 'end');
    assert.equal(end.results[0].reward.pts, 22);
    assert.equal((await open('b', 'hub').next((r) => r.me)).me.rating, 484);
    const h = open('h', 'create'),
      room = await h.next((r) => r.code),
      v = open('v', 'watch', room.code);
    assert.ok((await v.next((r) => r.type === 'seat')).id < 0);
    v.emit({ type: 'start' });
    assert.equal((await h.next((r) => r.watch === 1)).phase, 'wait');
    h.emit({ type: 'start' });
    assert.equal((await v.next((r) => r.b)).b.length, 8);
  },
);

test('Royale aynı odaya 16 gerçek bağlantı alır ve fazlasını reddeder', { timeout: 9000 }, async (t) => {
  const s = sunucuKur();
  s.listen(0, '127.0.0.1');
  await once(s, 'listening');
  t.after(() => {
    s.disconnectPlayers();
    s.close();
  });
  const players = [];
  function join(i, code) {
    return new Promise((resolve) => {
      const ws = new WebSocket('ws://127.0.0.1:' + s.address().port + '/arena');
      players.push(ws);
      ws.onopen = () =>
        ws.send(
          JSON.stringify({
            v: 4,
            mode: code ? 'join' : 'create',
            kind: 'royale',
            name: 'Martı' + i,
            code,
            auth: String(i).padStart(48, '0'),
          }),
        );
      ws.onclose = (e) => resolve(e.code);
      ws.onmessage = (e) => {
        const data = JSON.parse(e.data);
        if (data.type === 'room') resolve(data);
      };
    });
  }
  const { code } = await join(0);
  for (let i = 1; i < 16; i++) assert.equal((await join(i, code)).online.length, i + 1);
  assert.equal(await join(16, code), 4006);
  const frames = players.slice(0, 16).map(
    (ws) =>
      new Promise((resolve) => {
        ws.onmessage = (e) => {
          const frame = JSON.parse(e.data);
          if (frame.type === 'frame' && frame.t > 0) resolve(frame.b.length);
        };
      }),
  );
  players[0].send(JSON.stringify({ type: 'start' }));
  assert.deepEqual(await Promise.all(frames), Array(16).fill(16));
});

test('Geniş sahnede yuvalar, çember, patron ve eski istemciler', () => {
  assert.equal(match([], 'classic').width, 1000);
  assert.equal(match([], 'classic', 0, true).width, 1480);
  const red = player(1);
  const team = match([red], 'team', 0, true);
  Object.assign(red, { x: 945, y: 305, bag: 2 });
  step(team);
  assert.equal(red.score, 0);
  red.x = team.width - 55;
  step(team);
  assert.equal(red.score, 2);
  const raid = match([], 'raid', 0, true);
  assert.equal(raid.boss.x, raid.width / 2);
  const royal = match([], 'royale', 0, true);
  assert.equal(royal.width, 2220);
  assert.ok(royal.zone > royal.width / 2);
  assert.ok(royal.birds.every((p) => p.x >= 30 && p.x <= royal.width - 30));
});

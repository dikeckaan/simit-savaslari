import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/rota.js';
import '../public/nota.js';

test('On beş ayrı parçada her ölçü tamdır, notalar ve vurmalılar geçerli değerlerle üretilir', () => {
  assert.equal(Simit.tracks.length, 16);
  assert.equal(Simit.score.length, Simit.tracks.length);
  const hooks = new Set();
  for (let id = 1; id < Simit.score.length; id++) {
    const [tempo, , , bars, bass] = Simit.score[id];
    const step = 15 / tempo;
    assert.equal(bars.length, bass.length);
    assert.ok(bars.every((s) => s.length === bars[0].length && /^[.0-9a-j]+$/.test(s)));
    hooks.add(bars[0]);
    let notes = 0;
    function check(t, a, b, c, d) {
      assert.ok(Number.isFinite(t) && t >= 0);
      assert.ok([a, b, c, d].every((x) => Number.isFinite(x) && x > 0));
      notes++;
    }
    for (let i = 0; i < bars.length * bars[0].length; i++) {
      Simit.note(id, i, i * step, step, check, check, null, true);
    }
    assert.ok(notes > 40);
  }
  assert.equal(hooks.size, 15);
});

test('Ana melodinin üstüne gecikmeli ince bir beşli eklenmez', () => {
  for (let id = 1; id < Simit.score.length; id++) {
    const step = 15 / Simit.score[id][0];
    for (let i = 0; i < 18 * 16; i++) {
      Simit.note(
        id,
        i,
        i * step,
        step,
        (t, from, to, d, gain, wave) => {
          if (wave === 'sine') assert.notEqual(from, to, 'Vurmalı dışı sabit sinüs tonu');
        },
        () => {},
        null,
        false,
        i < 144 ? 'play' : 'break',
      );
    }
  }
});

test('Albüm en az 30 dakika sürer, beş macera parçası kapanışa ulaşır', () => {
  let seconds = 0;
  for (let id = 1; id < Simit.score.length; id++) {
    const [tempo, , , bars] = Simit.score[id], count = Simit.length(id);
    const duration = (count * bars[0].length * 15) / tempo;
    seconds += duration;
    assert.equal(Simit.section(id, 0), 'intro');
    if (id < 11) continue;
    assert.ok(duration >= 180);
    assert.equal(Simit.section(id, 42), 'break');
    assert.equal(Simit.section(id, count - 1), 'outro');
  }
  assert.ok(seconds + 15 * 2.4 >= 1800);
});

test('İlk dört parça girişte, normal çalarken ve finalde gürültü örneği kullanmaz', () => {
  for (let id = 1; id <= 4; id++) {
    const len = Simit.score[id][3][0].length;
    const count = Simit.length(id);
    for (let n = 0; n < count * len; n++) {
      const bar = Math.floor(n / len);
      Simit.note(id, n, n * .12, .12, () => {}, () => assert.fail(Simit.tracks[id]), null,
        bar >= count - 12, Simit.section(id, bar));
    }
  }
});

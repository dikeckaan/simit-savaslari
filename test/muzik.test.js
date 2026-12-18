import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/rota.js';
import '../public/nota.js';

test('On ayrı parçada her ölçü tamdır, notalar ve vurmalılar geçerli değerlerle üretilir', () => {
  assert.equal(Simit.tracks.length, 11);
  assert.equal(Simit.score.length, Simit.tracks.length);
  const hooks = new Set();
  for (let id = 1; id < Simit.score.length; id++) {
    const [tempo, , , bars, bass] = Simit.score[id];
    const step = 15 / tempo;
    assert.equal(bars.length, bass.length);
    assert.ok(bars.every((s) => s.length === bars[0].length && /^[.0-9a-f]+$/.test(s)));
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
  assert.equal(hooks.size, 10);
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

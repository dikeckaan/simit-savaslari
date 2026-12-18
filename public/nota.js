'use strict';
(() => {
  Simit.tracks = [
    'Otomatik',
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
  ];
  /* Hicaz dizisinde küçük bir oyun havası: darbuka + bas + klarnet */
  const EZGI = [
    '7.875.4.5.410...',
    '0.1.4.5.7.545...',
    '7.875.4.5.410...',
    '8754541.0.1.0...',
    'c.a87.8.754.5.7.',
    '0.1.4.5.7.545...',
    'c.a87.8.754.5.7.',
    '8754541.0.1.0...',
    'c.c.dcac8.8.a87.',
    'a.a.ca8a7.7.875.',
    '8.8.a8785.5.754.',
    '7.541.0.1.4.0...',
  ];
  const KOK = [0, 0, 0, 0, 0, 0, 0, 0, 0, -2, -4, -5];
  const hz = (n) => 440 * 2 ** ((n - 69) / 12);
  // Her satır bir ölçü. Noktalar sus, sayılar kök notaya göre yarım ses.
  const eserler = [
    null,
    [120, 62, 'square', EZGI, KOK, [0, 8], [0, 3, 6, 8, 11, 14]],
    [
      108,
      60,
      'triangle',
      ['0..37..5.3..a.7.', 'c..a..73..5.3...', '5.7..ac..a7..3..', 'a.7.5..3..0...3.'],
      [0, -2, 5, 3],
      [0, 6, 10],
      [0, 3, 7, 10, 14],
    ],
    [
      126,
      61,
      'square',
      [
        '7.875.41.4.57.8.',
        'c.87.54.1.4.0...',
        '4.57.8a.c..a8.7.',
        '875.4.1.01.4.5..',
        'c.dc.87.5.7.8.a.',
        '8.75.41.4..57...',
        'a.8.75.41.4.5.7.',
        '8754.5.41..0....',
      ],
      [0, 0, 5, 0, 0, 5, -2, 0],
      [0, 6, 8, 14],
      [0, 3, 6, 8, 11, 14],
    ],
    [
      132,
      57,
      'sawtooth',
      ['0.7.c.7.3.7.c.7.', '0.8.c.8.5.8.c.8.', '3.7.a.7.3.7.f.7.', '2.5.a.5.7..5..2.'],
      [0, -4, 3, -2],
      [0, 4, 8, 12],
      [2, 6, 10, 14],
    ],
    [
      142,
      55,
      'square',
      ['0..0.7..8.7.3.1.', '0..37..8..c.8.7.', 'a.8.7..3.5.3..1.', '7.7.8.7.3..1.0..'],
      [0, 0, -2, 1],
      [0, 3, 8, 11, 14],
      [0, 2, 4, 6, 8, 10, 12, 14],
    ],
    [
      112,
      60,
      'triangle',
      [
        '0..3.7.5..3.a.7.',
        'c.aa.73.5..3....',
        '5..7.ac..a.75.3.',
        '7.5..3.0..3.5.7.',
        'c..f.c.a7..3.5..',
        'a.7.53..0..37...',
        '5.7a.c..f.c.a.7.',
        '3..5.73..0......',
      ],
      [0, -2, 5, 0, 3, 0, 5, 0],
      [0, 3, 7, 10, 14],
      [0, 3, 6, 7, 10, 13],
    ],
    [
      136,
      57,
      'sawtooth',
      [
        '0.3.7..c.a.73.7.',
        '8.7.3.0.8.7.3.0.',
        '3.7.a..f.c.a7.3.',
        '2.5.a.5.7.2.5.7.',
        'c.7.c.f.e.c.a.7.',
        '8.c.f.c.8.7.3...',
        'a.f.a.7.3.7.a.c.',
        'e.c.a.7.2..3.0..',
      ],
      [0, -4, 3, -2, 0, -4, 3, -2],
      [0, 4, 8, 12],
      [2, 6, 10, 14],
    ],
    [
      118,
      62,
      'square',
      [
        '0.14.57.8.7.54.1..',
        '4.57.c8.7.5.41.0..',
        '7.8a.cdc8.7.54.5..',
        '8.75.41.4.1.0..0..',
        'c.dc.a8.7.8.ac.7..',
        '5.78.54.1.4.57.8..',
        'a.87.54.7.5.41.4..',
        '7.54.10.1.4.0.....',
      ],
      [0, 0, 5, 0, 0, 5, -2, 0],
      [0, 4, 8, 12, 15],
      [0, 3, 6, 8, 11, 12, 15],
    ],
    [
      146,
      58,
      'square',
      [
        '0..07..8.7.31.0.',
        '3.1.0..07.8.a...',
        '7..a.c.a.87..3..',
        '8.7.31.0.1.3.1..',
        'c.c.a.8.7..87.3.',
        'a..87.3.1.3.7...',
        '8.7.31.0.3.1.0..',
        '7.8.7.3.1..0....',
      ],
      [0, 0, -2, 1, 0, -2, 1, 0],
      [0, 3, 6, 8, 11, 14],
      [0, 2, 4, 6, 8, 10, 12, 14],
    ],
    [
      116,
      59,
      'triangle',
      [
        '7..ac..7.5.3..0.',
        '3..5.7a..7.5..3.',
        'a..c.f.c..a.7.5.',
        '3.7..5.30..0.3..',
        'f..ca..7.3.5..7.',
        'c..7.5.3..0.3.5.',
        'a.7..ac..f..c.a.',
        '7.53..5.3..0....',
      ],
      [0, 3, 5, 0, 3, 0, 5, 0],
      [0, 5, 8, 11],
      [0, 3, 5, 7, 10, 14],
    ],
  ];

  // Melodi perdesi köke, eşlik aralıkları o ölçünün basına göre yazılır.
  const suite = [
    [
      'Sisler İçinde',
      112,
      62,
      'triangle',
      [
        '0...7..5..3...2.',
        '0..3..7.8...7...',
        '5...a..7..5.3...',
        '2..3.5..7.......',
        'c...a..7.5..7...',
        '8...7.5.3..0....',
        '5..7.a..c...a.7.',
        '5...3.2.0.......',
        '3...7..ac..f....',
        'e...a.7.5...2...',
        '8..a.c..f...c.a.',
        '7...3..5..7.....',
        'a.7.5...c..a..7.',
        '8...c..f..e.c...',
        '7.5.3...2..3..5.',
        '0.......7.......',
      ],
      [0, -4, -2, -5, 0, -4, -2, 0, 3, -2, -4, 0, -2, -4, -5, 0],
      [0, 8],
      [0, 6, 8, 14],
      96,
    ],
    [
      'Çatıdan Çatıya',
      148,
      59,
      'square',
      [
        '0.3.7..0.3.7.a..',
        '8.7.3..0.3.7.8..',
        'a..7.5.a..c.a.7.',
        '5.2..5.7...3.2..',
        '0..37.0.3..7.a..',
        'c..87.3.8..7.3..',
        '5.7.a..c.a.7.5..',
        '7..2.3.5.7..2...',
        'c..7a.c.f..ca.7.',
        'a..57.a.e..a7.5.',
        '8..3.7.8.c..87..',
        '7.5.3..2.0..3.7.',
        'a.a.7..5.a.c.a..',
        '8.8.7..3.8.c.8..',
        '7..5.32.7..5.32.',
        '0...0..7..3..0..',
      ],
      [0, -4, -2, -5, 0, -4, -2, -5, 3, -2, -4, 0, -2, -4, -5, 0],
      [0, 3, 8, 10, 14],
      [0, 3, 6, 8, 11, 14],
      120,
    ],
    [
      'Lodosun Gözü',
      126,
      57,
      'sawtooth',
      [
        '0..1.4.5..4.1.0.',
        '7...8.7.4..1.0..',
        '5..7.8.a..8.7.5.',
        '4.5..4.1..0.....',
        '7..87.4.1..4.7..',
        '8..a8.5.1..5.8..',
        'a..c.a.8..7.5.4.',
        '1..4.5.7..4.1...',
        'c...7.8.a..7..4.',
        'd...8.a.c..8..5.',
        'a..87.5.8..75.4.',
        '7...4..1.0..1.4.',
        '5.8.a..5.7..8.a.',
        '8.5.1..8.7..5.4.',
        '1...4.5.7.8.7.4.',
        '0......1.4.1.0..',
      ],
      [0, 0, 5, 0, 0, 1, 5, 1, 0, 1, 5, 0, 5, 1, 1, 0],
      [0, 6, 12],
      [0, 2, 6, 8, 12, 14],
      104,
    ],
    [
      'Kara Filo',
      152,
      55,
      'square',
      [
        '0..0..37.0..0.3.',
        '1..1..58.1..1.5.',
        '3.7.a..37..3.7..',
        '2..5.72..7.5.2..',
        '0..0.3.7.0.3.7..',
        '8..8.5.1.8.5.1..',
        'a..7..3.a..7..3.',
        '7.5.2..7.5.2..7.',
        'c...c..f.a..7...',
        'd...d..f.8..5...',
        'a..a.c.a.7..3...',
        '7...5..2..5.7...',
        '8.1.5.8.1.5.8.1.',
        '7.0.3.7.0.3.7.0.',
        '5..72.5..72.5.7.',
        '0..0..0.7...0...',
      ],
      [0, 1, 3, -5, 0, 1, 3, -5, 0, 1, 3, -5, 1, 0, -5, 0],
      [0, 3, 6, 8, 12, 14],
      [0, 2, 3, 6, 8, 10, 11, 14],
      128,
    ],
    [
      'Boğazın Kanatları',
      120,
      60,
      'triangle',
      [
        '0...4.7.c..b.9..',
        '7...2.4.7..9.7..',
        '9...c..b.9..4...',
        '5.7.9...c.......',
        '4..7.c..g...e.c.',
        'b..7.2..7...9.b.',
        '9...7.5.4..5.7..',
        'c.......7.......',
        '9.9..c.e.g..e.c.',
        '5.5..9.c.h..g.e.',
        '4.4..7.c.g..e.c.',
        '2..7.9..b...7...',
        '5..7.9.c..9.7.5.',
        '7..9.b.e..b.9.7.',
        'c..b.9.7.4..2...',
        '0...7...c.......',
      ],
      [0, -5, -3, 5, 0, -5, 5, 0, -3, 5, 0, -5, 5, -5, 0, 0],
      [0, 6, 8, 14],
      [0, 4, 7, 8, 12, 15],
      96,
    ],
  ];
  for (const [name, ...score] of suite) {
    Simit.tracks.push(name);
    eserler.push(score);
  }
  function adventure(id, tick, t, step, tone, noise, out, fast, part) {
    const [, , wave, bars, bass, kick, beat, total] = eserler[id];
    const bar = Math.floor(tick / 16),
      i = tick % 16,
      section = Math.floor(bar / 8);
    const intro = part === 'intro',
      breakdown = part === 'break',
      close = part === 'outro';
    const lift = bar >= total - 24 && bar < total - 8 && part !== 'play';
    const root = eserler[id][1] + (lift ? 2 : 0);
    const o = (bar + (section % 4 === 2 ? 8 : 0)) % 16;
    const chord = root + bass[o],
      bassHz = hz(chord - 24);
    const drive = !intro && !breakdown && !close;
    const intense = (fast || section % 4 === 3 || lift) && drive;
    function string(note, d, gain, filter = 860) {
      const f = hz(note);
      tone(t, f * 0.996, f, step * d, gain, 'sawtooth', out, filter);
    }
    if (i === 0 || (i === 8 && drive)) {
      string(chord - 12, 8, 0.105);
      string(chord - 5, 7, 0.063);
      if (i === 0) tone(t, bassHz, bassHz, step * 10, 0.29, 'triangle', out);
    }
    if (drive && kick.includes(i)) {
      tone(t, 152, 44, 0.27, 0.62, 'sine', out);
      noise(t, 0.055, 1600, 300, 1, 0.19, out);
    }
    if (drive && beat.includes(i)) {
      string(chord - 12 + (i % 4 === 0 ? 0 : 7), 1.45, 0.145, 1040);
      tone(t, bassHz, bassHz, step * 1.9, 0.29, 'triangle', out);
    }
    if (drive && (i === 4 || i === 12)) {
      noise(t, 0.145, 2900, 960, 1.4, 0.31, out);
      tone(t, 240, 138, 0.145, 0.22, 'triangle', out);
    }
    if (drive && i % 4 === 2) noise(t, 0.078, 5800, 3700, 1.8, 0.155, out);
    if (drive && bar % 8 === 7 && i >= 12) tone(t, 225 - (i - 12) * 23, 70, 0.19, 0.32, 'sine', out);
    if (i === 0 && bar % 8 === 0 && !close) noise(t, 0.81, 8500, 2600, 0.7, 0.24, out);
    if (intense && i % 2 === 1) string(chord - 12 + (i % 4 === 3 ? 7 : 0), 1.12, 0.106, 1030);
    if (id === 13 && i === 0 && bar % 4 === 0) noise(t, 0.88, 550, 110, 0.9, 0.38, out);
    const token = bars[o][i];
    if (token === '.' || ((intro || close) && i >= 8)) return;
    const note = root + parseInt(token, 20) - (breakdown ? 12 : 0);
    const f = hz(note);
    let hold = 1;
    while (hold < 6 && bars[o][i + hold] === '.') hold++;
    const d = (hold + 0.55) * step;
    const voice = breakdown || intro ? 'triangle' : wave;
    tone(t, f * 0.988, f, d, voice === 'triangle' ? 0.32 : 0.155, voice, out, id === 14 ? 1280 : 1650);
    if ((intense || id === 15) && !close) string(note - 12, hold + 1, 0.125, 1200);
  }

  Simit.score = eserler;
  Simit.length = (id) => eserler[id][7] || (id === 1 ? 44 : 40);
  Simit.section = (id, bar) => {
    const count = Simit.length(id);
    return id >= 11
      ? bar < 8
        ? 'intro'
        : bar >= count - 8
          ? 'outro'
          : bar >= 40 && bar < 48
            ? 'break'
            : 'suite'
      : bar < 4
        ? 'intro'
        : bar >= count - 4 || (bar >= 20 && bar < 24)
          ? 'break'
          : 'play';
  };
  Simit.note = function (id, tick, t, step, ton, hisirti, out, fast = false, part = 'play') {
    if (id >= 11) return adventure(id, tick, t, step, ton, hisirti, out, fast, part);
    const [, root, wave, bars, bass, kick, beat] = eserler[id];
    const len = bars[0].length,
      i = tick % len,
      bar = Math.floor(tick / len),
      o = bar % bars.length;
    const funk = [6, 10].includes(id),
      oriental = id === 3 || id === 8,
      modern = oriental || funk || id >= 7;
    if (funk && i % 2) t += step * 0.14;
    const quiet = part === 'break',
      intro = part === 'intro';
    if (!quiet && kick.includes(i)) ton(t, 145, 49, 0.16, 0.6, 'sine', out);
    const dry = id <= 4;
    if (dry) {
      // Gürültü örneği yerine kısa, alçak akortlu el davulu.
      if (!quiet && (i === 4 || i === 12)) {
        ton(t, 215, 96, 0.112, 0.24, 'sine', out);
        ton(t, 312, 145, 0.044, 0.09, 'triangle', out, 610);
      }
    } else {
      if (i % 4 === 2) hisirti(t, 0.04, 5200, 3300, 2, 0.25, out);
      if (!quiet && (i === 4 || i === 12)) hisirti(t, 0.093, 1750, 950, 1, 0.29, out);
      if (fast && i % 2) hisirti(t, 0.025, 6400, 3800, 3, 0.14, out);
    }
    if (beat.includes(i) && !quiet) {
      const f = hz(root - 24 + bass[o] + (i > 5 && i % 3 === 0 ? 12 : 0));
      ton(t, f, f, step * 1.8, 0.34, 'triangle', out, 680);
      if (funk) ton(t, 2.1 * f, 2 * f, 0.09, 0.13, 'sawtooth', out, 580);
    }
    if (oriental && [0, 3, 6, 10, 12, 15, 17].includes(i)) {
      const low = i === 0 || i === 12;
      ton(t, low ? 212 : 520, low ? 98 : 320, low ? 0.19 : 0.08, low ? 0.33 : 0.14, 'sine', out);
      if (!dry && !low) hisirti(t, 0.045, 3400, 1240, 1, 0.23, out);
    }
    if (funk && [2, 7, 11, 14].includes(i)) {
      for (const n of [7, 10, 15]) {
        const f = hz(root - 12 + bass[o] + n);
        ton(t, f, f, 0.105, 0.088, 'square', out, 1250);
      }
    }
    if (modern && bar % 4 === 3 && i >= len - 3) {
      if (!dry) hisirti(t, 0.052, 2500, 1250, 1, 0.19, out);
      ton(t, 265, 115, 0.095, 0.16, 'sine', out);
    }
    const n = bars[o][i];
    if (n && n !== '.' && (!intro || i < 7)) {
      const f = hz(root + parseInt(n, 16));
      const length = step * (funk ? 1.95 : 1.75);
      ton(
        t,
        f * (id === 1 || oriental ? 0.97 : 1),
        f,
        length,
        wave === 'triangle' ? 0.29 : 0.16,
        wave,
        out,
        id === 4 || id === 7 ? 1150 : 1700,
      );
      if (oriental && bars[o][i + 1] === '.') ton(t + 0.035, f * 1.005, f, 0.18, 0.1, 'triangle', out);
      if ((id === 7 || id === 9) && i % 4 === 0) ton(t, f * 0.5, f * 0.5, 0.165, 0.15, 'triangle', out);
    }
  };
})();

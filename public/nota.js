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

  Simit.score = eserler;
  Simit.note = function (id, tick, t, step, ton, hisirti, out, fast = false, part = 'play') {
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
    if (i % 4 === 2) hisirti(t, 0.04, 5200, 3300, 2, 0.25, out);
    if (!quiet && (i === 4 || i === 12)) hisirti(t, 0.093, 1750, 950, 1, 0.29, out);
    if (fast && i % 2) hisirti(t, 0.025, 6400, 3800, 3, 0.14, out);
    if (beat.includes(i) && !quiet) {
      const f = hz(root - 24 + bass[o] + (i > 5 && i % 3 === 0 ? 12 : 0));
      ton(t, f, f, step * 1.8, 0.34, 'triangle', out, 680);
      if (funk) ton(t, 2.1 * f, 2 * f, 0.09, 0.13, 'sawtooth', out, 580);
    }
    if (oriental && [0, 3, 6, 10, 12, 15, 17].includes(i)) {
      const low = i === 0 || i === 12;
      ton(t, low ? 212 : 520, low ? 98 : 320, low ? 0.19 : 0.08, low ? 0.33 : 0.14, 'sine', out);
      if (!low) hisirti(t, 0.045, 3400, 1240, 1, 0.23, out);
    }
    if (funk && [2, 7, 11, 14].includes(i)) {
      for (const n of [7, 10, 15]) {
        const f = hz(root - 12 + bass[o] + n);
        ton(t, f, f, 0.105, 0.088, 'square', out, 1250);
      }
    }
    if (modern && bar % 4 === 3 && i >= len - 3) {
      hisirti(t, 0.052, 2500, 1250, 1, 0.19, out);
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
      if (bar % 8 >= 4 || quiet) ton(t + step * 1.5, f * 1.5, f * 1.5, step * 2, 0.066, 'sine', out);
      if (oriental && bars[o][i + 1] === '.') ton(t + 0.035, f * 1.005, f, 0.18, 0.1, 'triangle', out);
      if ((id === 7 || id === 9) && i % 4 === 0) ton(t, f * 0.5, f * 0.5, 0.165, 0.15, 'triangle', out);
    }
  };
})();

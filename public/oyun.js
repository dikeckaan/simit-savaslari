/* Simit Savaşları: 2B aksiyon. Dış kaynak yok; her şey tuvale çizilir, sesler anında üretilir. */
'use strict';
(() => {
const $ = id => document.getElementById(id), cv = $('c'), g = cv.getContext('2d', { alpha: false });
const TAU = Math.PI * 2, R = Math.random, hyp = Math.hypot;
const rnd = (a, b) => a + R() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t, pick = a => a[R() * a.length | 0], sgn = v => v < 0 ? -1 : 1;
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
const depo = {
  al(k) { try { return localStorage.getItem('simit_' + k); } catch { return null; } },
  koy(k, v) { try { localStorage.setItem('simit_' + k, v); } catch { /* özel pencere */ } },
};
if (!g.roundRect) g.roundRect = g.rect;
const YAZI = 'ui-rounded,"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif';

/* ------------------------------------------------------------ görünüm */
let vw = 0, vh = 0, dpr = 1, S = 1, W = 900, H = 560, SEA = 440, FX = 450, FL = 500, saf = { t: 0, r: 0, b: 0, l: 0 };
function boyutla() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
  S = Math.min(vw / 520, vh / 560); W = vw / S; H = vh / S;
  const dik = vh > vw;
  SEA = H - (dik ? 215 : 108); FX = W * .5; FL = Math.min(W * .8, 540);
  const c = getComputedStyle($('safe'));
  saf = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 };
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
}
const ust = () => 62 + saf.t / S;

/* ------------------------------------------------------------ ses */
const A = { c: null, m: null, mz: null, nb: null, ac: depo.al('ses') !== '0', next: 0, adim: 0, son: {} };
function sesAc() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  if (!A.c) {
    A.c = new C();
    const k = A.c.createDynamicsCompressor(); k.connect(A.c.destination);
    A.m = A.c.createGain(); A.m.gain.value = A.ac ? .8 : 0; A.m.connect(k);
    A.mz = A.c.createGain(); A.mz.gain.value = .42; A.mz.connect(A.m);
    const n = A.c.sampleRate, b = A.nb = A.c.createBuffer(1, n, n), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
    A.next = A.c.currentTime + .1;
  }
  if (A.c.state !== 'running') A.c.resume().catch(() => {});
}
function zarf(t, d, v, out) {
  const e = A.c.createGain();
  e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .008);
  e.gain.exponentialRampToValueAtTime(.0001, t + d); e.connect(out); return e;
}
function ton(t, f0, f1, d, v, tip, out, alcak) {
  const o = A.c.createOscillator(); o.type = tip || 'square';
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
  let e = zarf(t, d, v, out || A.m);
  if (alcak) { const f = A.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = alcak; f.connect(e); e = f; }
  o.connect(e); o.start(t); o.stop(t + d + .02);
}
function hisirti(t, d, f0, f1, q, v, out) {
  const s = A.c.createBufferSource(); s.buffer = A.nb; s.loop = true;
  const b = A.c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q;
  b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d);
  s.connect(b); b.connect(zarf(t, d, v, out || A.m)); s.start(t, R() * .5); s.stop(t + d + .02);
}
const SFX = {
  dalis: t => hisirti(t, .2, 700, 3600, 1.1, .5),
  vurus: t => { ton(t, 250, 70, .12, .3); hisirti(t, .08, 1900, 600, 1, .4); },
  ol: t => { ton(t, 430, 90, .22, .24, 'sawtooth'); hisirti(t, .16, 2400, 400, .9, .4); },
  simit: t => { ton(t, 660, 990, .07, .22, 'triangle'); ton(t + .06, 990, 1480, .09, .2, 'triangle'); },
  altin: t => [0, 4, 7, 12].forEach((n, i) => ton(t + i * .06, 587 * 2 ** (n / 12), 590 * 2 ** (n / 12), .16, .2, 'triangle')),
  bomba: t => ton(t, 560, 170, .22, .16, 'sine'),
  sap: t => hisirti(t, .16, 520, 170, .8, .7),
  aci: t => { ton(t, 300, 60, .35, .34, 'sawtooth'); hisirti(t, .25, 900, 200, .8, .4); },
  ciglik: t => [0, .25, .5].forEach(d => { ton(t + d, 1250, 820, .24, .2, 'sawtooth', null, 3200); ton(t + d, 1880, 1230, .24, .07); }),
  uyari: t => { ton(t, 880, 880, .08, .12); ton(t + .12, 880, 880, .08, .12); },
  ates: t => ton(t, 900, 300, .1, .12),
  kart: t => [0, 1, 4, 7].forEach((n, i) => ton(t + i * .07, 587 * 2 ** (n / 12), 587 * 2 ** (n / 12), .2, .16, 'triangle')),
  miyav: t => { ton(t, 500, 900, .24, .2, 'sawtooth', null, 2200); ton(t + .22, 900, 420, .42, .2, 'sawtooth', null, 2000); },
  patron: t => [0, .18, .36].forEach((d, i) => ton(t + d, 146 - i * 8, 73, .4, .3, 'sawtooth', null, 900)),
  bos: t => ton(t, 180, 120, .08, .12),
};
function ses(k) {
  if (!A.c || !A.ac || st === 'menu') return;
  const t = A.c.currentTime;
  if (t - (A.son[k] || 0) < .045) return;
  A.son[k] = t; SFX[k](t);
}
/* Hicaz dizisinde küçük bir oyun havası: darbuka + bas + klarnet */
const EZGI = ['7.875.4.5.410...', '0.1.4.5.7.545...', '7.875.4.5.410...', '8754541.0.1.0...',
  'c.a87.8.754.5.7.', '0.1.4.5.7.545...', 'c.a87.8.754.5.7.', '8754541.0.1.0...',
  'c.c.dcac8.8.a87.', 'a.a.ca8a7.7.875.', '8.8.a8785.5.754.', '7.541.0.1.4.0...'];
const KOK = [0, 0, 0, 0, 0, 0, 0, 0, 0, -2, -4, -5], PERDE = { a: 10, c: 12, d: 13 };
const hz = n => 440 * 2 ** ((n - 69) / 12);
function muzik() {
  if (!A.c || A.c.state !== 'running' || !A.ac) return;
  const c = A.c.currentTime;
  if (A.next < c) A.next = c + .05;
  const sev = st === 'play' || st === 'up' ? (patron ? 2 : 1) : 0, adim = 60 / [100, 120, 136][sev] / 4;
  while (A.next < c + .16) {
    const t = A.next, i = A.adim % 16, o = (A.adim / 16 | 0) % EZGI.length, out = A.mz;
    if (i === 0 || i === 8) { ton(t, 150, 52, .17, .75, 'sine', out); }
    if (i === 2 || i === 6 || i === 12) hisirti(t, .06, 3300, 2500, 2, .55, out);
    if (sev && (i === 4 || i === 10 || i === 13 || i === 15)) hisirti(t, .03, 4300, 3800, 3, .22, out);
    if (sev === 2 && i % 4 === 0) ton(t, 120, 45, .1, .5, 'sine', out);
    if ([0, 3, 6, 8, 11, 14].includes(i) && (sev || i % 8 === 0))
      ton(t, hz(38 + KOK[o] + (i === 6 || i === 14 ? 12 : 0)), hz(38 + KOK[o] + (i === 6 || i === 14 ? 12 : 0)), .17, .34, 'sawtooth', out, 620);
    const n = EZGI[o][i];
    if (n !== '.' && (sev || o % 2 === 0)) {
      const f = hz(62 + (PERDE[n] ?? +n));
      ton(t, f * .97, f, adim * 1.7, sev ? .2 : .12, 'square', out, 1500);
    }
    A.adim++; A.next += adim;
  }
}

/* ------------------------------------------------------------ durum */
let st = 'menu', T = 0, cam = 0, tod = 0, dalga = 0, skor = 0, kombo = 0, komboT = 0, enKombo = 0;
let sars = 0, dur = 0, agir = 0, parla = 0, kuyruk = [], dogT = 0, ara = 0, afis = null, patron = null;
let atisT = 1, yenen = 0, oldurulen = 0, sure = 0, bilet = null, otomatik = true, kartT = 0;
let E = [], B = [], SI = [], BO = [], PA = [], TX = [], AL = [], IZ = [], PE = [];
const P = { hit: new Set(), sv: {} }, inp = { x: 0, y: 0 };
const ayikla = a => { let j = 0; for (let i = 0; i < a.length; i++) if (!a[i].dead) a[j++] = a[i]; a.length = j; };
const uzak = (a, b) => hyp(a.x - b.x, a.y - b.y), carp = () => 1 + Math.min(7, kombo / 5 | 0);

function sifirla() {
  Object.assign(P, { x: W * .35, y: SEA * .45, vx: 0, vy: 0, face: 1, hp: 5, max: 5, inv: 1.5, dash: 0, dx: 1, dy: 0, ch: 2, maxCh: 2, rt: 0, rtMax: .95,
    bomba: 2, maxBomba: 6, bombaN: 1, dmg: 2, spd: 335, mik: 0, cig: 0, cigK: 1, cigD: 6, krit: 0, iz: 0, zincir: 0, obur: 6, fl: 0, ang: 0, dead: false, sv: {} });
  P.hit.clear(); E = []; B = []; SI = []; BO = []; PA = []; TX = []; AL = []; IZ = []; PE = [];
  dalga = 0; skor = 0; kombo = 0; komboT = 0; enKombo = 0; sars = dur = agir = parla = 0; kuyruk = []; patron = null; afis = null;
  yenen = 0; oldurulen = 0; sure = 0; atisT = .6;
}
function yaz(x, y, s, c = '#fff', z = 18, l = .9) { if (TX.length > 36) TX.shift(); TX.push({ x: clamp(x, 40, W - 40), y, s: String(s), c, z, t: l, l }); }
function sac(x, y, n, o) {
  for (let i = 0; i < n && PA.length < 340; i++) {
    const a = o.a === undefined ? rnd(0, TAU) : o.a + rnd(-1, 1) * (o.sa ?? .5), v = rnd(o.v?.[0] ?? 40, o.v?.[1] ?? 220), l = rnd(o.l?.[0] ?? .3, o.l?.[1] ?? .8);
    PA.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0, c: pick(o.c), r: rnd(o.r?.[0] ?? 2, o.r?.[1] ?? 5), t: l, l, k: o.k || 0, f: rnd(0, TAU), w: rnd(-6, 6) });
  }
}

/* ------------------------------------------------------------ oyuncu hamleleri */
function dal(tx, ty) {
  if (P.dead || P.dash > 0) return;
  if (P.ch < 1) { ses('bos'); return; }
  let dx = inp.x, dy = inp.y;
  if (tx !== undefined) { dx = tx - P.x; dy = ty - P.y; }
  let m = hyp(dx, dy); const bos = m < .2;
  if (bos) { dx = P.face; dy = 0; m = 1; }
  dx /= m; dy /= m;
  let en = null, es = 1e9;                       // nişan yardımı: yöne yakın düşmana kilitlen
  for (const e of E) {
    if (e.alt || e.dead) continue;
    const ex = e.x - P.x, ey = e.y - P.y, d = hyp(ex, ey) || 1;
    if (d > 390 + e.r) continue;
    const c = (ex * dx + ey * dy) / d;
    if (bos ? d < 320 : c > .8) { const s = bos ? d : d * (2 - c); if (s < es) { es = s; en = e; } }
  }
  if (en) { const d = uzak(en, P) || 1; dx = (en.x - P.x) / d; dy = (en.y - P.y) / d; }
  P.dx = dx; P.dy = dy; if (Math.abs(dx) > .05) P.face = sgn(dx);
  P.dash = .2; P.ch--; P.hit.clear(); ses('dalis');
  sac(P.x, P.y, 7, { c: ['#fff', '#dbeafe'], a: Math.atan2(-dy, -dx), sa: .5, v: [80, 260], l: [.2, .4] });
}
function bombala() {
  if (P.dead) return;
  if (P.bomba < 1) { ses('bos'); if (!P.acT || T - P.acT > 1.2) { P.acT = T; yaz(P.x, P.y - 34, 'Karnım boş!', '#ffe8a3', 16); } return; }
  P.bomba--; ses('bomba');
  for (let i = 0; i < P.bombaN; i++) BO.push({ x: P.x - P.face * 8, y: P.y + 10, vx: P.vx * .45 + (i - (P.bombaN - 1) / 2) * 95, vy: 110 + Math.max(0, P.vy * .3) });
}
function ciglik() {
  if (P.dead || P.cig < 1) return;
  P.cig = 0; ses('ciglik'); sars = 16; parla = .5; IZ.push({ k: 'halka', x: P.x, y: P.y, t: .7, l: .7 });
  ['BENİM!', 'BENİM!', 'BENİM!'].forEach((s, i) => yaz(P.x + (i - 1) * 78, P.y - 46 - (i % 2) * 26, s, '#ffd23f', 30, 1.1));
  for (const b of B) { b.dead = true; sac(b.x, b.y, 2, { c: ['#fff'] }); }
  for (const e of [...E]) if (!e.dead) { hasar(e, e.ad ? P.cigD * 2 : P.cigD, false); e.vx += sgn(e.x - P.x) * 320; }
  P.inv = Math.max(P.inv, .8);
}
function patlat(x, y) {
  ses('sap'); sac(x, y, 12, { c: ['#fff', '#f1f5e9', '#cfd8b8'], a: -Math.PI / 2, sa: 1.2, v: [60, 260], g: 700, l: [.3, .6] });
  for (const e of [...E]) if (!e.dead && hyp(e.x - x, e.y - y) < e.r + 46) hasar(e, 2 + P.dmg, false);
}
function hasar(e, n, kr) {
  if (e.dead) return;
  if (e.zayif) n *= 2;
  e.hp -= n; e.p = .12;
  yaz(e.x + rnd(-12, 12), e.y - e.r - 4, kr ? Math.ceil(n) + '!' : Math.ceil(n), kr || e.zayif ? '#ffd23f' : '#fff', kr ? 26 : 17, .55);
  if (e.hp <= 0) oldur(e); else ses('vurus');
}
function kombola() { kombo++; komboT = 2.8; enKombo = Math.max(enKombo, kombo); if (kombo % 10 === 0) yaz(P.x, P.y - 52, kombo + ' KOMBO!', '#ff9f1c', 26, 1.1); }
function oldur(e) {
  e.dead = true; oldurulen++; kombola();
  const p = Math.round(e.pts * carp()); skor += p; yaz(e.x, e.y, '+' + p, '#ffe8a3', 20);
  P.cig = Math.min(1, P.cig + .055 * P.cigK);
  const c = e.t === 'dron' || e.t === 'amir' ? ['#ffb703', '#fb8500', '#8d99ae'] : e.t === 'tekne' ? ['#c1121f', '#fdf0d5', '#669bbc'] : [KUS[e.t]?.b || '#f4a261', KUS[e.t]?.k || '#e76f51', '#fff'];
  sac(e.x, e.y, 14, { c, v: [60, 320], g: 160, l: [.4, .9], k: 1, r: [3, 7] });
  if (e.yuk || R() < .2) simitKoy(e.x, e.y, rnd(-60, 60), -220, e.yuk === 2);
  ses('ol');
  if (e === patron) {
    patron = null; agir = 1.3; sars = 24; parla = .7; B.length = 0; PE.length = 0; P.hp = Math.min(P.max, P.hp + 1);
    for (const d of E) if (!d.dead) { d.dead = true; sac(d.x, d.y, 8, { c: ['#fff'], k: 1 }); }
    for (let i = 0; i < 9; i++) simitKoy(e.x, e.y - 20, rnd(-260, 260), rnd(-420, -200), i === 0);
    afisKoy(e.t === 'amir' && dalga === 15 ? 'BOĞAZ ARTIK SENİN!' : e.ad + ' DÜŞTÜ', e.t === 'amir' && dalga === 15 ? 'Ama simit kavgası hiç bitmez…' : 'Simitler havada!');
  }
}
function canYak(fx) {
  if (P.dead || P.inv > 0 || P.dash > 0) return;
  if (otomatik) { P.inv = 1; return; }
  P.hp--; P.inv = 1.35; if (kombo > 9) yaz(P.x, P.y - 50, 'Kombo bitti', '#ff8fa3', 18); kombo = 0;
  P.vx = sgn(P.x - fx) * 420; P.vy = -160; sars = 14; dur = sakin ? 0 : .07; ses('aci');
  sac(P.x, P.y, 12, { c: ['#fff', '#b9c6d0'], k: 1, g: 120, v: [60, 260], r: [3, 7], l: [.5, 1.1] });
  if (navigator.vibrate) navigator.vibrate(60);
  if (P.hp <= 0) { P.dead = true; agir = 1.2; sars = 22; setTimeout(bitir, 1300); }
}

/* ------------------------------------------------------------ düşmanlar */
const TUR = {
  karga: { hp: 2, r: 19, p: 100 }, guvercin: { hp: 1, r: 15, p: 60 }, karabatak: { hp: 3, r: 19, p: 150 }, dron: { hp: 5, r: 22, p: 200 },
  sahin: { hp: 4, r: 21, p: 250 }, tekne: { hp: 8, r: 32, p: 300 },
  kral: { hp: 64, r: 44, p: 3000, ad: 'KARGA KRAL' }, kedi: { hp: 95, r: 58, p: 5000, ad: 'VAPUR KEDİSİ' }, amir: { hp: 135, r: 52, p: 8000, ad: 'BAŞ ZABITA' },
};
function dogur(t, o) {
  const d = TUR[t], k = R() < .5 ? -1 : 1, kat = d.ad ? 1 + (Math.ceil(dalga / 15) - 1) * .9 : 1 + (dalga - 1) * .085;
  const e = { t, ad: d.ad, hp: Math.ceil(d.hp * kat), r: d.r, pts: d.p, x: k < 0 ? -46 : W + 46, y: rnd(ust() + 40, SEA - 150), vx: 0, vy: 0, k: -k, s: 0,
    tm: rnd(.6, 1.8), f: rnd(0, TAU), fl: rnd(0, TAU), rz: 0, p: 0, n: 0, at: -1, hiz: rnd(.94, 1.08) + dalga * .008, ...o };
  e.mhp = e.hp;
  if (t === 'karabatak') { e.x = rnd(60, W - 60); e.y = SEA + 12; e.alt = true; e.tm = .95; }
  if (t === 'sahin') { e.alt = true; e.tm = .95; e.gec = 0; }
  if (t === 'tekne') { e.y = SEA + 4; e.vx = e.k * 46; }
  if (t === 'kedi') { e.x = FX; e.y = SEA + 60; e.tm = 1.8; }
  if (t === 'kral' || t === 'amir') { e.x = W / 2; e.y = -80; e.tm = 2; }
  if (d.ad) { patron = e; ses(t === 'kedi' ? 'miyav' : 'patron'); }
  E.push(e); return e;
}
function mermi(k, x, y, a, v, o) { if (B.length < 140) B.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: k === 'top' ? 13 : 9, g: 0, f: a, t: 6, ...o }); }
const yonel = (e, tx, ty, v, dt, k) => {
  const dx = tx - e.x, dy = ty - e.y, d = hyp(dx, dy) || 1, s = Math.min(v, d * 3), q = Math.min(1, k * dt);
  e.vx += (dx / d * s - e.vx) * q; e.vy += (dy / d * s - e.vy) * q;
};
const fren = (e, dt) => { const q = Math.exp(-5 * dt); e.vx *= q; e.vy *= q; };
const acisi = e => Math.atan2(P.y - e.y, P.x - e.x);
const DAV = {
  karga(e, dt) {
    if (e.yuk) {
      e.vx += (e.kac * 250 - e.vx) * dt * 2.4; e.vy += (-70 - e.vy) * dt * 2.4;
      if (e.x < -50 || e.x > W + 50 || e.y < -50) e.dead = true;
      return;
    }
    if (e.s === 0) {
      let h = null, bd = 400;
      for (const q of SI) { const d = uzak(q, e); if (d < bd && !q.dead) { bd = d; h = q; } }
      if (h) {
        yonel(e, h.x, h.y, 215 * e.hiz, dt, 4);
        if (bd < 27) { h.dead = true; e.yuk = h.altin ? 2 : 1; e.kac = sgn(e.x - W / 2); yaz(e.x, e.y - 26, 'Gak!', '#cdb4ff', 16); }
      } else {
        yonel(e, P.x + Math.cos(e.f + T * .7) * 190, P.y - 60 + Math.sin(e.f * 2 + T) * 80, 195 * e.hiz, dt, 3);
        if (e.tm <= 0 && uzak(e, P) < 340) { e.s = 1; e.tm = .5; }
      }
    } else if (e.s === 1) { fren(e, dt); if (e.tm <= 0) { const a = acisi(e); e.vx = Math.cos(a) * 510; e.vy = Math.sin(a) * 510; e.s = 2; e.tm = .55; } }
    else if (e.tm <= 0) { e.s = 0; e.tm = rnd(1.5, 3.2); }
  },
  guvercin(e) {
    e.vx = e.k * 165 * e.hiz; e.vy = Math.cos(T * 3 + e.f) * 95;
    if ((e.k > 0 && e.x > W + 70) || (e.k < 0 && e.x < -70)) { if (++e.n > 2) e.dead = true; e.k *= -1; e.y = rnd(ust() + 40, SEA - 140); }
  },
  karabatak(e) {
    if (e.s === 0) {
      e.vx = 0; e.vy = 0; if (R() < .3) sac(e.x + rnd(-16, 16), SEA + 4, 1, { c: ['#e0fbfc'], a: -1.57, v: [20, 70], l: [.2, .5] });
      if (e.tm <= 0) {
        const h = SEA - clamp(P.y - 24, ust(), SEA - 90), v = Math.sqrt(1800 * h);
        e.vy = -v; e.vx = clamp((P.x - e.x) / (v / 900), -230, 230); e.s = 1; e.alt = false; ses('sap');
        sac(e.x, SEA, 14, { c: ['#e0fbfc', '#98c1d9'], a: -1.57, sa: .5, v: [120, 380], g: 800 });
      }
    } else if (e.s === 1) { if (e.vy > 0 && e.y > SEA + 12) { e.s = 2; e.alt = true; e.vx = e.vy = 0; e.tm = rnd(.8, 1.8); sac(e.x, SEA, 10, { c: ['#e0fbfc'], a: -1.57, sa: .6, v: [80, 260], g: 800 }); } }
    else if (e.tm <= 0) { e.s = 0; e.tm = .95; e.x = clamp(P.x + rnd(-170, 170), 50, W - 50); e.y = SEA + 12; }
  },
  dron(e, dt) {
    if (e.s === 0) {
      yonel(e, clamp(P.x - e.k * Math.min(250, W * .36), 46, W - 46), clamp(P.y - 80 + Math.sin(T * 2 + e.f) * 34, ust() + 14, SEA - 130), 155 * e.hiz, dt, 2.2);
      if (e.tm <= 0 && e.x > 0 && e.x < W) { e.s = 1; e.tm = .8; e.a = acisi(e); ses('uyari'); }
    } else {
      fren(e, dt); if (e.tm > .28) e.a = acisi(e);
      if (e.tm <= 0) { const n = dalga > 11 ? 5 : dalga > 6 ? 3 : 1; for (let i = 0; i < n; i++) mermi('ceza', e.x, e.y + 8, e.a + (i - (n - 1) / 2) * .22, 330); ses('ates'); e.s = 0; e.tm = rnd(1.9, 3); }
    }
  },
  sahin(e) {
    if (e.s === 0) {
      e.x = e.k > 0 ? -60 : W + 60; e.vx = e.vy = 0; if (e.tm > .34) e.y = clamp(P.y, ust(), SEA - 30);
      if (e.tm <= 0) { e.s = 1; e.alt = false; e.yorgun = e.gec % 3 === 2; e.vx = e.k * (e.yorgun ? 330 : 1020); ses('dalis'); }
    } else if ((e.k > 0 && e.x > W + 60) || (e.k < 0 && e.x < -60)) { e.gec++; e.k *= -1; e.s = 0; e.alt = true; e.tm = 1.5; }
  },
  tekne(e) {
    if (e.x < 46) e.vx = Math.abs(e.vx); if (e.x > W - 46) e.vx = -Math.abs(e.vx);
    e.y = SEA + 4 + Math.sin(T * 2 + e.f) * 3;
    if (e.tm <= 0) {
      e.tm = rnd(1.7, 2.6); const h = Math.max(80, SEA - P.y + 50), v = Math.sqrt(1040 * h);
      B.push({ k: 'kanca', x: e.x, y: e.y - 30, vx: clamp((P.x - e.x) / (v / 520), -260, 260), vy: -v, r: 10, g: 520, f: 0, t: 6 }); ses('ates');
    }
  },
  kral(e, dt) {
    const ofke = e.hp < e.mhp * .45, h = ofke ? .7 : 1;
    if (e.s === 0) {
      yonel(e, W / 2 + Math.cos(T * .9) * W * .28, SEA * .34 + Math.sin(T * 1.7) * 34, 200, dt, 2.4);
      if (e.tm <= 0) { e.at = (e.at + 1) % 4; e.s = [1, 2, 3, 2][e.at]; e.n = 0; e.h = 0; e.tm = .6 * h; if (e.s === 2) ses('uyari'); }
    } else if (e.s === 1) {
      fren(e, dt);
      if (e.tm <= 0) { const a = acisi(e), c = ofke ? 9 : 7; for (let i = 0; i < c; i++) mermi('tuy', e.x, e.y, a + (i - (c - 1) / 2) * .21 + (e.n % 2 ? .1 : 0), 290); ses('ates'); if (++e.n > 2) { e.s = 0; e.tm = 1.3 * h; } else e.tm = .6 * h; }
    } else if (e.s === 2) {
      if (!e.h) { fren(e, dt); if (e.tm > .2) e.a = acisi(e); if (e.tm <= 0) { e.vx = Math.cos(e.a) * 780; e.vy = Math.sin(e.a) * 780; e.h = 1; e.tm = .7; ses('dalis'); } }
      else if (e.tm <= 0 || e.x < 30 || e.x > W - 30 || e.y > SEA - 30) { e.h = 0; e.tm = .62 * h; if (++e.n > 2) { e.s = 0; e.tm = 1.6 * h; } else ses('uyari'); }
    } else { for (let i = 0; i < (ofke ? 3 : 2); i++) dogur('karga', { hp: 2 }); yaz(e.x, e.y - 60, 'YETİŞİN!', '#cdb4ff', 22); e.s = 0; e.tm = 1.7 * h; }
  },
  kedi(e, dt) {
    const ofke = e.hp < e.mhp * .45, h = ofke ? .72 : 1, k = FL / 540;
    e.x = FX; e.y += (SEA - 128 * k - e.y) * Math.min(1, dt * 3); e.vx = e.vy = 0; e.zayif = false;
    if (e.s === 0) { if (e.tm <= 0) { e.at = (e.at + 1) % 4; e.s = [1, 2, 1, 3][e.at]; e.n = 0; e.tm = .2; if (e.s === 3) { e.tm = 2.7; yaz(e.x, e.y - 74, 'Esneme molası!', '#b5ffe1', 20, 1.6); } } }
    else if (e.s === 1) { if (e.tm <= 0) { PE.push({ x: P.x, t: .72 * h, s: 0, u: 0 }); ses('uyari'); if (++e.n > (ofke ? 4 : 2)) { e.s = 0; e.tm = 1.9 * h; } else e.tm = .62 * h; } }
    else if (e.s === 2) {
      if (e.tm <= 0) { const v = Math.sqrt(1200 * Math.max(120, e.y - P.y + 40)); B.push({ k: 'top', x: e.x, y: e.y - 20, vx: clamp((P.x - e.x) / (v / 600) + rnd(-60, 60), -320, 320), vy: -v, r: 14, g: 600, f: 0, t: 1.5, bol: ofke ? 8 : 6 }); ses('sap'); if (++e.n > 2) { e.s = 0; e.tm = 1.8 * h; } else e.tm = .5 * h; }
    } else { e.zayif = true; if (R() < .05) yaz(e.x + rnd(20, 60), e.y - 50, 'Z', '#fff', rnd(16, 26), 1.1); if (e.tm <= 0) { e.s = 0; e.tm = .9 * h; ses('miyav'); } }
  },
  amir(e, dt) {
    const ofke = e.hp < e.mhp * .45, h = ofke ? .72 : 1; e.lazer = 0;
    if (e.s !== 3) yonel(e, W / 2 + Math.sin(T * .7) * W * .3, SEA * .22 + Math.sin(T * 1.4) * 22, 170, dt, 2);
    if (e.s === 0) { if (e.tm <= 0) { e.at = (e.at + 1) % 4; e.s = [1, 3, 2, 4][e.at]; e.n = 0; e.tm = .5; if (e.s === 3) { e.tm = 2.7; ses('uyari'); } } }
    else if (e.s === 1) { if (e.tm <= 0) { const c = ofke ? 18 : 14; for (let i = 0; i < c; i++) mermi('ceza', e.x, e.y, i / c * TAU + e.n * .2, 235); ses('ates'); if (++e.n > 2) { e.s = 0; e.tm = 1.5 * h; } else e.tm = .65 * h; } }
    else if (e.s === 2) { if (e.tm <= 0) { for (let i = 0; i < 2; i++) mermi('ceza', e.x, e.y, e.n * .37 + i * Math.PI, 255); e.tm = .075; if (++e.n > 34) { e.s = 0; e.tm = 1.6 * h; } } }
    else if (e.s === 3) { e.lazer = e.tm > 1.9 ? 1 : 2; yonel(e, P.x, SEA * .2, e.lazer === 1 ? 260 : ofke ? 175 : 140, dt, 3); if (e.lazer === 2 && Math.abs(P.x - e.x) < 26 && P.y > e.y) canYak(e.x); if (e.tm <= 0) { e.s = 0; e.tm = 1.4 * h; } }
    else { dogur('dron', { hp: 4 }); if (ofke) dogur('dron', { hp: 4 }); yaz(e.x, e.y - 66, 'TAKVİYE GELSİN!', '#a2d2ff', 20); e.s = 0; e.tm = 2 * h; }
  },
};

/* ------------------------------------------------------------ dalgalar */
const ACIL = { karga: 1, guvercin: 1, karabatak: 2, dron: 3, sahin: 4, tekne: 6 }, PAHA = { karga: 1.3, guvercin: 2.6, karabatak: 2, dron: 3, sahin: 3.4, tekne: 3.6 };
function afisKoy(a, b) { afis = { a, b, t: 2.4 }; }
function dalgaBaslat() {
  dalga++; ara = 0; dogT = 1.1; kuyruk = [];
  if (dalga % 5 === 0) {
    const b = ['kral', 'kedi', 'amir'][(dalga / 5 - 1) % 3];
    kuyruk = [b]; afisKoy(TUR[b].ad, dalga + '. dalga: patron geliyor');
  } else {
    let but = 5 + dalga * 2.5; const var_ = Object.keys(ACIL).filter(t => ACIL[t] <= dalga), yeni = var_.filter(t => ACIL[t] === dalga);
    for (const t of yeni) { kuyruk.push(t); but -= PAHA[t]; }
    while (but > 0) { const t = R() < .38 ? 'karga' : pick(var_); kuyruk.push(t); but -= PAHA[t]; }
    afisKoy(dalga + '. DALGA', { 1: 'Simitleri kargalara kaptırma', 2: 'Suyun altına dikkat', 3: 'Zabıta dronları havada', 4: 'Şahin: kırmızı çizgiden kaç', 6: 'Balıkçılar olta atıyor' }[dalga] || '');
  }
}
function dalgalar(dt) {
  if (dogT > 0) dogT -= dt;
  else if (kuyruk.length && E.length < 4 + dalga * .7) {
    const t = kuyruk.shift();
    if (t === 'guvercin') { const k = R() < .5 ? 1 : -1, y = rnd(ust() + 50, SEA - 170); for (let i = 0; i < 4 + Math.min(3, dalga / 4 | 0); i++) dogur(t, { k, x: k > 0 ? -50 - i * 42 : W + 50 + i * 42, y: y + (i % 2) * 34, f: i * .6 }); }
    else dogur(t);
    dogT = Math.max(.5, 1.7 - dalga * .07);
  }
  if (!kuyruk.length && !E.length && !P.dead) {
    ara += dt;
    if (ara > (dalga % 5 === 0 ? 3 : 1.1)) {
      if (otomatik && st === 'menu') { dalga = dalga % 4; dalgaBaslat(); } else { P.hp = Math.min(P.max, P.hp + 1); kartAc(); }
    }
  }
}
function simitKoy(x, y, vx, vy, altin) { if (SI.length < 26) SI.push({ x, y, vx, vy, f: rnd(0, TAU), w: rnd(-4, 4), altin: !!altin, yas: 0 }); }
const YOLCU = Array.from({ length: 8 }, (_, i) => ({ x: -150 + i * 41, t: 0, c: ['#e76f51', '#2a9d8f', '#e9c46a', '#8338ec', '#ef476f', '#118ab2', '#f78c6b', '#06d6a0'][i], s: ['#f2c9a1', '#d9a066', '#f6d7b8', '#b97a4b'][i % 4] }));

/* ------------------------------------------------------------ güncelleme */
function guncelle(dt) {
  cam += 70 * dt; sure += dt;
  const hedef = st === 'menu' ? .85 : (dalga - 1) * .5; tod += (hedef - tod) * Math.min(1, dt * .5); if (tod < 0) tod = 0;
  if (otomatik) bot(); else girdi();
  if (komboT > 0 && (komboT -= dt) <= 0) kombo = 0;
  if (afis && (afis.t -= dt) <= 0) afis = null;
  oyuncu(dt); dalgalar(dt);
  // vapurdan simit
  if ((atisT -= dt) <= 0) {
    atisT = rnd(1.5, 2.9); const y = pick(YOLCU), k = FL / 540; y.t = .5;
    simitKoy(FX + y.x * k, SEA - 92 * k, rnd(-70, 70), -Math.sqrt(840 * rnd(.4, .86) * (SEA - 150)), R() < .06);
  }
  for (const y of YOLCU) if (y.t > 0) y.t -= dt;
  for (const s of SI) {
    s.yas += dt; s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.f += s.w * dt;
    if (s.x < 16 || s.x > W - 16) { s.vx *= -1; s.x = clamp(s.x, 16, W - 16); }
    const d = uzak(s, P);
    if (P.mik && d < 90 + P.mik * 75 && !P.dead) { s.vx += (P.x - s.x) / d * 1500 * dt; s.vy += (P.y - s.y) / d * 1500 * dt; }
    if (d < 38 && !P.dead && s.yas > .12) {
      s.dead = true; yenen++; kombola(); const p = (s.altin ? 500 : 50) * carp(); skor += p; yaz(s.x, s.y - 10, '+' + p, '#ffcf70', 17, .7);
      P.bomba = Math.min(P.maxBomba, P.bomba + 1); P.cig = s.altin ? 1 : Math.min(1, P.cig + .07 * P.cigK);
      sac(s.x, s.y, 7, { c: ['#f6d7a7', '#c98b4b', '#fff3d6'], v: [30, 160], g: 300, r: [1.5, 3] }); ses(s.altin ? 'altin' : 'simit');
      if (s.altin || yenen % P.obur === 0) { if (P.hp < P.max) { P.hp++; yaz(P.x, P.y - 40, '+1 can', '#ff8fa3', 20); } }
    } else if (s.y > SEA + 6 && s.vy > 0) { s.dead = true; sac(s.x, SEA, 6, { c: ['#e0fbfc'], a: -1.57, sa: .6, v: [60, 180], g: 700 }); }
  }
  // düşmanlar
  for (const e of E) {
    if (e.dead) continue;
    e.tm -= dt; e.p -= dt; e.rz -= dt; e.fl += dt * (e.s === 1 && e.t === 'karga' ? 22 : 11); DAV[e.t](e, dt);
    if (e.t === 'karabatak' && e.s === 1) e.vy += 900 * dt;
    e.x += e.vx * dt; e.y += e.vy * dt;
    if (e.t !== 'tekne' && e.t !== 'karabatak' && e.t !== 'kedi' && e.y > SEA - 18) { e.y = SEA - 18; e.vy = Math.min(0, e.vy); }
    if (!e.alt && !e.dead && uzak(e, P) < e.r + 15) canYak(e.x);
  }
  // kedi patileri
  for (const p of PE) {
    p.t -= dt;
    if (p.s === 0) { if (p.t <= 0) { p.s = 1; p.t = .34; ses('dalis'); sars = Math.max(sars, 8); } }
    else if (p.s === 1) { p.u = Math.min(1, p.u + dt * 7); if (Math.abs(P.x - p.x) < 44 && P.y > lerp(SEA, ust() - 10, p.u)) canYak(p.x); if (p.t <= 0) { p.s = 2; p.t = .3; } }
    else { p.u = Math.max(0, p.t / .3); if (p.t <= 0) p.dead = true; }
  }
  // mermiler
  for (const b of B) {
    b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; b.f += dt * (b.k === 'tuy' ? 0 : 5);
    if (b.bol && (b.t <= 0 || (b.vy > 0 && b.t < .9))) { for (let i = 0; i < b.bol; i++) mermi('tuytop', b.x, b.y, i / b.bol * TAU, 210); b.dead = true; ses('sap'); continue; }
    if (b.t <= 0 || b.x < -40 || b.x > W + 40 || b.y < -260 || b.y > SEA + 20) { b.dead = true; continue; }
    const d = uzak(b, P);
    if (P.dash > 0 && d < b.r + 26) { b.dead = true; skor += 10; sac(b.x, b.y, 4, { c: ['#fff'] }); }
    else if (d < b.r + 12) { if (P.inv <= 0) { if (b.k === 'ceza') yaz(P.x, P.y - 60, 'CEZA!', '#ff8fa3', 24); canYak(b.x); b.dead = true; } }
  }
  // bombalar
  for (const b of BO) {
    b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    for (const e of E) if (!e.dead && !e.alt && uzak(e, b) < e.r + 9) { b.dead = true; patlat(b.x, b.y); break; }
    if (b.dead) continue;
    if (Math.abs(b.x - FX) < FL * .36 && b.y > SEA - 88 * FL / 540 && patron?.t !== 'kedi') { b.dead = true; patlat(b.x, b.y); yaz(b.x, b.y - 24, pick(['Ayıp!', 'Şapkam!', 'Uğurdur, uğur!', 'Yeni ceketti!', 'Çayıma düştü!']), '#fff', 16, 1.2); }
    else if (b.y > SEA + 8) { b.dead = true; patlat(b.x, SEA); }
  }
  // sürü
  for (const a of AL) {
    a.fl += dt * 13; a.tm -= dt;
    if (a.h && (a.h.dead || a.h.alt || a.tm < -1.2)) { a.h = null; a.tm = 1.1; }
    if (a.h) { yonel(a, a.h.x, a.h.y, 640, dt, 9); if (uzak(a, a.h) < a.h.r + 14) { hasar(a.h, 1 + P.dmg * .4, false); a.h = null; a.tm = 1.3; a.vy -= 200; } }
    else {
      const q = T * 1.6 + a.i * TAU / AL.length; yonel(a, P.x + Math.cos(q) * 62, P.y + Math.sin(q) * 42, 480, dt, 6);
      if (a.tm <= 0) { let bd = 330; for (const e of E) { const d = uzak(e, a); if (!e.alt && !e.dead && d < bd) { bd = d; a.h = e; } } if (a.h) a.tm = 0; }
    }
    a.x += a.vx * dt; a.y += a.vy * dt;
  }
  for (const i of IZ) {
    i.t -= dt; if (i.t <= 0) i.dead = true;
    else if (i.k === 'ruzgar') for (const e of E) if (!e.dead && !e.alt && e.rz <= 0 && uzak(e, i) < e.r + 26) { e.rz = .3; hasar(e, P.iz, false); }
  }
  for (const p of PA) { p.t -= dt; if (p.t <= 0) { p.dead = true; continue; } p.vy += p.g * dt; if (p.k) { p.vx *= 1 - 1.6 * dt; p.vy *= 1 - 1.6 * dt; } p.x += p.vx * dt; p.y += p.vy * dt; p.f += p.w * dt; }
  for (const t of TX) { t.t -= dt; t.y -= 34 * dt; if (t.t <= 0) t.dead = true; }
  [E, B, SI, BO, PA, TX, IZ, PE].forEach(ayikla);
  if (R() < dt * 9) { const k = FL / 540; PA.length < 300 && PA.push({ x: FX - 16 * k, y: SEA - 152 * k, vx: -40, vy: -34, g: 0, c: 'duman', r: rnd(7, 13), t: 1.8, l: 1.8, k: 2, f: 0, w: 0 }); }
}
function oyuncu(dt) {
  if (P.dead) { P.vy += 700 * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.ang += dt * 7; if (P.y > SEA && !P.bat) { P.bat = 1; sac(P.x, SEA, 20, { c: ['#e0fbfc'], a: -1.57, sa: .6, v: [100, 380], g: 800 }); } return; }
  P.bat = 0; P.inv -= dt; P.fl += dt * (9 + hyp(P.vx, P.vy) * .014);
  if (P.ch < P.maxCh && (P.rt += dt) >= P.rtMax) { P.rt = 0; P.ch++; }
  if (P.dash > 0) {
    P.dash -= dt; P.x += P.dx * 1180 * dt; P.y += P.dy * 1180 * dt;
    IZ.push({ k: 'golge', x: P.x, y: P.y, a: P.ang, f: P.face, t: .22, l: .22 });
    if (P.iz && R() < .55) IZ.push({ k: 'ruzgar', x: P.x, y: P.y, t: .9, l: .9 });
    for (const e of [...E]) {
      if (e.dead || e.alt || P.hit.has(e) || uzak(e, P) > e.r + 30) continue;
      P.hit.add(e); const kr = R() < P.krit; hasar(e, P.dmg * (kr ? 3 : 1), kr);
      dur = sakin ? 0 : e.dead ? .05 : .035; sars = Math.max(sars, e.dead ? 7 : 4);
      if (e.dead) { if (P.zincir) P.ch = Math.min(P.maxCh, P.ch + 1); else P.rt += .35; }
      else if (e.r > 30) { P.dash = 0; P.vx = -P.dx * 430; P.vy = -Math.abs(P.dy) * 220 - 170; P.inv = Math.max(P.inv, .4); }
      else { e.vx += P.dx * 420; e.vy += P.dy * 420; }
    }
    if (P.dash <= 0 && P.inv < .18) { P.inv = .18; P.vx = P.dx * 380; P.vy = P.dy * 380; }
  } else {
    const q = 1 - Math.exp(-dt * 8);
    P.vx += (inp.x * P.spd - P.vx) * q; P.vy += (inp.y * P.spd - P.vy) * q;
    P.x += P.vx * dt; P.y += (P.vy + Math.sin(T * 3) * 7) * dt;
    if (Math.abs(inp.x) > .15) P.face = sgn(inp.x);
  }
  P.x = clamp(P.x, 26, W - 26); P.y = clamp(P.y, ust(), SEA - 14);
  const ha = P.dash > 0 ? Math.atan2(P.dy, Math.abs(P.dx)) : clamp(P.vy / P.spd, -1, 1) * .5; P.ang += (ha - P.ang) * Math.min(1, dt * (P.dash > 0 ? 40 : 10));
}
/* Menüde arka planda kendi kendine oynar. */
function bot() {
  let h = null, bd = 1e9;
  for (const s of SI) { const d = uzak(s, P) - (s.altin ? 200 : 0); if (d < bd && s.y < SEA - 40) { bd = d; h = s; } }
  let x = h ? h.x - P.x : W * .5 + Math.cos(T * .6) * W * .25 - P.x, y = h ? h.y - P.y : SEA * .45 - P.y;
  for (const b of B) { const d = uzak(b, P); if (d < 120) { x -= (b.x - P.x) * 3; y -= (b.y - P.y) * 3; } }
  const m = hyp(x, y) || 1; inp.x = x / m * Math.min(1, m / 60); inp.y = y / m * Math.min(1, m / 60);
  for (const e of E) { if (e.alt || e.dead) continue; const d = uzak(e, P); if (d < 250 && R() < .07) { dal(e.x, e.y); break; } if (Math.abs(e.x - P.x) < 30 && e.y > P.y + 40 && R() < .05) bombala(); }
  if (P.cig >= 1 && E.length > 2) ciglik();
}

/* ------------------------------------------------------------ girdi */
const tus = {}; let dokun = matchMedia('(pointer:coarse)').matches, cubuk = { id: -1 }, pedOnce = [];
function girdi() {
  let x = (tus.KeyD || tus.ArrowRight ? 1 : 0) - (tus.KeyA || tus.ArrowLeft ? 1 : 0), y = (tus.KeyS || tus.ArrowDown ? 1 : 0) - (tus.KeyW || tus.ArrowUp ? 1 : 0);
  if (cubuk.id >= 0) { x = (cubuk.x - cubuk.ox) / 46; y = (cubuk.y - cubuk.oy) / 46; }
  const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (p) {
    if (hyp(p.axes[0], p.axes[1]) > .2) { x = p.axes[0]; y = p.axes[1]; }
    const b = p.buttons.map(q => q.pressed), yeni = i => b[i] && !pedOnce[i];
    if (yeni(0)) dal(); if (yeni(1) || yeni(2)) bombala(); if (yeni(3)) ciglik(); if (yeni(9)) duraklat(); pedOnce = b;
  }
  let m = hyp(x, y); if (m < .14) { inp.x = inp.y = 0; return; }
  if (m > 1) { x /= m; y /= m; } inp.x = x; inp.y = y;
}
function dugmeler() {
  const x = vw - saf.r, y = vh - Math.max(saf.b, 8);
  return [{ k: 'dal', x: x - 70, y: y - 76, r: 46, f: () => dal() }, { k: 'bomba', x: x - 166, y: y - 52, r: 34, f: bombala }, { k: 'ciglik', x: x - 56, y: y - 178, r: 34, f: ciglik }];
}
const basili = {};
cv.addEventListener('pointerdown', e => {
  if (st !== 'play') return;
  e.preventDefault(); sesAc();
  if (e.pointerType === 'mouse') { dokun = false; if (e.button === 2) bombala(); else dal(e.clientX / S, e.clientY / S); return; }
  dokun = true; try { cv.setPointerCapture(e.pointerId); } catch { /* eski tarayıcı */ }
  for (const b of dugmeler()) if (hyp(e.clientX - b.x, e.clientY - b.y) < b.r * 1.22) { basili[b.k] = T; b.f(); return; }
  if (cubuk.id < 0 && e.clientX < vw * .6) cubuk = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  else { basili.dal = T; dal(); }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerId !== cubuk.id) return;
  cubuk.x = e.clientX; cubuk.y = e.clientY;
  const dx = cubuk.x - cubuk.ox, dy = cubuk.y - cubuk.oy, m = hyp(dx, dy);
  if (m > 58) { cubuk.ox += dx * (1 - 58 / m); cubuk.oy += dy * (1 - 58 / m); }
});
const birak = e => { if (e.pointerId === cubuk.id) cubuk = { id: -1 }; };
cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code;
  if (st === 'play' && /^(Arrow|Space)/.test(k)) e.preventDefault();
  tus[k] = true; if (e.repeat) return;
  if (k === 'KeyM') sesDegis();
  if (st === 'play') {
    dokun = false;
    if (k === 'Space' || k === 'KeyJ') dal(); else if (k === 'KeyK' || k === 'KeyX') bombala(); else if (k === 'KeyL' || k === 'KeyC' || k === 'KeyE') ciglik();
    else if (k === 'Escape' || k === 'KeyP') duraklat();
  } else if (st === 'dur' && (k === 'Escape' || k === 'KeyP')) surdur();
  else if (st === 'up' && /^Digit[123]$/.test(k)) $('kartlar').children[+k[5] - 1]?.click();
  else if ((st === 'menu' || st === 'bitti') && k === 'Enter' && e.target.tagName !== 'BUTTON') basla();
});
addEventListener('keyup', e => { tus[e.code] = false; });

/* ------------------------------------------------------------ çizim: sahne */
const PAL = [ // üst, orta, ufuk, deniz açık, deniz koyu, uzak kent, yakın kent
  [[40, 128, 190], [120, 196, 236], [228, 245, 250], [34, 120, 160], [10, 62, 98], [156, 192, 210], [88, 126, 150]],
  [[66, 36, 104], [220, 88, 92], [255, 190, 98], [140, 72, 104], [46, 28, 70], [164, 88, 108], [88, 46, 80]],
  [[6, 10, 32], [18, 36, 82], [58, 86, 134], [20, 44, 88], [5, 13, 36], [32, 50, 92], [14, 23, 52]],
  [[60, 78, 136], [230, 146, 132], [255, 224, 184], [92, 114, 150], [34, 52, 88], [168, 136, 156], [98, 82, 112]]];
let K = PAL[0], gece = 0;
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
function renkler() { const i = Math.floor(tod) % 4, f = tod % 1, n = PAL[(i + 1) % 4]; K = PAL[i].map((c, j) => c.map((v, q) => lerp(v, n[j][q], f))); gece = Math.max(0, 1 - Math.abs(tod % 4 - 2)); }
const yarim = (p, x, y, r) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI, true); };
function cami(p, x, y, s) {
  p.rect(x - 42 * s, y - 28 * s, 84 * s, 40 * s); yarim(p, x, y - 28 * s, 30 * s); yarim(p, x - 34 * s, y - 26 * s, 12 * s); yarim(p, x + 34 * s, y - 26 * s, 12 * s); p.rect(x - s, y - 68 * s, 2 * s, 12 * s);
  for (const d of [-58, 58, -47, 47].slice(0, s > .8 ? 4 : 2)) { const h = Math.abs(d) > 50 ? 88 : 72, q = x + d * s; p.rect(q - 2.4 * s, y - h * s, 4.8 * s, (h + 12) * s); p.rect(q - 4.4 * s, y - (h - 20) * s, 8.8 * s, 3 * s); p.moveTo(q - 3 * s, y - h * s); p.lineTo(q, y - (h + 18) * s); p.lineTo(q + 3 * s, y - h * s); }
}
function kent(tw, tohum, yuk, camiler, galata) {
  let s = tohum; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, p = new Path2D(), w = new Path2D();
  const tepe = x => yuk * (.42 + .3 * Math.sin(x / tw * TAU * 2 + tohum) + .16 * Math.sin(x / tw * TAU * 5));
  p.moveTo(0, 40); for (let x = 0; x <= tw; x += 20) p.lineTo(x, -tepe(x)); p.lineTo(tw, 40); p.closePath();
  for (let x = 10; x < tw - 40;) { const b = 14 + r() * 24, h = 14 + r() * yuk * .55, y = -tepe(x + b / 2); p.rect(x, y - h, b, h + 12); for (let i = 0; i < 3; i++) if (r() < .6) w.rect(x + 3 + r() * (b - 8), y - h + 4 + r() * (h - 6), 2.4, 3); x += b + r() * 12; }
  for (const [x, q] of camiler) cami(p, x, -tepe(x) + 2, q);
  if (galata) { const x = galata, y = -tepe(x) + 4; p.rect(x - 12, y - 92, 24, 96); p.rect(x - 15, y - 98, 30, 9); p.moveTo(x - 14, y - 98); p.lineTo(x, y - 132); p.lineTo(x + 14, y - 98); w.rect(x - 8, y - 95, 3, 4); w.rect(x - 1, y - 95, 3, 4); w.rect(x + 6, y - 95, 3, 4); }
  return { p, w, tw };
}
const UZAK = kent(1700, 11, 62, [[260, .8], [760, 1.05], [1330, .85]], 0), YAKIN = kent(2100, 29, 46, [[420, 1.25], [1500, 1.5]], 980);
const KOPRU = (() => { const a = new Path2D(), b = new Path2D(), tw = 2600; a.rect(0, -66, tw, 6); for (const x of [620, 1780]) { a.rect(x - 9, -190, 6, 200); a.rect(x + 5, -190, 6, 200); a.rect(x - 9, -180, 20, 5); a.rect(x - 9, -120, 20, 5); }
  const sark = x => { if (x < 620) return -66 - 120 * (x / 620) ** 2; if (x > 1780) return -66 - 120 * ((tw - x) / 820) ** 2; return -72 - 116 * ((x - 1200) / 580) ** 2; };
  b.moveTo(0, -66); for (let x = 0; x <= tw; x += 20) b.lineTo(x, sark(x)); for (let x = 20; x < tw; x += 40) { b.moveTo(x, sark(x)); b.lineTo(x, -64); } return { a, b, tw }; })();
const BULUT = Array.from({ length: 7 }, (_, i) => ({ x: i * 260 + rnd(0, 120), y: rnd(.06, .5), s: rnd(.7, 1.5), p: rnd(.12, .3) })), YILDIZ = Array.from({ length: 70 }, () => [R(), R() * .75, rnd(.6, 1.7), rnd(0, 9)]);
function doseme(l, par, y, s, f) { const tw = l.tw * s; for (let o = -((cam * par) % tw); o < W; o += tw) { g.save(); g.translate(o, y); g.scale(s, s); f(l); g.restore(); } }
function dalgaCiz(y, gen, boy, hiz, par, renk) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(0, H + 2);
  for (let x = 0; x <= W + 26; x += 26) { const q = x + cam * par; g.lineTo(x, y + Math.sin(q / boy + T * hiz) * gen + Math.sin(q / (boy * .41) + T * hiz * 1.7) * gen * .4); }
  g.lineTo(W + 26, H + 2); g.fill();
}
function arkaplan() {
  renkler();
  const s = g.createLinearGradient(0, 0, 0, SEA); s.addColorStop(0, css(K[0])); s.addColorStop(.6, css(K[1])); s.addColorStop(1, css(K[2])); g.fillStyle = s; g.fillRect(0, 0, W, SEA + 4);
  if (gece > .05) { g.fillStyle = '#fff'; for (const [x, y, r, f] of YILDIZ) { g.globalAlpha = gece * (.5 + .5 * Math.sin(T * 2 + f)); g.fillRect(x * W, y * SEA, r, r); } g.globalAlpha = 1; }
  const t4 = tod % 4, al = clamp(Math.min(t4, 4 - t4) / 1.5, 0, 1), gy = lerp(SEA * .2, SEA * .88, al * al), gx = W * .74;
  if (gece < .7) { const q = g.createRadialGradient(gx, gy, 8, gx, gy, 150); q.addColorStop(0, 'rgba(255,246,214,.95)'); q.addColorStop(.2, 'rgba(255,232,170,.55)'); q.addColorStop(1, 'rgba(255,220,150,0)'); g.globalAlpha = 1 - gece; g.fillStyle = q; g.fillRect(gx - 150, gy - 150, 300, 300); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(gx, gy, 27, 0, TAU); g.fill(); g.globalAlpha = 1; }
  if (gece > .1) { g.globalAlpha = gece; g.fillStyle = '#f4f1de'; g.beginPath(); g.arc(W * .74, SEA * .2, 25, .891, TAU - .891); g.arc(W * .74 + 11, SEA * .2, 20, TAU - 1.333, 1.333, true); g.fill(); g.globalAlpha = 1; }
  g.fillStyle = css(K[2], .62);
  for (const b of BULUT) { const tw = W + 340, x = ((b.x - cam * b.p) % tw + tw) % tw - 170, y = b.y * SEA + 40, q = b.s; g.beginPath(); g.ellipse(x, y, 52 * q, 15 * q, 0, 0, TAU); g.ellipse(x - 24 * q, y - 9 * q, 24 * q, 14 * q, 0, 0, TAU); g.ellipse(x + 14 * q, y - 13 * q, 30 * q, 18 * q, 0, 0, TAU); g.fill(); }
  const os = H > W ? 1.35 : 1;
  doseme(UZAK, .1, SEA - 10, os, l => { g.fillStyle = css(K[5]); g.fill(l.p); if (gece > .1) { g.fillStyle = `rgba(255,214,120,${gece * .8})`; g.fill(l.w); } });
  doseme(KOPRU, .17, SEA - 4, os, l => { const c = gece > .4 ? ['#ff4d8d', '#4dabff', '#b388ff'][(T * .25 | 0) % 3] : css(K[6], .9); g.strokeStyle = c; g.lineWidth = 1.2; g.globalAlpha = .85; g.stroke(l.b); g.globalAlpha = 1; g.fillStyle = css(K[6]); g.fill(l.a); });
  doseme(YAKIN, .26, SEA + 2, os, l => { g.fillStyle = css(K[6]); g.fill(l.p); if (gece > .1) { g.fillStyle = `rgba(255,208,110,${gece})`; g.fill(l.w); } });
  const d = g.createLinearGradient(0, SEA - 8, 0, H); d.addColorStop(0, css(K[3])); d.addColorStop(1, css(K[4])); g.fillStyle = d; g.fillRect(0, SEA - 4, W, H - SEA + 6);
  // Kız Kulesi
  const kx = ((W * .9 - cam * .4) % (W + 900) + W + 900) % (W + 900) - 200; g.save(); g.translate(kx, SEA + 8); g.fillStyle = css(K[6]); g.beginPath(); g.ellipse(0, 4, 62, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#e9dcc3'; g.fillRect(-34, -24, 52, 26); g.fillRect(8, -66, 22, 68); g.fillStyle = '#7f5539'; g.beginPath(); g.moveTo(-38, -24); g.lineTo(-8, -38); g.lineTo(22, -24); g.fill(); g.fillStyle = '#495057'; g.beginPath(); g.moveTo(4, -66); g.lineTo(19, -92); g.lineTo(34, -66); g.fill(); g.fillStyle = gece > .4 ? '#ffd166' : '#6c584c'; g.fillRect(15, -56, 7, 10); g.fillRect(-24, -17, 6, 8); g.fillRect(-8, -17, 6, 8); g.restore();
  dalgaCiz(SEA + 4, 3, 60, .9, .5, css(K[3], .8));
}
function vapur() {
  const k = FL / 540; g.save(); g.translate(FX, SEA + 24 + Math.sin(T * 1.1) * 3); g.rotate(Math.sin(T * .8) * .008); g.scale(k, k);
  g.fillStyle = '#f8f9fa'; g.fillRect(-205, -66, 410, 42); g.fillRect(-168, -100, 322, 36); g.fillRect(96, -128, 54, 30);
  g.fillStyle = '#dfe6ea'; g.fillRect(-205, -68, 410, 4); g.fillRect(-178, -103, 342, 5); g.fillRect(90, -131, 66, 5);
  g.fillStyle = gece > .4 ? '#ffd97d' : '#4a7a96'; for (let i = 0; i < 15; i++) g.fillRect(-192 + i * 26, -56, 16, 14); for (let i = 0; i < 11; i++) g.fillRect(-156 + i * 28, -91, 17, 14); g.fillRect(102, -122, 42, 13);
  g.fillStyle = '#ffb703'; g.fillRect(-42, -148, 46, 46); g.fillStyle = '#1d2129'; g.fillRect(-44, -156, 50, 13); g.fillStyle = '#c1121f'; g.beginPath(); g.arc(-19, -126, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -131); g.lineTo(-14, -121); g.moveTo(-14, -131); g.lineTo(-24, -121); g.stroke();
  g.fillStyle = '#20262e'; g.beginPath(); g.moveTo(-262, -28); g.lineTo(272, -32); g.lineTo(236, 24); g.lineTo(-236, 24); g.closePath(); g.fill(); g.fillStyle = '#ffb703'; g.fillRect(-248, -27, 506, 5); g.fillStyle = '#9b2226'; g.fillRect(-240, 12, 480, 14);
  g.fillStyle = '#f8f9fa'; g.font = `800 15px ${YAZI}`; g.textAlign = 'center'; g.fillText('SİMİT-İ HAVADAR', 120, 4);
  g.strokeStyle = '#adb5bd'; g.lineWidth = 3; g.beginPath(); g.moveTo(-222, -28); g.lineTo(-222, -104); g.stroke(); const b = Math.sin(T * 4) * 3; g.fillStyle = '#e30a17'; g.beginPath(); g.moveTo(-222, -103); g.quadraticCurveTo(-240, -106 + b, -262, -101 + b); g.lineTo(-262, -74 + b); g.quadraticCurveTo(-240, -79 + b, -222, -76); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-239, -89 + b * .6, 7, 0, TAU); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(-241, -89 + b * .6, 5.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI, r = i % 2 ? 1.4 : 3.6; g.lineTo(-249 + Math.cos(a) * r, -89 + b * .6 + Math.sin(a) * r); } g.fill();
  for (const y of YOLCU) { const z = y.t > 0 ? Math.sin(y.t / .5 * Math.PI) : 0; g.fillStyle = y.c; g.beginPath(); g.roundRect(y.x - 7, -121, 14, 18, 5); g.fill(); g.strokeStyle = y.s; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(y.x + 5, -114); g.lineTo(y.x + 11, -112 - 22 * z); g.stroke(); g.fillStyle = y.s; g.beginPath(); g.arc(y.x, -127 - 2 * z, 7, 0, TAU); g.fill(); g.fillStyle = '#2b2118'; g.beginPath(); g.arc(y.x, -129 - 2 * z, 7, Math.PI, TAU); g.fill(); }
  g.restore();
}

/* ------------------------------------------------------------ çizim: canlılar */
const KUS = {
  marti: { b: '#ffffff', k: '#c3d0da', k2: '#93a5b3', u: '#1c2530', g: '#ffb703', gz: '#10151c' }, karga: { b: '#2c2d3b', k: '#1b1c27', k2: '#101119', u: '#08080d', g: '#555564', gz: '#ffd23f' },
  guvercin: { b: '#9aa4b5', k: '#7c8698', k2: '#626c7e', u: '#3d4452', g: '#e29578', gz: '#e63946', bo: '#4f9d88' }, sahin: { b: '#a8743f', k: '#744a26', k2: '#553619', u: '#2e1c0c', g: '#f4a300', gz: '#ffe45e' },
  karabatak: { b: '#25404a', k: '#1a2e37', k2: '#122128', u: '#0a1216', g: '#f2a65a', gz: '#3ddc97' } };
KUS.kral = { ...KUS.karga, b: '#33304a', k: '#221f35' };
const AK = { b: '#fff', k: '#fff', k2: '#fff', u: '#fff', g: '#fff', gz: '#fff' };
function kanat(w, r, u, o) { g.fillStyle = r; g.beginPath(); g.moveTo(o + 10, -3); g.quadraticCurveTo(o + 4, -6 - 24 * w, o - 12, -5 - 38 * w); g.quadraticCurveTo(o - 15, -4 - 14 * w, o - 15, 1); g.closePath(); g.fill(); g.fillStyle = u; g.beginPath(); g.moveTo(o - 12, -5 - 38 * w); g.lineTo(o - 4, -5 - 28 * w); g.lineTo(o - 13.5, -4 - 22 * w); g.closePath(); g.fill(); }
function kus(x, y, a, yon, fl, s, c, gerg) {
  g.save(); g.translate(x, y); g.scale(yon * s * (gerg ? 1.22 : 1), s * (gerg ? .82 : 1)); g.rotate(a);
  const w = gerg ? .3 : Math.sin(fl) * .85 + .15;
  kanat(w * .92, c.k2, c.u, 4);
  g.fillStyle = c.k2; g.beginPath(); g.moveTo(-17, -4); g.lineTo(-35, -7); g.lineTo(-33, 3); g.lineTo(-16, 5); g.fill();
  g.fillStyle = c.b; g.beginPath(); g.ellipse(0, 0, 22, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = c.bo || c.b; g.beginPath(); g.arc(19, -7, 9.4, 0, TAU); g.fill();
  g.fillStyle = c.g; g.beginPath(); g.moveTo(26, -11); g.quadraticCurveTo(38, -10, 41, -2); g.lineTo(26, -2); g.fill(); if (c === KUS.marti) { g.fillStyle = '#e63946'; g.beginPath(); g.arc(36, -4.4, 1.8, 0, TAU); g.fill(); }
  g.fillStyle = c.gz; g.beginPath(); g.arc(21.5, -9, 2.4, 0, TAU); g.fill(); g.strokeStyle = c === KUS.marti ? '#10151c' : c.gz; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(16.5, -14); g.lineTo(25, -11.5); g.stroke();
  kanat(w, c.k, c.u, -1); g.restore();
}
function dronCiz(x, y, s, e) {
  const p = e.p > 0; g.save(); g.translate(x, y); g.scale(s, s); g.rotate(clamp(e.vx / 500, -.3, .3));
  g.strokeStyle = p ? '#fff' : '#495057'; g.lineWidth = 5; g.beginPath(); g.moveTo(-32, -10); g.lineTo(32, -10); g.stroke();
  g.fillStyle = 'rgba(230,240,250,.5)'; for (const q of [-32, 32]) { g.beginPath(); g.ellipse(q, -18, 18 * (.6 + .4 * Math.abs(Math.sin(T * 40 + q))), 3, 0, 0, TAU); g.fill(); }
  g.fillStyle = p ? '#fff' : '#1d4e89'; g.beginPath(); g.roundRect(-24, -14, 48, 26, 9); g.fill(); g.fillStyle = p ? '#fff' : '#f8f9fa'; g.fillRect(-24, -5, 48, 9);
  g.fillStyle = '#1d4e89'; g.font = `900 8px ${YAZI}`; g.textAlign = 'center'; g.fillText('ZABITA', 0, 2.6);
  g.fillStyle = (T * 5 | 0) % 2 ? '#ff4d4d' : '#4dabff'; g.beginPath(); g.arc(0, -17, 4.5, 0, TAU); g.fill(); g.fillStyle = '#10151c'; g.beginPath(); g.arc(0, 13, 6, 0, TAU); g.fill(); g.fillStyle = e.s ? '#ff4d4d' : '#9be7ff'; g.beginPath(); g.arc(0, 13, 2.8, 0, TAU); g.fill(); g.restore();
}
function kediCiz(e) {
  const p = e.p > 0, k = FL / 540 * 1.02, t = p ? '#fff' : '#f4a259', ko = p ? '#fff' : '#d9772b', ac = p ? '#fff' : '#fff1dc'; g.save(); g.translate(e.x, e.y + Math.sin(T * 2) * 3); g.scale(k, k);
  g.fillStyle = t; g.beginPath(); g.ellipse(0, 78, 74, 62, 0, 0, TAU); g.fill();
  for (const q of [-1, 1]) { g.fillStyle = t; g.beginPath(); g.moveTo(q * 60, -22); g.lineTo(q * 54, -82); g.lineTo(q * 14, -54); g.fill(); g.fillStyle = '#ffc2b4'; g.beginPath(); g.moveTo(q * 51, -36); g.lineTo(q * 49, -68); g.lineTo(q * 27, -52); g.fill(); }
  g.fillStyle = t; g.beginPath(); g.ellipse(0, 0, 66, 56, 0, 0, TAU); g.fill(); g.strokeStyle = ko; g.lineWidth = 7; g.lineCap = 'round'; for (const q of [-16, 0, 16]) { g.beginPath(); g.moveTo(q, -52); g.lineTo(q * .8, -34); g.stroke(); } for (const q of [-1, 1]) for (const y of [-2, 14]) { g.beginPath(); g.moveTo(q * 63, y); g.lineTo(q * 46, y + 2); g.stroke(); }
  g.fillStyle = ac; g.beginPath(); g.ellipse(-13, 21, 18, 14, 0, 0, TAU); g.ellipse(13, 21, 18, 14, 0, 0, TAU); g.fill();
  if (e.zayif) { g.strokeStyle = '#3a2412'; g.lineWidth = 4; for (const q of [-26, 26]) { g.beginPath(); g.arc(q, -6, 10, .3, Math.PI - .3); g.stroke(); } g.fillStyle = '#7a2e2e'; g.beginPath(); g.ellipse(0, 34, 9, 12, 0, 0, TAU); g.fill(); }
  else { const bx = clamp((P.x - e.x) / 40, -4, 4), by = clamp((P.y - e.y) / 60, -5, 2); for (const q of [-26, 26]) { g.fillStyle = '#d8f3a0'; g.beginPath(); g.ellipse(q, -7, 13, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#10151c'; g.beginPath(); g.ellipse(q + bx, -7 + by, 4, 11, 0, 0, TAU); g.fill(); } g.strokeStyle = ko; g.lineWidth = 5; g.beginPath(); g.moveTo(-42, -26); g.lineTo(-16, -18); g.moveTo(42, -26); g.lineTo(16, -18); g.stroke(); }
  g.fillStyle = '#e5677a'; g.beginPath(); g.moveTo(-7, 11); g.lineTo(7, 11); g.lineTo(0, 19); g.fill(); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; for (const q of [-1, 1]) for (const d of [-5, 3, 11]) { g.beginPath(); g.moveTo(q * 26, 18 + d * .4); g.lineTo(q * 82, 12 + d * 1.5); g.stroke(); }
  g.restore();
}
function patiCiz(p) {
  if (p.s === 0) { const q = (T * 12 | 0) % 2; g.fillStyle = `rgba(255,77,77,${q ? .3 : .16})`; g.fillRect(p.x - 38, 0, 76, SEA); unlem(p.x, SEA - 130); return; }
  const y = lerp(SEA + 40, ust() - 6, p.u); g.fillStyle = '#f4a259'; g.beginPath(); g.roundRect(p.x - 30, y + 20, 60, SEA - y + 40, 26); g.fill(); g.fillStyle = '#d9772b'; for (let i = 0; i < 6; i++) g.fillRect(p.x - 30, y + 86 + i * 54, 60, 10);
  g.fillStyle = '#fff1dc'; g.beginPath(); g.ellipse(p.x, y + 28, 40, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#ff9aa2'; g.beginPath(); g.ellipse(p.x, y + 38, 14, 11, 0, 0, TAU); g.fill(); for (const q of [-23, -8, 8, 23]) { g.beginPath(); g.ellipse(p.x + q, y + 17 - (Math.abs(q) < 10 ? 6 : 0), 6, 7, 0, 0, TAU); g.fill(); }
}
function unlem(x, y) { g.fillStyle = '#ff4d4d'; g.beginPath(); g.roundRect(x - 4, y - 24, 8, 17, 3); g.fill(); g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); }
const simg = [false, true].map(al => { const c = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'); q.translate(48, 48); q.scale(2, 2); q.lineWidth = 9; q.strokeStyle = al ? '#e0a100' : '#9c5a24'; q.beginPath(); q.arc(0, 0, 13, 0, TAU); q.stroke(); q.lineWidth = 5.4; q.strokeStyle = al ? '#ffd84d' : '#c9813c'; q.beginPath(); q.arc(-.6, -.8, 13, 0, TAU); q.stroke(); q.fillStyle = al ? '#fffbe0' : '#f8e3bd'; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 10.6 + (i % 3) * 2.2; q.save(); q.translate(Math.cos(a) * r, Math.sin(a) * r); q.rotate(a * 3); q.beginPath(); q.ellipse(0, 0, 1.5, .8, 0, 0, TAU); q.fill(); q.restore(); } return c; });
function dusman(e) {
  const c = e.p > 0 ? AK : KUS[e.t], yon = Math.abs(e.vx) > 12 ? sgn(e.vx) : sgn(P.x - e.x);
  if (e.t === 'karga') { kus(e.x + (e.s === 1 ? rnd(-2, 2) : 0), e.y, clamp(e.vy / 500, -.8, .8), yon, e.fl, .92, c, e.s === 2); if (e.s === 1) unlem(e.x, e.y - 28); if (e.yuk) g.drawImage(simg[e.yuk - 1], e.x + yon * 30 - 15, e.y - 8, 30, 30); }
  else if (e.t === 'guvercin') kus(e.x, e.y, clamp(e.vy / 400, -.4, .4), yon, e.fl * 1.3, .72, c);
  else if (e.t === 'karabatak') { if (e.alt) { if (e.s === 0) { unlem(e.x, SEA - 22); g.strokeStyle = 'rgba(224,251,252,.8)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(e.x, SEA + 6, 16 + Math.sin(T * 14) * 6, 4, 0, 0, TAU); g.stroke(); } } else kus(e.x, e.y, Math.atan2(e.vy, Math.abs(e.vx) + 60), yon, 1.2, .95, c, true); }
  else if (e.t === 'dron') { if (e.s === 1) { g.strokeStyle = `rgba(255,77,77,${e.tm < .28 ? .9 : .45})`; g.lineWidth = e.tm < .28 ? 3 : 1.5; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(e.x, e.y + 13); g.lineTo(e.x + Math.cos(e.a) * 900, e.y + Math.sin(e.a) * 900); g.stroke(); g.setLineDash([]); } dronCiz(e.x, e.y, .95, e); }
  else if (e.t === 'sahin') { if (e.s === 0) { if (e.tm < .95) { g.fillStyle = `rgba(255,77,77,${e.tm < .34 ? .42 : .2})`; g.fillRect(0, e.y - 15, W, 30); unlem(e.k > 0 ? 28 + saf.l / S : W - 28 - saf.r / S, e.y + 8); } } else kus(e.x, e.y, 0, e.k, e.yorgun ? e.fl : 0, 1.12, c, !e.yorgun); }
  else if (e.t === 'tekne') { g.save(); g.translate(e.x, e.y); g.rotate(Math.sin(T * 2 + e.f) * .05); const y = sgn(e.vx), p = e.p > 0; g.scale(y, 1); g.fillStyle = p ? '#fff' : '#c1121f'; g.beginPath(); g.moveTo(-40, -12); g.lineTo(46, -16); g.lineTo(30, 10); g.lineTo(-32, 10); g.fill(); g.fillStyle = p ? '#fff' : '#fdf0d5'; g.fillRect(-38, -16, 80, 5); g.fillStyle = '#386641'; g.beginPath(); g.roundRect(-12, -38, 18, 24, 6); g.fill(); g.fillStyle = '#e0ac7e'; g.beginPath(); g.arc(-3, -45, 8, 0, TAU); g.fill(); g.fillStyle = '#bc6c25'; g.fillRect(-13, -51, 21, 4); g.fillRect(-9, -57, 13, 7); g.strokeStyle = '#6b4423'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(4, -28); g.lineTo(34, -62); g.stroke(); g.restore(); }
  else if (e.t === 'kral') {
    if (e.s === 2 && !e.h) { g.strokeStyle = 'rgba(255,77,77,.3)'; g.lineWidth = 60; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.x + Math.cos(e.a || 0) * 1100, e.y + Math.sin(e.a || 0) * 1100); g.stroke(); }
    g.fillStyle = '#7b2cbf'; g.beginPath(); g.moveTo(e.x - yon * 8, e.y - 22); g.quadraticCurveTo(e.x - yon * 78, e.y - 12 + Math.sin(T * 6) * 9, e.x - yon * 98, e.y + 30); g.lineTo(e.x - yon * 22, e.y + 24); g.fill(); kus(e.x, e.y, clamp(e.vy / 900, -.6, .6), yon, e.fl * .7, 2.25, c, e.h === 1 && e.s === 2);
    g.save(); g.translate(e.x + yon * 42, e.y - 38); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(-17, 6); g.lineTo(-19, -15); g.lineTo(-8, -4); g.lineTo(0, -20); g.lineTo(8, -4); g.lineTo(19, -15); g.lineTo(17, 6); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(0, -1, 3.4, 0, TAU); g.fill(); g.restore();
  } else if (e.t === 'amir') {
    if (e.lazer === 1) { g.fillStyle = `rgba(255,77,77,${(T * 14 | 0) % 2 ? .4 : .18})`; g.fillRect(e.x - 24, e.y, 48, SEA - e.y); } if (e.lazer === 2) { const z = 24 + Math.sin(T * 50) * 3; g.fillStyle = 'rgba(77,171,255,.5)'; g.fillRect(e.x - z, e.y, z * 2, SEA - e.y + 6); g.fillStyle = '#eaf6ff'; g.fillRect(e.x - z * .45, e.y, z * .9, SEA - e.y + 6); sac(e.x, SEA, 1, { c: ['#eaf6ff'], a: -1.57, sa: .8, v: [100, 300] }); }
    dronCiz(e.x, e.y, 2.25, e); g.fillStyle = '#14213d'; g.beginPath(); g.ellipse(e.x, e.y - 45, 34, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(e.x - 23, e.y - 66, 46, 22, 9); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(e.x, e.y - 56, 5, 0, TAU); g.fill();
  }
}
function mermiCiz(b) {
  g.save(); g.translate(b.x, b.y);
  if (b.k === 'tuy') { g.rotate(b.f); g.fillStyle = '#14141d'; g.strokeStyle = '#cdb4ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 15, 5, 0, 0, TAU); g.fill(); g.stroke(); }
  else if (b.k === 'ceza') { g.rotate(Math.sin(b.f) * .6); g.fillStyle = '#fff'; g.strokeStyle = '#e63946'; g.lineWidth = 2; g.beginPath(); g.rect(-13, -9, 26, 18); g.fill(); g.stroke(); g.fillStyle = '#e63946'; g.font = `900 9px ${YAZI}`; g.textAlign = 'center'; g.fillText('CEZA', 0, 3.2); }
  else if (b.k === 'kanca') { g.rotate(b.f); g.strokeStyle = '#f1f3f5'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -13); g.lineTo(0, 3); g.arc(-5, 3, 5, 0, Math.PI * .9); g.stroke(); g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(0, -13, 4, 0, TAU); g.fill(); }
  else { g.rotate(b.f); g.fillStyle = '#a0622d'; g.strokeStyle = '#ffe0b5'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, b.k === 'top' ? 14 : 8, 0, TAU); g.fill(); g.stroke(); }
  g.restore();
}

/* ------------------------------------------------------------ çizim: gösterge */
function metin(s, x, y, z, c, hiza = 'center', kal = 900) { g.font = `${kal} ${z}px ${YAZI}`; g.textAlign = hiza; g.lineJoin = 'round'; g.lineWidth = z * .22; g.strokeStyle = 'rgba(12,20,38,.78)'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); }
function kalp(x, y, s, d) { g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.moveTo(0, 7); g.bezierCurveTo(-13, -2, -7, -11, 0, -4.6); g.bezierCurveTo(7, -11, 13, -2, 0, 7); g.lineWidth = 3.4; g.strokeStyle = 'rgba(12,20,38,.78)'; g.stroke(); g.fillStyle = d ? '#ff4d6d' : 'rgba(255,255,255,.22)'; g.fill(); g.restore(); }
function gosterge() {
  const y = 24 + saf.t / S, x = 24 + saf.l / S;
  const ar = Math.min(24, 122 / P.max);
  for (let i = 0; i < P.max; i++) kalp(x + i * ar, y, 1.15 * ar / 24, i < P.hp);
  for (let i = 0; i < P.maxCh; i++) { const d = i < P.ch ? 1 : i === P.ch ? P.rt / P.rtMax : 0; g.fillStyle = 'rgba(12,20,38,.6)'; g.beginPath(); g.roundRect(x - 11 + i * 30, y + 17, 26, 8, 4); g.fill(); if (d > 0) { g.fillStyle = d === 1 ? '#ffd23f' : 'rgba(255,210,63,.5)'; g.beginPath(); g.roundRect(x - 9.5 + i * 30, y + 18.5, 23 * d, 5, 2.5); g.fill(); } }
  metin(skor.toLocaleString('tr-TR'), W / 2, y + 7, 25, '#fff'); metin(dalga + '. dalga', W / 2, y + 25, 13, '#ffe8a3', 'center', 800);
  if (!dokun) { const q = y + 44; g.fillStyle = 'rgba(12,20,38,.6)'; g.beginPath(); g.roundRect(x - 11, q - 8, 132, 12, 6); g.fill(); g.fillStyle = P.cig >= 1 ? ((T * 8 | 0) % 2 ? '#fff' : '#ff9f1c') : '#ff9f1c'; if (P.cig > .03) { g.beginPath(); g.roundRect(x - 9, q - 6, 128 * P.cig, 8, 4); g.fill(); } metin(P.cig >= 1 ? 'ÇIĞLIK HAZIR: L' : 'Çığlık', x - 10, q + 20, 12, '#ffe8a3', 'left', 800); damla(x - 4, q + 38, .8); metin('× ' + P.bomba, x + 8, q + 43, 15, '#fff', 'left'); }
  if (kombo > 1) { const q = Math.min(1, komboT / 2.8), b = x - 10, yy = y + (dokun ? 54 : 124); metin('×' + carp(), b, yy, 30, carp() > 3 ? '#ff9f1c' : '#ffd23f', 'left'); metin(kombo + ' kombo', b + 56, yy - 4, 13, '#fff', 'left', 800); g.fillStyle = 'rgba(12,20,38,.5)'; g.fillRect(b, yy + 8, 108, 4); g.fillStyle = '#ffd23f'; g.fillRect(b, yy + 8, 108 * q, 4); }
  if (patron) { const w = Math.min(340, W * .62), px = W / 2 - w / 2, py = y + 40; g.fillStyle = 'rgba(12,20,38,.75)'; g.beginPath(); g.roundRect(px - 3, py, w + 6, 15, 7); g.fill(); g.fillStyle = patron.zayif ? '#3ddc97' : '#ff4d4d'; g.beginPath(); g.roundRect(px, py + 3, Math.max(4, w * Math.max(0, patron.hp / patron.mhp)), 9, 4); g.fill(); metin(patron.ad, W / 2, py + 31, 14, '#fff'); }
  if (afis) { const a = Math.min(1, afis.t * 2, (2.4 - afis.t) * 5); g.globalAlpha = a; const z = Math.min(46, W * .085); metin(afis.a, W / 2, SEA * .42, z, '#ffd23f'); if (afis.b) metin(afis.b, W / 2, SEA * .42 + z * .72, 19, '#fff', 'center', 800); g.globalAlpha = 1; }
  if (dalga === 1 && st === 'play' && sure > 2.6 && sure < 14) { const s = sure < 6.4 ? (dokun ? 'Sol başparmağınla sürükle, uç' : 'WASD veya yön tuşları: uç') : sure < 10.2 ? (dokun ? 'DALIŞ: düşmana çarp, dalarken hasar almazsın' : 'Boşluk: dalış. Dalarken hasar almazsın') : (dokun ? 'Simit ye, bomban olsun' : 'Simit ye, K ile bombala'); metin(s, W / 2, SEA * .74, Math.min(19, W * .036), '#fff', 'center', 800); }
  if (dokun) {
    g.save(); g.scale(1 / S, 1 / S);
    if (cubuk.id >= 0) { g.fillStyle = 'rgba(255,255,255,.14)'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(cubuk.ox, cubuk.oy, 54, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.arc(cubuk.x, cubuk.y, 23, 0, TAU); g.fill(); }
    for (const b of dugmeler()) {
      const bas = T - (basili[b.k] ?? -9) < .14, hazir = b.k === 'dal' ? P.ch > 0 : b.k === 'bomba' ? P.bomba > 0 : P.cig >= 1;
      g.globalAlpha = hazir ? .95 : .5; g.fillStyle = bas ? '#fff' : b.k === 'dal' ? '#ffb703' : b.k === 'bomba' ? '#e9ecef' : hazir && (T * 6 | 0) % 2 ? '#ffd23f' : '#fb5607'; g.beginPath(); g.arc(b.x, b.y, b.r * (bas ? .93 : 1), 0, TAU); g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(12,20,38,.55)'; g.stroke();
      if (b.k === 'ciglik') { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(b.x, b.y, b.r + 4, -1.57, -1.57 + TAU * P.cig); g.stroke(); }
      g.fillStyle = '#14213d'; g.textAlign = 'center'; g.font = `900 ${b.k === 'dal' ? 17 : 12}px ${YAZI}`; g.fillText(b.k === 'dal' ? 'DALIŞ' : b.k === 'bomba' ? 'BOMBA' : 'ÇIĞLIK', b.x, b.y + (b.k === 'ciglik' ? 4 : b.k === 'dal' ? 1 : -1)); if (b.k !== 'ciglik') { g.font = `900 14px ${YAZI}`; g.fillText(b.k === 'dal' ? '●'.repeat(P.ch) : P.bomba, b.x, b.y + 17); }
    }
    g.globalAlpha = 1; g.restore();
  }
}
function damla(x, y, s) { g.fillStyle = '#fbfff1'; g.strokeStyle = 'rgba(12,20,38,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 11 * s); g.quadraticCurveTo(x + 9 * s, y + 2 * s, x, y + 7 * s); g.quadraticCurveTo(x - 9 * s, y + 2 * s, x, y - 11 * s); g.fill(); g.stroke(); }
function ciz() {
  const q = sakin ? 0 : sars; g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0); g.save(); if (q > .3) g.translate(rnd(-q, q) * .6, rnd(-q, q) * .6);
  arkaplan(); for (const p of PA) if (p.c === 'duman') { g.fillStyle = `rgba(90,98,110,${p.t / p.l * .34})`; g.beginPath(); g.arc(p.x, p.y, p.r * (2 - p.t / p.l), 0, TAU); g.fill(); }
  if (patron?.t === 'kedi') kediCiz(patron); vapur(); for (const p of PE) patiCiz(p);
  for (const i of IZ) { const a = i.t / i.l; if (i.k === 'golge') { g.globalAlpha = a * .35; kus(i.x, i.y, i.a, i.f, 0, 1, AK, true); } else if (i.k === 'ruzgar') { g.globalAlpha = a * .7; g.strokeStyle = '#bde0fe'; g.lineWidth = 3; g.beginPath(); g.arc(i.x, i.y, 10 + (1 - a) * 18, T * 9, T * 9 + 4.4); g.stroke(); } else { g.globalAlpha = a; g.strokeStyle = '#ffd23f'; g.lineWidth = 16 * a; g.beginPath(); g.arc(i.x, i.y, (1 - a) * Math.max(W, H), 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  for (const s of SI) { if (s.altin) { g.fillStyle = 'rgba(255,216,77,.3)'; g.beginPath(); g.arc(s.x, s.y, 25 + Math.sin(T * 8) * 3, 0, TAU); g.fill(); } g.save(); g.translate(s.x, s.y); g.rotate(s.f); g.drawImage(simg[+s.altin], -20, -20, 40, 40); g.restore(); }
  for (const e of E) if (e.t !== 'kedi') dusman(e);
  for (const a of AL) kus(a.x, a.y, clamp(a.vy / 600, -.6, .6), Math.abs(a.vx) > 20 ? sgn(a.vx) : P.face, a.fl, .62, KUS.marti, !!a.h);
  if (!(P.inv > 0 && !otomatik && P.dash <= 0 && !P.dead && (T * 16 | 0) % 2)) kus(P.x, P.y, P.ang, P.face, P.fl, 1, KUS.marti, P.dash > 0);
  for (const b of BO) damla(b.x, b.y, 1); for (const b of B) mermiCiz(b);
  dalgaCiz(SEA + 34, 5, 84, 1.2, 1, css(K[3], .9)); dalgaCiz(SEA + 62, 7, 120, 1, 1.4, css(K[4], .75));
  for (const p of PA) { if (p.c === 'duman') continue; g.globalAlpha = Math.min(1, p.t / p.l * 1.6); g.fillStyle = p.c; if (p.k) { g.save(); g.translate(p.x, p.y); g.rotate(p.f); g.beginPath(); g.ellipse(0, 0, p.r * 1.7, p.r * .55, 0, 0, TAU); g.fill(); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  for (const t of TX) { g.globalAlpha = Math.min(1, t.t / t.l * 2); metin(t.s, t.x, t.y, t.z, t.c); } g.globalAlpha = 1;
  if (parla > 0 && !sakin) { g.fillStyle = `rgba(255,255,255,${parla * .6})`; g.fillRect(-20, -20, W + 40, H + 40); }
  g.restore(); if (st !== 'menu') gosterge();
}

/* ------------------------------------------------------------ akış ve ekranlar */
const GUC = [
  { k: 'gaga', i: '🗡️', n: 'Çelik Gaga', d: 'Dalış hasarı +1', m: 6, f() { P.dmg++; } },
  { k: 'hak', i: '💨', n: 'Çifte Dalış', d: '+1 dalış hakkı', m: 3, f() { P.maxCh++; P.ch++; } },
  { k: 'kanat', i: '🕊️', n: 'Lodos Kanadı', d: 'Daha hızlı uç, dalış daha çabuk dolsun', m: 4, f() { P.spd *= 1.1; P.rtMax *= .84; } },
  { k: 'can', i: '❤️', n: 'Kalın Tüy', d: '+1 can ve 2 can iyileş', m: 4, f() { P.max++; P.hp = Math.min(P.max, P.hp + 3); } },
  { k: 'bomba', i: '💩', n: 'Bereketli Bağırsak', d: 'Her atışta +1 bomba, +2 depo', m: 4, f() { P.bombaN++; P.maxBomba += 2; P.bomba = P.maxBomba; } },
  { k: 'mik', i: '🧲', n: 'Susam Mıknatısı', d: 'Simitler sana doğru uçar', m: 3, f() { P.mik++; } },
  { k: 'suru', i: '🐦', n: 'Sürü Desteği', d: 'Yanında savaşan bir martı', m: 4, f() { AL.push({ x: P.x, y: P.y, vx: 0, vy: 0, fl: 0, tm: 1 }); AL.forEach((a, i) => { a.i = i; }); } },
  { k: 'cig', i: '📣', n: 'Gür Çığlık', d: 'Çığlık daha hızlı dolar, daha sert vurur', m: 3, f() { P.cigK *= 1.35; P.cigD += 4; } },
  { k: 'iz', i: '🌪️', n: 'Fırtına İzi', d: 'Dalışın arkasında can yakan rüzgâr kalır', m: 3, f() { P.iz++; } },
  { k: 'zincir', i: '⛓️', n: 'Zincirleme', d: 'Dalışla düşürdüğün her düşman dalış hakkını geri verir', m: 1, f() { P.zincir = 1; } },
  { k: 'krit', i: '🎯', n: 'Keskin Göz', d: '%15 ihtimalle üç kat hasar', m: 4, f() { P.krit += .15; } },
  { k: 'obur', i: '🥯', n: 'Obur', d: 'Altı yerine dört simitte bir can', m: 1, f() { P.obur = 4; } },
];
const goster = (...a) => ['menu', 'kart', 'dur', 'bitti'].forEach(k => { $(k).hidden = !a.includes(k); });
function kartAc() {
  st = 'up'; ara = 0; cubuk = { id: -1 }; kartT = performance.now(); ses('kart');
  const h = GUC.filter(u => (P.sv[u.k] || 0) < u.m), sec = []; while (sec.length < 3 && h.length) sec.push(h.splice(R() * h.length | 0, 1)[0]);
  const k = $('kartlar'); k.textContent = '';
  sec.forEach((u, i) => {
    const b = document.createElement('button'); b.className = 'bilet'; b.type = 'button';
    for (const [c, s] of [['ikon', u.i], ['ad', u.n], ['ne', u.d], ['sev', P.sv[u.k] ? `Seviye ${P.sv[u.k] + 1}` : 'Yeni']]) { const e = document.createElement('span'); e.className = c; e.textContent = s; b.append(e); }
    b.onclick = () => { if (st !== 'up' || performance.now() - kartT < 350) return; P.sv[u.k] = (P.sv[u.k] || 0) + 1; u.f(); st = 'play'; goster(); P.inv = 1; dalgaBaslat(); son = performance.now(); };
    b.style.setProperty('--i', i); k.append(b);
  });
  $('kart-baslik').textContent = `${dalga}. dalga temizlendi`; goster('kart');
}
async function basla() {
  sesAc(); sifirla(); otomatik = false; st = 'play'; goster(); $('ust').hidden = false; bilet = null; tod = 0; dalgaBaslat(); son = performance.now(); document.activeElement?.blur();
  try { const r = await fetch('/api/basla', { method: 'POST' }); if (r.ok) bilet = (await r.json()).bilet; } catch { /* çevrimdışı da oynanır */ }
}
function duraklat() { if (st !== 'play' || P.dead) return; st = 'dur'; cubuk = { id: -1 }; goster('dur'); $('devam').focus({ preventScroll: true }); }
function surdur() { if (st !== 'dur') return; st = 'play'; goster(); son = performance.now(); sesAc(); }
function menuye() { sifirla(); otomatik = true; st = 'menu'; dalgaBaslat(); goster('menu'); $('ust').hidden = false; rekorYaz(); tabloGetir(); }
function bitir() {
  if (st !== 'play') return;
  st = 'bitti'; cubuk = { id: -1 }; const r = +(depo.al('rekor') || 0), yeni = skor > r; if (yeni) depo.koy('rekor', skor);
  $('son-skor').textContent = skor.toLocaleString('tr-TR'); $('son-ozet').textContent = `${dalga}. dalga · ${oldurulen} rakip · ${yenen} simit · en uzun kombo ${enKombo}`;
  $('rekor').textContent = yeni && r ? 'Yeni rekorun!' : yeni ? 'İlk rekorun!' : `Rekorun ${r.toLocaleString('tr-TR')}`; $('ad').value = depo.al('ad') || ''; $('kaydet').disabled = false; $('kaydet-not').textContent = ''; $('kayit').hidden = !bilet || skor < 100; goster('bitti'); tabloGetir();
}
async function kaydet(ev) {
  ev.preventDefault(); const ad = $('ad').value.trim(); if (ad.length < 2) { $('kaydet-not').textContent = 'En az iki harf yaz.'; return; }
  $('kaydet').disabled = true; depo.koy('ad', ad);
  try {
    const r = await fetch('/api/skor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bilet, ad, skor, dalga }) }), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.hata || 'Kaydedilemedi.'); bilet = null; $('kayit').hidden = true; $('rekor').textContent = d.sira ? `Tabloda ${d.sira}. sıradasın` : 'Skorun kaydedildi'; tabloGetir();
  } catch (x) { $('kaydet-not').textContent = x instanceof TypeError ? 'Sunucuya ulaşılamadı, tekrar dene.' : x.message; $('kaydet').disabled = false; }
}
async function tabloGetir() {
  let l = null; try { const r = await fetch('/api/skor'); if (r.ok) l = (await r.json()).tablo; } catch { /* tablo olmadan da oynanır */ }
  for (const o of document.querySelectorAll('.tablo')) { o.textContent = ''; o.parentElement.hidden = !l?.length; (l || []).slice(0, 8).forEach(k => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = k.ad; b.textContent = k.skor.toLocaleString('tr-TR'); li.append(a, b); o.append(li); }); }
}
function rekorYaz() { const r = +(depo.al('rekor') || 0); $('menu-rekor').textContent = r ? `Rekorun ${r.toLocaleString('tr-TR')}` : ''; }
function sesDegis() { A.ac = !A.ac; depo.koy('ses', A.ac ? '1' : '0'); sesAc(); if (A.m) A.m.gain.value = A.ac ? .8 : 0; sesDugme(); }
function sesDugme() { $('b-ses').textContent = A.ac ? '🔊' : '🔇'; $('b-ses').setAttribute('aria-label', A.ac ? 'Sesi kapat' : 'Sesi aç'); }
$('basla').onclick = basla; $('tekrar').onclick = basla; $('devam').onclick = surdur; $('vazgec').onclick = menuye; $('eve').onclick = menuye; $('b-ses').onclick = sesDegis; $('b-dur').onclick = () => st === 'dur' ? surdur() : duraklat(); $('kayit').onsubmit = kaydet;
$('paylas').onclick = async () => { const text = `Simit Savaşları'nda ${skor.toLocaleString('tr-TR')} puan yaptım, ${dalga}. dalgaya çıktım. Geçebilir misin?`; try { if (navigator.share) await navigator.share({ text, url: location.origin }); else { await navigator.clipboard.writeText(`${text} ${location.origin}`); $('paylas').textContent = 'Kopyalandı'; } } catch { /* vazgeçildi */ } };
$('nasil').textContent = dokun ? 'Sol başparmak uçar, sağ başparmak dalar. Simit yedikçe bomban, kapıştıkça çığlığın dolar.' : 'WASD uçar, Boşluk dalar, K bombalar, L çığlık atar. Fareyle tıkladığın yere de dalabilirsin.';
document.addEventListener('visibilitychange', () => { if (document.hidden) { duraklat(); A.c?.suspend().catch(() => {}); } else if (A.c) A.c.resume().catch(() => {}); });
addEventListener('blur', () => { for (const k in tus) tus[k] = false; }); addEventListener('resize', boyutla); addEventListener('orientationchange', () => setTimeout(boyutla, 250));

let son = 0;
function kare(t) {
  requestAnimationFrame(kare);
  let dt = Math.min((t - son) / 1000, .05); son = t; if (!(dt > 0)) return;
  $('b-dur').hidden = st !== 'play' && st !== 'dur';
  if (st !== 'dur') T += dt;
  sars *= Math.exp(-dt * 9); parla = Math.max(0, parla - dt * 1.6);
  if (st === 'play' || st === 'menu') { if (dur > 0) dur -= dt; else { if (agir > 0) { agir -= dt; dt *= .35; } for (let k = dt; k > 1e-5; k -= 1 / 60) { guncelle(Math.min(k, 1 / 60)); if (st === 'up') break; } } }
  muzik(); ciz();
}
boyutla(); sesDugme(); menuye(); requestAnimationFrame(kare);
// Yalnız yerel denemede: sınama betiği durumu okuyup hızlandırabilsin.
if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__s = { P, oku: () => ({ st, dalga, skor, hp: P.hp, E: E.map(e => e.t), B: B.length, SI: SI.length, PA: PA.length, W, H, S, patron: patron?.hp, sure }), bot: v => { otomatik = v; }, git: n => { E.length = 0; kuyruk = []; dalga = n - 1; patron = null; st = 'play'; goster(); dalgaBaslat(); }, adim: (n, dt = 1 / 60) => { for (let i = 0; i < n && (st === 'play' || st === 'menu'); i++) { T += dt; guncelle(dt); } }, ol: () => { otomatik = false; P.inv = 0; P.dash = 0; P.hp = 1; canYak(0); }, guc: i => GUC[i].f(), dogur };
})();

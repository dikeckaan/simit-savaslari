import { MODLAR, dalgaPlani, canHesapla, hedefSec, rekorOku, simitAtisi, miknatisMenzili } from './denge.js';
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
const yerel = location.protocol === 'file:' || location.hostname === 'appassets.androidplatform.net';
const manzara = new Image();
manzara.src = 'istanbul.webp';
let modAdi = depo.al('mod') === 'klasik' ? 'klasik' : 'rahat', mod = MODLAR[modAdi];
let plan, atisNo, ilkRakip, ilkSimit = 0, tamam = false, oturum = 0;
const rekorAnahtari = () => mod.yardim ? 'rahat_rekor' : 'rekor';
const rekor = () => rekorOku(depo.al(rekorAnahtari()));
if (!g.roundRect) g.roundRect = g.rect;
const YAZI = 'ui-rounded,"SF Pro Rounded","Nunito","Segoe UI",system-ui,sans-serif';

/* ------------------------------------------------------------ görünüm */
let vw = 0, vh = 0, dpr = 1, S = 1, W = 900, H = 560, SEA = 440, FX = 450, FL = 500, saf = { t: 0, r: 0, b: 0, l: 0 };
function boyutla() {
  const eskiW = W, eskiSea = SEA, eskiUst = ust();
  vw = innerWidth; vh = innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
  S = Math.min(vw / 640, vh / 600); W = vw / S; H = vh / S;
  const dik = vh > vw;
  SEA = H - (dik ? 215 : 108); FX = W * .5; FL = Math.min(W * .61, 480);
  const c = getComputedStyle($('safe'));
  saf = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 };
  if (['play', 'dur', 'up', 'bitti'].includes(st) && P.x !== undefined) {
    const sx = W / eskiW, sy = (SEA - ust()) / (eskiSea - eskiUst);
    for (const liste of [[P], E, B, SI, BO, PA, TX, AL, IZ, PE]) {
      for (const nesne of liste) {
        nesne.x *= sx;
        if (nesne.y != null) nesne.y = ust() + (nesne.y - eskiUst) * sy;
      }
    }
    girisBirak();
    if (eskiW !== W && Math.abs(sx - 1) > .25) duraklat();
  }
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  if (st === 'dur' || st === 'up' || st === 'bitti') ciz();
}
const ust = () => Math.max(68, (saf.t + (vh < 510 ? 68 : 92)) / S);

/* ------------------------------------------------------------ ses */
const A = { c: null, m: null, mz: null, nb: null, ac: depo.al('ses') !== '0', next: 0, adim: 0, son: {} };
function sesAc() {
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return;
  if (!A.c) {
    A.c = new C();
    const k = A.c.createDynamicsCompressor(); k.connect(A.c.destination);
    A.m = A.c.createGain(); A.m.gain.value = A.ac ? .8 : 0; A.m.connect(k);
    A.mz = A.c.createGain(); A.mz.gain.value = .42; A.mz.connect(A.m); A.fx=A.c.createGain(); A.fx.connect(A.m); Simit.volume();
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
  let e = zarf(t, d, v, out || A.fx);
  if (alcak) { const f = A.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = alcak; f.connect(e); e = f; }
  o.connect(e); o.start(t); o.stop(t + d + .02);
}
function hisirti(t, d, f0, f1, q, v, out) {
  const s = A.c.createBufferSource(); s.buffer = A.nb; s.loop = true;
  const b = A.c.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = q;
  b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d);
  s.connect(b); b.connect(zarf(t, d, v, out || A.fx)); s.start(t, R() * .5); s.stop(t + d + .02);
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
const KOK = [0, 0, 0, 0, 0, 0, 0, 0, 0, -2, -4, -5];
const hz = n => 440 * 2 ** ((n - 69) / 12);
// Her satır bir ölçü. Noktalar sus, sayılar kök notaya göre yarım ses.
const eserler = [
  null,
  [120,62,'square',EZGI,KOK,[0,8],[0,3,6,8,11,14]],
  [108,60,'triangle',['0..37..5.3..a.7.','c..a..73..5.3...','5.7..ac..a7..3..','a.7.5..3..0...3.'],[0,-2,5,3],[0,6,10],[0,3,7,10,14]],
  [84,65,'sine',['0.4.7.c..7..','9..7..4..2..','5.9.c.e..c..','7..4.2..0...'],[0,-3,5,-5],[0],[0,4,8]],
  [132,57,'sawtooth',['0.7.c.7.3.7.c.7.','0.8.c.8.5.8.c.8.','3.7.a.7.3.7.f.7.','2.5.a.5.7..5..2.'],[0,-4,3,-2],[0,4,8,12],[2,6,10,14]],
  [142,55,'square',['0..0.7..8.7.3.1.','0..37..8..c.8.7.','a.8.7..3.5.3..1.','7.7.8.7.3..1.0..'],[0,0,-2,1],[0,3,8,11,14],[0,2,4,6,8,10,12,14]],
  [92,62,'triangle',['0...2.4.7...9...','c...9.7.4.......','2...4.7.9...c.9.','7.....4.2...0...'],[0,-3,5,7],[0,10],[0,6,10]]
];
Simit.volume=()=>{
  if(!A.c)return;
  A.mz.gain.setTargetAtTime(Simit.music*.0075,A.c.currentTime,.022);
  A.fx.gain.setTargetAtTime(Simit.fx/100,A.c.currentTime,.022);
};
function muzik(preview=0) {
  if(!A.c||A.c.state!=='running'||!A.ac||(!preview&&st!=='play'&&st!=='arena'))return;
  const arena=st==='arena', fast=!preview&&(arena?Simit.finale:!!patron);
  const id=preview||Simit.track||(arena?({raid:5,school:6,ranked:4,royale:5,duel:2}[Simit.kind]||1+Simit.map):patron?5:[1,2,3,4,6][Math.max(0,dalga-1)%5]);
  const [tempo,root,wave,bars,bass,kick,beat]=eserler[id]||eserler[1];
  const c=A.c.currentTime,step=15/(tempo+(fast?12:0)),len=bars[0].length;
  if(A.song!==id){A.song=id;A.adim=0;A.next=c+.03}
  if(A.next<c)A.next=c+.035;
  while(A.next<c+.14){
    const t=A.next,i=A.adim%len,bar=Math.floor(A.adim/len),o=bar%bars.length,out=A.mz;
    if(kick.includes(i))ton(t,145,49,.16,id===6?.27:.6,'sine',out);
    if(i%4===2)hisirti(t,.04,5200,3300,2,id===3||id===6?.09:.25,out);
    if((i===4||i===12)&&id!==6)hisirti(t,.093,1750,950,1,.29,out);
    if(fast&&i%2)hisirti(t,.025,6400,3800,3,.14,out);
    if(beat.includes(i)){
      const f=hz(root-24+bass[o]+(i>5&&i%3===0?12:0));
      ton(t,f,f,step*1.8,.34,'triangle',out,680);
    }
    const n=bars[o][i];
    if(n&&n!=='.'){
      const f=hz(root+parseInt(n,16));
      ton(t,f*(id===1?.97:1),f,step*(id===3?4:id===6?3:1.75),wave==='triangle'||wave==='sine'?.29:.16,wave,out,id===4?1150:1700);
      if(id===3||id===6||bar%8>=4)ton(t+step*1.5,f*1.5,f*1.5,step*2,.066,'sine',out);
    }
    A.adim++;A.next+=step;
  }
}
Simit.stopPreview=()=>{clearInterval(A.preview);clearTimeout(A.previewEnd)};
Simit.preview=id=>{
  Simit.stopPreview();A.song=0;muzik(id);
  A.preview=setInterval(()=>muzik(id),60);A.previewEnd=setTimeout(Simit.stopPreview,5500);
};
/* ------------------------------------------------------------ durum */
let st = 'menu', T = 0, cam = 0, tod = 0, dalga = 0, skor = 0, kombo = 0, komboT = 0, enKombo = 0;
let sars = 0, dur = 0, agir = 0, parla = 0, kuyruk = [], dogT = 0, ara = 0, afis = null, patron = null;
let atisT = 1, yenen = 0, oldurulen = 0, sure = 0, bilet = null, kartT = 0;
let E = [], B = [], SI = [], BO = [], PA = [], TX = [], AL = [], IZ = [], PE = [];
const P = { hit: new Set(), sv: {} }, inp = { x: 0, y: 0 };
const ayikla = a => { let j = 0; for (let i = 0; i < a.length; i++) if (!a[i].dead) a[j++] = a[i]; a.length = j; };
const uzak = (a, b) => hyp(a.x - b.x, a.y - b.y), carp = () => 1 + Math.min(7, kombo / 5 | 0);

function sifirla() {
  Object.assign(P, { x: W * .43, y: SEA * .5, vx: 0, vy: 0, face: 1, hp: mod.can, max: mod.can, inv: 2.6, dash: 0, dx: 1, dy: 0, ch: mod.hak, maxCh: mod.hak, rt: 0, rtMax: mod.dolum, dalisAdet: 0,
    bomba: 3, maxBomba: 6, bombaN: 1, dmg: mod.hasar, spd: 335, mik: 0, cig: 0, cigK: 1, cigD: 6, krit: 0, iz: 0, zincir: 0, obur: mod.iyilesme, fl: 0, ang: 0, dead: false, sv: {} });
  P.hit.clear(); E = []; B = []; SI = []; BO = []; PA = []; TX = []; AL = []; IZ = []; PE = [];
  dalga = 0; skor = 0; kombo = 0; komboT = 0; enKombo = 0; sars = dur = agir = parla = 0; kuyruk = []; patron = null; afis = null;
  yenen = 0; oldurulen = 0; sure = T = cam = 0; atisNo = 1; atisT = .45; girisBirak();
}
function yaz(x, y, s, c = '#fff', z = 18, l = .9) { if (TX.length > 36) TX.shift(); TX.push({ x: clamp(x, 40, W - 40), y, s: String(s), c, z, t: l, l }); }
function sac(x, y, n, o) {
  for (let i = 0; i < n && PA.length < 340; i++) {
    const a = o.a === undefined ? rnd(0, TAU) : o.a + rnd(-1, 1) * (o.sa ?? .5), v = rnd(o.v?.[0] ?? 40, o.v?.[1] ?? 220), l = rnd(o.l?.[0] ?? .3, o.l?.[1] ?? .8);
    PA.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g ?? 0, c: pick(o.c), r: rnd(o.r?.[0] ?? 2, o.r?.[1] ?? 5), t: l, l, k: o.k || 0, f: rnd(0, TAU), w: rnd(-6, 6) });
  }
}

/* ------------------------------------------------------------ oyuncu hamleleri */
function kilit(yon = inp, menzil = mod.menzil) {
  return hedefSec(P, E, { w: W, deniz: SEA }, yon, menzil);
}
function dal(tx, ty, hedef) {
  if (P.dead || P.dash > 0) return;
  if (P.ch < 1) { ses('bos'); return; }
  let dx = inp.x, dy = inp.y;
  if (tx !== undefined) { dx = tx - P.x; dy = ty - P.y; }
  const en = hedef || kilit({ x: dx, y: dy });
  if (en) { dx = en.x - P.x; dy = en.y - P.y; }
  const m = hyp(dx, dy);
  if (m < .2) { dx = P.face; dy = 0; } else { dx /= m; dy /= m; }
  // Yakın hedefi geçip ekran kenarına fırlama.
  const mesafe = en ? clamp(uzak(en, P) + 26, 82, mod.menzil) : mod.menzil;
  P.dx = dx; P.dy = dy; if (Math.abs(dx) > .05) P.face = sgn(dx);
  P.dalisAdet++; P.dash = mesafe / 1250; P.ch--; P.hit.clear(); ses('dalis');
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
function kombola() { kombo++; komboT = mod.kombo; enKombo = Math.max(enKombo, kombo); if (kombo % 10 === 0) yaz(P.x, P.y - 52, kombo + ' KOMBO!', '#ff9f1c', 26, 1.1); }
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
  P.hp--; P.inv = mod.dokunulmaz; if (kombo > 9) yaz(P.x, P.y - 50, 'Kombo bitti', '#ff8fa3', 18); kombo = 0;
  P.vx = sgn(P.x - fx) * 420; P.vy = -160; sars = 14; dur = sakin ? 0 : .07; ses('aci');
  sac(P.x, P.y, 12, { c: ['#fff', '#b9c6d0'], k: 1, g: 120, v: [60, 260], r: [3, 7], l: [.5, 1.1] });
  if (!sakin) { if (yerel) yerelMesaj('vurus'); else navigator.vibrate?.(35); }
  if (P.hp <= 0) { P.dead = true; agir = 1.2; sars = 22; setTimeout(bitir, 1300); }
}

/* ------------------------------------------------------------ düşmanlar */
const TUR = {
  karga: { hp: 2, r: 19, p: 100 }, guvercin: { hp: 1, r: 15, p: 60 }, karabatak: { hp: 3, r: 19, p: 150 }, dron: { hp: 5, r: 22, p: 200 },
  sahin: { hp: 4, r: 21, p: 250 }, tekne: { hp: 8, r: 32, p: 300 },
  kral: { hp: 64, r: 44, p: 3000, ad: 'KARGA KRAL' }, kedi: { hp: 95, r: 58, p: 5000, ad: 'VAPUR KEDİSİ' }, amir: { hp: 135, r: 52, p: 8000, ad: 'BAŞ ZABITA' },
};
function dogur(t, o) {
  const d = TUR[t], k = R() < .5 ? -1 : 1;
  const e = { t, ad: d.ad, hp: canHesapla(d.hp, dalga, d.ad, mod), r: d.r, pts: d.p, x: k < 0 ? -46 : W + 46, y: rnd(ust() + 40, SEA - 150), vx: 0, vy: 0, k: -k, s: 0,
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
      if (!e.takip) for (const q of SI) { const d = uzak(q, e); if (d < bd && !q.dead) { bd = d; h = q; } }
      if (h) {
        yonel(e, h.x, h.y, 215 * e.hiz, dt, 4);
        if (bd < 27) { h.dead = true; e.yuk = h.altin ? 2 : 1; e.kac = sgn(e.x - W / 2); yaz(e.x, e.y - 26, 'Gak!', '#cdb4ff', 16); }
      } else {
        yonel(e, P.x + Math.cos(e.f + T * .7) * 190, P.y - 60 + Math.sin(e.f * 2 + T) * 80, 195 * e.hiz, dt, 3);
        if (e.tm <= 0 && uzak(e, P) < 340) { e.s = 1; e.tm = .76; }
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
      if (e.tm <= 0) { e.s = 1; e.alt = false; e.yorgun = e.gec % 3 === 2; e.vx = e.k * (e.yorgun ? 300 : 850); ses('dalis'); }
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
function afisKoy(a, b) { afis = { a, b, t: 2.4 }; }
function dalgaBaslat() {
  dalga++; ara = 0; dogT = dalga === 1 ? 1.6 : 1.1;
  plan = dalgaPlani(dalga, mod);
  kuyruk = [...plan.sira]; ilkRakip = oldurulen; ilkSimit = yenen; tamam = false;
  P.inv = Math.max(P.inv, 2); P.ch = P.maxCh; P.rt = 0;
  if (plan.patron) afisKoy(TUR[plan.patron].ad, 'Patron geliyor!');
  else if (dalga > 1) afisKoy(dalga + '. DALGA', {
    2: 'Suyun altına dikkat', 3: 'Zabıta dronları havada', 4: 'Kırmızı çizgiden kaç', 6: 'Balıkçılar olta atıyor',
  }[dalga] || '');
}
function dalgalar(dt) {
  if (P.dead) return;
  if (plan.hedef && oldurulen > ilkRakip && yenen - ilkSimit >= plan.hedef) {
    for (const a of AL) a.h = null;
    kuyruk.length = E.length = 0;
  }
  if (!kuyruk.length && !E.length) {
    if (!tamam) {
      tamam = true;
      B.length = BO.length = PE.length = 0;
      P.inv = 4;
    }
    ara += dt;
    if (ara > (plan.patron ? 2.5 : .75)) {
      const once = P.hp;
      P.hp = Math.min(P.max, P.hp + mod.geriAl);
      kartAc(P.hp - once);
    }
    return;
  }
  if ((dogT -= dt) > 0 || !kuyruk.length || E.length >= plan.sinir) return;
  const t = kuyruk.shift();
  if (t === 'guvercin') {
    const k = R() < .5 ? 1 : -1, y = rnd(ust() + 50, SEA - 140);
    const adet = Math.min(plan.sinir - E.length, dalga === 1 ? 1 : 2 + Math.floor(dalga / 5));
    for (let i = 0; i < adet; i++) dogur(t, { k, x: k > 0 ? -50 - i * 42 : W + 50 + i * 42, y: y + (i % 2) * 34, f: i * .6 });
  } else {
    // Son karga simitle kaçmaz. Oyuncu dalış veya simit hedefini öğrenir.
    dogur(t, { takip: t === 'karga' && !kuyruk.length });
  }
  dogT = Math.max(.9, (mod.yardim ? 1.8 : 1.55) - dalga * .055);
}
function simitKoy(x, y, vx, vy, altin) { if (SI.length < 26) SI.push({ x, y, vx, vy, f: rnd(0, TAU), w: rnd(-4, 4), altin: !!altin, yas: 0 }); }
const YOLCU = Array.from({ length: 8 }, (_, i) => ({ x: -150 + i * 41, t: 0, c: ['#e76f51', '#2a9d8f', '#e9c46a', '#8338ec', '#ef476f', '#118ab2', '#f78c6b', '#06d6a0'][i], s: ['#f2c9a1', '#d9a066', '#f6d7b8', '#b97a4b'][i % 4] }));

/* ------------------------------------------------------------ güncelleme */
function guncelle(dt) {
  cam += 70 * dt; sure += dt;
  FX = W * .5 + Math.sin(sure * .21) * (W - FL) * .42;
  const hedef = (dalga - 1) * .5; tod += (hedef - tod) * Math.min(1, dt * .5); if (tod < 0) tod = 0;
  girdi(); if (st !== 'play') return;
  if (komboT > 0 && (komboT -= dt) <= 0) kombo = 0;
  if (afis && (afis.t -= dt) <= 0) afis = null;
  oyuncu(dt); dalgalar(dt); if (st !== 'play') return;
  // vapurdan simit
  if (!tamam && (atisT -= dt) <= 0) {
    atisT = mod.yardim ? rnd(1.6, 2.25) : rnd(1.8, 2.5);
    const k = FL / 540, y = pick(YOLCU), x = FX + y.x * k, bas = SEA - 92 * k;
    y.t = .5;
    const { vx, vy } = simitAtisi(x, bas, ust(), W, atisNo++);
    simitKoy(x, bas, vx, vy, R() < .045);
  }
  for (const y of YOLCU) if (y.t > 0) y.t -= dt;
  for (const s of SI) {
    s.yas += dt; s.vy += 420 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.f += s.w * dt;
    if (s.x < 16 || s.x > W - 16) { s.vx *= -1; s.x = clamp(s.x, 16, W - 16); }
    const d = uzak(s, P);
    if (d < miknatisMenzili(P.mik) && !P.dead && s.yas > .12) {
      yonel(s, P.x, P.y, 620, dt, 16);
    }
    if (d < mod.tut && !P.dead && (!tamam || plan.patron) && s.yas > .12) {
      s.dead = true; yenen++; kombola(); const p = (s.altin ? 500 : 50) * carp(); skor += p; yaz(s.x, s.y - 10, '+' + p, '#ffcf70', 17, .7);
      P.bomba = Math.min(P.maxBomba, P.bomba + 1); P.cig = s.altin ? 1 : Math.min(1, P.cig + .07 * P.cigK);
      sac(s.x, s.y, 7, { c: ['#f6d7a7', '#c98b4b', '#fff3d6'], v: [30, 160], g: 300, r: [1.5, 3] }); ses(s.altin ? 'altin' : 'simit');
      if (s.altin || yenen % P.obur === 0) { if (P.hp < P.max) { P.hp++; yaz(P.x, P.y - 40, '+1 can', '#ff8fa3', 20); } }
    } else if (s.y > SEA + 6 && s.vy > 0) { s.dead = true; sac(s.x, SEA, 6, { c: ['#e0fbfc'], a: -1.57, sa: .6, v: [60, 180], g: 700 }); }
  }
  tehditler(dt * mod.hiz);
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
function tehditler(dt) {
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
}
function oyuncu(dt) {
  if (P.dead) { P.vy += 700 * dt; P.x += P.vx * dt; P.y += P.vy * dt; P.ang += dt * 7; if (P.y > SEA && !P.bat) { P.bat = 1; sac(P.x, SEA, 20, { c: ['#e0fbfc'], a: -1.57, sa: .6, v: [100, 380], g: 800 }); } return; }
  P.bat = 0; P.inv -= dt; P.fl += dt * (9 + hyp(P.vx, P.vy) * .014);
  if (P.ch < P.maxCh && (P.rt += dt) >= P.rtMax) { P.rt = 0; P.ch++; }
  if (P.dash > 0) {
    const yol = Math.min(P.dash, dt) * 1250; P.dash -= dt; P.x += P.dx * yol; P.y += P.dy * yol;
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
    if (P.dash <= 0 && P.inv < .33) { P.inv = .33; P.vx = P.dx * 175; P.vy = P.dy * 175; }
  } else {
    const q = 1 - Math.exp(-dt * (dokun ? 16 : 11));
    P.vx += (inp.x * P.spd - P.vx) * q; P.vy += (inp.y * P.spd - P.vy) * q;
    P.x += P.vx * dt; P.y += (P.vy + Math.sin(T * 3) * 7) * dt;
    if (Math.abs(inp.x) > .15) P.face = sgn(inp.x);
  }
  P.x = clamp(P.x, 26 + saf.l / S, W - 26 - saf.r / S); P.y = clamp(P.y, ust(), SEA - 14);
  const ha = P.dash > 0 ? Math.atan2(P.dy, Math.abs(P.dx)) : clamp(P.vy / P.spd, -1, 1) * .5; P.ang += (ha - P.ang) * Math.min(1, dt * (P.dash > 0 ? 40 : 10));
}
/* ------------------------------------------------------------ girdi */
const tus = {}, basili = new Map();
let dokun = yerel || matchMedia('(pointer:coarse)').matches, cubuk = null, pedOnce = [];
function girisBirak() {
  cubuk = null; inp.x = inp.y = 0;
  for (const k in tus) tus[k] = false;
  for (const b of basili.values()) b.classList.remove('basilan');
  basili.clear();
}
function girdi(actions=true) {
  let x = Number(!!(tus.KeyD || tus.ArrowRight)) - Number(!!(tus.KeyA || tus.ArrowLeft));
  let y = Number(!!(tus.KeyS || tus.ArrowDown)) - Number(!!(tus.KeyW || tus.ArrowUp));
  if (cubuk) { x = (cubuk.x - cubuk.ox) / (st==="arena"?28:34); y = (cubuk.y - cubuk.oy) / (st==="arena"?28:34); }
  const p = navigator.getGamepads && [...navigator.getGamepads()].find(Boolean);
  if (p && hyp(p.axes[0], p.axes[1]) > .2) { x = p.axes[0]; y = p.axes[1]; }
  const m = hyp(x, y);
  inp.x = m < .12 ? 0 : x / Math.max(m, 1); inp.y = m < .12 ? 0 : y / Math.max(m, 1);
  if (p && actions) {
    const b = p.buttons.map(q => q.pressed), yeni = i => b[i] && !pedOnce[i];
    if(st==="arena"){const d=yeni(0),w=yeni(1);pedOnce=b;if(d)iskele.act("dash");if(w)iskele.act("wind");return;}
    if (yeni(0)) dal(); if (yeni(1) || yeni(2)) bombala(); if (yeni(3)) ciglik(); if (yeni(9)) duraklat(); pedOnce = b;
  }
}
function tut(e) {
  e.preventDefault(); sesAc();
  try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* yakalama desteklenmiyor */ }
}
function eylem(id, f) {
  const b = $(id);
  b.onpointerdown = e => {
    if (st !== 'play') return;
    tut(e); basili.set(e.pointerId, b); b.classList.add('basilan'); f();
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
    basili.delete(e.pointerId);
    if (![...basili.values()].includes(b)) b.classList.remove('basilan');
  };
  b.onclick = e => { if (e.detail === 0 && st === 'play') f(); };
}
eylem('b-dal', () => {girdi(false);dal()});
eylem('b-bomba', bombala); eylem('b-ciglik', ciglik);
cv.onpointerdown = e => {
  if (st !== 'play' && (st !== 'arena' || $('mac').hidden)) return;
  tut(e);
  if (e.pointerType === 'mouse') {
    dokun = false;
    if(st==='arena')return iskele.act(e.button===2?'wind':'dash');
    if (e.button === 2) bombala(); else dal(e.clientX / S, e.clientY / S);
    return;
  }
  dokun = true;
  if (cubuk) return;
  cubuk = { id:e.pointerId, ox:e.clientX, oy:e.clientY, x:e.clientX, y:e.clientY, bas:T };
};
cv.onpointermove = e => {
  if (e.pointerId !== cubuk?.id) return;
  cubuk.x = e.clientX; cubuk.y = e.clientY;
  const dx = cubuk.x - cubuk.ox, dy = cubuk.y - cubuk.oy, m = hyp(dx, dy);
  if (m > 6) cubuk.surukle = true;
  const radius=st==="arena"?32:44; if (m > radius) { cubuk.ox += dx * (1 - radius / m); cubuk.oy += dy * (1 - radius / m); }
};
cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => {
  if (e.pointerId !== cubuk?.id) return;
  if (e.type === 'pointerup' && !cubuk.surukle && T - cubuk.bas < .35 && st === 'play') dal(e.clientX / S, e.clientY / S);
  cubuk = null;
};
cv.oncontextmenu = e => e.preventDefault();
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.code;
  if (st === 'play' && /^(Arrow|Space)/.test(k)) e.preventDefault();
  tus[k] = true; if (e.repeat) return;
  if (k === 'KeyM') sesDegis();
  if (st === 'arena' && !$('mac').hidden) {
    if (/^(Arrow|Space)/.test(k)) e.preventDefault();
    if(k==='Space'||k==='KeyJ')iskele.act('dash');
    if(k==='KeyE'||k==='KeyK')iskele.act('wind');
  }
  if (st === 'play') {
    if (k !== 'KeyM') dokun = false;
    if (k === 'Space' || k === 'KeyJ') dal(); else if (k === 'KeyK' || k === 'KeyX') bombala(); else if (k === 'KeyL' || k === 'KeyC' || k === 'KeyE') ciglik();
    else if (k === 'Escape' || k === 'KeyP') duraklat();
  } else if (st === 'dur' && (k === 'Escape' || k === 'KeyP')) surdur();
  else if (st === 'up' && /^Digit[123]$/.test(k)) $('kartlar').children[+k[5] - 1]?.click();
  else if (k === 'Escape') geri();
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
const YILDIZ = Array.from({ length: 75 }, () => [R(), R() * .75, rnd(.6, 1.7), rnd(0, 9)]);
function dalgaCiz(y, gen, boy, hiz, par, renk) {
  g.fillStyle = renk; g.beginPath(); g.moveTo(0, H + 2);
  for (let x = 0; x <= W + 26; x += 26) { const q = x + cam * par; g.lineTo(x, y + Math.sin(q / boy + T * hiz) * gen + Math.sin(q / (boy * .41) + T * hiz * 1.7) * gen * .4); }
  g.lineTo(W + 26, H + 2); g.fill();
}
function arkaplan() {
  renkler();
  const ayar = tod % 4, aksam = Math.max(0, 1 - Math.abs(ayar - 1)), sabah = Math.max(0, 1 - Math.abs(ayar - 3));
  const su = g.createLinearGradient(0, SEA, 0, H);
  su.addColorStop(0, '#00b7d8'); su.addColorStop(1, '#04467c');
  g.fillStyle = su; g.fillRect(0, 0, W, H);
  if (manzara.naturalWidth) {
    const w = Math.max(W * 1.07, SEA * 2.01);
    const x = st==='arena' ? (W-w)*.5 - Math.min((w-W)*.47, (cam-2300)*.25)
      : (W - w) * (.5 - .43 * Math.cos(cam / 2200));
    g.drawImage(manzara, x, 0, w, SEA / .885);
  }
  if (aksam + sabah + gece > .01) {
    const boya = g.createLinearGradient(0, 0, 0, H);
    boya.addColorStop(0, css(K[0], .67)); boya.addColorStop(.66, css(K[2], .54)); boya.addColorStop(1, css(K[4], .72));
    g.fillStyle = boya; g.globalAlpha = aksam + sabah; g.fillRect(0, 0, W, H);
    g.globalAlpha = gece * .84; g.fillStyle = '#061538'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  }
  if (gece > .05) {
    g.fillStyle = '#fff';
    for (const [x, y, r, f] of YILDIZ) {
      g.globalAlpha = gece * (.65 + .35 * Math.sin(T * 2 + f)); g.fillRect(x * W, y * SEA, r, r);
    }
    g.globalAlpha = gece; g.fillStyle = '#fff7dd';
    g.beginPath(); g.arc(W * .75, SEA * .28, 27, .89, TAU - .89);
    g.arc(W * .75 + 12, SEA * .28, 21, TAU - 1.33, 1.33, true); g.fill(); g.globalAlpha = 1;
  } else {
    const x = W * .75, y = SEA * (.27 + .45 * aksam);
    const res = g.createRadialGradient(x, y, 24, x, y, 120);
    res.addColorStop(0, '#fff9c8cc'); res.addColorStop(1, '#fff9c800');
    g.fillStyle = res; g.fillRect(x - 120, y - 120, 240, 240);
    g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fillStyle = '#fffadf'; g.fill();
  }
  ufuk();
  dalgaCiz(SEA + 7, 3, 60, .9, .5, css(K[3], .28));
}
// Uzak bulutlar, göç eden kuşlar ve su yansımaları farklı hızlarda akar.
function ufuk() {
  if (sakin) return;
  g.save();
  const span = W + 460;
  for (let i=0; i<7; i++) {
    const x = (i*433 + T*(8+i*1.7) + span - cam*.06 % span) % span - 230;
    const y = SEA*(.12 + (i*7%11)*.046);
    const mist=g.createLinearGradient(0,y-35,0,y+17);
    mist.addColorStop(0,gece>.45?'#b2dcff12':'#fff9eb55');mist.addColorStop(1,'#ffffff00');
    g.fillStyle=mist;
    g.beginPath();
    for (const [u,v,r] of [[-55,0,31],[-17,-9,42],[21,-3,32],[54,2,22]]) {
      g.moveTo(x+u+r*1.45,y+v);g.ellipse(x+u,y+v,r*1.45,r*.58,0,0,TAU);
    }
    g.fill();
  }
  g.lineCap='round';g.lineWidth=2;g.strokeStyle=gece>.45?'#c0ddff73':'#133a5c80';
  for (let i=0;i<6;i++) {
    const x=(T*41+span*.46)%span-90-i*32, y=SEA*.33+Math.sin(T*.78+i*.4)*9+(i%2?1:-1)*i*10;
    const tip=5*Math.sin(T*4+i);
    g.beginPath();g.moveTo(x-10,y+tip);g.quadraticCurveTo(x-3,y-4,x,y+2);
    g.quadraticCurveTo(x+4,y-4,x+10,y+tip);g.stroke();
  }
  g.restore();
}
function deniz() {
  dalgaCiz(SEA+34,5,84,1.2,1,css(K[3],.94));
  dalgaCiz(SEA+62,7,120,1,1.4,css(K[4],.85));
  if(sakin)return;
  g.save();g.lineCap='round';
  for(let i=0;i<70;i++){
    const x=(i*193+W-(T*21+cam*.08) % W)%W, y=SEA+34+(i*137)%Math.max(1,H-SEA-35);
    const a=.5+.5*Math.sin(i*39+T*2.7);
    g.strokeStyle=i%4?'#c4f7ff':'#ffe5a1';g.globalAlpha=.12+.46*a;
    g.lineWidth=1.3+1.6*a;g.beginPath();g.moveTo(x,y);g.lineTo(x+4+19*a,y);g.stroke();
  }
  g.restore();
}
function panorama({x0,scale,width,clock}) {
  // Ortak maç saati vapurun dünya konumunu belirler. Kamera yalnızca görüntüyü kaydırır.
  cam=2300-Math.min(x0,0)/S*.85;
  g.setTransform(S*dpr,0,0,S*dpr,0,0);
  arkaplan();
  const route = width + 560;
  const ship = (width*.57 + 280 + clock*54) % route - 280;
  const x = (x0 + ship*scale)/S, size = scale/S*.79;
  if(x>-340*size && x<W+410*size){
    if(!sakin){
      g.save();g.translate(x,SEA+24);g.scale(size,size);
      g.fillStyle=gece>.4?'#97b4d4':'#f4f9fa';
      for(let i=0;i<10;i++){
        const age=(T*.38+i*.1)%1;
        g.globalAlpha=(1-age)*.48;
        g.beginPath();g.arc(-19-age*150,-158-age*93+5*Math.sin(i+T),8+age*21,0,TAU);g.fill();
      }
      g.restore();
    }
    vapur(x,size);
  }
  deniz();
}
function vapur(x = FX, k = FL / 540) {
  g.save(); g.translate(x, SEA + 24 + (sakin ? 0 : Math.sin(T * 1.45) * 4)); g.rotate(sakin ? 0 : Math.sin(T * .97) * .017); g.scale(k, k);
  g.fillStyle = '#f8f9fa'; g.fillRect(-205, -66, 410, 42); g.fillRect(-168, -100, 322, 36); g.fillRect(96, -128, 54, 30);
  g.fillStyle = '#dfe6ea'; g.fillRect(-205, -68, 410, 4); g.fillRect(-178, -103, 342, 5); g.fillRect(90, -131, 66, 5);
  g.fillStyle = gece > .4 ? '#ffd97d' : '#4a7a96'; for (let i = 0; i < 15; i++) g.fillRect(-192 + i * 26, -56, 16, 14); for (let i = 0; i < 11; i++) g.fillRect(-156 + i * 28, -91, 17, 14); g.fillRect(102, -122, 42, 13);
  g.fillStyle = '#ffb703'; g.fillRect(-42, -148, 46, 46); g.fillStyle = '#1d2129'; g.fillRect(-44, -156, 50, 13); g.fillStyle = '#c1121f'; g.beginPath(); g.arc(-19, -126, 9, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -131); g.lineTo(-14, -121); g.moveTo(-14, -131); g.lineTo(-24, -121); g.stroke();
  g.fillStyle = '#20262e'; g.beginPath(); g.moveTo(-262, -28); g.lineTo(272, -32); g.lineTo(236, 24); g.lineTo(-236, 24); g.closePath(); g.fill(); g.fillStyle = '#ffb703'; g.fillRect(-248, -27, 506, 5); g.fillStyle = '#9b2226'; g.fillRect(-240, 12, 480, 14);
  g.fillStyle = '#f8f9fa'; g.font = `800 15px ${YAZI}`; g.textAlign = 'center'; g.fillText('SİMİT-İ HAVADAR', 120, 4);
  g.strokeStyle = '#adb5bd'; g.lineWidth = 3; g.beginPath(); g.moveTo(-222, -28); g.lineTo(-222, -104); g.stroke(); const b = Math.sin(T * 4) * 3; g.fillStyle = '#e30a17'; g.beginPath(); g.moveTo(-222, -103); g.quadraticCurveTo(-240, -106 + b, -262, -101 + b); g.lineTo(-262, -74 + b); g.quadraticCurveTo(-240, -79 + b, -222, -76); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(-239, -89 + b * .6, 7, 0, TAU); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(-241, -89 + b * .6, 5.6, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI, r = i % 2 ? 1.4 : 3.6; g.lineTo(-249 + Math.cos(a) * r, -89 + b * .6 + Math.sin(a) * r); } g.fill();
  for (const y of YOLCU) { const z = y.t > 0 ? Math.sin(y.t / .5 * Math.PI) : sakin ? 0 : Math.max(0, Math.sin(T*2.4+y.x*.23))*.65; g.fillStyle = y.c; g.beginPath(); g.roundRect(y.x - 7, -121, 14, 18, 5); g.fill(); g.strokeStyle = y.s; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(y.x + 5, -114); g.lineTo(y.x + 11, -112 - 22 * z); g.stroke(); g.fillStyle = y.s; g.beginPath(); g.arc(y.x, -127 - 2 * z, 7, 0, TAU); g.fill(); g.fillStyle = '#2b2118'; g.beginPath(); g.arc(y.x, -129 - 2 * z, 7, Math.PI, TAU); g.fill(); }
  // Küpeşte, can simitleri ve köpük.
  g.strokeStyle = '#233b50'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-203, -77); g.lineTo(204, -77); g.stroke();
  for (let i = -200; i <= 200; i += 20) g.fillRect(i, -77, 1.6, 10);
  for (const x of [-173, -70, 64, 166]) {
    g.lineWidth = 4; g.strokeStyle = '#ec4933'; g.beginPath(); g.arc(x, -43, 7, 0, TAU); g.stroke();
    g.strokeStyle = '#fff5d7'; g.setLineDash([4, 7]); g.stroke(); g.setLineDash([]);
  }
  g.fillStyle = '#d1faff';
  for (let i = 0; i < 30; i++) {
    const t = (i / 30 + T * .42) % 1;
    g.globalAlpha = 1 - t; g.beginPath(); g.ellipse(-225 - t * 135, 9 + Math.sin(i * 13) * 7, 12, 3, 0, 0, TAU); g.fill();
  }
  g.restore();
}

/* ------------------------------------------------------------ çizim: canlılar */
const KUS = {
  marti: { b: '#ffffff', k: '#c3d0da', k2: '#93a5b3', u: '#1c2530', g: '#ffb703', gz: '#10151c' }, karga: { b: '#2c2d3b', k: '#1b1c27', k2: '#101119', u: '#08080d', g: '#555564', gz: '#ffd23f' },
  guvercin: { b: '#9aa4b5', k: '#7c8698', k2: '#626c7e', u: '#3d4452', g: '#e29578', gz: '#e63946', bo: '#4f9d88' }, sahin: { b: '#a8743f', k: '#744a26', k2: '#553619', u: '#2e1c0c', g: '#f4a300', gz: '#ffe45e' },
  karabatak: { b: '#25404a', k: '#1a2e37', k2: '#122128', u: '#0a1216', g: '#f2a65a', gz: '#3ddc97' } };
KUS.kral = { ...KUS.karga, b: '#33304a', k: '#221f35' };
const AK = { b: '#fff', k: '#fff', k2: '#fff', u: '#fff', g: '#fff', gz: '#fff' };
function kanat(w, r, u, o) {
  g.save(); g.translate(o, -4); g.scale(1, w < 0 ? -1 : 1);
  const h = 7 + 29 * Math.abs(w);
  g.fillStyle = r; g.beginPath(); g.moveTo(8, 2);
  g.quadraticCurveTo(4, -h * .85, -24, -h);
  g.lineTo(-20, -h * .7); g.lineTo(-25, -h * .76);
  g.quadraticCurveTo(-20, 5, -9, 6); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = u; g.beginPath(); g.moveTo(-24, -h); g.lineTo(-13, -h * .84);
  g.lineTo(-21, -h * .72); g.lineTo(-25, -h * .76); g.lineTo(-17, -h * .55); g.lineTo(-22, -h * .45); g.fill();
  g.restore();
}
function kus(x, y, a, yon, fl, s, c, gerg, atki='#f33136') {
  const marti = c === KUS.marti || c.marti;
  g.save(); g.translate(x, y + (sakin || gerg ? 0 : 2.6*Math.sin(fl-.8))); g.scale(yon * s * (gerg ? 1.16 : 1), s * (gerg ? .87 : 1)); g.rotate(a);
  g.strokeStyle = '#11203b'; g.lineWidth = 2.1; g.lineJoin = g.lineCap = 'round';
  const w = gerg ? .3 : Math.sin(fl) * .85 + .15;
  kanat((gerg ? w : w*.85 + .14*Math.cos(fl)), c.k2, c.u, 8);
  g.fillStyle = c.k2; g.beginPath(); g.moveTo(-15, -3); g.lineTo(-35, -9); g.lineTo(-31, 0); g.lineTo(-34, 4); g.lineTo(-12, 6); g.fill(); g.stroke();
  g.fillStyle = c.b; g.beginPath(); g.ellipse(0, 0, 23, 13, 0, 0, TAU); g.fill(); g.stroke();
  if (marti) {
    const yy = Math.sin(fl * .6) * 6 + Math.cos(fl * 1.15)*2;
    g.fillStyle = atki; g.beginPath(); g.moveTo(9, -14);
    g.bezierCurveTo(-14, -21, -27, -8 + yy, -40, -18 + yy); g.lineTo(-37, -9 + yy);
    g.quadraticCurveTo(-29, -4 + yy, 4, -7); g.lineTo(7, 9); g.lineTo(16, 8); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = c.bo || c.b; g.beginPath(); g.arc(17, -7, marti ? 14 : 11, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = c.g; g.beginPath(); g.moveTo(26, -9); g.quadraticCurveTo(39, -11, 42, -1); g.lineTo(26, 1); g.closePath(); g.fill(); g.stroke();
  g.save();
  if (!sakin && Math.cos(fl * .14) > .996) { g.translate(0,-9); g.scale(1,.14); g.translate(0,9); }
  g.fillStyle = marti ? '#fff' : c.gz; g.beginPath(); g.ellipse(21, -10, 4.6, 5.7, 0, 0, TAU); g.fill();
  g.fillStyle = '#101630'; g.beginPath(); g.ellipse(22.5, -9, 2.3, 3.4, 0, 0, TAU); g.fill();
  g.restore();
  g.strokeStyle = marti ? '#101630' : c.gz; g.lineWidth = 2.7; g.beginPath(); g.moveTo(15, -16); g.lineTo(25, -13); g.stroke();
  g.strokeStyle = '#11203b'; g.lineWidth = 1.9;
  kanat(w, c.k, c.u, -3); g.restore();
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
function yazdir(id, deger) {
  const e = $(id), metin = String(deger);
  if (e.textContent !== metin) e.textContent = metin;
}
function doldur(id, toplam, sayi, tip) {
  const alan = $(id);
  while (alan.childElementCount > toplam) alan.lastChild.remove();
  while (alan.childElementCount < toplam) {
    const e = document.createElement(tip);
    if (tip === 'span') e.textContent = '♥';
    alan.append(e);
  }
  for (let i = 0; i < toplam; i++) {
    const ad = i < sayi ? 'dolu' : 'bos';
    if (alan.children[i].className !== ad) alan.children[i].className = ad;
  }
}
function gosterge() {
  document.body.classList.toggle('dokun', dokun);
  doldur('kalpler', P.max, P.hp, 'span'); doldur('haklar', P.maxCh, P.ch, 'i');
  yazdir('puan', skor.toLocaleString('tr-TR')); yazdir('dalga', dalga + '. dalga');
  const kalan = kuyruk.length + E.length;
  yazdir('hedef', tamam ? 'Dalga tamam!' : plan.patron ? '' : plan.hedef
    ? (Math.min(yenen - ilkSimit, plan.hedef) + '/' + plan.hedef + ' simit' + (oldurulen === ilkRakip ? ' + 1 rakip' : '') + ' veya tüm rakipler')
    : 'Kalan rakip ve grup · ' + kalan);
  yazdir('ipucu', dalga !== 1 || sure > 12 || tamam ? '' : sure < 5
    ? (dokun ? 'Sürükleyerek uç, simitleri yakala' : 'WASD veya yön tuşlarıyla uç')
    : (dokun ? 'Hedefe dokun veya Dalış’a bas' : 'Dalmak için Boşluk’a bas'));
  yazdir('bomba-adet', P.bomba); yazdir('dolum', P.cig < 1 ? '%' + Math.floor(P.cig * 100) : 'Hazır');
  for (const [id, hazir, ad, kisayol] of [['dal', P.ch, 'Dalış', 'Boşluk'], ['bomba', P.bomba, 'Bomba', 'K'], ['ciglik', P.cig >= 1, 'Çığlık', 'L']]) {
    const dugme = $('b-' + id);
    dugme.classList.toggle('bekle', !hazir);
    const yazi = ad + (dokun ? '' : ' · ' + kisayol);
    const etiket = dugme.querySelector('span');
    if (etiket.textContent !== yazi) etiket.textContent = yazi;
  }
  if (kombo > 1) {
    const x = 18 + saf.l / S, y = (saf.t + (vh < 510 ? 80 : 94)) / S;
    metin('×' + carp() + '   ' + kombo + ' kombo', x, y, 16, '#ffda4e', 'left');
    g.fillStyle = '#ffcd33'; g.fillRect(x, y + 6, 98 * clamp(komboT / mod.kombo, 0, 1), 4);
  }
  if (patron) {
    const w = Math.min(300, W * .45), px = (W - w) / 2, py = (saf.t + (vh < 510 ? 66 : 88)) / S;
    g.fillStyle = '#112749'; g.beginPath(); g.roundRect(px - 3, py, w + 6, 15, 7); g.fill();
    g.fillStyle = patron.zayif ? '#3ddc97' : '#ff566e'; g.beginPath(); g.roundRect(px, py + 3, Math.max(4, w * patron.hp / patron.mhp), 9, 4); g.fill();
    metin(patron.ad, W / 2, py + 34, 16, '#fff');
  }
  if (afis) {
    g.globalAlpha = Math.min(1, afis.t * 2, (2.4 - afis.t) * 5);
    const z = Math.min(42, W * .07);
    metin(afis.a, W / 2, SEA * .45, z, '#ffd23f');
    if (afis.b) metin(afis.b, W / 2, SEA * .45 + z * .78, 19, '#fff', 'center', 800);
    g.globalAlpha = 1;
  }
  if (dokun) joystick();
}
function joystick() {
    g.save(); g.setTransform(dpr,0,0,dpr,0,0);
    const x = cubuk?.ox ?? (st==="arena"&&Simit.left?vw-72-saf.r:72+saf.l), y = cubuk?.oy ?? (vh - 78 - saf.b);
    g.lineWidth = 2.5; g.fillStyle = '#0b234f68'; g.strokeStyle = '#fff9e6ae';
    g.beginPath(); g.arc(x, y, 45, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.arc(cubuk?.x ?? x, cubuk?.y ?? y, 19, 0, TAU); g.fillStyle = '#fff9e6ac'; g.fill(); g.restore();
}
function oyuncuCiz() {
  if (!P.dead && P.dash <= 0) {
    const e = P.ch > 0 && kilit(inp);
    if (e) {
      g.save(); g.translate(e.x, e.y); if(!sakin)g.rotate(T*1.6); g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        g.rotate(Math.PI / 2); g.beginPath(); g.arc(0, 0, e.r + 15, .35, 1.22);
        g.lineWidth = 6; g.strokeStyle = '#11244d'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#ffe444'; g.stroke();
      }
      g.restore();
    }
    if (P.inv > 0) {
      g.beginPath(); g.arc(P.x, P.y, 42, 0, TAU); g.fillStyle = '#c6faff40'; g.fill();
      g.lineWidth = 3; g.strokeStyle = '#eaffff'; g.stroke();
    }
  }
  kus(P.x, P.y, P.ang, P.face, P.fl, 1.1, KUS.marti, P.dash > 0);
}
function damla(x, y, s) { g.fillStyle = '#fbfff1'; g.strokeStyle = 'rgba(12,20,38,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 11 * s); g.quadraticCurveTo(x + 9 * s, y + 2 * s, x, y + 7 * s); g.quadraticCurveTo(x - 9 * s, y + 2 * s, x, y - 11 * s); g.fill(); g.stroke(); }
function ciz() {
  const q = sakin ? 0 : sars; g.setTransform(S * dpr, 0, 0, S * dpr, 0, 0); g.save(); if (q > .3) g.translate(rnd(-q, q) * .6, rnd(-q, q) * .6);
  arkaplan(); for (const p of PA) if (p.c === 'duman') { g.fillStyle = `rgba(90,98,110,${p.t / p.l * .34})`; g.beginPath(); g.arc(p.x, p.y, p.r * (2 - p.t / p.l), 0, TAU); g.fill(); }
  if (patron?.t === 'kedi') kediCiz(patron); vapur(); for (const p of PE) patiCiz(p);
  for (const i of IZ) { const a = i.t / i.l; if (i.k === 'golge') { g.globalAlpha = a * .35; kus(i.x, i.y, i.a, i.f, 0, 1, AK, true); } else if (i.k === 'ruzgar') { g.globalAlpha = a * .7; g.strokeStyle = '#bde0fe'; g.lineWidth = 3; g.beginPath(); g.arc(i.x, i.y, 10 + (1 - a) * 18, T * 9, T * 9 + 4.4); g.stroke(); } else { g.globalAlpha = a; g.strokeStyle = '#ffd23f'; g.lineWidth = 16 * a; g.beginPath(); g.arc(i.x, i.y, (1 - a) * Math.max(W, H), 0, TAU); g.stroke(); } g.globalAlpha = 1; }
  for (const s of SI) { if (s.altin) { g.fillStyle = 'rgba(255,216,77,.3)'; g.beginPath(); g.arc(s.x, s.y, 25 + Math.sin(T * 8) * 3, 0, TAU); g.fill(); } g.save(); g.translate(s.x, s.y); g.rotate(s.f); g.drawImage(simg[+s.altin], -25, -25, 50, 50); g.restore(); }
  for (const e of E) if (e.t !== 'kedi') dusman(e);
  for (const a of AL) kus(a.x, a.y, clamp(a.vy / 600, -.6, .6), Math.abs(a.vx) > 20 ? sgn(a.vx) : P.face, a.fl, .62, KUS.marti, !!a.h);
  oyuncuCiz();
  for (const b of BO) damla(b.x, b.y, 1); for (const b of B) mermiCiz(b);
  deniz();
  for (const p of PA) { if (p.c === 'duman') continue; g.globalAlpha = Math.min(1, p.t / p.l * 1.6); g.fillStyle = p.c; if (p.k) { g.save(); g.translate(p.x, p.y); g.rotate(p.f); g.beginPath(); g.ellipse(0, 0, p.r * 1.7, p.r * .55, 0, 0, TAU); g.fill(); g.restore(); } else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); } } g.globalAlpha = 1;
  for (const t of TX) { g.globalAlpha = Math.min(1, t.t / t.l * 2); metin(t.s, t.x, t.y, t.z, t.c); } g.globalAlpha = 1;
  if (parla > 0 && !sakin) { g.fillStyle = `rgba(255,255,255,${parla * .6})`; g.fillRect(-20, -20, W + 40, H + 40); }
  g.restore(); if (st === 'play') gosterge();
}

/* ------------------------------------------------------------ akış ve ekranlar */
const GUC = [
  { k: 'gaga', i: '🗡️', n: 'Çelik Gaga', d: 'Dalış hasarı +1', m: 6, f() { P.dmg++; } },
  { k: 'hak', i: '💨', n: 'Çifte Dalış', d: '+1 dalış hakkı', m: 3, f() { P.maxCh++; P.ch++; } },
  { k: 'kanat', i: '🕊️', n: 'Lodos Kanadı', d: 'Daha hızlı uç, dalış daha çabuk dolsun', m: 4, f() { P.spd *= 1.1; P.rtMax *= .84; } },
  { k: 'can', i: '❤️', n: 'Kalın Tüy', d: '+1 can ve 2 can iyileş', m: 4, f() { P.max++; P.hp = Math.min(P.max, P.hp + 3); } },
  { k: 'bomba', i: '💩', n: 'Bereketli Bağırsak', d: 'Her atışta +1 bomba, +2 depo', m: 4, f() { P.bombaN++; P.maxBomba += 2; P.bomba = P.maxBomba; } },
  { k: 'mik', i: '🧲', n: 'Susam Mıknatısı', d: 'Yakındaki simitleri çeker', m: 3, f() { P.mik++; } },
  { k: 'suru', i: '🐦', n: 'Sürü Desteği', d: 'Yanında savaşan bir martı', m: 4, f() { AL.push({ x: P.x, y: P.y, vx: 0, vy: 0, fl: 0, tm: 1 }); AL.forEach((a, i) => { a.i = i; }); } },
  { k: 'cig', i: '📣', n: 'Gür Çığlık', d: 'Çığlık daha hızlı dolar, daha sert vurur', m: 3, f() { P.cigK *= 1.35; P.cigD += 4; } },
  { k: 'iz', i: '🌪️', n: 'Fırtına İzi', d: 'Dalışın arkasında can yakan rüzgâr kalır', m: 3, f() { P.iz++; } },
  { k: 'zincir', i: '⛓️', n: 'Zincirleme', d: 'Dalışla düşürdüğün her düşman dalış hakkını geri verir', m: 1, f() { P.zincir = 1; } },
  { k: 'krit', i: '🎯', n: 'Keskin Göz', d: '%15 ihtimalle üç kat hasar', m: 4, f() { P.krit += .15; } },
  { k: 'obur', i: '🥯', n: 'Obur', d: 'İki simit daha az yiyerek can kazan', m: 1, f() { P.obur -= 2; } },
];
function goster(ekran) {
  for (const k of ['menu','bilgi','lider','kart','dur','bitti']) $(k).hidden = k !== ekran && !(k === 'menu' && ['bilgi','lider'].includes(ekran));
  $('menu').inert = ekran !== 'menu';
  $('ust').hidden = !['menu','dur'].includes(ekran) && st !== 'play';
  $('b-dur').hidden = st !== 'play';
  $('hud').hidden = $('aksiyon').hidden = st !== 'play';
  if (ekran) $(ekran).scrollTop = 0;
  if (yerel) yerelMesaj('ekran', st);
}
function kartAc(can) {
  st = 'up'; ara = 0; girisBirak(); kartT = performance.now(); ses('kart');
  const h = GUC.filter(u => (P.sv[u.k] || 0) < u.m && (dalga >= 3 || !['suru','mik','zincir'].includes(u.k))), sec = [];
  while (sec.length < 3 && h.length) sec.push(h.splice(R() * h.length | 0, 1)[0]);
  if (!sec.length) sec.push({k:'mola', n:'Çay molası', i:'☕', d:'Tüm güçler açık. Canını doldur.', f(){ P.hp = P.max; }});
  const k = $('kartlar'); k.textContent = '';
  sec.forEach((u, i) => {
    const b = document.createElement('button'); b.className = 'bilet'; b.type = 'button';
    const etiket = P.sv[u.k] ? 'Seviye ' + (P.sv[u.k] + 1) : 'Yeni güç';
    for (const [c, s] of [['ikon', u.i], ['ad', u.n], ['ne', u.d], ['sev', (dokun ? '' : (i+1) + ' · ') + etiket]]) {
      const e = document.createElement('span'); e.className = c; e.textContent = s; b.append(e);
    }
    b.onclick = () => {
      if (st !== 'up' || performance.now() - kartT < 300) return;
      P.sv[u.k] = (P.sv[u.k] || 0) + 1; u.f(); st = 'play'; girisBirak();
      dalgaBaslat(); goster(); son = performance.now();
    };
    k.append(b);
  });
  yazdir('kart-sonuc', dalga + '. dalga tamamlandı' + (can ? '  ·  +' + can + ' can' : ''));
  goster('kart');
}
async function basla() {
  const id = ++oturum;
  sesAc(); sifirla(); st = 'play'; bilet = null; tod = 0; dalgaBaslat(); goster();
  son = performance.now(); document.activeElement?.blur();
  if (yerel) return;
  try {
    const r = await fetch('/api/basla?mod=' + modAdi, { method: 'POST' });
    if (r.ok) {
      const d = await r.json();
      if (id === oturum) bilet = d.bilet;
    }
  } catch { /* çevrimdışı da oynanır */ }
}
function duraklat() {
  if (st !== 'play' || P.dead) return;
  st = 'dur'; girisBirak(); goster('dur');
  yazdir('dur-ozet', mod.ad + ' · ' + dalga + '. dalga · ' + skor.toLocaleString('tr-TR') + ' puan');
  $('devam').focus({ preventScroll: true });
}
function surdur() {
  if (st !== 'dur') return;
  st = 'play'; girisBirak(); P.inv = Math.max(.9, P.inv); goster(); son = performance.now(); sesAc();
}
function modSec(ad) {
  modAdi = ad; mod = MODLAR[ad]; depo.koy('mod', ad);
  for (const k of Object.keys(MODLAR)) $(k).setAttribute('aria-pressed', String(ad === k));
  $('menu-rekor').hidden = !rekor();
  yazdir('menu-rekor', 'Rekorun  ·  ' + rekor().toLocaleString('tr-TR'));
}
function menuye() {
  oturum++; bilet = null; st = 'menu'; girisBirak(); modSec(modAdi); goster('menu');
}
const tabloAnahtari = () => 'tablo_' + modAdi;
function cihazTablosu() {
  try {
    const l = JSON.parse(depo.al(tabloAnahtari()) || '[]');
    return Array.isArray(l) ? l.filter(o => o && rekorOku(o.skor) && rekorOku(o.dalga)) : [];
  } catch { return []; }
}
function bitir() {
  if (st !== 'play' || !P.dead) return;
  st = 'bitti'; girisBirak(); const r = rekor(), yeni = skor > r;
  if (yeni) depo.koy(rekorAnahtari(), skor);
  yazdir('son-skor', skor.toLocaleString('tr-TR'));
  yazdir('son-ozet', dalga + '. dalga · ' + oldurulen + ' rakip · ' + yenen + ' simit · en uzun kombo ' + enKombo);
  yazdir('rekor', yeni && r ? 'Yeni rekorun!' : yeni ? 'İlk rekorun!' : 'Rekorun ' + r.toLocaleString('tr-TR'));
  if (yerel && skor) {
    const l = [...cihazTablosu(), {skor, dalga}].sort((a,b) => b.skor - a.skor);
    depo.koy(tabloAnahtari(), JSON.stringify(l.slice(0, 10)));
  }
  $('ad').value = depo.al('ad') || ''; $('kaydet').disabled = false; yazdir('kaydet-not', ''); yazdir('paylas', 'Paylaş');
  $('kayit').hidden = yerel || !bilet || skor < 100; goster('bitti'); tabloGetir();
}
async function kaydet(ev) {
  ev.preventDefault(); const ad = $('ad').value.trim(), id = oturum;
  if (ad.length < 2) { yazdir('kaydet-not', 'En az iki harf yaz.'); return; }
  $('kaydet').disabled = true; depo.koy('ad', ad);
  try {
    const r = await fetch('/api/skor', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bilet, ad, skor, dalga }) });
    const d = await r.json().catch(() => ({}));
    if (id !== oturum) return;
    if (!r.ok) throw new Error(d.hata || 'Kaydedilemedi.');
    bilet = null; $('kayit').hidden = true; yazdir('rekor', d.sira ? 'Tabloda ' + d.sira + '. sıradasın' : 'Skorun kaydedildi'); tabloGetir();
  } catch (x) {
    if (id !== oturum) return;
    yazdir('kaydet-not', x instanceof TypeError ? 'Sunucuya ulaşılamadı, tekrar dene.' : x.message); $('kaydet').disabled = false;
  }
}
async function tabloGetir() {
  const id = oturum;
  let l = null; yazdir('tablo-not', 'Skorlar yükleniyor…');
  document.querySelector('#lider .tablo').replaceChildren();
  if (yerel) l = cihazTablosu();
  else try { const r = await fetch('/api/skor?mod=' + modAdi); if (r.ok) l = (await r.json()).tablo; } catch { /* ağ yok */ }
  if (id !== oturum) return;
  yazdir('tablo-not', !l ? 'Skorlar şu an alınamıyor.' : mod.ad + ' · ' + (!l.length ? 'Henüz skor yok. İlk uçuş senin!' : yerel ? 'Bu cihazdaki uçuşların' : 'En iyi 10 skor'));
  document.querySelector('.liste').hidden = !l?.length;
  for (const o of document.querySelectorAll('.tablo')) {
    o.replaceChildren();
    for (const k of (l || []).slice(0, 10)) {
      const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
      a.textContent = yerel ? k.dalga + '. dalga' : k.ad;
      b.textContent = k.skor.toLocaleString('tr-TR'); li.append(a, b); o.append(li);
    }
  }
}
function sesDegis() {
  A.ac = !A.ac; depo.koy('ses', A.ac ? '1' : '0'); sesAc();
  if (A.m) A.m.gain.value = A.ac ? .8 : 0;
  sesDugme();
}
function sesDugme() {
  $('b-ses').querySelector('use').setAttribute('href', A.ac ? '#i-ses' : '#i-sessiz');
  $('b-ses').setAttribute('aria-label', A.ac ? 'Sesi kapat' : 'Sesi aç');
}
function bilgiAc() {
  st = 'bilgi'; goster(st); $('gizlilik').hidden = !yerel;
  yazdir('amac', mod.yardim ? 'Simit hedefini tamamlayıp en az bir rakibi yen veya tüm rakipleri temizle. Her beşinci dalgada patronu devir!' : 'Tüm rakipleri yen. Her beşinci dalgada patronu devir!');
  const alan = $('nasil'); alan.replaceChildren();
  const ipuclari = [
    ['Simit Kapmaca · 90 saniye','En yüksek puanı topla. Dalışla rakibinden iki simit düşür. Rüzgârla (E) rakiplerini uzaklaştır. Son 15 saniyede çıkan altın simitler üç puan! Eksik yerleri botlar doldurur.'],
    ['Tek oyunculu', $('amac').textContent],
    ['Uçuş', dokun ? 'Ekranın herhangi bir yerinde parmağını sürükle.' : 'WASD, yön tuşları veya oyun kolunun sol çubuğuyla uç.'],
    ['Dalış', (dokun ? 'Hedefe dokun veya Dalış düğmesine bas.' : 'Fareyle hedefe tıkla, Boşluk tuşuna bas veya oyun kolunda A’ya bas.') + ' Dalarken hasar almazsın.'],
    ['Bomba' + (dokun ? '' : ' · K / sağ tık / B'), 'Altındaki rakiplere bomba bırak. Her simit bir bomba verir.'],
    ['Çığlık' + (dokun ? '' : ' · L / Y'), 'Dolduğunda rakiplere hasar verir ve mermileri temizler.'],
    ['Can', 'Her ' + mod.iyilesme + ' simitte veya altın simit yediğinde bir can kazanırsın.'],
  ];
  yazdir('amac','Hızlı maç bul, özel oda kur veya tek başına havalan.');
  for (const [baslik, yazi] of ipuclari) {
    const p = document.createElement('p'), b = document.createElement('strong'); b.textContent = baslik; p.append(b, yazi); alan.append(p);
  }
}
function yerelMesaj(tip, veri = '') {
  window.webkit?.messageHandlers?.simit?.postMessage({tip, veri});
  window.SimitAndroid?.mesaj(tip, veri);
}
function geri() {
  if(st==='arena')return iskele.back();
  if (st === 'play') duraklat();
  else if (st === 'dur') surdur();
  else if (st === 'up') return;
  else if (st !== 'menu') menuye();
}
$('rahat').onclick = () => modSec('rahat'); $('klasik').onclick = () => modSec('klasik');
$('yardim').onclick = bilgiAc;
$('skorlar').onclick = () => { st = 'lider'; goster(st); yazdir('lider-baslik', yerel ? 'En iyi uçuşlar' : 'En iyi martılar'); tabloGetir(); };
for (const e of document.querySelectorAll('.kapat')) e.onclick = menuye;
for (const e of document.querySelectorAll('.oyna, #basla, #tekrar, #yenile')) e.onclick = basla;
$('devam').onclick = surdur; $('vazgec').onclick = $('eve').onclick = menuye;
$('b-ses').onclick = sesDegis; $('b-dur').onclick = duraklat; $('kayit').onsubmit = kaydet;
$('paylas').onclick = async () => {
  const text = "Simit Savaşları'nda " + mod.ad + ' modda ' + skor.toLocaleString('tr-TR') + ' puan yaptım, ' + dalga + '. dalgaya çıktım. Geçebilir misin?';
  try {
    if (yerel) yerelMesaj('paylas', text);
    else if (navigator.share) await navigator.share({ text, url: location.origin });
    else { await navigator.clipboard.writeText(text + ' ' + location.origin); yazdir('paylas', 'Kopyalandı'); }
  } catch (e) { if (e.name !== 'AbortError') yazdir('paylas','Tekrar dene'); }
};
function arkaPlan() { duraklat(); girisBirak(); A.c?.suspend().catch(() => {}); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) arkaPlan(); else if (st === 'play'||st==='arena') A.c?.resume().catch(() => {});
});
addEventListener('simit-dur', arkaPlan); addEventListener('simit-geri', geri);
addEventListener('blur', () => { duraklat(); girisBirak(); }); addEventListener('resize', boyutla);
addEventListener('orientationchange', () => { duraklat(); setTimeout(boyutla, 250); });
const iskele=window.iskeleKur({$,depo,yerel,g,simg,kus,KUS,ses,sesAc,yerelMesaj,menuye,girisBirak,girdi,inp,joystick,panorama,sakin,
  ekran(){if(st!=='arena'){sifirla();st='arena';tod=0;goster();}}
});
let son = 0;
function kare(t) {
  requestAnimationFrame(kare);
  let dt = Math.min((t - son) / 1000, .05); son = t;
  if(st==='arena' && !$('mac').hidden){
    T+=dt;tod=[0,3,1,2][Simit.map]||0;
    muzik();
    iskele.draw({t,dpr,saf,touch:dokun,T});return;
  }
  if (!(dt > 0) || st !== 'play') return;
  T += dt; sars *= Math.exp(-dt * 9); parla = Math.max(0, parla - dt * 1.6);
  if (dur > 0) dur -= dt;
  else {
    if (agir > 0) { agir -= dt; dt *= .35; }
    for (let k = dt; k > 1e-5 && st === 'play'; k -= 1 / 60) guncelle(Math.min(k, 1 / 60));
  }
  muzik(); ciz();
}
boyutla(); sesDugme(); menuye(); iskele.quickJoin(); requestAnimationFrame(kare);
if (['127.0.0.1', 'localhost'].includes(location.hostname) && location.search === '?test=1') {
  window.__s = { oku: () => ({ st, dalga, skor, dalis:P.dalisAdet, hedef:!!kilit({x:0,y:0}), hp:P.hp, ch:P.ch, x:P.x, y:P.y, sure, yenen, oldurulen,
    rakip:E.map(e => e.t), patron:patron?.hp, bomba:P.bomba, mod:modAdi, dokun, cubuk:!!cubuk, W,H,S }) };
}
})();

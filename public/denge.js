// Süreler saniye, mesafeler oyun alanı birimidir.
export const MODLAR = {
  rahat: {
    ad: 'Rahat', can: 7, hak: 3, dolum: .72, hasar: 3, iyilesme: 4,
    cekim: 139, tut: 51, dokunulmaz: 2, geriAl: 2, hiz: .76, patron: .68,
    menzil: 270, yardim: true, kombo: 3.5,
  },
  klasik: {
    ad: 'Klasik', can: 5, hak: 2, dolum: .86, hasar: 2, iyilesme: 6,
    cekim: 76, tut: 43, dokunulmaz: 1.55, geriAl: 1, hiz: .93, patron: .9,
    menzil: 250, yardim: false, kombo: 3,
  },
};

const ACIL = { karga: 1, guvercin: 1, karabatak: 2, dron: 3, sahin: 4, tekne: 6 };
const PAHA = { karga: 1.3, guvercin: 2.6, karabatak: 2, dron: 3, sahin: 3.4, tekne: 3.6 };
const GIRIS = [
  ['karga', 'guvercin', 'karga'],
  ['karga', 'karabatak', 'guvercin', 'karga'],
  ['guvercin', 'dron', 'karga', 'karabatak', 'karga'],
  ['karga', 'sahin', 'dron', 'guvercin', 'karga'],
];

export function dalgaPlani(n, mod, rastgele = Math.random) {
  if (n % 5 === 0) {
    const patron = ['kral', 'kedi', 'amir'][(n / 5 - 1) % 3];
    return { patron, sira: [patron], hedef: 0, sinir: 1 };
  }
  const rahat = mod.yardim;
  const sinir = Math.min(rahat ? 6 : 9, (rahat ? 2 : 3) + Math.floor(n / 3));
  const hedef = rahat ? Math.min(12, 3 + n) : 0;
  if (n <= GIRIS.length) {
    const sira = [...GIRIS[n - 1]];
    if (!rahat) sira.push('karga');
    return { sira, sinir, hedef };
  }
  const turler = Object.keys(ACIL).filter(t => ACIL[t] <= n);
  const sira = turler.filter(t => ACIL[t] === n);
  let butce = 4 + n * (rahat ? 1.65 : 2.15) - (sira.length ? PAHA[sira[0]] : 0);
  while (butce > 0) {
    const t = rastgele() < .38 ? 'karga' : turler[Math.floor(rastgele() * turler.length)];
    sira.push(t);
    butce -= PAHA[t];
  }
  return { sira, sinir, hedef };
}

export function canHesapla(taban, dalga, patron, mod) {
  if (patron) return Math.round(taban * mod.patron * (1 + Math.floor((dalga - 1) / 15) * .9));
  return Math.round(taban * (1 + (dalga - 1) * (mod.yardim ? .052 : .075)));
}

// İşaretle dalış aynı adayları değerlendirir. Ekran dışındaki rakip kilit alamaz.
export function hedefSec(oyuncu, rakipler, alan, yon, menzil) {
  const m = Math.hypot(yon.x, yon.y);
  let enIyi = Infinity, hedef = null;
  for (const e of rakipler) {
    if (e.alt || e.dead || e.x < 0 || e.x > alan.w || e.y < 0 || e.y > alan.deniz + 12) continue;
    const x = e.x - oyuncu.x, y = e.y - oyuncu.y, d = Math.hypot(x, y);
    if (d > menzil + e.r) continue;
    const cos = m < .2 || d < 1 ? 1 : (x * yon.x + y * yon.y) / (d * m);
    if (cos < .5) continue;
    const puan = d * (2 - cos);
    if (puan < enIyi) { enIyi = puan; hedef = e; }
  }
  return hedef;
}

export function rekorOku(deger) {
  const n = Number(deger);
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
}

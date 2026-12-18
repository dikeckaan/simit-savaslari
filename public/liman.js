'use strict';
Simit.liman = ({ $, depo, panel, primary, leave, connect, url, name, sesAc }) => {
  const root = $('icerik'),
    { modes, maps, skins } = Simit;
  const newKey = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(24)), (x) => x.toString(16).padStart(2, '0')).join('');
  let auth = depo.al('pilot') || newKey(),
    kind = 'classic',
    map = 0,
    tab = 'Profil',
    ws;
  depo.koy('pilot', auth);
  Object.assign(Simit, {
    track: Simit.score[+depo.al('track')] ? +depo.al('track') : 0,
    music: Number(depo.al('music') ?? 55),
    fx: Number(depo.al('fx') ?? 90),
    left: depo.al('left') === '1',
  });
  function swap() {
    $('komut').classList.toggle('sol', Simit.left);
  }
  swap();
  function el(parent, tag, label = '', cls = '') {
    const x = document.createElement(tag);
    x.className = cls;
    x.textContent = label;
    parent.append(x);
    return x;
  }
  function btn(parent, label, action, on = false) {
    const b = el(parent, 'button', label);
    b.type = 'button';
    b.onclick = action;
    b.setAttribute('aria-pressed', on);
    return b;
  }
  const row = (label, val) => {
    const r = el(root, 'div', '', 'satir');
    el(r, 'span', label);
    el(r, 'strong', val);
    return r;
  };
  function refresh() {
    document.querySelector('#hizli small').textContent = modes[kind][0] + ' · ' + maps[map][0];
    $('kur').disabled = ['school', 'ranked', 'cup'].includes(kind);
  }
  function selector() {
    panel('Uçuş rotası', modes[kind][3], 'MOD VE HARİTA');
    const grid = el(root, 'div', '', 'kartlar');
    for (const [k, [title, n, sec, , icon]] of Object.entries(modes)) {
      const b = btn(
        grid,
        icon + ' ' + title,
        () => {
          kind = k;
          if (['school', 'ranked', 'cup'].includes(k)) map = 0;
          refresh();
          selector();
        },
        k === kind,
      );
      b.dataset.kind = k;
      el(b, 'small', n + ' kişi · ' + sec + ' sn');
    }
    if (!$('kur').disabled) {
      el(root, 'h3', maps[map][1]);
      const bar = el(root, 'div', '', 'sekme');
      maps.forEach(([title, , icon], i) =>
        btn(
          bar,
          icon + ' ' + title,
          () => {
            map = i;
            refresh();
            selector();
          },
          map === i,
        ),
      );
    }
    primary('Başla · ' + modes[kind][0], () => connect('quick'));
    if (!$('kur').disabled) btn(root, 'Özel oda kur', () => connect('create'));
  }
  $('modlar').onclick = selector;
  $('izle').onclick = () => {
    if ($('kodgir').reportValidity()) connect('watch', $('kod').value);
  };
  const tabs = ['Profil', 'Arkadaş', 'Sürü', 'Lig', 'Dükkan', 'Ses'];
  function menu() {
    panel('İskelem', '', 'SİMİT SAVAŞLARI');
    const bar = el(root, 'div', '', 'sekme');
    for (const t of tabs)
      btn(
        bar,
        t,
        () => {
          tab = t;
          load();
        },
        t === tab,
      );
  }
  function sound() {
    menu();
    let current = Simit.track || 1,
      playing = false;
    const controls = el(root, 'div', '', 'muzikCal');
    const label = el(controls, 'strong', 'Boğaz Sessions · 15 parça');
    const bar = el(controls, 'div', '', 'sekme');
    const play = (id) => {
      sesAc();
      playing = true;
      toggle.textContent = 'Durdur';
      Simit.preview(id, (track) => {
        current = track;
        label.textContent = String(track).padStart(2, '0') + '  ♫  ' + Simit.tracks[track];
      });
    };
    btn(bar, '‹ Önceki', () => play(current === 1 ? Simit.tracks.length - 1 : current - 1));
    const toggle = btn(bar, 'Dinle', () => {
      if (!playing) return play(current);
      Simit.stopPreview();
      playing = false;
      toggle.textContent = 'Dinle';
    });
    btn(bar, 'Sonraki ›', () => play(current === Simit.tracks.length - 1 ? 1 : current + 1));
    el(root, 'h3', 'Oyun müziği');
    const buttons = [];
    let list = el(root, 'div', '', 'kartlar');
    Simit.tracks.forEach((title, i) => {
      if (i === 11) {
        el(root, 'h3', 'Macera · Beş bölüm');
        list = el(root, 'div', '', 'kartlar');
      }
      buttons.push(
        btn(
          list,
          title,
          () => {
            Simit.track = i;
            depo.koy('track', i);
            buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
            play(i || 1);
          },
          Simit.track === i,
        ),
      );
    });
    for (const [k, title] of [
      ['music', 'Müzik'],
      ['fx', 'Efektler'],
    ]) {
      const r = row(title, Simit[k] + '%'),
        slider = el(r, 'input');
      slider.type = 'range';
      slider.value = Simit[k];
      slider.setAttribute('aria-label', title);
      slider.oninput = () => {
        depo.koy(k, slider.value);
        Simit[k] = +slider.value;
        r.children[1].textContent = slider.value + '%';
        Simit.volume?.();
      };
    }
    btn(root, 'Maç düğmeleri · ' + (Simit.left ? 'Sol' : 'Sağ'), () => {
      Simit.left = !Simit.left;
      swap();
      depo.koy('left', Number(Simit.left));
      sound();
    });
    el(
      root,
      'p',
      'Parça seçimi oyuna kaydedilir. Önceki ve Sonraki yalnızca dinlediğin parçayı değiştirir. Ana ses kapalıysa oynatıcı da sessizdir.',
    );
  }
  function entry(label, op, key = 'code') {
    const r = el(root, 'form', '', 'satir'),
      input = el(r, 'input');
    input.placeholder = key === 'title' ? 'Sürü adı' : '10 haneli kod';
    input.maxLength = key === 'title' ? 16 : 10;
    input.required = true;
    el(r, 'button', label);
    r.onsubmit = (e) => {
      e.preventDefault();
      load({ op, [key]: input.value });
    };
  }
  function board(title, arr, k) {
    el(root, 'h3', title);
    if (!arr.length) el(root, 'p', 'İlk sırayı sen al!');
    arr.forEach((p, i) => row(i + 1 + '. ' + p.name, p[k]));
  }
  function render({ me: p, note, clans, clan, friends, ranks, cup }) {
    menu();
    if (note) el(root, 'p', note);
    if (tab === 'Ses') return sound();
    if (tab === 'Profil') {
      row(name() + ' · ' + Simit.rank(p.xp), p.xp + ' XP');
      row('Günlük · 10 simit', p.daily >= 10 ? '✓ +30 susam' : p.daily + ' / 10');
      for (const [n, title, goal] of [
        [p.games, 'İlk uçuş', 1],
        [p.wins, 'Kaptan', 5],
        [p.hits, 'Keskin gaga', 25],
        [p.food, 'Fırıncı', 100],
      ])
        row(title, n >= goal ? '🏅 Kazandın' : n + ' / ' + goal);
      el(root, 'h3', 'Son maçlar');
      for (const m of JSON.parse(p.history))
        row(
          modes[m.mode][0] + ' · ' + (m.forfeit ? 'Ayrıldın' : m.place + '. sıra'),
          m.score + ' puan' + (m.pts ? ' · ' + m.pts + ' lig' : ''),
        );
      const del = btn(root, 'Çevrimiçi profili sil', () => {
        del.textContent = 'Tüm çevrimiçi ilerlememi kalıcı olarak sil';
        del.onclick = () => load({ op: 'delete' });
      });
    }
    if (tab === 'Arkadaş') {
      row('Arkadaş kodun', p.id);
      entry('Ekle', 'friend');
      el(root, 'p', 'İsteği kabul eden arkadaşlarının bekleyen özel odaları burada görünür.');
      for (const f of friends) {
        const r = row(f.name, f.sent ? (f.received ? f.rating + ' LP' : 'Bekliyor') : '');
        if (!f.sent) btn(r, 'Kabul', () => load({ op: 'friend', code: f.id }));
        if (f.room) btn(r, 'Katıl', () => connect('join', f.room));
        btn(r, 'Sil', () => load({ op: 'remove', code: f.id }));
      }
      btn(root, 'Yenile', () => load());
    }
    if (tab === 'Sürü') {
      if (clan) {
        row(clan.name, clan.id);
        board('Üyeler · XP', clan.members, 'xp');
        btn(root, 'Sürüden ayrıl', () => load({ op: 'leaveClan' }));
      } else {
        entry('Sürü kur', 'newClan', 'title');
        entry('Katıl', 'joinClan');
      }
      board('En iyi sürüler · XP', clans, 'xp');
    }
    if (tab === 'Lig') {
      row('Aylık sezon · ' + p.season, p.rating + ' LP');
      board('Dünya · Dereceli', ranks, 'rating');
      board('Haftalık Kupa · En yüksek skor', cup, 'cup');
    }
    if (tab === 'Dükkan') {
      row('Kuş koleksiyonu', p.coins + ' susam');
      skins.forEach(([title, price, c], i) => {
        const r = row(title, '');
        r.firstChild.style.borderLeft = '14px solid ' + c;
        btn(
          r,
          p.skin === i ? 'Seçili' : p.owned & (1 << i) ? 'Giy' : price + ' susam',
          () => load({ op: 'skin', skin: i }),
          p.skin === i,
        );
      });
      el(root, 'p', 'Maç bitirerek susam kazan. Renkler uçuş gücünü değiştirmez.');
    }
  }
  function load(msg = {}) {
    if (tab === 'Ses') return sound();
    menu();
    el(root, 'p', 'Bağlanılıyor…');
    const sock = (ws = new WebSocket(url));
    sock.onopen = () => sock.send(JSON.stringify({ v: 4, mode: 'hub', auth, name: name(), ...msg }));
    sock.onmessage = (e) => {
      if (ws !== sock) return;
      ws = null;
      const d = JSON.parse(e.data);
      if (d.type === 'deleted') {
        auth = newKey();
        depo.koy('pilot', auth);
        leave();
        return;
      }
      render(d);
    };
    sock.onclose = (e) => {
      if (ws !== sock) return;
      menu();
      el(root, 'p', e.reason || 'Bağlantı kurulamadı. Ses ayarları çevrimdışı da çalışır.');
    };
  }
  $('liman').onclick = () => load();
  return {
    reset() {
      ws?.close();
      ws = null;
      root.replaceChildren();
      Simit.stopPreview?.();
    },
    info: () => ({ kind, map, auth }),
  };
};

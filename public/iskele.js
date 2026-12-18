'use strict';
window.iskeleKur = function ({
  $,
  depo,
  yerel,
  g,
  simg,
  kus,
  KUS,
  ses,
  sesAc,
  yerelMesaj,
  menuye,
  girisBirak,
  ekran,
  girdi,
  inp,
  joystick,
}) {
  const colors = ['#f33136', '#00c9ff', '#9b62ff', '#ffb30e', '#31dc93', '#ff68ad', '#1c304b', '#ff782e'];
  const paint = ['Al', 'Gök', 'Mor', 'Altın', 'Nane', 'Pembe', 'Gece', 'Turuncu'];
  const names = ['Ada', 'Rüzgâr', 'Kaptan', 'Kıyı', 'Yelken', 'Mavi', 'Çaycı', 'Bulut'];
  const nameKey = 'kapmaca_ad';
  let name =
    depo.al(nameKey) ||
    names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 900 + 100);
  depo.koy(nameKey, name);
  let color = (Number(depo.al('atki')) >>> 0) % 8;
  let stats = ['maclar', 'birinci', 'toplam', 'rekorum'].map((k) => Number(depo.al(k)) || 0);
  const text = (id, v) => {
    if ($(id).textContent !== String(v)) $(id).textContent = v;
  };
  function face(canvas, c) {
    canvas.width = canvas.height = 110;
    const ctx = canvas.getContext('2d');
    ctx.translate(47, 75);
    ctx.scale(2.3, 2.3);
    ctx.strokeStyle = '#0c2343';
    ctx.lineWidth = 1.7;
    function oval(x, y, w, h, fill, line = true) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
      if (line) ctx.stroke();
    }
    oval(-1, -6, 16, 17, 'white');
    oval(-1, 7, 17, 5, colors[c]);
    oval(17, -5, 8, 4, '#ffb514');
    oval(15, -6, 1, 0.7, '#964001', false);
    oval(5, -10, 3.1, 4.6, '#12213a', false);
    oval(6, -12, 1, 1, 'white', false);
    ctx.beginPath();
    ctx.moveTo(-3, -18);
    ctx.lineTo(10, -14);
    ctx.stroke();
    oval(-6, -4, 4, 2, '#ffbbaa', false);
  }
  function profile() {
    face($('portre'), color);
    text('takma', name);
    text('zafer', stats[1] + ' zafer');
    text('istatistik', stats[0] + ' maç  ·  ' + stats[2] + ' simit  ·  En iyi ' + stats[3]);
  }
  profile();
  let popup = null;
  let ws,
    token,
    seat,
    room,
    frame,
    prev,
    received,
    retry,
    attempt = 0,
    round = 0,
    scored = 0,
    paused = false,
    view = '',
    lastMove = 0,
    mode,
    code;
  const send = (data) => {
    if (ws?.readyState === 1 && ws.bufferedAmount < 8192) ws.send(JSON.stringify(data));
  };
  function panel(title, sub = '', tag = 'SİMİT KAPMACA') {
    girisBirak();
    ekran();
    $('salon').hidden = false;
    $('mac').hidden = true;
    for (const k of ['kimlik', 'kodgir', 'odakod', 'hazir', 'cik']) $(k).hidden = true;
    $('takim').replaceChildren();
    $('siralar').replaceChildren();
    text('baslik', title);
    text('aciklama', sub);
    text('etiket', tag);
  }
  function primary(label, action) {
    text('hazir', label);
    $('hazir').hidden = false;
    $('hazir').disabled = !action;
    $('hazir').onclick = action;
  }
  function stop() {
    clearTimeout(retry);
    send({ type: 'leave' });
    const old = ws;
    ws = token = room = frame = prev = null;
    old?.close();
    paused = false;
    round = scored = attempt = 0;
    view = '';
  }
  function leave() {
    stop();
    $('salon').hidden = $('mac').hidden = true;
    profile();
    menuye();
  }
  $('ayril').onclick = $('cik').onclick = leave;
  $('profil').onclick = () => {
    panel(
      'Martı profili',
      'Takma adın ve atkın maçta görünür. İstatistikler bu cihazda saklanır.',
      'İSKELE KARTI',
    );
    $('kimlik').hidden = false;
    $('isim').value = name;
    $('renk').replaceChildren();
    colors.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.backgroundColor = c;
      b.setAttribute('aria-label', paint[i]);
      b.setAttribute('aria-pressed', i === color);
      b.onclick = () => {
        for (const x of $('renk').children) x.setAttribute('aria-pressed', x === b);
      };
      $('renk').append(b);
    });
  };
  $('kimlik').onsubmit = (e) => {
    e.preventDefault();
    const n = $('isim').value.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N} ._'-]{2,16}$/u.test(n)) return text('aciklama', '2–16 harf veya rakam kullan.');
    color = [...$('renk').children].findIndex((b) => b.getAttribute('aria-pressed') === 'true');
    name = n;
    depo.koy(nameKey, name);
    depo.koy('atki', color);
    leave();
  };
  $('hizli').onclick = () => connect('quick');
  $('kur').onclick = () => connect('create');
  $('katil').onclick = () => {
    panel('Kodla katıl', 'Arkadaşının paylaştığı altı haneli oda kodunu gir.');
    $('kodgir').hidden = false;
    $('kod').value = '';
    $('kod').focus();
  };
  $('kodgir').onsubmit = (e) => {
    e.preventDefault();
    connect('join', $('kod').value);
  };
  $('odakod').onclick = async () => {
    if (!room) return;
    const msg = 'Simit Savaşları oda kodum ' + room.code + ' · https://simit.kaandikec.com/?oda=' + room.code;
    try {
      if (yerel) yerelMesaj('paylas', msg);
      else if (navigator.share) await navigator.share({ text: msg });
      else {
        await navigator.clipboard.writeText(msg);
        text('aciklama', 'Davet bağlantısı kopyalandı.');
      }
    } catch {
      text('aciklama', 'Arkadaşına oda kodunu ilet.');
    }
  };
  function connect(m, c) {
    stop();
    mode = m;
    code = c;
    sesAc();
    panel('İskeleye bağlanılıyor…', 'Çevrimiçi oyunda takma adın ve puanın odada görünür.');
    dial();
  }
  function dial() {
    const url = yerel
      ? 'wss://simit.kaandikec.com/arena'
      : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/arena';
    const socket = (ws = new WebSocket(url));
    const deadline = setTimeout(() => {
      if (socket === ws && !room) socket.close();
    }, 8500);
    socket.onopen = () => {
      if (ws === socket) send({ v: 2, mode, code, token, name, color });
    };
    socket.onmessage = (e) => {
      if (ws !== socket) return;
      const d = JSON.parse(e.data);
      if (d.type === 'seat') {
        clearTimeout(deadline);
        token = d.token;
        seat = d.id;
        attempt = 0;
      }
      if (d.type === 'room') {
        if (d.round !== round) {
          popup = frame = prev = null;
          paused = false;
          round = d.round;
        }
        room = d;
        update();
      }
      if (d.type === 'frame') {
        prev = frame;
        frame = d;
        received = performance.now();
        const b = d.b[seat],
          old = prev?.b[seat];
        if (old) {
          const delta = b[3] - old[3];
          if (delta || b[9] > old[9])
            popup = {
              at: received,
              label: delta ? (delta > 0 ? '+' : '') + delta : 'İSABET!',
              bad: delta < 0,
            };
          if (b[3] > old[3]) ses(b[3] - old[3] >= 3 ? 'altin' : 'simit');
          if (b[7] > old[7]) {
            ses('aci');
            yerelMesaj('vurus');
          }
          if (b[9] > old[9]) ses('vurus');
          if (b[6] > old[6]) ses('dalis');
          if (b[5] > old[5]) ses('ciglik');
        }
        if (room?.phase === 'end') update();
      }
    };
    socket.onclose = (e) => {
      clearTimeout(deadline);
      if (socket !== ws) return;
      if (e.code < 4000 && token && attempt++ < 5) {
        view = '';
        panel('Bağlantı koptu', 'Maça yeniden bağlanılıyor…');
        room = null;
        retry = setTimeout(dial, 1200);
        return;
      }
      const finished = room?.phase === 'end' && frame;
      stop();
      if (finished) {
        primary('Yeni hızlı maç', () => connect('quick'));
        return;
      }
      panel(
        'İskeleye dön',
        e.reason || 'Sunucuya ulaşılamıyor. Bağlantını kontrol et veya tek oyunculu oyna.',
      );
      primary(mode === 'join' ? 'Kodu değiştir' : 'Yeniden dene', () =>
        mode === 'join' ? $('katil').click() : connect(mode, code),
      );
    };
  }
  function line(p, detail, rank = '') {
    const row = document.createElement('div'),
      icon = document.createElement('canvas'),
      label = document.createElement('span'),
      tail = document.createElement('small');
    if (p.id === seat) row.className = 'sen';
    if (rank) {
      const num = document.createElement('b');
      num.textContent = rank;
      row.append(num);
    }
    face(icon, p.color);
    label.textContent = p.name;
    tail.textContent = detail;
    row.append(icon, label, tail);
    return row;
  }
  function update() {
    const d = room,
      own = seat === d.host,
      phase = d.phase;
    const changed = view !== phase;
    view = phase;
    if (phase === 'wait') {
      if (changed)
        panel(
          d.quick ? 'Rakip aranıyor' : 'Özel oda',
          d.quick
            ? '90 saniyede en çok simidi kap. Dalışla rakibine çarp, düşen simitleri topla!'
            : 'Davet için koda dokun. Boş yerleri botlar doldurur.',
        );
      text('etiket', 'SİMİT KAPMACA  ·  ' + d.online.length + ' / 8');
      $('odakod').hidden = d.quick;
      text('odakod', d.code);
      $('takim').replaceChildren(
        ...d.roster.map((p) =>
          line(
            p,
            !d.online.includes(p.id) ? 'Koptu' : p.id === seat ? 'Sen' : p.id === d.host ? 'Kurucu' : '',
          ),
        ),
      );
      for (let i = d.roster.length; i < 8; i++) {
        const box = document.createElement('div');
        box.className = 'bos';
        box.textContent = 'Bekleniyor';
        $('takim').append(box);
      }
      if (d.quick) primary('Başlıyor · ' + d.left + ' sn', null);
      else if (own) primary('Maçı başlat', () => send({ type: 'start' }));
      else primary('Kurucu bekleniyor', null);
    } else if (phase === 'end') {
      if (!frame) return;
      const sorted = [...d.roster].sort((a, b) => frame.b[b.id][3] - frame.b[a.id][3]);
      const me = frame.b[seat],
        place = 1 + frame.b.filter((b) => b[3] > me[3]).length;
      if (scored !== round) {
        scored = round;
        paused = false;
        stats = [stats[0] + 1, stats[1] + Number(place === 1), stats[2] + me[10], Math.max(stats[3], me[3])];
        ['maclar', 'birinci', 'toplam', 'rekorum'].forEach((k, i) => depo.koy(k, stats[i]));
        profile();
        ses('kart');
      }
      panel(
        place === 1 ? 'İskelenin kralısın!' : place + '. oldun!',
        me[3] + ' puan  ·  ' + me[10] + ' simit  ·  ' + me[9] + ' isabet',
        'MAÇ SONU',
      );
      for (const p of sorted) {
        const score = frame.b[p.id][3];
        $('siralar').append(
          line(
            p,
            (p.bot ? 'BOT  ·  ' : '') + score + ' puan',
            1 + frame.b.filter((b) => b[3] > score).length,
          ),
        );
      }
      const voted = d.votes.includes(seat);
      primary(
        (voted ? 'Hazırsın' : 'Rövanş') + ' · ' + d.votes.length + '/' + d.online.length,
        voted ? null : () => send({ type: 'again' }),
      );
      $('cik').hidden = false;
    } else if (!paused) {
      $('salon').hidden = true;
      $('mac').hidden = false;
      if (changed) {
        girisBirak();
        document.activeElement?.blur();
      }
      if (phase === 'count') text('duyuru', d.left || 'Uç!');
    }
  }
  function back() {
    if (!room || !['run', 'count'].includes(room.phase)) return leave();
    if (paused) {
      paused = false;
      sesAc();
      update();
      return;
    }
    paused = true;
    panel('Maç devam ediyor', 'Ayrılırsan yerini bir bot alır.');
    primary('Uçuşa dön', back);
    $('cik').hidden = false;
  }
  $('mac-cik').onclick = back;
  function act(key) {
    if (room?.phase !== 'run' || paused) return;
    girdi(false);
    send({ type: 'move', x: inp.x, y: inp.y, [key]: true });
  }
  for (const [id, key] of [
    ['atla', 'dash'],
    ['it', 'wind'],
  ]) {
    $(id).onpointerdown = (e) => {
      e.preventDefault();
      act(key);
    };
    $(id).onclick = (e) => {
      if (!e.detail) act(key);
    };
  }
  const limits = (v, a, b) => Math.max(a, Math.min(v, b));
  function draw({ t, dpr, saf, touch, T }) {
    if (!room || !frame || paused || !['run', 'count'].includes(room.phase)) return;
    girdi(true);
    if (t - lastMove > 49) {
      lastMove = t;
      send({ type: 'move', x: inp.x, y: inp.y });
    }
    const me = frame.b[seat],
      seconds = Math.max(0, 90 - Math.floor(frame.t / 30));
    text('sure', Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
    text('adet', me[3]);
    text('sira', 1 + frame.b.filter((b) => b[3] > me[3]).length + '. / 8');
    if (room.phase === 'run') text('duyuru', frame.t < 24 ? 'Uç!' : seconds === 15 ? 'Altın simit ×3' : '');
    for (const [id, k, label, shortcut] of [
      ['atla', 4, 'Dalış', 'Boşluk'],
      ['it', 5, 'Rüzgâr', 'E'],
    ]) {
      $(id).classList.toggle('bekle', me[k] > 0);
      const value = me[k] ? (me[k] / 30).toFixed(1) : touch ? label : shortcut;
      if ($(id).lastElementChild.textContent !== value) $(id).lastElementChild.textContent = value;
    }
    const mix = limits((t - received) / 67, 0, 1);
    const lerp = (v, old) => (old == null ? v : old + (v - old) * mix);
    const birds = frame.b.map((b, i) => [lerp(b[0], prev?.b[i][0]), lerp(b[1], prev?.b[i][1])]);
    const w = innerWidth,
      h = innerHeight,
      top = saf.t + (h < 500 ? 43 : 76),
      bottom = saf.b + (h < 500 ? 32 : 104);
    const scale = Math.min(Math.max(0.15, (h - top - bottom) / 610), w / Math.min(1000, w < h ? 525 : 850));
    const x0 =
      w >= 1000 * scale
        ? (w - 1000 * scale) / 2
        : limits(w / 2 - birds[seat][0] * scale, w - 1000 * scale, 0);
    const y0 = top + (h - top - bottom - 610 * scale) / 2;
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.translate(x0, y0);
    g.scale(scale, scale);
    g.lineWidth = 3;
    g.strokeStyle = '#ffffff65';
    g.setLineDash([8, 12]);
    g.strokeRect(0, 0, 1000, 610);
    g.setLineDash([]);
    for (const [id, x, y, v] of frame.f) {
      const old = prev?.f.find((f) => f[0] === id),
        z = v === 3 ? 62 : 49;
      g.save();
      g.translate(lerp(x, old?.[1]), lerp(y, old?.[2]));
      g.rotate(T * 3 + id);
      if (v === 3) {
        g.shadowColor = '#ffd31d';
        g.shadowBlur = 18;
        g.fillStyle = '#ffff8088';
        g.beginPath();
        g.arc(0, 0, 32, 0, 7);
        g.fill();
      }
      g.drawImage(simg[+(v === 3)], -z / 2, -z / 2, z, z);
      g.restore();
    }
    const order = room.roster.filter((p) => p.id !== seat).concat(room.roster[seat]);
    for (const p of order) {
      const i = p.id,
        b = frame.b[i],
        [x, y] = birds[i],
        mine = i === seat,
        c = colors[p.color];
      if (b[5] > 138) {
        g.strokeStyle = '#e4ffff';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(x, y, (151 - b[5]) * 13, 0, 7);
        g.stroke();
      }
      if (b[6]) {
        g.strokeStyle = c;
        g.lineWidth = 9;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - b[2] * 65, y);
        g.stroke();
      }
      if (mine || b[8]) {
        g.beginPath();
        g.arc(x, y, 41, 0, 7);
        g.fillStyle = mine ? '#ffff993f' : '#98dcff55';
        g.fill();
        g.lineWidth = 3;
        g.strokeStyle = mine ? '#ffe04e' : '#cdffff';
        g.stroke();
      }
      kus(x, y, b[7] ? 0.6 : 0, b[2], T * 11 + i, mine ? 1 : 0.87, KUS.marti, b[6], c);
      g.save();
      g.translate(x, y - 45);
      const size = Math.max(15, Math.min(25, 13 / scale));
      g.font = '1000 ' + size + 'px Nunito,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const label = (mine ? 'SEN' : (p.bot ? '◇ ' : '') + p.name.slice(0, 9)) + ' · ' + b[3];
      const box = g.measureText(label).width + 18;
      g.fillStyle = mine ? '#ffdb47' : '#0c213aed';
      g.beginPath();
      g.roundRect(-box / 2, -size * 0.72, box, size * 1.44, 9);
      g.fill();
      g.fillStyle = mine ? '#0c213a' : '#fff';
      g.fillText(label, 0, 1);
      g.restore();
    }
    if (popup && t - popup.at < 680) {
      const k = limits((t - popup.at) / 680, 0, 1);
      const [x, y] = birds[seat];
      g.globalAlpha = 1 - k * k;
      g.textAlign = 'center';
      g.font = '1000 29px Nunito,sans-serif';
      g.lineWidth = 6;
      g.strokeStyle = '#12213e';
      g.fillStyle = popup.bad ? '#ff918a' : '#ffeb56';
      g.strokeText(popup.label, x, y - 74 - k * 36);
      g.fillText(popup.label, x, y - 74 - k * 36);
      g.globalAlpha = 1;
    }
    g.restore();
    if (w < 1000 * scale) {
      g.save();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(w / 2 - 52, Math.max(top + 3, y0 - 65));
      g.fillStyle = '#071a39bd';
      g.beginPath();
      g.roundRect(0, 0, 104, 48, 12);
      g.fill();
      for (const [i, [x, y]] of birds.entries()) {
        g.fillStyle = i === seat ? '#ffe149' : '#e1f7ff';
        g.beginPath();
        g.arc(5 + x * 0.094, 5 + y * 0.06, i === seat ? 4 : 2, 0, 7);
        g.fill();
      }
      g.restore();
    }
    if (touch) joystick();
  }
  return {
    draw,
    back,
    act,
    quickJoin() {
      const c = new URLSearchParams(location.search).get('oda');
      if (/^\d{6}$/.test(c)) {
        $('katil').click();
        $('kod').value = c;
      }
    },
  };
};

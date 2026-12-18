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
  panorama,
  sakin,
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
  const url = yerel
    ? 'wss://simit.kaandikec.com/arena'
    : (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/arena';

  let focus = 0;
  const hub = Simit.liman({ $, depo, panel, primary, leave, connect, url, name: () => name, sesAc });
  $('takip').onclick = () => {
    focus = (focus + 1) % frame.b.length;
  };
  function panel(title, sub = '', tag = 'SİMİT KAPMACA') {
    girisBirak();
    hub.reset();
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
  let camera, lastDraw, lastFrame;
  const sparks = [],
    poses = [];
  function resetScene() {
    camera = lastDraw = lastFrame = null;
    sparks.length = poses.length = 0;
  }
  function stop() {
    resetScene();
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
    hub.reset();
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
    const socket = (ws = new WebSocket(url));
    const deadline = setTimeout(() => {
      if (socket === ws && !room) socket.close();
    }, 8500);
    socket.onopen = () => {
      if (ws === socket) send({ v: 4, wide: true, ...hub.info(), mode, code, token, name, color });
    };
    socket.onmessage = (e) => {
      if (ws !== socket) return;
      const d = JSON.parse(e.data);
      if (d.type === 'seat') {
        clearTimeout(deadline);
        token = d.token;
        seat = d.id;
        focus = Math.max(0, seat);
        attempt = 0;
      }
      if (d.type === 'room') {
        if (d.round !== round) {
          resetScene();
          popup = frame = prev = null;
          paused = false;
          round = d.round;
        }
        room = d;
        Simit.map = d.map;
        Simit.kind = d.kind;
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
          if (b[13] > old[13] || b[14] > old[14] || b[12] > old[12] || d.task > prev.task) ses('simit');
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
          d.quick ? Simit.modes[d.kind][3] : 'Davet için koda dokun. Boş yerleri botlar doldurur.',
        );
      text(
        'etiket',
        Simit.modes[d.kind][0] +
          ' · ' +
          d.online.length +
          ' / ' +
          d.cap +
          (d.watch ? ' · ' + d.watch + ' izleyici' : ''),
      );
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
      for (let i = d.roster.length; i < d.cap; i++) {
        const box = document.createElement('div');
        box.className = 'bos';
        box.textContent = 'Bekleniyor';
        $('takim').append(box);
      }
      if (d.quick)
        primary(
          (d.kind === 'ranked' && d.online.length < 2 ? 'Rakip bekleniyor · ' : 'Başlıyor · ') +
            d.left +
            ' sn',
          null,
        );
      else if (own) primary('Maçı başlat', () => send({ type: 'start' }));
      else primary('Kurucu bekleniyor', null);
    } else if (phase === 'end') {
      if (!frame) return;
      const sorted = [...d.roster].sort((a, b) => d.results[a.id].place - d.results[b.id].place);
      const me = frame.b[seat],
        r = d.results[seat],
        reward = r?.reward;
      if (me && scored !== round) {
        scored = round;
        paused = false;
        if (d.kind !== 'school') {
          stats = [
            stats[0] + 1,
            stats[1] + Number(r.place === 1 && !r.tie),
            stats[2] + me[10],
            Math.max(stats[3], me[3]),
          ];
          ['maclar', 'birinci', 'toplam', 'rekorum'].forEach((k, i) => depo.koy(k, stats[i]));
          profile();
        }
        ses('kart');
      }
      const title = !me
        ? 'Maç bitti'
        : r.tie
          ? 'Berabere!'
          : d.kind === 'school'
            ? r.place === 1
              ? 'Uçuş tamam!'
              : 'Tekrar dene'
            : d.kind === 'raid'
              ? r.place === 1
                ? 'Kargayı yendiniz!'
                : 'Karga kaçtı'
              : r.place === 1
                ? 'Kazandın!'
                : r.place + '. oldun!';
      panel(
        title,
        me
          ? me[10] +
              ' simit · ' +
              me[9] +
              ' isabet' +
              (reward
                ? ' · +' +
                  reward.xp +
                  ' XP · +' +
                  reward.coins +
                  ' susam' +
                  (reward.pts ? ' · ' + reward.pts + ' LP' : '')
                : '')
          : '',
        'MAÇ SONU',
      );
      for (const p of sorted) {
        const a = d.results[p.id];
        $('siralar').append(
          line(
            p,
            (p.bot ? 'BOT · ' : '') +
              (d.kind === 'team'
                ? (p.id % 2 ? 'Kırmızı ' : 'Mavi ') + a.team
                : ['duel', 'ranked', 'raid'].includes(d.kind)
                  ? a.hits + ' isabet · ' + a.score
                  : a.score + ' puan'),
            a.place,
          ),
        );
      }
      if (!me || d.kind === 'ranked') {
        primary(me ? 'Yeni maç' : 'Menüye dön', me ? () => connect('quick') : leave);
        $('cik').hidden = !me;
        return;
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
        if (phase === 'count') girisBirak();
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
    panel(
      'Maç devam ediyor',
      seat < 0
        ? 'İzlemeyi bırakabilirsin.'
        : room.kind === 'ranked'
          ? 'Ayrılmak yenilgi sayılır.'
          : 'Ayrılırsan yerini bir bot alır.',
    );
    primary('Uçuşa dön', back);
    $('cik').hidden = false;
  }
  $('mac-cik').onclick = back;
  function act(key) {
    if (seat < 0 || room?.phase !== 'run' || paused) return;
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
    const watching = seat < 0 || !!frame.b[seat][15],
      kind = room.kind,
      width = frame.width || (kind === 'royale' ? 1800 : 1000);
    if (!watching) focus = seat;
    else for (let i = 0; i < room.cap && frame.b[focus][15]; i++) focus = (focus + 1) % room.cap;
    $('takip').hidden = !watching;
    $('komut').hidden = watching;
    if (!watching) girdi(true);
    if (!watching && t - lastMove > 38) {
      lastMove = t;
      send({ type: 'move', x: inp.x, y: inp.y });
    }
    const me = frame.b[focus],
      seconds = Math.max(0, Simit.modes[kind][2] - Math.floor(frame.t / 30));
    Simit.finale = seconds <= 15;

    text('sure', Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
    text('adet', kind === 'team' ? me[12] : me[3]);
    let rank = 1 + frame.b.filter((b) => b[3] > me[3]).length + '. / ' + room.cap;
    let cue = me[14] ? 'Kalkan hazır' : me[13] ? 'Hız arttı' : '';
    if (kind === 'team') {
      const sums = [0, 0];
      frame.b.forEach((b, i) => (sums[i % 2] += b[3]));
      rank = '🔵 ' + sums[0] + ' – ' + sums[1] + ' 🔴';
      cue = me[12] ? (focus % 2 ? 'Kırmızı yuvaya →' : '← Mavi yuvaya') : 'Simit topla';
    }
    if (kind === 'school') {
      rank = Math.min(frame.task + 1, 5) + ' / 5';
      cue = Simit.tasks[frame.task];
    }
    if (kind === 'duel' || kind === 'ranked') rank = me[9] + ' – ' + frame.b[1 - focus][9] + ' / 3';
    if (kind === 'royale') {
      rank = frame.b.filter((x) => !x[15]).length + ' kaldı';
      cue =
        '♥ ' + me[11] + (Math.hypot(me[0] - width / 2, me[1] - 305) > frame.zone ? ' · Çembere dön!' : '');
    }
    if (frame.boss) {
      rank = '♥ ' + me[11];
      cue = 'Karga ' + frame.boss[4] + ' · ' + frame.boss[2] + ' / ' + frame.boss[3];
    }
    text('sira', rank);
    text('gorev', watching ? 'İzliyorsun · ' + room.roster[focus].name : cue);
    if (room.phase === 'run')
      text('duyuru', frame.t < 24 ? 'Uç!' : seconds === 15 && kind !== 'school' ? 'Altın simit ×3' : '');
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
    const dt = Math.min(0.08, Math.max(0, (t - lastDraw) / 1000 || 0));
    lastDraw = t;
    const scale = Math.min(Math.max(0.15, (h - top - bottom) / 610), w / Math.min(width, w < h ? 810 : 1550));
    if (!watching && !me[7] && prev) {
      const lead = limits((t - received) / 1000, 0, 0.067) - 0.016;
      birds[focus] = [limits(me[0] + lead * me[16], 30, width - 30), limits(me[1] + lead * me[17], 40, 569)];
    }
    // Leave room for short corrections before panning. Keep the bird visible during a dive.
    const overflow = width * scale - w,
      px = birds[focus][0] * scale;
    if (camera == null || camera.focus !== focus || camera.scale !== scale) {
      camera = { x: px - (px / scale / width) * w, focus, scale };
    }
    const center = px - w / 2 - (px / scale / width - 0.5) * w;
    const target = limits(camera.x, center - w * 0.025, center + w * 0.025);
    camera.x += (target - camera.x) * (sakin ? 1 : 1 - Math.exp(-dt * 11));
    camera.x =
      overflow <= 0 ? overflow / 2 : limits(limits(camera.x, px - w * 0.9, px - w * 0.1), 0, overflow);
    const x0 = -camera.x;
    const y0 = top + (h - top - bottom - 610 * scale) * 0.57;
    const clock = (frame.t + (room.phase === 'run' ? limits((t - received) * 0.03, 0, 2) : 0)) / 30;
    panorama({ x0, scale, width, clock });
    g.save();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.translate(x0, y0);
    g.scale(scale, scale);
    g.lineWidth = 3;
    // Short glints at the perimeter leave the sky clear.
    g.strokeStyle = '#fff9db80';
    g.setLineDash([3, 24]);
    g.lineDashOffset = sakin ? 0 : -T * 10;
    g.strokeRect(0, 0, width, 610);
    g.setLineDash([]);
    function ring(x, y, r, c, fill, label = '') {
      g.save();
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fillStyle = fill;
      g.fill();
      g.strokeStyle = c;
      g.lineWidth = 5;
      g.stroke();
      if (label) {
        g.fillStyle = '#fff';
        g.textAlign = 'center';
        g.font = '1000 27px Nunito';
        g.fillText(label, x, y + 9);
      }
      g.restore();
    }
    if (kind === 'team') {
      ring(55, 305, 81, '#62ebff', '#1264c9b3', 'MAVİ');
      ring(width - 55, 305, 81, '#ff9075', '#ba2233bd', 'AL');
    }
    if (kind === 'school' && frame.task >= 3) ring(700, 310, 48, '#ffd757', '#ce253b', '◎');
    if (kind === 'royale') {
      g.save();
      g.beginPath();
      g.rect(0, 0, width, 610);
      g.arc(width / 2, 305, frame.zone, 0, Math.PI * 2);
      g.fillStyle = '#aa182e60';
      g.fill('evenodd');
      g.restore();
      ring(width / 2, 305, frame.zone, '#ffd246', 'transparent');
    }
    if (frame.boss) {
      const [x, y, hp, max, r] = frame.boss;
      for (const [sx, sy, left] of frame.shots)
        ring(sx, sy, 81, '#ff5649', left > 0 ? '#ff382d44' : '#ff281ccf', left > 0 ? '!' : '');
      kus(x, y, 0, Math.cos(frame.t / 55) > 0 ? 1 : -1, T * 9, r === 1 ? 1.8 : 2.2, KUS.kral, 0, '#fb3158');
      g.fillStyle = '#172944';
      g.fillRect(x - 65, y - 75, 130, 12);
      g.fillStyle = '#ff594a';
      g.fillRect(x - 65, y - 75, (130 * hp) / max, 12);
    }
    for (const [id, x, y, v] of frame.f) {
      const old = prev?.f.find((f) => f[0] === id),
        z = v === 3 ? 62 : 49;
      g.save();
      g.translate(lerp(x, old?.[1]), lerp(y, old?.[2]));
      if (v < 0) {
        ring(0, 0, 24, 'white', v === -1 ? '#eb850c' : '#1e9dd4', v === -1 ? 'ϟ' : '⬟');
        g.restore();
        continue;
      }
      g.rotate(T * 3 + id);
      if (!sakin) {
        const pulse = 1 + 0.065 * Math.sin(T * 5 + id);
        g.scale(pulse, pulse);
        g.fillStyle = '#fff5b4';
        g.beginPath();
        g.ellipse(0, -z * 0.56, 2, 5, 0, 0, 7);
        g.fill();
      }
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
    // Emit once per server event. Particle age is independent of the render rate.
    if (!sakin && prev && lastFrame !== frame) {
      for (let i = 0; i < birds.length; i++) {
        const b = frame.b[i],
          old = prev.b[i];
        const hurt = b[7] > old[7] || b[11] < old[11];
        const pickup = b[10] > old[10] || b[3] > old[3];
        const hit = b[9] > old[9],
          power = b[13] > old[13] || b[14] > old[14];
        if (!(hurt || pickup || hit || power || b[15] > old[15])) continue;
        const [x, y] = birds[i],
          count = i === seat ? 14 : 7;
        for (let j = 0; j < count && sparks.length < 110; j++) {
          const angle = j * 2.4 + T,
            speed = 70 + j * 13;
          sparks.push({
            x,
            y,
            at: T,
            dx: Math.cos(angle) * speed,
            dy: Math.sin(angle) * speed - 70,
            color:
              j % 3 === 0 ? '#fffce3' : hurt ? '#ff6751' : power ? '#57fdff' : hit ? '#ffc34b' : '#ffdc44',
          });
        }
      }
    }
    lastFrame = frame;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i],
        age = T - p.at;
      if (age > 0.53) {
        sparks.splice(i, 1);
        continue;
      }
      g.save();
      g.translate(p.x + p.dx * age, p.y + p.dy * age + 185 * age * age);
      g.rotate(i + age * 7);
      g.globalAlpha = 1 - age / 0.53;
      g.fillStyle = p.color;
      g.beginPath();
      g.ellipse(0, 0, 7, 3, 0, 0, 7);
      g.fill();
      g.restore();
    }
    const order = room.roster.filter((p) => p.id !== focus).concat(room.roster[focus]);
    const labels = [];
    for (const p of order) {
      const i = p.id,
        b = frame.b[i],
        [x, y] = birds[i],
        mine = i === seat,
        c = kind === 'team' ? (i % 2 ? '#ff3038' : '#0685ff') : colors[p.color % 8];
      if (b[15]) continue;
      if (b[14] || b[13]) ring(x, y, 47, b[14] ? '#65efff' : '#ffbd32', '#ffffff24');
      if (b[5] > 108) {
        g.save();
        g.globalAlpha = (b[5] - 108) / 12;
        g.strokeStyle = '#e4ffff';
        g.lineWidth = 5;
        g.beginPath();
        g.arc(x, y, (121 - b[5]) * 13, 0, 7);
        g.stroke();
        g.restore();
      }
      const pose = (poses[i] ??= { angle: 0, wing: i, face: b[2], turn: 0 });
      const speed = Math.hypot(b[16], b[17]);
      pose.angle += (limits(b[17] / (b[6] ? 600 : 490), -0.95, 0.95) - pose.angle) * (1 - Math.exp(-dt * 14));
      pose.wing += dt * (8 + Math.min(8, speed * 0.02) - b[17] * 0.009);
      if (pose.face !== b[2]) {
        pose.face = b[2];
        pose.turn = 1;
      }
      pose.turn = Math.max(0, pose.turn - dt * 7);
      if (!sakin && speed > 150) {
        g.save();
        g.translate(x, y);
        g.rotate(Math.atan2(b[17], b[16]));
        g.lineCap = 'round';
        for (let j = -1; j <= 1; j++) {
          const q = (T * 3 + j * 0.28 + 1) % 1,
            length = b[6] ? 115 : 42;
          g.strokeStyle = b[6] && j === 0 ? c : '#e4ffff';
          g.lineWidth = b[6] ? 6 : 2;
          g.globalAlpha = (1 - q) * (b[6] ? 0.96 : 0.66);
          g.beginPath();
          g.moveTo(-22 - q * length, j * 12);
          g.lineTo(-42 - q * length * 1.6, j * 15);
          g.stroke();
        }
        g.restore();
      }
      if (!sakin && b[7]) {
        for (let j = 0; j < 3; j++) {
          const a = T * 13 + j * 2.094;
          ring(x + Math.cos(a) * 27, y - 24 + Math.sin(a) * 7, 3, '#fff599', '#ffbd27');
        }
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
      kus(
        x,
        y,
        b[7] ? 0.65 : sakin ? 0 : pose.angle,
        b[2],
        pose.wing,
        (mine ? 1.06 : 0.91) * (sakin ? 1 : 1 - 0.15 * pose.turn),
        p.skin ? { ...KUS.marti, marti: true, b: Simit.skins[p.skin][2] } : KUS.marti,
        b[6],
        c,
      );
      g.save();
      let ly = y - 45;
      const overlap = (xx, yy) => Math.abs(xx - x) < 110 && Math.abs(yy - ly) < 34;
      if (!mine && (kind === 'royale' || scale < 0.62)) {
        if (overlap(birds[focus][0], birds[focus][1] - 45) || labels.some(([a, b]) => overlap(a, b)))
          ly = y + 43;
        if (overlap(birds[focus][0], birds[focus][1] - 45) || labels.some(([a, b]) => overlap(a, b))) {
          g.restore();
          continue;
        }
        labels.push([x, ly]);
      }
      g.translate(limits(x, 52 / scale, width - 52 / scale), ly);
      const size = Math.max(15, Math.min(25, 13 / scale));
      g.font = '1000 ' + size + 'px Nunito,sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const label =
        (mine ? 'SEN' : (p.bot ? '◇ ' : '') + p.name.slice(0, 9)) +
        ' · ' +
        (kind === 'team'
          ? b[12]
          : kind === 'royale' || kind === 'raid'
            ? '♥' + b[11]
            : ['duel', 'ranked'].includes(kind)
              ? b[9]
              : b[3]);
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
    if (w < width * scale && kind !== 'school') {
      g.save();
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.translate(w / 2 - 52, Math.max(top + 3, y0 - 65));
      g.fillStyle = '#071a39bd';
      g.beginPath();
      g.roundRect(0, 0, 104, 48, 12);
      g.fill();
      g.save();
      g.clip();
      if (kind === 'royale') {
        g.strokeStyle = '#ffd246';
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(52, 23, (frame.zone * 94) / width, frame.zone * 0.06, 0, 0, 7);
        g.stroke();
      }
      if (kind === 'team') {
        g.fillStyle = '#05baff';
        g.fillRect(2, 15, 5, 16);
        g.fillStyle = '#ff5151';
        g.fillRect(97, 15, 5, 16);
      }
      if (frame.boss) {
        g.fillStyle = '#ff5353';
        g.fillRect((frame.boss[0] * 94) / width + 2, frame.boss[1] * 0.06 + 2, 6, 6);
      }
      g.restore();
      for (const [i, [x, y]] of birds.entries()) {
        if (frame.b[i][15]) continue;
        g.fillStyle = i === seat ? '#ffe149' : '#e1f7ff';
        g.beginPath();
        g.arc(5 + (x * 94) / width, 5 + y * 0.06, i === seat ? 4 : 2, 0, 7);
        g.fill();
      }
      g.restore();
    }
    if (touch && !watching) joystick();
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

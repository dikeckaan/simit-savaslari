import { league } from './lig.js';
import { WebSocketServer } from 'ws';
import { randomBytes, randomInt } from 'node:crypto';
import { bird, match, results, step, snapshot, CAP, HZ } from './arena.js';

const send = (ws, data) => {
  if (ws?.readyState === 1 && ws.bufferedAmount < 32768) ws.send(JSON.stringify(data));
};
const avatar = (p) => ({ id: p.id, name: p.name, color: p.color, bot: p.bot, skin: p.skin });
export function odalar(server, clean, limit, db) {
  const lig = league(db, clean),
    active = new Map();
  const wss = new WebSocketServer({ noServer: true, maxPayload: 768, perMessageDeflate: false });
  const rooms = new Map(),
    tokens = new Map();
  const time = () => performance.now();
  function range(r) {
    return [...r.members.values()];
  }
  function broadcast(r, data) {
    for (const p of [...range(r), ...r.viewers.values()]) send(p.ws, data);
  }
  function info(r) {
    const roster = r.game ? r.game.birds.map(avatar) : range(r).map(avatar);
    broadcast(r, {
      type: 'room',
      kind: r.kind,
      map: r.map,
      cap: r.cap,
      results: r.results,
      watch: r.viewers.size,
      code: r.code,
      quick: r.quick,
      phase: r.phase,
      host: r.host,
      roster,
      left: Math.max(0, Math.ceil((r.until - time()) / 1000)),
      round: r.round,
      online: range(r)
        .filter((p) => p.ws)
        .map((p) => p.id),
      votes: range(r)
        .filter((p) => p.vote)
        .map((p) => p.id),
    });
    r.last = time();
  }
  function drop(p) {
    const r = p.room;
    tokens.delete(p.token);
    if (p.id < 0) {
      r.viewers.delete(p.id);
      return info(r);
    }
    if (p.uid) active.delete(p.uid);
    r.members.delete(p.id);
    if (r.rated && r.game && r.phase !== 'end') {
      lig.finish(p.uid, r.kind, { ...results(r.game)[p.id], place: 2 }, true, true);
      r.forfeit = p.id;
      r.phase = 'run';
      r.game.done = true;
    } else if (r.game) r.game.birds[p.id].bot = true;
    if (r.rated && r.phase === 'wait') r.until = time() + 60000;
    if (!r.members.size) {
      for (const v of r.viewers.values()) {
        tokens.delete(v.token);
        v.ws.player = null;
        v.ws.close(4011, 'Oda kapandı');
      }
      rooms.delete(r.code);
      return;
    }
    if (r.host === p.id) r.host = range(r).find((q) => q.ws)?.id ?? range(r)[0].id;
    info(r);
  }
  function start(r) {
    r.phase = 'count';
    r.until = time() + 3000;
    r.round++;
    r.results = undefined;
    r.game = match(
      range(r).map((p) => ({ ...bird(p.id, p.name, p.color, !p.ws && !r.rated), skin: p.skin })),
      r.kind,
      r.map,
      [...range(r), ...r.viewers.values()].every((p) => p.wide),
    );
    r.game.legacy = r.v === 2;
    info(r);
    broadcast(r, snapshot(r.game));
  }
  function join(ws, msg) {
    if (![2, 4].includes(msg.v)) return ws.close(4001, 'Sürümü güncelle');
    let p = tokens.get(msg.token);
    if (!p) {
      if (msg.token) return ws.close(4002, 'Oturum sona erdi');
      const name = clean(msg.name);
      if (!name) return ws.close(4003, 'Başka bir takma ad seç');
      const user = msg.v === 4 ? lig.identify(msg.auth, name) : null;
      if (msg.v === 4 && !user) return ws.close(4003, 'Geçersiz profil');
      if (user && msg.mode === 'hub') {
        if (msg.op === 'delete' && active.has(user.id)) return ws.close(4003, 'Önce maçtan ayrıl');
        send(
          ws,
          lig.hub(user.id, msg, (id) => {
            const q = active.get(id);
            return q?.ws && !q.room.quick && q.room.phase === 'wait' ? q.room.code : '';
          }),
        );
        return ws.close(1000);
      }
      const quick = msg.mode === 'quick',
        watch = msg.mode === 'watch' && user;
      if (user && !watch && active.has(user.id)) return ws.close(4003, 'Önce açık maçından ayrıl');
      const kind =
        msg.v === 4 && typeof msg.kind === 'string' && Object.hasOwn(Simit.modes, msg.kind)
          ? msg.kind
          : 'classic';
      const rated = kind === 'ranked',
        cap = Simit.modes[kind][1],
        map =
          Number.isInteger(msg.map) && Simit.maps[msg.map] && msg.v === 4 && !rated && kind !== 'cup'
            ? msg.map
            : 0;
      if (msg.mode === 'create' && ['ranked', 'cup', 'school'].includes(kind))
        return ws.close(4003, 'Hızlı maç seç');
      let r = quick
        ? [...rooms.values()].find(
            (r) =>
              r.quick &&
              r.phase === 'wait' &&
              r.v === msg.v &&
              r.kind === kind &&
              r.map === map &&
              r.members.size < cap,
          )
        : null;
      if (msg.mode === 'join' || watch) {
        r = rooms.get(msg.code);
        if (!r || r.quick || r.v !== msg.v) return ws.close(4004, 'Oda bulunamadı');
        if (!watch && r.phase !== 'wait') return ws.close(4005, 'Maç başlamış');
        if (watch && r.game?.width > (r.kind === 'royale' ? 1800 : 1000) && !msg.wide)
          return ws.close(4001, 'İzlemek için güncelle');
        if (watch ? r.viewers.size >= 16 : r.members.size >= r.cap) return ws.close(4006, 'Oda dolu');
      }
      if (!r) {
        if (!quick && msg.mode !== 'create') return ws.close(4007);
        if (rooms.size >= 120) return ws.close(4008, 'İskele dolu');
        let code;
        do {
          code = String(randomInt(100000, 1000000));
        } while (rooms.has(code));
        r = {
          code,
          quick,
          kind,
          cap,
          map,
          rated,
          v: msg.v,
          viewers: new Map(),
          phase: 'wait',
          members: new Map(),
          host: 0,
          round: 0,
          until: time() + (quick ? (rated ? 60000 : kind === 'school' ? 0 : 6500) : 600000),
        };
        rooms.set(code, r);
      }
      let id = watch ? -1 : 0;
      while (r.viewers.has(id)) id--;
      while (r.members.has(id)) id++;
      p = {
        id,
        name,
        wide: msg.v === 4 && msg.wide === true,
        uid: user?.id,
        skin: user?.skin,
        color: Number.isInteger(msg.color) && msg.color >= 0 && msg.color < CAP ? msg.color : id,
        room: r,
        token: randomBytes(24).toString('base64url'),
      };
      (watch ? r.viewers : r.members).set(id, p);
      if (user && !watch) active.set(user.id, p);
      tokens.set(p.token, p);
      if (quick && r.members.size === cap) r.until = Math.min(r.until, time() + 1000);
    }
    if (p.ws) {
      p.ws.player = null;
      p.ws.close(4009, 'Bağlantı yenilendi');
    }
    p.ws = ws;
    ws.player = p;
    const r = p.room;
    if (r.game && p.id >= 0) r.game.birds[p.id].bot = false;
    send(ws, { type: 'seat', id: p.id, token: p.token });
    info(r);
    if (r.game) send(ws, snapshot(r.game));
  }
  server.on('upgrade', (req, socket, head) => {
    const origin = req.headers.origin,
      ip = req.headers['cf-connecting-ip'] || socket.remoteAddress;
    const ok =
      !origin ||
      [
        'null',
        'file://',
        'https://appassets.androidplatform.net',
        'https://simit.kaandikec.com',
        'https://' + req.headers.host,
        'http://' + req.headers.host,
      ].includes(origin);
    if (!ok || req.url !== '/arena' || wss.clients.size >= 600 || !limit(ip, 'ws', 50))
      return socket.destroy();
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws));
  });
  wss.on('connection', (ws) => {
    let last = time(),
      count = 0;
    ws.alive = true;
    ws.on('pong', () => (ws.alive = true));
    ws.on('error', () => ws.terminate());
    const idle = setTimeout(() => {
      if (!ws.player) ws.terminate();
    }, 7000);
    ws.on('message', (data, binary) => {
      if (ws.readyState !== 1) return;
      if (time() - last >= 1000) {
        last = time();
        count = 0;
      }
      if (++count > 55 || binary) return ws.close(4007);
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        return ws.close(4007);
      }
      if (!msg || typeof msg !== 'object') return ws.close(4007);
      const p = ws.player;
      if (!p) return join(ws, msg);
      const r = p.room;
      if (msg.type === 'leave') {
        ws.player = null;
        drop(p);
        return ws.close();
      }
      if (p.id < 0) return;
      if (r.phase === 'wait' && !r.quick && r.host === p.id && msg.type === 'start') start(r);
      if (!r.rated && r.phase === 'end' && msg.type === 'again' && !p.vote) {
        p.vote = true;
        if (!r.replay) r.replay = time() + 9000;
        info(r);
      }
      if (
        r.phase === 'run' &&
        msg.type === 'move' &&
        Number.isFinite(msg.x) &&
        Number.isFinite(msg.y) &&
        Math.abs(msg.x) <= 1 &&
        Math.abs(msg.y) <= 1
      ) {
        const i = r.game.birds[p.id].input;
        i.x = msg.x;
        i.y = msg.y;
        i.dash ||= msg.dash === true;
        i.wind ||= msg.wind === true;
        p.moved = time();
      }
    });
    ws.on('close', () => {
      clearTimeout(idle);
      const p = ws.player;
      if (!p) return;
      if (p.id < 0) return drop(p);
      p.ws = null;
      p.expire = time() + 15000;
      if (p.room.game) p.room.game.birds[p.id].input = {};
      info(p.room);
    });
  });
  const pulse = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.alive) ws.terminate();
      else {
        ws.alive = false;
        ws.ping();
      }
    }
  }, 12000);
  const clock = setInterval(() => {
    const now = time();
    for (const r of rooms.values()) {
      for (const p of r.members.values()) if (!p.ws && now > p.expire) drop(p);
      if (!r.members.size) continue;
      if (r.phase === 'run') {
        const m = r.game;
        for (const p of r.members.values()) if (now - p.moved > 450) m.birds[p.id].input = {};
        const goal = Math.min(m.max, Math.floor(((now - r.until) * HZ) / 1000));
        const prev = m.tick;
        while (!m.done && m.tick < goal && m.tick - prev < 6) step(m);
        if (m.done || prev >> 1 !== m.tick >> 1) broadcast(r, snapshot(m));
        if (m.done) {
          r.results = results(m);
          for (const row of r.results) {
            if (r.forfeit != null) row.place = row.id === r.forfeit ? 2 : 1;
            row.tie =
              row.place === 1 &&
              r.results.filter((x) => x.place === 1).length > 1 &&
              !['team', 'raid'].includes(r.kind) &&
              r.forfeit == null;
            if (r.kind === 'team') row.tie = r.results[0].team === r.results[1].team;
            const q = r.members.get(row.id);
            if (q?.uid) row.reward = lig.finish(q.uid, r.kind, row, r.quick);
          }
          r.phase = 'end';
          r.until = now + 60000;
          info(r);
        }
        continue;
      }
      if (r.phase === 'end' && r.replay) {
        const votes = range(r).filter((p) => p.vote && p.ws);
        if (votes.length && (votes.length === r.members.size || now >= r.replay)) {
          for (const p of r.members.values())
            if (!votes.includes(p)) {
              if (p.ws) {
                p.ws.player = null;
                p.ws.close(4010, 'Rövanş başladı');
              }
              drop(p);
            }
          for (const p of votes) p.vote = false;
          r.replay = 0;
          start(r);
          continue;
        }
      }
      if (now >= r.until) {
        if (r.phase === 'wait' && r.quick && (!r.rated || range(r).filter((p) => p.ws).length === 2))
          start(r);
        else if (r.phase === 'count') {
          r.phase = 'run';
          info(r);
        } else
          for (const p of r.members.values()) {
            if (p.ws) {
              p.ws.player = null;
              p.ws.close(4011, r.rated && r.phase === 'wait' ? 'Rakip bulunamadı' : 'Oda kapandı');
            }
            drop(p);
          }
      } else if (now - r.last >= 1000) info(r);
    }
  }, 1000 / HZ);
  server.on('close', () => {
    clearInterval(clock);
    clearInterval(pulse);
    wss.close();
  });
  return () => {
    for (const ws of wss.clients) ws.terminate();
  };
}

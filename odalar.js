import { WebSocketServer } from 'ws';
import { randomBytes, randomInt } from 'node:crypto';
import { bird, match, step, snapshot, CAP, HZ } from './arena.js';

const send = (ws, data) => {
  if (ws?.readyState === 1 && ws.bufferedAmount < 32768) ws.send(JSON.stringify(data));
};
const avatar = (p) => ({ id: p.id, name: p.name, color: p.color, bot: p.bot });
export function odalar(server, clean, limit) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 768, perMessageDeflate: false });
  const rooms = new Map(),
    tokens = new Map();
  const time = () => performance.now();
  function range(r) {
    return [...r.members.values()];
  }
  function broadcast(r, data) {
    for (const p of r.members.values()) send(p.ws, data);
  }
  function info(r) {
    const roster = r.game ? r.game.birds.map(avatar) : range(r).map(avatar);
    broadcast(r, {
      type: 'room',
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
    r.members.delete(p.id);
    if (r.game) r.game.birds[p.id].bot = true;
    if (!r.members.size) {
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
    r.game = match(range(r).map((p) => bird(p.id, p.name, p.color, !p.ws)));
    info(r);
    broadcast(r, snapshot(r.game));
  }
  function join(ws, msg) {
    if (msg.v !== 2) return ws.close(4001, 'Sürümü güncelle');
    let p = tokens.get(msg.token);
    if (!p) {
      if (msg.token) return ws.close(4002, 'Oturum sona erdi');
      const name = clean(msg.name);
      if (!name) return ws.close(4003, 'Başka bir takma ad seç');
      const quick = msg.mode === 'quick';
      let r = quick
        ? [...rooms.values()].find((r) => r.quick && r.phase === 'wait' && r.members.size < CAP)
        : null;
      if (msg.mode === 'join') {
        r = rooms.get(msg.code);
        if (!r || r.quick) return ws.close(4004, 'Oda bulunamadı');
        if (r.phase !== 'wait') return ws.close(4005, 'Maç başlamış');
        if (r.members.size >= CAP) return ws.close(4006, 'Oda dolu');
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
          phase: 'wait',
          members: new Map(),
          host: 0,
          round: 0,
          until: time() + (quick ? 11000 : 600000),
        };
        rooms.set(code, r);
      }
      let id = 0;
      while (r.members.has(id)) id++;
      p = {
        id,
        name,
        color: Number.isInteger(msg.color) && msg.color >= 0 && msg.color < CAP ? msg.color : id,
        room: r,
        token: randomBytes(24).toString('base64url'),
      };
      r.members.set(id, p);
      tokens.set(p.token, p);
      if (quick && r.members.size === CAP) r.until = Math.min(r.until, time() + 1000);
    }
    if (p.ws) {
      p.ws.player = null;
      p.ws.close(4009, 'Bağlantı yenilendi');
    }
    p.ws = ws;
    ws.player = p;
    const r = p.room;
    if (r.game) r.game.birds[p.id].bot = false;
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
      if (r.phase === 'wait' && !r.quick && r.host === p.id && msg.type === 'start') start(r);
      if (r.phase === 'end' && msg.type === 'again' && !p.vote) {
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
        const goal = Math.min(HZ * 90, Math.floor(((now - r.until) * HZ) / 1000));
        const prev = m.tick;
        while (m.tick < goal && m.tick - prev < 6) step(m);
        if (prev >> 1 !== m.tick >> 1) broadcast(r, snapshot(m));
        if (m.tick === 90 * HZ) {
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
        if (r.phase === 'wait' && r.quick) start(r);
        else if (r.phase === 'count') {
          r.phase = 'run';
          info(r);
        } else
          for (const p of r.members.values()) {
            if (p.ws) {
              p.ws.player = null;
              p.ws.close(4011, 'Oda kapandı');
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

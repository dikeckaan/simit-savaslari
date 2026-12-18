import './public/rota.js';
const { modes } = globalThis.Simit;
export const HZ = 30,
  CAP = 8;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const bots = [
  'Lodos',
  'Çıtır',
  'Poyraz',
  'Gaga',
  'Köpük',
  'Fener',
  'Tuzlu',
  'Maviş',
  'Kumru',
  'Çay',
  'Şimşek',
  'Atlas',
  'Fırtına',
  'Ada',
  'Bulut',
  'Çınar',
];
export function bird(id, name, color, bot = false) {
  const a = (id * Math.PI) / 4;
  return {
    id,
    name,
    color,
    bot,
    x: 500 + 315 * Math.cos(a),
    y: 300 + 178 * Math.sin(a),
    dx: id === 0 ? -1 : 1,
    dy: 0,
    face: id === 0 ? -1 : 1,
    vx: 0,
    vy: 0,
    score: 0,
    hits: 0,
    taken: 0,
    cd: 0,
    wind: 0,
    dash: 0,
    stun: 0,
    shield: 0,
    input: {},
    hp: 5,
    bag: 0,
    boost: 0,
    guard: 0,
    dead: 0,
    dives: 0,
  };
}
export function match(players, mode = 'classic', map = 0, wide = false) {
  const [, cap, sec] = modes[mode],
    royal = mode === 'royale',
    width = wide ? Simit.widths[mode] : royal ? 1800 : 1000;
  const birds = Array.from(
    { length: cap },
    (_, i) => players.find((p) => p.id === i) || bird(i, bots[i], i % 8, true),
  );
  for (const p of birds) {
    if (mode === 'classic' && !wide) continue;
    const a = (p.id * Math.PI * 2) / cap;
    p.x = width / 2 + width * 0.3 * Math.cos(a);
    p.y = 300 + 195 * Math.sin(a);
    if (mode === 'team') {
      p.x = p.id % 2 ? width - 185 : 185;
      p.y = 140 + Math.floor(p.id / 2) * 165;
    }
    if (royal) {
      p.x = width / 2 + (width / 2 - 240) * Math.cos(a);
      p.y = 305 + 224 * Math.sin(a);
    }
    if (mode === 'school') {
      p.x = 500;
      p.y = 310;
    }
    p.face = p.dx = p.x > width / 2 ? -1 : 1;
  }
  const m = {
    mode,
    width,
    birds,
    map,
    tick: 0,
    food: [],
    next: 0,
    max: sec * HZ,
    done: false,
    zone: width / 2 + 40,
    task: 0,
    shots: [],
    round: 1,
  };
  if (mode === 'raid') m.boss = { x: width / 2, y: 130, hp: 16, max: 16 };
  return m;
}
function toss(m, x, y, vx, vy, value, lock = 0) {
  m.food.push({ id: m.next++, x, y, vx, vy, value, lock });
}
function spawn(m) {
  const { tick: t, mode, width, map } = m;
  if (mode === 'school') {
    if (m.task === 2 && !m.food.length) toss(m, 500, 310, 0, 0, 1);
    return;
  }
  const duel = ['ranked', 'duel'].includes(mode);
  const every = mode === 'royale' ? 7 : duel ? 37 : mode === 'raid' ? 21 : 12;
  if (t % every !== 1 || m.food.length > 26) return;
  const side = Math.random() < 0.5 ? 1 : -1;
  const x =
    mode === 'royale'
      ? 100 + Math.random() * (width - 200)
      : map === 2
        ? width / 2 + side * width * 0.185
        : width * (0.16 + Math.random() * 0.68);
  const power = !m.legacy && t > 120 && t % (every * (map === 3 ? 5 : 9)) === 1;
  const v = power ? (Math.random() < 0.5 ? -1 : -2) : t > m.max - 450 && Math.random() < 0.5 ? 3 : 1;
  toss(m, x, 586, side * (50 + Math.random() * 122), -456 - Math.random() * 141, v);
}
const duels = new Set(['ranked', 'duel']);
const allied = (m, p, q) => m.mode === 'raid' || (m.mode === 'team' && p.id % 2 === q.id % 2);
function think(m, p) {
  let target,
    best = Infinity;
  const danger = m.mode === 'royale' && dist(p, { x: m.width / 2, y: 305 }) > m.zone - 50;
  if (danger) target = { x: m.width / 2, y: 305 };
  else if (m.mode === 'team' && p.bag >= 2) target = { x: p.id % 2 ? m.width - 55 : 55, y: 305 };
  else if (m.boss) {
    const danger = m.shots.find((s) => s[2] > 0 && Math.hypot(p.x - s[0], p.y - s[1]) < 86);
    target = danger ? { x: p.x, y: p.y < 300 ? 500 : 90 } : m.boss;
  } else {
    for (const f of m.food) {
      const d = dist(f, p) / (f.value === 3 ? 2 : 1);
      if (d < best) {
        best = d;
        target = f;
      }
    }
    for (const q of m.birds) {
      if (p === q || q.dead || allied(m, p, q)) continue;
      const d = dist(q, p);
      if (
        duels.has(m.mode) ||
        (m.mode === 'royale' && d < 340 && d < best) ||
        ((q.score || q.bag) && d < 140 && d < best && !q.shield)
      ) {
        best = d;
        target = q;
      }
    }
  }
  target ||= { x: m.width / 2 + 210 * Math.cos(p.id), y: 290 + 155 * Math.sin(p.id) };
  const a = Math.atan2(target.y - p.y, target.x - p.x) + Math.random() * 0.48 - 0.24;
  const dash =
    (target === m.boss || (target.id != null && target.hp != null)) &&
    dist(target, p) < 172 &&
    Math.random() < 0.45;
  p.input = { x: Math.cos(a), y: Math.sin(a), dash, wind: best < 82 && Math.random() < 0.025 };
}
function move(m, p) {
  if (p.dead) return;
  if (p.bot && (m.tick + p.id) % 9 === 0) think(m, p);
  for (const k of ['cd', 'wind', 'dash', 'stun', 'shield', 'boost', 'guard']) if (p[k]) p[k]--;
  const i = p.input,
    len = Math.hypot(i.x || 0, i.y || 0);
  if (!p.stun && !p.dash) {
    if (len > 0.08) {
      p.dx = i.x / len;
      p.dy = i.y / len;
      if (Math.abs(p.dx) > 0.15) p.face = Math.sign(p.dx);
    }
    if (i.dash && !p.cd) {
      p.dash = 6;
      p.cd = 36;
      p.dives++;
    }

    const speed = p.dash ? 890 : Math.min(1, len) * (p.bot ? 182 : 292) * (p.boost ? 1.35 : 1);
    p.vx = p.dx * speed;
    p.vy = p.dy * speed;
  }
  if (i.wind && !p.wind && !p.stun) p.wind = 120;
  i.dash = i.wind = false;
  p.x = clamp(p.x + p.vx / HZ, 30, m.width - 30);
  p.y = clamp(p.y + p.vy / HZ, 40, 569);
  if (m.mode === 'team' && dist(p, { x: p.id % 2 ? m.width - 55 : 55, y: 305 }) < 81) {
    p.score += p.bag;
    p.bag = 0;
  }
  if (m.mode === 'royale' && dist(p, { x: m.width / 2, y: 305 }) > m.zone && m.tick % 27 === 0) damage(m, p);
}
function damage(m, p) {
  if (p.dead) return;
  if (p.guard) {
    p.guard = 0;
    return;
  }
  if (--p.hp <= 0) {
    p.dead = m.tick;
    p.dash = 0;
  }
}
function fight(m) {
  for (const p of m.birds) {
    if (p.dead || p.stun || (!p.dash && p.wind !== 120)) continue;
    for (const q of m.birds) {
      if (p === q || q.dead || q.shield || q.dash || allied(m, p, q)) continue;
      const d = dist(p, q),
        hit = p.dash && d < 51;
      if (!hit && !(p.wind === 120 && d < 150)) continue;
      if (q.guard) {
        q.guard = 0;
        q.shield = 15;
        continue;
      }
      q.shield = 36;
      q.stun = 5;
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      q.vx = Math.cos(a) * 385;
      q.vy = Math.sin(a) * 385;
      if (!hit) continue;
      p.hits++;
      if (duels.has(m.mode)) {
        if (p.hits >= 3) m.done = true;
        continue;
      }
      if (m.mode === 'royale') {
        damage(m, q);
        continue;
      }
      const k = m.mode === 'team' ? 'bag' : 'score';
      for (let j = 0; j < 2 && q[k] && m.food.length < 40; j++) {
        q[k]--;
        toss(m, q.x, q.y, (j ? 1 : -1) * 145, -210, 1, 6);
      }
    }
  }
}
function raid(m) {
  const boss = m.boss,
    t = m.tick;
  boss.x = m.width / 2 + m.width * 0.32 * Math.sin(t / 55);
  boss.y = 180 + 100 * Math.cos(t / 32);
  const live = m.birds.filter((p) => !p.dead);
  for (const p of live) {
    if (p.dash && dist(p, boss) < 69 && p.lastDive !== p.dives) {
      p.hits++;
      p.lastDive = p.dives;
      boss.hp--;
      p.shield = 26;
      if (boss.hp <= 0) {
        if (m.round === 2) {
          m.done = true;
          return;
        }
        m.round = 2;
        boss.hp = boss.max = 22;
        m.shots = [];
        break;
      }
    }
  }
  if (t % (m.round === 1 ? 69 : 48) === 0)
    for (const p of live) m.shots.push([Math.round(p.x), Math.round(p.y), 32]);
  m.shots = m.shots.filter((s) => {
    if (--s[2] === 0)
      for (const p of live)
        if (!p.shield && !p.dash && !p.dead && Math.hypot(p.x - s[0], p.y - s[1]) < 81) {
          damage(m, p);
          p.shield = 36;
        }
    return s[2] > -6;
  });
}
export function step(m) {
  if (m.done) return;
  m.tick++;
  spawn(m);
  if (m.mode === 'royale') m.zone = Math.max(40, (m.width / 2 + 40) * (1 - m.tick / m.max) ** 1.5);
  for (const p of m.birds) move(m, p);
  fight(m);
  if (m.boss) raid(m);
  if (m.mode === 'school') {
    const p = m.birds[0],
      near = dist(p, { x: 700, y: 310 });
    if ([p.x < 390, p.x > 610, p.taken > 0, p.dash && near < 62, p.wind === 120 && near < 150][m.task])
      m.task++;
    if (m.task === 5) m.done = true;
  }
  m.food = m.food.filter((f) => {
    f.x += f.vx / HZ;
    f.y += f.vy / HZ;
    if (m.mode !== 'school') {
      f.vy += 350 / HZ;
      if (m.map === 1) f.vx += 3 * Math.sin(m.tick / 48);
    }
    if (f.x < 15 || f.x > m.width - 15) {
      f.x = clamp(f.x, 15, m.width - 15);
      f.vx *= -1;
    }
    if (f.y < 18) {
      f.y = 18;
      f.vy = Math.abs(f.vy);
    }
    if (f.y > 610) return false;
    if (f.lock > 0) {
      f.lock--;
      return true;
    }
    let winner,
      near = 38;
    for (const p of m.birds) {
      const d = dist(f, p);
      if (!p.dead && !p.stun && d < near) {
        winner = p;
        near = d;
      }
    }
    if (!winner) return true;
    if (f.value === -1) winner.boost = 135;
    else if (f.value === -2) winner.guard = 180;
    else {
      winner[m.mode === 'team' ? 'bag' : 'score'] += f.value;
      winner.taken++;
      if (m.boss || (m.mode === 'royale' && winner.taken % 3 === 0)) winner.hp = Math.min(5, winner.hp + 1);
    }
    return false;
  });
  if (
    m.tick >= m.max ||
    (m.mode === 'royale' && m.birds.filter((p) => !p.dead).length <= 1) ||
    m.birds.every((p) => p.dead)
  )
    m.done = true;
}
export function results(m) {
  const team = [0, 0];
  for (const b of m.birds) team[b.id % 2] += b.score;
  const values = m.birds.map((p) => {
    if (duels.has(m.mode)) return p.hits * 10000 + p.score;
    if (m.mode === 'team') return team[p.id % 2];
    if (m.mode === 'royale') return p.dead ? p.dead * 100 : (m.max + 1) * 100 + p.hp * 10 + p.hits;
    return p.score;
  });
  return m.birds.map((p) => ({
    id: p.id,
    place: m.boss
      ? m.boss.hp <= 0
        ? 1
        : 2
      : m.mode === 'school'
        ? m.task === 5
          ? 1
          : 2
        : 1 + values.filter((v) => v > values[p.id]).length,
    score: p.score,
    hits: p.hits,
    taken: p.taken,
    team: team[p.id % 2],
  }));
}
export function snapshot(m) {
  const n = Math.round;
  return {
    type: 'frame',
    width: m.width,
    t: m.tick,
    zone: n(m.zone),
    boss: m.boss && [n(m.boss.x), n(m.boss.y), m.boss.hp, m.boss.max, m.round],
    shots: m.shots,
    task: m.task,
    b: m.birds.map((p) => [
      n(p.x),
      n(p.y),
      p.face,
      p.score,
      p.cd,
      p.wind,
      p.dash,
      p.stun,
      p.shield,
      p.hits,
      p.taken,
      p.hp,
      p.bag,
      p.boost,
      p.guard,
      p.dead,
      n(p.vx),
      n(p.vy),
    ]),
    f: m.food.map((p) => [p.id, n(p.x), n(p.y), p.value]),
  };
}

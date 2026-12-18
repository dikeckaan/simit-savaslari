// Tek oda için sabit 30 Hz fizik. Süreler kare cinsinden.
export const HZ = 30,
  CAP = 8;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const bots = ['Lodos', 'Çıtır', 'Poyraz', 'Gaga', 'Köpük', 'Fener', 'Tuzlu', 'Maviş'];
export function bird(id, name, color, bot = false) {
  const angle = (id * Math.PI) / 4;
  return {
    id,
    name,
    color,
    bot,
    x: 500 + 315 * Math.cos(angle),
    y: 300 + 178 * Math.sin(angle),
    dx: id === 0 ? -1 : 1,
    dy: 0,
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
  };
}
export function match(players) {
  const birds = Array.from(
    { length: CAP },
    (_, i) => players.find((p) => p.id === i) || bird(i, bots[i], i, true),
  );
  return { birds, food: [], tick: 0, next: 0 };
}
function toss(m, x, y, vx, vy, value, lock) {
  m.food.push({ id: m.next++, x, y, vx, vy, value, lock });
}
function think(p, m) {
  let target,
    best = Infinity;
  for (const f of m.food) {
    const d = distance(f, p) / f.value;
    if (d < best) {
      best = d;
      target = f;
    }
  }
  for (const q of m.birds) {
    const d = distance(q, p);
    if (q !== p && q.score && !q.shield && d < 160 && d < best) {
      target = q;
      best = d;
    }
  }
  target ||= { x: 500, y: 320 };
  const a = Math.atan2(target.y - p.y, target.x - p.x) + Math.random() * 0.36 - 0.18;
  p.input = {
    x: Math.cos(a),
    y: Math.sin(a),
    dash: !!target.score && Math.random() < 0.51,
    wind: best < 85 && Math.random() < 0.045,
  };
}
export function step(m) {
  if (m.tick >= 90 * HZ) return;
  m.tick++;
  if (m.tick % 11 === 1 && m.food.length < 22) {
    const side = Math.random() < 0.5 ? 1 : -1;
    toss(
      m,
      500 - side * Math.random() * 185,
      582,
      side * (40 + Math.random() * 185),
      -440 - Math.random() * 205,
      m.tick > 75 * HZ && Math.random() < 0.55 ? 3 : 1,
      0,
    );
  }
  for (const p of m.birds) {
    if (p.bot && (m.tick + p.id) % 9 === 0) think(p, m);
    for (const k of ['cd', 'wind', 'dash', 'stun', 'shield']) if (p[k]) p[k]--;
    const i = p.input,
      len = Math.hypot(i.x || 0, i.y || 0);
    if (!p.stun && !p.dash) {
      if (len > 0.1) {
        p.dx = i.x / len;
        p.dy = i.y / len;
      }
      if (i.dash && !p.cd) {
        p.dash = 6;
        p.cd = 42;
      }
      if (i.wind && !p.wind) p.wind = 150;
      const speed = p.dash ? 950 : Math.min(1, len) * (p.bot ? 178 : 250);
      p.vx = p.dx * speed;
      p.vy = p.dy * speed;
    }
    i.dash = i.wind = false;
    p.x = clamp(p.x + p.vx / HZ, 30, 970);
    p.y = clamp(p.y + p.vy / HZ, 36, 572);
  }
  for (const p of m.birds)
    for (const q of m.birds) {
      if (p === q || q.shield || q.dash || p.stun) continue;
      const d = distance(p, q),
        hit = p.dash && d < 52;
      if (!hit && !(p.wind === 150 && d < 155)) continue;
      q.shield = 32;
      q.stun = 7;
      p.hits++;
      const a = Math.atan2(q.y - p.y, q.x - p.x);
      q.vx = Math.cos(a) * 420;
      q.vy = Math.sin(a) * 420;
      if (hit)
        for (let j = 0; j < 2 && q.score && m.food.length < 40; j++) {
          q.score--;
          toss(m, q.x, q.y, (j ? 1 : -1) * 170, -235, 1, 6);
        }
    }
  m.food = m.food.filter((f) => {
    f.x += f.vx / HZ;
    f.y += f.vy / HZ;
    f.vy += 420 / HZ;
    if (f.x < 15 || f.x > 985) {
      f.x = clamp(f.x, 15, 985);
      f.vx *= -1;
    }
    if (f.y < 18) {
      f.y = 18;
      f.vy = Math.abs(f.vy);
    }
    if (f.y > 607) return false;
    if (f.lock > 0) {
      f.lock--;
      return true;
    }
    let winner,
      near = 39;
    for (const p of m.birds) {
      const d = distance(f, p);
      if (!p.stun && d < near) {
        winner = p;
        near = d;
      }
    }
    if (!winner) return true;
    winner.score += f.value;
    winner.taken++;
    return false;
  });
}
export function snapshot(m) {
  const n = Math.round;
  return {
    type: 'frame',
    t: m.tick,
    b: m.birds.map((p) => [
      n(p.x),
      n(p.y),
      p.dx < 0 ? -1 : 1,
      p.score,
      p.cd,
      p.wind,
      p.dash,
      p.stun,
      p.shield,
      p.hits,
      p.taken,
    ]),
    f: m.food.map((p) => [p.id, n(p.x), n(p.y), p.value]),
  };
}

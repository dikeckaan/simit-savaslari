import { createHash, randomBytes } from 'node:crypto';
import './public/rota.js';
const key = () => randomBytes(5).toString('hex').toUpperCase();
const hash = (id) => createHash('sha256').update(id).digest('hex');
const week = (t) => Math.floor((t + 3 * 86400000) / 604800000);
const month = (t) => new Date(t).toISOString().slice(0, 7);
const day = (t) => Math.floor(t / 86400000);
export function league(db, clean, now = Date.now) {
  db.exec(`CREATE TABLE IF NOT EXISTS pilot (
 id TEXT PRIMARY KEY, auth TEXT UNIQUE, name TEXT, season TEXT, rating INTEGER DEFAULT 500, ranked INTEGER DEFAULT 0,
 xp INTEGER DEFAULT 0, coins INTEGER DEFAULT 45, wins INTEGER DEFAULT 0, hits INTEGER DEFAULT 0,
 food INTEGER DEFAULT 0, games INTEGER DEFAULT 0, skin INTEGER DEFAULT 0, owned INTEGER DEFAULT 1,
 week INTEGER DEFAULT 0, cup INTEGER DEFAULT -1, day INTEGER DEFAULT 0, daily INTEGER DEFAULT 0, clan TEXT,
 history TEXT DEFAULT '[]');
 CREATE INDEX IF NOT EXISTS ladder ON pilot(season,rating DESC);
 CREATE INDEX IF NOT EXISTS cup_rank ON pilot(week,cup DESC);
 CREATE INDEX IF NOT EXISTS crew ON pilot(clan);
 CREATE TABLE IF NOT EXISTS friends(a TEXT,b TEXT,PRIMARY KEY(a,b));
 CREATE TABLE IF NOT EXISTS clans(id TEXT PRIMARY KEY,name TEXT);
 `);
  const run = (sql, ...args) => db.prepare(sql).run(...args);
  const get = (sql, ...args) => db.prepare(sql).get(...args);
  const all = (sql, ...args) => db.prepare(sql).all(...args);
  function identify(auth, name) {
    if (typeof auth !== 'string' || !/^\w{40,80}$/.test(auth)) return null;
    const digest = hash(auth);
    const user = get('SELECT id,skin,name FROM pilot WHERE auth=?', digest);
    if (user) {
      if (name !== user.name) run('UPDATE pilot SET name=? WHERE id=?', name, user.id);
      return user;
    }
    const id = key();
    run('INSERT INTO pilot(id,auth,name,season) values(?,?,?,?)', id, digest, name, month(now()));
    return { id, skin: 0 };
  }
  function pilot(id) {
    const p = get('SELECT * FROM pilot WHERE id=?', id);
    const t = now();
    if (!p) return;
    if (p.season !== month(t)) Object.assign(p, { season: month(t), ranked: 0, rating: 500 });
    if (p.week !== week(t)) Object.assign(p, { week: week(t), cup: -1 });
    if (p.day !== day(t)) Object.assign(p, { day: day(t), daily: 0 });
    delete p.auth;
    return p;
  }
  function finish(id, mode, result, eligible = true, forfeit = false) {
    const p = pilot(id);
    if (!p || mode === 'school') return;
    const win = result.place === 1 && !result.tie && !forfeit;
    const ranked = mode === 'ranked' && eligible,
      pts = ranked ? (forfeit ? -16 : result.tie ? 0 : win ? 22 : -16) : 0;
    const bonus = !forfeit && p.daily < 10 && p.daily + result.taken >= 10 ? 30 : 0;
    const coins = forfeit ? 0 : bonus + 5 + Math.min(15, result.taken) + (win ? 10 : 0);
    const xp = forfeit ? 0 : 20 + Math.min(result.hits, 10) * 3 + (win ? 20 : 0);
    const history = [
      { mode, place: result.place, score: result.score, pts, forfeit, at: now() },
      ...JSON.parse(p.history),
    ].slice(0, 8);
    run(
      `UPDATE pilot SET games=games+1,season=?,rating=?,ranked=?,xp=xp+?,coins=coins+?,wins=wins+?,hits=hits+?,
  food=food+?,week=?,cup=?,day=?,daily=?,history=? WHERE id=?`,
      p.season,
      Math.max(0, p.rating + pts),
      p.ranked + Number(ranked),
      xp,
      coins,
      Number(win && !result.tie),
      result.hits,
      result.taken,
      p.week,
      mode === 'cup' && eligible && !forfeit ? Math.max(p.cup, result.score) : p.cup,
      p.day,
      p.daily + result.taken,
      JSON.stringify(history),
      id,
    );
    return { coins, xp, pts, bonus };
  }
  function hub(id, msg, online) {
    const p = pilot(id),
      code = typeof msg.code === 'string' ? msg.code.toUpperCase().trim() : '';
    let note = '';
    if (msg.op === 'delete') {
      run('DELETE FROM friends WHERE a=? OR b=?', id, id);
      run('DELETE FROM pilot WHERE id=?', id);
      if (p.clan)
        run('DELETE FROM clans WHERE id=? AND NOT EXISTS (SELECT 1 FROM pilot WHERE clan=?)', p.clan, p.clan);
      return { type: 'deleted' };
    }
    if (msg.op === 'skin' && Number.isInteger(msg.skin) && Simit.skins[msg.skin]) {
      const bit = 1 << msg.skin,
        cost = p.owned & bit ? 0 : Simit.skins[msg.skin][1];
      if (p.coins >= cost) {
        run('UPDATE pilot SET skin=?,owned=owned|?,coins=coins-? WHERE id=?', msg.skin, bit, cost, id);
        note = 'Kuş seçildi';
      } else note = 'Yeterli susam yok.';
    }
    if (msg.op === 'friend') {
      if (code === id || !get('SELECT id FROM pilot WHERE id=?', code)) note = 'Oyuncu bulunamadı.';
      else if (get('SELECT count(*) n FROM friends WHERE a=?', id).n >= 50) note = 'Arkadaş listen dolu.';
      else {
        run('INSERT OR IGNORE INTO friends VALUES(?,?)', id, code);
        note = 'İstek kaydedildi.';
      }
    }
    if (msg.op === 'remove')
      run('DELETE FROM friends WHERE (a=? AND b=?) OR (b=? AND a=?)', id, code, code, id);
    if (msg.op === 'newClan' && !p.clan) {
      const title = clean(msg.title);
      if (!title) note = 'Başka bir sürü adı seç.';
      else {
        const k = key();
        run('INSERT INTO clans VALUES(?,?)', k, title);
        run('UPDATE pilot SET clan=? WHERE id=?', k, id);
      }
    }
    if (msg.op === 'joinClan' && !p.clan) {
      if (!get('SELECT id FROM clans WHERE id=?', code)) note = 'Sürü bulunamadı.';
      else if (get('SELECT count(*) n FROM pilot WHERE clan=?', code).n >= 24) note = 'Sürü dolu.';
      else run('UPDATE pilot SET clan=? WHERE id=?', code, id);
    }
    if (msg.op === 'leaveClan') run('UPDATE pilot SET clan=NULL WHERE id=?', id);
    const me = pilot(id);
    const friends = all(
      `SELECT id,name,CASE WHEN season=? THEN rating ELSE 500 END rating,
    EXISTS(SELECT 1 FROM friends WHERE a=? AND b=id) sent,
    EXISTS(SELECT 1 FROM friends WHERE a=id AND b=?) received
    FROM pilot WHERE id IN (SELECT a FROM friends WHERE b=? UNION SELECT b FROM friends WHERE a=?) ORDER BY sent DESC,rating DESC LIMIT 75`,
      me.season,
      id,
      id,
      id,
      id,
    );
    for (const f of friends) if (f.sent && f.received) f.room = online(f.id);
    const clan = get('SELECT * FROM clans WHERE id=?', me.clan);
    if (clan) clan.members = all('SELECT name,xp FROM pilot WHERE clan=? ORDER BY xp DESC', me.clan);
    const ranks = all(
      'SELECT name,rating FROM pilot WHERE ranked>0 AND season=? ORDER BY rating DESC LIMIT 50',
      me.season,
    );
    const cup = all('SELECT name,cup FROM pilot WHERE week=? AND cup>=0 ORDER BY cup DESC LIMIT 25', me.week);
    const clans = all(
      'SELECT clans.name,SUM(xp) xp FROM clans JOIN pilot ON pilot.clan=clans.id GROUP BY clans.id ORDER BY xp DESC LIMIT 10',
    );
    return { type: 'hub', me, clan, clans, friends, ranks, cup, note };
  }
  return { identify, finish, hub };
}

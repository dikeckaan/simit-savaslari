import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import { sunucuKur } from '../sunucu.js';

test('eski SQLite verisi iki açılışta da sadece Klasik modda kalır', async () => {
  const db = join(mkdtempSync(join(tmpdir(), 'simit-test-')), 'skor.db');
  const onceki = new DatabaseSync(db);
  onceki.exec(`CREATE TABLE skor(id INTEGER PRIMARY KEY, ad TEXT NOT NULL, skor INTEGER NOT NULL, dalga INTEGER NOT NULL, sure INTEGER NOT NULL, zaman INTEGER NOT NULL);
    INSERT INTO skor VALUES(1,'Martı',1500,3,65,1);`);
  onceki.close();
  for (let i = 0; i < 2; i++) {
    const s = sunucuKur({db});
    s.listen(0,'127.0.0.1'); await once(s,'listening');
    try {
      const liste = async mod => (await (await fetch('http://127.0.0.1:' + s.address().port + '/api/skor?mod=' + mod)).json()).tablo;
      assert.deepEqual(await liste('klasik'), [{ad:'Martı',skor:1500,dalga:3}]);
      assert.deepEqual(await liste('rahat'), []);
    } finally { s.close(); await once(s,'close'); }
  }
});

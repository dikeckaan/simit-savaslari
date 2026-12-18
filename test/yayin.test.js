import test from 'node:test';
import assert from 'node:assert/strict';
import { apple, play } from '../mobil/yayin.mjs';

test('Play yalnız dahili kanalı günceller ve sürümü doğrular', async () => {
  const calls = [];
  const mock = async (...args) => {
    calls.push(args);
    return { id: 'edit', versionCode: 3 };
  };
  await play(mock, '3', Buffer.alloc(1));
  assert.match(calls[3][0], /\/tracks\/internal$/);
  assert.equal(calls[3][2].track, 'internal');
  assert.match(calls[4][0], /:commit$/);
  await assert.rejects(play(mock, '4', Buffer.alloc(1)), /uyuşmuyor/);
  assert.equal(calls.length, 8);
  await assert.rejects(play(async () => ({ releases: [{ versionCodes: ['5'] }] }), '4'), /artmalı/);
});

test('TestFlight yalnız doğru uygulamanın dahili grubuna geçerli derlemeyi ekler', async () => {
  const group = { attributes: { isInternalGroup: true }, relationships: { app: { data: { id: '6848829965' } } } };
  const queue = [{ data: group }, { data: { attributes: { bundleId: 'com.kaandikec.simitsavaslari' } } },
    { data: [{ id: 'b', attributes: { processingState: 'VALID', version: '3' },
      relationships: { preReleaseVersion: { data: { id: 'v' } } } }],
      included: [{ id: 'v', type: 'preReleaseVersions', attributes: { version: '1.0.1', platform: 'IOS' } }] }];
  const writes = [];
  let attempts = 0;
  await apple(async (url, method, body) => {
    if (!method) return queue.shift();
    if (++attempts === 1) throw Object.assign(Error('Bekle'), { status: 404 });
    writes.push([url, method, body]);
  }, '3', '1.0.1', async ms => assert.equal(ms, 30000));
  assert.equal(attempts, 2);
  assert.equal(writes.length, 1);
  assert.match(writes[0][0], /^\/betaGroups\/[^/]+\/relationships\/builds$/);
  assert.deepEqual(writes[0].slice(1), ['POST', { data: [{ type: 'builds', id: 'b' }] }]);
  group.attributes.isInternalGroup = false;
  await assert.rejects(apple(async () => ({ data: group }), '3', '1.0.1'), /doğrulanamadı/);
});

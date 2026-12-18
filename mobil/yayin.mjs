import { sign } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const bundle = 'com.kaandikec.simitsavaslari';
const app = '6848829965';
const group = '33fad272-44d0-4e89-98cf-f47a1048be3b';
const encode = obj => Buffer.from(JSON.stringify(obj)).toString('base64url');

function jwt(header, claims, key) {
  const iat = Math.floor(Date.now() / 1000) - 10;
  const body = encode({ typ: 'JWT', ...header }) + '.' + encode({ iat, exp: iat + 900, ...claims });
  return body + '.' + sign('sha256', Buffer.from(body), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url');
}

async function request(url, options) {
  const res = await fetch(url, { ...options, redirect: 'error', signal: AbortSignal.timeout(180000) });
  if (!res.ok) throw Object.assign(Error(new URL(url).pathname + ' HTTP ' + res.status), { status: res.status });
  return res.status === 204 ? {} : res.json();
}

function api(token, base) {
  return (path, method = 'GET', data) => request(base + path, {
    method,
    headers: { Authorization: 'Bearer ' + token(), 'Content-Type': Buffer.isBuffer(data) ? 'application/octet-stream' : 'application/json' },
    body: Buffer.isBuffer(data) ? data : JSON.stringify(data)
  });
}

export async function play(call, number, bytes) {
  const path = '/androidpublisher/v3/applications/' + bundle + '/edits';
  const edit = path + '/' + (await call(path, 'POST', {})).id;
  const track = edit + '/tracks/internal';
  const current = await call(track);
  if (current.releases?.some(r => r.versionCodes?.some(n => Number(n) >= Number(number)))) {
    throw Error('Play sürüm numarası artmalı');
  }
  const result = await call('/upload' + edit + '/bundles?uploadType=media', 'POST', bytes);
  if (String(result.versionCode) !== number) throw Error('AAB sürüm numarası uyuşmuyor');
  await call(track, 'PUT', { track: 'internal', releases: [{
    versionCodes: [number], status: 'completed'
  }] });
  await call(edit + ':commit', 'POST', {});
}

export async function apple(call, number, version, pause = wait) {
  const target = '/betaGroups/' + group;
  const { data } = await call(target + '?include=app');
  if (!data.attributes.isInternalGroup || data.relationships.app.data.id !== app ||
      (await call('/apps/' + app)).data.attributes.bundleId !== bundle) {
    throw Error('TestFlight dahili grubu doğrulanamadı');
  }
  for (let attempt = 0; attempt < 50; attempt++) {
    const response = await call('/builds?filter[app]=' + app + '&filter[version]=' + number + '&include=preReleaseVersion');
    const build = response.data.find(b => b.attributes.version === number &&
      response.included?.some(v => v.type === 'preReleaseVersions' && v.id === b.relationships.preReleaseVersion.data.id &&
        v.attributes.version === version && v.attributes.platform === 'IOS'));
    if (build?.attributes.processingState === 'VALID') {
      // Apple bazen VALID durumunu grup atamasından önce gösterir.
      for (let retry = 0; ; retry++) {
        try {
          await call(target + '/relationships/builds', 'POST', { data: [{ type: 'builds', id: build.id }] });
          return;
        } catch (error) {
          if (error.status !== 404 || retry >= 5) throw error;
          await pause(30000);
        }
      }
    }
    if (build && build.attributes.processingState !== 'PROCESSING') throw Error('Apple derlemeyi reddetti');
    await wait(45000);
  }
  throw Error('TestFlight işleme süresi aşıldı');
}

async function main(target) {
  const { BUILD_NUMBER: number, ASC_KEY_ID, ASC_ISSUER_ID, ASC_PRIVATE_KEY } = process.env;
  if (!/^[1-9]\d*$/.test(number) || Number(number) < 3) throw Error('Geçersiz derleme numarası');
  if (target === 'play') {
    const account = JSON.parse(process.env.PLAY_SERVICE_ACCOUNT);
    const aud = 'https://oauth2.googleapis.com/token';
    const assertion = jwt({ alg: 'RS256' }, { iss: account.client_email, aud,
      scope: 'https://www.googleapis.com/auth/androidpublisher' }, account.private_key);
    const token = await request(aud, { method: 'POST', body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion
    }) });
    const bytes = readFileSync(new URL('./android/app/build/outputs/bundle/release/app-release.aab', import.meta.url));
    await play(api(() => token.access_token, 'https://androidpublisher.googleapis.com'), number, bytes);
  } else if (target === 'apple') {
    const token = () => jwt({ alg: 'ES256', kid: ASC_KEY_ID }, { iss: ASC_ISSUER_ID, aud: 'appstoreconnect-v1' }, ASC_PRIVATE_KEY);
    const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
    await apple(api(token, 'https://api.appstoreconnect.apple.com/v1'), number, version);
  } else throw Error('Geçersiz hedef');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv[2]).catch(error => {
    console.error(error.constructor === Error ? error.message : 'Yayın ayarları veya bağlantı kontrol edilmeli');
    process.exitCode = 1;
  });
}

// Oyun notalarından çevrimdışı, efektsiz demo albüm. Chrome, Playwright ve ffmpeg gerektirir.
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const dir = path.resolve('cikti/Bogaz-Sessions-Final');
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const p = await browser.newPage();
    await p.addScriptTag({ path: 'public/rota.js' });
    await p.addScriptTag({ path: 'public/nota.js' });
    const names = await p.evaluate(() => Simit.tracks);
    const temp = path.join(dir, 'render-' + process.pid + '.pcm');
    await p.exposeFunction('pcm', (data) => fs.appendFileSync(temp, Buffer.from(data, 'base64')));
    for (
      let id = Number(process.argv[2] || 1);
      id < names.length && id <= Number(process.argv[3] || names.length - 1);
      id++
    ) {
      const name = String(id).padStart(2, '0') + ' ' + names[id].replace(':', '.');
      fs.writeFileSync(temp, '');
      const duration = await p.evaluate(async (id) => {
        const [tempo, root, , bars] = Simit.score[id],
          step = 15 / tempo,
          len = bars[0].length;
        const count = Simit.length(id),
          end = step * count * len;
        // Render short blocks with overlapping tails, then compress the complete mix once.
        const rate = 48000,
          frames = Math.ceil((end + 2.4) * rate);
        const mix = new OfflineAudioContext(2, frames, rate);
        const buffer = mix.createBuffer(2, frames, rate);
        let seed = 81235 + id;
        const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
        const noise = mix.createBuffer(1, rate, rate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < rate; i++) samples[i] = random() * 2 - 1;
        for (let start = 0; start < count; start += 2) {
          const offset = Math.round(start * len * step * rate);
          const last = start + 2 === count;
          const ctx = new OfflineAudioContext(
            2,
            last ? frames - offset : Math.ceil((step * len * 2 + 1.1) * rate),
            rate,
          );
          const bus = ctx.createGain();
          bus.gain.value = 0.76;
          bus.connect(ctx.destination);
          const echo = ctx.createDelay();
          echo.delayTime.value = step * 3;
          const wet = ctx.createGain();
          wet.gain.value = 0.065;
          const pan = ctx.createStereoPanner();
          pan.pan.value = 0.49;
          echo.connect(wet).connect(pan).connect(bus);
          function env(t, d, v, stereo, delay) {
            const amp = ctx.createGain();
            amp.gain.setValueAtTime(0.0001, t);
            amp.gain.exponentialRampToValueAtTime(v, t + 0.008);
            amp.gain.exponentialRampToValueAtTime(0.0001, t + d);
            const loc = ctx.createStereoPanner();
            loc.pan.value = stereo;
            amp.connect(loc).connect(bus);
            if (delay) amp.connect(echo);
            return amp;
          }
          function tone(t, f, h, d, v, type, out, cut) {
            const osc = ctx.createOscillator();
            osc.type = type;
            osc.frequency.setValueAtTime(f, t);
            osc.frequency.exponentialRampToValueAtTime(h, t + d);
            const amp = env(t, d, v, h > 180 ? -0.14 : 0, h > 180 && type !== 'sine');
            if (cut) {
              const lp = ctx.createBiquadFilter();
              lp.frequency.value = cut;
              osc.connect(lp).connect(amp);
            } else osc.connect(amp);
            osc.start(t);
            osc.stop(t + d + 0.02);
          }
          function hiss(t, d, f, h, q, v) {
            const src = ctx.createBufferSource(),
              bp = ctx.createBiquadFilter();
            src.buffer = noise;
            bp.type = 'bandpass';
            bp.Q.value = q;
            bp.frequency.setValueAtTime(f, t);
            bp.frequency.exponentialRampToValueAtTime(h, t + d);
            src.connect(bp).connect(env(t, d, v, (random() - 0.5) * 0.65, false));
            src.start(t, random() * 0.6);
            src.stop(t + d + 0.02);
          }
          for (let n = start * len; n < (start + 2) * len; n++) {
            const bar = Math.floor(n / len),
              t = n * step + 0.04 - offset / rate;
            const part = Simit.section(id, bar);
            Simit.note(id, n, t, step, tone, hiss, bus, bar >= count - 12 && bar < count - 4, part);
          }
          if (last) {
            const base = 440 * 2 ** ((root - 69) / 12);
            tone(end + 0.04 - offset / rate, base / 4, base / 4, 1.1, 0.36, 'triangle');
            tone(end + 0.04 - offset / rate, base, base, 1.42, 0.2, 'triangle');
            tone(end + 0.04 - offset / rate, base * 1.5, base * 1.5, 1.22, 0.11, 'sine');
          }
          const block = await ctx.startRendering();
          for (let k = 0; k < 2; k++) {
            const src = block.getChannelData(k),
              dst = buffer.getChannelData(k);
            for (let n = 0; n < src.length; n++) dst[n + offset] += src[n];
          }
        }
        const master = mix.createDynamicsCompressor();
        master.threshold.value = -15;
        master.ratio.value = 3;
        master.connect(mix.destination);
        const source = mix.createBufferSource();
        source.buffer = buffer;
        source.connect(master);
        source.start();
        const render = await mix.startRendering(),
          l = render.getChannelData(0),
          r = render.getChannelData(1);
        for (let n = 0; n < l.length; n += 65536) {
          const buf = new Float32Array(Math.min(l.length - n, 65536) * 2);
          for (let j = 0; j < buf.length / 2; j++) {
            buf[j * 2] = l[n + j];
            buf[j * 2 + 1] = r[n + j];
          }
          const bytes = new Uint8Array(buf.buffer);
          let str = '';
          for (let i = 0; i < bytes.length; i += 8192)
            str += String.fromCharCode(...bytes.subarray(i, i + 8192));
          await window.pcm(btoa(str));
        }
        return render.duration;
      }, id);
      const target = path.join(dir, name);
      const tags = [
        '-metadata',
        'album=Boğaz Sessions • Simit Savaşları (Demo)',
        '-metadata',
        'title=' + names[id],
        '-metadata',
        'track=' + id + '/15',
      ];
      execFileSync('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        '-f',
        'f32le',
        '-ar',
        '48000',
        '-ac',
        '2',
        '-i',
        temp,
        '-af',
        'loudnorm=I=-16:TP=-1.8:LRA=9',
        '-ar',
        '48000',
        '-c:a',
        'pcm_s24le',
        ...tags,
        target + '.wav',
      ]);
      execFileSync('ffmpeg', [
        '-y',
        '-loglevel',
        'error',
        '-i',
        target + '.wav',
        '-b:a',
        '320k',
        ...tags,
        target + '.mp3',
      ]);
      console.log(name, Math.round(duration) + 's');
    }
    fs.unlinkSync(temp);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

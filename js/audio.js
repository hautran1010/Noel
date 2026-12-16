/* =====================================================================
   audio.js — Nhạc nền + hiệu ứng âm thanh.
   Ưu tiên phát file trong assets/audio/ (khai báo ở Noel.AUDIO, config.js).
   Nếu file không có / lỗi → tự chuyển sang âm thanh tổng hợp bằng WebAudio
   (Jingle Bells + We Wish You a Merry Christmas cho nhạc nền,
   tiếng chuông ngắn cho hiệu ứng).
   API: Noel.audio.toggleMusic(force?), Noel.audio.play('open'|'pop'|'click'),
        Noel.audio.isPlaying()
   ===================================================================== */
(() => {
  'use strict';
  const { $, AUDIO } = Noel;

  let ctx = null;
  const getCtx = () => {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };

  /* ---------- Nạp file âm thanh (nếu có) ---------- */
  const files = {};        // name -> HTMLAudioElement | null (null = không dùng được)
  for (const name of ['music', 'open', 'pop', 'click']) {
    const src = AUDIO[name];
    if (!src) { files[name] = null; continue; }
    const el = new Audio();
    el.preload = 'auto';
    el.addEventListener('error', () => {
      files[name] = null;
      if (name === 'music' && musicOn) startSynthMusic();   // file nhạc hỏng giữa chừng
    });
    el.src = src;
    files[name] = el;
  }
  if (files.music) { files.music.loop = true; files.music.volume = AUDIO.musicVolume; }

  /* ---------- Bộ tổng hợp ---------- */
  function bell(f, at, dur, vol = 1, dest) {
    const c = getCtx();
    for (const [mul, g, type] of [[1, .14, 'triangle'], [2, .04, 'sine'], [.5, .05, 'sine']]) {
      const o = c.createOscillator(), v = c.createGain();
      o.type = type; o.frequency.value = f * mul;
      v.gain.setValueAtTime(0, at);
      v.gain.linearRampToValueAtTime(g * vol, at + .01);
      v.gain.exponentialRampToValueAtTime(.0005, at + Math.max(.35, dur * 1.6));
      o.connect(v).connect(dest || c.destination);
      o.start(at); o.stop(at + dur * 1.6 + .4);
    }
  }

  const NOTE = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880, B: 987.77, C2: 1046.5, E2: 1318.5, G2: 1568 };

  /* ---------- Nhạc nền tổng hợp: 2 bài Giáng sinh dân gian, phối 4 bè ----------
     giai điệu (hộp nhạc + vang) · bass · hợp âm · lục lạc. Phát lặp lại. */
  const SONGS = [
    { // Jingle Bells (điệp khúc) — nhịp 4/4
      beat: .27, meter: 4, pickup: 0,
      mel: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2 ' +
           'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4',
      chords: 'C C C C F C D7 G C C C C F C G7 C'
    },
    { // We Wish You a Merry Christmas — nhịp 3/4, có 1 phách đảo
      beat: .34, meter: 3, pickup: 1,
      mel: 'G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 ' +
           'E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:3',
      chords: 'C F D7 G E7 Am F/G C'
    }
  ];
  const CHORD = { C: [0, [0, 4, 7]], F: [5, [0, 4, 7]], G: [7, [0, 4, 7]], G7: [7, [0, 4, 7, 10]],
                  D7: [2, [0, 4, 7, 10]], E7: [4, [0, 4, 7, 10]], Am: [9, [0, 3, 7]], Dm: [2, [0, 3, 7]] };
  const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = n.match(/^([A-G])(#|b)?(\d)$/); return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  // Chuyển bản nhạc thành danh sách sự kiện { t (giây), kind, ... }
  function compile() {
    const ev = [];
    let t0 = 0;
    for (const s of SONGS) {
      const b = s.beat, chords = s.chords.split(' ');
      let t = t0;
      for (const tok of s.mel.split(/\s+/)) {
        const [n, d] = tok.split(':'), dur = parseFloat(d) * b;
        if (n !== '-') ev.push({ t, kind: 'lead', m: midi(n), d: dur });
        t += dur;
      }
      chords.forEach((c, i) => {
        const parts = c.split('/'), seg = s.meter / parts.length;
        parts.forEach((name, k) => {
          const [root, iv] = CHORD[name];
          const at = t0 + (s.pickup + i * s.meter + k * seg) * b;
          const bass = 36 + root;
          let base = 60 + root; if (base > 64) base -= 12;
          const pad = iv.map(x => base + x);
          ev.push({ t: at, kind: 'bass', m: bass, d: Math.min(seg, 2) * b });
          if (s.meter === 4) {                       // 4/4: bass gốc–quãng 5, hợp âm ngân
            if (seg >= 4) ev.push({ t: at + 2 * b, kind: 'bass', m: bass + 7, d: 2 * b });
            ev.push({ t: at, kind: 'pad', ms: pad, d: seg * b });
          } else {                                   // 3/4: bùm–chát–chát
            for (let k2 = 1; k2 < seg; k2++) ev.push({ t: at + k2 * b, kind: 'pad', ms: pad, d: b * .8 });
          }
        });
      });
      const beats = s.pickup + chords.length * s.meter;
      for (let k = s.pickup; k < beats; k++) {
        const pos = (k - s.pickup) % s.meter;
        ev.push({ t: t0 + k * b, kind: 'jingle', acc: s.meter === 4 ? pos % 2 === 1 : pos === 0 });
        if (s.meter === 4) ev.push({ t: t0 + (k + .5) * b, kind: 'jingle', acc: false, soft: true });
      }
      t0 += (beats + 2) * b;                         // nghỉ 2 phách rồi sang bài kế
    }
    ev.sort((x, y) => x.t - y.t);
    return { ev, len: t0 };
  }

  let noise = null;
  function noiseBuf(c) {
    if (noise) return noise;
    noise = c.createBuffer(1, c.sampleRate * .3, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noise;
  }
  function env(v, at, peak, attack, end) {
    v.gain.setValueAtTime(0, at);
    v.gain.linearRampToValueAtTime(peak, at + attack);
    v.gain.exponentialRampToValueAtTime(.0001, end);
  }
  const VOICE = {
    lead(c, e, at) {                                 // hộp nhạc: âm gốc + bồi âm sáng
      const f = hz(e.m), end = at + Math.max(.6, e.d * 1.8);
      for (const [mul, type, g] of [[1, 'sine', .2], [1, 'triangle', .05], [2, 'sine', .05], [4, 'sine', .018]]) {
        const o = c.createOscillator(), v = c.createGain();
        o.type = type; o.frequency.value = f * mul;
        env(v, at, g, .006, end);
        o.connect(v).connect(leadBus);
        o.start(at); o.stop(end + .05);
      }
    },
    bass(c, e, at) {
      const o = c.createOscillator(), v = c.createGain(), end = at + Math.min(e.d, .9);
      o.type = 'triangle'; o.frequency.value = hz(e.m);
      env(v, at, .3, .012, end);
      o.connect(v).connect(musicBus);
      o.start(at); o.stop(end + .05);
    },
    pad(c, e, at) {
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
      lp.connect(musicBus);
      const end = at + e.d + .25;
      for (const m of e.ms) for (const det of [-6, 6]) {
        const o = c.createOscillator(), v = c.createGain();
        o.type = 'triangle'; o.frequency.value = hz(m); o.detune.value = det;
        v.gain.setValueAtTime(0, at);
        v.gain.linearRampToValueAtTime(.022, at + Math.min(.08, e.d / 3));
        v.gain.setValueAtTime(.022, at + e.d * .8);
        v.gain.exponentialRampToValueAtTime(.0001, end);
        o.connect(v).connect(lp);
        o.start(at); o.stop(end + .05);
      }
    },
    jingle(c, e, at) {                               // lục lạc xe tuần lộc
      const src = c.createBufferSource(), hp = c.createBiquadFilter(), v = c.createGain();
      src.buffer = noiseBuf(c);
      hp.type = 'highpass'; hp.frequency.value = 7000;
      env(v, at, e.acc ? .12 : e.soft ? .03 : .06, .004, at + (e.acc ? .22 : .1));
      src.connect(hp).connect(v).connect(musicBus);
      src.start(at); src.stop(at + .3);
    }
  };

  let musicOn = false, synthActive = false, musicBus = null, leadBus = null;
  let song = null, schedTimer = null, loopAt = 0, idx = 0;

  // Lên lịch trước ~1.3s (đủ để không đứt nhạc khi tab chạy nền)
  function schedule() {
    if (!synthActive) return;
    const c = ctx, now = c.currentTime, horizon = now + 1.3;
    for (;;) {
      if (idx >= song.ev.length) { idx = 0; loopAt += song.len; }
      const e = song.ev[idx], at = loopAt + e.t;
      if (at > horizon) break;
      if (at >= now - .02) VOICE[e.kind](c, e, Math.max(at, now));
      idx++;
    }
  }
  function startSynthMusic() {
    if (synthActive) return;
    const c = getCtx();
    synthActive = true;
    song = song || compile();
    musicBus = c.createGain();                 // bus riêng để tắt nhạc là im ngay
    musicBus.gain.value = AUDIO.musicVolume;
    const comp = c.createDynamicsCompressor();
    musicBus.connect(comp).connect(c.destination);
    leadBus = c.createGain();                  // giai điệu + tiếng vang
    leadBus.connect(musicBus);
    const dl = c.createDelay(1), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain();
    dl.delayTime.value = .23; fb.gain.value = .3; wet.gain.value = .45;
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    leadBus.connect(dl); dl.connect(lp); lp.connect(fb).connect(dl); lp.connect(wet).connect(musicBus);
    loopAt = c.currentTime + .15; idx = 0;
    schedule();
    schedTimer = setInterval(schedule, 200);
  }
  function stopSynthMusic() {
    synthActive = false;
    clearInterval(schedTimer);
    if (musicBus) { musicBus.disconnect(); musicBus = null; leadBus = null; }
  }

  const SFX_SYNTH = {
    open()  { const t = getCtx().currentTime; ['C', 'E', 'G', 'C2', 'E2', 'G2'].forEach((n, i) => bell(NOTE[n], t + i * .07, .4)); },
    pop()   { const t = getCtx().currentTime; bell(NOTE.G, t, .2); bell(NOTE.C2, t + .08, .35); },
    click() { bell(NOTE.E2, getCtx().currentTime, .12, .6); }
  };

  /* ---------- API ---------- */
  function play(name) {
    const el = files[name];
    if (el) {
      const s = el.cloneNode();
      s.volume = AUDIO.sfxVolume;
      s.play().catch(() => { files[name] = null; SFX_SYNTH[name]?.(); });
    } else SFX_SYNTH[name]?.();
  }

  function toggleMusic(force) {
    const on = typeof force === 'boolean' ? force : !musicOn;
    if (on === musicOn) return;
    musicOn = on;
    $('#musicBtn').classList.toggle('playing', on);
    if (on) {
      if (files.music) files.music.play().catch(() => { files.music = null; if (musicOn) startSynthMusic(); });
      else startSynthMusic();
    } else {
      files.music?.pause();
      stopSynthMusic();
    }
  }

  Noel.audio = { play, toggleMusic, isPlaying: () => musicOn };
})();

/* =====================================================================
   audio.js — Nhạc nền + hiệu ứng âm thanh.
   Ưu tiên phát file trong assets/audio/ (khai báo ở Noel.AUDIO, config.js).
   Nếu file không có / lỗi → tự chuyển sang âm thanh tổng hợp bằng WebAudio
   (Jingle Bells cho nhạc nền, tiếng chuông ngắn cho hiệu ứng).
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
  const SONG = ('E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 G2 ' +
                'E1 E1 E2 E1 E1 E2 E1 G1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 G1 G1 F1 D1 C4 -2')
    .split(' ').map(s => { const m = s.match(/^([A-G]2?|-)([\d.]+)$/); return [m[1], parseFloat(m[2])]; });
  const BEAT = .26;

  let musicOn = false, synthTimer = null, synthActive = false, musicBus = null;

  function synthLoop() {
    const c = getCtx();
    let at = c.currentTime + .08;
    for (const [n, d] of SONG) { if (n !== '-') bell(NOTE[n], at, d * BEAT, AUDIO.musicVolume * 1.6, musicBus); at += d * BEAT; }
    synthTimer = setTimeout(() => musicOn && synthActive && synthLoop(), (at - c.currentTime - .1) * 1000);
  }
  function startSynthMusic() {
    if (synthActive) return;
    synthActive = true;
    musicBus = getCtx().createGain();          // bus riêng để tắt nhạc là im ngay
    musicBus.connect(ctx.destination);
    synthLoop();
  }
  function stopSynthMusic() {
    synthActive = false;
    clearTimeout(synthTimer);
    if (musicBus) { musicBus.disconnect(); musicBus = null; }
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

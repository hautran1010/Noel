/* =====================================================================
   main.js — Khởi động + màn khoá (đếm ngược → mật khẩu → mở quà).
   Nạp CUỐI CÙNG.
   Thêm #preview vào cuối link để bỏ qua đếm ngược khi xem thử.
   ===================================================================== */
(() => {
  'use strict';
  const { $, LOVE, UNLOCK_KEY, ui, fx, audio, scene } = Noel;

  ui.setWindowPhoto();
  ui.bind();
  ui.render();

  const intro = $('#intro');
  const preview = location.hash.includes('preview');
  const passwords = (LOVE.passwords || []).filter(Boolean);

  /* ---------- Mở quà ---------- */
  function unlock() {
    try { sessionStorage.setItem(UNLOCK_KEY, '1'); } catch (e) {}
    audio.play('open');
    fx.burst(innerWidth / 2, innerHeight / 2, 140, 10);
    fx.hearts(innerWidth / 2, innerHeight / 2, 24);
    intro.classList.add('hide');
    setTimeout(() => intro.remove(), 700);
    scene.rebuild();               // cây mọc lại từ đầu
    ui.animateDays();
    audio.toggleMusic(true);
    setTimeout(() => fx.fireworks(4), 1400);
  }

  /* ---------- Mật khẩu ---------- */
  // Mỗi chuỗi → vài cách viết tương đương; khớp nếu có chung một cách.
  // Bỏ dấu, hoa/thường, ký tự lạ. "14/02" = "14/2" = "14-02" = "1402"
  function variants(s) {
    const t = String(s).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const clean = x => x.replace(/[^a-z0-9]/g, '');
    return new Set([
      clean(t),                                          // 14/02 → 1402
      clean(t.replace(/\d+/g, n => String(+n))),         // 14/02 → 142
      clean(t.replace(/\d+/g, n => n.padStart(2, '0')))  // 1/3   → 0103
    ].filter(Boolean));
  }
  const matches = input => {
    const a = variants(input);
    return passwords.some(p => [...variants(p)].some(v => a.has(v)));
  };

  function showPassword() {
    $('#countdown').hidden = true;
    $('#introText').textContent = LOVE.introText || 'Có quà cho em nè!';
    if (!passwords.length) {               // không đặt mật khẩu → chạm để mở
      $('#pwHint').textContent = 'Chạm để mở quà';
      intro.onclick = unlock;
      return;
    }
    $('#pwForm').hidden = false;
    $('#pwHint').textContent = LOVE.passwordHint || '';
    setTimeout(() => $('#pwInput').focus(), 300);
  }

  $('#pwForm').addEventListener('submit', e => {
    e.preventDefault();
    if (matches($('#pwInput').value)) return unlock();
    const f = $('#pwForm');
    f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
    $('#introGift').classList.remove('shake'); void f.offsetWidth; $('#introGift').classList.add('shake');
    ui.toast('Sai rồi nè 🙈 thử lại nha');
  });

  /* ---------- Đếm ngược ---------- */
  function startCountdown(target) {
    $('#countdown').hidden = false;
    $('#introGift').textContent = '🎄';
    $('#introText').textContent = LOVE.countdownText || 'Quà sẽ mở sớm thôi 🎄';
    $('#pwHint').textContent = '';
    const pad = n => String(n).padStart(2, '0');
    const timer = setInterval(tick, 1000);
    tick();
    function tick() {
      let ms = target - Date.now();
      if (ms <= 0) {
        clearInterval(timer);
        $('#introGift').textContent = '🎁';
        fx.fireworks(5);
        return showPassword();
      }
      const s = Math.floor(ms / 1000);
      $('#cdD').textContent = Math.floor(s / 86400);
      $('#cdH').textContent = pad(Math.floor(s / 3600) % 24);
      $('#cdM').textContent = pad(Math.floor(s / 60) % 60);
      $('#cdS').textContent = pad(s % 60);
    }
  }

  /* ---------- Khởi động ---------- */
  let unlocked = false;
  try { unlocked = sessionStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) {}

  // Trình duyệt chặn tự phát nhạc → bật nhạc ở lần chạm đầu tiên
  const musicOnFirstTap = () => document.addEventListener('pointerdown', e => {
    if (!e.target.closest('#musicBtn')) audio.toggleMusic(true);
  }, { once: true });

  if (location.hash.includes('cats')) {    // xem thử thiệp mèo
    intro.remove();
    musicOnFirstTap();
    setTimeout(() => Noel.cats.show(), 300);
  } else if (unlocked) {                   // đã mở trong phiên này → vào thẳng
    intro.remove();
    ui.animateDays();
    musicOnFirstTap();
  } else {
    const at = LOVE.unlockAt ? new Date(LOVE.unlockAt).getTime() : NaN;
    if (!preview && at > Date.now()) startCountdown(at);
    else showPassword();
  }
})();

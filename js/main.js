/* =====================================================================
   main.js — Khởi động + màn khoá (đếm ngược → mật khẩu → mở quà).
   Nạp CUỐI CÙNG.
   Thêm #preview vào cuối link để bỏ qua đếm ngược khi xem thử,
   #demnguoc để xem thử hiệu ứng đếm ngược (15 giây).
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

  /* ---------- Hết giờ: chớp sáng → hộp quà rơi xuống → lời chúc → mời mở quà ---------- */
  function timeUp() {
    $('#countdown').hidden = true;
    const flash = document.createElement('div');
    flash.className = 'cd-flash';
    intro.append(flash);
    setTimeout(() => flash.remove(), 1200);

    const gift = $('#introGift'), text = $('#introText');
    gift.textContent = '🎁';
    gift.classList.add('arrive');
    // Từng chữ của lời chúc lần lượt nảy ra
    text.textContent = '';
    text.classList.add('cheer');
    (LOVE.timeUpText || 'Giáng sinh vui vẻ! 💖').split(' ').forEach((w, i) => {
      const s = document.createElement('span');
      s.textContent = w;
      s.style.animationDelay = .7 + i * .18 + 's';
      text.append(s, ' ');
    });

    // Chưa chạm lần nào thì trình duyệt chặn tiếng → bỏ qua
    if (navigator.userActivation?.hasBeenActive) audio.play('open');
    setTimeout(() => {                     // lúc hộp quà chạm đất
      fx.burstAt(gift, 140, 11);
      fx.hearts(innerWidth / 2, innerHeight / 2, 24);
    }, 550);
    setTimeout(() => fx.fireworks(9), 900);
    setTimeout(() => {
      text.classList.remove('cheer');
      showPassword();
      text.classList.add('fadein');
      $('#pwHint').classList.add('fadein');
    }, 4500);
  }

  /* ---------- Đếm ngược ---------- */
  function startCountdown(target) {
    $('#countdown').hidden = false;
    $('#introGift').textContent = '🎄';
    $('#introText').textContent = LOVE.countdownText || 'Quà sẽ mở sớm thôi 🎄';
    $('#pwHint').textContent = '';
    const pad = n => String(n).padStart(2, '0');
    const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
    // Chỉ lật ô có số vừa đổi
    const set = (id, v) => {
      const el = $(id);
      if (el.textContent === String(v)) return;
      el.textContent = v;
      replay(el, 'flip');
    };
    const big = $('#cdBig');
    tick();
    function tick() {
      const ms = target - Date.now();
      if (ms <= 0) {
        big.hidden = true;
        return timeUp();
      }
      const s = Math.ceil(ms / 1000);
      if (s <= 10) {                       // 10 giây cuối → số lớn giữa màn hình
        $('#countdown').hidden = true;
        big.hidden = false;
        big.textContent = s;
        big.classList.toggle('last', s <= 3);
        replay(big, 'pop');
      } else {
        set('#cdD', Math.floor(s / 86400));
        set('#cdH', pad(Math.floor(s / 3600) % 24));
        set('#cdM', pad(Math.floor(s / 60) % 60));
        set('#cdS', pad(s % 60));
      }
      setTimeout(tick, ms % 1000 || 1000); // canh đúng lúc sang giây mới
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
  } else if (location.hash.includes('demnguoc')) { // xem thử đếm ngược
    startCountdown(Date.now() + 15000);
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

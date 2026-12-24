/* =====================================================================
   ui.js — Giao diện: món quà trên cây (ảnh / emoji), thẻ lời nhắn,
   đếm ngày yêu nhau, tiến độ mở quà, lá thư cuối (gõ chữ), toa quà bí mật,
   ảnh ngoài cửa sổ, toast.
   API: Noel.ui.render(), Noel.ui.bind(), Noel.ui.toast(text),
        Noel.ui.animateDays(), Noel.ui.setWindowPhoto()
   ===================================================================== */
(() => {
  'use strict';
  const { $, $$, LOVE, MAX_WISHES, OPENED_KEY, fx, audio, scene } = Noel;
  const wishes = (LOVE.wishes || []).slice(0, MAX_WISHES);

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* ---------- Tiến độ: món quà đã mở (lưu trong trình duyệt) ---------- */
  const keyOf = (w, i) => i + ':' + (w.title || w.msg || '').slice(0, 30);
  let opened;
  try { opened = new Set(JSON.parse(localStorage.getItem(OPENED_KEY) || '[]')); } catch (e) { opened = new Set(); }
  const saveOpened = () => { try { localStorage.setItem(OPENED_KEY, JSON.stringify([...opened])); } catch (e) {} };
  const openedCount = () => wishes.filter((w, i) => opened.has(keyOf(w, i))).length;
  const allOpened = () => openedCount() >= wishes.length;

  const letterLocked = () => !!LOVE.letterNeedsAllGifts && !allOpened();

  function updateProgress() {
    const n = openedCount(), total = wishes.length, left = total - n;
    const btn = $('#letterBtn'), locked = letterLocked();
    btn.classList.toggle('locked', locked);
    btn.classList.toggle('ready', !locked);
    $('#letterLabel').textContent = locked ? `🔒 Lá thư · còn ${left} món quà` : 'Mở lá thư 💌';
    $('#progress').textContent = left > 0
      ? `Đã mở ${n}/${total} món quà · chạm vào từng món trên cây nhé 💕`
      : 'Em đã mở hết quà rồi! Đọc thư của anh nha 💖';
  }

  /* ---------- Đếm ngày yêu nhau ---------- */
  function daysTogether() {
    const start = new Date(LOVE.startDate + 'T00:00:00');
    if (isNaN(start)) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.max(0, Math.round((today - start) / 864e5));
  }
  function showDays(n) { $('#count').innerHTML = `Đã bên nhau <b>${n.toLocaleString('vi-VN')}</b> ngày 💞`; }
  function animateDays() {
    const total = daysTogether();
    if (total == null) return;
    const t0 = performance.now(), dur = 1800;
    (function step(now) {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      showDays(Math.round(total * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- Ảnh ngoài cửa sổ ---------- */
  function setWindowPhoto() {
    if (!LOVE.windowPhoto) return;
    const probe = new Image();
    probe.onload = () => {
      const img = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      img.setAttribute('href', LOVE.windowPhoto);
      img.setAttribute('x', 0); img.setAttribute('y', 118);
      img.setAttribute('width', 120); img.setAttribute('height', 270);
      img.setAttribute('preserveAspectRatio', 'xMidYMid slice');
      $('#winPhoto').appendChild(img);
    };
    probe.src = LOVE.windowPhoto;        // không có ảnh → giữ cảnh núi tuyết
  }

  /* ---------- Món quà trên cây ---------- */
  function makeIcon(w) {
    const ico = document.createElement('span');
    ico.className = 'ico';
    ico.style.animationDelay = (-Math.random() * 3) + 's';
    ico.textContent = w.icon || '💝';
    if (w.photo) {                       // có ảnh → ảnh tròn; ảnh lỗi → về emoji
      const img = new Image();
      img.alt = '';
      img.onload = () => { ico.textContent = ''; ico.classList.add('ph'); ico.appendChild(img); };
      img.src = w.photo;
    }
    return ico;
  }

  function render() {
    $('#title').textContent = `Cây của ${LOVE.name}`;
    $('#brand').textContent = `Gửi ${LOVE.name} 💕`;
    document.title = `💝 Cây của ${LOVE.name}`;
    const d = daysTogether();
    if (d != null) showDays(d);

    const els = wishes.map((w, idx) => {
      const b = document.createElement('button');
      b.className = 'orn' + (opened.has(keyOf(w, idx)) ? ' opened' : ' unopened');
      b.title = w.title || '';
      b.append(makeIcon(w));
      if (w.label) {
        const name = document.createElement('span');
        name.className = 'name';
        name.textContent = w.label;
        b.append(name);
      }
      b.onclick = () => {
        audio.play('click');
        fx.burstAt(b, 30, 4);
        openCard(w);
        const wasAll = allOpened();
        opened.add(keyOf(w, idx));
        saveOpened();
        b.classList.remove('unopened');
        b.classList.add('opened');
        updateProgress();
        if (!wasAll && allOpened()) setTimeout(() => { toast('Em mở hết quà rồi! Có một lá thư đang chờ 💌'); fx.fireworks(3); }, 600);
      };
      return b;
    });
    scene.setOrnaments(els);
    updateProgress();
  }

  /* ---------- Thẻ lời nhắn (dùng cho món quà và toa quà bí mật) ---------- */
  function openModal(id) { $(id).classList.add('open'); }
  function closeModals() { $$('.modal').forEach(m => m.classList.remove('open')); stopTyping(); }

  function openCard(w) {
    const photo = $('#wPhoto'), icon = $('#wIcon');
    photo.hidden = true; icon.hidden = false;
    icon.textContent = w.icon || '💝';
    if (w.photo) {
      photo.onload = () => { photo.hidden = false; icon.hidden = true; };
      photo.onerror = () => { photo.hidden = true; icon.hidden = false; };
      photo.src = w.photo;
    }
    $('#wTitle').textContent = w.title || '';
    $('#wMsg').textContent = w.msg || '';
    openModal('#wishModal');
  }

  /* ---------- Lá thư cuối: gõ từng chữ ---------- */
  let typeTimer = null, typing = false;
  function stopTyping() { clearTimeout(typeTimer); typing = false; }

  function openLetter() {
    if (letterLocked()) {
      const left = wishes.length - openedCount();
      fx.hearts(innerWidth / 2, innerHeight * .8, 6);
      return toast(`Còn ${left} món quà chưa mở đó 😚`);
    }
    // Dòng đầu ("Gửi ...") viết chữ tay, phần còn lại là thân thư
    const full = (LOVE.letter || '').trim();
    const cut = full.indexOf('\n');
    const parts = [
      [$('#letterGreet'), cut < 0 ? '' : full.slice(0, cut).trim()],
      [$('#letterBody'),  cut < 0 ? full : full.slice(cut + 1).replace(/^\s*\n/, '')]
    ];
    const box = $('#letterText');
    parts.forEach(([el]) => { el.textContent = ''; el.classList.remove('typing'); });
    $('#letterSign').textContent = '— ' + (LOVE.from || '');
    $('#letter').classList.remove('done');
    $('#hugBtn').textContent = LOVE.hugButton || 'Ôm một cái 🤗';
    openModal('#letterModal');
    audio.play('open');

    let p = 0, i = 0;
    typing = true;
    const finish = () => {
      stopTyping();
      parts.forEach(([el, t]) => { el.textContent = t; el.classList.remove('typing'); });
      $('#letter').classList.add('done');
      fx.fireworks(6);
    };
    $('#letter').onclick = e => { if (typing && !e.target.closest('button')) finish(); };   // chạm để hiện hết
    (function type() {
      if (!typing) return;
      while (p < parts.length && i >= parts[p][1].length) { parts[p][0].classList.remove('typing'); p++; i = 0; }
      if (p >= parts.length) return finish();
      const [el, t] = parts[p];
      el.classList.add('typing');
      const ch = [...t.slice(i, i + 2)][0];          // không cắt đôi emoji
      el.textContent += ch;
      i += ch.length;
      box.scrollTop = box.scrollHeight;
      typeTimer = setTimeout(type, ch === '\n' ? 260 : /[.,!?]/.test(ch) ? 180 : p === 0 ? 70 : 38);
    })();
  }

  function hug() {
    const r = $('#hugBtn').getBoundingClientRect();
    for (let k = 0; k < 4; k++) setTimeout(() => fx.hearts(r.left + r.width / 2, r.top, 18), k * 180);
    fx.fireworks(8);
    audio.play('open');
    toast('Ôm thật chặt nè 🤗💖');
    setTimeout(() => { closeModals(); Noel.cats?.show(); }, 1600);   // thiệp mèo
  }

  /* ---------- Gắn sự kiện ---------- */
  function bind() {
    $('#letterBtn').onclick = openLetter;
    $('#hugBtn').onclick = hug;
    $('#musicBtn').onclick = () => audio.toggleMusic();
    document.addEventListener('giftcar', e => {
      audio.play('click');
      fx.burstAt(e.detail, 40, 5);
      fx.hearts(e.detail.getBoundingClientRect().left, e.detail.getBoundingClientRect().top, 8);
      openCard(LOVE.secret || { icon: '🎁', title: 'Toa quà bí mật', msg: '💖' });
    });
    $$('[data-close]').forEach(b => b.onclick = closeModals);
    $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });
  }

  Noel.ui = { render, bind, toast, animateDays, setWindowPhoto };
})();

/* =====================================================================
   cats.js — Thiệp động "you're my present / And my future":
   mèo đen mặc áo cây thông + mèo cam ngồi trong hộp quà (vẽ bằng SVG).
   Hiện sau khi bấm nút ôm ở lá thư. Thêm #cats vào cuối link để xem thử.
   Chữ trên thiệp sửa ở love-config.js (catCard).
   API: Noel.cats.show()
   ===================================================================== */
(() => {
  'use strict';
  const { $, LOVE, fx, audio } = Noel;
  const CFG = Object.assign({ top: "you're my present", bottom: 'And my future' }, LOVE.catCard || {});
  const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- Chi tiết vẽ ---------- */
  // Dây đèn: các chấm vàng nằm trên một đường cong
  function garland(x0, y0, cx, cy, x1, y1, n) {
    let s = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      s += `<circle class="cc-light" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" style="animation-delay:-${rnd(0, 1.6)}s"/>`;
    }
    return s;
  }
  const heart = (x, y, s, fill) =>
    `<path d="M0 3C-2 1-5-1-5-3.5C-5-6-2-6.5 0-4C2-6.5 5-6 5-3.5C5-1 2 1 0 3Z" fill="${fill}" stroke="#4b3636" stroke-width="${(.9 / s).toFixed(2)}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const ball = (x, y, r, fill) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#4b3636" stroke-width="1.6"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#fff" opacity=".7"/>`;
  const cane = (x, y, rot) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 16V3Q0-3 5-3Q10-3 10 2" fill="none" stroke="#4b3636" stroke-width="6" stroke-linecap="round"/>` +
    `<path d="M0 16V3Q0-3 5-3Q10-3 10 2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M0 16V3Q0-3 5-3Q10-3 10 2" fill="none" stroke="#d6404a" stroke-width="4" stroke-dasharray="3 3"/></g>`;
  const sparkle = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path class="cc-spark" style="animation-delay:-${rnd(0, 2)}s" d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z"/></g>`;
  function star(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + k * Math.cos(a)).toFixed(1) + ' ' + (cy + k * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  // Mắt cười ^ ^, má hồng, miệng chữ w
  const face = (x, y, line) =>
    `<path d="M${x - 22} ${y + 2}Q${x - 15} ${y - 7} ${x - 8} ${y + 2}M${x + 8} ${y + 2}Q${x + 15} ${y - 7} ${x + 22} ${y + 2}" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="${x - 24}" cy="${y + 13}" rx="8" ry="4.5" fill="#ff8f9e" opacity=".7"/><ellipse cx="${x + 24}" cy="${y + 13}" rx="8" ry="4.5" fill="#ff8f9e" opacity=".7"/>` +
    `<path d="M${x - 3} ${y + 7}H${x + 3}L${x} ${y + 11}Z" fill="#e8737a"/>` +
    `<path d="M${x - 6} ${y + 13}Q${x - 3} ${y + 17} ${x} ${y + 13}Q${x + 3} ${y + 17} ${x + 6} ${y + 13}" fill="none" stroke="${line}" stroke-width="2" stroke-linecap="round"/>`;

  const OUT = '#4b3636';

  const treeCat = `
  <g class="cc-tree">
    <ellipse cx="120" cy="292" rx="66" ry="8" fill="#a5604a" opacity=".18"/>
    <!-- chân -->
    <rect x="95" y="250" width="20" height="38" rx="9" fill="#2b2528" stroke="${OUT}" stroke-width="2"/>
    <rect x="125" y="250" width="20" height="38" rx="9" fill="#2b2528" stroke="${OUT}" stroke-width="2"/>
    <!-- áo cây thông -->
    <path d="M120 44C100 62 86 86 78 106Q70 113 84 116C68 142 58 165 52 186Q44 197 62 198C49 222 43 240 40 255Q62 268 85 262Q104 272 120 264Q138 272 157 262Q180 268 200 255C197 240 191 222 178 198Q196 197 188 186C182 165 172 142 156 116Q170 113 162 106C154 86 140 62 120 44Z"
      fill="#74a083" stroke="${OUT}" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M84 116Q102 124 120 118Q138 124 156 116M62 198Q90 210 120 202Q150 210 178 198" fill="none" stroke="#557d63" stroke-width="2.4" stroke-linecap="round"/>
    ${garland(98, 80, 120, 92, 142, 80, 6)}
    ${garland(64, 192, 120, 216, 178, 192, 11)}
    ${garland(52, 230, 120, 250, 190, 228, 13)}
    ${ball(112, 66, 6, '#f4a7c4')}
    ${ball(164, 214, 9, '#cdb9f2')}
    ${ball(76, 232, 8, '#f6d38a')}
    ${ball(92, 254, 8, '#a9d4f2')}
    ${ball(152, 248, 9, '#f2b6d8')}
    ${heart(128, 228, 1.7, '#f28bab')}
    ${heart(168, 160, 1.5, '#9fcbf0')}
    ${cane(62, 150, -18)}
    ${cane(180, 222, 14)}
    <!-- mặt mèo đen thò ra -->
    <path d="M90 128L91 94L112 114Z M150 128L149 94L128 114Z" fill="#2b2528" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M95 118L96 103L106 113Z M145 118L144 103L134 113Z" fill="#c77d8c"/>
    <ellipse cx="120" cy="142" rx="36" ry="30" fill="#2b2528" stroke="${OUT}" stroke-width="2"/>
    ${face(120, 140, '#f3e3d6')}
    <path d="M111 168L120 173L111 178Z M129 168L120 173L129 178Z" fill="#fff" stroke="${OUT}" stroke-width="1.6" stroke-linejoin="round"/>
    <g class="cc-paws">
      <ellipse cx="100" cy="184" rx="13" ry="9" fill="#2b2528" stroke="${OUT}" stroke-width="2"/>
      <ellipse cx="140" cy="184" rx="13" ry="9" fill="#2b2528" stroke="${OUT}" stroke-width="2"/>
      <path d="M96 189v-4M102 189v-4M136 189v-4M142 189v-4" stroke="#6b5a60" stroke-width="1.6" stroke-linecap="round"/>
    </g>
    <g class="cc-star"><path d="${star(120, 36, 21, 9)}" fill="#f7d354" stroke="#b98a24" stroke-width="2" stroke-linejoin="round"/></g>
  </g>`;

  const giftCat = `
  <g class="cc-gift">
    <ellipse cx="300" cy="292" rx="70" ry="8" fill="#a5604a" opacity=".18"/>
    <rect x="270" y="250" width="20" height="38" rx="9" fill="#f0a050" stroke="#8a4a20" stroke-width="2"/>
    <rect x="310" y="250" width="20" height="38" rx="9" fill="#f0a050" stroke="#8a4a20" stroke-width="2"/>
    <!-- nơ đỏ sau đầu -->
    <g class="cc-bow">
      <path d="M300 76C282 30 234 30 244 64C250 86 284 84 300 76Z M300 76C318 30 366 30 356 64C350 86 316 84 300 76Z"
        fill="#cf3a42" stroke="#7a1f24" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M262 52Q272 62 288 70M338 52Q328 62 312 70" fill="none" stroke="#9c2a30" stroke-width="2" stroke-linecap="round"/>
    </g>
    <!-- đầu mèo cam -->
    <path d="M258 98L262 62L292 84Z M342 98L338 62L308 84Z" fill="#f0a050" stroke="#8a4a20" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M265 91L267 72L283 85Z M335 91L333 72L317 85Z" fill="#f7b0a6"/>
    <ellipse cx="300" cy="120" rx="50" ry="42" fill="#f0a050" stroke="#8a4a20" stroke-width="2.2"/>
    <path d="M300 82v11M290 84v8M310 84v8" stroke="#cf6f2c" stroke-width="3" stroke-linecap="round"/>
    ${face(300, 118, '#5a2e1e')}
    <!-- hộp quà kẻ caro -->
    <rect x="238" y="140" width="124" height="120" rx="4" fill="url(#ccPlaid)" stroke="#262a40" stroke-width="2.6"/>
    <rect x="291" y="140" width="18" height="120" fill="#cf3a42" stroke="#7a1f24" stroke-width="1.6"/>
    <rect x="238" y="148" width="124" height="15" fill="#cf3a42" stroke="#7a1f24" stroke-width="1.6"/>
    <g class="cc-paws cc-paws2">
      <ellipse cx="276" cy="150" rx="16" ry="11" fill="#f0a050" stroke="#8a4a20" stroke-width="2"/>
      <ellipse cx="324" cy="150" rx="16" ry="11" fill="#f0a050" stroke="#8a4a20" stroke-width="2"/>
      <path d="M270 157v-4M276 158v-4M282 157v-4M318 157v-4M324 158v-4M330 157v-4" stroke="#b0612a" stroke-width="1.6" stroke-linecap="round"/>
    </g>
  </g>`;

  const SCENE = `
  <svg class="cc-scene" viewBox="0 0 420 300" aria-hidden="true">
    <defs>
      <pattern id="ccPlaid" width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="#2d4a7e"/>
        <rect x="5" width="2.6" height="26" fill="#f2c14e"/><rect x="17" width="2.6" height="26" fill="#f2c14e"/>
        <rect y="5" width="26" height="2.6" fill="#f2c14e"/><rect y="17" width="26" height="2.6" fill="#f2c14e"/>
        <rect x="11.5" width="1.3" height="26" fill="#e0603f"/><rect y="11.5" width="26" height="1.3" fill="#e0603f"/>
      </pattern>
    </defs>
    ${treeCat}
    ${giftCat}
    ${sparkle(36, 62, 1.1)}${sparkle(206, 96, .9)}${sparkle(214, 176, 1)}${sparkle(28, 196, .8)}
    ${sparkle(384, 64, 1.1)}${sparkle(232, 36, .7)}${sparkle(376, 196, .9)}${sparkle(254, 236, .7)}
    ${sparkle(346, 178, .75)}${sparkle(158, 92, .6)}${sparkle(84, 150, .55)}
  </svg>`;

  const HEART = '<svg class="cc-heart" viewBox="-6 -7 12 11"><path d="M0 3C-2 1-5-1-5-3.5C-5-6-2-6.5 0-4C2-6.5 5-6 5-3.5C5-1 2 1 0 3Z" fill="#e7656c"/></svg>';
  const letters = [...CFG.top].map((ch, i) =>
    `<span style="--d:${(.15 + i * .06).toFixed(2)}s">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
  const floats = Array.from({ length: 10 }, () =>
    `<i class="cc-float" style="left:${rnd(4, 92)}%;animation-delay:-${rnd(0, 7)}s;animation-duration:${rnd(6, 9)}s;font-size:${rnd(12, 20)}px">${Math.random() < .6 ? '♥' : '❄'}</i>`).join('');

  /* ---------- Gắn vào trang ---------- */
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.id = 'catModal';
  modal.innerHTML = `
    <div class="catcard">
      ${floats}
      <button class="close" data-close aria-label="Đóng"><svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 class="cc-top">${letters}</h2>
      ${SCENE}
      <div class="cc-bottom">${HEART}<span>${esc(CFG.bottom)}</span>${HEART}</div>
    </div>`;
  document.body.appendChild(modal);
  const card = modal.querySelector('.catcard');

  function show() {
    card.classList.remove('play');
    void card.offsetWidth;                 // chạy lại hiệu ứng từ đầu
    card.classList.add('play');
    modal.classList.add('open');
    audio.play('open');
    setTimeout(() => {
      const r = card.getBoundingClientRect();
      fx.hearts(r.left + r.width / 2, r.top + r.height * .55, 20);
    }, 1500);
    setTimeout(() => fx.fireworks(3), 2400);
  }

  Noel.cats = { show };
})();

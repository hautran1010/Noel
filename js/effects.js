/* =====================================================================
   effects.js — Hiệu ứng hạt: lấp lánh, pháo giấy, trái tim, pháo hoa
   (canvas #fx toàn màn hình) và tuyết + tim bay trong phòng (canvas #snow).
   API: Noel.fx.sparkle(x, y, opts), Noel.fx.burst(x, y, n, power),
        Noel.fx.burstAt(element, n, power), Noel.fx.hearts(x, y, n),
        Noel.fx.fireworks(count)
   ===================================================================== */
(() => {
  'use strict';
  const { $ } = Noel;

  /* ---------- Lấp lánh & pháo giấy ---------- */
  const cv = $('#fx'), ctx = cv.getContext('2d');
  let W, H;
  const P = [];
  const COLORS = ['#ffd166', '#ff5a5a', '#6fd3ff', '#9dff8a', '#ff9de2', '#ffffff'];
  const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
  resize();
  addEventListener('resize', resize);

  // vẽ trái tim tâm (0,0), rộng ~2*s
  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * .9);
    c.bezierCurveTo(-s * 1.4, 0, -s * .9, -s * 1.1, 0, -s * .4);
    c.bezierCurveTo(s * .9, -s * 1.1, s * 1.4, 0, 0, s * .9);
    c.closePath();
  }
  const HEART_COLORS = ['#ff4d8d', '#ff7aa8', '#ffb3cc', '#e8174f', '#ffd1e0'];

  const add = p => { if (P.length < 600) P.push(p); };

  function sparkle(x, y, o = {}) {
    const sp = o.spread ?? .6;
    add({
      type: 'spark', x, y,
      vx: (Math.random() - .5) * sp, vy: (Math.random() - .5) * sp - (o.up || 0),
      life: 0, max: o.max || 50 + Math.random() * 30,
      size: o.size || 2 + Math.random() * 3, color: o.color || '#fff6d6', g: 0
    });
  }

  function burst(x, y, n = 60, power = 6) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = Math.random() * power + 1;
      const color = COLORS[Math.random() * COLORS.length | 0];
      if (Math.random() < .5) add({
        type: 'confetti', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2,
        life: 0, max: 100 + Math.random() * 60, size: 5 + Math.random() * 5, color, g: .12,
        rot: Math.random() * 6, vr: (Math.random() - .5) * .35
      });
      else add({
        type: 'spark', x, y, vx: Math.cos(a) * s * .8, vy: Math.sin(a) * s * .8,
        life: 0, max: 50 + Math.random() * 35, size: 2 + Math.random() * 3, color, g: .04
      });
    }
  }

  // tim rơi lả tả từ điểm chạm
  function hearts(x, y, n = 12) {
    for (let i = 0; i < n; i++) add({
      type: 'heart', x: x + (Math.random() - .5) * 40, y: y + (Math.random() - .5) * 30,
      vx: (Math.random() - .5) * 3, vy: -2 - Math.random() * 2.5,
      life: 0, max: 110 + Math.random() * 60, size: 6 + Math.random() * 7,
      color: HEART_COLORS[Math.random() * HEART_COLORS.length | 0], g: .07,
      rot: (Math.random() - .5) * .6, vr: (Math.random() - .5) * .05, sway: Math.random() * 6
    });
  }

  // loạt pháo hoa + tim trên nửa trên màn hình
  function fireworks(count = 6) {
    for (let k = 0; k < count; k++) setTimeout(() => {
      const x = W * (.15 + Math.random() * .7), y = H * (.12 + Math.random() * .35);
      burst(x, y, 70, 7);
      hearts(x, y, 8);
    }, k * 420);
  }

  function burstAt(el, n, power) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, n, power);
  }

  function drawSpark(p, a) {
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color; ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -s * 2);
    ctx.quadraticCurveTo(0, 0, s * 2, 0);
    ctx.quadraticCurveTo(0, 0, 0, s * 2);
    ctx.quadraticCurveTo(0, 0, -s * 2, 0);
    ctx.quadraticCurveTo(0, 0, 0, -s * 2);
    ctx.fill();
    ctx.restore();
  }

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      if (++p.life > p.max) { P.splice(i, 1); continue; }
      p.vy += p.g; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy;
      const k = p.life / p.max, a = k < .15 ? k / .15 : 1 - (k - .15) / .85;
      if (p.type === 'confetti') {
        p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = a; ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2 * Math.abs(Math.cos(p.rot * 2)) + 1);
        ctx.restore();
      } else if (p.type === 'heart') {
        p.rot += p.vr; p.x += Math.sin(p.life * .08 + p.sway) * .6;
        if (p.vy > 1.6) p.vy = 1.6;                 // rơi chậm như lá
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
        heartPath(ctx, p.size); ctx.fill();
        ctx.restore();
      } else drawSpark(p, a);
    }
    requestAnimationFrame(loop);
  })();

  // vệt sáng theo chuột / ngón tay
  let last = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - last < 32) return;
    last = now;
    sparkle(e.clientX, e.clientY, { spread: 1, up: .3, max: 32, color: Math.random() < .5 ? '#ffd166' : '#ffffff' });
  });

  /* ---------- Tuyết lấp lánh trong phòng ---------- */
  (function snow() {
    const cv = $('#snow'), ctx = cv.getContext('2d'), stage = $('#stage');
    let W, H;
    const flakes = [];
    const resize = () => { const r = stage.getBoundingClientRect(); W = cv.width = r.width; H = cv.height = r.height; };
    resize();
    addEventListener('resize', resize);
    for (let i = 0; i < 45; i++) {
      const z = Math.random();
      flakes.push({ x: Math.random() * W, y: Math.random() * H, z, r: .5 + z * 1.6, s: .15 + z * .5, d: Math.random() * 6,
        heart: Math.random() < .22, color: HEART_COLORS[Math.random() * HEART_COLORS.length | 0] });
    }
    (function loop() {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.d += .015; f.y += f.s; f.x += Math.sin(f.d) * .3;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        ctx.globalAlpha = (.3 + f.z * .5) * (.6 + .4 * Math.sin(f.d * 3));
        if (f.heart) {                              // tuyết hình trái tim
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(Math.sin(f.d) * .4);
          ctx.fillStyle = f.color; heartPath(ctx, 2.5 + f.z * 3.5); ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill();
        }
      }
      requestAnimationFrame(loop);
    })();
  })();

  Noel.fx = { sparkle, burst, burstAt, hearts, fireworks };
})();

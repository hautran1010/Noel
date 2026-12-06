/* =====================================================================
   scene.js — Cây thông 3D (đám mây hạt xoay quanh trục đứng),
   ray + tàu hoả (toa quà bấm được), đồ trang trí quay theo cây,
   kéo để xoay, chạm để cây rung và rơi tim.
   API: Noel.scene.setOrnaments(elements[]), Noel.scene.rebuild()
   ===================================================================== */
(() => {
'use strict';
const { $ } = Noel;

Noel.scene = (() => {
  const stage = $('#stage'), cv = $('#tree'), ctx = cv.getContext('2d');
  const bcv = $('#trackBack'), bctx = bcv.getContext('2d');
  const layer = $('#layer'), starEl = $('#starTop');
  const TILT = .17, PERSP = .16, R = .345, TRACK = .49, TRACK_Y = 1.02;
  let W, H, S, cx, y0, dpr;
  let rot = 0, spin = .32, dragV = 0;
  let buildStart = performance.now();

  const envelope = y => R * Math.pow(y, .92);
  function radiusAt(y) {           // tán cây nhiều tầng rủ xuống
    const f = (y * 7.5 + .15) % 1;
    return envelope(y) * (.55 + .45 * Math.pow(f, .6)) + .012;
  }

  /* --- hạt lá kim --- */
  const NT = 10500, NTR = 260, NS = 240, N = NT + NTR + NS;
  const X = new Float32Array(N), Y = new Float32Array(N), Z = new Float32Array(N), RR = new Float32Array(N), APP = new Float32Array(N);
  const COL = new Array(N);
  const hsl = (h, s, l) => `hsl(${h | 0},${s | 0}%,${Math.max(4, Math.min(96, l)) | 0}%)`;
  const LV = [.42, .62, .82, 1, 1.15];
  for (let i = 0; i < NT; i++) {
    const y = Math.pow(Math.random(), .62) * .97 + .025;
    const env = radiusAt(y);
    const depth = Math.pow(Math.random(), .45);              // dồn ra mép ngoài
    const rr = env * (.25 + .75 * depth);
    const a = Math.random() * Math.PI * 2;
    X[i] = Math.cos(a) * rr; Z[i] = Math.sin(a) * rr;
    Y[i] = y + depth * .045 * (1 + y) - .02;                // cành rủ xuống
    RR[i] = rr / (envelope(y) + .02);
    APP[i] = y * 1.1 + Math.random() * .35;
    let h, s, l;
    const r = Math.random();
    if (r < .09) { h = 160; s = 30; l = 92; }                // tuyết / kim tuyến bạc
    else if (r < .2) { h = 150 + Math.random() * 10; s = 55; l = 78; }
    else { h = 148 + Math.random() * 16; s = 42 + Math.random() * 22; l = 42 + depth * 26 + Math.random() * 8; }
    COL[i] = LV.map(k => hsl(h, s, l * k));
  }
  for (let i = NT; i < NT + NTR; i++) {                      // thân cây
    const y = .92 + Math.random() * .11, a = Math.random() * Math.PI * 2, rr = .042 + Math.random() * .008;
    X[i] = Math.cos(a) * rr; Z[i] = Math.sin(a) * rr; Y[i] = y; RR[i] = 1; APP[i] = .2;
    const l = 22 + Math.random() * 14;
    COL[i] = LV.map(k => hsl(24, 50, l * k));
  }
  for (let i = NT + NTR; i < N; i++) {                       // dải kim tuyến xoắn ốc
    const u = (i - NT - NTR) / NS;
    RR[i] = u; APP[i] = 1.2 + u * .8;
    Y[i] = .06 + u * .86 + (Math.random() - .5) * .015;
    X[i] = (Math.random() - .5) * .25;                       // lệch pha ngẫu nhiên
    Z[i] = envelope(Y[i]) + .05 + Math.random() * .03;       // bán kính
  }

  const NB = 18;
  const SX = new Float32Array(N), SY = new Float32Array(N), SP = new Float32Array(N), SZ = new Float32Array(N);
  const BK = new Uint8Array(N), ORDER = new Uint32Array(N), CNT = new Uint32Array(NB + 1);

  function resize() {
    const r = stage.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    for (const c of [cv, bcv]) { c.width = W * dpr; c.height = H * dpr; }
    // khớp toạ độ với ảnh nền (viewBox 480x800, slice)
    const sc = Math.max(W / 480, H / 800);
    const offY = (H - 800 * sc) / 2;
    y0 = offY + 205 * sc; S = (540 - 205) * sc; cx = W / 2;
    starEl.style.left = cx + 'px'; starEl.style.top = (y0 - .035 * S) + 'px';
    const st = Math.max(46, S * .17); starEl.style.width = starEl.style.height = st + 'px';
    drawTrack(bctx, false);
  }

  let cosA = 1, sinA = 0;
  function proj(x, y, z, out, i) {     // x,z đã xoay; trả về toạ độ màn hình
    const p = 1 / (1 - z * PERSP);
    out.x = cx + x * S * p;
    out.y = y0 + ((y - .5) * p + .5 + z * TILT) * S;
    out.p = p;
    return out;
  }
  const tmp = { x: 0, y: 0, p: 1 };

  function drawTrack(c, front) {
    if (!front) { c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); }
    const seg = 90;
    for (const [rad, col, w] of [[TRACK + .028, 'rgba(0,0,0,.35)', 4], [TRACK, '#d9a441', 2.2], [TRACK - .045, '#d9a441', 2.2]]) {
      c.beginPath();
      let started = false;
      for (let k = 0; k <= seg; k++) {
        const a = Math.PI * (front ? k / seg : 1 + k / seg);
        proj(Math.cos(a) * rad, TRACK_Y + (w === 4 ? .006 : 0), Math.sin(a) * rad, tmp);
        started ? c.lineTo(tmp.x, tmp.y) : (c.moveTo(tmp.x, tmp.y), started = true);
      }
      c.strokeStyle = col; c.lineWidth = w * S / 330;
      c.shadowColor = w === 4 ? 'transparent' : 'rgba(255,200,90,.6)'; c.shadowBlur = w === 4 ? 0 : 6;
      c.stroke();
    }
    // tà vẹt
    c.shadowBlur = 0; c.strokeStyle = 'rgba(70,40,20,.85)'; c.lineWidth = 2 * S / 330;
    for (let k = 0; k < 40; k++) {
      const a = Math.PI * (front ? k / 40 : 1 + k / 40);
      const p1 = proj(Math.cos(a) * (TRACK + .012), TRACK_Y + .003, Math.sin(a) * (TRACK + .012), {});
      const p2 = proj(Math.cos(a) * (TRACK - .058), TRACK_Y + .003, Math.sin(a) * (TRACK - .058), {});
      c.beginPath(); c.moveTo(p1.x, p1.y); c.lineTo(p2.x, p2.y); c.stroke();
    }
  }

  /* --- đồ trang trí & tàu hoả (DOM, đổi z-index khi ra trước / sau cây) --- */
  let orns = [];
  function setOrnaments(list) {
    orns.forEach(o => o.el.remove());
    orns = list.map((el, i) => {
      const y = .3 + ((i * .618 + .13) % 1) * .58;
      return { el, y, a: i * 2.39996 + .6, r: envelope(y) * .97 + .015 };
    });
    orns.forEach(o => layer.appendChild(o.el));
  }
  // tàu hoả: toa cuối là toa quà bí mật (bấm được → sự kiện 'giftcar')
  const cars = ['🚂', '🚃', '🎁'].map((t, k) => {
    const e = document.createElement(k === 2 ? 'button' : 'div');
    e.className = 'car' + (k === 2 ? ' gift-car' : '');
    e.textContent = t;
    if (k === 2) { e.setAttribute('aria-label', 'Toa quà bí mật'); e.onclick = () => document.dispatchEvent(new CustomEvent('giftcar', { detail: e })); }
    layer.appendChild(e);
    return e;
  });
  let shake = 0;                  // rung cây khi chạm
  let trainA = 0;

  function place(el, x, y, z, extra = '') {
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) ${extra}`;
  }

  /* --- vòng lặp --- */
  let last = performance.now(), t = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    if (!dragging) { dragV *= .94; rot += (spin + dragV) * dt; }
    shake = Math.max(0, shake - dt * 1.4);
    const rr = rot + Math.sin(t * 32) * shake * shake * .16;     // góc xoay + rung
    cosA = Math.cos(rr); sinA = Math.sin(rr);
    const el = (now - buildStart) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // chiếu toàn bộ hạt
    CNT.fill(0);
    for (let i = 0; i < N; i++) {
      let x, z, y = Y[i];
      if (i < NT + NTR) { x = X[i] * cosA - Z[i] * sinA; z = X[i] * sinA + Z[i] * cosA; }
      else {
        const u = RR[i], a = u * Math.PI * 2 * 3.2 + rr + X[i];
        x = Math.cos(a) * Z[i]; z = Math.sin(a) * Z[i];
      }
      const p = 1 / (1 - z * PERSP);
      SX[i] = cx + x * S * p; SY[i] = y0 + ((y - .5) * p + .5 + z * TILT) * S; SP[i] = p; SZ[i] = z;
      let b = ((z + .42) / .84 * NB) | 0; b = b < 0 ? 0 : b >= NB ? NB - 1 : b;
      BK[i] = b; CNT[b + 1]++;
    }
    for (let b = 1; b <= NB; b++) CNT[b] += CNT[b - 1];
    const pos = CNT.slice();
    for (let i = 0; i < N; i++) ORDER[pos[BK[i]]++] = i;

    const base = S / 330, mid = CNT[NB >> 1];
    for (let k = 0; k < N; k++) {
      if (k === mid) drawCore(el);
      const i = ORDER[k];
      const ap = el - APP[i];
      if (ap < 0) continue;
      if (i < NT + NTR) {
        const zn = SZ[i] / (envelope(Y[i]) + .03);
        let lv = (zn * .5 + .5) * .7 + RR[i] * .45 - .1 - (i >= NT ? .2 : 0);
        lv = lv < 0 ? 0 : lv > .999 ? .999 : lv;
        ctx.fillStyle = COL[i][(lv * 5) | 0];
        const s = (i < NT ? 2.5 : 2.6) * base * SP[i] * (ap < .25 ? ap / .25 : 1);
        ctx.fillRect(SX[i] - s / 2, SY[i] - s / 2, s, s);
      } else {
        const u = RR[i];
        const wave = .5 + .5 * Math.sin(u * 40 - t * 5);
        const front = SZ[i] > 0 ? 1 : .45;
        const tw = .35 + .65 * Math.abs(Math.sin(t * 3 + i * 1.7));
        ctx.globalAlpha = Math.min(1, ap * 2) * front * (.25 + .75 * wave) * tw;
        ctx.fillStyle = wave > .8 ? '#fff6d0' : (i & 1 ? '#ff8fc0' : '#ffcf5a');   // kim tuyến hồng + vàng
        const s = (1.2 + wave * 1.8) * base * SP[i];
        ctx.fillRect(SX[i] - s / 2, SY[i] - s / 2, s, s);
        if (wave > .85 && SZ[i] > 0) { ctx.globalAlpha *= .35; ctx.fillRect(SX[i] - s * 1.5, SY[i] - s * 1.5, s * 3, s * 3); }
        ctx.globalAlpha = 1;
      }
    }
    drawTrack(ctx, true);

    // lấp lánh trên tán cây
    if (el > 1.5 && Math.random() < .3) {
      const i = (Math.random() * NT) | 0;
      if (SZ[i] > .05 && RR[i] > .7) Noel.fx.sparkle(SX[i] + offX(), SY[i] + offY(), { spread: .12, max: 40, size: 1.2 + Math.random() * 1.8 });
    }

    // đồ trang trí
    for (const o of orns) {
      const a = o.a + rr;
      const x = Math.cos(a) * o.r, z = Math.sin(a) * o.r;
      proj(x, o.y, z, tmp);
      const front = z > -.02;
      o.el.style.zIndex = front ? 3 : 1;
      o.el.classList.toggle('back', !front);
      o.el.style.opacity = front ? 1 : .9;
      const sc = (S / 330) * tmp.p * (front ? 1 : .92);
      place(o.el, tmp.x, tmp.y + 10 * sc, z, `scale(${sc.toFixed(3)})`);
    }

    // tàu hoả chạy vòng ray
    trainA -= dt * .75;
    cars.forEach((c, k) => {
      const a = trainA + k * .3;
      const x = Math.cos(a) * (TRACK - .022), z = Math.sin(a) * (TRACK - .022);
      proj(x, TRACK_Y, z, tmp);
      const dir = -Math.sin(a) * -1;                         // hướng chạy trên màn hình
      const sc = (S / 330) * tmp.p;
      c.style.zIndex = z > 0 ? 3 : 0;
      place(c, tmp.x, tmp.y - 10 * sc, z, `scale(${dir > 0 ? -sc : sc},${sc})`);
    });

    requestAnimationFrame(frame);
  }
  // lõi tán cây đặc (nằm giữa nửa sau và nửa trước của lớp lá)
  function drawCore(el) {
    const yMax = Math.min(.99, el / 1.1);
    if (yMax < .05) return;
    const L = [], Rr = [];
    for (let y = .04; y <= yMax; y += .006) {
      const r = radiusAt(y) * .8, yy = y + .02 * (1 + y);
      L.push([cx - r * S, y0 + yy * S]); Rr.push([cx + r * S, y0 + yy * S]);
    }
    const g = ctx.createLinearGradient(cx - R * S, 0, cx + R * S, 0);
    g.addColorStop(0, '#1d5a45'); g.addColorStop(.45, '#2b7a5e'); g.addColorStop(1, '#174a39');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(cx, y0 + .03 * S);
    Rr.forEach(([x, y]) => ctx.lineTo(x, y));
    for (let k = L.length - 1; k >= 0; k--) ctx.lineTo(L[k][0], L[k][1]);
    ctx.closePath(); ctx.fill();
  }
  const offX = () => stage.getBoundingClientRect().left;
  const offY = () => stage.getBoundingClientRect().top;

  /* --- kéo để xoay --- */
  let dragging = false, lastX = 0, lastT = 0, moved = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, input, .topbar')) return;
    dragging = true; moved = 0; lastX = e.clientX; lastT = performance.now();
  });
  addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX;
    const d = dx / (S * .9);
    moved += Math.abs(dx);
    rot += d; dragV = d / Math.max(.016, (now - lastT) / 1000) * .6;
    lastX = e.clientX; lastT = now;
  });
  addEventListener('pointerup', e => {
    if (dragging && moved < 6) {          // chạm (không kéo) vào tán cây
      const px = e.clientX - offX(), py = e.clientY - offY(), yy = (py - y0) / S;
      if (yy > 0 && yy < 1.02 && Math.abs(px - cx) < radiusAt(Math.min(1, yy)) * S * 1.1) tapTree(e.clientX, e.clientY);
    }
    dragging = false;
  });
  function tapTree(x, y) {
    shake = 1;
    Noel.fx.hearts(x, y, 14);
    Noel.audio.play('pop');
  }
  addEventListener('pointercancel', () => dragging = false);

  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
  return {
    setOrnaments,
    tap: tapTree,
    rebuild() { buildStart = performance.now(); starEl.style.animation = 'none'; void starEl.offsetWidth; starEl.style.animation = ''; },
    offset: () => ({ x: offX(), y: offY() })
  };
})();
})();

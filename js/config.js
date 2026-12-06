/* =====================================================================
   config.js — Cấu hình kỹ thuật. Nạp ĐẦU TIÊN.
   Nội dung riêng (tên, lời chúc, ảnh, mật khẩu...) nằm ở love-config.js.
   ===================================================================== */
window.Noel = {
  $: s => document.querySelector(s),
  $$: s => document.querySelectorAll(s),

  MAX_WISHES: 20,
  OPENED_KEY: 'noelLoveOpened',      // localStorage: các món quà đã mở
  UNLOCK_KEY: 'noelLoveUnlocked',    // sessionStorage: đã nhập đúng mật khẩu

  /* Âm thanh: đặt file vào assets/audio/ với đúng tên dưới đây.
     Thiếu file nào thì audio.js tự dùng âm thanh tổng hợp thay thế.
     Đặt giá trị = null để tắt hẳn một âm. */
  AUDIO: {
    music:  'assets/audio/music.mp3',   // nhạc nền (phát lặp)
    open:   'assets/audio/open.mp3',    // mở khoá quà, mở lá thư
    pop:    'assets/audio/pop.mp3',     // chạm vào cây (rơi tim)
    click:  'assets/audio/click.mp3',   // mở một món quà trên cây
    musicVolume: 0.5,
    sfxVolume: 0.8
  }
};

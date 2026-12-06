# Âm thanh

Đặt file vào thư mục này với đúng tên dưới đây (khai báo trong `js/config.js` → `AUDIO`):

| File        | Dùng khi                          |
|-------------|-----------------------------------|
| `music.mp3` | Nhạc nền, phát lặp (nút ♪)        |
| `open.mp3`  | Nhập đúng mật khẩu, mở lá thư, ôm |
| `pop.mp3`   | Chạm vào cây (rơi tim)            |
| `click.mp3` | Mở một món quà / toa quà bí mật   |

- Thiếu file nào thì trang tự dùng âm thanh tổng hợp thay thế, không bị lỗi.
- Muốn đổi tên / định dạng (`.ogg`, `.wav`…) thì sửa đường dẫn trong `js/config.js`.
- Muốn tắt hẳn một âm: đặt giá trị đó thành `null`.
- Âm lượng: `musicVolume`, `sfxVolume` (0 → 1).

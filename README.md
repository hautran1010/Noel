# 💝 Cây thông Noel tặng người yêu

## 1. Điền nội dung
Mở **`js/love-config.js`** và sửa:

| Mục | Ý nghĩa |
|---|---|
| `name`, `from` | Tên người yêu / tên bạn |
| `passwords`, `passwordHint` | Mật khẩu mở quà + gợi ý. `[]` = không cần mật khẩu |
| `startDate` | Ngày bắt đầu yêu → "Đã bên nhau N ngày" |
| `unlockAt` | Giờ mở quà (đếm ngược trước đó). `null` = mở ngay |
| `windowPhoto` | Ảnh ngoài cửa sổ |
| `wishes` | Các món quà trên cây: emoji, ảnh, nhãn, tiêu đề, lời nhắn |
| `secret` | Lời nhắn trong toa tàu chở quà 🎁 |
| `letter` | Lá thư cuối (mở được khi đã xem hết quà) |

Bỏ ảnh vào `assets/images/`, nhạc vào `assets/audio/` (xem README trong từng thư mục).

## 2. Xem thử
Mở `index.html` bằng trình duyệt. Trong lúc chưa tới giờ mở quà, thêm **`#preview`** vào cuối đường dẫn để bỏ qua đếm ngược:

```
file:///C:/.../Noel/index.html#preview
```

Muốn xem lại từ đầu (hỏi mật khẩu, quà chưa mở): đóng tab rồi mở lại; để xoá tiến độ mở quà, mở DevTools (F12) → Console → `localStorage.clear()`.

## 3. Đưa lên mạng (miễn phí)
Gửi file `.html` qua Messenger/Zalo thì điện thoại sẽ không mở được ảnh, nhạc, js — cần đưa lên web:

**Cách nhanh nhất — Netlify Drop**
1. Vào https://app.netlify.com/drop (đăng ký bằng email).
2. Kéo **cả thư mục `Noel`** vào trang → có link dạng `https://ten-ngau-nhien.netlify.app`.
3. Vào *Site configuration → Change site name* để đổi thành ví dụ `cay-cua-nanhdethw.netlify.app`.

**Hoặc GitHub Pages**
1. Tạo repo mới trên GitHub, upload toàn bộ file trong thư mục `Noel` (giữ nguyên cấu trúc thư mục).
2. *Settings → Pages → Branch: main / root → Save*.
3. Link: `https://<tên-github>.github.io/<tên-repo>/`.

**Sau khi có link** — để link gửi qua Messenger/Zalo hiện ảnh xem trước (`assets/og.jpg`):
1. Mở `index.html`, tìm `https://TEN-TRANG-CUA-BAN` (2 chỗ) và thay bằng địa chỉ thật,
   ví dụ `https://cay-cua-nanhdethw.netlify.app`.
2. Upload lại.
3. Kiểm tra bằng https://developers.facebook.com/tools/debug/ (dán link → *Scrape Again*).
   Messenger/Zalo lưu tạm ảnh cũ, nên kiểm tra **trước** khi gửi lần đầu.

> ⚠️ Mật khẩu nằm trong `love-config.js` nên ai xem mã nguồn đều đọc được — chỉ để tạo bất ngờ, không phải bảo mật thật. Đừng để thông tin nhạy cảm trong đó.
> Bỏ thư mục `assets/reference/` (video mẫu) ra trước khi upload cho nhẹ.

## Cấu trúc
```
index.html            giao diện
css/style.css         style
js/config.js          cấu hình kỹ thuật, đường dẫn âm thanh
js/love-config.js     ★ nội dung riêng của bạn
js/effects.js         pháo giấy, tim rơi, tuyết, pháo hoa
js/audio.js           nhạc nền + hiệu ứng âm thanh
js/scene.js           cây 3D, ray, tàu, chạm cây
js/ui.js              món quà, lá thư, đếm ngày
js/main.js            màn khoá: đếm ngược + mật khẩu
```

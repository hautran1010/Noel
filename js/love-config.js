/* =====================================================================
   love-config.js — NỘI DUNG RIÊNG CỦA BẠN. Chỉ cần sửa file này.
   (Ảnh để trong assets/images/, nhạc trong assets/audio/)
   ===================================================================== */
Noel.LOVE = {
  name: "Nanhdethw", // tên người yêu (hiện ở tiêu đề "Cây của ...")
  from: "Anh", // tên bạn (ký cuối thư)

  /* 1. Mật khẩu mở quà — có thể khai báo nhiều cách viết.
        Không phân biệt hoa/thường, dấu, khoảng trắng; "14/02" = "14/2" = "14-2" = "1402". */
  passwords: [], // TẮT mật khẩu (chạm là mở). Bật lại: ["28/2"]
  passwordHint: "Ngày đặc biệt của tụi mình (dd/mm)",
  introText: "Nanhdethw ơi, có quà Giáng sinh cho em nè 💕", // khi có mật khẩu: "Nanhdethw ơi, nhập ngày đặc biệt của tụi mình nhé 💕"

  /* 7. Ngày bắt đầu yêu (yyyy-mm-dd) → "Đã bên nhau N ngày" */
  startDate: "2025-02-28",

  /* 14. Hẹn giờ mở quà. Trước giờ này chỉ hiện đồng hồ đếm ngược.
         Đặt null để mở được ngay. Thêm #preview vào cuối link để bạn xem thử. */
  unlockAt: "2026-12-25T00:00:00",
  // unlockAt: null,
  countdownText: "Quà của em sẽ mở vào đêm Giáng sinh 🎄",
  timeUpText: "Giáng sinh vui vẻ, Nanhdethw! 💖", // hiện khi đồng hồ về 0 (thử: thêm #demnguoc vào link)

  /* 11. Ảnh hiện ngoài cửa sổ (null = cảnh núi tuyết) */
  windowPhoto: "assets/images/window.jpg",

  /* 3 + 5. Các món quà treo trên cây (tối đa 20).
     icon: emoji dùng khi không có ảnh · photo: ảnh tròn treo trên cây (có thể bỏ)
     label: nhãn nhỏ dưới món quà · title: tiêu đề khi mở · msg: lời nhắn */
  wishes: [
    {
      icon: "🍪",
      photo: "assets/images/1.jpg",
      label: "Lần đầu",
      title: "Lần đầu tụi mình đi ăn",
      msg: "Hôm đó anh với em đi mì cay, còn em ăn cơm gì đó. quán sasin thì phải😆\n",
    },
    {
      icon: "🎬",
      photo: "assets/images/2.jpg",
      label: "Xem phim",
      title: "Buổi xem phim đầu tiên",
      msg: "Anh nhớ hình như là phim Thỏ Ơi, hôm đó lần đầu gặp em, anh ngại quá trời🥰",
    },
    {
      icon: "🌧️",
      photo: "assets/images/3.jpg",
      label: "Trời mưa",
      title: "Hôm trời mưa",
      msg: "Có mấy lần mình đi hẹn đi chơi mà trời cứ mưa, đúng là thời tiết bất ổn.",
    },
    {
      icon: "🎂",
      photo: "assets/images/4.jpg",
      label: "Sinh nhật",
      title: "Sinh nhật em (17/7)",
      msg: "Cảm ơn em đã được sinh ra trên đời này 🎂",
    },
    {
      icon: "🧸",
      photo: "assets/images/5.jpg",
      label: "Bé gấu",
      title: "Bé gấu",
      msg: "Ôm nó thay anh những lúc anh không ở bên nha.",
    },
    {
      icon: "🍜",
      photo: "assets/images/6.jpg",
      label: "Ăn đêm",
      title: "Những bữa ăn khuya",
      msg: "Chưa có nhiều lần đi ăn khuya, nhưng đi ăn em món gì cũng ngon!",
    },
    {
      icon: "🌸",
      photo: "assets/images/7.jpg",
      label: "Đi chơi",
      title: "Chuyến đi chơi xa",
      msg: "Chưa có nhiều dịp đi chơi xa với em(mấy lần em lên sg chơi với anh cũng tính là đi chơi xa đi), Còn Đà Lạt, Vũng Tàu, Hà Giang, Phú Yên,...anh cũng muốn đi miễn là có em.",
    },
    {
      icon: "💌",
      photo: "assets/images/8.jpg",
      label: "Bí mật",
      title: "Một điều bí mật",
      msg: "Thật ra anh để ý em từ lần đầu gặp mặt 🙈",
    },
    {
      icon: "⭐",
      photo: "assets/images/9.jpg",
      label: "Ước mơ",
      title: "Điều anh ước",
      msg: "Mùa Giáng sinh nào cũng được ở bên em.",
    },
    {
      icon: "🔔",
      photo: "assets/images/10.jpg",
      label: "Noel",
      title: "Noel năm nay",
      msg: "Giáng sinh an lành, ấm áp nha bé yêu của anh 🎄",
    },
  ],

  /* 12. Lời nhắn bí mật trong toa tàu chở quà */
  secret: {
    icon: "🎁",
    title: "Em tìm ra toa quà bí mật rồi!",
    msg: "Phiếu bé ngoan: đổi được 1 cái ôm thật lâu, voucher đi ăn với anh, dùng bất cứ lúc nào 🤗",
  },

  /* 8. Lá thư cuối.
        letterNeedsAllGifts: false = mở thư lúc nào cũng được · true = phải mở hết quà trước */
  letterNeedsAllGifts: false,
  letter: `Gửi Như Anh dethw,

Chúc em có một mùa Giáng sinh an lành, ấm áp và ngập tràn hạnh phúc.

Mong rằng em sẽ luôn vui vẻ trong những ngày cuối năm, và đón năm mới thật rực rỡ.

Năm nay anh trồng cho em một cái cây nhỏ — mỗi món quà trên đó là một kỷ niệm của tụi mình. Cảm ơn em vì đã làm những ngày bình thường của anh trở nên đặc biệt.

Noel này, mong em được yêu thương theo cách dịu dàng nhất. 💖`,
  hugButton: "Ôm anh một cái 🤗",

  /* Thiệp mèo động — hiện sau khi bấm nút ôm (thêm #cats vào link để xem thử) */
  catCard: {
    top: "you're my present",
    bottom: "And my future",
  },
};

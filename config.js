/* =========================================================
 *  CẤU HÌNH THIỆP THÔI NÔI — chỉ cần sửa file này
 * ========================================================= */
window.CONFIG = {
  // ---- Thông tin bé & sự kiện ----
  babyName: 'Diệu Hân',
  occasion: 'Mừng Thôi Nôi',
  ageText: 'Bé tròn 1 tuổi',
  host: 'Ba & Mẹ bé Diệu Hân',

  // Mốc thời gian tuyệt đối (giờ Việt Nam, UTC+7) — dùng cho đếm ngược & lịch
  eventStart: '2026-12-20T16:30:00+07:00',
  eventDurationHours: 3, // dùng cho "Thêm vào lịch" (16:30 → 19:30)
  timeZone: 'Asia/Ho_Chi_Minh',

  // Chữ hiển thị
  dateDisplay: '20 • 12 • 2026',
  timeDisplay: '16:30, Chủ Nhật 20/12/2026',
  calendarTitle: 'Mừng Thôi Nôi bé Diệu Hân',

  // ---- Địa điểm ----
  address: '24/2 Nguyễn Văn Thành, P. Chánh Hiệp, TP. Hồ Chí Minh',
  // Tọa độ chính xác của nơi tổ chức (vĩ độ, kinh độ) — dùng cho bản đồ và nút "Chỉ đường"
  // Lấy từ Google Maps: nhấn giữ (hoặc chuột phải) vào điểm cần chọn → bấm vào dòng tọa độ để copy
  mapLat: 11.035131173795238,
  mapLng: 106.64084970408929,
  // (Tùy chọn) Link Google Maps riêng, ưu tiên hơn tọa độ. Để trống nếu dùng tọa độ ở trên
  mapUrl: '',

  // ---- Lời mời (mỗi phần tử là một đoạn; **chữ đậm** được hỗ trợ) ----
  invitation: [
    'Thấm thoắt đã tròn một năm con đến với gia đình mình. Ba Mẹ trân trọng kính mời quý khách đến chung vui cùng bé **Diệu Hân** trong ngày Thôi Nôi, ngày con tròn 1 tuổi.',
    'Sự hiện diện của quý khách là niềm vui lớn của gia đình chúng tôi.',
  ],
  thanks: 'Cảm ơn quý khách đã dành tình yêu thương cho bé Diệu Hân 💕',

  // ---- Ảnh ----
  coverImage: 'images/cover.webp',
  // Album ảnh của bé: ảnh nhỏ (lưới) trong images/album/, ảnh lớn (khi bấm xem) trong images/album/full/
  // Mỗi dòng là tên file (không cần đuôi .webp). Đổi thứ tự / xóa dòng để sắp xếp album.
  album: [
    'ZEN05699',
    'ZEN05716',
    'ZEN05733',
    'ZEN05748',
    'ZEN05754',
    'ZEN05775',
    'ZEN05799',
    'ZEN05811',
    'ZEN05820',
    'ZEN05822',
    'ZEN05825',
    'ZEN05835',
    'ZEN05854',
    'ZEN05883',
    'ZEN05911',
    'ZEN05930',
    'ZEN05937',
    'ZEN05944',
    'ZEN05955',
    'ZEN05980',
    'ZEN06001',
    'ZEN06016',
    'ZEN06039',
    'ZEN06043',
    'ZEN06080',
  ],

  // ---- Nhạc nền ----
  // Để trống: tự chơi giai điệu Happy Birthday kiểu hộp nhạc (Web Audio).
  // Khi đã chép file MP3 vào thư mục audio/, điền: 'audio/happy-birthday.mp3'
  musicFile: '',
  musicVolume: 0.5,

  // ---- Google Sheets (Apps Script) ----
  // Dán "URL ứng dụng web" dạng https://script.google.com/macros/s/.../exec
  // Để trống = chế độ demo (không gọi mạng, chỉ ghi log ra console)
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxGEQnYbLyFosISavasv-etJrQGMD3p3zn60g2dy7cc04NglVc8ljaLuh3nSipwuxOoFA/exec',
};

# Thiệp mời Mừng Thôi Nôi bé Diệu Hân 🎈🧸

Web thiệp một trang, HTML + CSS + JavaScript thuần: không framework, không cần bước build.
Thiệp ưu tiên điện thoại (khách mở qua Zalo/Messenger) và vẫn đẹp trên máy tính.

**Sự kiện:** 16:30, Chủ Nhật 20/12/2026, tại 24/2 Nguyễn Văn Thành, P. Chánh Hiệp, TP. Hồ Chí Minh.

---

## 1. Cấu trúc thư mục

```
thiep-thoi-noi-dieu-han/
├── index.html            Trang thiệp
├── config.js             ⭐ Mọi thông tin cần sửa nằm ở đây
├── css/style.css
├── js/
│   ├── main.js           Mở thiệp, confetti, đếm ngược, hiện dần khi cuộn, lịch, bản đồ
│   ├── music.js          Nhạc nền (MP3 hoặc hộp nhạc tự chơi)
│   ├── gallery.js        Album + lightbox
│   └── rsvp.js           Form xác nhận + sổ lưu bút
├── images/
│   ├── cover.webp        Ảnh bìa (cắt vuông từ ZEN05748.jpg)
│   ├── og-image.jpg      Ảnh xem trước khi gửi link (1200x630)
│   ├── favicon.svg, apple-touch-icon.png
│   ├── album/*.webp      Ảnh nhỏ cho lưới album (cạnh ngắn 520px)
│   ├── album/full/*.webp Ảnh lớn khi bấm xem (cạnh dài 1600px)
│   └── deco/             SVG gấu, bóng bay, mây, sao, tim
├── audio/                Chép happy-birthday.mp3 vào đây (tùy chọn)
└── apps-script/Code.gs   Code dán vào Google Apps Script
```

## 2. Xem thử trên máy

Mở thẳng file `index.html` bằng trình duyệt cũng xem được. Muốn giống lúc chạy thật thì nên dùng một web server nhỏ:

```bash
cd thiep-thoi-noi-dieu-han
npx serve .          # hoặc: python -m http.server 8000
```

Khi `SCRIPT_URL` trong `config.js` còn trống, thiệp chạy ở **chế độ demo**: gửi form chỉ ghi log ra console (F12), sổ lưu bút hiện 3 lời chúc mẫu.

## 3. Sửa thông tin: `config.js`

Mọi chữ hiển thị đều lấy từ `config.js`: tên bé, ngày giờ, địa chỉ, lời mời, lời cảm ơn, danh sách ảnh album, nhạc và URL Apps Script. Sửa ở đây là đủ, không cần đụng vào HTML/CSS.

- `eventStart` là mốc giờ tuyệt đối có múi giờ (`+07:00`). Đếm ngược và nút "Thêm vào lịch" đều tính theo mốc này, nên khách ở múi giờ nào cũng thấy đúng giờ Việt Nam.
- `mapLat`, `mapLng`: tọa độ chính xác của nơi tổ chức, hiện là `11.035131, 106.640850`. Khung bản đồ ghim đúng điểm này, còn nút **Chỉ đường** mở Google Maps và tự dẫn đường từ vị trí hiện tại của khách tới đó. Cách lấy tọa độ khác: trong Google Maps, nhấn giữ (trên điện thoại) hoặc chuột phải (trên máy tính) vào điểm cần chọn, rồi bấm vào dòng số tọa độ để copy.
- `mapUrl` (tùy chọn): dán link Google Maps riêng nếu muốn dùng link đó thay cho tọa độ.

## 4. Thay ảnh

Ảnh hiện tại được chuyển từ `D:\OneDrive\Bé Diệu Hân\khang_Evoto` (25 ảnh, ảnh gốc vẫn giữ nguyên). Mỗi ảnh có 2 bản WebP **cùng tên**:

- `images/album/<tên>.webp`: ảnh nhỏ (cạnh ngắn 520px) dùng cho lưới album.
- `images/album/full/<tên>.webp`: ảnh lớn (cạnh dài 1600px), chỉ tải khi khách bấm xem.

**Sắp xếp, bớt ảnh:** sửa mảng `album` trong `config.js`. Mỗi dòng là một tên file, không cần đuôi `.webp`. Ảnh ở dòng đầu tiên được hiện to, chiếm cả hàng, nên đặt một ảnh ngang đẹp ở đó.

**Thêm ảnh mới:**
1. Dùng <https://squoosh.app>, xuất 2 bản WebP (chất lượng 75–80): một bản resize cạnh ngắn 520px, lưu vào `images/album/`, và một bản resize cạnh dài 1600px, lưu vào `images/album/full/`. Hai bản phải cùng tên.
2. Thêm tên file vào mảng `album` trong `config.js`.

Không chép thẳng ảnh gốc từ máy ảnh (khoảng 20MB một ảnh) vào thiệp, vì thiệp sẽ mở rất chậm.

**Ảnh bìa** `images/cover.webp`: ảnh vuông 900x900, hiển thị trong khung tròn. Nếu đổi ảnh, hãy cắt vuông sao cho mặt bé nằm ở khoảng 1/3 phía trên, vì phần dưới khung bị gấu ôm bảng tên che một chút.

**Ảnh xem trước khi gửi link** `images/og-image.jpg`: ảnh 1200x630, gồm ảnh bìa của bé trong khung tròn cùng tên và ngày giờ tiệc. Nếu tự thay ảnh khác thì phải giữ đúng kích thước 1200x630.

> Ảnh không tồn tại hoặc bị lỗi sẽ tự hiện ô màu pastel, trang không bị vỡ.

## 5. Nhạc nền

- **Mặc định:** thiệp tự chơi giai điệu Happy Birthday kiểu hộp nhạc bằng Web Audio, không cần file nào.
- **Dùng file MP3:** chép bản nhạc không lời, miễn phí bản quyền vào `audio/happy-birthday.mp3`, rồi trong `config.js` sửa thành:
  ```js
  musicFile: 'audio/happy-birthday.mp3',
  ```
  Nên giữ file dưới khoảng 1MB (128kbps là đủ). Nếu file lỗi, thiệp tự quay về chơi hộp nhạc.
- Nhạc chỉ phát sau khi khách bấm "Mở thiệp" (trình duyệt không cho tự phát). Thiệp nhớ lựa chọn bật/tắt của khách và tự dừng khi khách chuyển sang tab khác.
- Lưu ý: trên iPhone, nếu bật **chế độ im lặng** thì nhạc hộp nhạc sẽ không có tiếng.

## 6. Kết nối Google Sheets (lưu xác nhận tham dự)

1. Tạo Google Sheet mới, đặt tên **"RSVP Thôi Nôi Diệu Hân"**.
2. Vào **Tiện ích mở rộng → Apps Script**, xóa code mẫu, dán toàn bộ nội dung `apps-script/Code.gs`, rồi bấm **Lưu**.
3. Bấm **Triển khai → Tùy chọn triển khai mới**, bấm bánh răng ⚙️ và chọn **Ứng dụng web**:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Bấm **Triển khai**, rồi **Cấp quyền truy cập**. Google sẽ cảnh báo "ứng dụng chưa được xác minh": bấm **Nâng cao → Đi tới … (không an toàn)**, đây là script của chính bạn. Sau đó copy **URL ứng dụng web** (dạng `https://script.google.com/macros/s/.../exec`) rồi dán vào `config.js`:
   ```js
   SCRIPT_URL: 'https://script.google.com/macros/s/XXXX/exec',
   ```
5. ⚠️ Mỗi lần sửa code Apps Script phải vào **Triển khai → Quản lý triển khai → ✏️ (chỉnh sửa) → Phiên bản: Phiên bản mới → Triển khai**. Nếu không làm bước này, thay đổi sẽ **không có hiệu lực**.

Sheet tab **RSVP** sẽ tự được tạo với các cột: Thời gian · Họ tên · Số điện thoại · Tham dự · Số người · Lời chúc.

- Sổ lưu bút chỉ đọc **tên và lời chúc**, không bao giờ lộ số điện thoại ra ngoài.
- Muốn ẩn một lời chúc không phù hợp, chỉ cần xóa nội dung ô "Lời chúc" của dòng đó trong Sheet.
- Thử ngay: mở URL `/exec` trên trình duyệt, nếu thấy `[]` hoặc danh sách lời chúc là đã chạy.

## 7. Đưa thiệp lên mạng (miễn phí)

### Cách A: Netlify (dễ nhất, kéo thả)
1. Vào <https://app.netlify.com/drop>.
2. Kéo **cả thư mục** `thiep-thoi-noi-dieu-han` thả vào trang.
3. Netlify cấp một link dạng `https://ten-ngau-nhien.netlify.app`. Có thể đổi tên trong **Site configuration → Change site name**.

### Cách B: Vercel
1. Đưa thư mục lên một repo GitHub.
2. Vào <https://vercel.com/new>, chọn **Import** repo đó. Framework Preset: **Other**. Nếu repo chứa thư mục cha thì Root Directory chọn `thiep-thoi-noi-dieu-han`.
3. Bấm **Deploy**. Bạn sẽ nhận được link dạng `https://thiep-dieu-han.vercel.app`.

### Cách C: GitHub Pages
1. Tạo repo, đưa nội dung thư mục này lên (để `index.html` nằm ở gốc repo).
2. Vào **Settings → Pages → Branch: main / (root) → Save**.
3. Link sẽ có dạng `https://<tên-github>.github.io/<tên-repo>/`.

## 8. ⚠️ Sau khi deploy: cập nhật domain cho ảnh xem trước

Zalo và Facebook chỉ đọc được ảnh xem trước khi `og:image` là **URL tuyệt đối**. Mở `index.html` và thay **toàn bộ** `https://thiep-dieu-han.vercel.app` bằng domain thật của bạn (có 2 chỗ: `og:url` và `og:image`):

```html
<meta property="og:url" content="https://DOMAIN-CUA-BAN/">
<meta property="og:image" content="https://DOMAIN-CUA-BAN/images/og-image.jpg">
```

Sau đó deploy lại. Dùng <https://developers.facebook.com/tools/debug/> để kiểm tra. Zalo và Facebook **lưu cache** ảnh xem trước: nếu đổi ảnh, hãy bấm **Scrape Again** trong công cụ trên, hoặc gửi link kèm `?v=2` cho Zalo.

## 9. Ghi chú kỹ thuật

- Tôn trọng `prefers-reduced-motion`: khi máy bật giảm chuyển động, bóng bay, mây và confetti được tắt.
- Form có kiểm tra dữ liệu, chống bấm 2 lần, ô ẩn chống bot (honeypot). Thiệp lưu `localStorage` để lần sau khách mở lại sẽ thấy "Bạn đã xác nhận rồi" (vẫn gửi lại được).
- Nút "Thêm vào lịch": Android/máy tính mở Google Calendar; iPhone bấm "Tải file lịch (.ics)" thì Safari mở màn hình thêm sự kiện. Nếu khách mở thiệp trong trình duyệt của Zalo/Messenger mà nút không phản hồi, hãy hướng dẫn khách chọn **"Mở bằng trình duyệt"** (Safari/Chrome).
- Apps Script tự thêm dấu `'` trước nội dung bắt đầu bằng `= + - @` để chặn chèn công thức vào Sheet.

## 10. Danh sách kiểm tra trước khi gửi thiệp

- [ ] Dán `SCRIPT_URL`, gửi thử 1 xác nhận và thấy dòng mới trong Sheet
- [ ] Sổ lưu bút hiện lời chúc vừa gửi
- [ ] Bấm "Chỉ đường" và thấy mở đúng địa chỉ
- [ ] Bấm "Thêm vào lịch" trên cả Android và iPhone
- [ ] Đã thay domain trong `og:url` và `og:image`, gửi thử link qua Zalo/Messenger và thấy ảnh, tiêu đề xem trước
- [ ] Xóa các dòng trong Sheet do mình gửi thử

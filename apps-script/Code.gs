/**
 * Google Apps Script — lưu RSVP thiệp Thôi Nôi vào Google Sheets
 * Cách cài đặt: xem README.md, mục "Kết nối Google Sheets".
 * Mỗi lần sửa file này: Triển khai → Quản lý triển khai → ✏️ → Phiên bản mới.
 */
const SHEET_NAME = 'RSVP';
const HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Tham dự', 'Số người', 'Lời chúc'];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Chặn chèn công thức vào Sheet (=, +, -, @)
function clean_(v, max) {
  let s = String(v || '').trim().slice(0, max || 300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    if (p.website) return json_({ ok: true }); // honeypot: bot điền thì bỏ qua
    if (!String(p.name || '').trim()) return json_({ ok: false, error: 'missing name' });
    const guests = Math.min(10, Math.max(1, parseInt(p.guests, 10) || 1));
    getSheet_().appendRow([
      new Date(),
      clean_(p.name, 100),
      clean_(p.phone, 20),
      clean_(p.attend, 30),
      p.attend === 'Có' ? guests : 0,
      clean_(p.wish, 300),
    ]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  const rows = getSheet_().getDataRange().getValues().slice(1);
  const wishes = rows
    .filter(r => String(r[5] || '').trim())
    .reverse()
    .slice(0, 50)
    .map(r => ({ name: String(r[1]), wish: String(r[5]) })); // KHÔNG trả số điện thoại ra ngoài
  return json_(wishes);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

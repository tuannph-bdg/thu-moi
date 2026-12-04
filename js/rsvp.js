/* rsvp.js — Form xác nhận tham dự (lưu Google Sheets qua Apps Script) + Sổ lưu bút */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var App = window.App || {};
  var SCRIPT_URL = (C.SCRIPT_URL || '').trim();
  var DEMO = !SCRIPT_URL;
  var KEY = 'thoinoi_rsvp';
  var escapeHtml = App.escapeHtml || function (s) { return String(s); };

  function $(id) { return document.getElementById(id); }

  var form = $('rsvp-form');
  var submitBtn = $('rsvp-submit');
  var statusEl = $('rsvp-status');
  var thanksEl = $('rsvp-thanks');
  var alreadyEl = $('rsvp-already');
  var guestsField = $('guests-field');
  var guestsSel = $('f-guests');
  var wishEl = $('f-wish');
  var sending = false;

  if (DEMO) console.info('[Thiệp] Chế độ demo: chưa có SCRIPT_URL trong config.js — RSVP chỉ ghi log, không gọi mạng.');

  /* ---------- Chuẩn bị form ---------- */
  for (var i = 1; i <= 10; i++) {
    var o = document.createElement('option');
    o.value = String(i);
    o.textContent = i + ' người';
    guestsSel.appendChild(o);
  }

  function attendValue() {
    var r = form.querySelector('input[name="attend"]:checked');
    return r ? r.value : '';
  }
  function syncGuests() {
    guestsField.hidden = attendValue() === 'Không';
  }
  form.querySelectorAll('input[name="attend"]').forEach(function (r) {
    r.addEventListener('change', function () { syncGuests(); setError('attend', ''); });
  });
  syncGuests();

  wishEl.addEventListener('input', function () {
    $('wish-count').textContent = wishEl.value.length + '/300';
  });

  /* ---------- Đã gửi trước đó? ---------- */
  function readSent() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  var sent = readSent();
  if (sent) {
    $('rsvp-already-name').textContent = sent.name ? ' (' + sent.name + ')' : '';
    alreadyEl.hidden = false;
    form.hidden = true;
  }
  $('rsvp-again').addEventListener('click', function () {
    alreadyEl.hidden = true;
    form.hidden = false;
    $('f-name').focus();
  });
  $('rsvp-new').addEventListener('click', function () {
    form.reset();
    $('wish-count').textContent = '0/300';
    syncGuests();
    thanksEl.hidden = true;
    form.hidden = false;
    $('f-name').focus();
  });

  /* ---------- Kiểm tra dữ liệu ---------- */
  function setError(field, msg) {
    var el = $('err-' + field);
    if (!el) return;
    el.textContent = msg;
    var wrap = el.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', !!msg);
    var input = field === 'attend' ? null : $('f-' + field);
    if (input) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  ['name', 'phone'].forEach(function (f) {
    $('f-' + f).addEventListener('input', function () { setError(f, ''); });
  });

  function validate(d) {
    var firstBad = null;
    if (d.name.length < 2) { setError('name', 'Bạn nhập giúp họ tên nhé.'); firstBad = firstBad || $('f-name'); }
    else setError('name', '');

    var digits = d.phone.replace(/\D/g, '');
    if (d.phone && (!/^[0-9+\s().-]+$/.test(d.phone) || digits.length < 9 || digits.length > 12)) {
      setError('phone', 'Số điện thoại chưa đúng, bạn kiểm tra lại giúp nhé.');
      firstBad = firstBad || $('f-phone');
    } else setError('phone', '');

    if (!d.attend) { setError('attend', 'Bạn chọn giúp có tham dự hay không nhé.'); firstBad = firstBad || form.querySelector('input[name="attend"]'); }
    else setError('attend', '');

    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  /* ---------- Gửi ---------- */
  function send(data) {
    if (DEMO) {
      console.info('[Thiệp][Demo] Dữ liệu RSVP sẽ gửi:', data);
      return new Promise(function (res) { setTimeout(res, 700); });
    }
    var body = new URLSearchParams(data); // form-urlencoded → không bị CORS preflight
    return fetch(SCRIPT_URL, { method: 'POST', body: body })
      .then(function (res) {
        return res.json().catch(function () { return { ok: res.ok }; });
      })
      .then(function (json) {
        if (json && json.ok === false) throw new Error(json.error || 'server');
      }, function () {
        // Lỗi CORS / chuyển hướng: gửi lại dạng no-cors và coi như thành công
        return fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;

    var data = {
      name: $('f-name').value.trim(),
      phone: $('f-phone').value.trim(),
      attend: attendValue(),
      guests: attendValue() === 'Có' ? guestsSel.value : '0',
      wish: wishEl.value.trim().slice(0, 300),
      website: $('f-website').value, // honeypot
    };
    statusEl.textContent = '';
    statusEl.classList.remove('is-error');
    if (!validate(data)) return;

    sending = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    submitBtn.querySelector('.btn__label').textContent = 'Đang gửi…';

    // Bot điền ô ẩn: giả vờ thành công, không gửi gì
    var job = data.website ? Promise.resolve() : send(data);

    job.then(function () {
      try { localStorage.setItem(KEY, JSON.stringify({ name: data.name, at: Date.now() })); } catch (err) { /* ignore */ }
      form.hidden = true;
      alreadyEl.hidden = true;
      thanksEl.hidden = false;
      thanksEl.focus({ preventScroll: true });
      thanksEl.scrollIntoView({ behavior: App.reduceMotion ? 'auto' : 'smooth', block: 'center' });
      if (App.confetti) App.confetti({ count: 150, double: true });
      if (data.wish && !data.website) addNote({ name: data.name, wish: data.wish }, true);
      form.reset();
      $('wish-count').textContent = '0/300';
      syncGuests();
    }).catch(function () {
      statusEl.textContent = 'Chưa gửi được, bạn kiểm tra kết nối mạng rồi thử lại giúp nhé 🙏';
      statusEl.classList.add('is-error');
    }).then(function () {
      sending = false;
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      submitBtn.querySelector('.btn__label').textContent = 'Gửi xác nhận 💌';
    });
  });

  /* ---------- Sổ lưu bút ---------- */
  var gbSection = $('guestbook');
  var gbList = $('guestbook-list');
  var gbEmpty = $('guestbook-empty');

  function noteHtml(w) {
    return '<p class="note__wish">' + escapeHtml(w.wish) + '</p>' +
      '<p class="note__name">' + escapeHtml(w.name || 'Khách quý') + '</p>';
  }
  function addNote(w, prepend) {
    var li = document.createElement('li');
    li.className = 'note';
    li.innerHTML = noteHtml(w);
    if (prepend) gbList.insertBefore(li, gbList.firstChild);
    else gbList.appendChild(li);
    gbEmpty.hidden = true;
    gbSection.hidden = false;
  }
  function renderWishes(list) {
    var items = (Array.isArray(list) ? list : [])
      .filter(function (w) { return w && String(w.wish || '').trim(); })
      .slice(0, 50);
    gbList.innerHTML = '';
    items.forEach(function (w) { addNote({ name: String(w.name || ''), wish: String(w.wish) }); });
    gbEmpty.hidden = items.length > 0;
  }

  if (DEMO) {
    $('guestbook-sub').textContent = 'Lời chúc mẫu (chế độ demo — sẽ thay bằng lời chúc thật khi kết nối Google Sheets)';
    renderWishes([
      { name: 'Cô Lan', wish: 'Chúc bé Diệu Hân hay ăn chóng lớn, luôn khỏe mạnh và vui vẻ nhé! 🎂' },
      { name: 'Anh Minh', wish: 'Mừng con tròn 1 tuổi! Mau biết đi để chạy chơi với các anh chị nha.' },
      { name: 'Gia đình Bảo', wish: 'Chúc con ngoan ngoãn, bình an, là niềm vui của Ba Mẹ mỗi ngày 💕' },
    ]);
  } else {
    fetch(SCRIPT_URL + (SCRIPT_URL.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now())
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(renderWishes)
      .catch(function () { gbSection.hidden = true; }); // lỗi: ẩn êm, không hiện lỗi kỹ thuật
  }
})();

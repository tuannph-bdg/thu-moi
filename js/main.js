/* main.js — dữ liệu từ config, mở thiệp, confetti, đếm ngược, scroll reveal, lịch, bản đồ */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Luôn mở thiệp ở đầu trang (không khôi phục vị trí cuộn cũ khi tải lại)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  /* ---------- Tiện ích dùng chung ---------- */
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  // Escape trước rồi mới đổi **đậm** → <strong>
  function richText(s) {
    return escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
  function $(id) { return document.getElementById(id); }
  function setText(selector, text) {
    if (!text) return;
    document.querySelectorAll(selector).forEach(function (el) { el.textContent = text; });
  }

  /* ---------- Confetti (canvas nhẹ, không thư viện) ---------- */
  var confetti = (function () {
    var canvas = $('confetti');
    var ctx = canvas && canvas.getContext('2d');
    var parts = [];
    var running = false;
    var colors = ['#F7B7C8', '#E88AA4', '#FFD98E', '#BFE6D8', '#C8956D', '#FFFFFF'];

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function burst(opts) {
      if (!ctx || reduceMotion) return;
      opts = opts || {};
      resize();
      var n = opts.count || 140;
      var ox = (opts.x != null ? opts.x : 0.5) * innerWidth;
      var oy = (opts.y != null ? opts.y : 0.45) * innerHeight;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2;
        var v = 4 + Math.random() * 9;
        parts.push({
          x: ox, y: oy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 6,
          w: 6 + Math.random() * 6,
          h: 8 + Math.random() * 8,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          c: colors[(Math.random() * colors.length) | 0],
          shape: Math.random() < 0.3 ? 'circle' : 'rect',
          life: 0,
          max: 120 + Math.random() * 60,
        });
      }
      if (!running) { running = true; requestAnimationFrame(tick); }
    }

    function tick() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(function (p) { return p.life < p.max && p.y < innerHeight + 40; });
      parts.forEach(function (p) {
        p.life++;
        p.vy += 0.28;
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.max);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        if (p.shape === 'circle') {
          ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r)));
        }
        ctx.restore();
      });
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    }

    return function (opts) {
      burst(opts);
      if (!reduceMotion && opts && opts.double) {
        setTimeout(function () { burst({ x: 0.2, y: 0.6, count: 70 }); burst({ x: 0.8, y: 0.6, count: 70 }); }, 350);
      }
    };
  })();

  window.App = { escapeHtml: escapeHtml, confetti: confetti, reduceMotion: reduceMotion };

  /* ---------- Đổ dữ liệu từ config.js ---------- */
  setText('.js-baby-name', C.babyName);
  setText('.js-address', C.address);
  setText('.hero__eyebrow', C.occasion);
  setText('.hero__age', C.ageText);
  setText('#hero-date', C.dateDisplay);
  setText('#info-time', C.timeDisplay);
  setText('#invite-host', C.host);
  setText('#thanks-text', C.thanks);
  if (C.coverImage) $('cover-img').src = C.coverImage;
  if (C.babyName) $('cover-img').alt = 'Ảnh bé ' + C.babyName;

  var inviteEl = $('invite-text');
  inviteEl.innerHTML = (C.invitation || []).map(function (p) { return '<p>' + richText(p) + '</p>'; }).join('');

  /* ---------- Màn mở thiệp ---------- */
  var opener = $('opener');
  var openBtn = $('open-btn');
  var opened = false;

  function openInvitation() {
    if (opened) return;
    opened = true;
    openBtn.disabled = true;
    $('envelope').classList.add('is-open');
    if (window.Music) window.Music.startFromGesture();
    setTimeout(function () { confetti({ count: 160, double: true }); }, reduceMotion ? 0 : 450);

    setTimeout(function () {
      window.scrollTo(0, 0);
      opener.classList.add('is-leaving');
      document.body.classList.remove('is-locked');
      window.scrollTo(0, 0);
      setTimeout(function () {
        opener.hidden = true;
        var mt = $('music-toggle');
        if (mt) mt.hidden = false;
        openBtn.blur(); // không để lại viền focus
      }, reduceMotion ? 0 : 700);
    }, reduceMotion ? 100 : 1300);
  }
  openBtn.addEventListener('click', openInvitation);

  /* ---------- Đếm ngược (timestamp tuyệt đối, không phụ thuộc múi giờ máy khách) ---------- */
  var target = Date.parse(C.eventStart || '2026-12-20T16:30:00+07:00');
  var nums = {};
  document.querySelectorAll('.cd-num').forEach(function (el) { nums[el.dataset.unit] = el; });
  var timer;
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function tickCountdown() {
    var diff = target - Date.now();
    if (diff <= 0) {
      clearInterval(timer);
      $('countdown-grid').hidden = true;
      $('countdown-done').hidden = false;
      return;
    }
    var s = Math.floor(diff / 1000);
    nums.d.textContent = pad(Math.floor(s / 86400));
    nums.h.textContent = pad(Math.floor((s % 86400) / 3600));
    nums.m.textContent = pad(Math.floor((s % 3600) / 60));
    nums.s.textContent = pad(s % 60);
  }
  tickCountdown();
  timer = setInterval(tickCountdown, 1000);

  /* ---------- Hiện dần khi cuộn ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Thêm vào lịch ---------- */
  var start = new Date(target);
  var end = new Date(target + (C.eventDurationHours || 3) * 3600 * 1000);
  function toUtcBasic(d) { return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  var title = C.calendarTitle || ('Mừng Thôi Nôi bé ' + C.babyName);
  var details = 'Ba Mẹ trân trọng kính mời đến chung vui cùng bé ' + C.babyName + '. Thiệp: ' + location.origin + location.pathname;

  $('gcal-btn').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
    '&text=' + encodeURIComponent(title) +
    '&dates=' + toUtcBasic(start) + '/' + toUtcBasic(end) +
    '&details=' + encodeURIComponent(details) +
    '&location=' + encodeURIComponent(C.address) +
    '&ctz=' + encodeURIComponent(C.timeZone || 'Asia/Ho_Chi_Minh');

  function icsEscape(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); }
  // Gấp dòng dài > 75 byte theo chuẩn RFC 5545 (tính theo byte UTF-8)
  function icsFold(line) {
    var out = '', bytes = 0, limit = 75;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      var code = line.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDBFF) { ch += line[++i]; }
      var b = unescape(encodeURIComponent(ch)).length;
      if (bytes + b > limit) { out += '\r\n '; bytes = 1; limit = 75; }
      out += ch; bytes += b;
    }
    return out;
  }
  function buildIcs() {
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Thiep Thoi Noi//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:thoi-noi-' + toUtcBasic(start) + '@thiep',
      'DTSTAMP:' + toUtcBasic(new Date()),
      'DTSTART:' + toUtcBasic(start),
      'DTEND:' + toUtcBasic(end),
      'SUMMARY:' + icsEscape(title),
      'LOCATION:' + icsEscape(C.address),
      'DESCRIPTION:' + icsEscape(details),
      'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEscape(title), 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ];
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }
  $('ics-btn').addEventListener('click', function () {
    var ics = buildIcs();
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) {
      // Safari iOS mở thẳng màn hình "Thêm vào Lịch"
      location.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
      return;
    }
    var blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'thoi-noi-' + (C.babyName || 'be').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').replace(/\s+/g, '-').toLowerCase() + '.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  });

  /* ---------- Bản đồ ---------- */
  // Ưu tiên tọa độ (chính xác nhất), không có thì tìm theo địa chỉ
  var hasCoords = isFinite(C.mapLat) && isFinite(C.mapLng) && C.mapLat !== '' && C.mapLng !== '';
  var q = hasCoords ? C.mapLat + ',' + C.mapLng : encodeURIComponent(C.address || '');
  var isEmbed = C.mapUrl && /output=embed|\/maps\/embed/.test(C.mapUrl);
  $('map-iframe').src = isEmbed ? C.mapUrl : 'https://maps.google.com/maps?q=' + q + '&z=17&hl=vi&output=embed';
  $('direction-btn').href = (C.mapUrl && !isEmbed) ? C.mapUrl
    : hasCoords
      ? 'https://www.google.com/maps/dir/?api=1&destination=' + q   // mở chỉ đường từ vị trí hiện tại
      : 'https://www.google.com/maps/search/?api=1&query=' + q;
})();

/* gallery.js — Album ảnh của bé + lightbox */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  // Mỗi phần tử là tên file ('ZEN05699') hoặc object { src, full, caption }
  var items = (C.album || []).map(function (a) {
    if (typeof a === 'string') return { src: 'images/album/' + a + '.webp', full: 'images/album/full/' + a + '.webp' };
    return a;
  }).filter(function (a) { return a && a.src; });
  var grid = document.getElementById('album-grid');
  var section = document.getElementById('album');
  var PASTELS = ['#F7B7C8', '#FFD98E', '#BFE6D8', '#E5D4F5', '#FFD1B8', '#CFE6FF'];
  var ICONS = ['🧸', '🎈', '🍼', '⭐', '🎀', '🌙'];

  if (!items.length) { section.hidden = true; return; }

  // Ô placeholder pastel khi ảnh chưa có hoặc lỗi
  function placeholder(i) {
    var d = document.createElement('div');
    d.className = 'album__ph';
    d.style.background = PASTELS[i % PASTELS.length];
    d.setAttribute('aria-hidden', 'true');
    d.textContent = ICONS[i % ICONS.length];
    return d;
  }

  items.forEach(function (it, i) {
    var li = document.createElement('li');
    li.className = 'album__item';
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Xem ảnh lớn ' + (i + 1) + '/' + items.length + (it.caption ? ': ' + it.caption : ''));
    if (it.src) {
      var img = document.createElement('img');
      img.src = it.src;
      img.alt = it.caption || ('Ảnh bé ' + (C.babyName || '') + ' ' + (i + 1));
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 400;
      img.height = 400;
      img.addEventListener('error', function () { img.replaceWith(placeholder(i)); it.broken = true; });
      b.appendChild(img);
    } else {
      b.appendChild(placeholder(i));
    }
    if (it.caption) {
      var cap = document.createElement('span');
      cap.className = 'album__cap';
      cap.textContent = it.caption;
      b.appendChild(cap);
    }
    b.addEventListener('click', function () { open(i, b); });
    li.appendChild(b);
    grid.appendChild(li);
  });

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-caption');
  var btnClose = document.getElementById('lb-close');
  var btnPrev = document.getElementById('lb-prev');
  var btnNext = document.getElementById('lb-next');
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var it = items[current];
    if (it.src && !it.broken) {
      lbImg.hidden = false;
      lbImg.src = it.full || it.src;
      lbImg.alt = it.caption || ('Ảnh bé ' + (C.babyName || '') + ' ' + (current + 1));
    } else {
      lbImg.hidden = true;
    }
    lbCap.textContent = (it.caption ? it.caption + '  ' : '') + (current + 1) + ' / ' + items.length;
    // Tải trước ảnh kế tiếp để vuốt mượt
    var nx = items[(current + 1) % items.length];
    if (nx && nx.full) { var pre = new Image(); pre.src = nx.full; }
  }

  function open(i, trigger) {
    lastFocus = trigger || document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lb.focus({ preventScroll: true });
  }

  function close() {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(current - 1); });
  btnNext.addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      // Giữ focus trong lightbox
      var f = [btnClose, btnPrev, btnNext];
      var idx = f.indexOf(document.activeElement);
      if (idx < 0) idx = e.shiftKey ? 0 : -1;
      e.preventDefault();
      f[(idx + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  // Vuốt trái/phải trên điện thoại
  var sx = 0, sy = 0, tracking = false;
  lb.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) return;
    tracking = true;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (!tracking) return;
    tracking = false;
    var dx = e.changedTouches[0].clientX - sx;
    var dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();

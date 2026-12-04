/* music.js — Nhạc nền "Happy Birthday"
 * A. Phát file MP3 nếu CONFIG.musicFile có giá trị.
 * B. Dự phòng: tự chơi giai điệu kiểu hộp nhạc bằng Web Audio API.
 * Chỉ phát sau thao tác "Mở thiệp"; nhớ lựa chọn bật/tắt bằng localStorage;
 * tạm dừng khi tab bị ẩn.
 */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var KEY = 'thoinoi_music';
  var VOLUME = typeof C.musicVolume === 'number' ? C.musicVolume : 0.5;
  var btn = document.getElementById('music-toggle');

  var wantOn = readPref() !== 'off'; // mặc định bật
  var started = false;  // đã có thao tác người dùng
  var playing = false;
  var engine = null;    // { play(), pause() }

  function readPref() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function savePref(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* chế độ riêng tư */ } }

  function updateBtn() {
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', String(playing));
    btn.setAttribute('aria-label', playing ? 'Tắt nhạc nền' : 'Bật nhạc nền');
  }

  /* ---------- A. File MP3 ---------- */
  function mp3Engine(src, onFail) {
    var audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = VOLUME;
    var failed = false;
    function fail() { if (!failed) { failed = true; onFail(); } }
    audio.addEventListener('error', fail);
    return {
      play: function () {
        var p = audio.play();
        if (p && p.catch) p.catch(function (err) {
          // NotAllowedError = chưa có thao tác người dùng, không phải lỗi file
          if (err && err.name !== 'NotAllowedError' && err.name !== 'AbortError') fail();
        });
      },
      pause: function () { audio.pause(); },
    };
  }

  /* ---------- B. Hộp nhạc Web Audio ---------- */
  function musicBoxEngine() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    var ctx = new AC();
    var master = ctx.createGain();
    master.gain.value = VOLUME * 0.6;
    master.connect(ctx.destination);

    var N = { G4: 392.0, A4: 440.0, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99 };
    // [nốt, số phách] — Happy Birthday (giai điệu dân gian, thuộc phạm vi công cộng)
    var SONG = [
      ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', .75], ['G4', .25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', .75], ['G4', .25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', .75], ['F5', .25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3],
    ];
    var BEAT = 0.42;     // giây / phách
    var GAP = 2;         // nghỉ giữa các vòng
    var LOOKAHEAD = 0.3; // lên lịch trước 300ms
    // Âm sắc hộp nhạc: sóng sine + vài bội âm hơi lệch, tắt dần theo hàm mũ
    var PARTIALS = [[1, 1, 1.6], [2, 0.32, 0.9], [3.01, 0.1, 0.5], [4.2, 0.05, 0.3]];

    var idx = 0, nextTime = 0, timer = null;

    function pluck(freq, t) {
      PARTIALS.forEach(function (p) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq * p[0];
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.32 * p[1], t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + p[2]);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + p[2] + 0.05);
      });
    }

    function schedule() {
      if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
      while (nextTime < ctx.currentTime + LOOKAHEAD) {
        var note = SONG[idx];
        pluck(N[note[0]], nextTime);
        nextTime += note[1] * BEAT;
        idx++;
        if (idx >= SONG.length) { idx = 0; nextTime += GAP; }
      }
    }

    return {
      play: function () {
        if (ctx.state !== 'running') ctx.resume();
        if (!timer) { schedule(); timer = setInterval(schedule, 100); }
      },
      pause: function () {
        clearInterval(timer);
        timer = null;
        ctx.suspend();
      },
    };
  }

  function useSynth() {
    if (engine && engine.isSynth) return;
    if (engine) engine.pause();
    var e = musicBoxEngine();
    engine = e ? Object.assign(e, { isSynth: true }) : null;
    if (engine && playing) engine.play();
  }

  function ensureEngine() {
    if (engine) return;
    if (C.musicFile) engine = mp3Engine(C.musicFile, useSynth);
    else useSynth();
  }

  function play() {
    ensureEngine();
    if (!engine) return;
    playing = true;
    engine.play();
    updateBtn();
  }
  function pause() {
    playing = false;
    if (engine) engine.pause();
    updateBtn();
  }

  // Gọi trong sự kiện click "Mở thiệp" (trình duyệt chỉ cho phát nhạc sau thao tác người dùng)
  function startFromGesture() {
    started = true;
    if (wantOn) play(); else updateBtn();
  }

  btn.addEventListener('click', function () {
    started = true;
    if (playing) { wantOn = false; savePref('off'); pause(); }
    else { wantOn = true; savePref('on'); play(); }
  });

  document.addEventListener('visibilitychange', function () {
    if (!started || !wantOn || !engine) return;
    if (document.hidden) { engine.pause(); }
    else { engine.play(); }
  });

  updateBtn();
  window.Music = { startFromGesture: startFromGesture };
})();

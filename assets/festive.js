/* ============================================================
   Новогоднее оформление WwolDEM — «табло под Новый год».
   Подключается в <head> обычным (блокирующим) скриптом: класс на <html>
   ставится до отрисовки, без мигания. Всё остальное — после загрузки DOM.
   Работает только при классе festive на <html>; без него сайт как обычно.
   ============================================================ */
(function () {
  'use strict';

  // до какого момента включено: 11 января 2027, 00:00 по Москве (UTC+3)
  var FESTIVE_UNTIL = Date.UTC(2027, 0, 10, 21, 0, 0);
  // Новый год по Москве: 1 января 2027, 00:00 (UTC+3)
  var NEW_YEAR = Date.UTC(2026, 11, 31, 21, 0, 0);

  // для проверки: ?fx-now=2027-01-11T00:00:00%2B03:00 подменяет «сейчас»
  var shift = 0;
  try {
    var q = new URLSearchParams(location.search).get('fx-now');
    if (q) { var t = Date.parse(q); if (!isNaN(t)) shift = t - Date.now(); }
  } catch (e) {}
  function now() { return Date.now() + shift; }

  var root = document.documentElement;
  if (now() >= FESTIVE_UNTIL) return; // сезон кончился — ни классов, ни кнопок

  var KEY = 'wd-festive';
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  root.classList.add('fx-period');                       // сезон: видна кнопка ❄
  if (stored() !== 'off') root.classList.add('festive'); // само оформление

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function isOn() { return root.classList.contains('festive'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function afterNewYear() { return now() >= NEW_YEAR; }

  /* ---------- снег из точек: квадратные пиксели по сетке dot-matrix, шаг рывками ---------- */
  var G = 24;      // шаг сетки — как у точечного фона сайта
  var TICK = 140;  // табло обновляется рывками, не каждый кадр
  var snow = { canvas: null, ctx: null, parts: [], w: 0, h: 0, timer: 0, on: true };

  function spawn(p, fromTop) {
    p.cx = Math.floor(Math.random() * Math.ceil(snow.w / G));
    p.cy = fromTop ? -1 - Math.floor(Math.random() * 4) : Math.floor(Math.random() * Math.ceil(snow.h / G));
    p.s = 2 + Math.floor(Math.random() * 2);     // 2–3 px
    p.every = 2 + Math.floor(Math.random() * 3); // раз в сколько тиков шаг вниз: 2–4
    p.k = Math.floor(Math.random() * p.every);
    p.mint = Math.random() < 0.08;
    p.a = 0.2 + Math.random() * 0.35; // бледный, фоном, не в глаза
  }
  function resizeSnow() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    snow.w = window.innerWidth; snow.h = window.innerHeight;
    snow.canvas.width = Math.round(snow.w * dpr);
    snow.canvas.height = Math.round(snow.h * dpr);
    snow.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var want = snow.w < 768 ? 18 : 36; // спокойный снег; на мобильном вдвое меньше
    while (snow.parts.length < want) { var p = {}; spawn(p, false); snow.parts.push(p); }
    snow.parts.length = want;
    drawSnow();
  }
  function drawSnow() {
    var ctx = snow.ctx;
    ctx.clearRect(0, 0, snow.w, snow.h);
    snow.parts.forEach(function (p) {
      ctx.globalAlpha = p.a;
      ctx.fillStyle = p.mint ? '#2ec796' : '#ffffff';
      ctx.fillRect(Math.round(p.cx * G + G / 2 - p.s / 2), Math.round(p.cy * G + G / 2 - p.s / 2), p.s, p.s);
    });
    ctx.globalAlpha = 1;
  }
  function stepSnow() {
    snow.parts.forEach(function (p) {
      if (++p.k < p.every) return;
      p.k = 0;
      p.cy++;
      if (Math.random() < 0.08) p.cx += Math.random() < 0.5 ? -1 : 1;
      if (p.cy * G > snow.h + G) spawn(p, true);
    });
    drawSnow();
  }
  function syncSnow() {
    if (!snow.canvas) return;
    var run = isOn() && snow.on && !reduce && !document.hidden;
    snow.canvas.style.visibility = snow.on ? '' : 'hidden';
    if (run && !snow.timer) snow.timer = setInterval(stepSnow, TICK);
    if (!run && snow.timer) { clearInterval(snow.timer); snow.timer = 0; }
  }
  function makeSnow() {
    var c = document.createElement('canvas');
    c.className = 'fx-snow fx-only';
    c.setAttribute('aria-hidden', 'true');
    document.body.appendChild(c);
    snow.canvas = c;
    snow.ctx = c.getContext('2d');
    resizeSnow(); // при «уменьшить движение» снег рисуется один раз и стоит
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resizeSnow, 150); });
    document.addEventListener('visibilitychange', syncSnow);
    syncSnow();
  }

  /* ---------- гирлянды: провод с провисами и LED-лампы (мигание — только CSS) ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function stringLights(box, w, step, sag, span) {
    var swags = Math.max(1, Math.round(w / span));
    var seg = w / swags;
    var n = Math.max(6, Math.round(w / step));
    box.textContent = '';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'fx-wire');
    svg.setAttribute('width', w);
    svg.setAttribute('height', sag + 4);
    var d = 'M0 2';
    for (var k = 0; k < swags; k++) d += ' Q ' + (seg * k + seg / 2) + ' ' + (2 + sag * 2) + ' ' + (seg * (k + 1)) + ' 2';
    var path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
    box.appendChild(svg);
    for (var i = 0; i < n; i++) {
      var x = (i + 0.5) * w / n, t = (x % seg) / seg;
      var b = document.createElement('i');
      b.style.left = x.toFixed(1) + 'px';
      b.style.top = (2 + sag * 4 * t * (1 - t)).toFixed(1) + 'px'; // лампа висит на проводе
      b.style.setProperty('--i', i);
      box.appendChild(b);
    }
  }
  function onResize(fn) {
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fn, 150); });
  }

  // под вордмарком WwolDEM — три провиса, лампы будто наброшены на буквы
  function makeGarland(title) {
    var g = document.createElement('div');
    g.className = 'fx-garland fx-lights fx-only';
    g.setAttribute('aria-hidden', 'true');
    title.insertAdjacentElement('afterend', g);
    var last = 0;
    function build() {
      // ширина самого слова WwolDEM (без ™); на телефоне оно в две строки — берём самую широкую
      var parts = Array.prototype.filter.call(title.children, function (el) { return /title-/.test(el.className); });
      var w = 0, oneLine = parts.every(function (el) { return el.offsetTop === parts[0].offsetTop; });
      parts.forEach(function (el) { w = oneLine ? w + el.offsetWidth : Math.max(w, el.offsetWidth); });
      if (!w) w = title.offsetWidth;
      w = Math.round(w);
      if (w === last) return;
      last = w;
      g.style.width = w + 'px';
      stringLights(g, w, 22, 10, w / 3);
    }
    build();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    onResize(build);
  }

  // под шапкой сайта — на всю ширину, видна при прокрутке
  function makeNavLights(nav) {
    var g = document.createElement('div');
    g.className = 'fx-navlights fx-lights fx-only';
    g.setAttribute('aria-hidden', 'true');
    nav.appendChild(g);
    function build() { stringLights(g, nav.clientWidth, window.innerWidth < 768 ? 30 : 36, 8, window.innerWidth < 768 ? 130 : 240); }
    build();
    onResize(build);
  }

  /* ---------- пиксельные шапочки: мятные, с белым помпоном — в стиле табло ---------- */
  var HAT = [
    '..........WW..',
    '.........WWWW.',
    '.....MMMMWWWW.',
    '....MMMMMMWW..',
    '...MMMMMMD....',
    '...MMMMMMD....',
    '..MMMMMMMMD...',
    '..MMMMMMMMD...',
    'WWWWWWWWWWWW..',
    'GGGGGGGGGGGG..'
  ];
  var HAT_COLORS = { W: '#ffffff', G: '#d4d4d4', M: '#2ec796', D: '#1f8f6c' };
  function hat(cls) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 14 10');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('class', 'fx-hat fx-only ' + cls);
    svg.setAttribute('aria-hidden', 'true');
    HAT.forEach(function (row, y) {
      var x = 0;
      while (x < row.length) {
        var c = row[x], run = 1;
        while (row[x + run] === c) run++;
        if (HAT_COLORS[c]) {
          var r = document.createElementNS(NS, 'rect');
          r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', run); r.setAttribute('height', 1);
          r.setAttribute('fill', HAT_COLORS[c]);
          svg.appendChild(r);
        }
        x += run;
      }
    });
    return svg;
  }
  // первая буква элемента: левый край и ширина «чернил», верх заглавной — в px относительно самого элемента
  var measure = document.createElement('canvas').getContext('2d');
  function glyphBox(el, nth) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { return /\S/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; }
    });
    var tn = walker.nextNode();
    if (!tn) return null;
    var k = tn.nodeValue.search(/\S/) + (nth || 0), ch = tn.nodeValue.charAt(k);
    if (!ch) return null;
    var range = document.createRange();
    range.setStart(tn, k); range.setEnd(tn, k + 1);
    var rr = range.getBoundingClientRect(), er = el.getBoundingClientRect();
    if (!rr.height) return null;
    var cs = getComputedStyle(tn.parentNode);
    measure.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var m = measure.measureText(ch);
    var asc = m.fontBoundingBoxAscent || rr.height * 0.8, desc = m.fontBoundingBoxDescent || rr.height * 0.2;
    var base = rr.top + (rr.height - asc - desc) / 2 + asc; // базовая линия буквы
    var cap = m.actualBoundingBoxAscent || asc * 0.75;
    var inkL = rr.left - (m.actualBoundingBoxLeft || 0);
    var inkW = (m.actualBoundingBoxLeft || 0) + (m.actualBoundingBoxRight || rr.width);
    return { x: inkL - er.left, w: inkW, top: base - cap - er.top, cap: cap };
  }
  // шапочка шириной k × высота буквы (или o.byWidth × ширина буквы); опушка (12 из 14 клеток) по центру буквы, лежит на её верхе
  function seatHat(h, host, k, dx, dy, o) {
    o = o || {};
    var g = glyphBox(host, o.nth);
    if (!g) return;
    var w = Math.max(12, o.byWidth ? g.w * o.byWidth : g.cap * k), hh = w * 10 / 14;
    h.style.width = w.toFixed(1) + 'px';
    h.style.left = ((dx || 0) + g.x + g.w / 2 - w * 6 / 14).toFixed(1) + 'px';
    h.style.top = ((dy || 0) + g.top - hh * 0.84).toFixed(1) + 'px';
    h.classList.add('is-placed');
  }
  function makeHats() {
    var seats = [];
    function put(host, cls, k, o) {
      var h = hat(cls);
      host.appendChild(h);
      seats.push(function () { seatHat(h, host, k, 0, 0, o); });
    }
    var logo = document.querySelector('.nav__logo');
    if (logo) put(logo, 'fx-hat--logo', 1.6);
    // в вордмарке — на «o» из Wwol: над строчной буквой есть место, и подпись сверху не задевает
    var w = document.querySelector('.hero__title .title-a');
    if (w) put(w, 'fx-hat--title', 0, { nth: 2, byWidth: 0.95 });

    // «Библиотека»: во вступлении заголовок перебирается по буквам — шапочка живёт рядом и садится после него
    var lib = document.querySelector('.lib-hero__title');
    if (lib && lib.parentNode) {
      var h = hat('fx-hat--lib');
      lib.parentNode.appendChild(h);
      var seatLib = function () {
        if (root.classList.contains('lib-intro')) return;
        seatHat(h, lib, 0.9, lib.offsetLeft, lib.offsetTop);
      };
      seats.push(seatLib);
      if (root.classList.contains('lib-intro') && window.MutationObserver) {
        var mo = new MutationObserver(function () {
          if (!root.classList.contains('lib-intro')) { mo.disconnect(); seatLib(); }
        });
        mo.observe(root, { attributes: true, attributeFilter: ['class'] });
      }
    }
    function seatAll() { seats.forEach(function (f) { f(); }); }
    seatAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(seatAll);
    window.addEventListener('load', seatAll);
    onResize(seatAll);
  }

  /* ---------- сугробы: пиксельный снег на верхнем крае превью карточек ---------- */
  function makeCaps() {
    document.querySelectorAll('.card__preview').forEach(function (p) {
      var cap = document.createElement('div');
      cap.className = 'fx-cap fx-only';
      cap.setAttribute('aria-hidden', 'true');
      p.appendChild(cap);
    });
  }

  /* ---------- отсчёт до 2027 рядом со счётчиками ---------- */
  function makeCountdown(stats) {
    var st = document.createElement('div');
    st.className = 'stat fx-count fx-only';
    var b = document.createElement('b');
    var s = document.createElement('span');
    st.appendChild(b); st.appendChild(s);
    stats.appendChild(st);
    function tick() {
      var left = NEW_YEAR - now();
      if (left > 0) {
        var sec = Math.floor(left / 1000), d = Math.floor(sec / 86400);
        sec -= d * 86400;
        b.textContent = d + ' д ' + pad(Math.floor(sec / 3600)) + ':' + pad(Math.floor(sec % 3600 / 60)) + ':' + pad(sec % 60);
        s.textContent = 'до 2027';
      } else {
        b.textContent = '2027';
        s.textContent = '● с новым годом';
      }
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- строка в бегущей ленте ---------- */
  function makeMarquee(track) {
    var text = afterNewYear() ? 'С НОВЫМ ГОДОМ ✦ 2027 ✦' : 'С НАСТУПАЮЩИМ ✦ 2027 ✦';
    // обе копии ленты одинаковые — иначе стык будет дёргаться
    track.querySelectorAll(':scope > span').forEach(function (span) {
      var dots = span.querySelectorAll('i');
      var after = dots[2] || dots[dots.length - 1]; // после «WwolDEM · дизайнер · Москва ·»
      if (!after) return;
      var b = document.createElement('b');
      b.className = 'fx-mq fx-only';
      b.textContent = text;
      var sep = document.createElement('i');
      sep.className = 'fx-only';
      sep.textContent = '·';
      after.insertAdjacentElement('afterend', b);
      b.insertAdjacentElement('afterend', sep);
    });
  }

  /* ---------- кнопка ❄ off / on ---------- */
  function makeToggle() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fx-toggle';
    function label() {
      btn.innerHTML = '❄<span class="fx-toggle__t">' + (isOn() ? '\u00a0off' : '\u00a0on') + '</span>';
      btn.setAttribute('aria-pressed', isOn() ? 'true' : 'false');
      btn.title = isOn() ? 'Выключить новогоднее оформление' : 'Включить новогоднее оформление';
    }
    btn.addEventListener('click', function () {
      var on = !isOn();
      root.classList.toggle('festive', on);
      try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {}
      label();
      syncSnow();
    });
    label();
    var clock = document.querySelector('.nav__clock');
    var status = document.querySelector('.nav__status');
    if (clock) clock.insertAdjacentElement('afterend', btn);
    else if (status) status.insertBefore(btn, status.firstChild);
    else { btn.classList.add('fx-toggle--float'); document.body.appendChild(btn); }
  }

  /* ---------- терминал: snow и 2027 ---------- */
  function hookTerminal() {
    var T = window.WD_TERMINAL;
    if (!T || !T.commands) return;
    var help = T.commands.help;
    T.commands.help = function () {
      help();
      T.print('  snow      — снег вкл / выкл');
      T.print('  2027      — ёлочка из точек');
    };
    T.commands.snow = function () {
      if (!isOn()) { T.print('Новогоднее оформление выключено — включи «❄ on» в шапке.', true); return; }
      snow.on = !snow.on;
      syncSnow();
      T.print(snow.on ? 'Снег включён.' : 'Снег выключен.', true);
    };
    T.commands['2027'] = function () {
      var sp = ' ';
      var rows = ['*', '.', '.o.', '.o.o.', '.o.o.o.', '.o.o.o.o.', '.o.o.o.o.o.', '###'];
      var width = 11;
      rows.forEach(function (r) {
        T.print(new Array(Math.floor((width - r.length) / 2) + 3).join(sp) + r);
      });
      T.print(' ');
      T.print(afterNewYear() ? 'С Новым 2027 годом! — WwolDEM' : 'С наступающим 2027! — WwolDEM', true);
    };
  }

  /* ---------- новогоднее вступление главной: табло 2026 → 2027, цифры осыпаются снегом ----------
     Играет вместо обычного вступления, пока включено оформление (класс wd-intro-fx ставит index.html).
     С 11 января или после «❄ off» сайт сам возвращается к обычному вступлению. */
  var GLYPHS = {
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000']
  };
  var BOARD_W = 25, BOARD_H = 9; // 4 цифры 5×7, между ними по колонке, вокруг рамка в одну ячейку
  function litSet(str) {
    var set = {};
    str.split('').forEach(function (ch, gi) {
      GLYPHS[ch].forEach(function (row, r) {
        for (var c = 0; c < 5; c++) if (row[c] === '1') set[(gi * 6 + c + 1) + ',' + (r + 1)] = true;
      });
    });
    return set;
  }
  function makeIntro() {
    var ov = document.createElement('div');
    ov.className = 'fxi';
    ov.setAttribute('aria-hidden', 'true');
    var cv = document.createElement('canvas');
    var cap = document.createElement('p');
    ov.appendChild(cv); ov.appendChild(cap);
    document.body.appendChild(ov);
    root.classList.add('fxi-on'); // теперь экран закрывает табло, заглушка из CSS больше не нужна
    var ctx = cv.getContext('2d'), W, H, cell, ox, oy;
    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(8, Math.min(26, Math.floor(W * 0.82 / BOARD_W)));
      ox = Math.round((W - cell * BOARD_W) / 2);
      oy = Math.round((H - cell * BOARD_H) / 2 - cell);
      cap.style.top = (oy + cell * BOARD_H + 18) + 'px';
    }
    size();
    window.addEventListener('resize', size);

    function rnd(a, b) { return a + Math.random() * (b - a); }
    var A = litSet('2026'), B = litSet('2027'), all = {};
    Object.keys(A).concat(Object.keys(B)).forEach(function (k) { all[k] = 1; });
    var px = Object.keys(all).map(function (k) {
      var p = k.split(',');
      return { c: +p[0], r: +p[1], a: !!A[k], b: !!B[k],
        on: rnd(150, 900),      // зажигается «2026»
        flip: rnd(1250, 1600),  // 6 → 7: лишние гаснут, нужные зажигаются
        drop: rnd(2050, 2600),  // осыпается снегом
        vx: rnd(-0.04, 0.04) };
    });
    var text = afterNewYear() ? 'С НОВЫМ ГОДОМ' : 'С НАСТУПАЮЩИМ';

    function render(t) {
      ctx.clearRect(0, 0, W, H);
      var bgA = t < 2300 ? 1 : Math.max(0, 1 - (t - 2300) / 600);
      if (bgA > 0) { ctx.globalAlpha = bgA; ctx.fillStyle = '#0a0a0a'; ctx.fillRect(0, 0, W, H); }
      var s = Math.max(2, Math.round(cell * 0.8)), inset = (cell - s) / 2;
      // само табло: тусклые ячейки
      var dimA = t < 2100 ? Math.min(1, t / 200) : Math.max(0, 1 - (t - 2100) / 400);
      if (dimA > 0) {
        ctx.globalAlpha = dimA; ctx.fillStyle = '#161616';
        for (var r = 0; r < BOARD_H; r++) for (var c = 0; c < BOARD_W; c++) ctx.fillRect(ox + c * cell + inset, oy + r * cell + inset, s, s);
      }
      var flash = t >= 1650 && t < 1820;
      px.forEach(function (p) {
        var lit = p.a && p.b ? t >= p.on : p.a ? (t >= p.on && t < p.flip) : t >= p.flip;
        if (!lit) return;
        var x = ox + p.c * cell + inset, y = oy + p.r * cell + inset, sz = s, alpha = 1, glow = true;
        if (p.b && t >= p.drop) { // падает рывками по сетке, как снег на сайте
          var dt = t - p.drop, step = cell / 2;
          y += Math.round(0.5 * 0.0032 * dt * dt / step) * step;
          x += Math.round(p.vx * dt / step) * step;
          sz = Math.max(3, s - dt / 40);
          alpha = Math.max(0.5, 1 - dt / 900);
          glow = false;
          x += (s - sz) / 2;
          if (y > H) return;
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = flash ? '#ffffff' : '#2ec796';
        if (glow) { ctx.shadowColor = flash ? 'rgba(255,255,255,0.9)' : 'rgba(46,199,150,0.8)'; ctx.shadowBlur = cell * 0.7; }
        ctx.fillRect(x, y, sz, sz);
        ctx.shadowBlur = 0;
      });
      ctx.globalAlpha = 1;
      cap.textContent = text.slice(0, t < 900 ? 0 : Math.floor((t - 900) / 30));
      cap.style.opacity = t < 2100 ? 1 : Math.max(0, 1 - (t - 2100) / 300);
    }

    var t0 = performance.now(), done = false, raf = 0;
    function end() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      root.classList.add('wd-landed', 'wd-intro-end');
      document.getAnimations().forEach(function (a) {
        var n = a.animationName || '';
        if (n === 'fadeUp' || n.indexOf('fxi-') === 0) { try { a.finish(); } catch (e) {} }
      });
      ov.remove();
      window.removeEventListener('resize', size);
      document.dispatchEvent(new Event('wdintro:done')); // запускает счётчики, как после обычного вступления
      removeEventListener('pointerdown', end);
      removeEventListener('keydown', end);
    }
    function frame(now) {
      if (done) return;
      var t = now - t0;
      render(t);
      if (t >= 3300) { end(); return; }
      raf = requestAnimationFrame(frame);
    }
    addEventListener('pointerdown', end); // клик или клавиша — сразу к сайту
    addEventListener('keydown', end);
    ov.__render = render;                 // для проверки по кадрам
    render(0);
    if (/[?&]fx-hold\b/.test(location.search)) return; // ?fx-hold — табло стоит, кадры листаются вручную
    raf = requestAnimationFrame(frame);
    setTimeout(end, 5000);                // страховка, если вкладка в фоне и кадры стоят
  }

  function init() {
    makeToggle();
    var title = document.querySelector('.hero__title');
    if (title) makeGarland(title);
    var nav = document.querySelector('.nav');
    if (nav) makeNavLights(nav);
    makeHats();
    makeCaps();
    var stats = document.querySelector('.hero__stats');
    if (stats) makeCountdown(stats);
    var track = document.querySelector('.marquee:not(.marquee--rev) .marquee__track');
    if (track) makeMarquee(track);
    makeSnow();
    hookTerminal();
    if (root.classList.contains('wd-intro-fx')) makeIntro();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

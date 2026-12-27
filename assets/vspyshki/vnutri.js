/* Общее для внутренних страниц «Вспышек». Подключается первыми строками в <body>, после механизма переходов:
     <body data-kray="svecha" data-bukva="barhat">      чем закрывается экран и какая W у этой вспышки
     <script src="assets/vspyshki/perehod.js"></script>
     <script src="assets/vspyshki/vnutri.js"></script>
   Полоса следующей вспышки: <a class="dalshe" data-kray="край следующей">, внутри <b>слово</b> и <img>:
     data-a у картинки   копия с прозрачным фоном, если сама картинка на бумаге
     data-w у картинки   это буква W, она уйдёт в data-w-to следующей страницы
     data-ta-zhe         на картинке с data-w-to уже есть эта W: картинка проступит, только когда буква долетит;
                         четыре числа: как W на картинке наклонена (matrix)
     data-iz             картинка, в которую встанет картинка из полосы прошлой страницы
   Что умеет:
     вход        W с общей страницы стоит на том же месте и уходит в картинку с data-w-to="x y ширина" (доли картинки)
     data-t      подставить фразу из TEXT
     data-v      появиться, когда дошли прокруткой (вид задаёт страница: .zhivo [data-v] и .vid)
     data-p      слой чуть отстаёт или обгоняет прокрутку, data-px то же вбок
     data-lenta  лента кадров, которая листается вбок
     data-rolik  кнопка ролика: файл без .mp4, обложка в data-cover
     data-rvan   рваная бумага: точки "x,y x,y …|цвет|размах", для телефона data-rvan-tel
   При «уменьшить движение» всё стоит на месте. Без скрипта страница остаётся видна. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, root = document.documentElement, A = 'assets/vspyshki/';
  var tel = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  var $$ = function (s, e) { return [].slice.call((e || document).querySelectorAll(s)); };
  if (!calm) root.classList.add('zhivo');

  /* ---------- переходы. Общий механизм в perehod.js, слой со старой картинкой он рисует до первого кадра ---------- */
  var P = window.PEREHOD, I = P && P.in, kray = document.body.dataset.kray || 'svecha', svoy = P && P.rgb(getComputedStyle(root).backgroundColor);
  // мерить там, где предмет остановится: сам он может ещё ехать на место или быть повёрнут
  function pokoy(el, f) { var o = el.style; o.transition = 'none'; o.translate = 'none'; o.rotate = 'none'; var r = f(); o.translate = o.rotate = ''; el.offsetWidth; o.transition = ''; return r; }
  // слово как предмет: место, шрифт и цвет
  function slovo(el) {
    var c = getComputedStyle(el), rot = c.rotate === 'none' ? '0deg' : c.rotate, n = el.firstChild, text = n.textContent.replace(/\s*→\s*$/, '');
    return pokoy(el, function () { var g = document.createRange(); g.setStart(n, 0); g.setEnd(n, text.length); var r = g.getBoundingClientRect(), b = el.getBoundingClientRect(); return { k: 'h', text: text, size: parseFloat(c.fontSize), st: c.fontStyle + ' ' + c.fontWeight, fam: c.fontFamily, font: c.fontStyle + ' ' + c.fontWeight + ' ' + c.fontSize + ' ' + c.fontFamily, ls: c.letterSpacing, color: c.color, rot: rot, x: r.left, y: b.top, w: r.width, h: b.height }; });
  }
  // точка картинки data-w-to на экране, с учётом object-fit:cover
  function tochka(to) {
    var r = pokoy(to, function () { return to.getBoundingClientRect(); }), nw = to.naturalWidth || r.width, nh = to.naturalHeight || r.height, s = Math.max(r.width / nw, r.height / nh), op = getComputedStyle(to).objectPosition.split(' ').map(parseFloat), d = to.dataset.wTo.split(' ').map(Number);
    return { cx: r.left + (r.width - nw * s) * (op[0] || 0) / 100 + nw * s * d[0], cy: r.top + (r.height - nh * s) * (op[1] || 0) / 100 + nh * s * d[1], w: nw * s * d[2] };
  }
  var vnutriEkrana = function (c) { return [Math.max(0, Math.min(innerWidth, c.cx)), Math.max(0, Math.min(innerHeight, c.cy))]; };

  function vhod(start) {
    if (!I) return start();
    var to = document.querySelector('[data-w-to]'), h1 = document.querySelector('h1'), iz = document.querySelector('[data-iz]'), z = I.z, jd = [to, iz].filter(Boolean).map(function (e) { return e.decode ? e.decode().catch(function () {}) : 0; });
    Promise.race([Promise.all(jd.concat(document.fonts.load(getComputedStyle(h1).font, h1.textContent).catch(function () {}))), new Promise(function (r) { setTimeout(r, 1600); })]).then(function () {
      var W = null, k = 0; I.d.items.forEach(function (it, n) { if (it.k === 'w') { W = I.el[n]; k = it; } }); var all = [], c = [innerWidth / 2, innerHeight * .4];
      // слово из полосы «дальше» становится заголовком
      I.d.items.forEach(function (it, n) {
        if (it.k === 'h') { var t = slovo(h1), e = P.put(z, t); P.hide(h1); I.el[n].remove(); if (it.color !== t.color) e.animate([{ color: it.color }, { color: t.color }], { duration: 420, delay: 430, fill: 'both' });
          all.push(P.fly(e, P.mid(it), 1050, { ex: P.io, ey: P.io }).then(function () { P.show(h1); e.remove(); })); }
        if (it.k === 'img' && iz) { var r = pokoy(iz, function () { return P.box(iz); }), g = P.put(z, { k: 'img', src: it.src, x: r.x, y: r.y, w: r.w, h: r.h }); P.hide(iz); I.el[n].remove(); c = vnutriEkrana(P.mid(r));
          all.push(P.fly(g, P.mid(it), 1050, { ex: P.io, ey: P.io }).then(function () { P.show(iz); return g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: 'linear', fill: 'both' }).finished.catch(function () {}); })); }
      });
      // буква долетает и растворяется в картинке
      if (W && to) {
        var t = tochka(to), iskra = to.hasAttribute('data-iskra'); c = vnutriEkrana(t);
        all.push(P.flyTo(W, t, 860, { ex: P.io, ey: P.io, m: to.dataset.taZhe && to.dataset.taZhe.split(' ').map(Number), up: iskra ? 0 : innerHeight * .03 })); all.push(P.fade(W, 1, 0, iskra ? 120 : 400, iskra ? 730 : 1000));
        if (to.hasAttribute('data-ta-zhe')) to.animate([{ opacity: 0 }, { opacity: 0, offset: .68 }, { opacity: 1 }], { duration: 1200, easing: 'linear' });
        if (iskra) { var sp = document.createElement('div'), q = Math.min(innerWidth, 900) * .5; sp.style.cssText = 'position:absolute;width:' + q + 'px;height:' + q + 'px;left:' + (t.cx - q / 2) + 'px;top:' + (t.cy - q / 2) + 'px;background:radial-gradient(circle,#fff 0 4%,rgba(255,246,225,.75) 8%,rgba(255,236,200,.22) 28%,transparent 66%);opacity:0'; z.appendChild(sp);
          all.push(sp.animate([{ opacity: 0, transform: 'scale(.15)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, delay: 550, easing: 'ease-in', fill: 'both' }).finished.then(function () { return sp.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.7)' }], { duration: 520, easing: 'ease-out', fill: 'both' }).finished; }).catch(function () {})); }
      } else if (W) all.push(P.fade(W, 1, 0, 700));
      // бумага рвётся, когда искра уже вспыхнула; свет и краска идут вместе с буквой
      all.push(P.front(z, kray, { open: 1, c: c, ms: kray === 'svecha' ? 1300 : 1100, delay: kray === 'bumaga' ? (W ? 520 : 260) : 140, col: svoy }).then(function () {}));
      setTimeout(start, kray === 'bumaga' ? (W ? 420 : 160) : 60);
      Promise.all(all).then(I.end, I.end);
    });
  }

  addEventListener('pageshow', function (e) { var to = e.persisted && document.querySelector('[data-ta-zhe]'); if (to) to.getAnimations().forEach(function (a) { a.cancel(); }); });

  /* ---------- уход: «← Вспышки» и полоса следующей вспышки ---------- */
  function uhod() {
    if (!P || calm) return;
    var nz = document.querySelector('.nazad'), da = document.querySelector('.dalshe'), M = P.mestoW(), W = A + 'w/' + (M.w * Math.min(devicePixelRatio, 2) > 1026 ? '' : 's/') + document.body.dataset.bukva + '.webp', T = A + 'w/s/ten.webp', dk = da && (da.dataset.kray || 'svecha');
    (window.requestIdleCallback || setTimeout)(function () { P.prime([kray].concat(dk || [])); P.zaranee('vspyshki.html'); if (da) P.zaranee(da.getAttribute('href')); new Image().src = W; new Image().src = T; }, { timeout: 4000 });
    var im = da && da.querySelector('img'), a = im && im.dataset.a;   // копия с прозрачным фоном: грузится, когда до полосы остался экран
    if (a) new IntersectionObserver(function (E, o) { if (E[0].isIntersecting) { new Image().src = a; o.disconnect(); } }, { rootMargin: '100% 0px' }).observe(da);

    if (nz) nz.addEventListener('click', function (e) {
      if (P.plain(e)) return; e.preventDefault(); if (P.idu) return; P.idu = 1;
      var pre = new Image(); pre.src = W; Promise.race([pre.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 600); })]).then(function () {
        M = P.mestoW(); var bg = P.fon(kray, svoy), z = P.layer(bg), it = { k: 'w', x: M.x, y: M.y, w: M.w, h: M.h, ten: .8, src: [T, W] }, el = P.put(z, it), to = document.querySelector('[data-w-to]'), t = to && tochka(to), vid = t && t.cy > 0 && t.cy < innerHeight, c = P.mid(M);
        // буква выходит из картинки, где она растворилась; если картинки уже не видно, проступает на месте
        if (vid && to.hasAttribute('data-ta-zhe')) to.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 120, easing: 'ease', fill: 'both' });   // на афише та же W: она гаснет, пока буква уходит
        if (vid) P.fade(el, 0, 1, 220); else P.fade(el, 0, 1, 420, 300);
        var f = P.fly(el, vid ? { cx: t.cx, cy: t.cy, w: Math.max(t.w, 24) } : { cx: c.cx, cy: c.cy, w: M.w * .84 }, vid ? 900 : 820, { ex: P.io, ey: P.io });
        Promise.all([f, P.front(z, kray, { c: [c.cx, c.cy], ms: 900, delay: vid ? 60 : 0, col: svoy })]).then(function () { P.go(nz.getAttribute('href'), { from: 'vnutri', bg: bg, items: [it] }); });
      });
    });

    if (da) da.addEventListener('click', function (e) {
      if (P.plain(e)) return; e.preventDefault(); if (P.idu) return; P.idu = 1;
      var src = a || im.currentSrc || im.src, pre = new Image(); pre.src = src; Promise.race([pre.decode().catch(function () {}), new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
        var D = root.clientWidth, H = innerHeight, b = da.querySelector('b'), col = P.rgb(getComputedStyle(da).backgroundColor), bg = P.fon(dk, col), z = P.layer(bg), r = P.box(im), isW = im.hasAttribute('data-w'), items = [];
        // картинка и слово снимаются с полосы и встают посередине экрана, как титр
        var ar = r.w / r.h, w = Math.min(D * (tel.matches ? .82 : .5), H * .56 * ar), h = w / ar, y = H * .4 - h / 2, pi = isW ? { k: 'w', ten: .8, src: [T, src] } : { k: 'img', src: src }; pi.x = D / 2 - w / 2; pi.y = y; pi.w = w; pi.h = h;
        var s = slovo(b), q = Math.min(tel.matches ? 1.5 : 1.25, D * .86 / s.w), t = Object.assign({}, s, { w: s.w * q, h: s.h * q, size: s.size * q }); t.font = s.st + ' ' + t.size + 'px ' + s.fam; if (/px$/.test(s.ls)) t.ls = parseFloat(s.ls) * q + 'px';
        t.x = D / 2 - t.w / 2; t.y = Math.min(H * .94 - t.h, y + h + H * .05);
        var lum = function (c) { return c[0] * .3 + c[1] * .59 + c[2] * .11; }, was = s.color; if (Math.abs(lum(P.rgb(was)) - lum(col)) < 70) t.color = lum(col) < 128 ? '#E9E5DA' : '#1b1b1d';   // на новом фоне слово должно читаться
        var ei = P.put(z, pi), et = P.put(z, t); P.hide(im); P.hide(b); if (isW) P.fade(ei.firstChild, 0, .8, 400, 400);
        if (t.color !== was) et.animate([{ color: was }, { color: t.color }], { duration: 260, delay: 300, fill: 'both' });
        var fl = [P.fly(ei, P.mid(r), 940, { ex: P.io, ey: P.io }), P.fly(et, P.mid(s), 940, { delay: 50, ex: P.io, ey: P.io })], db = P.box(da);
        fl.push(P.front(z, dk, { c: dk === 'svecha' ? [D / 2, H * .4] : [D / 2, Math.min(H, db.y + db.h / 2)], ms: 940, delay: 40, col: col }));
        Promise.all(fl).then(function () { P.go(da.getAttribute('href'), { from: 'dalee', bg: bg, items: [pi, t] }); });
      });
    });
  }

  /* ---------- рваная бумага: белый волокнистый край и цветной лист с зерном ---------- */
  function rvan() {
    $$('[data-rvan]').forEach(function (el, n) {
      var a = ((tel.matches && el.dataset.rvanTel) || el.dataset.rvan).split('|'), pts = a[0].trim().split(/\s+/).map(function (p) { return p.split(',').map(Number); }), amp = +a[2] || 9, small = tel.matches ? .42 : 1;
      var s = 7 + n * 131, R = function () { return (s = s * 16807 % 2147483647) / 2147483647; }, o = [], d = 0, cx = 0, cy = 0; amp *= small;
      pts.forEach(function (p, i) { cx += p[0] / pts.length; cy += p[1] / pts.length; var q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / (5 * small)), w = 0;
        for (var k = 0; k < m; k++) { w = w * .9 + (R() - .5) * amp; var t = k / m, j = (R() - .5) * 2.2 * small, e = w * Math.min(1, Math.min(t, 1 - t) * 8) + j; o.push([p[0] + (q[0] - p[0]) * t - (q[1] - p[1]) / L * e, p[1] + (q[1] - p[1]) * t + (q[0] - p[0]) / L * e]); } });
      var inn = o.map(function (p) { d = d * .85 + (R() - .35) * 3; var k = (5 + Math.max(0, d)) * small, L = Math.hypot(p[0] - cx, p[1] - cy); return [p[0] + (cx - p[0]) / L * k, p[1] + (cy - p[1]) / L * k]; });
      var P = function (z) { return 'M' + z.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join('L') + 'Z'; };
      var X = o.map(function (p) { return p[0]; }), Y = o.map(function (p) { return p[1]; }), x = Math.min.apply(0, X), y = Math.min.apply(0, Y), w = Math.max.apply(0, X) - x, h = Math.max.apply(0, Y) - y, z = 256 * (small < 1 ? .4 : .7);
      el.style.cssText += ';position:absolute;left:calc(' + x.toFixed(1) + '*var(--k));top:calc(' + y.toFixed(1) + '*var(--k));width:calc(' + w.toFixed(1) + '*var(--k));height:calc(' + h.toFixed(1) + '*var(--k))';
      el.innerHTML = '<svg aria-hidden="true" width="100%" height="100%" style="display:block;overflow:visible" viewBox="' + [x, y, w, h].map(function (q) { return q.toFixed(1); }).join(' ') + '"><defs><pattern id="z' + n + '" width="' + z + '" height="' + z + '" patternUnits="userSpaceOnUse"><image href="' + A + 'kollazh/zerno.webp" width="' + z + '" height="' + z + '"/></pattern></defs><path d="' + P(o) + '" fill="#fbfaf5"/><path d="' + P(inn) + '" fill="' + a[1] + '"/><path d="' + P(inn) + '" fill="url(#z' + n + ')"/></svg>';
    });
  }

  /* ---------- слои ---------- */
  var sl = [], on = 0;
  function mera() { sl.forEach(function (o) { o.el.style.transform = ''; }); sl.forEach(function (o) { var r = o.el.getBoundingClientRect(); o.b = Math.max(0, r.top + scrollY - innerHeight * .35); }); sdvig(); }
  function sdvig() { on = 0; sl.forEach(function (o) { var t = Math.max(-innerHeight, Math.min(innerHeight, scrollY - o.b)); o.el.style.transform = 'translate3d(' + (t * o.x).toFixed(1) + 'px,' + (t * o.y).toFixed(1) + 'px,0)'; }); }

  document.addEventListener('DOMContentLoaded', function () {
    if (window.TEXT) $$('[data-t]').forEach(function (e) { e.innerHTML = TEXT[e.dataset.t]; });
    rvan();
    if (!calm) sl = $$('[data-p],[data-px]').map(function (el) { return { el: el, y: +el.dataset.p || 0, x: +el.dataset.px || 0, b: 0 }; });
    if (sl.length) { mera(); addEventListener('load', mera); addEventListener('scroll', function () { if (!on) { on = 1; requestAnimationFrame(sdvig); } }, { passive: true }); }
    var lw = innerWidth, was = tel.matches; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; if (was !== tel.matches) { was = tel.matches; rvan(); } if (sl.length) mera(); });
    vhod(function () {
      if (calm) return; var io = new IntersectionObserver(function (E) { E.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vid'); io.unobserve(e.target); } }); }, { threshold: .12 });
      $$('[data-v]').forEach(function (e) { io.observe(e); });
    });

    uhod();

    // лента кадров: мышью без колеса вбок достаточно нажать на соседний кадр
    $$('[data-lenta]>:not(button)').forEach(function (e) { e.style.cursor = 'pointer'; e.addEventListener('click', function () { e.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }); });

    /* ---------- ролики: грузятся и играют только по клику ---------- */
    if (!document.querySelector('[data-rolik]')) return;
    var dl = document.createElement('dialog'); dl.className = 'rolik'; dl.setAttribute('aria-label', 'Ролик');
    dl.innerHTML = '<video controls playsinline preload="none"></video><button type="button">Закрыть</button>'; document.body.appendChild(dl); var vd = dl.firstChild;
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rolik]');
      if (b) { vd.poster = A + b.dataset.cover; vd.src = A + b.dataset.rolik + '.mp4'; dl.showModal(); vd.play().catch(function () {}); }
      else if (e.target === dl || e.target.closest('.rolik button')) dl.close();
    });
    dl.addEventListener('close', function () { vd.pause(); vd.removeAttribute('src'); vd.load(); });
  });
})();

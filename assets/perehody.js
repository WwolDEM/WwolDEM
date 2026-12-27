/* Переходы между главной, библиотекой и кейсами. Подключается первой строкой в <body>.
   В кейс:     карточка поднимается со своего места, растёт на весь экран и становится цветом кейса.
   Из кейса:   цвет кейса закрывает экран снизу вверх, а на главной сворачивается обратно в ту же карточку.
   Раздел «Вспышки» живёт отдельно (assets/vspyshki/perehod.js), колода в библиотеку тоже (index.html, library.html).
   Страница зовёт KEJS(ссылка, адрес) в своём обработчике ссылок; false значит «перейди как раньше».
   При «уменьшить движение» и при любой ошибке всё работает по-старому. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // цвет страницы и её акцент; новый кейс: одна строка здесь
  var C = {
    'index.html': ['#000000', '#2ec796'], 'library.html': ['#000000', '#2ec796'],
    'mindstack.html': ['#0A0A0A', '#ffffff'], 'marathon.html': ['#0A0A0A', '#FF6B00'], 'paulrand.html': ['#ffffff', '#E8321A'], 'museum.html': ['#1B2A4A', '#C9A84C'],
    'trifonai.html': ['#0a0c0a', '#39ff14'], 'blaze.html': ['#2B2B2B', '#D8452B'], 'neondarkfantasy.html': ['#0B0714', '#E0A35A'], 'bnd.html': ['#AD2A22', '#F3F0EC'], 'bnd-old.html': ['#F3F0EC', '#AD2A22']
  };
  var name = function (h) { return h.split('/').pop().split('?')[0].split('#')[0] || 'index.html'; };
  var here = name(location.pathname), EASE = 'cubic-bezier(.7,0,.16,1)', busy = false, z = null;

  function layer(color) {
    z = document.createElement('div'); z.setAttribute('aria-hidden', 'true'); z.style.cssText = 'position:fixed;inset:0;z-index:99998;overflow:hidden;contain:strict';
    var p = z.p = document.createElement('div'); p.style.cssText = 'position:absolute;inset:0;overflow:hidden;background:' + color; z.appendChild(p); document.documentElement.appendChild(z); return p;
  }
  function away() { if (z) z.remove(); z = null; busy = false; }
  // копия картинки карточки на том же месте
  function copy(prev, card) {
    var r = prev.getBoundingClientRect(), w = prev.offsetWidth, h = prev.offsetHeight, box = document.createElement('div'), c = prev.cloneNode(true);
    box.className = card.className.replace(/\b(reveal|in)\b/g, ''); box.style.cssText = 'position:absolute;margin:0;padding:0;transition:none;transform:none;pointer-events:none;left:' + (r.left + r.width / 2 - w / 2) + 'px;top:' + (r.top + r.height / 2 - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px';
    c.style.cssText += ';margin:0;width:' + w + 'px;height:' + h + 'px;transition:none;transform:none;border-color:transparent';
    var a = prev.querySelectorAll('canvas'), b = c.querySelectorAll('canvas'); for (var i = 0; i < a.length; i++) try { b[i].getContext('2d').drawImage(a[i], 0, 0); } catch (_) {}
    box.appendChild(c); box.r = r; box.w = w; box.h = h; return box;
  }
  // рамка и картинка внутри неё идут по одному счётчику: браузер двигает их в разных потоках, и порознь они расходятся на кадр-другой
  var ease = function (t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(2 - 2 * t, 4) / 2; };
  function grow(p, b, rad, ms, open, alpha, end) {
    var r = b.r, W = innerWidth, H = innerHeight, k0 = r.width / b.w, k1 = Math.max(W / b.w, H / b.h) * 1.04, dx = W / 2 - r.left - r.width / 2, dy = H / 2 - r.top - r.height / 2, t0 = 0;
    var put = function (t) { var e = ease(open ? t : 1 - t), m = 1 - e;
      p.style.clipPath = 'inset(' + (Math.max(0, r.top) * m).toFixed(1) + 'px ' + (Math.max(0, W - r.right) * m).toFixed(1) + 'px ' + (Math.max(0, H - r.bottom) * m).toFixed(1) + 'px ' + (Math.max(0, r.left) * m).toFixed(1) + 'px round ' + (rad * m).toFixed(1) + 'px)';
      b.style.transform = 'translate(' + (dx * e).toFixed(1) + 'px,' + (dy * e).toFixed(1) + 'px) scale(' + (k0 + (k1 - k0) * e).toFixed(4) + ')'; b.style.opacity = alpha(t); };
    put(0); requestAnimationFrame(function step(now) { if (!z) return; t0 = t0 || now; var t = Math.min(1, (now - t0) / ms); put(t); if (t < 1) requestAnimationFrame(step); else end(); });
  }
  var ramp = function (t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); };
  var preview = function (l) { return l.querySelector('.card__preview,[class*="__preview"]'); };
  var seen = function (r) { return r.width > 40 && r.bottom > 60 && r.top < innerHeight - 60; };

  /* ---------- уход ---------- */
  window.KEJS = function (link, href) {
    var to = name(href); if (busy) return true; if (!C[to] || !C[here] || to === here || to === 'library.html') return false;
    try {
      var prev = preview(link), color, ms, gone = false, go = function () { if (gone) return; gone = true; try { sessionStorage.setItem('kejs-p', JSON.stringify({ to: to, from: here, color: color, t: Date.now() })); } catch (_) {} location.href = href; };
      if (prev && seen(prev.getBoundingClientRect())) {
        busy = true; color = C[to][0]; ms = 680; var p = layer(color), b = copy(prev, link), rad = parseFloat(getComputedStyle(prev).borderTopLeftRadius) || 0; p.appendChild(b);
        if (here === 'index.html') try { sessionStorage.setItem('kejs-mesto', JSON.stringify({ page: to, y: scrollY, w: innerWidth })); } catch (_) {}
        grow(p, b, rad, ms, true, function (t) { return 1 - ramp(t, .44, .8); }, go);
      } else {
        // занавес: цвет этой страницы, если уходим из кейса, или следующей; по кромке линия акцента
        var own = to === 'index.html'; busy = true; color = C[own ? here : to][0]; ms = 520; var q = layer(color), l = document.createElement('div'); l.style.cssText = 'position:absolute;left:0;right:0;top:0;height:3px;background:' + C[own ? here : to][1]; q.appendChild(l);
        l.animate([{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: ms, fill: 'both' });
        q.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: ms, easing: EASE, fill: 'both' }).finished.then(go, go);
      }
      setTimeout(go, ms + 900); return true;
    } catch (e) { away(); return false; }
  };

  /* ---------- приход: цвет уже на экране до первого кадра ---------- */
  var d = null; try { d = JSON.parse(sessionStorage.getItem('kejs-p')); sessionStorage.removeItem('kejs-p'); } catch (_) {}
  if (d && d.to === here && Date.now() - d.t < 9000) {
    var p = layer(d.color); z.style.pointerEvents = 'none'; setTimeout(away, 4500);   // страховка: слой не может остаться
    var ready = function () {
      if (!z) return;
      var card = here === 'index.html' && document.querySelector('a.card[href="' + d.from + '"]'), prev = card && preview(card), m = null, touched = false;
      try { m = JSON.parse(sessionStorage.getItem('kejs-mesto')); } catch (_) {}
      if (prev && m && m.page === d.from && m.w === innerWidth && location.hash === '#works') {   // туда, откуда открывали
        var back = function () { if (!touched) scrollTo({ top: m.y, behavior: 'instant' }); }; back();
        ['wheel', 'touchstart', 'keydown'].forEach(function (e) { addEventListener(e, function () { touched = true; }, { once: true, passive: true }); });
        if (document.readyState !== 'complete') addEventListener('load', back, { once: true });
      }
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        if (!z) return;
        if (prev) { card.style.transition = 'none'; card.classList.add('in'); }
        if (prev && seen(prev.getBoundingClientRect())) {
          var b = copy(prev, card), rad = parseFloat(getComputedStyle(prev).borderTopLeftRadius) || 0, ms = 720; p.appendChild(b);
          grow(p, b, rad, ms, false, function (t) { return ramp(t, .2, .56); }, away);
        } else if (here === 'index.html') p.animate([{ transform: 'none' }, { transform: 'translateY(-100%)' }], { duration: 560, easing: EASE, fill: 'both' }).finished.then(away, away);
        else p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease', fill: 'both' }).finished.then(away, away);
        if (prev) setTimeout(function () { card.style.transition = ''; }, 900);
      }); });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  }

  /* ---------- со страницы 404: там МИМО собралось в WwolDEM, здесь это имя едет на место заголовка ---------- */
  var n = null; try { n = JSON.parse(sessionStorage.getItem('mimo-p')); sessionStorage.removeItem('mimo-p'); } catch (_) {}
  if (n && here === 'index.html' && Date.now() - n.t < 9000) {
    var st = document.createElement('style'), shown = false, q = layer('#000000'), im = new Image(); z.style.pointerEvents = 'none'; setTimeout(away, 4500);
    st.textContent = '.hero .hero__title{animation:none!important;opacity:1!important}'; document.head.appendChild(st);
    // до готовности главной на экране лежит снимок имени, на том же месте; потом он тает над настоящим заголовком
    if (n.pic) { im.decoding = 'sync'; im.alt = ''; im.src = n.pic.u; im.style.cssText = 'position:absolute;max-width:none;left:' + n.pic.x + 'px;top:' + n.pic.y + 'px;width:' + n.pic.w + 'px;height:' + n.pic.h + 'px'; q.appendChild(im); }
    var show = function () {
      if (shown) return; shown = true; if (z) z.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 60, fill: 'both' }).finished.then(away, away);
      var h = document.querySelector('.hero .hero__title'), w = h && h.querySelector('.title-a'); if (!w) return; var r = w.getBoundingClientRect();
      h.animate([{ transform: 'translate(' + (n.x - r.left) + 'px,' + (n.y - r.top) + 'px)' }, { transform: 'none' }], { duration: 900, delay: 260, easing: EASE, fill: 'backwards' });
    };
    document.addEventListener('DOMContentLoaded', function () { document.fonts.load('900 100px Unbounded', 'WwolDEM').then(show, show); }); setTimeout(show, 1500);
  }
  addEventListener('pageshow', function (e) { if (e.persisted) away(); });
})();

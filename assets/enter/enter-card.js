/* ============================================================
   Карточка «Enter знакомства» в «Основных проектах»
   В покое — превью: клавиатура сама печатает сообщение и не решается его отправить.
   Открыли карточку — превью раскрывается на весь экран, Enter бьёт, клавиши складываются в сердце,
   «МЭТЧ!», камера влетает в белое сердце, и за ним сразу открывается кейс.
   Вся сцена открытия — функция времени T
   ============================================================ */
(function () {
  'use strict';
  var card = document.querySelector('.works__grid > a.card--enter');
  if (!card || !window.Path2D || !CanvasRenderingContext2D.prototype.roundRect || !window.IntersectionObserver || !window.ResizeObserver) return; // останется красная обложка
  var prev = card.querySelector('.card__preview'), cv = prev.querySelector('canvas'), page = cv.getContext('2d'), ctx = page;
  var line = prev.querySelector('.ec-msg'), msgEl = line.querySelector('span');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var C = { red: '#AD2A22', redSide: '#6F1712', ink: '#1D1B1B', light: '#F3F0EC', blue: '#BCD3E6', side: '#CDC7C0' };
  // контур клавиши и стрелка — из mark-*.svg, поле 200×200
  var L_PATH = new Path2D('M112 0H188A12 12 0 0 1 200 12V188A12 12 0 0 1 188 200H12A12 12 0 0 1 0 188V112A12 12 0 0 1 12 100H94A6 6 0 0 0 100 94V12A12 12 0 0 1 112 0Z');
  var L_ARROW = new Path2D('M150 38V150H42M70 121L41 150L70 179');
  // «МЭТЧ!» — буквы из match.svg, поле 35 −630 2099 642; у знака две части
  var WORD = ["M629 -250C629 -255 620 -267 620 -283C620 -400 621 -352 621 -481C621 -523 639 -574 639 -614C639 -617 625 -623 582 -623C545 -623 493 -612 493 -604C493 -587 426 -468 426 -468C419 -468 390 -350 390 -309C390 -304 367 -196 355 -196C349 -196 324 -351 324 -364C324 -401 273 -500 273 -514C273 -522 218 -627 202 -627C164 -627 40 -617 40 -611C40 -601 35 -590 35 -582C35 -569 44 -557 44 -545C44 -407 65 -385 65 -246C65 -226 69 -38 69 -19C69 -12 104 0 123 0H160C171 0 177 8 191 8C199 8 206 -5 206 -9C206 -68 194 -248 188 -320C188 -356 189 -371 189 -375C198 -375 208 -315 208 -310C208 -282 244 -176 244 -151C244 -151 264 -82 264 -65C264 -49 278 -9 278 -9C278 -9 364 8 380 8C396 8 429 -97 429 -105C429 -119 471 -284 491 -312L492 -257C492 -240 481 -213 481 -200C481 -187 492 -144 492 -134C492 -89 483 -57 483 -11C483 1 585 8 607 8C618 8 631 -108 631 -108C631 -115 626 -190 626 -198C626 -210 629 -237 629 -250Z",
    "M1058 -487C1058 -518 1027 -545 1009 -564C955 -621 927 -630 859 -630C825 -630 762 -620 746 -620C725 -619 694 -592 694 -592C694 -570 715 -519 715 -453C732 -453 831 -492 859 -492C874 -492 896 -488 896 -467C896 -467 923 -422 928 -364C901 -365 861 -366 826 -366C804 -366 794 -362 794 -362C794 -362 782 -339 782 -331C782 -322 776 -289 777 -282C779 -273 771 -271 771 -260V-258C772 -242 773 -229 777 -230L823 -232C850 -231 903 -239 911 -239H926C918 -151 901 -136 878 -135C818 -136 759 -171 722 -171C722 -124 696 -73 696 -23C696 -23 758 1 779 2C795 2 827 9 861 9C929 9 944 8 998 -49C1016 -68 1059 -122 1059 -167C1059 -167 1067 -306 1067 -335C1067 -409 1058 -458 1058 -487Z",
    "M1516 -540C1516 -547 1511 -580 1511 -589C1511 -597 1499 -620 1499 -620C1499 -620 1489 -624 1467 -624C1421 -624 1367 -622 1343 -622C1322 -622 1281 -627 1257 -627C1182 -627 1193 -619 1118 -619C1097 -618 1087 -608 1087 -608C1087 -563 1104 -527 1105 -489C1105 -489 1107 -488 1127 -488C1172 -488 1177 -498 1212 -498H1227C1225 -479 1222 -445 1222 -421C1222 -390 1236 -305 1236 -274C1236 -234 1223 -200 1222 -193C1221 -188 1221 -182 1221 -175C1221 -133 1231 -70 1231 -46L1229 0C1229 3 1241 5 1248 5C1260 5 1271 -1 1281 -1C1288 -1 1324 4 1333 4C1341 4 1361 -1 1361 -1C1361 -1 1365 -18 1365 -51C1365 -98 1358 -184 1358 -209C1358 -230 1361 -331 1361 -355C1361 -400 1360 -449 1360 -497H1382C1390 -497 1445 -489 1472 -490L1518 -488C1522 -487 1524 -501 1524 -518C1524 -529 1516 -531 1516 -540Z",
    "M1892 -209C1892 -230 1895 -331 1895 -355C1895 -430 1893 -516 1893 -591C1893 -612 1888 -621 1888 -621C1882 -621 1876 -624 1867 -624C1822 -624 1776 -620 1756 -620C1756 -620 1753 -616 1753 -592C1753 -548 1761 -543 1761 -508C1761 -495 1756 -451 1756 -421C1756 -404 1760 -369 1764 -337C1748 -331 1725 -328 1721 -328C1706 -328 1678 -356 1678 -408C1678 -446 1681 -481 1681 -525C1679 -544 1677 -561 1677 -574L1679 -620C1679 -623 1667 -625 1660 -625C1648 -625 1637 -619 1627 -619C1620 -619 1584 -624 1575 -624C1567 -624 1547 -619 1547 -619C1547 -619 1544 -602 1544 -569C1544 -558 1546 -542 1547 -525C1546 -479 1545 -396 1545 -355C1545 -324 1561 -265 1579 -246C1633 -189 1645 -180 1724 -180C1733 -180 1744 -182 1755 -184C1754 -142 1765 -72 1765 -46L1763 0C1763 3 1775 5 1782 5C1794 5 1805 -1 1815 -1C1822 -1 1858 4 1867 4C1875 4 1895 -1 1895 -1C1895 -1 1899 -18 1899 -51C1899 -98 1892 -184 1892 -209Z",
    "M2013 -191C2013 -191 2065 -182 2107 -182C2107 -217 2106 -247 2122 -335C2132 -390 2133 -433 2134 -487V-518C2134 -555 2133 -577 2133 -577C2084 -577 2052 -594 2031 -594C1996 -594 1986 -572 1979 -572C1979 -572 1969 -550 1969 -528C1969 -520 1979 -471 1979 -428V-388C1979 -365 1980 -344 1991 -309C1999 -283 2001 -266 2001 -253C2001 -240 1999 -232 1999 -221C2009 -200 2004 -200 2013 -191Z",
    "M2133 -57C2133 -70 2127 -81 2127 -87C2127 -99 2113 -108 2113 -108C2113 -112 2092 -132 2053 -132C2043 -132 2018 -117 2013 -111C1996 -101 1993 -79 1993 -62C1993 -50 1999 -41 1999 -36C1999 -27 2002 -18 2013 -11C2018 -6 2043 12 2053 12C2092 12 2113 -10 2113 -15C2113 -19 2133 -50 2133 -57Z"].map(function (d, i) { return { p: new Path2D(d), i: Math.min(i, 4) }; });
  var GAP = 0.09, RAD = 0.15, DEPTH = 0.17;

  /* ---------- раскладка: 15 единиц в ширину, 5 рядов ---------- */
  var keys = [], byCode = {}, byChar = {};
  function row(y, list) {
    var x = 0;
    list.forEach(function (k) {
      var w = k[2] || 1;
      if (k[0]) {
        var o = { code: k[0], text: k[1], x: x + w / 2, y: y + 0.5, w: w, h: 1, p: 0, v: 0, until: 0 };
        keys.push(o); byCode[k[0]] = o;
        if (k[1].length === 1) byChar[k[1].toLowerCase()] = o;
      }
      x += w;
    });
  }
  function abc(codes, chars) { return codes.split(' ').map(function (c, i) { return [c.length === 1 ? 'Key' + c : c, chars[i]]; }); }
  row(0, abc('Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal', 'Ё1234567890-=').concat([['Backspace', 'Backspace', 2]]));
  row(1, [['Tab', 'Tab', 2]].concat(abc('Q W E R T Y U I O P BracketLeft BracketRight', 'ЙЦУКЕНГШЩЗХЪ')));
  row(2, [['CapsLock', 'Caps', 2]].concat(abc('A S D F G H J K L Semicolon Quote', 'ФЫВАПРОЛДЖЭ')));
  row(3, [['ShiftLeft', 'Shift', 2.5]].concat(abc('Z X C V B N M Comma Period Slash', 'ЯЧСМИТЬБЮ.'), [['ShiftRight', 'Shift', 2.5]]));
  row(4, [['ControlLeft', 'Ctrl', 1.5], ['AltLeft', 'Alt', 1.5], ['Space', '', 8], ['AltRight', 'Alt', 1.5], ['ControlRight', 'Ctrl', 2.5]]);
  byChar[' '] = byCode.Space; byChar[','] = byChar['.']; byChar['?'] = byCode.Digit7; byChar['!'] = byCode.Digit1;
  var ENTER = { code: 'Enter', enter: true, x: 14, y: 2, w: 2, h: 2, p: 0, v: 0, until: 0 };
  keys.push(ENTER); byCode.Enter = ENTER;

  /* ---------- сердце из клавиш: то же «Г» 8×8, в середине Enter вдвое крупнее ---------- */
  (function () {
    var cells = [];
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      if (r < 4 && c < 4) continue;                                             // вырез большого знака
      if (r >= 2 && r < 6 && c >= 2 && c < 6 && !(r < 4 && c < 4)) continue;    // место Enter
      cells.push({ dx: c - 3.5, dy: r - 3.5 });
    }
    var small = keys.filter(function (k) { return k.w === 1; });
    small.sort(function (a, b) { return Math.hypot(a.x - 14, a.y - 2) - Math.hypot(b.x - 14, b.y - 2); });
    var use = small.slice(0, cells.length);
    // ближние клавиши берут ближние места — потоки не перекрещиваются
    use.forEach(function (k) {
      var best = 0, bd = 1e9;
      cells.forEach(function (c, i) { var d = Math.hypot(k.x - 14 - c.dx, k.y - 2 - c.dy); if (d < bd) { bd = d; best = i; } });
      k.cell = cells.splice(best, 1)[0];
    });
    keys.forEach(function (k, i) {
      k.dist = Math.hypot(k.x - 14, k.y - 2);
      var s = Math.sin(i * 91.7) * 43758.5; k.rnd = s - Math.floor(s);
    });
  })();

  /* ---------- кадры камеры: u — размер клавиши, x и y — центр Enter, r — поворот ---------- */
  var W, H, dpr, K, M; // K — превью, M — сердце на весь экран
  function rest(w, h) {
    var small = w < 700, u = h * (small ? 0.235 : 0.31);
    return { u: u, x: w - u * (small ? 1.3 : 1.72), y: h * (small ? 0.7 : 0.53), r: small ? -0.4 : -0.42 };  // клавиатура лежит наискосок: слева сверху место под слова
  }
  function heart(w, h) {
    var u = Math.min(w * 0.94 / 11.32, h * 0.66 / 8.6), word = Math.min(w * 0.78, u * 8.4, h * 0.2 / 642 * 2099);
    var th = u * 8.6 + word * 642 / 2099 + u * 0.2, top = (h - th) / 2;
    return { u: u, x: w / 2, y: top + u * 2.83, r: Math.PI / 4, word: word, wy: th + top };      // wy — низ букв «МЭТЧ!»
  }
  function resize() {
    W = prev.clientWidth; H = prev.clientHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    K = rest(W, H);
  }

  /* ---------- кривые ---------- */
  function cl(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function snap(t) { t = cl(t); return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2; }
  function back(t) { t = cl(t); var c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  var HIT = 0.09, HOLD = 1.95, FLY = 0.6;   // удар, начало влёта в сердце, сколько длится влёт

  var T = 0, clock = 0, mouse = null, opening = false;

  function camera() {
    if (!T) return K;
    var a = snap((T - 0.16) / 0.95);
    var wind = Math.sin(cl((T - HIT) / 0.3) * Math.PI) * -0.09;                  // замах в другую сторону
    var over = Math.sin(cl((T - 1.0) / 0.42) * Math.PI) * 0.055;                 // перелёт
    var shake = T > HIT && T < 0.6 ? Math.exp(-(T - HIT) * 9) * 16 : 0;
    var slam = T > 1.05 && T < 1.5 ? Math.exp(-(T - 1.05) * 12) * 9 : 0;
    var c = { u: K.u + (M.u - K.u) * a, x: K.x + (M.x - K.x) * a, y: K.y + (M.y - K.y) * a + Math.sin(T * 95) * (shake + slam),
      r: K.r + (M.r - K.r) * a + wind + over };
    var f = cl((T - HOLD) / FLY);
    if (f > 0) { // влёт в белое поле между вырезом и стрелкой
      var z = f * f * f, u1 = Math.hypot(W, H) / 2 / 0.36, ax = M.x, ay = M.y + 0.594 * M.u, m = Math.min(1, z * 1.6);
      c.u = M.u * Math.pow(u1 / M.u, z); c.r = M.r - Math.sin(cl(f / 0.45) * Math.PI) * 0.12;
      c.x = ax + (W / 2 - ax) * m; c.y = ay + (H / 2 - ay) * m - 0.594 * c.u;
    }
    return c;
  }
  function flood() { return T <= HIT ? 0 : Math.pow(cl((T - HIT) / 0.42), 1.5) * Math.hypot(W, H) * 1.05; }

  // где клавиша сейчас: центр, поворот, масштаб
  function place(k, cam, out) {
    var x = k.x - 14, y = k.y - 2, s = 1, r = 0, lift = 0, gx = 0, gy = 0;
    if (k.enter) { s = 1 + snap((T - 0.2) / 0.85); lift = Math.sin(cl((T - 0.2) / 0.85) * Math.PI) * 0.5; }
    else if (k.cell) {
      var t = (T - 0.2 - k.dist * 0.028) / 0.72, e = back(snap(t) * 0.5 + cl(t) * 0.5);
      x += (k.cell.dx - x) * e; y += (k.cell.dy - y) * e;
      lift = Math.sin(cl(t) * Math.PI) * (0.6 + k.rnd * 1.5);
      r = Math.sin(cl(t) * Math.PI) * (k.rnd - 0.5) * 1.6;
    } else if (T > 0.14 + k.dist * 0.012) {                                      // лишние клавиши разлетаются
      var f = T - 0.14 - k.dist * 0.012, an = Math.atan2(y, x) + (k.rnd - 0.5) * 0.9;
      gx = Math.cos(an) * f * W * 0.75; gy = (Math.sin(an) * 0.4 - 0.75) * f * H * 1.3 + 2600 * f * f;
      r = (k.rnd - 0.5) * 11 * f;
    }
    // удар: волна подбрасывает клавиши, пока до них не дошёл сбор
    var w = (T - HIT - k.dist * 0.024) / 0.24;
    if (w > 0 && w < 1 && !k.enter) lift += Math.sin(w * Math.PI) * 0.42 * Math.exp(-k.dist * 0.07);
    var cs = Math.cos(cam.r), sn = Math.sin(cam.r);
    out.x = cam.x + (x * cs - y * sn) * cam.u + gx; out.y = cam.y + (x * sn + y * cs) * cam.u + gy; out.r = cam.r + r; out.s = s; out.lift = lift;
    return out;
  }

  function rr(w, h, r) { ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); }

  function drawKey(k, cam) {
    var o = k.o, u = cam.u * o.s, depth = DEPTH * cam.u * (k.enter ? 1.15 : 1), down = k.p * (depth * 0.72);
    var fx = o.x, fy = o.y - o.lift * cam.u + down;
    if (fx < -u * 5 || fx > W + u * 5 || fy > H + u * 5 || fy < -u * 5) return;
    var red = flood() > Math.hypot(o.x - K.x, o.y - K.y);
    var face, side, ink;
    if (k.enter) { face = red ? C.light : C.red; side = C.redSide; ink = red ? C.red : C.light; }
    else { face = red ? C.blue : C.light; side = red ? C.redSide : C.side; ink = C.ink; }
    var cs = Math.cos(o.r) * dpr, sn = Math.sin(o.r) * dpr, d = depth - down, z;
    ctx.fillStyle = side;
    var step = Math.max(1.5, cam.u * 0.03);
    if (k.enter) {
      var sc = (2 - GAP) * u / 200;
      for (z = d; z > 0; z -= step) { ctx.setTransform(cs * sc, sn * sc, -sn * sc, cs * sc, fx * dpr, (fy + z) * dpr); ctx.translate(-100, -100); ctx.fill(L_PATH); }
      ctx.setTransform(cs * sc, sn * sc, -sn * sc, cs * sc, fx * dpr, fy * dpr); ctx.translate(-100, -100);
      ctx.fillStyle = face; ctx.fill(L_PATH);
      ctx.strokeStyle = ink; ctx.lineWidth = 15; ctx.stroke(L_ARROW);
      return;
    }
    var w = (k.w - GAP) * u, h = (k.h - GAP) * u;
    rr(w, h, RAD * u);
    for (z = d; z > 0; z -= step) { ctx.setTransform(cs, sn, -sn, cs, fx * dpr, (fy + z) * dpr); rr(w, h, RAD * u); ctx.fill(); }
    ctx.setTransform(cs, sn, -sn, cs, fx * dpr, fy * dpr);
    ctx.fillStyle = face; rr(w, h, RAD * u); ctx.fill();
    if (k.text) {
      var one = k.text.length === 1;
      ctx.fillStyle = ink; ctx.font = '700 ' + (one ? 0.36 : 0.2) * u + 'px Onest, system-ui, sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(k.text, -w / 2 + 0.15 * u, -h / 2 + (one ? 0.43 : 0.31) * u);
    }
  }

  function drawWord(cam) {
    var k = cam.u / M.u, s = M.word / 2099 * k;
    WORD.forEach(function (l) {
      var t = (T - 1.06 - l.i * 0.055) / 0.26; if (t <= 0) return;
      ctx.setTransform(s * dpr, 0, 0, s * back(t) * dpr, (cam.x - M.word / 2 * k) * dpr, (cam.y + (M.wy - M.y) * k) * dpr);
      ctx.translate(-35, 0); ctx.fillStyle = C.light; ctx.fill(l.p);
    });
  }

  function press(k, ms) { if (k) k.until = Math.max(k.until, clock + (ms || 110) / 1000); }

  function step(dt) {
    var i, k, tgt, cam = camera(), b = T - 1.3;                                  // b — удар сердца, волна идёт от Enter наружу
    for (i = 0; i < keys.length; i++) {
      k = keys[i]; place(k, cam, k.o); tgt = k.until > clock ? 1 : 0;
      if (mouse && !opening) {
        var dm = Math.hypot(k.o.x - mouse.x, k.o.y - mouse.y) / cam.u;
        tgt = Math.max(tgt, cl(1.25 - Math.max(0, dm - (k.w - 1) / 2)) * (k.enter ? 0.45 : 0.95));
      }
      if (b > 0) {
        var rd = k.enter ? 0 : Math.hypot(k.cell ? k.cell.dx : 99, k.cell ? k.cell.dy : 99) - 1.4;
        var w1 = (b - rd * 0.05) / 0.17, w2 = (b - 0.26 - rd * 0.05) / 0.17;
        if (w1 > 0 && w1 < 1) tgt = Math.max(tgt, Math.sin(w1 * Math.PI));
        if (w2 > 0 && w2 < 1) tgt = Math.max(tgt, Math.sin(w2 * Math.PI) * 0.7);
      }
      if (T > 0 && T < HIT + 0.05 && k.enter) tgt = 1.15;
      if (reduce) { k.p = 0; continue; }
      k.v += ((tgt - k.p) * 1500 - k.v * 46) * dt; k.p += k.v * dt;
    }
    return cam;
  }

  function paint(cam) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var f = flood(), all = Math.hypot(W, H);
    ctx.fillStyle = f >= all ? C.red : C.blue; ctx.fillRect(0, 0, W, H);
    if (f > 0 && f < all) { ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(K.x, K.y, f, 0, 7); ctx.fill(); }
    if (T > 1.06) drawWord(cam);
    keys.sort(function (a, b) { return (a.o.y - (b.o.y)) || a.x - b.x; });
    var fly = T > HOLD;
    for (var i = 0; i < keys.length; i++) if (!fly || (keys[i].cell && !keys[i].enter)) drawKey(keys[i], cam);
    if (fly) drawKey(ENTER, cam);
  }

  /* ---------- буквы чуть дрожат, пока сообщение не отправлено: по кругу меняются три рисунка каждой буквы ---------- */
  var FRAMES = ["'calt' 1", "'calt' 0, 'ss01' 1", "'calt' 0, 'ss02' 1"], fr = 0, frT = 0;
  function tremble(dt) {
    if (reduce || opening || (frT += dt) < 0.17) return;
    frT = 0; fr = (fr + 1) % 3; line.style.fontFeatureSettings = FRAMES[fr];
  }

  /* ---------- робкий набор ---------- */
  var LINES = ['привет, ты тоже с дизайна?', 'пойдём на выставку?', 'у тебя классные плакаты', 'ладно, потом напишу'];
  var li = 0, text = '', phase = 'type', wait = 0.6;
  function show() { msgEl.textContent = text; }
  function typist(dt) {
    wait -= dt; if (wait > 0) return;
    var l = LINES[li % LINES.length];
    if (phase === 'type') {
      if (text.length < l.length) {
        var ch = l[text.length]; text += ch; press(byChar[ch], 120); show();
        wait = 0.055 + Math.random() * 0.085 + (ch === ' ' || ch === ',' ? 0.09 : 0);
      } else { phase = 'doubt'; wait = 1.5; }
    } else if (phase === 'doubt') { ENTER.v += 5; phase = 'erase'; wait = 0.75; }   // Enter дрогнул, но не нажат
    else if (text.length) { text = text.slice(0, -1); press(byCode.Backspace, 70); show(); wait = 0.032; }
    else { li++; phase = 'type'; wait = 0.45; }
  }

  /* ---------- наведение: клавиши проседают под курсором ---------- */
  prev.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    var r = prev.getBoundingClientRect(), k = W / r.width;                         // карточка при наведении чуть увеличена
    mouse = { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  });
  prev.addEventListener('pointerleave', function () { mouse = null; });

  /* ---------- открытие карточки ---------- */
  card.addEventListener('click', function (e) {
    if (opening) { e.preventDefault(); e.stopPropagation(); return; }
    if (reduce || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;   // обычный переход сайта
    e.preventDefault(); e.stopPropagation();
    opening = true; mouse = null;
    var href = card.getAttribute('href'), r = prev.getBoundingClientRect(), z = r.width / W, back0 = { u: K.u, x: K.x, y: K.y, r: K.r, w: W, h: H };
    var st = document.createElement('canvas');
    st.className = 'ec-stage';
    W = document.documentElement.clientWidth; H = window.innerHeight;
    st.width = Math.round(W * dpr); st.height = Math.round(H * dpr);
    document.body.appendChild(st);
    ctx = st.getContext('2d');
    // клавиатура стоит ровно там же, где в превью, дальше едет в центр экрана
    K = { u: back0.u * z, x: r.left + back0.x * z, y: r.top + back0.y * z, r: back0.r }; M = heart(W, H);
    // сообщение улетает прямо в Enter, логотип гаснет
    var fl = document.createElement('div'), ui = prev.querySelector('.ec-ui').cloneNode(true);
    fl.className = 'ec-fly card--enter is-live';
    fl.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + back0.w + 'px;height:' + back0.h + 'px;transform:scale(' + z + ')';
    fl.appendChild(ui); document.body.appendChild(fl);
    var m = ui.querySelector('.ec-msg'); m.style.transformOrigin = '0 50%'; var mr = m.getBoundingClientRect();
    m.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (K.x - mr.left) / z + 'px,' + (K.y - mr.top - mr.height / 2) / z + 'px) scale(.04)', opacity: 1 }], { duration: 170, easing: 'cubic-bezier(.6, 0, 1, .6)', fill: 'forwards' });
    fl.animate([{ opacity: 1 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 230, fill: 'forwards' }).onfinish = function () { fl.remove(); };
    var last = 0, gone = false;
    function skip(ev) { if (T > 0.5 && !ev.repeat) go(); }                         // не раньше: второй клик двойного и зажатый Enter не в счёт
    // кейс узнаёт, что сцена уже сыграна, и открывается сразу, без своего вступления: 'fly' — из белого сердца, 'skip' — сцену пропустили
    var how = 'skip', pf = document.createElement('link');
    pf.rel = 'prefetch'; pf.href = href; document.head.appendChild(pf);            // страница грузится, пока идёт сцена
    function go() { if (gone) return; gone = true; try { sessionStorage.setItem('enter-open', how); } catch (e) {} window.location.href = href; }
    function frame(now) {
      if (gone) return;
      var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.001; last = now;
      T += dt; clock += dt;
      step(dt / 2); var cam = step(dt / 2);
      var o = snap(cl((T - 0.02) / 0.62)), i = 1 - o;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.save();
      ctx.beginPath(); ctx.roundRect(r.left * i, r.top * i, r.width + (W - r.width) * o, r.height + (H - r.height) * o, 10 * i); ctx.clip();
      paint(cam); ctx.restore();
      if (T < HOLD + FLY) { requestAnimationFrame(frame); return; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.light; ctx.fillRect(0, 0, st.width, st.height);
      how = 'fly'; requestAnimationFrame(go);                                                   // светлый кадр уже на экране
    }
    requestAnimationFrame(frame);
    window.addEventListener('pointerdown', skip); window.addEventListener('keydown', skip);   // не ждать — сразу в кейс
    setTimeout(go, 6000);                                                          // страховка: вкладка в фоне, кадры стоят
    window.addEventListener('pageshow', function (ev) {                            // вернулись кнопкой «назад» из кэша
      if (!ev.persisted) return;
      window.removeEventListener('pointerdown', skip); window.removeEventListener('keydown', skip);
      st.remove(); fl.remove(); ctx = page; T = 0; opening = false; gone = true; resize(); wake();
    }, { once: true });
  });

  /* ---------- цикл превью: крутится, только пока карточка видна ---------- */
  var raf = 0, last = 0, seen = false;
  keys.forEach(function (k) { k.o = {}; });
  function tick(dt) {
    clock += dt; tremble(dt);
    if (!reduce) typist(dt); else if (text !== LINES[0]) { text = LINES[0]; show(); }
    step(dt / 2); paint(step(dt / 2));
  }
  function loop(now) {
    raf = 0; if (opening) return;
    var dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now;
    tick(dt);
    if (seen && !document.hidden && !reduce) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && seen && !opening) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; wake(); }).observe(prev);
  document.addEventListener('visibilitychange', wake);
  new ResizeObserver(function () { if (!opening) { resize(); tick(0.001); } }).observe(prev);

  card.classList.add('is-live');
  resize();
  if (document.fonts && document.fonts.load) document.fonts.load('700 20px Onest', 'ЙEsc').then(function () { if (!opening) { resize(); tick(0.001); } }, function () {}); // без шрифта — на системном
  tick(0.001);
})();

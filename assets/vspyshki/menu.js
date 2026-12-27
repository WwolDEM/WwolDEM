/* Главная: слово «вспышки» в меню и переход в раздел и обратно. Нужен assets/vspyshki/perehod.js.
   Туда: буквы вылетают из меню, гаснет свет, в темноте собирается большое слово.
   Обратно: слово разбирается, и буквы садятся на свои места в меню. */
(function () {
  const P = window.PEREHOD, link = document.querySelector('.vsp'); if (!P || !link) return;
  const ii = [...link.querySelectorAll('i')], CUT = [0, 308, 597, 897, 1299, 1707, 2021, 2340].map(x => x / 2340);   // просветы между буквами
  const big = P.slovo, rect = P.box;
  // одна буква большого слова
  function bukva(z, R, j, src) {
    const i = { x: R.x + R.w * CUT[j], y: R.y, w: R.w * (CUT[j + 1] - CUT[j]), h: R.h }, e = P.put(z, i);
    e.style.background = `url(${src}) ${-R.w * CUT[j]}px 0/${R.w}px ${R.h}px no-repeat`; return e;
  }
  const blik = (e, delay, sila = 2.1) => e.animate([{ filter: 'brightness(1)' }, { filter: `brightness(${sila}) saturate(1.1)`, offset: .3 }, { filter: 'brightness(1)' }], { duration: 380, delay, easing: 'ease-out' });
  const ROT = [-14, 11, -9, 16, -12, 10, -15];

  if (!P.calm) (window.requestIdleCallback || setTimeout)(() => { P.prime(['svecha']); new Image().src = big(); P.zaranee('vspyshki.html'); }, { timeout: 3000 });

  // навели, коснулись или нажали: первый экран раздела начинает грузиться, не дожидаясь перехода.
  // Имена из мира mix в vspyshki.html; если список устареет, ничего не сломается, просто не поможет
  let gruzim = 0; const zapas = [];
  const zaran = () => { if (gruzim || navigator.connection?.saveData) return; gruzim = 1; const ph = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)').matches, x2 = !ph && devicePixelRatio > 1.3, v = n => 'veshchi/s/' + n, f = n => 'fony/s/' + n;
    [x2 ? 'w/vse-vmeste' : 'w/s/vse-vmeste', 'w/s/ten', ...['piranezi', 'vitrazh-2', 'van-gog-pole', ...(ph ? [] : ['vyshivka', 'izrazcy', 'vitrazh-1'])].map(f), x2 ? 'veshchi/volna-bolshaya' : v('volna-bolshaya'),
      ...['bust', 'ugolino', 'bumaga-myatnaya', 'bumaga-krasnaya', 'lodka-delakrua', 'ruka-mramor', 'venok', 'lastochka', 'grusha', ...(ph ? [] : ['ruka-mashina', 'bumaga-relief', 'mak'])].map(v)].forEach(n => { const i = new Image(); i.src = `assets/vspyshki/${n}.webp`; zapas.push(i); }); };
  ['pointerenter', 'touchstart', 'focus', 'pointerdown'].forEach(t => link.addEventListener(t, zaran, { passive: true }));

  /* ---------- туда ---------- */
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('.vsp') || P.plain(e)) return;
    e.preventDefault(); e.stopPropagation(); if (P.idu) return; P.idu = 1; zaran();
    try {
      const z = P.layer('#000'), R = P.mestoS(), src = big(), im = new Image(); im.src = src;
      const poshli = () => {
        const cx = R.x + R.w / 2, cy = R.y + R.h / 2, gl = document.createElement('div');
        P.front(z, 'svecha', { open: 0, c: [cx, cy], ms: 900, col: [0, 0, 0] });
        gl.style.cssText = `position:absolute;left:${cx - R.w * .75}px;top:${cy - R.w * .45}px;width:${R.w * 1.5}px;height:${R.w * .9}px;background:radial-gradient(closest-side,rgba(255,214,150,.55),rgba(255,170,90,.16) 45%,transparent);opacity:0`; z.append(gl);
        const all = ii.map((m, j) => { const el = bukva(z, R, j, src), d = j * 46; P.hide(m); blik(el, d + 560); return P.fly(el, P.mid(rect(m)), 700, { delay: d, rot: ROT[j], ex: P.io, ey: P.out }); });
        // собралось: вспышка
        gl.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.15)' }], { duration: 460, delay: 850, easing: 'ease-out', fill: 'both' });
        Promise.all([...all, new Promise(r => setTimeout(r, 1240))]).then(() => P.go('vspyshki.html', { from: 'slovo', bg: '#000', items: [{ k: 'img', src, ...R }] }));
      };
      Promise.race([im.decode().catch(() => {}), new Promise(r => setTimeout(r, 700))]).then(poshli);
    } catch (_) { location.href = 'vspyshki.html'; }
  }, true);

  /* ---------- обратно ---------- */
  const I = P.in; if (!I) return;
  if (I.d.from !== 'slovo') return I.end();
  ii.forEach(P.hide);
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(() => {
    const it = I.d.items[0], cx = it.x + it.w / 2, cy = it.y + it.h / 2, el = ii.map((m, j) => bukva(I.z, it, j, it.src)); I.el[0].remove();
    P.front(I.z, 'svecha', { open: 1, c: [cx, cy], ms: 1150, delay: 160, col: [0, 0, 0] });
    Promise.all(el.map((e, j) => P.flyTo(e, P.mid(rect(ii[j])), 760, { delay: 60 + j * 50, rot: -ROT[j], ex: P.io, ey: P.io }).then(() => { P.show(ii[j]); e.remove(); blik(ii[j], 0, 2.4); }))).then(() => setTimeout(I.end, 420));
  });
})();

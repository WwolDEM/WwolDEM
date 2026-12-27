/* Переходы раздела «Вспышки». Подключается первой строкой в <body> на главной, на общей странице и на внутренних.

   Как устроено. Уходящая страница закрывается «краем» (свеча, акварель, рваные листы), поверх него остаётся
   то, что переезжает: буква W, слово «Вспышки», название и картинка. В конце на экране только ровный фон и эти
   предметы. Следующая страница рисует ту же картину до первого кадра (PEREHOD.in), поэтому стыка не видно,
   а потом раскрывается сама.

   PEREHOD.layer(bg)             слой поверх страницы: .fon внутри и место для предметов
   PEREHOD.front(z, вид, {...})  край на WebGL: open 0 закрыть / 1 открыть, c [x, y] центр, ms, delay, col, last
   PEREHOD.put(z, предмет)       поставить предмет: { k:'w'|'img'|'h', x, y, w, h, … }
   PEREHOD.fly(el, откуда, ms)   предмет уже стоит на новом месте и прилетает на него из старого
   PEREHOD.flyTo(el, куда, ms)   предмет стоит на старом месте и улетает на новое (m: наклон в конце пути, первые четыре числа matrix)
   PEREHOD.go(страница, данные)  передать всё следующей странице и уйти
   PEREHOD.in                    что передала прошлая страница: { d, z, el }
   При «уменьшить движение» переходов нет, ссылки работают как обычные. Нет WebGL: вместо края простое затемнение. */
window.PEREHOD = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, KEY = 'vsp-p', A = 'assets/vspyshki/';
  const clamp = t => Math.max(0, Math.min(1, t)), io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3, soft = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

  /* ---------- края ---------- */
  const HEAD = `#version 300 es
precision highp float; uniform vec2 R, C; uniform float t, k, T, op, ts; uniform vec3 col; uniform sampler2D tx; out vec4 o;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float f(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; } return s; }
void main(){ vec2 S = R / k, p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) / k; float L = length(max(C, S - C));`;
  const KIND = {
    // свеча: свет сжимается к букве и гаснет или разгорается от неё; по краю тёплый отсвет и дымок
    svecha: { q: .6, src: `
  float u = op > .5 ? t : 1. - t, r = u * L * 1.5 * (1. + (.03 * sin(T * 17.) * sin(T * 7.3) + .015 * sin(T * 31.)) * step(.001, 1. - u));
  float d = length((p - C) * vec2(1., 1.07)), sm = f(p / 230. + vec2(T * .05, T * .4)), w = mix(110., L * .6, u);
  float a = smoothstep(r - w, r + w * .3, d + (sm - .48) * w * 1.2);
  a = max(a, 1. - smoothstep(0., .14, u)); a *= 1. - smoothstep(.8, 1., u);
  float g = a * (1. - a) * 4. * sin(3.1416 * clamp(u * 1.1, 0., 1.)) * mix(.55, 1., step(.02, col.r));
  vec3 am = mix(vec3(1., .42, .10), vec3(1., .70, .32), 1. - a) * g * .34;
  o = vec4(col * a + am * (1. - a * .35) + (h(p + T) - .5) / 200. * a, a); }` },
    // акварель: мокрое пятно ползёт по бумаге, краска собирается у кромки и бледнеет внутри
    akvarel: { q: .85, src: `
  float d = length(p - C) / L; vec2 q = p / 300.;
  float w1 = f(q + 1.5 * vec2(f(q * 1.3 + 3.), f(q * 1.3 + 9.))), w2 = f(p / 44.);
  float a = mix(-.44, 1.72, t) - (d * .9 + (w1 - .48) * .78 + (w2 - .48) * .08);
  float s = smoothstep(-.003, .007, a), line = s * (1. - smoothstep(.0, .028, a)), wash = s * (1. - smoothstep(.0, .36, a));
  float z = f(p / 330. + 7.); vec3 pg = mix(vec3(.40, .49, .22), vec3(.88, .69, .19), smoothstep(.33, .5, z)); pg = mix(pg, vec3(.76, .33, .15), smoothstep(.53, .68, z));
  float m = clamp((wash * .62 + line * .6) * (.74 + .6 * n(p / 1.7) * n(p / 5.3)), 0., 1.); vec3 pa = texture(tx, p / ts).rgb;
  if (op < .5) { float al = max(smoothstep(.03, .22, a), s * .74); o = vec4(pa * mix(vec3(1.), pg, m) * al, al); }
  else { float al = 1. - s, v = m * .62; o = vec4(pa * mix(vec3(1.), pg, .25 * smoothstep(-.05, 0., a)) * al + pg * v * s, al + v * s); } }` },
    // бумага: четыре рваных листа шлёпаются с разных сторон; открывается разрывом через весь экран
    bumaga: { q: 1.3, src: `
  vec4 b = vec4(0.);
  if (op < .5) {
    vec2 D[4]; D[0] = normalize(vec2(-1., .16)); D[1] = normalize(vec2(1., -.10)); D[2] = normalize(vec2(-.12, -1.)); D[3] = normalize(vec2(.9, .42));
    vec3 K[4]; K[0] = vec3(.180, .780, .588); K[1] = mix(vec3(.914, .898, .855), vec3(.027, .031, .027), step(.5, col.r)); K[2] = vec3(.80, .17, .13); K[3] = col;
    for (int i = 0; i < 4; i++) { float fi = float(i), ti = clamp((t - fi * .19) / .43, 0., 1.); if (ti <= 0.) continue; ti = 1. - pow(1. - ti, 3.);
      vec2 dr = D[i]; float M = .5 * (abs(dr.x) * S.x + abs(dr.y) * S.y), v = dot(p, vec2(-dr.y, dr.x)), u = dot(p - S * .5, dr) + M;
      float e = mix(-90., 2. * M + 150., ti) + (f(vec2(v / 120., fi * 7.3)) - .48) * 130. + (n(vec2(v / 17., fi * 3.1)) - .5) * 15. + (n(vec2(v / 3.4, fi)) - .5) * 4. - u;
      float rim = 4. + 17. * n(vec2(v / 27., fi * 5.)) + 4. * n(vec2(v / 3.1, fi + 4.));
      float sh = e < 0. ? .55 * exp(e / 20.) : 0.; b = vec4(b.rgb * (1. - sh), b.a + sh * (1. - b.a));
      float flat_ = i == 3 ? 1. - smoothstep(.8, 1., t) : 1.; vec3 c = K[i] * (1. + (n(p / 1.5) * .10 + f(p / 70.) * .10 - .10) * flat_);
      b = mix(b, vec4(mix(vec3(.985, .98, .96) * (.90 + .10 * n(p / 2.)), c, smoothstep(rim - .9, rim + .9, e)), 1.), smoothstep(-.7, .7, e)); }
  } else {
    float y = p.y - C.y - .05 * (p.x - C.x) - (f(vec2(p.x / 120., 3.)) - .48) * 120. - (n(vec2(p.x / 17., 5.)) - .5) * 14., g = t * (L + 190.), sd = y < 0. ? 2. : 9.;
    float e = abs(y) - g + 60. * step(t, .002) + (n(vec2(p.x / 3.4, sd)) - .5) * 4. * min(1., g / 12.), rim = (4. + 17. * n(vec2(p.x / 27., sd)) + 4. * n(vec2(p.x / 3.1, sd))) * min(1., g / 26.);
    float sh = e < 0. ? .5 * exp(e / 20.) * min(1., g / 60.) : 0.; b = vec4(0., 0., 0., sh);
    b = mix(b, vec4(mix(vec3(.985, .98, .96) * (.90 + .10 * n(p / 2.)), col, smoothstep(rim - .9, rim + .9, e)), 1.), smoothstep(-.7, .7, e)); }
  o = b; }` },
  };
  let gl, cv, tex = null, texOk = false; const progs = {};
  function ctx() {
    if (gl !== undefined) return gl; cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }) || null;
    cv.addEventListener('webglcontextlost', () => { gl = null; }); return gl;
  }
  function prog(kind) {
    if (progs[kind] !== undefined) return progs[kind]; if (!ctx()) return progs[kind] = null;
    const p = gl.createProgram(), add = (type, s) => { const x = gl.createShader(type); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; };
    add(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 v = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(v * 2. - 1., 0., 1.); }');
    const fs = add(gl.FRAGMENT_SHADER, HEAD + KIND[kind].src); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('край ' + kind, gl.getShaderInfoLog(fs)); return progs[kind] = null; }
    const u = {}; ['R', 'C', 't', 'k', 'T', 'op', 'ts', 'col', 'tx'].forEach(x => u[x] = gl.getUniformLocation(p, x)); return progs[kind] = { p, u };
  }
  // бумага для акварели
  let texP; const paper = () => texP ||= new Promise(ok => { if (!ctx()) return ok(); const i = new Image(); i.onload = () => { try { if (gl) { tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); texOk = true; } } catch (_) {} ok(); }; i.onerror = ok; i.src = A + 'botanika/bumaga.webp'; });
  // подготовить заранее, чтобы нажатие не ждало сборки шейдера
  const prime = kinds => { if (!calm) kinds.forEach(k => { prog(k); if (k == 'akvarel') paper(); }); };

  async function front(z, kind, o) {
    if (!KIND[kind]) kind = 'svecha'; if (kind == 'akvarel' && !texOk) await Promise.race([paper(), new Promise(r => setTimeout(r, 500))]);
    return new Promise(done => {
      const G = prog(kind), ms = o.ms || 850, cut = () => { z.fon.style.background = o.open ? 'none' : z.bg; if (cv) cv.remove(); };
      if (!G || (kind == 'akvarel' && !texOk)) {   // запасной вариант
        z.fon.style.background = z.bg; z.fon.animate([{ opacity: o.open ? 1 : 0 }, { opacity: o.open ? 0 : 1 }], { duration: ms * .7, delay: o.delay || 0, easing: 'ease', fill: 'both' }).finished.then(done, done); return;
      }
      const W = innerWidth, H = innerHeight, k = Math.min(KIND[kind].q * (kind == 'bumaga' ? Math.min(1, devicePixelRatio) : 1), devicePixelRatio), col = o.col || [0, 0, 0], u = G.u, e = o.ease || (kind == 'bumaga' && !o.open ? t => t : soft);
      cv.width = Math.round(W * k); cv.height = Math.round(H * k); z.fon.after(cv); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(G.p);
      gl.uniform2f(u.R, cv.width, cv.height); gl.uniform2f(u.C, o.c[0], o.c[1]); gl.uniform1f(u.k, k); gl.uniform1f(u.op, o.open ? 1 : 0); gl.uniform1f(u.ts, o.ts || 640); gl.uniform3f(u.col, ...col.map(x => x / 255)); if (tex) gl.bindTexture(gl.TEXTURE_2D, tex);
      const t0 = performance.now() + (o.delay || 0); let end = 0;
      const draw = now => { if (end) return; const t = clamp((now - t0) / ms); if (gl) { gl.uniform1f(u.t, e(t)); gl.uniform1f(u.T, now / 1000 % 1000); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        if (t < 1 && gl) requestAnimationFrame(draw); else { end = 1; cut(); done(); } };
      draw(performance.now()); if (o.open) z.fon.style.background = 'none';
      setTimeout(() => { if (!end) { end = 1; cut(); done(); } }, ms + (o.delay || 0) + 1500);   // вкладка в фоне: кадров нет
    });
  }

  /* ---------- слой и предметы ---------- */
  function layer(bg) {
    const z = document.createElement('div'); z.setAttribute('aria-hidden', 'true'); z.className = 'pz'; z.style.cssText = 'position:fixed;inset:0;z-index:99999;overflow:hidden';
    z.fon = document.createElement('div'); z.fon.style.cssText = 'position:absolute;inset:0'; z.bg = bg; z.append(z.fon); document.documentElement.append(z); return z;
  }
  function put(z, i) {
    const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px;`; e.i = i;
    const im = (src, css) => { const g = new Image(); g.decoding = 'sync'; g.alt = ''; g.src = src; g.style.cssText = 'position:absolute;display:block;max-width:none;' + css; e.append(g); return g; };
    if (i.k == 'w') { if (i.src[0]) im(i.src[0], `left:-11.5%;top:-13%;width:128.6%;opacity:${i.ten ?? .8}`); im(i.src[1], 'inset:0;width:100%;height:100%'); }
    if (i.k == 'img') { im(i.src, 'inset:0;width:100%;height:100%'); if (i.fl) e.style.filter = i.fl; }
    if (i.k == 'h') { e.style.cssText += `font:${i.font};letter-spacing:${i.ls};color:${i.color};white-space:nowrap;line-height:${i.h}px;rotate:${i.rot || '0deg'}`; e.textContent = i.text; }
    z.append(e); return e;
  }
  const mid = r => ({ cx: r.x + r.w / 2, cy: r.y + r.h / 2, w: r.w });
  // элемент стоит на новом месте и прилетает из старого по мягкой дуге: вбок и вверх он движется с разным разгоном
  function fly(el, from, ms, o = {}) {
    const b = el.i, a = mid(b), dx = from.cx - a.cx, dy = from.cy - a.cy, s = from.w / b.w, K = [], N = 28, ex = o.ex || io, ey = o.ey || soft;
    for (let j = 0; j <= N; j++) { const t = j / N; K.push({ transform: `translate(${(dx * (1 - ex(t))).toFixed(2)}px,${(dy * (1 - ey(t)) - (o.up || 0) * Math.sin(Math.PI * t)).toFixed(2)}px) scale(${(s + (1 - s) * io(t)).toFixed(4)}) rotate(${((o.rot || 0) * Math.sin(Math.PI * t)).toFixed(2)}deg)` }); }
    return el.animate(K, { duration: ms, delay: o.delay || 0, easing: 'linear', fill: 'both' }).finished.catch(() => {});
  }
  // наоборот: предмет стоит на старом месте и улетает на новое
  function flyTo(el, to, ms, o = {}) {
    const a = mid(el.i), dx = to.cx - a.cx, dy = to.cy - a.cy, s = to.w / el.i.w, K = [], N = 28, ex = o.ex || io, ey = o.ey || soft, m = o.m || [1, 0, 0, 1];
    for (let j = 0; j <= N; j++) { const t = j / N; K.push({ transform: `translate(${(dx * ex(t)).toFixed(2)}px,${(dy * ey(t) - (o.up || 0) * Math.sin(Math.PI * t)).toFixed(2)}px) scale(${(1 + (s - 1) * io(t)).toFixed(4)}) matrix(${m.map((v, i) => (I4[i] + (v - I4[i]) * io(t)).toFixed(4))},0,0) rotate(${((o.rot || 0) * Math.sin(Math.PI * t)).toFixed(2)}deg)` }); }
    return el.animate(K, { duration: ms, delay: o.delay || 0, easing: 'linear', fill: 'both' }).finished.catch(() => {});
  }
  const I4 = [1, 0, 0, 1], fade = (el, a, b, ms, delay = 0) => el.animate([{ opacity: a }, { opacity: b }], { duration: ms, delay, easing: 'ease', fill: 'both' }).finished.catch(() => {});
  // где буква стоит на общей странице: та же формула, что в её стилях
  const phone = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  function mestoW() { const v = document.documentElement.clientWidth, H = innerHeight, p = phone.matches, w = p ? Math.min(v * .88, H * .5) : Math.min(v * .45, H * .68, 900), h = w * 1256 / 1400; return { x: v / 2 - w / 2, y: H * (p ? .36 : .45) - h / 2, w, h }; }
  // где слово «Вспышки» собирается в темноте
  function mestoS() { const v = document.documentElement.clientWidth, H = innerHeight, w = phone.matches ? v * .92 : Math.min(v * .72, H * 1.18), h = w * 324 / 2340; return { x: v / 2 - w / 2, y: H / 2 - h / 2, w, h }; }

  function go(page, d) { try { sessionStorage.setItem(KEY, JSON.stringify({ ...d, page: page.split('#')[0], vw: innerWidth, vh: innerHeight, t: Date.now() })); } catch (_) {} location.href = page; }
  const plain = e => calm || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0;

  /* ---------- приход: рисуется до первого кадра страницы ---------- */
  let In = null;
  try {
    const d = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY);
    if (d && !calm && d.page === (location.pathname.split('/').pop() || 'index.html') && Date.now() - d.t < 9000 && d.vw == innerWidth) {
      const z = layer(d.bg); z.fon.style.background = d.bg; In = { d, z, el: (d.items || []).map(i => put(z, i)), end() { z.remove(); In = api.in = null; } };
      setTimeout(() => { if (api.in) api.in.end(); }, 6500);   // страховка: слой не может остаться навсегда
    }
  } catch (_) {}
  // вернулись кнопкой браузера: страница из памяти, слой ухода убрать
  addEventListener('pageshow', e => { if (e.persisted) { document.querySelectorAll('.pz').forEach(z => z.remove()); document.querySelectorAll('[data-spryatan]').forEach(x => { x.style.visibility = ''; x.removeAttribute('data-spryatan'); }); api.idu = 0; } });
  const hide = el => { el.style.visibility = 'hidden'; el.setAttribute('data-spryatan', ''); }, show = el => { el.style.visibility = ''; el.removeAttribute('data-spryatan'); };

  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const rgb = c => { const m = c.match(/#([0-9a-f]{6})/i); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); };
  // фон страницы по её краю: у акварели бумага, у остальных ровный цвет
  const fon = (kind, c) => kind == 'akvarel' ? `rgb(${c}) url(${A}botanika/bumaga.webp) 0 0/640px` : `rgb(${c})`;
  const slovo = () => A + (mestoS().w * Math.min(devicePixelRatio, 2) > 1580 ? 'slovo/vspyshki.webp' : 'slovo/s/vspyshki.webp');
  const zaranee = h => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = h; document.head.append(l); };

  const api = { calm, in: In, idu: 0, box, rgb, fon, slovo, zaranee, layer, front, put, fly, flyTo, fade, go, plain, prime, paper, mestoW, mestoS, mid, hide, show, io, out, soft, phone };
  return api;
})();

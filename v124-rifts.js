/* =====================================================================
   МГИАГ 1.22 — «РАЗЛОМЫ»
   • 5 маленьких разломов по всему городу: светящиеся трещины в земле, из них поднимаются искры,
     рядом гудит и экран «моргает». Найденные запоминаются (S.rifts). Нашёл все 5 — город что-то шепчет.
   • Маленькие странности: висящая в воздухе резиновая уточка, дверь посреди двора, телевизор с помехами,
     табличка «НЕ ЧИТАЙ ЭТУ ТАБЛИЧКУ», следы, обрывающиеся в никуда, кусок воды с рыбкой, пальма в нашем климате,
     фонарь вверх ногами. Каждая — с маленькой реакцией при первом знакомстве (S.odd).
   • МГИАГ 2: кнопка на главном экране. Вход ТОЛЬКО по коду доступа (в коде игры хранится лишь хеш кода).
     После верного кода МГИАГ 2 открывается поверх МГИАГ (файл mgiag2.html), кнопка «✕» возвращает назад.
   ===================================================================== */
(function () {
  'use strict';
  var PI = Math.PI;
  var RF = window.MG_RIFTS = { rifts: [], odd: [], built: false };
  function sv() { try { saveGame(); } catch (e) { } }
  function st() { S.rifts = S.rifts || []; S.odd = S.odd || []; return S; }
  function snd(f, d, type, vol, slide) { try { tone(f, d, type, vol, slide); } catch (e) { } }

  /* ---------------- МГИАГ 2: вход по коду ---------------- */
  // хеш (FNV-1a) нормализованного кода: только буквы и цифры, верхний регистр, Ё→Е
  function norm(s) { return String(s || '').toUpperCase().replace(/Ё/g, 'Е').replace(/[^0-9A-ZА-Я]/g, ''); }
  function fnv(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var CODE_HASH = 1734515683;
  function css() {
    var st_ = document.createElement('style'); st_.textContent =
      '#mg2btn{background:linear-gradient(135deg,#ff5ab4,#ffb02e 55%,#2fd1c6)!important;color:#1d1029!important}' +
      '#mg2gate{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;background:rgba(8,6,18,.82);backdrop-filter:blur(4px)}#mg2gate.hidden{display:none}' +
      '#mg2gate .bx{width:min(360px,90vw);background:#17131f;border:3px solid #fff;border-radius:18px;padding:18px;color:#fff;font-family:inherit;text-align:center;box-shadow:0 8px 0 rgba(0,0,0,.45)}' +
      '#mg2gate h2{margin:0 0 6px;font-size:24px}#mg2gate p{margin:0 0 12px;opacity:.8;font-size:14px}' +
      '#mg2gate input{width:100%;box-sizing:border-box;font:900 22px monospace;letter-spacing:4px;text-align:center;padding:10px;border-radius:12px;border:2px solid #fff;background:#0b0912;color:#ffd27a;text-transform:uppercase}' +
      '#mg2gate .row{display:flex;gap:8px;margin-top:12px}#mg2gate button{flex:1;font-weight:900;font-size:17px;border:3px solid #fff;border-radius:14px;padding:10px;background:#f2a922;color:#1d2129}#mg2gate button.alt{background:transparent;color:#fff}' +
      '#mg2gate .err{color:#ff7a7a;min-height:20px;margin-top:8px;font-weight:700}#mg2gate.shake .bx{animation:mg2sh .35s}@keyframes mg2sh{20%,60%{transform:translateX(-9px)}40%,80%{transform:translateX(9px)}}' +
      '#mg2frame{position:fixed;inset:0;z-index:99995;background:#000}#mg2frame.hidden{display:none}#mg2frame iframe{width:100%;height:100%;border:0;display:block}' +
      '#mg2frame .x{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:99996;font-weight:900;font-size:13px;border:2px solid #fff;border-radius:12px;padding:5px 10px;background:rgba(0,0,0,.55);color:#fff;opacity:.55}#mg2frame .x:hover{opacity:1}' +
      '.mgGlitch{animation:mgGl .5s steps(2) 1}@keyframes mgGl{0%{filter:hue-rotate(0) saturate(1)}25%{filter:hue-rotate(120deg) saturate(2.5) contrast(1.3);transform:translateX(3px)}50%{filter:hue-rotate(260deg) invert(.15);transform:translateX(-4px)}100%{filter:none;transform:none}}';
    document.head.appendChild(st_);
  }
  function gateUI() {
    if (document.getElementById('mg2gate')) return;
    var g = document.createElement('div'); g.id = 'mg2gate'; g.className = 'hidden';
    g.innerHTML = '<div class="bx"><h2>🌴 МГИАГ 2</h2><p>Вход только по коду доступа.</p><input id="mg2code" maxlength="20" autocomplete="off" spellcheck="false" placeholder="••••••"><div class="err" id="mg2err"></div><div class="row"><button class="alt" id="mg2no">Назад</button><button id="mg2go">Войти</button></div></div>';
    document.body.appendChild(g);
    var f = document.createElement('div'); f.id = 'mg2frame'; f.className = 'hidden'; f.innerHTML = '<button class="x" id="mg2x">✕ вернуться в МГИАГ</button>'; document.body.appendChild(f);
    var inp = document.getElementById('mg2code'), err = document.getElementById('mg2err'), tries = 0, lockUntil = 0;
    function close() { g.classList.add('hidden'); inp.value = ''; err.textContent = ''; }
    function tryCode() {
      if (Date.now() < lockUntil) { err.textContent = 'Подожди ' + Math.ceil((lockUntil - Date.now()) / 1000) + ' с…'; return; }
      if (fnv(norm(inp.value)) === CODE_HASH) { close(); open2(); return; }
      tries++; err.textContent = tries >= 3 ? 'Неверный код. Подожди 10 секунд.' : 'Неверный код'; if (tries >= 3) { lockUntil = Date.now() + 10000; tries = 0; }
      g.classList.remove('shake'); void g.offsetWidth; g.classList.add('shake'); snd(190, .28, 'sawtooth', .07, 90); inp.select();
    }
    document.getElementById('mg2go').onclick = tryCode; document.getElementById('mg2no').onclick = close;
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') tryCode(); if (e.key === 'Escape') close(); });
    document.getElementById('mg2x').onclick = close2;
  }
  RF.openGate = function () { gateUI(); var g = document.getElementById('mg2gate'); g.classList.remove('hidden'); setTimeout(function () { document.getElementById('mg2code').focus(); }, 50); };
  // пока открыт МГИАГ 2, МГИАГ 1 полностью стоит: все кадры (requestAnimationFrame) откладываются, канвас прячется — не тратит видеокарту
  var rafO = window.requestAnimationFrame.bind(window), held = [];
  window.requestAnimationFrame = function (cb) { if (RF.mg2open) { held.push(cb); return 0; } return rafO(cb); };
  function freeze1(on) { var cs = document.querySelectorAll('body > canvas, #game canvas, canvas#c, canvas#gl'); for (var i = 0; i < cs.length; i++) cs[i].style.visibility = on ? 'hidden' : ''; if (!on) { var h = held; held = []; for (var j = 0; j < h.length; j++) rafO(h[j]); } }
  function open2() {
    var f = document.getElementById('mg2frame'); var fr = document.createElement('iframe');
    fr.setAttribute('allow', 'autoplay; fullscreen; gamepad; pointer-lock'); fr.setAttribute('allowfullscreen', ''); fr.src = 'mgiag2.html';
    f.appendChild(fr); f.classList.remove('hidden'); RF.mg2open = true; freeze1(true);
    try { if (window.AC && AC.suspend) AC.suspend(); } catch (e) { }
    try { document.exitPointerLock && document.exitPointerLock(); } catch (e) { }
  }
  function close2() {
    var f = document.getElementById('mg2frame'); var fr = f.querySelector('iframe'); if (fr) fr.remove(); f.classList.add('hidden'); RF.mg2open = false; freeze1(false);
    try { if (window.AC && AC.resume) AC.resume(); } catch (e) { }
  }
  // главное меню (#menu перерисовывается): кнопка «МГИАГ 2» под «Настройками» только на первом экране
  function mkBtn(cls, css_) { var b = document.createElement('button'); b.id = 'mg2btn'; if (cls) b.className = cls; if (css_) b.style.cssText = css_; b.textContent = '🌴 МГИАГ 2'; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); RF.openGate(); }; return b; }
  var lateT = 0;
  function titleButton() {
    var menu = document.getElementById('menu'); if (!menu || menu.querySelector('#mg2btn')) return;
    var first = menu.querySelector('button'); if (!first || !/Играть/.test(first.textContent)) return;
    var set = menu.querySelector('[data-mg-set-btn]'), css_ = 'width:100%;font-size:18px;padding:14px 16px;text-align:left';
    if (set) { set.insertAdjacentElement('afterend', mkBtn('', css_)); return; }
    // «Настройки» не появились (другая сборка меню) — всё равно добавляем, но чуть позже, чтобы не мешать им
    clearTimeout(lateT); lateT = setTimeout(function () { var m = document.getElementById('menu'); if (!m || m.querySelector('#mg2btn')) return; var f = m.querySelector('button'); if (!f || !/Играть/.test(f.textContent)) return; var bs = m.querySelectorAll('button'); bs[bs.length - 1].insertAdjacentElement('afterend', mkBtn('', css_)); }, 900);
  }
  var mo = null;
  function bootMenu() { var m = document.getElementById('menu'); if (m) { if (!mo) { mo = new MutationObserver(function () { try { titleButton(); } catch (e) { } }); mo.observe(m, { childList: true }); } titleButton(); } else setTimeout(bootMenu, 250); }
  // второй вход: Телефон → Настройки → «🌴 МГИАГ 2»
  function hookPhone() {
    if (typeof renderPhone !== 'function') return false; if (renderPhone.__mg2) return true;
    var prev = renderPhone;
    var w = function () { prev.apply(this, arguments); try { if (typeof phoneApp === 'undefined' || phoneApp !== 'settings') return; var bd = document.getElementById('sheetBody'); if (!bd || bd.querySelector('[data-mg2]')) return;
      var b = document.createElement('button'); b.setAttribute('data-mg2', '1'); b.className = 'pbtn'; b.style.cssText = 'width:100%;text-align:left;padding:12px 14px;margin:8px 0;background:linear-gradient(135deg,#ff5ab4,#ffb02e 55%,#2fd1c6);color:#1d1029;font-weight:900';
      b.innerHTML = '🌴 МГИАГ 2<br><small>вход только по коду</small>'; b.onclick = function () { if (typeof closeModal === 'function') try { closeModal(); } catch (e) { } RF.openGate(); }; bd.appendChild(b); } catch (e) { console.error('[MG2 phone]', e); } };
    for (var k in prev) if (Object.prototype.hasOwnProperty.call(prev, k)) w[k] = prev[k];
    w.__mg2 = true; window.renderPhone = renderPhone = w; return true;
  }
  var pv = setInterval(function () { try { if (hookPhone()) clearInterval(pv); } catch (e) { clearInterval(pv); } }, 500);
  bootMenu();

  /* ---------------- разломы ---------------- */
  var RIFT_TXT = [
    'Земля здесь треснула. Изнутри тепло и пахнет… морем? Здесь же нет моря.',
    'Из трещины доносится шум прибоя и чьё-то «пальмы, пальмы…»',
    'Ты заглядываешь в разлом. Оттуда на тебя заглядывает солнце. Другое солнце.',
    'Трещина гудит, как неоновая вывеска. Где-то далеко сигналит машина.',
    'В разломе на секунду мелькает огромный город. Восемь на восемь. Или показалось.'];
  function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function free(x, z, r) { try { for (var i = 0; i < cols.length; i++) { var c = cols[i]; if (c.on === false) continue; if (x > c.x0 - r && x < c.x1 + r && z > c.z0 - r && z < c.z1 + r) return false; } } catch (e) { } return true; }
  function gy(x, z) { try { return H(x, z); } catch (e) { return 0; } }
  function findSpot(R, a0, a1, r0, r1, used) {
    for (var k = 0; k < 400; k++) {
      var a = a0 + (a1 - a0) * R(), r = r0 + (r1 - r0) * R(); var x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (!free(x, z, 2.2)) continue; var rd = 99; try { rd = roadDist(x, z); } catch (e) { }
      if (rd < 3 || rd > 16) continue; if (used.some(function (u) { return Math.hypot(u.x - x, u.z - z) < 60; })) continue; return { x: x, z: z };
    }
    return null;
  }
  function riftMesh() {
    var g = new THREE.Group(); var R = rng((Math.random() * 1e9) | 0);
    var core = new THREE.MeshBasicMaterial({ color: 0x14001f }), glow = new THREE.MeshBasicMaterial({ color: 0xc04dff, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false });
    var x = -1.6, z = 0, segs = [];
    for (var i = 0; i < 7; i++) { var nx = x + .45 + R() * .2, nz = z + (R() - .5) * .7; var len = Math.hypot(nx - x, nz - z), ang = Math.atan2(nz - z, nx - x);
      var w = (i === 0 || i === 6) ? .08 : .14 + R() * .14;
      var b = new THREE.Mesh(new THREE.BoxGeometry(len + .05, .04, w), core); b.position.set((x + nx) / 2, .02, (z + nz) / 2); b.rotation.y = -ang; g.add(b);
      var gl = new THREE.Mesh(new THREE.PlaneGeometry(len + .2, w * 3.2), glow); gl.rotation.x = -PI / 2; gl.rotation.z = ang; gl.position.set((x + nx) / 2, .05, (z + nz) / 2); g.add(gl); segs.push(gl);
      if (R() < .5) { var bx = (x + nx) / 2, bz = (z + nz) / 2, ba = ang + (R() < .5 ? 1 : -1) * (.6 + R() * .5), bl = .3 + R() * .35; var br = new THREE.Mesh(new THREE.BoxGeometry(bl, .035, .05), core); br.position.set(bx + Math.cos(ba) * bl / 2, .02, bz + Math.sin(ba) * bl / 2); br.rotation.y = -ba; g.add(br); }
      x = nx; z = nz; }
    var sparks = []; var sm = new THREE.MeshBasicMaterial({ color: 0xe8b0ff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
    for (var j = 0; j < 9; j++) { var s = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .06), sm); s.userData = { ph: R() * 3, x: -1.3 + R() * 2.6, z: (R() - .5) * .5 }; g.add(s); sparks.push(s); }
    g.userData = { glow: glow, segs: segs, sparks: sparks, sm: sm }; return g;
  }

  /* ---------------- странности ---------------- */
  function canvasTex(w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); var t = new THREE.CanvasTexture(c); t.needsUpdate = true; return { t: t, c: c }; }
  function lam(c) { return new THREE.MeshLambertMaterial({ color: c }); }
  function box(g, w, h, d, c, x, y, z) { var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'number' ? lam(c) : c); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; }
  var ODD = [
    { id: 'duck', txt: '🦆 Резиновая уточка висит в воздухе. Просто висит. Никто не удивляется.', make: function () { var g = new THREE.Group(), y = lam(0xffd21f); var b = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 10), y); b.scale.set(1.2, .8, 1); g.add(b); var hd = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), y); hd.position.set(.26, .28, 0); g.add(hd); box(g, .16, .06, .14, 0xff7a1a, .48, .26, 0); box(g, .04, .04, .04, 0x111111, .34, .36, .1); box(g, .04, .04, .04, 0x111111, .34, .36, -.1); g.userData.float = 1.3; return g; } },
    { id: 'door', txt: '🚪 Дверь посреди двора. Без дома. Ты стучишь. «Тук-тук». Тишина. Потом изнутри: «Кто там?..»', make: function () { var g = new THREE.Group(); box(g, 1.3, 2.3, .14, 0xf2efe8, 0, 1.15, 0); box(g, 1.05, 2.1, .18, 0x7a4a2a, 0, 1.08, 0); box(g, .08, .08, .1, 0xd8b030, .38, 1.05, .12); box(g, .3, .04, .04, 0xd8b030, 0, 1.75, .11); return g; } },
    { id: 'tv', txt: '📺 Телевизор на тротуаре показывает помехи. Если долго смотреть, в помехах видна пальма.', make: function () { var g = new THREE.Group(); box(g, .9, .7, .6, 0x2a2a2c, 0, .35, 0); var T = canvasTex(64, 48, function () { }); RF.tvTex = T; var sc = new THREE.Mesh(new THREE.PlaneGeometry(.72, .52), new THREE.MeshBasicMaterial({ map: T.t })); sc.position.set(0, .37, .305); g.add(sc); box(g, .04, .3, .04, 0x888888, -.15, .85, 0).rotation.z = .4; box(g, .04, .3, .04, 0x888888, .15, .85, 0).rotation.z = -.4; return g; } },
    { id: 'sign', txt: '🪧 «НЕ ЧИТАЙ ЭТУ ТАБЛИЧКУ». Ну вот. Прочитал.', make: function () { var g = new THREE.Group(); box(g, .1, 1.6, .1, 0x8a8e94, 0, .8, 0); var T = canvasTex(256, 128, function (x, w, h) { x.fillStyle = '#f4f0e6'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c0281e'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#1a1a1a'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('НЕ ЧИТАЙ', w / 2, 52); x.fillText('ЭТУ ТАБЛИЧКУ', w / 2, 92); }); var p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), new THREE.MeshLambertMaterial({ map: T.t, side: THREE.DoubleSide })); p.position.set(0, 1.55, .06); g.add(p); return g; } },
    { id: 'steps', txt: '👣 Следы идут, идут… и обрываются. Как будто кто-то шагнул в другой город.', make: function () { var g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: 0x3a3226, transparent: true, opacity: .55, depthWrite: false }); for (var i = 0; i < 9; i++) { var f = new THREE.Mesh(new THREE.CircleGeometry(.12, 8), m); f.scale.set(1, 1.9, 1); f.rotation.x = -PI / 2; f.position.set((i % 2 ? .16 : -.16), .03, -i * .62); g.add(f); } return g; } },
    { id: 'water', txt: '🐟 Кусок воды висит в воздухе. Внутри плавает рыбка. Аквариум забыли, а воду — нет.', make: function () { var g = new THREE.Group(); var w = new THREE.Mesh(new THREE.BoxGeometry(1, .8, .8), new THREE.MeshLambertMaterial({ color: 0x4ab0e8, transparent: true, opacity: .45, depthWrite: false })); w.position.y = 1.4; g.add(w); var fish = box(g, .22, .1, .06, 0xff8a1a, 0, 1.4, 0); g.userData.fish = fish; return g; } },
    { id: 'palm', txt: '🌴 Пальма. Здесь. В нашем климате. На ней табличка: «Скоро. Флорида».', make: function () { var g = new THREE.Group(); var tr = lam(0x8a6a42); for (var i = 0; i < 7; i++) { var s = new THREE.Mesh(new THREE.CylinderGeometry(.13, .16, .62, 7), tr); s.position.set(i * .04, .31 + i * .6, 0); g.add(s); } var lf = lam(0x3f9a3a); for (var k = 0; k < 7; k++) { var a = k / 7 * PI * 2; var l = new THREE.Mesh(new THREE.BoxGeometry(1.7, .05, .35), lf); l.position.set(.28 + Math.cos(a) * .75, 4.2, Math.sin(a) * .75); l.rotation.y = -a; l.rotation.z = -.35; g.add(l); } return g; } },
    { id: 'lamp', txt: '💡 Фонарь растёт вверх ногами: лампа внизу, столб в небо. Светит в землю. Земле, наверное, приятно.', make: function () { var g = new THREE.Group(); box(g, .16, 4.4, .16, 0x3a3e44, 0, 2.6, 0); box(g, .5, .25, .5, 0x3a3e44, 0, .45, 0); var l = new THREE.Mesh(new THREE.BoxGeometry(.36, .12, .36), new THREE.MeshBasicMaterial({ color: 0xfff1b0 })); l.position.y = .28; g.add(l); return g; } },
  ];

  /* ---------------- постройка ---------------- */
  function build() {
    if (RF.built) return; RF.built = true; var R = rng(20261127); var used = [];
    // 5 разломов: центр и 4 стороны света
    var sect = [[0, PI * 2, 60, 200], [-PI * .75, -PI * .25, 280, 500], [-PI * .25, PI * .25, 280, 500], [PI * .25, PI * .75, 280, 500], [PI * .75, PI * 1.25, 280, 500]];
    sect.forEach(function (s, i) {
      var p = findSpot(R, s[0], s[1], s[2], s[3], used) || findSpot(R, 0, PI * 2, 80, 480, used); if (!p) return; used.push(p);
      var m = riftMesh(); m.position.set(p.x, gy(p.x, p.z) + .02, p.z); m.rotation.y = R() * PI; scene.add(m);
      RF.rifts.push({ i: i, x: p.x, z: p.z, m: m, txt: RIFT_TXT[i % RIFT_TXT.length] });
    });
    ODD.forEach(function (o, i) {
      var p = findSpot(R, R() * PI * 2, R() * PI * 2 + PI * 2, 70, 500, used) || findSpot(R, 0, PI * 2, 60, 520, used); if (!p) return; used.push(p);
      var m = o.make(); m.position.set(p.x, gy(p.x, p.z), p.z); m.rotation.y = R() * PI * 2; scene.add(m); RF.odd.push({ id: o.id, txt: o.txt, x: p.x, z: p.z, m: m, base: m.position.y });
    });
  }
  function glitch() { try { var c = document.getElementById('c'); c.classList.remove('mgGlitch'); void c.offsetWidth; c.classList.add('mgGlitch'); } catch (e) { } }
  var hum = 0;
  function tick(dt, t) {
    if (!RF.built) return; var inCity = (typeof area !== 'undefined' && area === 'city');
    for (var i = 0; i < RF.rifts.length; i++) {
      var r = RF.rifts[i], u = r.m.userData; r.m.visible = inCity; if (!inCity) continue;
      u.glow.opacity = .55 + .35 * Math.sin(t * 3 + i) + .1 * Math.sin(t * 17 + i * 3);
      u.sparks.forEach(function (s) { var k = ((t * .6 + s.userData.ph) % 1); s.position.set(s.userData.x, .05 + k * 1.8, s.userData.z + Math.sin(t * 2 + s.userData.ph) * .1); s.scale.setScalar(1 - k); });
      if (!started || typeof player === 'undefined') continue;
      var d = Math.hypot(player.pos.x - r.x, player.pos.z - r.z);
      if (d < 7 && (hum -= dt) <= 0) { hum = .9; snd(55 + Math.random() * 10, .5, 'sawtooth', .015 * (1 - d / 7), 50); }
      if (d < 2.6 && st().rifts.indexOf(r.i) < 0) {
        S.rifts.push(r.i); sv(); glitch(); snd(140, .6, 'sine', .08, 600); setTimeout(function () { snd(880, .4, 'triangle', .05, 220); }, 260);
        var n = S.rifts.length; toast('🌀 Разлом ' + n + '/5. ' + r.txt, 6000);
        if (n >= 5) setTimeout(function () { glitch(); snd(330, 1.2, 'sine', .09, 990); toast('🌴 Все пять разломов найдены. Где-то очень далеко шумит море. Главный экран… изменился?', 8000); }, 2500);
      }
    }
    for (var j = 0; j < RF.odd.length; j++) {
      var o = RF.odd[j]; o.m.visible = inCity; if (!inCity) continue;
      if (o.id === 'duck') { o.m.position.y = o.base + 1.3 + Math.sin(t * 1.3) * .15; o.m.rotation.y += dt * .5; }
      else if (o.id === 'water' && o.m.userData.fish) { var f = o.m.userData.fish; f.position.x = Math.sin(t * .9) * .3; f.position.z = Math.cos(t * .9) * .2; f.rotation.y = -t * .9; }
      else if (o.id === 'tv' && RF.tvTex && (Math.random() < .5)) { var c = RF.tvTex.c, x = c.getContext('2d'), id = x.createImageData(64, 48); for (var p = 0; p < id.data.length; p += 4) { var v = Math.random() * 255; id.data[p] = id.data[p + 1] = id.data[p + 2] = v; id.data[p + 3] = 255; } if (Math.random() < .03) { x.putImageData(id, 0, 0); x.fillStyle = '#3f9a3a'; x.fillRect(28, 8, 8, 30); x.fillRect(16, 6, 32, 6); } else x.putImageData(id, 0, 0); RF.tvTex.t.needsUpdate = true; }
      if (!started || typeof player === 'undefined') continue;
      var dd = Math.hypot(player.pos.x - o.x, player.pos.z - o.z);
      if (dd < 3.2 && st().odd.indexOf(o.id) < 0) { S.odd.push(o.id); sv(); toast(o.txt, 6000); if (o.id === 'door') { snd(180, .08, 'square', .08); setTimeout(function () { snd(180, .08, 'square', .08); }, 180); } else snd(660, .15, 'triangle', .05, 990); }
    }
  }
  var hooked = false;
  function install() {
    if (hooked || typeof worldReady === 'undefined' || !worldReady || typeof updEnv !== 'function' || typeof scene === 'undefined') return;
    hooked = true; build();
    var pe = updEnv, w = function (dt, t) { pe(dt, t); try { tick(dt, t); } catch (e) { console.error('[RIFTS tick]', e); } }; w.__mgGfx = pe.__mgGfx; w.__mgUltra = pe.__mgUltra; window.updEnv = updEnv = w;
  }
  css();
  var iv = setInterval(function () { try { install(); if (hooked) clearInterval(iv); } catch (e) { console.error('[RIFTS install]', e); clearInterval(iv); } }, 400);
})();

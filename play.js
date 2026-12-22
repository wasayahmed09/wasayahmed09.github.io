// play.js  tiny toys for wasay's site. No dependencies, ~nothing to download.
(() => {
  'use strict';
  const doc = document, root = doc.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const el = (tag, cls, html) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const css = (name) => getComputedStyle(root).getPropertyValue(name).trim();

  /* ---------- Theme (lights on, lights off) ---------- */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
  const themeListeners = [];
  function setTheme(next) {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    root.classList.add('theme-anim');
    setTimeout(() => root.classList.remove('theme-anim'), 450);
    themeListeners.forEach(f => f());
  }
  const toggleTheme = () => setTheme(isDark() ? 'light' : 'dark');
  sysDark.addEventListener && sysDark.addEventListener('change', () => themeListeners.forEach(f => f()));

  const SUN = '<svg viewBox="0 0 11 11" aria-hidden="true" class="ico-sun"><rect x="4" y="3" width="3" height="5"/><rect x="3" y="4" width="5" height="3"/><rect x="5" y="0" width="1" height="2"/><rect x="5" y="9" width="1" height="2"/><rect x="0" y="5" width="2" height="1"/><rect x="9" y="5" width="2" height="1"/><rect x="1" y="1" width="2" height="2"/><rect x="8" y="1" width="2" height="2"/><rect x="1" y="8" width="2" height="2"/><rect x="8" y="8" width="2" height="2"/></svg>';
  const MOON = '<svg viewBox="0 0 11 11" aria-hidden="true" class="ico-moon"><rect x="4" y="1" width="3" height="1"/><rect x="3" y="2" width="2" height="1"/><rect x="2" y="3" width="2" height="5"/><rect x="3" y="8" width="2" height="1"/><rect x="4" y="9" width="4" height="1"/><rect x="7" y="8" width="2" height="1"/><rect x="8" y="7" width="1" height="1"/><rect x="3" y="3" width="1" height="5"/></svg>';
  const themeBtn = el('button', 'theme-toggle', SUN + MOON);
  themeBtn.type = 'button';
  themeBtn.setAttribute('aria-label', 'Toggle dark mode');
  themeBtn.title = 'Lights (D)';
  themeBtn.addEventListener('click', toggleTheme);
  const navLinks = $('.nav-links');
  const subHeader = $('.subpage-header');
  const plainNav = $('.site-header nav');
  if (navLinks) navLinks.appendChild(themeBtn);
  else if (subHeader) subHeader.appendChild(themeBtn);
  else if (plainNav) plainNav.appendChild(themeBtn);

  /* ---------- Keyboard shortcuts ---------- */
  const backLink = $('.subpage-back');
  const keys = {
    h: { label: 'home', go: '/' },
    l: { label: 'learnings', go: 'learnings.html' },
    c: { label: 'content', go: 'content.html' },
    t: { label: 'travel', go: 'travel.html' },
    p: { label: 'people', go: 'people.html' },
  };
  if (navLinks) {
    $$('a', navLinks).forEach(a => {
      const k = a.textContent.trim()[0];
      if (keys[k]) a.insertAdjacentHTML('afterbegin', '<kbd class="key-hint" aria-hidden="true">' + k.toUpperCase() + '</kbd>');
    });
  }
  if (backLink) backLink.insertAdjacentHTML('beforeend', ' <kbd class="key-hint" aria-hidden="true">B</kbd>');

  const help = el('div', 'kb-help', '<div class="kb-card" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">' +
    '<p class="kb-title">Keyboard shortcuts</p><ul>' +
    '<li><kbd>H</kbd><span>home</span></li><li><kbd>L</kbd><span>learnings</span></li><li><kbd>C</kbd><span>content</span></li>' +
    '<li><kbd>T</kbd><span>travel</span></li><li><kbd>P</kbd><span>people</span></li><li><kbd>B</kbd><span>go back</span></li>' +
    '<li><kbd>D</kbd><span>lights on or off</span></li><li><kbd>&larr;</kbd><kbd>&rarr;</kbd><span>drive the car</span></li>' +
    '<li><kbd>?</kbd><span>this list</span></li></ul><p class="kb-foot">There might be one more. Old school gamers know.</p></div>');
  doc.body.appendChild(help);
  const openHelp = (v) => help.classList.toggle('open', v);
  help.addEventListener('click', (e) => { if (e.target === help) openHelp(false); });

  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|VIDEO|AUDIO)$/.test(t.tagName));
  doc.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || typing(e.target)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === 'Escape') return openHelp(false);
    if (k === '?') { e.preventDefault(); return openHelp(!help.classList.contains('open')); }
    if (k === 'd') return toggleTheme();
    if (k === 'b' && backLink) { location.href = backLink.getAttribute('href'); return; }
    if (keys[k] && !e.shiftKey) {
      const here = location.pathname.split('/').pop() || 'index.html';
      const dest = keys[k].go;
      if ((dest === '/' && (here === 'index.html' || here === '')) || dest === here) return pulse(doc.body);
      location.href = dest;
    }
  });
  function pulse(n) { if (reduce) return; n.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 260 }); }

  /* ---------- Greeting in five languages ---------- */
  const greet = $('.hero-greeting');
  if (greet) {
    const lines = ["Hi, i'm Wasay.", 'Hej, jag heter Wasay.', 'Salaam, main Wasay hoon.', 'Merhaba, ben Wasay.', 'Hai, saya Wasay.'];
    let i = 0, busy = false;
    greet.innerHTML = '<span class="greet-text">' + lines[0] + '</span><span class="caret" aria-hidden="true"></span><button type="button" class="wave" aria-label="Say hi in another language">&#x1F44B;</button>';
    const txt = $('.greet-text', greet), wave = $('.wave', greet);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    async function swap() {
      if (busy) return; busy = true;
      wave.classList.remove('waving'); void wave.offsetWidth; wave.classList.add('waving');
      i = (i + 1) % lines.length;
      const next = lines[i];
      if (reduce) { txt.textContent = next; busy = false; return; }
      greet.classList.add('is-typing');
      while (txt.textContent.length) { txt.textContent = txt.textContent.slice(0, -1); await sleep(18); }
      for (const ch of next) { txt.textContent += ch; await sleep(42); }
      greet.classList.remove('is-typing');
      busy = false;
    }
    wave.addEventListener('click', swap);
    if (!reduce) setTimeout(() => wave.classList.add('waving'), 700);
  }

  /* ---------- Places: local time on hover, flag confetti on tap ---------- */
  const TZ = { Sweden: 'Europe/Stockholm', USA: 'America/Los_Angeles', Singapore: 'Asia/Singapore', 'Hong Kong': 'Asia/Hong_Kong', 'Sri Lanka': 'Asia/Colombo', Saudi: 'Asia/Riyadh', Malaysia: 'Asia/Kuala_Lumpur', Turkey: 'Europe/Istanbul', Pakistan: 'Asia/Karachi' };
  const tags = $$('.place-tag');
  function stampTimes() {
    const now = new Date();
    tags.forEach(tag => {
      const key = Object.keys(TZ).find(k => tag.textContent.includes(k));
      if (!key) return;
      const t = new Intl.DateTimeFormat('en-US', { timeZone: TZ[key], hour: 'numeric', minute: '2-digit', hour12: true }).format(now).toLowerCase();
      tag.dataset.time = t + ' there';
    });
  }
  if (tags.length) {
    stampTimes(); setInterval(stampTimes, 30000);
    tags.forEach(tag => {
      tag.tabIndex = 0; tag.setAttribute('role', 'button');
      const flag = (tag.textContent.match(/\p{RI}\p{RI}/u) || [''])[0];
      const fire = () => { burst(tag, [flag, flag, flag, '\u2728']); tag.classList.remove('hop'); void tag.offsetWidth; tag.classList.add('hop'); };
      tag.addEventListener('click', fire);
      tag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire(); } });
    });
  }

  function burst(origin, glyphs, count) {
    if (reduce) return;
    const r = origin.getBoundingClientRect();
    const n = count || 9;
    for (let k = 0; k < n; k++) {
      const s = el('span', 'confetti', glyphs[k % glyphs.length]);
      s.style.left = (r.left + r.width / 2) + 'px';
      s.style.top = (r.top + r.height / 2) + 'px';
      doc.body.appendChild(s);
      const ang = (-Math.PI / 2) + (Math.random() - 0.5) * 2.2;
      const dist = 50 + Math.random() * 70;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1) rotate(' + (Math.random() * 80 - 40) + 'deg)', opacity: 1, offset: 0.55 },
        { transform: 'translate(calc(-50% + ' + dx * 1.15 + 'px), calc(-50% + ' + (dy + 70) + 'px)) scale(.9)', opacity: 0 }
      ], { duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  /* ---------- Dot grid that follows the cursor ---------- */
  if (finePointer && !reduce) {
    let raf = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; root.style.setProperty('--mx', mx + 'px'); root.style.setProperty('--my', my + 'px'); root.classList.add('spot'); });
    }, { passive: true });
    doc.addEventListener('pointerleave', () => root.classList.remove('spot'));
  }

  /* ---------- Reading progress ---------- */
  const bar = el('div', 'progress');
  doc.body.appendChild(bar);
  const onScroll = () => {
    const max = doc.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 200 ? Math.min(1, scrollY / max) : 0) + ')';
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- The road: a tiny EV you can drive ---------- */
  const CAR = '<svg viewBox="0 0 20 10" shape-rendering="crispEdges" aria-hidden="true">' +
    '<rect class="c-body" x="5" y="1" width="9" height="3"/><rect class="c-body" x="1" y="4" width="18" height="3"/>' +
    '<rect class="c-glass" x="6" y="2" width="3" height="2"/><rect class="c-glass" x="10" y="2" width="3" height="2"/>' +
    '<rect class="c-head" x="18" y="4" width="1" height="1"/><rect class="c-tail" x="1" y="4" width="1" height="1"/>' +
    '<rect class="c-bolt" x="10" y="4" width="1" height="1"/><rect class="c-bolt" x="9" y="5" width="2" height="1"/><rect class="c-bolt" x="9" y="6" width="1" height="1"/>' +
    '<g class="c-wheels"><rect x="3" y="6" width="3" height="3"/><rect x="13" y="6" width="3" height="3"/></g>' +
    '<rect class="c-hub" x="4" y="7" width="1" height="1"/><rect class="c-hub" x="14" y="7" width="1" height="1"/></svg>';
  const CHARGER = '<svg viewBox="0 0 9 15" shape-rendering="crispEdges" aria-hidden="true">' +
    '<rect class="ch-post" x="1" y="1" width="5" height="14"/><rect class="ch-screen" x="2" y="2" width="3" height="3"/>' +
    '<rect class="ch-post" x="6" y="6" width="2" height="1"/><rect class="ch-post" x="7" y="7" width="1" height="5"/></svg>';

  const main = $('main');
  if (main) {
    const road = el('section', 'road');
    road.setAttribute('aria-label', 'A tiny electric car you can drive');
    road.innerHTML = '<canvas class="road-sky" aria-hidden="true"></canvas>' +
      '<div class="road-charger">' + CHARGER + '</div>' +
      '<button type="button" class="ev" aria-label="Take the car for a spin"><span class="ev-bubble">beep beep</span>' + CAR + '</button>' +
      '<div class="road-line" aria-hidden="true"></div>' +
      '<p class="road-hud"><span class="batt" aria-hidden="true"><i></i></span><span class="batt-num mono">100%</span><span class="road-msg"></span></p>' +
      '<p class="road-sign">&copy; <span class="mono">' + new Date().getFullYear() + '</span> Wasay Ahmed<span class="road-sign-keys"> &middot; press <kbd>?</kbd> for shortcuts</span></p>';
    main.appendChild(road);
    initRoad(road);
  }

  function initRoad(road) {
    const canvas = $('.road-sky', road), ev = $('.ev', road), fill = $('.batt i', road), num = $('.batt-num', road), msg = $('.road-msg', road);
    const CAR_W = 60;
    let W = 0, H = 0, home = 0, x = 0, v = 0, battery = 100, mode = 'idle', wrapped = false, turbo = false, inView = false, raf = 0, last = 0;
    const held = { left: false, right: false };
    const say = (t) => { msg.textContent = t; };
    say(finePointer ? 'click the car, or drive it with \u2190 \u2192' : 'tap the car to take it for a spin');

    function layout() {
      const r = road.getBoundingClientRect();
      W = r.width; H = r.height;
      home = Math.max(16, Math.min(W * 0.08, 120)) + 34;
      if (mode === 'idle' && Math.abs(x - home) < 2 || !last) x = home;
      draw(); place();
      drawSky();
    }
    function place() { ev.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)' + (v < -0.5 ? ' scaleX(-1)' : ''); }
    function draw() {
      const b = Math.max(0, Math.min(100, battery));
      fill.style.width = b + '%';
      num.textContent = Math.round(b) + '%';
      road.classList.toggle('low', b < 25);
    }

    function drawSky() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      const h = H - 34; // sky sits above the road line
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(h * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = h + 'px';
      const off = doc.createElement('canvas'); off.width = W; off.height = h;
      const o = off.getContext('2d');
      o.fillStyle = o.strokeStyle = '#000';
      const g = h; // ground
      const s = Math.min(1, W / 900) * 0.55 + 0.45;
      const R = (px, py, w, hh) => o.fillRect(px, g - py - hh, w, hh);
      // Karachi, a dome with a minaret
      const kx = W * 0.2;
      o.beginPath(); o.arc(kx, g - 22 * s, 30 * s, Math.PI, 0); o.fill(); R(kx - 34 * s, 0, 68 * s, 22 * s);
      R(kx + 44 * s, 0, 7 * s, 92 * s); R(kx + 42 * s, 70 * s, 11 * s, 4 * s);
      o.beginPath(); o.moveTo(kx + 44 * s, g - 92 * s); o.lineTo(kx + 47.5 * s, g - 104 * s); o.lineTo(kx + 51 * s, g - 92 * s); o.fill();
      // a few towers in the middle
      const towers = [[0.34, 38], [0.375, 58], [0.405, 30], [0.44, 74], [0.47, 46]];
      towers.forEach(([fx, th], k) => { if (W < 600 && k % 2) return; R(W * fx, 0, 16 * s, th * s); });
      // the pyramid
      const px = W * 0.515;
      o.beginPath(); o.moveTo(px - 15 * s, g); o.lineTo(px, g - 112 * s); o.lineTo(px + 15 * s, g); o.fill();
      // a palm
      const pl = W * 0.585;
      o.lineWidth = 5; o.lineCap = 'round'; o.beginPath(); o.moveTo(pl, g); o.quadraticCurveTo(pl + 6 * s, g - 40 * s, pl + 2 * s, g - 78 * s); o.stroke();
      [[-30, 14], [-24, -2], [30, 14], [24, -2], [-6, -14], [8, -14]].forEach(([dx, dy]) => { o.beginPath(); o.moveTo(pl + 2 * s, g - 78 * s); o.quadraticCurveTo(pl + 2 * s + dx * 0.5 * s, g - 96 * s + dy * 0.3 * s, pl + 2 * s + dx * s, g - 72 * s + dy * s); o.stroke(); });
      // the bridge
      const b1 = W * 0.7, b2 = W * 0.86, deck = 26 * s, top = 112 * s;
      o.lineWidth = 2;
      [b1, b2].forEach(bx => { R(bx - 6 * s, 0, 4 * s, top); R(bx + 4 * s, 0, 4 * s, top); R(bx - 6 * s, top - 6 * s, 14 * s, 4 * s); R(bx - 6 * s, top * 0.6, 14 * s, 4 * s); });
      R(W * 0.62, deck, W * 0.36, 4 * s);
      o.beginPath(); o.moveTo(W * 0.62, g - deck); o.quadraticCurveTo((W * 0.62 + b1) / 2, g - deck - 10 * s, b1, g - top);
      o.quadraticCurveTo((b1 + b2) / 2, g - deck + 30 * s, b2, g - top);
      o.quadraticCurveTo((b2 + W * 0.98) / 2, g - deck - 10 * s, W * 0.98, g - deck); o.stroke();
      // sun or moon
      const mx = W * 0.43, my = Math.max(18, h - 150 * s);
      o.beginPath(); o.arc(mx, my, 12 * s, 0, Math.PI * 2); o.fill();
      if (isDark()) { o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(mx + 7 * s, my - 4 * s, 11 * s, 0, Math.PI * 2); o.fill(); o.globalCompositeOperation = 'source-over'; }
      // sample into dots
      const data = o.getImageData(0, 0, W, h).data;
      const c = canvas.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, h);
      const step = 4;
      const ink = css('--sky-dot') || '#999', star = css('--sky-star') || '#bbb';
      c.fillStyle = ink;
      for (let yy = 2; yy < h; yy += step) for (let xx = 2; xx < W; xx += step) {
        if (data[((yy | 0) * W + (xx | 0)) * 4 + 3] > 100) c.fillRect(xx - 1, yy - 1, 2.2, 2.2);
      }
      // scattered stars, seeded so they stay put
      c.fillStyle = star; let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let k = 0; k < Math.round(W / 40); k++) { const sx = rnd() * W, sy = rnd() * (h * 0.55); c.fillRect(Math.round(sx), Math.round(sy), 1.5, 1.5); }
    }
    themeListeners.push(drawSky);

    function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    function tick(now) {
      raf = 0;
      const dt = Math.min(48, now - last) / 16.67; last = now;
      const max = turbo ? 14 : 7;
      if (mode === 'lap') {
        if (!wrapped) { v = Math.min(max, v + 0.35 * dt); if (x > W + 10) { x = -CAR_W - 10; wrapped = true; } }
        else { const d = home - x; v = Math.max(0.6, Math.min(v, d * 0.06 + 0.6)); if (d <= 0.8) { x = home; v = 0; mode = 'idle'; turbo = false; road.classList.remove('turbo'); arrive(); } }
      } else if (mode === 'drive') {
        const a = (held.right ? 1 : 0) - (held.left ? 1 : 0);
        if (battery <= 0) { v *= 0.85; } else if (a) v = Math.max(-max, Math.min(max, v + a * 0.4 * dt)); else v *= Math.pow(0.88, dt);
        if (Math.abs(v) < 0.05 && !a) { v = 0; mode = 'idle'; arrive(); }
      } else if (mode === 'tow') {
        const d = home - x; x += d * 0.12 * dt; if (Math.abs(d) < 0.8) { x = home; mode = 'idle'; arrive(); }
      }
      if (mode !== 'tow') x += v * dt;
      if (mode === 'drive') { if (x < 0) { x = 0; v = 0; } if (x > W - CAR_W) { x = W - CAR_W; v = 0; } }
      if (mode === 'lap' || mode === 'drive') battery -= Math.abs(v) * dt * (turbo ? 0.06 : 0.035);
      if (battery <= 0 && mode === 'drive') { battery = 0; say('out of juice, tap the car to tow it home'); }
      const charging = mode === 'idle' && Math.abs(x - home) < 6 && battery < 100;
      if (charging) { battery = Math.min(100, battery + 0.45 * dt); if (battery >= 100) say('fully charged, go again'); }
      road.classList.toggle('charging', charging);
      road.classList.toggle('moving', Math.abs(v) > 0.3);
      draw(); place();
      if (mode !== 'idle' || charging) raf = requestAnimationFrame(tick);
    }
    function arrive() {
      if (Math.abs(x - home) < 6) say(battery < 100 ? 'charging\u2026' : 'fully charged, go again');
      else if (battery > 0) say(x > home ? 'parked. the charger is back to the left' : 'parked. the charger is just to the right');
      start();
    }

    function lap(fast) {
      if (mode === 'tow') return;
      if (battery <= 0) { mode = 'tow'; say('towing\u2026'); start(); return; }
      if (reduce) { battery = Math.max(0, battery - 15); say('took a lap. charging\u2026'); x = home; draw(); place(); road.classList.add('charging'); mode = 'idle'; start(); return; }
      if (battery < 15 && !fast) { say('battery is low, let it charge first'); ev.animate([{ transform: ev.style.transform + ' translateY(0)' }, { transform: ev.style.transform + ' translateY(-3px)' }, { transform: ev.style.transform }], { duration: 220 }); return; }
      mode = 'lap'; wrapped = false; turbo = !!fast; road.classList.toggle('turbo', turbo);
      say(turbo ? 'turbo mode \u26A1' : 'off we go');
      ev.classList.remove('honk'); void ev.offsetWidth; ev.classList.add('honk');
      start();
    }
    ev.addEventListener('click', () => lap(false));

    new IntersectionObserver(([en]) => { inView = en.isIntersecting; }).observe(road);
    doc.addEventListener('keydown', (e) => {
      if (!inView || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      if (mode === 'lap' || mode === 'tow') return;
      held[e.key === 'ArrowLeft' ? 'left' : 'right'] = true;
      if (battery <= 0) { say('out of juice, tap the car to tow it home'); return; }
      if (mode !== 'drive') say('vroom, quietly');
      mode = 'drive'; start();
    });
    doc.addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft') held.left = false; if (e.key === 'ArrowRight') held.right = false; });

    // Konami code, for the old school gamers
    const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let pos = 0;
    doc.addEventListener('keydown', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = k === code[pos] ? pos + 1 : (k === code[0] ? 1 : 0);
      if (pos === code.length) {
        pos = 0; battery = 100; draw();
        road.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        setTimeout(() => { burst(ev, ['\u26A1', '\uD83D\uDE97', '\u2728'], 16); mode = 'idle'; lap(true); }, reduce ? 0 : 450);
      }
    });

    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
    layout();
    road.__debug = () => ({ x, v, battery, mode, home, W });
  }

  /* ---------- A note for people who open devtools ---------- */
  try {
    console.log('%c  \u2584\u2588\u2588\u2588\u2588\u2588\u2584\n \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\n  \u25CF      \u25CF', 'color:#14a05a;font-family:monospace;line-height:1.1');
    console.log('Hey, curious one. Press ? on the page for shortcuts, or say hi at wasaiuahmed09@gmail.com');
  } catch (_) {}
})();

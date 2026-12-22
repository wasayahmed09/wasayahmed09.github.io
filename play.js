// play.js  small toys for wasay's site. Vanilla, no dependencies.
(() => {
  'use strict';
  const doc = document, root = doc.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const el = (tag, cls, html) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; };
  const cssVar = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const rand = (a, b) => a + Math.random() * (b - a);
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} }
  };
  const typing = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|VIDEO|AUDIO)$/.test(t.tagName));

  /* ---------- Tiny synth, only after you touch something ---------- */
  const Sound = (() => {
    let ctx = null, muted = store.get('wasay-muted', false);
    const subs = [];
    function ac() {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(freq, dur, o) {
      o = o || {};
      if (muted) return; const a = ac(); if (!a) return;
      const t = a.currentTime + (o.delay || 0);
      const osc = a.createOscillator(), g = a.createGain();
      osc.type = o.type || 'square';
      osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + o.slide), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(o.vol || 0.035, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g).connect(a.destination); osc.start(t); osc.stop(t + dur + 0.03);
    }
    function thump() {
      if (muted) return; const a = ac(); if (!a) return;
      const len = Math.floor(a.sampleRate * 0.12), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const s = a.createBufferSource(); s.buffer = buf;
      const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800;
      const g = a.createGain(); g.gain.value = 0.22;
      s.connect(f).connect(g).connect(a.destination); s.start();
      tone(110, 0.12, { type: 'sine', vol: 0.1, slide: -50 });
    }
    return {
      beep() { tone(660, 0.08); tone(880, 0.11, { delay: 0.11 }); },
      jump() { tone(320, 0.15, { type: 'triangle', vol: 0.05, slide: 480 }); },
      bolt() { tone(1046, 0.06, { vol: 0.025 }); tone(1568, 0.09, { vol: 0.025, delay: 0.06 }); },
      bonk() { tone(200, 0.32, { type: 'sawtooth', vol: 0.03, slide: -140 }); },
      fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, { vol: 0.03, delay: i * 0.1 })); },
      thump, tone,
      get muted() { return muted; },
      toggle() { muted = !muted; store.set('wasay-muted', muted); subs.forEach(f => f()); },
      on(f) { subs.push(f); }
    };
  })();

  /* ---------- Header tools, lights and an apple ---------- */
  const sysDark = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : sysDark.matches;
  const themeSubs = [];
  function setTheme(next) {
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (_) {}
    root.classList.add('theme-anim');
    setTimeout(() => root.classList.remove('theme-anim'), 450);
    themeSubs.forEach(f => f());
  }
  if (sysDark.addEventListener) sysDark.addEventListener('change', () => themeSubs.forEach(f => f()));

  const SUN = '<svg viewBox="0 0 11 11" aria-hidden="true" class="ico-sun"><rect x="4" y="3" width="3" height="5"/><rect x="3" y="4" width="5" height="3"/><rect x="5" y="0" width="1" height="2"/><rect x="5" y="9" width="1" height="2"/><rect x="0" y="5" width="2" height="1"/><rect x="9" y="5" width="2" height="1"/><rect x="1" y="1" width="2" height="2"/><rect x="8" y="1" width="2" height="2"/><rect x="1" y="8" width="2" height="2"/><rect x="8" y="8" width="2" height="2"/></svg>';
  const MOON = '<svg viewBox="0 0 11 11" aria-hidden="true" class="ico-moon"><rect x="4" y="1" width="3" height="1"/><rect x="3" y="2" width="2" height="1"/><rect x="2" y="3" width="2" height="5"/><rect x="3" y="8" width="2" height="1"/><rect x="4" y="9" width="4" height="1"/><rect x="7" y="8" width="2" height="1"/><rect x="8" y="7" width="1" height="1"/><rect x="3" y="3" width="1" height="5"/></svg>';
  const APPLE = '<svg viewBox="0 0 11 12" aria-hidden="true" shape-rendering="crispEdges"><rect class="ap-stem" x="5" y="0" width="1" height="3"/><rect class="ap-leaf" x="6" y="1" width="3" height="1"/><rect class="ap-leaf" x="6" y="2" width="2" height="1"/><rect class="ap-red" x="2" y="3" width="3" height="1"/><rect class="ap-red" x="6" y="3" width="3" height="1"/><rect class="ap-red" x="1" y="4" width="9" height="5"/><rect class="ap-red" x="2" y="9" width="7" height="1"/><rect class="ap-red" x="3" y="10" width="2" height="1"/><rect class="ap-red" x="6" y="10" width="2" height="1"/><rect class="ap-shine" x="3" y="5" width="1" height="2"/></svg>';

  const tools = el('div', 'header-tools');
  const appleBtn = el('button', 'tool-btn apple-btn', APPLE);
  appleBtn.type = 'button'; appleBtn.setAttribute('aria-label', 'Turn on gravity'); appleBtn.title = 'Gravity';
  const themeBtn = el('button', 'tool-btn theme-toggle', SUN + MOON);
  themeBtn.type = 'button'; themeBtn.setAttribute('aria-label', 'Toggle dark mode'); themeBtn.title = 'Lights';
  themeBtn.addEventListener('click', () => setTheme(isDark() ? 'light' : 'dark'));
  tools.append(appleBtn, themeBtn);
  const navLinks = $('.nav-links'), subHeader = $('.subpage-header'), plainNav = $('.site-header nav');
  if (navLinks) navLinks.after(tools); else if (subHeader) subHeader.appendChild(tools); else if (plainNav) plainNav.appendChild(tools);

  /* ---------- Greeting in five languages ---------- */
  const greet = $('.hero-greeting');
  if (greet) {
    const lines = ["Hi, i'm Wasay.", 'Hej, jag heter Wasay.', 'Salaam, main Wasay hoon.', 'Merhaba, ben Wasay.', 'Hai, saya Wasay.'];
    let i = 0, busy = false;
    greet.innerHTML = '<span class="greet-text">' + lines[0] + '</span><span class="caret" aria-hidden="true"></span><button type="button" class="wave" aria-label="Say hi in another language">&#x1F44B;</button>';
    const txt = $('.greet-text', greet), wave = $('.wave', greet);
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));
    wave.addEventListener('click', async () => {
      if (busy) return; busy = true;
      wave.classList.remove('waving'); void wave.offsetWidth; wave.classList.add('waving');
      i = (i + 1) % lines.length;
      if (reduce) { txt.textContent = lines[i]; busy = false; return; }
      greet.classList.add('is-typing');
      while (txt.textContent.length) { txt.textContent = txt.textContent.slice(0, -1); await sleep(16); }
      for (const ch of lines[i]) { txt.textContent += ch; await sleep(40); }
      greet.classList.remove('is-typing'); busy = false;
    });
    if (!reduce) setTimeout(() => wave.classList.add('waving'), 700);
  }

  /* ---------- Confetti ---------- */
  function burst(origin, glyphs, count, spread) {
    if (reduce) return;
    const r = origin.getBoundingClientRect();
    const n = count || 9;
    for (let k = 0; k < n; k++) {
      const s = el('span', 'confetti', glyphs[k % glyphs.length]);
      s.style.left = (r.left + r.width / 2) + 'px'; s.style.top = (r.top + r.height / 2) + 'px';
      doc.body.appendChild(s);
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * (spread || 2.2), dist = rand(50, 130);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      s.animate([
        { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(1) rotate(' + rand(-40, 40) + 'deg)', opacity: 1, offset: 0.55 },
        { transform: 'translate(calc(-50% + ' + dx * 1.15 + 'px), calc(-50% + ' + (dy + 80) + 'px)) scale(.9)', opacity: 0 }
      ], { duration: rand(900, 1400), easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => s.remove();
    }
  }

  window.__w = { Sound, burst };

  /* ---------- Passport stamps on places ---------- */
  const PLACES = [
    ['Sweden', 'Europe/Stockholm', 'ARN', 'Stockholm', 'Sweden', 'circle'],
    ['USA', 'America/Los_Angeles', 'SFO', 'San Francisco', 'United States', 'rect'],
    ['Singapore', 'Asia/Singapore', 'SIN', 'Singapore', 'Republic of Singapore', 'oct'],
    ['Hong Kong', 'Asia/Hong_Kong', 'HKG', 'Hong Kong', 'Hong Kong SAR', 'circle'],
    ['Sri Lanka', 'Asia/Colombo', 'CMB', 'Colombo', 'Sri Lanka', 'rect'],
    ['Saudi', 'Asia/Riyadh', 'JED', 'Jeddah', 'Saudi Arabia', 'oct'],
    ['Malaysia', 'Asia/Kuala_Lumpur', 'KUL', 'Kuala Lumpur', 'Malaysia', 'circle'],
    ['Turkey', 'Europe/Istanbul', 'IST', 'Istanbul', 'Turkey', 'rect'],
    ['Pakistan', 'Asia/Karachi', 'KHI', 'Karachi', 'Pakistan', 'oct']
  ].map((p, i) => ({ key: p[0], tz: p[1], code: p[2], city: p[3], country: p[4], shape: p[5], ink: i % 5 }));
  const WORDS = ['ARRIVED', 'ADMITTED', 'ENTRY', 'VISITED', 'WELCOME'];

  function stampSVG(p, idx) {
    const id = 'st' + idx + Math.floor(Math.random() * 1e6);
    const T = (x, y, size, txt, extra) => '<text x="' + x + '" y="' + y + '" font-size="' + size + '" text-anchor="middle" ' + (extra || '') + '>' + txt + '</text>';
    let body = '';
    const city = p.city.toUpperCase(), country = p.country.toUpperCase(), word = WORDS[idx % WORDS.length];
    if (p.shape === 'circle') {
      body = '<circle cx="60" cy="60" r="54" class="s-thick"/><circle cx="60" cy="60" r="47" class="s-thin"/>' +
        '<defs><path id="' + id + 't" d="M 24 60 A 36 36 0 0 1 96 60"/><path id="' + id + 'b" d="M 15 60 A 45 45 0 0 0 105 60"/></defs>' +
        '<text font-size="9.5" letter-spacing="1.6"><textPath href="#' + id + 't" startOffset="50%" text-anchor="middle">' + city + '</textPath></text>' +
        '<text font-size="8" letter-spacing="1.4"><textPath href="#' + id + 'b" startOffset="50%" text-anchor="middle">' + country + '</textPath></text>' +
        T(60, 70, 27, p.code, 'font-weight="700" letter-spacing="1"') + '<rect x="38" y="77" width="44" height="1.4" class="s-fill"/>' + T(60, 88, 7, word, 'letter-spacing="1.5"');
    } else if (p.shape === 'rect') {
      body = '<rect x="7" y="22" width="106" height="76" rx="9" class="s-thick"/><rect x="13" y="28" width="94" height="64" rx="5" class="s-thin"/>' +
        T(60, 42, 8, country, 'letter-spacing="1.6"') + T(60, 70, 28, p.code, 'font-weight="700" letter-spacing="2"') +
        '<rect x="22" y="76" width="76" height="1.2" class="s-fill"/>' + T(60, 86, 7.5, city + ' &#183; ' + word, 'letter-spacing="1.2"');
    } else {
      const poly = (r) => { const pts = []; for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; pts.push((60 + r * Math.cos(a)).toFixed(1) + ',' + (60 + r * Math.sin(a)).toFixed(1)); } return pts.join(' '); };
      body = '<polygon points="' + poly(55) + '" class="s-thick"/><polygon points="' + poly(48) + '" class="s-thin"/>' +
        T(60, 36, 7.5, word, 'letter-spacing="1.8"') + T(60, 68, 26, p.code, 'font-weight="700" letter-spacing="1"') +
        T(60, 82, 8, city, 'letter-spacing="1.3"') + T(60, 92, 6.5, country, 'letter-spacing="1.2"');
    }
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><g filter="url(#ink-rough)">' + body + '</g></svg>';
  }

  const tags = $$('.place-tag');
  const list = $('.places-list');
  if (tags.length && list) {
    doc.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="ink-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" result="n2"/><feColorMatrix in="n2" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.7 1.8" result="m"/><feComposite in="d" in2="m" operator="in"/></filter></svg>');
    const pass = el('div', 'passport');
    pass.innerHTML = '<p class="passport-hint">Tap a place to stamp it in your passport.</p>' +
      '<div class="passport-page"><div class="stamps"></div></div>' +
      '<p class="passport-meta"><span class="passport-count"><span class="mono">0</span> of <span class="mono">9</span> stamped</span><button type="button" class="passport-clear">start a fresh passport</button></p>';
    list.after(pass);
    const stampsEl = $('.stamps', pass), countEl = $('.passport-count .mono', pass), page = $('.passport-page', pass);
    let stamped = store.get('wasay-passport', []).filter(k => PLACES.some(p => p.key === k));

    const placeOf = (tag) => PLACES.find(p => tag.textContent.includes(p.key));
    function addStamp(p, animate) {
      const idx = PLACES.indexOf(p);
      const s = el('div', 'stamp', stampSVG(p, idx));
      s.dataset.key = p.key; s.dataset.ink = p.ink;
      s.style.setProperty('--r', rand(-13, 13).toFixed(1) + 'deg');
      s.style.setProperty('--y', rand(-6, 6).toFixed(1) + 'px');
      stampsEl.appendChild(s);
      if (animate && !reduce) {
        s.animate([
          { transform: 'translateY(var(--y)) rotate(var(--r)) scale(1.9)', opacity: 0 },
          { transform: 'translateY(var(--y)) rotate(var(--r)) scale(.92)', opacity: 1, offset: 0.55 },
          { transform: 'translateY(var(--y)) rotate(var(--r)) scale(1)', opacity: 1 }
        ], { duration: 380, easing: 'cubic-bezier(.5,0,.6,1)' });
        setTimeout(() => page.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], { duration: 160 }), 200);
      }
      return s;
    }
    function render() {
      const n = stamped.length;
      pass.classList.toggle('has-stamps', n > 0);
      countEl.textContent = n;
      pass.classList.toggle('complete', n === PLACES.length);
      tags.forEach(t => { const p = placeOf(t); t.classList.toggle('is-stamped', !!p && stamped.includes(p.key)); });
    }
    function complete(animate) {
      if ($('.stamp-final', pass)) return;
      const f = el('div', 'stamp-final', '<svg viewBox="0 0 260 90" aria-hidden="true"><g filter="url(#ink-rough)"><rect x="5" y="5" width="250" height="80" rx="10" class="s-thick"/><rect x="12" y="12" width="236" height="66" rx="6" class="s-thin"/><text x="130" y="48" font-size="25" font-weight="700" text-anchor="middle" letter-spacing="3">WELL TRAVELLED</text><text x="130" y="66" font-size="9" text-anchor="middle" letter-spacing="2.4">PASSPORT COMPLETE &#183; 9 OF 9</text></g></svg>');
      page.appendChild(f);
      if (animate && !reduce) {
        f.animate([{ transform: 'translate(-50%,-50%) rotate(-9deg) scale(2.4)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-9deg) scale(.94)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%,-50%) rotate(-9deg) scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.5,0,.6,1)' });
        setTimeout(() => { Sound.thump(); Sound.fanfare(); burst(page, PLACES.map(p => flagOf(p.key)).concat(['\u2728']), 22, 3); }, 300);
      }
    }
    const flagOf = (key) => { const t = tags.find(t => t.textContent.includes(key)); return t ? (t.textContent.match(/\p{RI}\p{RI}/u) || ['\u2728'])[0] : '\u2728'; };
    function stamp(tag) {
      const p = placeOf(tag); if (!p) return;
      tag.classList.remove('hop'); void tag.offsetWidth; tag.classList.add('hop');
      const existing = $('.stamp[data-key="' + p.key + '"]', stampsEl);
      if (existing) {
        Sound.thump();
        existing.animate([{ transform: 'translateY(var(--y)) rotate(var(--r)) scale(1)' }, { transform: 'translateY(var(--y)) rotate(calc(var(--r) + 6deg)) scale(1.08)' }, { transform: 'translateY(var(--y)) rotate(var(--r)) scale(1)' }], { duration: 300 });
        return;
      }
      stamped.push(p.key); store.set('wasay-passport', stamped);
      render();
      addStamp(p, true);
      setTimeout(() => Sound.thump(), reduce ? 0 : 200);
      if (stamped.length === PLACES.length) setTimeout(() => complete(true), 500);
    }
    stamped.forEach(k => addStamp(PLACES.find(p => p.key === k), false));
    render();
    if (stamped.length === PLACES.length) complete(false);
    $('.passport-clear', pass).addEventListener('click', () => {
      const all = $$('.stamp, .stamp-final', page);
      all.forEach((s, k) => { s.style.transition = 'opacity .25s ease ' + (k * 0.03) + 's, transform .25s ease ' + (k * 0.03) + 's'; s.style.opacity = '0'; });
      setTimeout(() => { all.forEach(s => s.remove()); stamped = []; store.set('wasay-passport', stamped); render(); }, 300 + all.length * 30);
    });

    function stampTimes() {
      const now = new Date();
      tags.forEach(tag => {
        const p = placeOf(tag); if (!p) return;
        tag.dataset.time = new Intl.DateTimeFormat('en-US', { timeZone: p.tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(now).toLowerCase() + ' there';
      });
    }
    stampTimes(); setInterval(stampTimes, 30000);
    tags.forEach(tag => {
      tag.tabIndex = 0; tag.setAttribute('role', 'button');
      tag.addEventListener('click', () => stamp(tag));
      tag.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); stamp(tag); } });
    });
  }

  /* ---------- Karachi to SF flight card on the location line ---------- */
  const loc = $('#location-widget');
  if (loc) {
    const toRad = (d) => d * Math.PI / 180;
    const hav = (a, b) => { const dLat = toRad(b[0] - a[0]), dLon = toRad(b[1] - a[1]); const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
    const km = Math.round(hav([37.7749, -122.4194], [24.8607, 67.0011]) / 10) * 10;
    const offsetOf = (tz, d) => (new Date(d.toLocaleString('en-US', { timeZone: tz })) - new Date(d.toLocaleString('en-US', { timeZone: 'UTC' }))) / 36e5;
    const arc = 'M 22 58 Q 120 -6 218 58';
    const card = el('div', 'flight-card');
    card.setAttribute('role', 'tooltip');
    card.innerHTML = '<svg viewBox="0 0 240 78" aria-hidden="true"><path d="' + arc + '" class="fc-arc"/>' +
      '<circle cx="22" cy="58" r="3.5" class="fc-dot"/><circle cx="218" cy="58" r="3.5" class="fc-dot home"/>' +
      '<text x="22" y="74" text-anchor="middle">SFO</text><text x="218" y="74" text-anchor="middle">KHI</text>' +
      '<g class="fc-plane"' + (reduce ? ' transform="translate(120,26)"' : '') + '><path d="M -6 -1 L 3 -1 L 6 0 L 3 1 L -6 1 Z M -1 -1 L -3 -5 L -1 -5 L 2 -1 Z M -1 1 L -3 5 L -1 5 L 2 1 Z M -6 -1 L -7 -3 L -5 -3 L -4 -1 Z"/>' +
      (reduce ? '' : '<animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto" path="' + arc + '" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1"/>') + '</g></svg>' +
      '<p class="fc-line"><span class="mono">' + km.toLocaleString('en-US') + '</span> km from home</p><p class="fc-sub"></p>';
    loc.appendChild(card);
    loc.tabIndex = 0; loc.setAttribute('aria-label', 'Currently in SF. Show how far home is');
    const fill = () => {
      const now = new Date();
      const diff = Math.round(offsetOf('Asia/Karachi', now) - offsetOf('America/Los_Angeles', now));
      const t = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit', hour12: true }).format(now).toLowerCase();
      $('.fc-sub', card).innerHTML = 'Karachi is <span class="mono">' + diff + '</span> hours ahead, it is <span class="mono">' + t.replace(/ (am|pm)/, '</span> $1') + ' there';
    };
    fill(); setInterval(fill, 30000);
    loc.addEventListener('click', (e) => { e.stopPropagation(); loc.classList.toggle('open'); });
    doc.addEventListener('click', () => loc.classList.remove('open'));
  }

  /* ---------- Gravity. The apple was a hint. ---------- */
  (function gravity() {
    const SEL = '.nav-name, .nav-links a, .location-widget, .last-updated, .hero-greeting, .hero h1, .hero-bio p, .places h2, .place-tag, .passport-hint, .passport-page, .passport-meta, .work h2, .learnings h2, .content-section h2, .people h2, .section-desc, .h-timeline-entry, .person-preview-link, .preview-more, .see-more-link, .footer-cta p, .email-link, .footer-links a, .subpage-back, .subpage-content h1, .person-entry, .trip-card, .trip-how, .content-entry, .essay-body p, .essay-body h2, .essay-body li, .photo-row figure, .travel-video, .cs-head, .reel-card, .video-entry, .theme-toggle, .apple-btn';
    const pill = el('button', 'g-reset', 'put everything back');
    pill.type = 'button';
    doc.body.appendChild(pill);
    let on = false, bodies = [], raf = 0, last = 0, drag = null;

    function start() {
      if (on) return; on = true;
      $$('.reveal-section').forEach(s => s.classList.add('revealed'));
      const vh = innerHeight, vw = innerWidth;
      let els = $$(SEL).filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > -vh * 0.3 && r.top < vh && r.width < vw * 0.98; });
      els = els.filter(e => !els.some(o => o !== e && o.contains(e))).slice(0, 80);
      els.forEach(e => { if (getComputedStyle(e).display === 'inline') { e.dataset.gInline = '1'; e.style.display = 'inline-block'; } });
      bodies = els.map(e => {
        const r = e.getBoundingClientRect();
        const x = r.left + scrollX, y = r.top + scrollY;
        e.classList.add('g-body');
        return { el: e, x0: x, y0: y, x, y, w: r.width, h: r.height, vx: rand(-2.5, 2.5), vy: rand(-4, -0.5), a: 0, va: rand(-1.5, 1.5), rest: rand(-6, 6), wait: e === appleBtn ? 0 : 10 + Math.random() * 26 };
      });
      root.classList.add('gravity-on');
      pill.classList.add('show');
      appleBtn.setAttribute('aria-label', 'Gravity is on');
      Sound.jump();
      last = performance.now(); raf = requestAnimationFrame(step);
    }
    function collide(a, b) {
      if (a.wait > 0 || b.wait > 0) return;
      const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x); if (ox <= 0) return;
      const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (oy <= 0) return;
      const ma = a === drag ? 1e9 : a.w * a.h + (a.ground ? 4e4 : 0), mb = b === drag ? 1e9 : b.w * b.h + (b.ground ? 4e4 : 0), M = ma + mb;
      if (oy < ox) {
        const up = a.y < b.y ? a : b, dn = up === a ? b : a, mu = up === a ? ma : mb, md = up === a ? mb : ma;
        up.y -= oy * md / M; dn.y += oy * mu / M;
        if (up.vy > dn.vy) { const v = (up.vy * mu + dn.vy * md) / M; if (up !== drag) up.vy = Math.max(-12, Math.min(12, v)); if (dn !== drag) dn.vy = Math.max(-12, Math.min(12, v)); }
        up.vx += (dn.vx - up.vx) * 0.25;
        if (dn.ground || dn === drag) up.ground = up.ground || dn.ground;
      } else {
        const l = a.x < b.x ? a : b, r = l === a ? b : a, ml = l === a ? ma : mb, mr = l === a ? mb : ma;
        l.x -= ox * mr / M; r.x += ox * ml / M;
        if (l.vx > r.vx) { const v = (l.vx * ml + r.vx * mr) / M; if (l !== drag) l.vx = Math.max(-14, Math.min(14, v - 0.3)); if (r !== drag) r.vx = Math.max(-14, Math.min(14, v + 0.3)); r.va += 0.6; l.va -= 0.6; }
      }
    }
    function step(now) {
      raf = 0; if (!on) return;
      const dt = Math.min(40, now - last) / 16.67; last = now;
      const floor = scrollY + innerHeight - 6, left = scrollX + 2, right = scrollX + innerWidth - 2;
      for (const b of bodies) {
        b.ground = false;
        if (b === drag) continue;
        if (b.wait > 0) { b.wait -= dt; continue; }
        b.vy += 0.6 * dt; b.vx *= Math.pow(0.995, dt);
        b.vx = Math.max(-45, Math.min(45, b.vx)); b.vy = Math.max(-45, Math.min(45, b.vy));
        b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
        if (b.y + b.h > floor) { b.y = floor - b.h; b.vy = b.vy > 3 ? -b.vy * 0.32 : 0; b.vx *= 0.82; b.ground = true; }
        if (b.x < left) { b.x = left; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x + b.w > right) { b.x = right - b.w; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.y < scrollY - 2000) b.y = scrollY - 2000;
      }
      for (let it = 0; it < 3; it++) for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) collide(bodies[i], bodies[j]);
      for (const b of bodies) {
        if (b.ground && b !== drag) { b.va *= 0.7; b.a += (b.rest - b.a) * 0.08; }
        const lim = Math.min(25, 900 / Math.max(40, b.w));
        b.a = Math.max(-lim, Math.min(lim, b.a));
        b.el.style.transform = 'translate(' + (b.x - b.x0).toFixed(1) + 'px,' + (b.y - b.y0).toFixed(1) + 'px) rotate(' + b.a.toFixed(2) + 'deg)';
      }
      raf = requestAnimationFrame(step);
    }
    function reset() {
      if (!on) return; on = false; drag = null;
      cancelAnimationFrame(raf); raf = 0;
      pill.classList.remove('show');
      root.classList.remove('gravity-on');
      appleBtn.setAttribute('aria-label', 'Turn on gravity');
      bodies.forEach((b, k) => { b.el.style.transitionDelay = (k * 8) + 'ms'; b.el.classList.add('g-back'); b.el.style.transform = ''; });
      const done = bodies; bodies = [];
      setTimeout(() => done.forEach(b => { b.el.classList.remove('g-body', 'g-back'); b.el.style.transitionDelay = ''; if (b.el.dataset.gInline) { b.el.style.display = ''; delete b.el.dataset.gInline; } }), 900 + done.length * 8);
    }
    let lastPt = null;
    doc.addEventListener('pointerdown', (e) => {
      if (!on) return;
      const t = e.target.closest('.g-body'); if (!t) return;
      const b = bodies.find(b => b.el === t); if (!b) return;
      e.preventDefault();
      drag = b; b.gx = e.pageX - b.x; b.gy = e.pageY - b.y; b.wait = 0;
      lastPt = { x: e.pageX, y: e.pageY, t: performance.now() };
      try { t.setPointerCapture(e.pointerId); } catch (_) {}
      t.classList.add('grabbing');
    });
    doc.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const nx = e.pageX - drag.gx, ny = e.pageY - drag.gy, now = performance.now();
      const dtm = Math.max(8, now - lastPt.t) / 16.67;
      drag.vx = (e.pageX - lastPt.x) / dtm; drag.vy = (e.pageY - lastPt.y) / dtm;
      drag.va = drag.vx * 0.4;
      drag.x = nx; drag.y = ny; lastPt = { x: e.pageX, y: e.pageY, t: now };
    });
    const release = () => { if (!drag) return; drag.el.classList.remove('grabbing'); drag.vx = Math.max(-45, Math.min(45, drag.vx)); drag.vy = Math.max(-45, Math.min(45, drag.vy)); drag = null; };
    doc.addEventListener('pointerup', release); doc.addEventListener('pointercancel', release);
    doc.addEventListener('click', (e) => { if (on && e.target.closest('.g-body')) { e.preventDefault(); e.stopPropagation(); } }, true);
    appleBtn.addEventListener('click', () => { if (!on) start(); });
    pill.addEventListener('click', reset);
    doc.addEventListener('keydown', (e) => { if (e.key === 'Escape') reset(); });
    window.__gravity = { start, reset, count: () => bodies.length, on: () => on };
  })();

  /* ---------- Dot grid that follows the cursor ---------- */
  if (finePointer && !reduce) {
    let raf = 0, mx = 0, my = 0;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; root.style.setProperty('--mx', mx + 'px'); root.style.setProperty('--my', my + 'px'); root.classList.add('spot'); });
    }, { passive: true });
    doc.addEventListener('pointerleave', () => root.classList.remove('spot'));
  }

  /* ---------- Reading progress ---------- */
  const bar = el('div', 'progress'); doc.body.appendChild(bar);
  const onScroll = () => { const max = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (max > 200 ? Math.min(1, scrollY / max) : 0) + ')'; };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- The road. Karachi to SF, one tiny EV, one tiny arcade ---------- */
  const main = $('main');
  if (main) {
    const road = el('section', 'road');
    road.setAttribute('aria-label', 'A tiny driving game');
    road.innerHTML = '<canvas class="road-canvas" aria-hidden="true"></canvas>' +
      '<button type="button" class="ev" aria-label="Take the car for a drive"></button>' +
      '<div class="road-hud"><span class="batt" aria-hidden="true"><i></i></span><span class="batt-num mono">100%</span>' +
      '<span class="odo"><span class="mono odo-km">0.00</span> km</span><span class="hud-bolts">&#x26A1;<span class="mono bolts-n">0</span></span>' +
      '<span class="road-msg" aria-live="polite"></span></div>' +
      '<div class="road-right"><button type="button" class="mute" aria-label="Sound"></button><span class="road-sign">&copy; <span class="mono">' + new Date().getFullYear() + '</span> Wasay Ahmed</span></div>';
    main.appendChild(road);
    initRoad(road);
  }

  function initRoad(road) {
    const cv = $('.road-canvas', road), ctx = cv.getContext('2d'), evBtn = $('.ev', road);
    const fillEl = $('.batt i', road), battNum = $('.batt-num', road), kmEl = $('.odo-km', road), boltsEl = $('.bolts-n', road), msg = $('.road-msg', road), muteBtn = $('.mute', road);
    const SPK = '<svg viewBox="0 0 12 11" shape-rendering="crispEdges" aria-hidden="true"><rect x="0" y="4" width="2" height="3"/><rect x="2" y="3" width="2" height="5"/><rect x="4" y="2" width="1" height="7"/><rect x="5" y="1" width="1" height="9"/>';
    const renderMute = () => {
      muteBtn.innerHTML = SPK + (Sound.muted ? '<rect x="8" y="3" width="1" height="1"/><rect x="11" y="3" width="1" height="1"/><rect x="9" y="4" width="2" height="1"/><rect x="9.5" y="5" width="1" height="1"/><rect x="9" y="6" width="2" height="1"/><rect x="8" y="7" width="1" height="1"/><rect x="11" y="7" width="1" height="1"/></svg>' : '<rect x="7" y="4" width="1" height="3"/><rect x="9" y="2" width="1" height="1"/><rect x="10" y="3" width="1" height="5"/><rect x="9" y="8" width="1" height="1"/></svg>');
      muteBtn.setAttribute('aria-label', Sound.muted ? 'Sound is off' : 'Sound is on');
      muteBtn.title = Sound.muted ? 'Sound off' : 'Sound on';
      muteBtn.classList.toggle('is-muted', Sound.muted);
    };
    renderMute(); Sound.on(renderMute);
    muteBtn.addEventListener('click', () => { Sound.toggle(); if (!Sound.muted) Sound.bolt(); });

    const S = 3; // car pixel size
    const CAR = [[5, 1, 9, 3, 'body'], [1, 4, 18, 3, 'body'], [6, 2, 3, 2, 'glass'], [10, 2, 3, 2, 'glass'], [18, 4, 1, 1, 'head'], [1, 4, 1, 1, 'tail'], [10, 4, 1, 1, 'white'], [9, 5, 2, 1, 'white'], [9, 6, 1, 1, 'white'], [3, 6, 3, 3, 'ink'], [13, 6, 3, 3, 'ink']];
    const CONE = ['...O...', '..OOO..', '..WWW..', '.OOOOO.', '.WWWWW.', 'OOOOOOO', 'KKKKKKK'];
    const BOLT = ['..YY', '.YY.', 'YYYY', '.YY.', 'YY..'];
    const CLOUD = ['....XXX.....', '..XXXXXXX...', '.XXXXXXXXXX.', 'XXXXXXXXXXXX'];
    const CLOUD2 = ['...XX....', '.XXXXXX..', 'XXXXXXXXX'];
    let W = 0, H = 0, dpr = 1, G = 0, sky = null, beacons = [], C = {};
    let state = 'idle', world = 0, speed = 0, carY = 0, vy = 0, battery = 100, bolts = 0, dist = 0, items = [], parts = [], nextSpawn = 0, t = 0, overT = 0, best = store.get('wasay-road-best', 0), flash = 0;
    let stars = [], clouds = [], shoot = null, nextShoot = 240, inView = false, raf = 0, last = 0;
    const charger = () => Math.max(18, Math.min(W * 0.08, 120));
    const carX = () => charger() + 36;
    const say = (s) => { if (msg.textContent !== s) msg.textContent = s; };
    const idleMsg = () => finePointer ? 'click the car or press space to drive' : 'tap the car to drive';

    function colors() {
      C = { ink: cssVar('--text'), bg: cssVar('--bg'), volt: cssVar('--volt'), glass: cssVar('--glass'), dot: cssVar('--sky-dot'), star: cssVar('--sky-star'), line: cssVar('--border-strong'), cloud: cssVar('--cloud'), tert: cssVar('--text-tertiary'), dark: isDark() };
    }
    function buildSky() {
      const h = G - 2, w = W;
      const off = doc.createElement('canvas'); off.width = w; off.height = h;
      const o = off.getContext('2d'); o.fillStyle = o.strokeStyle = '#000';
      const g = h, s = Math.min(1, W / 900) * 0.55 + 0.45;
      const R = (px, py, ww, hh) => o.fillRect(px, g - py - hh, ww, hh);
      const kx = W * 0.2;
      o.beginPath(); o.arc(kx, g - 22 * s, 30 * s, Math.PI, 0); o.fill(); R(kx - 34 * s, 0, 68 * s, 22 * s);
      R(kx + 44 * s, 0, 7 * s, 92 * s); R(kx + 42 * s, 70 * s, 11 * s, 4 * s);
      o.beginPath(); o.moveTo(kx + 44 * s, g - 92 * s); o.lineTo(kx + 47.5 * s, g - 106 * s); o.lineTo(kx + 51 * s, g - 92 * s); o.fill();
      [[0.34, 38], [0.375, 58], [0.405, 30], [0.44, 74], [0.47, 46]].forEach(([fx, th], k) => { if (W < 600 && k % 2) return; R(W * fx, 0, 16 * s, th * s); });
      const px = W * 0.515;
      o.beginPath(); o.moveTo(px - 15 * s, g); o.lineTo(px, g - 112 * s); o.lineTo(px + 15 * s, g); o.fill();
      const pl = W * 0.585;
      o.lineWidth = 5; o.lineCap = 'round';
      o.beginPath(); o.moveTo(pl, g); o.quadraticCurveTo(pl + 6 * s, g - 40 * s, pl + 2 * s, g - 78 * s); o.stroke();
      [[-30, 14], [-24, -2], [30, 14], [24, -2], [-6, -14], [8, -14]].forEach(([dx, dy]) => { o.beginPath(); o.moveTo(pl + 2 * s, g - 78 * s); o.quadraticCurveTo(pl + 2 * s + dx * 0.5 * s, g - 96 * s + dy * 0.3 * s, pl + 2 * s + dx * s, g - 72 * s + dy * s); o.stroke(); });
      const b1 = W * 0.7, b2 = W * 0.86, deck = 26 * s, top = 112 * s;
      o.lineWidth = 2;
      [b1, b2].forEach(bx => { R(bx - 6 * s, 0, 4 * s, top); R(bx + 4 * s, 0, 4 * s, top); R(bx - 6 * s, top - 6 * s, 14 * s, 4 * s); R(bx - 6 * s, top * 0.6, 14 * s, 4 * s); });
      beacons = [[b1 + 1 * s, g - top - 4], [b2 + 1 * s, g - top - 4]];
      R(W * 0.62, deck, W * 0.36, 4 * s);
      o.beginPath(); o.moveTo(W * 0.62, g - deck); o.quadraticCurveTo((W * 0.62 + b1) / 2, g - deck - 10 * s, b1, g - top);
      o.quadraticCurveTo((b1 + b2) / 2, g - deck + 30 * s, b2, g - top);
      o.quadraticCurveTo((b2 + W * 0.98) / 2, g - deck - 10 * s, W * 0.98, g - deck); o.stroke();
      const mx = W * 0.43, my = Math.max(20, h - 150 * s);
      o.beginPath(); o.arc(mx, my, 12 * s, 0, Math.PI * 2); o.fill();
      if (C.dark) { o.globalCompositeOperation = 'destination-out'; o.beginPath(); o.arc(mx + 7 * s, my - 4 * s, 11 * s, 0, Math.PI * 2); o.fill(); o.globalCompositeOperation = 'source-over'; }
      const data = o.getImageData(0, 0, w, h).data;
      sky = doc.createElement('canvas'); sky.width = Math.round(w * dpr); sky.height = Math.round(h * dpr);
      const c = sky.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = C.dot;
      for (let yy = 2; yy < h; yy += 4) for (let xx = 2; xx < w; xx += 4) if (data[((yy | 0) * w + (xx | 0)) * 4 + 3] > 100) c.fillRect(xx - 1, yy - 1, 2.2, 2.2);
      let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      stars = []; for (let k = 0; k < Math.round(W / 26); k++) stars.push({ x: rnd() * W, y: rnd() * h * 0.62, p: rnd() * 6.28, s: 0.02 + rnd() * 0.05, z: rnd() < 0.2 ? 2 : 1.4 });
      if (!clouds.length) clouds = [0, 1, 2, 3].map(k => ({ x: (k + 0.3 + Math.random() * 0.4) * W / 4, y: 12 + Math.random() * h * 0.32, v: 0.08 + Math.random() * 0.1, shape: k % 2 ? CLOUD2 : CLOUD }));
    }
    function layout() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = road.clientWidth; H = road.clientHeight; G = H - 36;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      colors(); buildSky();
      evBtn.style.left = carX() + 'px';
      draw();
    }
    themeSubs.push(() => { colors(); buildSky(); draw(); });

    function sprite(rows, x, y, px, map) {
      for (let r = 0; r < rows.length; r++) for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c]; if (ch === '.') continue;
        ctx.fillStyle = map[ch]; ctx.fillRect(Math.round(x + c * px), Math.round(y + r * px), Math.ceil(px), Math.ceil(px));
      }
    }
    function drawCar(x, bottom) {
      const y = bottom - 9 * S;
      const map = { body: C.volt, glass: C.glass, head: '#FFD25A', tail: '#FF6B5A', white: '#fff', ink: C.ink };
      for (const [px, py, w, h, k] of CAR) { ctx.fillStyle = map[k]; ctx.fillRect(Math.round(x + px * S), Math.round(y + py * S), w * S, h * S); }
      ctx.fillStyle = C.bg;
      const roll = state === 'play' || speed > 0.5 ? Math.floor(t / 3) % 2 : 0;
      ctx.fillRect(x + (4 + roll * 0) * S, y + (7 - roll) * S + (roll ? S : 0), S, S);
      ctx.fillRect(x + 14 * S, y + 7 * S, S, S);
    }
    function drawCharger(x) {
      const y = G - 13 * S;
      ctx.fillStyle = C.ink;
      ctx.fillRect(x, y, 5 * S, 13 * S); ctx.fillRect(x + 5 * S, y + 5 * S, 2 * S, S); ctx.fillRect(x + 6 * S, y + 6 * S, S, 4 * S);
      const charging = state === 'idle' && battery < 100;
      ctx.fillStyle = charging && Math.floor(t / 24) % 2 ? C.volt : (charging ? C.tert : C.line);
      if (!charging && battery >= 100) ctx.fillStyle = C.volt;
      ctx.fillRect(x + S, y + S, 3 * S, 3 * S);
    }

    function draw() {
      if (!W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // weather
      if (C.dark) {
        for (const s of stars) { ctx.globalAlpha = reduce ? 0.7 : 0.25 + 0.75 * Math.abs(Math.sin(t * s.s + s.p)); ctx.fillStyle = C.star; ctx.fillRect(s.x, s.y, s.z, s.z); }
        ctx.globalAlpha = 1;
        if (shoot) {
          const k = shoot.age / shoot.life, x = shoot.x - shoot.dx * shoot.age, y = shoot.y + shoot.dy * shoot.age;
          const gr = ctx.createLinearGradient(x, y, x + shoot.dx * 14, y - shoot.dy * 14);
          gr.addColorStop(0, 'rgba(255,255,255,' + (0.9 * (1 - k)) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = gr; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + shoot.dx * 14, y - shoot.dy * 14); ctx.stroke();
        }
      } else {
        ctx.fillStyle = C.cloud;
        for (const c of clouds) sprite(c.shape, c.x, c.y, 4, { X: C.cloud });
      }
      // skyline with a little parallax
      if (sky) {
        const off = ((world * 0.18) % W + W) % W;
        ctx.drawImage(sky, -off, 0, W, G - 2); if (off > 0) ctx.drawImage(sky, W - off, 0, W, G - 2);
        if (C.dark) {
          const on = reduce || Math.floor(t / 40) % 2 === 0;
          for (const [bx, by] of beacons) for (const shift of [-off, W - off]) {
            const x = bx + shift; if (x < -10 || x > W + 10) continue;
            ctx.fillStyle = on ? '#FF4D3D' : '#7a2a22';
            if (on) { ctx.shadowColor = '#FF4D3D'; ctx.shadowBlur = 10; }
            ctx.fillRect(x - 1.5, by - 1.5, 3, 3); ctx.shadowBlur = 0;
          }
        }
      }
      // road
      ctx.fillStyle = C.line;
      const dash = ((world % 18) + 18) % 18;
      for (let x = -dash; x < W; x += 18) ctx.fillRect(x, G, 10, 2);
      // charger
      const chx = charger() - world;
      if (chx > -40) drawCharger(chx);
      // items
      for (const it of items) {
        const sx = it.x - world; if (sx < -30 || sx > W + 30) continue;
        if (it.type === 'cone') sprite(CONE, sx, G - 14, 2, { O: '#F26B1D', W: '#FFF4E8', K: C.ink });
        else if (!it.got) { const bob = Math.sin(t * 0.12 + it.x) * 3; ctx.shadowColor = '#FFC83D'; ctx.shadowBlur = C.dark ? 10 : 0; sprite(BOLT, sx, G - it.h - 6 + bob, 2.5, { Y: '#FFC83D' }); ctx.shadowBlur = 0; }
      }
      // headlight
      const cx = carX(), bottom = G - carY;
      if (C.dark) {
        const hx = cx + 19 * S, hy = bottom - 5 * S + 1, len = 170;
        const gr = ctx.createLinearGradient(hx, 0, hx + len, 0);
        const fl = 0.3 + (reduce ? 0 : Math.sin(t * 0.3) * 0.02);
        gr.addColorStop(0, 'rgba(255,214,120,' + fl + ')'); gr.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(hx, hy - 2); ctx.lineTo(hx + len, hy - 26); ctx.lineTo(hx + len, G + 1 + carY * 0.2); ctx.lineTo(hx, hy + 3); ctx.closePath(); ctx.fill();
        const pool = ctx.createRadialGradient(hx + 70, G, 2, hx + 70, G, 70);
        pool.addColorStop(0, 'rgba(255,214,120,.22)'); pool.addColorStop(1, 'rgba(255,214,120,0)');
        ctx.fillStyle = pool; ctx.fillRect(hx, G - 30, 150, 34);
      }
      // shadow under a jumping car
      if (carY > 1) { ctx.fillStyle = C.line; ctx.globalAlpha = Math.max(0.15, 0.5 - carY / 150); ctx.fillRect(cx + 8, G - 1, 44 - carY / 6, 2); ctx.globalAlpha = 1; }
      if (flash > 0) { ctx.globalAlpha = Math.floor(flash / 4) % 2 ? 0.35 : 1; }
      drawCar(cx, bottom);
      ctx.globalAlpha = 1;
      for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, p.s, p.s); }
      ctx.globalAlpha = 1;
    }

    function hud() {
      const b = Math.max(0, Math.min(100, battery));
      fillEl.style.width = b + '%'; battNum.textContent = Math.round(b) + '%';
      road.classList.toggle('low', b < 25);
      kmEl.textContent = (dist / 1000).toFixed(2);
      boltsEl.textContent = bolts;
    }
    function spark(x, y, c, n, up) {
      for (let k = 0; k < n; k++) parts.push({ x, y, vx: rand(-2, 2), vy: rand(-3, up ? -0.5 : 0.5), life: 30, max: 30, s: rand(2, 3.5), c });
    }

    function startTrip() {
      if (state === 'play') return jump();
      if (battery < 30) { say('still charging, give it a second'); Sound.bonk(); return; }
      state = 'play'; world = 0; speed = 4.2; dist = 0; bolts = 0; items = []; carY = 0; vy = 0; flash = 0;
      nextSpawn = 380;
      road.classList.add('playing');
      say(finePointer ? 'space or click to jump, grab the bolts' : 'tap to jump, grab the bolts');
      Sound.beep(); hud(); loop();
    }
    function jump() {
      if (state !== 'play' || carY > 0.5) return;
      vy = 8.6; Sound.jump(); spark(carX() + 10, G - 2, C.line, 5, true);
    }
    function end(reason) {
      state = 'over'; overT = 0; flash = reason === 'bonk' ? 40 : 0;
      const km = dist / 1000;
      const isBest = km > best + 0.005;
      if (isBest) { best = km; store.set('wasay-road-best', best); }
      road.classList.remove('playing');
      Sound.bonk();
      say((reason === 'bonk' ? 'bonk. ' : 'out of juice. ') + km.toFixed(2) + ' km and ' + bolts + (bolts === 1 ? ' bolt' : ' bolts') + (isBest ? ', a new best' : ', best is ' + best.toFixed(2) + ' km'));
    }
    function goHome() {
      state = 'idle'; world = 0; items = []; speed = 0; carY = 0; vy = 0; dist = 0;
      cv.animate && !reduce && cv.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 350 });
      say(idleMsg()); hud();
    }

    function update(dt) {
      t += dt;
      if (C.dark && !reduce) {
        if (!shoot && (nextShoot -= dt) <= 0) shoot = { x: rand(W * 0.25, W), y: rand(4, G * 0.3), dx: rand(5, 8), dy: rand(1.5, 2.5), age: 0, life: 38 };
        if (shoot && (shoot.age += dt) > shoot.life) { shoot = null; nextShoot = rand(180, 480); }
      }
      if (!C.dark && !reduce) for (const c of clouds) { c.x += (c.v + speed * 0.06) * dt * (state === 'play' ? -1 : 1) * (state === 'play' ? 1 : 1); if (c.x > W + 10) c.x = -60; if (c.x < -70) c.x = W + 5; }
      if (state === 'play') {
        speed = Math.min(10, speed + 0.0035 * dt);
        world += speed * dt; dist += speed * dt;
        battery -= speed * dt * 0.0105;
        vy -= 0.5 * dt; carY += vy * dt;
        if (carY <= 0) { if (vy < -4) spark(carX() + 20, G - 2, C.line, 4, true); carY = 0; vy = 0; }
        if (world > nextSpawn) {
          const base = world + W + 30;
          const r = Math.random();
          if (r < 0.7) {
            items.push({ type: 'cone', x: base });
            if (dist > 2500 && Math.random() < 0.3) items.push({ type: 'cone', x: base + 16 });
            items.push({ type: 'bolt', x: base + rand(140, 200), h: rand(8, 22) });
            if (Math.random() < 0.5) items.push({ type: 'bolt', x: base + 7, h: 62 });
          } else {
            for (let k = 0; k < 3; k++) items.push({ type: 'bolt', x: base + k * 28, h: 14 + Math.sin(k / 2 * Math.PI) * 30 });
          }
          nextSpawn = world + rand(330, 560) * (0.8 + speed / 20);
        }
        const cx = carX(), top = G - carY - 8 * S, bot = G - carY;
        for (const it of items) {
          const sx = it.x - world;
          if (it.type === 'cone') {
            if (sx + 12 > cx + 6 && sx + 2 < cx + 54 && bot > G - 12) { spark(cx + 56, G - 10, '#F26B1D', 12, true); end('bonk'); break; }
          } else if (!it.got) {
            const by = G - it.h - 6 + 6;
            if (sx + 10 > cx + 2 && sx < cx + 58 && by + 8 > top && by - 6 < bot) {
              it.got = true; bolts++; battery = Math.min(100, battery + 16); Sound.bolt(); spark(sx + 5, by, '#FFC83D', 10, true);
            }
          }
        }
        items = items.filter(it => it.x - world > -40 && !(it.got && it.type === 'bolt'));
        if (battery <= 0 && state === 'play') { battery = 0; end('juice'); }
        if (Math.floor(t) % 3 === 0) hud();
      } else if (state === 'over') {
        speed *= Math.pow(0.9, dt); world += speed * dt; overT += dt;
        vy -= 0.5 * dt; carY = Math.max(0, carY + vy * dt); if (carY === 0) vy = 0;
        if (overT > 60 * 6) goHome();
      } else {
        if (battery < 100) { battery = Math.min(100, battery + 0.5 * dt); if (Math.floor(t) % 4 === 0) hud(); if (battery >= 100) { hud(); if (msg.textContent.indexOf('charging') === 0) say(idleMsg()); } }
      }
      if (flash > 0) flash -= dt;
      for (const p of parts) { p.x += p.vx * dt - (state === 'play' ? speed * dt * 0.5 : 0); p.y += p.vy * dt; p.vy += 0.15 * dt; p.life -= dt; }
      parts = parts.filter(p => p.life > 0);
    }
    function frame(now) {
      raf = 0;
      const dt = Math.min(50, now - last) / 16.67; last = now;
      update(dt); draw();
      const ambient = !reduce && now < ambientUntil;
      if (inView && (ambient || state !== 'idle' || battery < 100 || parts.length)) raf = requestAnimationFrame(frame);
    }
    let ambientUntil = 0;
    function wake() { ambientUntil = performance.now() + 7000; loop(); }
    road.addEventListener('pointermove', () => { if (inView) wake(); }, { passive: true });
    addEventListener('scroll', () => { if (inView && !raf) wake(); }, { passive: true });
    function loop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    evBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (state === 'over' && overT < 25) return; startTrip(); });
    evBtn.addEventListener('click', (e) => { if (e.detail === 0) startTrip(); });
    road.addEventListener('pointerdown', (e) => {
      if (e.target.closest('.mute, a, .ev')) return;
      if (state === 'play') { e.preventDefault(); jump(); }
    });
    doc.addEventListener('keydown', (e) => {
      if (!inView || typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== ' ' && e.key !== 'ArrowUp') return;
      const r = road.getBoundingClientRect();
      if (r.top > innerHeight - r.height * 0.6) return;
      e.preventDefault();
      if (state === 'over' && overT < 25) return;
      startTrip();
    });
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) wake(); }, { threshold: 0.05 }).observe(road);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 120); });
    say(idleMsg()); layout(); hud();
    road.__debug = () => ({ state, battery: Math.round(battery), dist: Math.round(dist), bolts, items: items.length, carY: Math.round(carY), best });
    road.__test = { start: startTrip, jump, end, home: goHome, setBattery: (b) => { battery = b; hud(); } };
  }

  try {
    console.log('%c  \u2584\u2588\u2588\u2588\u2588\u2588\u2584\n \u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\u2588\n  \u25CF      \u25CF', 'color:#14a05a;font-family:monospace;line-height:1.1');
    console.log('Hey, curious one. Try the apple in the header, or say hi at wasaiuahmed09@gmail.com');
  } catch (_) {}
})();

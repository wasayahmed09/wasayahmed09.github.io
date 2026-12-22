// eggs.js  small surprises on the inner pages. Each one wakes up only if its page has the right pieces.
(() => {
  'use strict';
  const doc = document, W = window.__w || {};
  const S = W.Sound || {}, snd = (k) => { try { S[k] && S[k](); } catch (_) {} };
  const tone = (f, d, o) => { try { S.tone && S.tone(f, d, o); } catch (_) {} };
  const burst = (o, g, n, s) => { try { W.burst && W.burst(o, g, n, s); } catch (_) {} };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const el = (t, c, h) => { const n = doc.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (t, a) => { const n = doc.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); return n; };
  const page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '');
  const fmt = (n) => n.toLocaleString('en-US');
  const KHI = [24.86, 67.0];
  const km = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(h))); };
  const bearing = (a, b) => { const r = Math.PI / 180, y = Math.sin((b[1] - a[1]) * r) * Math.cos(b[0] * r),
    x = Math.cos(a[0] * r) * Math.sin(b[0] * r) - Math.sin(a[0] * r) * Math.cos(b[0] * r) * Math.cos((b[1] - a[1]) * r);
    return (Math.atan2(y, x) / r + 360) % 360; };
  const dir = (d) => ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'][Math.round(d / 45) % 8];

  /* ---------- on agency, kick the doors open ---------- */
  const doors = $('.agency-doors svg');
  if (doors) {
    const shut = $$('.door-closed', doors);
    let opened = 0;
    shut.forEach((g, i) => {
      const r = $('rect', g); const x = +r.getAttribute('x'), y = +r.getAttribute('y');
      const swing = svgEl('g', { class: 'egg-swing' });
      while (g.firstChild) swing.appendChild(g.firstChild);
      g.appendChild(swing);
      const hit = svgEl('rect', { x: x - 8, y: y - 8, width: 86, height: 146, fill: 'transparent', 'pointer-events': 'all', class: 'egg-door-hit' });
      g.appendChild(hit);
      swing.style.transformOrigin = x + 'px ' + y + 'px';
      g.classList.add('egg-door'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', 'Kick this door open');
      const kick = () => {
        if (g.classList.contains('door-open')) return;
        const frame = svgEl('rect', { x, y, width: 70, height: 130, rx: 2, class: 'door-frame' });
        g.insertBefore(frame, swing);
        g.classList.remove('door-closed'); g.classList.add('door-open');
        hit.remove();
        swing.style.transform = 'rotate(' + (-26 - Math.random() * 12) + 'deg)';
        snd('thump'); burst(g, ['\u2726', '\u00b7', '\u2727'], 7, 1.6);
        if (++opened === shut.length) setTimeout(() => walk(x + 35, y + 130), 650);
      };
      g.addEventListener('click', kick);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kick(); } });
    });
    function walk(tx, ty) {
      const me = svgEl('g', { class: 'egg-walker' });
      me.innerHTML = '<circle cx="0" cy="-34" r="5"/><line x1="0" y1="-29" x2="0" y2="-12"/><line class="egg-arm" x1="0" y1="-24" x2="7" y2="-17"/><line class="egg-leg1" x1="0" y1="-12" x2="-5" y2="0"/><line class="egg-leg2" x1="0" y1="-12" x2="5" y2="0"/>';
      doors.appendChild(me);
      const cap = el('figcaption', 'egg-cap mono', 'no closed doors left. now go make one');
      doors.parentNode.appendChild(cap);
      const gx = tx || 300, gy = ty || 160;
      if (reduce) { me.style.transform = 'translate(' + gx + 'px,' + (gy - 12) + 'px) scale(.85)'; return; }
      const dur = Math.max(1800, Math.round((gx + 20) * 6.5));
      me.animate([
        { transform: 'translate(-20px,' + gy + 'px) scale(1)', opacity: 1, offset: 0 },
        { transform: 'translate(' + gx + 'px,' + gy + 'px) scale(1)', opacity: 1, offset: 0.72 },
        { transform: 'translate(' + gx + 'px,' + (gy - 10) + 'px) scale(.9)', opacity: 1, offset: 0.8 },
        { transform: 'translate(' + gx + 'px,' + (gy - 38) + 'px) scale(.62)', opacity: 0, offset: 1 }
      ], { duration: dur + 1100, easing: 'ease-in-out', fill: 'forwards' });
      snd('fanfare');
    }
  }

  /* ---------- i'm not a [blank] person ---------- */
  if (page === 'dont-be-caged') {
    const h1 = $('.subpage-content h1');
    if (h1 && h1.textContent.includes('[blank]')) {
      h1.innerHTML = h1.innerHTML.replace('[blank]', '<button class="egg-blank" type="button" aria-label="Fill in the blank">[blank]</button>');
      const b = $('.egg-blank', h1);
      const WORDS = ['morning', 'gym', 'math', 'dancing', 'public speaking', 'sales', 'cooking', 'running', 'writing', 'people', 'risk', 'karaoke'];
      let i = 0, busy = false;
      b.addEventListener('click', () => {
        if (busy) return; busy = true;
        const w = WORDS[i++ % WORDS.length];
        let t = b.textContent.replace('*', ''), steps = [];
        for (let k = t.length; k >= 0; k--) steps.push(t.slice(0, k));
        for (let k = 1; k <= w.length; k++) steps.push(w.slice(0, k));
        let s = 0;
        const go = () => { b.textContent = steps[s++]; if (s < steps.length) setTimeout(go, reduce ? 0 : 26); else { b.innerHTML = w + '<sup>*</sup>'; busy = false; tone(880, 0.05, { vol: 0.02 }); } };
        go();
        b.classList.add('filled');
      });
    }
    const svg = $('.sentence-graphic svg'), wall = svg && $('.row-closed .wall', svg);
    if (wall) {
      const row = $('.row-closed', svg), cap = $$('text.caption', svg)[0];
      const hit = svgEl('rect', { x: 90, y: 10, width: 350, height: 80, fill: 'transparent', class: 'egg-hit' });
      row.appendChild(hit);
      row.setAttribute('tabindex', '0'); row.setAttribute('role', 'button'); row.setAttribute('aria-label', 'Open the sentence');
      let done = false;
      const open = () => {
        if (done) return; done = true; row.classList.add('egg-opened');
        const top = svgEl('line', { class: 'wall egg-wtop', x1: 425, y1: 15, x2: 425, y2: 50 });
        const bot = svgEl('line', { class: 'wall egg-wbot', x1: 425, y1: 50, x2: 425, y2: 85 });
        wall.replaceWith(top); row.appendChild(bot);
        requestAnimationFrame(() => { top.style.transform = 'translateY(-14px)'; bot.style.transform = 'translateY(14px)'; });
        const dot = $('.period', row); dot.style.transition = 'opacity .4s'; dot.style.opacity = '0.4';
        [[405, 445], [455, 490], [500, 535]].forEach((p, k) => {
          const l = svgEl('line', { class: 'opening-word egg-grow', x1: p[0], y1: 50, x2: p[1], y2: 50 });
          l.style.animationDelay = (0.25 + k * 0.18) + 's'; row.appendChild(l);
        });
        const ast = svgEl('g', { class: 'egg-ast' });
        ast.innerHTML = '<line class="asterisk" x1="0" y1="-6" x2="0" y2="6"/><line class="asterisk" x1="-5.2" y1="-3" x2="5.2" y2="3"/><line class="asterisk" x1="-5.2" y1="3" x2="5.2" y2="-3"/>';
        ast.setAttribute('transform', 'translate(550,42)'); row.appendChild(ast);
        if (cap) { const want = "i'm an introvert, but i could try*"; let k = cap.textContent.length - 1;
          cap.textContent = cap.textContent.slice(0, -1);
          const ty = () => { k++; cap.textContent = want.slice(0, k); if (k < want.length) setTimeout(ty, reduce ? 0 : 34); }; setTimeout(ty, 500); }
        snd('thump'); setTimeout(() => snd('bolt'), 900);
      };
      row.addEventListener('click', open);
      row.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    }
  }

  /* ---------- race the fast list ---------- */
  const DAYS = [[/^JavaScript/, 10], [/^Git\b/, 17], [/^Unix/, 21], [/^Amazon Prime/, 42], [/^The Spirit/, 60], [/^BankAmericard/, 90],
    [/^The Xerox/, 120, 1], [/^Apollo 8/, 134], [/^The P-80/, 143], [/^Marinship/, 197], [/^The Alaska/, 234], [/^The iPod/, 290, 1],
    [/^Moderna/, 3], [/^Disneyland/, 366], [/^The Empire/, 410], [/^Treasure Island/, 760, 1], [/^The Berlin/, 463], [/^The Pentagon/, 491],
    [/^The Eiffel/, 793], [/^The Boeing/, 930, 1], [/^The USS/, 1173], [/^The first New York/, 1717, 1], [/^The TGV/, 1975], [/^Shenzhen/, 365, 1]];
  if (page === 'fast' || page === 'sit-on-it') {
    const ul = page === 'fast' ? $('.essay-body ul') : $$('.essay-body ul').pop();
    const lanes = ul ? $$(':scope > li', ul).map(li => { const m = DAYS.find(d => d[0].test(li.textContent.trim())); return m && { li, d: m[1], about: m[2] }; }).filter(Boolean) : [];
    if (lanes.length > 3) {
      const intro = ul.previousElementSibling;
      const bar = el('div', 'egg-race');
      const btn = el('button', 'egg-pill mono', '\u25B6 race them');
      btn.type = 'button';
      const clock = el('span', 'egg-race-clock mono', '');
      bar.append(btn, clock); intro.after(bar);
      const max = Math.max.apply(null, lanes.map(l => l.d));
      let running = false;
      btn.addEventListener('click', () => {
        if (running) return; running = true; btn.disabled = true;
        lanes.forEach(l => { l.li.classList.add('egg-lane'); l.li.classList.remove('won', 'settled'); l.li.style.setProperty('--p', 0); const old = $('.egg-done', l.li); if (old) old.remove(); });
        ul.classList.add('racing');
        const T = reduce ? 1 : 6500, t0 = performance.now(); let first = true;
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / T), day = Math.round(Math.pow(k, 1.6) * max);
          clock.textContent = 'day ' + fmt(day);
          lanes.forEach(l => {
            l.li.style.setProperty('--p', Math.min(1, day / l.d));
            if (day >= l.d && !l.li.classList.contains('won')) {
              l.li.classList.add('won');
              l.li.appendChild(el('span', 'egg-done mono', (l.about ? '~' : '') + fmt(l.d) + 'd' + (first ? ' \u2605 first' : '')));
              if (first) burst(l.li, ['\u26A1', '\u2726'], 8); first = false;
              tone(520 + 900 * (1 - l.d / max), 0.05, { vol: 0.018 });
            }
          });
          if (k < 1) requestAnimationFrame(tick);
          else { running = false; btn.disabled = false; setTimeout(() => lanes.forEach(l => l.li.classList.add('settled')), 900); btn.innerHTML = '\u21BB again'; clock.textContent = 'all shipped by day ' + fmt(max) + '. what are you sitting on?'; }
        };
        requestAnimationFrame(tick);
      });
    }
  }

  /* ---------- how long you sit on it ---------- */
  if (page === 'sit-on-it' && !sessionStorage.getItem('egg-sat')) {
    let still = 0, shown = false, timer = null;
    const toast = el('div', 'egg-toast', '<span class="mono egg-sat">0s</span><span>sitting on it?</span><button type="button" class="egg-send">send it \u2197</button>');
    const tick = () => {
      still++;
      if (still >= 25 && !shown) { shown = true; doc.body.appendChild(toast); requestAnimationFrame(() => toast.classList.add('show')); snd('beep'); }
      if (shown) $('.egg-sat', toast).textContent = (still >= 60 ? Math.floor(still / 60) + 'm ' : '') + (still % 60) + 's';
    };
    timer = setInterval(tick, 1000);
    addEventListener('scroll', () => { if (!shown) still = 0; }, { passive: true });
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) still = Math.max(0, still - 1); });
    $('.egg-send', toast).addEventListener('click', () => {
      clearInterval(timer); sessionStorage.setItem('egg-sat', '1');
      const plane = el('span', 'egg-plane', '\u2708\uFE0E');
      const r = toast.getBoundingClientRect(); plane.style.left = r.right - 40 + 'px'; plane.style.top = r.top + 'px';
      doc.body.appendChild(plane); snd('jump');
      plane.animate([{ transform: 'translate(0,0) rotate(-20deg)', opacity: 1 }, { transform: 'translate(' + (innerWidth) + 'px,-' + (innerHeight * 0.7) + 'px) rotate(-30deg)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.5,0,.8,.6)' }).onfinish = () => plane.remove();
      $('span:nth-child(2)', toast).textContent = 'sent. feels better already';
      $('.egg-send', toast).remove();
      setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 400); }, 1800);
    });
  }

  /* ---------- learnings, honest read times ---------- */
  if (page === 'learnings') {
    const MIN = { 'agency.html': 3, 'dont-be-caged.html': 2, 'sit-on-it.html': 2 };
    $$('.person-entry h3 a').forEach(a => { const m = MIN[a.getAttribute('href')]; if (m) a.parentNode.appendChild(el('span', 'egg-read mono', m + ' min read')); });
  }

  /* ---------- trips, routes from Karachi and a lightbox ---------- */
  const TRIPS = { 'malaysia-may-2026': ['KUL', [2.75, 101.71]], 'saudi-arabia-jul-2026': ['JED', [21.68, 39.16]], 'turkey-oct-2026': ['IST', [41.26, 28.74]],
    'saudi-arabia-oct-2026': ['JED', [21.68, 39.16]], 'california-nov-2026': ['SFO', [37.62, -122.38]] };
  if (page === 'travel') {
    $$('.trip-card').forEach(c => {
      const m = (c.getAttribute('href') || '').match(/travel-(.+)\.html/), t = m && TRIPS[m[1]], img = $('img', c); if (!t || !img) return;
      const box = el('span', 'egg-pass');
      const d = km(KHI, t[1]);
      box.innerHTML = '<span class="mono">KHI</span><span class="egg-pass-line"><i>\u2708\uFE0E</i></span><span class="mono">' + t[0] + '</span><span class="egg-pass-km mono">' + fmt(d) + ' km ' + dir(bearing(KHI, t[1])) + '</span>';
      const fr = el('span', 'egg-frame'); img.replaceWith(fr); fr.append(img, box);
    });
  }
  const tripKey = page.replace(/^travel-/, '');
  const grid = TRIPS[tripKey] && $$('.photo-grid figure img');
  if (grid && grid.length) {
    const trip = TRIPS[tripKey], dist = km(KHI, trip[1]);
    let lb = null, i = 0, sx = 0;
    const build = () => {
      lb = el('div', 'egg-lb', '<button type="button" class="egg-lb-x" aria-label="Close">\u00D7</button><button type="button" class="egg-lb-p" aria-label="Previous">\u2190</button><figure><img alt=""><figcaption><span class="egg-lb-c"></span><span class="mono egg-lb-n"></span></figcaption></figure><button type="button" class="egg-lb-n2" aria-label="Next">\u2192</button><span class="egg-lb-route mono">KHI \u2192 ' + trip[0] + ' \u00B7 ' + fmt(dist) + ' km from home</span>');
      lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      doc.body.appendChild(lb);
      $('.egg-lb-x', lb).onclick = close; $('.egg-lb-p', lb).onclick = (e) => { e.stopPropagation(); show(i - 1); }; $('.egg-lb-n2', lb).onclick = (e) => { e.stopPropagation(); show(i + 1); };
      lb.addEventListener('click', (e) => { if (e.target === lb || e.target.tagName === 'FIGURE') close(); });
      lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
    };
    const show = (k) => {
      i = (k + grid.length) % grid.length; const src = grid[i];
      const im = $('img', lb); im.src = src.currentSrc || src.src; im.alt = src.alt;
      const fc = src.closest('figure').querySelector('figcaption');
      $('.egg-lb-c', lb).textContent = fc ? fc.textContent : src.alt;
      $('.egg-lb-n', lb).textContent = (i + 1) + ' / ' + grid.length;
      [i + 1, i - 1].forEach(j => { const p = grid[(j + grid.length) % grid.length]; const pre = new Image(); pre.src = p.currentSrc || p.src; });
    };
    const key = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); };
    function close() { lb.classList.remove('show'); doc.removeEventListener('keydown', key); doc.documentElement.classList.remove('egg-lock'); }
    grid.forEach((im, k) => {
      im.classList.add('egg-zoom');
      im.addEventListener('click', () => { if (!lb) build(); show(k); lb.classList.add('show'); doc.addEventListener('keydown', key); doc.documentElement.classList.add('egg-lock'); });
    });
  }
})();

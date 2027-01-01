/* app.js: fills the lists, runs the scroll story, animates the product screens, sends the form. */
import { CONTENT as C } from './content.js';
import { state as S } from './scene.js';

(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

  /* ---------- icons (own line set, 24px grid) ---------- */
  const I = {
    arrow: 'M5 12h14M13 6l6 6-6 6', up: 'M7 17 17 7M8 7h9v9', phone: 'M6 3h3l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z', menu: 'M4 7h16M4 12h16M4 17h16', plus: 'M12 5v14M5 12h14', check: 'm5 12 5 5 9-10', pin: 'M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11ZM12 12.5a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5Z', mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
    linkedin: 'M4 4h16v16H4zM8 11v5M8 8v.01M12 16v-5M12 13c0-3 4-3 4 0v3', chat: 'M4 5h16v11H10l-5 4v-4H4z', inbox: 'M4 13 6 5h12l2 8v6H4zM4 13h5l1 2h4l1-2h5', calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3 20c0-4 3-6 6-6s6 2 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3 2.700 3 5.500', star: 'm12 4 2.500 5.200 5.500.8-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.8z', send: 'M4 12 20 4l-5 16-3-7z',
    magnet: 'M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4M14 8h4', filter: 'M4 5h16l-6 8v6l-4-2v-4z', id: 'M3 5h18v14H3zM8.500 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM5.500 16c0-3 6-3 6 0M15 10h3M15 14h3', headset: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM19 19c0 2-3 2-6 2', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6', share: 'M6 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM18 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM18 21a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM8 11l8-4M8 13l8 4', pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', chart: 'M4 20h16M7 16v-5M12 16V6M17 16v-8', camera: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', browser: 'M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01', pipeline: 'M3 5h5v14H3zM10 5h5v9h-5zM17 5h4v5h-4z', book: 'M4 5c4-1 6 0 8 2 2-2 4-3 8-2v13c-4-1-6 0-8 2-2-2-4-3-8-2zM12 7v13', file: 'M6 3h8l4 4v14H6zM14 3v4h4', play: 'M8 5v14l11-7z',
    tooth: 'M7 4c-3 0-4 3-3 6s2 4 2.500 7 1 4 2 4 1-5 3.500-5 2.500 5 3.500 5 1.500-1 2-4 1.500-4 2.500-7-0-6-3-6c-2 0-3 1-5 1S9 4 7 4Z', scissors: 'M6 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM6 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5ZM8 8l12 9M8 16 20 7', dumbbell: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', building: 'M5 21V4h9v17M14 9h5v12M3 21h18M8 8h3M8 12h3M8 16h3', cloche: 'M4 16a8 8 0 0 1 16 0zM3 19h18M12 8V5', plane: 'M3 13l18-9-6 17-4-6zM11 15l10-11', cap: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6',
  };
  const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n] || I.check}"/></svg>`;
  $$('i[data-i]').forEach(e => { e.outerHTML = icon(e.dataset.i); });

  /* ---------- lists ---------- */
  $('#heroIndex').innerHTML = [['#answer', 'Answer'], ['#services', 'Services'], ['#acquire', 'Acquire'], ['#industries', 'Industries'], ['#create', 'Create'], ['#work', 'Work'], ['#know', 'Know'], ['#contact', 'Contact']].map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('');
  /* header: every word opens its own section, and the dropdowns open one item in it */
  const subs = { services: C.services.map((x, i) => [x[1], '#svc-' + i]), industries: C.industries.map((x, i) => [x[0], '#industries', i]), products: C.products.map(x => [x[1], x[3]]) };
  const mainNav = $('#mainNav'), caret = '<svg class="i caret" viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>';
  mainNav.innerHTML = C.menu.map(([t, h, sub]) => { const list = typeof sub === 'string' ? subs[sub] : sub;
    return `<div class="top"><a href="${h}" data-key="${h === '#top' ? 'home' : h.slice(1)}">${t}${list ? caret : ''}</a>${list ? `<div class="drop${list.length > 7 ? ' two' : ''}">${list.map(([n, u, tab]) => `<a href="${u}"${tab === undefined ? '' : ` data-tab="${tab}"`}>${n}</a>`).join('')}</div>` : ''}</div>`; }).join('');
  $('#footNav').innerHTML = C.menu.slice(1).map(([t, h]) => `<a href="${h}">${t}</a>`).join('');
  // close the dropdown after a choice, until the pointer leaves
  mainNav.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; const top = a.closest('.top'); if (a.dataset.tab) show(+a.dataset.tab); top.classList.add('shut'); a.blur(); top.addEventListener('pointerleave', () => top.classList.remove('shut'), { once: true }); });
  mainNav.addEventListener('focusin', e => e.target.matches(':focus-visible') && e.target.closest('.top').classList.remove('shut'));
  mainNav.addEventListener('keydown', e => { if (e.key === 'Escape') { const t = e.target.closest('.top'); t.classList.add('shut'); $('a', t).focus({ focusVisible: false }); t.classList.add('shut'); } });
  let keyNow = ''; const mark = k => { if (k === keyNow) return; keyNow = k; $$('.top>a', mainNav).forEach(a => { if (a.dataset.key === k) { a.setAttribute('aria-current', 'true'); if (mainNav.scrollWidth > mainNav.clientWidth) mainNav.scrollTo({ left: a.parentElement.offsetLeft - (mainNav.clientWidth - a.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); }); };
  $('#plist').innerHTML = C.products.map(([i, t, d, h]) => `<li><a href="${h}">${icon(i)}<div><h3>${t}</h3><p>${d}</p></div>${icon('arrow')}</a></li>`).join('');
  for (const [id, l] of [['#how', C.how], ['#rules', C.rules]]) $(id).innerHTML = l.map(([t, d]) => `<li><h4>${t}</h4><p>${d}</p></li>`).join('');
  $('#reads').innerHTML = C.reads.map(([t, d]) => `<article><h3>${t}</h3><p>${d}</p></article>`).join('');
  $('#outcomes').innerHTML = C.outcomes.map((t, i) => `<li${i ? '' : ' class="on"'}>${t}${icon('up')}</li>`).join('');
  $('#svc').innerHTML = C.services.map(([i, t, d], n) => `<li id="svc-${n}"><a href="#contact" data-pick="${t}">${icon(i)}<div><h3>${t}</h3><p>${d}</p></div>${icon('up')}</a></li>`).join('');
  $('#builds').innerHTML = C.builds.map(b => `<article><div><h3>${b.title}</h3><p class="tags">${b.tags.map(t => `<mark>${t}</mark>`).join('')}</p></div><div><h4>The problem</h4><p>${b.problem}</p></div><div><h4>What we built</h4><p>${b.built}</p></div><div><h4>What it does</h4><p>${b.does}</p></div></article>`).join('');
  $('#stories').innerHTML = C.clientStories.map(s => `<blockquote><p>${s.quote}</p><p><b>${s.name}</b>, ${s.role}, ${s.company}</p></blockquote>`).join('');
  $('#stack').innerHTML = [0, 1].map(k => C.stack.map(t => `<li${k ? ' aria-hidden="true"' : ''}>${t}</li>`).join('')).join('');
  $('#faqs').innerHTML = C.faq.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
  $('#f-industry').innerHTML = '<option value="">Choose one</option>' + C.industries.map(x => `<option>${x[0]}</option>`).join('') + '<option>Something else</option>';
  $('#social').innerHTML = Object.entries(C.social).filter(x => x[1]).map(([n, u]) => `<a href="${u}" rel="noopener">${n}</a>`).join(' ');
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { const m = $('#f-message'); if (!m.value) m.value = `I'm interested in ${a.dataset.pick.toLowerCase()}. `; }));

  /* industries tabs */
  const tabs = $('#tabs'), panel = $('#panel');
  tabs.innerHTML = C.industries.map((x, i) => `<button role="tab" id="tab${i}" aria-controls="panel" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${x[0]}</button>`).join('');
  const show = i => { const [, ic, d, flow, more] = C.industries[i]; $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'tab' + i); panel.innerHTML = `${icon(ic)}<p>${d}</p><ol>${flow.map(f => `<li>${f}</li>`).join('')}</ol>${more ? `<a class="go" href="${more[1]}">${more[0]} ${icon('arrow')}</a>` : ''}`; };
  tabs.addEventListener('click', e => { const i = $$('button', tabs).indexOf(e.target); if (i >= 0) show(i); });
  tabs.addEventListener('keydown', e => { const b = $$('button', tabs), i = b.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d && i >= 0) { e.preventDefault(); const n = (i + d + b.length) % b.length; show(n); b[n].focus(); } });
  show(0);

  /* product screens (sample data) */
  const chat = [['in', 'Hi, is the dentist free this Saturday?'], ['out', 'Yes. Saturday has 11:00 and 12:30 open. Which suits you?'], ['in', '11 please. It’s for a cleaning'], ['out', 'Booked: Saturday, 11:00 am, dental cleaning. I’ll remind you on Friday.'], ['in', 'Thank you! Didn’t expect a reply at this hour']];
  $('#chat').innerHTML = chat.map(([k, t]) => `<p class="${k}">${t}</p>`).join('');
  $('#alog').innerHTML = [['Understood the request', 'Booking, cleaning'], ['Checked the calendar', 'Two free slots'], ['Booked the slot', 'Saturday, 11:00'], ['Set a reminder', 'Friday evening'], ['Saved the customer', 'New contact']].map(([a, b]) => `<li>${icon('check')}<div>${a}<small>${b}</small></div></li>`).join('');
  $('#cols').innerHTML = [['New', [['Kiran, 3 BHK buyer', 'From Meta ad', 'Scoring'], ['Lakshmi Interiors', 'From website form', 'Enriching']]], ['Qualified', [['Farah, salon owner', 'Wants WhatsApp booking', 'Hot'], ['Vikram, gym', 'Asked for pricing', 'Warm']]], ['Meeting', [['Deccan Dental', 'Call, today 5 pm', 'Booked']]], ['Won', [['Spice Route Café', 'Plan accepted', 'Won']]]]
    .map(([h, l]) => `<div><h4>${h}<span>${l.length}</span></h4>${l.map(([a, b, m]) => `<div class="lead"><b>${a}</b><small>${b}</small><mark class="${/Hot/.test(m) ? 'hot' : /Won|Booked/.test(m) ? 'ok' : ''}">${m}</mark></div>`).join('')}</div>`).join('');
  $('#days').innerHTML = [['Mon', '', 'Carousel: 3 booking mistakes'], ['Tue', 'v', 'Reel: a day at the clinic'], ['Wed', 'b', 'Blog: choosing a dentist'], ['Thu', 'w', 'Offer post'], ['Fri', 'v', 'UGC ad, version A'], ['Sat', '', 'Story: weekend slots'], ['Sun', '', ''], ['Mon', 'b', 'Newsletter'], ['Tue', 'w', 'Customer tip'], ['Wed', 'v', 'Reel: before you book'], ['Thu', '', 'Carousel: price guide'], ['Fri', 'w', 'UGC ad, version B'], ['Sat', '', 'Story: open slots'], ['Sun', 'w', 'Plan for next week']]
    .map(([d, k, t]) => `<div><span>${d}</span>${t ? `<p class="${k}">${t}</p>` : ''}</div>`).join('');
  const once = (el, fn, m = '0px 0px -30% 0px') => new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); fn(); } }, { rootMargin: m }).observe(el);
  once($('#chat'), () => $$('#chat p').forEach((p, i) => setTimeout(() => { p.classList.add('on'); $$('#alog li')[i]?.classList.add('on'); }, still ? 0 : 350 + i * 1000)));
  if (!still) { $$('.lead').forEach(l => l.classList.add('new')); once($('#cols'), () => $$('.lead').forEach((l, i) => setTimeout(() => l.classList.remove('new'), 200 + i * 260))); }

  /* outcomes highlight, clocks, calculator */
  let oi = 0; if (!still) setInterval(() => { const l = $$('#outcomes li'); l[oi].classList.remove('on'); l[oi = (oi + 1) % l.length].classList.add('on'); }, 2200);
  const tick = () => { $('#clocks').innerHTML = C.clocks.map(([n, z]) => { const h = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: z }).format(); return `<li><strong>${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: z }).format()}</strong>${n}<br><small>${h >= 9 && h < 18 ? 'Office hours, agent helping' : 'Office closed, agent replying'}</small></li>`; }).join(''); };
  tick(); setInterval(tick, 20000);
  const rs = n => '₹' + Math.round(n).toLocaleString('en-IN'), calc = () => { const m = +$('#cm').value, p = +$('#cp').value, v = Math.max(0, +$('#cv').value || 0), b = m * 52 / 12 * p / 10;
    $('#cmo').textContent = m; $('#cpo').textContent = `${p} of 10`; $('#ct').textContent = rs(b * v); $('#cs').textContent = `${m} a week × 52 ÷ 12 = ${Math.round(m * 52 / 12)} a month. ${p} in 10 is about ${Math.round(b)} bookings at ${rs(v)}.`; };
  $('#calc').addEventListener('input', calc); $('#calc').addEventListener('submit', e => e.preventDefault()); calc();

  /* scroll-lit statement */
  const fill = $('#fill'); fill.innerHTML = fill.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' '); const words = $$('span', fill);

  /* ---------- the word on the ring ---------- */
  const WORD = 'Tireless', step = 14.6, letters = [];
  for (const [id, m] of [['#ring', 0], ['#ring2', 1]]) { const r = $(id); for (const k of [0, 180]) [...WORD].forEach((c, i) => { const s = document.createElement('span'); s.textContent = c; r.append(s); letters.push({ s, a: k + (i - (WORD.length - 1) / 2) * step, m }); }); }
  let R = 0; const sizeRing = () => { const w = innerWidth, fs = w < 620 ? w * .2 : clamp(w * .135, 80, 230); R = fs * 2.45; document.documentElement.style.setProperty('--fs', fs + 'px'); letters.forEach(l => { l.s.style.transform = `${l.m ? `translateY(${fs * .95}px) ` : ''}rotateY(${l.a}deg) translateZ(${R}px)${l.m ? ' scaleY(-1)' : ''}`; }); };
  sizeRing();

  /* ---------- scroll story ---------- */
  const hero = $('.hero'), scenes = $$('[data-scene]').map(el => ({ el, i: +el.dataset.scene })), named = $$('[data-name]'), tilts = $$('[data-tilt]'), giants = $$('.chapter .giant'), end = $('.endtop'), endWord = $('.endtop .giant');
  let cur = 0, mixT = 0, target = 0, lastT = performance.now(), warp = scrollY / 1500, spin = 0;
  const navEl = $('#nav'), dockName = $('#dockName'); let nameNow = '';
  function update(t = performance.now()) {
    const vh = innerHeight, y = scrollY, dt = Math.min(.05, (t - lastT) / 1000); lastT = t;
    warp += (y / 1500 - warp) * (still ? 1 : .09); S.warp = warp;
    const p = clamp(y / (hero.offsetHeight - vh));
    if (y < hero.offsetHeight) {
      // fly through the ring, then cross into the first chapter
      const r1 = $('#ring'), r2 = $('#ring2'); spin = still ? 0 : Math.sin(t / 5200) * 7; const turn = spin + p * 120, sc = 1 + Math.pow(p, 1.7) * 5.5, op = 1 - clamp((p - .32) / .28);
      const tf = `translateZ(${-R}px) scale(${sc}) rotateX(${-9 + p * 5}deg) rotateY(${turn}deg)`; r1.style.transform = r2.style.transform = tf; r1.style.opacity = r2.style.opacity = op;
      for (const l of letters) { const f = Math.cos((l.a + turn) * Math.PI / 180); l.s.style.opacity = (f > 0 ? .30 + .70 * f : .05 + .10 * (1 + f)) * (l.m ? .28 : 1); }
      $('.hero-foot').style.opacity = 1 - clamp(p / .22); $('.hero-foot').style.visibility = p > .23 ? 'hidden' : '';
      S.zoom = p * 1.3; S.brain = 1 - clamp((p - .05) / .4); S.a = 0; S.b = 1; S.mix = clamp((p - .5) / .35); cur = target = p > .8 ? 1 : 0; mixT = 0;
    } else {
      let want = 1; for (const s of scenes) if (s.el.getBoundingClientRect().top < vh * .98) want = s.i || 1;
      if (want !== target && mixT <= 0) { if (Math.abs(want - target) > 1) cur = want; target = want; mixT = cur === want ? 0 : .0001; if (still) { cur = want; mixT = 0; } }
      if (mixT > 0) { mixT += dt / .7; if (mixT >= 1) { cur = target; mixT = 0; } }
      S.a = cur; S.b = target; S.mix = mixT; S.zoom = 0;
      const e = end.getBoundingClientRect(); S.brain = clamp(1 - Math.abs(e.top) / (vh * .75));
    }
    for (const g of giants) { const b = g.parentElement.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { const q = (b.top + b.height / 2 - vh / 2) / vh; g.style.transform = `translate3d(0,${q * 16}vh,0) scale(${1 + q * -.10})`; g.style.opacity = clamp(1.5 - Math.abs(q) * 1.5); } }
    { const b = end.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) { endWord.style.opacity = clamp((vh * .75 - b.top) / (vh * .55)); endWord.style.transform = `translateY(${clamp(b.top / vh) * 120}px)`; } }
    for (const el of tilts) { const b = el.parentElement.getBoundingClientRect(); if (b.top > vh * 1.1 || b.bottom < -60) continue; const q = still ? 0 : clamp((b.top - vh * .22) / (vh * .78)); el.style.setProperty('--rx', q * 24 + 'deg'); el.style.setProperty('--ty', q * 46 + 'px'); el.style.setProperty('--ry', S.px * (el.classList.contains('mini') ? 5 : 2) + 'deg'); }
    { const b = fill.getBoundingClientRect(), k = clamp((vh * .85 - b.top) / (b.height + vh * .35)) * words.length; words.forEach((w, i) => w.classList.toggle('on', still || i < k)); }
    let nm = named[0], on = named[0]; const line = navEl.offsetHeight + vh * .25; for (const n of named) if (n.getBoundingClientRect().top < line) on = n; mark(on.dataset.nav || ''); for (const n of named) if (n.getBoundingClientRect().top < vh * .5) nm = n; if (nm.dataset.name !== nameNow) { nameNow = nm.dataset.name; dockName.textContent = nameNow; }
  }
  if (still) { update(); addEventListener('scroll', () => requestAnimationFrame(() => update()), { passive: true }); }
  else (function loop(t) { if (!document.hidden) update(t); requestAnimationFrame(loop); })(performance.now());
  addEventListener('resize', () => { sizeRing(); if (still) update(); });
  addEventListener('pointermove', e => { if (still || e.pointerType === 'touch') return; S.px = e.clientX / innerWidth * 2 - 1; S.py = 1 - e.clientY / innerHeight * 2; }, { passive: true });

  /* floating pill menu */
  const db = $('#dockBtn'), dm = $('#dockMenu'); dm.innerHTML = [['#top', 'Start'], ['#products', 'All products'], ['#answer', 'Answer: AI assistant'], ['#acquire', 'Acquire: leads and sales'], ['#create', 'Create: content and ads'], ['#know', 'Know: documents and invoices'], ['#services', 'Services'], ['#industries', 'Solutions by industry'], ['#work', 'Work'], ['#offer', 'Start here'], ['#about', 'About'], ['#insights', 'Insights'], ['#impact', 'Your numbers'], ['#faq', 'FAQ'], ['#contact', 'Contact']].map(([h, t]) => `<a href="${h}">${t}</a>`).join('');
  const dock = o => { dm.hidden = !o; db.setAttribute('aria-expanded', o); }; db.addEventListener('click', () => dock(dm.hidden)); dm.addEventListener('click', () => dock(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !dm.hidden) { dock(false); db.focus(); } }); addEventListener('pointerdown', e => { if (!dm.hidden && !e.target.closest('#dock')) dock(false); });
  $$('[data-wa]').forEach(a => { a.href = C.contact.whatsapp; });
  // contact links should land on the form, not on the sky above it
  $$('a[href="#contact"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('.reach').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', '#contact'); }));
  // the other pages link to /#plan, the form itself: go there again once the lists above it have their final height
  if (location.hash === '#plan') { const go = () => $('#plan').scrollIntoView({ behavior: 'instant', block: 'start' }); go(); addEventListener('load', () => { go(); setTimeout(go, 300); }, { once: true }); }

  /* ---------- enquiry form ---------- */
  const form = $('#lead'), note = $('#note'), send = $('#send');
  const post = async d => { const r = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Request failed'); };
  const say = (t, k = '') => { note.textContent = t; note.className = 'w note ' + k; };

  /* spam check (Cloudflare Turnstile): loads when the form is near, and shows itself only if it needs the visitor */
  const box = $('#check'), callUs = $('#callUs'), ts = { id: null, token: '', errors: 0 };
  const blocked = on => { if (callUs.hidden === !on) return; callUs.hidden = !on; send.hidden = on; on ? say('The form is not available right now. Please call us instead.', 'bad') : say('We use these details only to reply to you.'); };
  const ready = () => { const s = getComputedStyle(form), room = form.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
    ts.id = window.turnstile.render(box, { sitekey: location.hostname === 'localhost' ? C.turnstile.testSiteKey : C.turnstile.siteKey, action: 'lead', appearance: 'interaction-only', theme: 'light', size: room < 300 ? 'compact' : 'flexible', 'response-field': false,
      callback: t => { ts.token = t; ts.errors = 0; blocked(false); }, 'expired-callback': () => { ts.token = ''; },
      'error-callback': () => { ts.token = ''; if (++ts.errors > 1) blocked(true); return true; }, 'unsupported-callback': () => blocked(true),
      'before-interactive-callback': () => box.classList.add('on'), 'after-interactive-callback': () => box.classList.remove('on') }); };
  new IntersectionObserver((e, o) => { if (!e.some(x => x.isIntersecting)) return; o.disconnect();
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = () => { try { ready(); } catch (err) { console.error(err); blocked(true); } }; s.onerror = () => blocked(true); document.head.append(s); }, { rootMargin: '1200px' }).observe(form);
  // the check normally finishes long before anyone presses send; if not, wait for it, unless it is waiting for the visitor
  const token = async () => { for (let i = 0; i < 75 && !ts.token && !box.classList.contains('on') && !send.hidden; i++) await new Promise(r => setTimeout(r, 200)); return ts.token; };
  const again = () => { ts.token = ''; box.classList.remove('on'); if (ts.id !== null) window.turnstile.reset(ts.id); };

  form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.removeAttribute('aria-invalid'); say('We use these details only to reply to you.'); } });
  form.addEventListener('submit', async e => {
    e.preventDefault(); const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    const bad = []; const check = (id, ok) => { $(id).setAttribute('aria-invalid', !ok); if (!ok) bad.push(id); };
    check('#f-name', d.name.length > 1); check('#f-phone', d.phone.replace(/\D/g, '').length >= 8); check('#f-email', !d.email || /^\S+@\S+\.\S+$/.test(d.email));
    if (bad.length) { say(bad[0] === '#f-name' ? 'Please add your name.' : bad[0] === '#f-phone' ? 'Please add a phone number with at least 8 digits.' : 'That email address looks incomplete.', 'bad'); $(bad[0]).focus(); return; }
    d.page = location.pathname; send.disabled = true; say('Sending…');
    d.turnstileToken = await token(); if (!d.turnstileToken && box.classList.contains('on')) { send.disabled = false; say('Please complete the quick check above the button, then send again.', 'bad'); return; }
    try { if (!d.turnstileToken) throw new Error('No spam check token'); await post(d); if (ts.id !== null) window.turnstile.remove(ts.id); form.reset(); form.classList.add('sent'); const x = document.createElement('div'); x.className = 'done'; x.setAttribute('role', 'status'); const h = document.createElement('h3'); h.textContent = `Thank you, ${d.name.split(' ')[0]}.`; const q = document.createElement('p'); q.textContent = 'Your message has reached us. We will reply on the number you gave.'; x.append(h, q); form.append(x); }
    catch (err) { again(); say(`Your message was not sent. Please try again, or call ${C.contact.phone}.`, 'bad'); console.error(err); }
    finally { send.disabled = false; }
  });
})();

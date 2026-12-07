(() => {
  const S = window.SITE, root = document.documentElement;
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) x === 'text' ? e.textContent = v : e.setAttribute(x, v); e.append(...k); return e; };
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2600); };
  const pad = (n) => String(n).padStart(2, '0');

  /* Content */
  document.title = `${S.name} | Computer science at Downing College, Cambridge`;
  $('#siteName').textContent = S.name;
  $('#tagline').textContent = S.tagline; $('#bio').textContent = S.bio; $('#offIntro').textContent = S.offIntro;
  const mail = $('#mail'); mail.href = 'mailto:' + S.email; mail.textContent = S.email;
  S.links.filter(l => l.url).forEach(l => $('#links').append(el('li', {}, el('a', { href: l.url, text: l.label }))));
  S.how.forEach(h => $('#how').append(el('li', { text: h })));

  /* Work and reading, with filter */
  const bar = $('.filters'), cast = $('#cast');
  const draw = (f) => {
    const list = S.work.filter(w => f === 'all' || w.type === f);
    cast.replaceChildren(...list.map((w, i) => {
      const body = [el('span', { class: 'y', text: w.year }), el('div', {}, el('span', { class: 't', text: w.title }), el('p', { class: 'n', text: w.note }), el('span', { class: 'k', text: `No. ${pad(i + 1)} of ${pad(list.length)}, ${w.type}` }))];
      return el('li', {}, w.url ? el('a', { class: 'row', href: w.url }, ...body) : el('div', { class: 'row' }, ...body));
    }));
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
  };
  [['all', 'Everything'], ['project', 'Projects'], ['reading', 'Reading']].forEach(([f, l]) => bar.append(el('button', { 'data-f': f, text: l, type: 'button' })));
  bar.addEventListener('click', e => e.target.dataset.f && draw(e.target.dataset.f));
  draw('all');

  /* Off-stage and Downing */
  S.photos.forEach(p => $('#plates').append(el('figure', { class: 'plate ' + p.size }, p.src ? el('img', { src: p.src, alt: p.alt, loading: 'lazy' }) : el('div', { class: 'ph', text: 'Photo goes here' }), el('figcaption', { text: p.caption }))));
  S.loves.forEach(l => $('#loves').append(el('div', {}, el('dt', { text: l.k }), el('dd', { text: l.v }))));
  S.college.forEach(c => $('#mine').append(el('dt', { text: c.k }), el('dd', { text: c.v })));
  const cols = $('#cols'), svgn = (g, t, a) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); g.append(n); };
  for (let i = 0; i < 6; i++) {
    const x = 34 + i * 62, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'col'); g.style.setProperty('--i', i);
    svgn(g, 'rect', { class: 'shaft', x, y: 108, width: 28, height: 114 }); svgn(g, 'rect', { class: 'shaft', x: x - 6, y: 92, width: 40, height: 16 });
    [8, 14, 20].forEach(d => svgn(g, 'line', { class: 'flute', x1: x + d, y1: 112, x2: x + d, y2: 218 }));
    svgn(g, 'circle', { class: 'shaft', cx: x - 2, cy: 100, r: 5 }); svgn(g, 'circle', { class: 'shaft', cx: x + 30, cy: 100, r: 5 });
    cols.append(g);
  }

  /* Binary strips and the interests train */
  const bits = (n) => Array.from({ length: n }, () => Math.round(Math.random())).join(' ');
  [['#bin', 160], ['#bin2', 160]].forEach(([s, n]) => { const b = bits(n); $(s).textContent = b + ' ' + b; });
  const cars = [...S.train, ...S.train].map(t => el('span', { class: 'car', text: t }));
  $('#track').append(...cars);

  /* Now drawer */
  S.now.forEach(n => $('#nowList').append(el('dt', { text: n.k }), el('dd', { text: n.v })));
  $('#nowDate').textContent = S.nowUpdated;
  const now = $('#now'), nowBtn = $('#nowBtn');
  const toggleNow = () => nowBtn.setAttribute('aria-expanded', now.classList.toggle('open'));
  nowBtn.addEventListener('click', toggleNow);

  /* Theme and contrast */
  const setTheme = (t) => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} };
  const flip = () => {
    const next = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    if (!document.startViewTransition || reduce) return next();
    const r = $('#themeBtn').getBoundingClientRect();
    root.style.setProperty('--vx', r.left + r.width / 2 + 'px'); root.style.setProperty('--vy', r.top + r.height / 2 + 'px');
    document.startViewTransition(next);
  };
  $('#themeBtn').addEventListener('click', flip);
  const cb = $('#contrastBtn'); cb.setAttribute('aria-pressed', root.dataset.contrast === 'high');
  cb.addEventListener('click', () => {
    const on = root.dataset.contrast !== 'high';
    if (on) root.dataset.contrast = 'high'; else delete root.dataset.contrast;
    cb.setAttribute('aria-pressed', on); try { localStorage.setItem('contrast', on ? 'high' : 'normal'); } catch (e) {}
  });

  /* Page curtain: closes while the dancer pirouettes, jumps, then opens. */
  const cur = $('.curtain'), lab = $('.curtain b');
  let busy = false;
  const go = (hash) => {
    const t = document.querySelector(hash); if (!t || busy) return;
    const jump = () => { root.style.scrollBehavior = 'auto'; t.scrollIntoView(); root.style.scrollBehavior = ''; history.replaceState(null, '', hash); };
    if (reduce) return jump();
    busy = true; const h = t.querySelector('h2'); lab.textContent = hash === '#top' ? S.name : (h ? h.textContent : '');
    window.Ballet && Ballet.cue('turn');
    cur.classList.add('on', 'shut');
    setTimeout(() => { jump(); cur.classList.remove('shut'); setTimeout(() => { cur.classList.remove('on'); busy = false; }, 900); }, 1000);
  };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); go(a.getAttribute('href')); } });

  /* Scroll-spy: highlights the current section in the rail and cues the dancer. */
  let here = '';
  const spy = new IntersectionObserver(es => es.forEach(x => {
    if (!x.isIntersecting || x.target.id === here) return;
    here = x.target.id;
    $$('#spy a').forEach(a => a.toggleAttribute('aria-current', a.dataset.s === here));
    window.Ballet && Ballet.cue(here);
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'work', 'downing', 'offstage', 'contact'].forEach(id => spy.observe(document.getElementById(id)));
  const prog = $('#prog');
  addEventListener('scroll', () => { prog.style.width = (scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 100) + '%'; }, { passive: true });

  /* Easter eggs and keys */
  const spot = (on) => { document.body.classList.toggle('spot', on); if (on) toast('House lights down. Press Esc or enter the code again to bring them up.'); };
  addEventListener('pointermove', e => { root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px'); });
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let kp = 0, typed = '';
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    kp = (k === konami[kp] || k.toLowerCase() === konami[kp]) ? kp + 1 : (k === konami[0] ? 1 : 0);
    if (kp === konami.length) { kp = 0; spot(!document.body.classList.contains('spot')); return; }
    if (k === 'Escape') spot(false);
    typed = (typed + k.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')).slice(-4);
    if (typed === 'plie') { toast('Plié. She heard you.'); window.Ballet && Ballet.cue('plie'); }
    if (k === 't') flip(); else if (k === 'n') toggleNow(); else if (k === '?') $('#help').showModal();
  });

  /* Curtain-rise reveal */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .15 });
  $$('[data-rise]').forEach(n => io.observe(n));
})();

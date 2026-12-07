(() => {
  const S = window.SITE, root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a)) x === 'text' ? e.textContent = v : e.setAttribute(x, v); e.append(...k); return e; };
  const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('show'), 2600); };

  /* Content */
  document.title = `${S.name} | Computer science at Cambridge`;
  $('#siteName').textContent = S.name;
  $('#tagline').textContent = S.tagline; $('#bio').textContent = S.bio; $('#offIntro').textContent = S.offIntro;
  const mail = $('#mail'); mail.href = 'mailto:' + S.email; mail.textContent = S.email;
  S.links.filter(l => l.url).forEach(l => $('#links').append(el('li', {}, el('a', { href: l.url, text: l.label }))));

  /* Work and reading, with filter */
  const kinds = [['all', 'Everything'], ['project', 'Projects'], ['reading', 'Reading']];
  const cast = $('#cast'), bar = $('.filters');
  const draw = (f) => {
    cast.replaceChildren(...S.work.filter(w => f === 'all' || w.type === f).map(w => {
      const body = [el('span', { class: 'y', text: w.year }), el('div', {}, el('span', { class: 't', text: w.title }), el('p', { class: 'n', text: w.note }))];
      return el('li', {}, w.url ? el('a', { class: 'row', href: w.url }, ...body) : el('div', { class: 'row' }, ...body));
    }));
    bar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
  };
  kinds.forEach(([f, l]) => bar.append(el('button', { 'data-f': f, text: l, type: 'button' })));
  bar.addEventListener('click', e => e.target.dataset.f && draw(e.target.dataset.f));
  draw('all');

  /* Off-stage */
  S.photos.forEach(p => $('#plates').append(el('figure', { class: 'plate ' + p.size },
    p.src ? el('img', { src: p.src, alt: p.alt, loading: 'lazy' }) : el('div', { class: 'ph', text: 'Photo goes here' }),
    el('figcaption', { text: p.caption }))));
  S.loves.forEach(l => $('#loves').append(el('div', {}, el('dt', { text: l.k }), el('dd', { text: l.v }))));

  /* Now drawer */
  S.now.forEach(n => $('#nowList').append(el('dt', { text: n.k }), el('dd', { text: n.v })));
  $('#nowDate').textContent = S.nowUpdated;
  const now = $('#now'), nowBtn = $('#nowBtn');
  const toggleNow = () => nowBtn.setAttribute('aria-expanded', now.classList.toggle('open'));
  nowBtn.addEventListener('click', toggleNow);

  /* Theme */
  const setTheme = (t) => { root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} };
  const flip = () => {
    const next = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return next();
    const r = $('#themeBtn').getBoundingClientRect();
    root.style.setProperty('--vx', r.left + r.width / 2 + 'px'); root.style.setProperty('--vy', r.top + r.height / 2 + 'px');
    document.startViewTransition(next);
  };
  $('#themeBtn').addEventListener('click', flip);

  /* Downing columns */
  const cols = $('#cols');
  for (let i = 0; i < 6; i++) {
    const x = 34 + i * 62, g = el('g', { class: 'col', style: `--i:${i}` });
    cols.setAttribute('data-n', '6');
    const sv = (t, a) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); g.append(n); };
    sv('rect', { class: 'shaft', x: x, y: 108, width: 28, height: 114 });
    sv('rect', { class: 'shaft', x: x - 6, y: 92, width: 40, height: 16 });
    [x + 8, x + 14, x + 20].forEach(fx => sv('line', { class: 'flute', x1: fx, y1: 112, x2: fx, y2: 218 }));
    sv('circle', { class: 'shaft', cx: x - 2, cy: 100, r: 5 }); sv('circle', { class: 'shaft', cx: x + 30, cy: 100, r: 5 });
    cols.append(g);
  }
  S.college.forEach(c => $('#mine').append(el('dt', { text: c.k }), el('dd', { text: c.v })));

  /* Page curtain: closes, jumps, opens. */
  const cur = $('.curtain'), lab = $('.curtain b');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let busy = false;
  const go = (hash) => {
    const t = document.querySelector(hash); if (!t || busy) return;
    const jump = () => { root.style.scrollBehavior = 'auto'; t.scrollIntoView(); root.style.scrollBehavior = ''; history.replaceState(null, '', hash); };
    if (reduce) return jump();
    busy = true; const h = t.querySelector('h2'); lab.textContent = hash === '#top' ? S.name : (h ? h.textContent : '');
    cur.classList.add('on', 'shut');
    setTimeout(() => { jump(); cur.classList.remove('shut'); setTimeout(() => { cur.classList.remove('on'); busy = false; }, 900); }, 1000);
  };
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href').length > 1) { e.preventDefault(); go(a.getAttribute('href')); } });

  /* Spotlight and keys */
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
    if (typed === 'plie') { toast('Plié. Taking you to the studio.'); go('#positions'); setTimeout(() => window.Ballet && Ballet.play('plie'), 2200); }
    if (k === 't') flip();
    else if (k === 'n') toggleNow();
    else if (k === '?') $('#help').showModal();
  });

  /* Curtain-rise reveal */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .15 });
  document.querySelectorAll('[data-rise]').forEach(n => io.observe(n));
})();

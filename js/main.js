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
  const flip = () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  $('#themeBtn').addEventListener('click', flip);

  /* Five positions */
  const P = [
    { n: 'First position', a: 25, l: 8, t: 'Heels together, toes turned out. Arms rounded and low, as if holding a large ball.' },
    { n: 'Second position', a: 90, l: 28, t: 'Feet one leg-length apart. Arms open to the sides, softly curved.' },
    { n: 'Third position', a: [90, 150], l: 6, t: 'One foot in front of the other. One arm out to the side, the other rounded in front.' },
    { n: 'Fourth position', a: [170, 90], l: 14, t: 'Feet apart front to back. One arm curved overhead, the other out to the side.' },
    { n: 'Fifth position', a: 165, l: 3, t: 'Feet crossed tightly, heel to toe. Both arms rounded overhead.' }
  ];
  const pb = $('#posBtns'), dancer = $('#dancer');
  P.forEach((p, i) => pb.append(el('button', { type: 'button', 'aria-label': p.n, text: String(i + 1) })));
  const pose = (i) => {
    const p = P[i], [aL, aR] = Array.isArray(p.a) ? p.a : [p.a, p.a];
    $('#aL').style.transform = `rotate(${aL}deg)`; $('#aR').style.transform = `rotate(${-aR}deg)`;
    $('#lL').style.transform = `rotate(${p.l}deg)`; $('#lR').style.transform = `rotate(${-p.l}deg)`;
    [...pb.children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    $('#posNote').textContent = `${p.n}. ${p.t}`;
  };
  pb.addEventListener('click', e => { const i = [...pb.children].indexOf(e.target); if (i > -1) pose(i); });
  pose(0);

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
    if (typed === 'plie') { dancer.classList.remove('plie'); void dancer.getBoundingClientRect(); dancer.classList.add('plie'); toast('Plié. Knees over toes, back long.'); location.hash = '#positions'; }
    if (k === 't') flip();
    else if (k === 'n') toggleNow();
    else if (k === '?') $('#help').showModal();
    else if (/^[1-5]$/.test(k)) pose(+k - 1);
  });

  /* Curtain-rise reveal */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: .15 });
  document.querySelectorAll('[data-rise]').forEach(n => io.observe(n));
})();

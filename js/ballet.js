/* Articulated dancer. Joint angles are tweened, so any pose can flow into any other. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('dancer');
  const note = document.getElementById('posNote');
  const mk = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const HX = 120, HY = 160, SY = 96, TH = 52, SH = 52, UA = 34, FA = 32, D = Math.PI / 180;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Rig */
  mk('defs', {}, svg).innerHTML = '<linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86CDB9" stop-opacity=".45"/><stop offset="1" stop-color="#86CDB9" stop-opacity="0"/></linearGradient>';
  mk('polygon', { points: '120,-20 10,268 230,268', class: 'beam' }, svg);
  mk('line', { x1: 20, y1: 266, x2: 220, y2: 266, class: 'floor' }, svg);
  const body = mk('g', {}, svg);
  const limb = (parent, x, y, a, b) => {
    const u = mk('g', {}, parent); mk('line', { x1: x, y1: y, x2: x, y2: y + a, class: 'limb' }, u);
    const l = mk('g', {}, u); mk('line', { x1: x, y1: y + a, x2: x, y2: y + a + b, class: 'limb' }, l);
    return { u, l, x, y, a };
  };
  const legs = [limb(body, HX - 6, HY, TH, SH), limb(body, HX + 6, HY, TH, SH)];
  mk('path', { d: `M${HX - 5} ${HY - 6} L${HX - 42} ${HY + 22} Q${HX} ${HY + 34} ${HX + 42} ${HY + 22} L${HX + 5} ${HY - 6}Z`, class: 'skirt' }, body);
  const torso = mk('g', {}, body);
  mk('line', { x1: HX, y1: HY, x2: HX, y2: SY, class: 'limb' }, torso);
  mk('line', { x1: HX - 12, y1: SY, x2: HX + 12, y2: SY, class: 'limb' }, torso);
  const arms = [limb(torso, HX - 12, SY, UA, FA), limb(torso, HX + 12, SY, UA, FA)];
  const head = mk('g', {}, torso); mk('circle', { cx: HX, cy: SY - 20, r: 13, class: 'head' }, head);

  /* Poses: angles in degrees, 0 is hanging straight down, positive swings outward. */
  const base = { ua0: 22, ua1: 22, fa0: -48, fa1: -48, th0: 6, th1: 6, sh0: 0, sh1: 0, lean: 0, rel: 0, tilt: 0 };
  const P = (o) => ({ ...base, ...o });
  const POS = [
    P({}),
    P({ ua0: 88, ua1: 88, fa0: -6, fa1: -6, th0: 26, th1: 26 }),
    P({ ua0: 88, fa0: -6, ua1: 24, fa1: -52, th0: 3, th1: 3, tilt: 6 }),
    P({ ua0: 160, fa0: 22, ua1: 88, fa1: -6, th0: 12, th1: 12, tilt: -6 }),
    P({ ua0: 165, ua1: 165, fa0: 28, fa1: 28, th0: 2, th1: 2 })
  ];
  const NAMES = ['First position. Heels together, toes turned out, arms rounded low.', 'Second position. Feet apart, arms open to the sides.', 'Third position. One arm to the side, one rounded in front.', 'Fourth position. One arm overhead, one to the side.', 'Fifth position. Feet crossed tightly, both arms overhead.'];
  const PLIE = P({ ...POS[1], th0: 42, th1: 42, sh0: -42, sh1: -42, ua0: 70, ua1: 70, fa0: -20, fa1: -20 });
  const DEV = P({ ...POS[1], th0: 3, th1: 86, sh1: -4, ua0: 88, ua1: 150, fa0: -6, fa1: 20, lean: -9, tilt: -8 });
  const TURN = P({ ...POS[4], th0: 3, th1: 72, sh1: -142, rel: 12, ua0: 120, ua1: 120, fa0: -50, fa1: -50 });
  const BOW = P({ ...POS[0], lean: 26, tilt: 14, ua0: 36, ua1: 36 });

  let cur = { ...POS[0] }, spin = 0, anim = null, run = 0, extraTilt = 0, wantTilt = 0, visible = true;
  const ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const K = Object.keys(base);

  const render = (t) => {
    const depth = (i) => TH * Math.cos(cur['th' + i] * D) + SH * Math.cos((cur['th' + i] + cur['sh' + i]) * D);
    const breath = anim || reduce ? 0 : Math.sin(t / 650) * 1.4;
    const ty = 104 - Math.max(depth(0), depth(1)) - cur.rel + breath;
    body.setAttribute('transform', `translate(${HX} ${ty}) scale(${Math.cos(spin)} 1) translate(${-HX} 0)`);
    torso.setAttribute('transform', `rotate(${cur.lean} ${HX} ${HY})`);
    head.setAttribute('transform', `rotate(${cur.tilt + extraTilt} ${HX} ${SY})`);
    [arms, legs].forEach((set, g) => set.forEach((j, i) => {
      const s = i ? -1 : 1, key = g ? ['th', 'sh'] : ['ua', 'fa'];
      j.u.setAttribute('transform', `rotate(${s * cur[key[0] + i]} ${j.x} ${j.y})`);
      j.l.setAttribute('transform', `rotate(${s * cur[key[1] + i]} ${j.x} ${j.y + j.a})`);
    }));
  };

  const go = (target, ms, turns = 0) => new Promise(res => {
    if (reduce) { cur = { ...target }; render(0); return setTimeout(res, Math.min(ms, 400)); }
    anim = { from: { ...cur }, target, ms, t0: performance.now(), turns, res };
  });
  const loop = (t) => {
    if (visible) {
      extraTilt += (wantTilt - extraTilt) * .06;
      if (anim) {
        const p = Math.min(1, (t - anim.t0) / anim.ms), e = ease(p);
        K.forEach(k => cur[k] = anim.from[k] + (anim.target[k] - anim.from[k]) * e);
        spin = anim.turns * 2 * Math.PI * e;
        if (p === 1) { const r = anim.res; spin = 0; anim = null; r(); }
      }
      render(t);
    }
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(svg);
  addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); wantTilt = Math.max(-14, Math.min(14, (e.clientX - (r.left + r.width / 2)) / r.width * 18)); });

  /* Sequences. Durations are in beats of a slow waltz. */
  const BEAT = 640;
  const MOVES = {
    plie: [[PLIE, 2, 'Plié. Knees over toes, back long.'], [POS[1], 2, 'Rise back to second.']],
    develope: [[POS[1], 1, 'Weight onto the left foot.'], [DEV, 3, 'Développé à la seconde. The leg unfolds to the side.'], [POS[1], 2, 'Return.']],
    pirouette: [[POS[4], 1, 'Prepare in fifth.'], [TURN, 1, 'Passé. Rise onto the toes.'], [TURN, 3, 'Pirouette. Spot the same point each turn.', 2], [POS[4], 2, 'Land softly.']]
  };
  MOVES.perform = [
    [POS[0], 2, NAMES[0]], [POS[1], 2, NAMES[1]], ...MOVES.plie, [POS[2], 2, NAMES[2]], [POS[3], 2, NAMES[3]],
    ...MOVES.develope, ...MOVES.pirouette, [POS[4], 2, NAMES[4]], [BOW, 3, 'Reverence. Bow to the audience.'], [POS[0], 2, 'Curtain.']
  ];
  const play = async (name) => {
    const id = ++run; svg.classList.add('live'); setPressed(name);
    for (const [pose, beats, text, turns] of MOVES[name]) {
      if (id !== run) return;
      note.textContent = text;
      await go(pose, beats * BEAT * (turns ? 1 : .9), turns || 0);
      if (id !== run) return;
      if (name === 'perform' || beats > 1) await new Promise(r => setTimeout(r, reduce ? 0 : beats * BEAT * .1));
    }
    if (id === run) { svg.classList.remove('live'); setPressed(''); }
  };
  const show = (i) => { run++; svg.classList.remove('live'); setPressed('pos' + i); note.textContent = NAMES[i]; return go(POS[i], 800); };

  /* Controls */
  const pb = document.getElementById('posBtns'), mv = document.getElementById('moves');
  const el = (t, a, txt, p) => { const e = document.createElement(t); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); e.textContent = txt; p.append(e); return e; };
  NAMES.forEach((n, i) => el('button', { type: 'button', 'aria-label': n.split('.')[0], 'data-k': 'pos' + i }, String(i + 1), pb));
  [['plie', 'Plié'], ['develope', 'Développé'], ['pirouette', 'Pirouette'], ['perform', 'Perform']].forEach(([k, l]) => el('button', { type: 'button', 'data-k': k }, l, mv));
  const setPressed = (k) => document.querySelectorAll('#posBtns button,#moves button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
  document.querySelector('.stage').addEventListener('click', e => {
    const k = e.target.dataset && e.target.dataset.k; if (!k) return;
    if (k.startsWith('pos')) show(+k.slice(3)); else if (run && k === 'perform' && svg.classList.contains('live')) { run++; svg.classList.remove('live'); setPressed(''); note.textContent = 'Stopped.'; } else play(k);
  });
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[1-5]$/.test(e.key)) show(+e.key - 1); else if (e.key === 'p') play('perform');
  });
  show(0); requestAnimationFrame(loop);
  window.Ballet = { play, show };
})();

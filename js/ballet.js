/* An articulated dancer who performs on her own: she reacts to which section is on screen and spins during page transitions. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', svg = document.getElementById('dancer'), note = document.getElementById('posNote');
  const mk = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
  const HX = 120, HY = 160, SY = 96, TH = 52, SH = 52, UA = 34, FA = 32, D = Math.PI / 180;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  mk('defs', {}, svg).innerHTML = '<linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sea);stop-opacity:.4"/><stop offset="1" style="stop-color:var(--sea);stop-opacity:0"/></linearGradient>';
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

  const base = { ua0: 22, ua1: 22, fa0: -48, fa1: -48, th0: 6, th1: 6, sh0: 0, sh1: 0, lean: 0, rel: 0, tilt: 0 };
  const P = (o) => ({ ...base, ...o });
  const POS = [P({}), P({ ua0: 88, ua1: 88, fa0: -6, fa1: -6, th0: 26, th1: 26 }), P({ ua0: 88, fa0: -6, ua1: 24, fa1: -52, th0: 3, th1: 3, tilt: 6 }), P({ ua0: 160, fa0: 22, ua1: 88, fa1: -6, th0: 12, th1: 12, tilt: -6 }), P({ ua0: 165, ua1: 165, fa0: 28, fa1: 28, th0: 2, th1: 2 })];
  const NAMES = ['First position', 'Second position', 'Third position', 'Fourth position', 'Fifth position'];
  const PLIE = P({ ...POS[1], th0: 42, th1: 42, sh0: -42, sh1: -42, ua0: 70, ua1: 70, fa0: -20, fa1: -20 });
  const DEV = P({ ...POS[1], th0: 3, th1: 86, sh1: -4, ua0: 88, ua1: 150, fa0: -6, fa1: 20, lean: -9, tilt: -8 });
  const TURN = P({ ...POS[4], th0: 3, th1: 72, sh1: -142, rel: 12, ua0: 120, ua1: 120, fa0: -50, fa1: -50 });
  const BOW = P({ ...POS[0], lean: 26, tilt: 14, ua0: 36, ua1: 36 });

  /* What she does for each section, and between pages. [pose, beats, caption, turns] */
  const SEQ = {
    top: [[BOW, 2, 'Reverence. Welcome.'], [POS[0], 1, NAMES[0]]],
    work: [[POS[1], 1.5, NAMES[1]], [DEV, 3, 'Développé, reaching out to the work.'], [POS[1], 1.5, 'Return.']],
    downing: [[POS[4], 2, 'Fifth position, standing tall like the columns.'], [PLIE, 2, 'Plié.'], [POS[4], 2, 'Rise.']],
    offstage: [[POS[2], 2, NAMES[2]], [POS[3], 2, 'Fourth position, arms open to the sky.'], [TURN, 3, 'A pirouette, just for fun.', 2]],
    contact: [[POS[1], 2, 'Arms open.'], [BOW, 3, 'Reverence. Thank you.']],
    turn: [[POS[4], .7, 'Preparing.'], [TURN, 2.4, 'Pirouette, between pages.', 2]],
    plie: [[PLIE, 2, 'Plié. Knees over toes, back long.'], [POS[1], 2, 'Rise.']]
  };

  let cur = { ...POS[0] }, spin = 0, anim = null, pending = 'top', visible = true;
  const K = Object.keys(base), ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));

  const render = (t) => {
    const depth = (i) => TH * Math.cos(cur['th' + i] * D) + SH * Math.cos((cur['th' + i] + cur['sh' + i]) * D);
    const ty = 104 - Math.max(depth(0), depth(1)) - cur.rel + (anim || reduce ? 0 : Math.sin(t / 650) * 1.4);
    body.setAttribute('transform', `translate(${HX} ${ty}) scale(${Math.cos(spin)} 1) translate(${-HX} 0)`);
    torso.setAttribute('transform', `rotate(${cur.lean} ${HX} ${HY})`);
    head.setAttribute('transform', `rotate(${cur.tilt} ${HX} ${SY})`);
    [arms, legs].forEach((set, g) => set.forEach((j, i) => {
      const s = i ? -1 : 1, key = g ? ['th', 'sh'] : ['ua', 'fa'];
      j.u.setAttribute('transform', `rotate(${s * cur[key[0] + i]} ${j.x} ${j.y})`);
      j.l.setAttribute('transform', `rotate(${s * cur[key[1] + i]} ${j.x} ${j.y + j.a})`);
    }));
  };
  const go = (target, ms, turns = 0) => new Promise(res => {
    if (reduce) { cur = { ...target }; render(0); return res(); }
    anim = { from: { ...cur }, target, ms, t0: performance.now(), turns, res };
  });
  const loop = (t) => {
    if (visible) {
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

  const BEAT = 620;
  const play = async (name) => {
    for (const [pose, beats, text, turns] of SEQ[name]) {
      if (pending && name !== 'turn') return;
      note.textContent = text; svg.classList.toggle('live', name === 'turn');
      await go(pose, beats * BEAT, turns || 0);
      if (!reduce) await sleep(beats * BEAT * .12);
    }
    svg.classList.remove('live');
  };
  /* Director: plays whatever was cued last, then drifts through the five positions on her own. */
  (async () => {
    let i = 0;
    for (;;) {
      if (!visible) { await sleep(400); continue; }
      if (pending) { const n = pending; pending = null; await play(n); }
      else if (reduce) await sleep(500);
      else { const k = i++ % 5; note.textContent = NAMES[k]; await go(POS[k], 2.4 * BEAT); await sleep(500); }
    }
  })();
  requestAnimationFrame(loop);
  window.Ballet = { cue(name) {
    if (!SEQ[name]) return;
    pending = name;
    if (name === 'turn' && anim) { const r = anim.res; anim = null; spin = 0; r(); }
  } };
})();

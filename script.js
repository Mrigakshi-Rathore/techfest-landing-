(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- LED wall (2D canvas) ---------- */
  const hero = document.getElementById('hero');
  const cv = document.getElementById('wall');
  const ctx = cv.getContext('2d');
  const PITCH = 14;
  let cols, rows, lit, W, H, dpr;
  const mouse = { x: -999, y: -999 };
  const pulses = [];

  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / PITCH); rows = Math.ceil(H / PITCH);

    // sample "30" into a lit-dot mask
    const off = document.createElement('canvas');
    off.width = cols; off.height = rows;
    const o = off.getContext('2d');
    const narrow = W < 760;
    const size = narrow ? 200 / PITCH : Math.min(rows * 0.95, cols * 0.5);
    o.font = `800 ${size}px "Bricolage Grotesque", sans-serif`;
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText('30', narrow ? cols * 0.5 : cols * 0.72, narrow ? rows - 100 / PITCH : rows * 0.5);
    const d = o.getImageData(0, 0, cols, rows).data;
    lit = new Uint8Array(cols * rows);
    for (let i = 0; i < lit.length; i++) lit[i] = d[i * 4 + 3] > 128 ? 1 : 0;
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * PITCH + PITCH / 2, py = y * PITCH + PITCH / 2;
        const on = lit[y * cols + x];
        let glow = 0;
        const dx = px - mouse.x, dy = py - mouse.y;
        const md = Math.sqrt(dx * dx + dy * dy);
        if (md < 140) glow = 1 - md / 140;
        for (const p of pulses) {
          const pd = Math.abs(Math.hypot(px - p.x, py - p.y) - p.r);
          if (pd < 40) glow = Math.max(glow, (1 - pd / 40) * p.a);
        }
        const flick = on && !reduce ? 0.9 + 0.1 * Math.sin(t / 700 + x * 0.6 + y * 0.4) : 1;
        let r = 1.4, a = 0.14, c = '255,255,255';
        if (on) { r = 4.4 * flick; a = 1; c = '255,178,26'; }
        if (glow > 0) {
          r += glow * (on ? 1.2 : 2.6);
          a = Math.min(1, a + glow * 0.85);
          if (!on) c = '255,225,150';
        }
        ctx.fillStyle = `rgba(${c},${a})`;
        ctx.beginPath(); ctx.arc(px, py, r, 0, 6.2832); ctx.fill();
      }
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i]; p.r += 9; p.a -= 0.012;
      if (p.a <= 0) pulses.splice(i, 1);
    }
    if (!reduce) requestAnimationFrame(draw);
  }

  hero.addEventListener('pointermove', e => {
    const b = hero.getBoundingClientRect();
    mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top;
    if (reduce) draw(0);
  });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  hero.addEventListener('pointerdown', e => {
    if (e.target.closest('a')) return;
    const b = hero.getBoundingClientRect();
    pulses.push({ x: e.clientX - b.left, y: e.clientY - b.top, r: 0, a: 1 });
    if (reduce) draw(0);
  });

  // intro pulse from the "30"
  function start() {
    layout();
    if (!reduce) pulses.push({ x: W < 760 ? W * 0.5 : W * 0.72, y: W < 760 ? H - 100 : H * 0.5, r: 0, a: 1 });
    requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { layout(); if (reduce) draw(0); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);

  /* ---------- countdown ---------- */
  const target = new Date('2026-12-16T00:00:00+05:30').getTime();
  const ids = ['d', 'h', 'm', 's'].map(k => document.getElementById('cd-' + k));
  function tick() {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach((n, i) => ids[i].textContent = String(n).padStart(2, '0'));
  }
  tick(); setInterval(tick, 1000);

  /* ---------- count-up stats ---------- */
  const nf = new Intl.NumberFormat('en-IN');
  const dds = document.querySelectorAll('[data-count]');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    const end = +e.target.dataset.count, suf = e.target.dataset.suffix || '';
    if (reduce) { e.target.textContent = nf.format(end) + suf; return; }
    const t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / 1200);
      e.target.textContent = nf.format(Math.round(end * (1 - Math.pow(1 - k, 3)))) + (k === 1 ? suf : '');
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }), { threshold: 0.6 });
  dds.forEach(d => io.observe(d));

  /* ---------- competitions ---------- */
  const COMPS = [
    { n: 'Meshmerize', c: 'robotics', t: 'Robotics', d: 'Build a line follower that explores a maze, maps it and retraces the shortest path.', p: '', s: 'Registration closed 30 Sep' },
    { n: 'ThetaShift', c: 'robotics', t: 'Robotics', d: 'One six-minute run to clear the course and score as high as you can.', p: '', s: 'Finale 16–18 Dec' },
    { n: 'RoboReach', c: 'robotics', t: 'Robotics', d: 'Drive a robotic arm through precise pick-and-place tasks.', p: '₹4.8 lakh', s: 'Combined zonal prize pool' },
    { n: 'ZeroCode', c: 'software', t: 'Software and AI', d: 'Build a working app in a sprint with prompts, then demo it to the judges.', p: '', s: 'Registration closed 30 Sep' },
    { n: 'National Probability Challenge', c: 'quant', t: 'Quant, with Jane Street', d: 'Probability, combinatorics and expected-value puzzles, from online tests to an offline final.', p: '₹3.8 lakh', s: 'Final 16 Dec' },
    { n: 'India @ 71/100', c: 'impact', t: 'Social impact', d: 'Propose practical, evidence-based fixes for challenges faced by underserved communities.', p: '₹1 lakh', s: 'Final 16–18 Dec' }
  ];
  const list = document.getElementById('list');
  function render(f) {
    list.innerHTML = '';
    COMPS.filter(x => f === 'all' || x.c === f).forEach(x => {
      const li = document.createElement('li'); li.className = 'item';
      const a = document.createElement('div');
      const h = document.createElement('h3'); h.textContent = x.n;
      const tg = document.createElement('span'); tg.className = 'tag'; tg.textContent = x.t;
      a.append(h, tg);
      const p = document.createElement('p'); p.textContent = x.d;
      const z = document.createElement('div'); z.className = 'prize';
      z.textContent = x.p || '';
      const sm = document.createElement('small'); sm.textContent = x.s; z.append(sm);
      li.append(a, p, z); list.append(li);
    });
  }
  render('all');
  document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.chip').forEach(c => { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
    b.classList.add('on'); b.setAttribute('aria-pressed', 'true');
    render(b.dataset.f);
  }));
})();

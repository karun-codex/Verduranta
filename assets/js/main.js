/* Verduranta · landing page interactions
   - Lenis smooth scroll + GSAP ScrollTrigger
   - Ferns, leaves, drops and roots are drawn in code (no stock images)
   - Pinned "produce" story inspired by the scroll reference video
*/
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- seeded random so ferns look the same on every load ---------- */
  let seed = 7;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };

  /* ================= SVG ART (made in code) ================= */
  const leafPath = 'M0,-50 C28,-34 30,22 0,50 C-30,22 -28,-34 0,-50Z';
  const art = {
    leaf: c => `<svg viewBox="-55 -55 110 110"><path d="${leafPath}" fill="${c}"/><path d="M0,-44 L0,48" stroke="rgba(255,255,255,.35)" stroke-width="2.5" fill="none"/><path d="M0,-12 L15,-24 M0,6 L18,-6 M0,-12 L-15,-24 M0,6 L-18,-6 M0,24 L14,14 M0,24 L-14,14" stroke="rgba(255,255,255,.2)" stroke-width="1.6" fill="none"/></svg>`,
    basil: c => `<svg viewBox="-55 -55 110 110"><path d="M0,-46 C34,-40 40,10 0,50 C-40,10 -34,-40 0,-46Z" fill="${c}"/><path d="M0,-40 Q3,5 0,48" stroke="rgba(255,255,255,.4)" stroke-width="2.5" fill="none"/></svg>`,
    kale: c => `<svg viewBox="-55 -55 110 110"><path d="M0,-50 C10,-46 16,-38 12,-32 C24,-30 28,-20 20,-14 C32,-10 32,2 22,6 C32,12 28,24 18,26 C22,36 12,46 0,50 C-12,46 -22,36 -18,26 C-28,24 -32,12 -22,6 C-32,2 -32,-10 -20,-14 C-28,-20 -24,-30 -12,-32 C-16,-38 -10,-46 0,-50Z" fill="${c}"/><path d="M0,-44 L0,48" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/></svg>`,
    drop: () => `<svg viewBox="-30 -40 60 80"><path d="M0,-36 C14,-14 24,0 24,12 A24,24 0 0 1 -24,12 C-24,0 -14,-14 0,-36Z" fill="rgba(220,240,255,.18)" stroke="rgba(252,253,209,.55)" stroke-width="1.5"/><ellipse cx="-8" cy="8" rx="5" ry="9" fill="rgba(255,255,255,.55)"/></svg>`,
    tomato: () => `<svg viewBox="-55 -55 110 110"><defs><radialGradient id="tg" cx=".35" cy=".35"><stop offset="0" stop-color="#ff8a6a"/><stop offset=".55" stop-color="#e5341b"/><stop offset="1" stop-color="#a51d0c"/></radialGradient></defs><circle r="42" cy="6" fill="url(#tg)"/><ellipse cx="-14" cy="-10" rx="9" ry="6" fill="rgba(255,255,255,.45)"/><path d="M0,-34 L8,-48 L6,-34 L22,-40 L10,-30 L24,-24 L6,-26 L0,-14 L-6,-26 L-24,-24 L-10,-30 L-22,-40 L-6,-34 L-8,-48Z" fill="#2f7d2a"/></svg>`,
    seed: c => `<svg viewBox="-20 -20 40 40"><ellipse rx="9" ry="14" fill="${c}"/></svg>`
  };

  /* A fern frond: curved stem with leaflets shrinking toward the tip */
  function fern(len, color, curl) {
    const n = 22, pts = [];
    let p = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = Math.sin(t * curl) * len * 0.12, y = -t * len;
      pts.push([x, y, t]);
    }
    const stem = 'M' + pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' L');
    pts.slice(1, -1).forEach(([x, y, t], i) => {
      const s = (1 - t) * len * 0.2 + len * 0.02;
      [-1, 1].forEach(side => {
        const a = side * (62 - t * 25) * Math.PI / 180;
        const ex = x + Math.sin(a) * s, ey = y - Math.cos(a) * s * 0.55 + s * 0.12;
        const mx = (x + ex) / 2, my = (y + ey) / 2, w = s * 0.2;
        const nx = -(ey - y) / s * w, ny = (ex - x) / s * w;
        p += `M${x.toFixed(1)},${y.toFixed(1)} Q${(mx + nx).toFixed(1)},${(my + ny).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)} Q${(mx - nx).toFixed(1)},${(my - ny).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}Z`;
      });
    });
    const pad = len * 0.35;
    return `<svg viewBox="${-pad} ${-len - 10} ${pad * 2} ${len + 20}" width="${pad * 2}" height="${len + 20}"><path d="${stem}" stroke="${color}" stroke-width="${len / 160}" fill="none"/><path d="${p}" fill="${color}"/></svg>`;
  }

  const fernGreens = ['#0b4a17', '#0f5c1f', '#14702a', '#1c8a35', '#0a3d12'];
  $$('[data-ferns]').forEach(box => {
    const count = +box.dataset.ferns;
    for (let i = 0; i < count; i++) {
      const depth = rnd(0.3, 1);
      const len = 360 + depth * 520;
      const wrap = document.createElement('div');
      wrap.innerHTML = fern(len, fernGreens[i % fernGreens.length], rnd(-2, 2));
      const svg = wrap.firstChild;
      const left = i % 2 ? rnd(55, 105) : rnd(-15, 30);
      Object.assign(svg.style, {
        left: left + '%', top: rnd(20, 90) + '%',
        transform: `translate(-50%,-30%) rotate(${(left > 50 ? -1 : 1) * rnd(20, 70)}deg)`,
        opacity: (0.25 + depth * 0.5).toFixed(2),
        filter: depth < 0.55 ? `blur(${(6 - depth * 8).toFixed(1)}px)` : 'none'
      });
      svg.dataset.depth = depth.toFixed(2);
      box.appendChild(svg);
    }
  });

  /* ================= PARTICLES ================= */
  function makeParticles(box, kinds, count) {
    box.innerHTML = '';
    const list = [];
    for (let i = 0; i < count; i++) {
      const k = kinds[i % kinds.length];
      const el = document.createElement('span');
      el.className = 'pt';
      const size = k.size[0] + Math.random() * (k.size[1] - k.size[0]);
      el.style.width = el.style.height = size + 'px';
      el.innerHTML = art[k.type](k.color);
      el.dataset.depth = (0.3 + Math.random() * 0.9).toFixed(2);
      box.appendChild(el);
      list.push(el);
    }
    return list;
  }
  function scatter(list, box, avoidCenter) {
    const w = box.clientWidth, h = box.clientHeight;
    list.forEach((el, i) => {
      let x, y, tries = 0;
      do {
        x = Math.random() * w; y = Math.random() * h; tries++;
      } while (avoidCenter && tries < 20 && Math.hypot(x - w / 2, y - h / 2) < Math.min(w, h) * 0.28);
      el._x = x; el._y = y;
    });
  }

  /* ================= FALLBACK WITHOUT GSAP ================= */
  const hasGSAP = window.gsap && window.ScrollTrigger;
  if (!hasGSAP || reduce) {
    $$('[data-rise]').forEach(e => { e.style.opacity = 1; e.style.transform = 'none'; });
    if (!hasGSAP) doc.classList.add('no-js');
    setupUI();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const t = id === '#top' ? 0 : $(id);
    if (t === null) return;
    e.preventDefault();
    closeMenu();
    lenis.scrollTo(t, { offset: id === '#top' ? 0 : -10, duration: 1.4 });
    if (a.dataset.enquire) { const s = $('[data-type]'); if (s) s.value = a.dataset.enquire; }
  }));

  /* ---------- split headings into lines ---------- */
  function splitLines(el) {
    const html = el.innerHTML;
    // wrap words, keep <em>
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const words = [];
    tmp.childNodes.forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(w => w.trim() && words.push({ t: w }));
      else n.textContent.split(/\s+/).forEach(w => w && words.push({ t: w, em: true }));
    });
    el.innerHTML = words.map(w => `<span class="wd">${w.em ? '<em>' + w.t + '</em>' : w.t}</span>`).join(' ');
    const spans = $$('.wd', el); let lines = [], top = null, cur;
    spans.forEach(s => { const y = s.offsetTop; if (y !== top) { cur = []; lines.push(cur); top = y; } cur.push(s.outerHTML); });
    el.innerHTML = lines.map(l => `<span class="ln"><span>${l.join(' ')}</span></span>`).join('');
    return $$('.ln>span', el);
  }
  document.fonts.ready.then(() => {
    $$('[data-split]').forEach(el => {
      const lines = splitLines(el);
      const inHero = el.closest('[data-hero]');
      gsap.to(lines, {
        y: 0, duration: 1.2, ease: 'expo.out', stagger: 0.1, delay: inHero ? 0.2 : 0,
        scrollTrigger: inHero ? null : { trigger: el, start: 'top 85%' }
      });
    });
    ScrollTrigger.refresh();
  });

  /* ---------- rise-in elements ---------- */
  $$('[data-rise]').forEach(el => {
    const inHero = el.closest('[data-hero]');
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', delay: inHero ? 0.55 + Math.random() * 0.3 : 0,
      scrollTrigger: inHero ? null : { trigger: el, start: 'top 88%' } });
  });
  $$('[data-stagger]').forEach(g => {
    gsap.from(g.children, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.09,
      scrollTrigger: { trigger: g, start: 'top 82%' } });
  });

  /* ---------- fern parallax ---------- */
  $$('[data-ferns]').forEach(box => {
    $$('svg', box).forEach(svg => {
      const d = +svg.dataset.depth;
      gsap.fromTo(svg, { y: 120 * d }, { y: -220 * d, ease: 'none',
        scrollTrigger: { trigger: box.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* ================= HERO ================= */
  const hero = $('[data-hero]');
  const heroBox = $('[data-particles="hero"]');
  const heroPts = makeParticles(heroBox, [
    { type: 'leaf', color: '#3f9a2f', size: [26, 54] }, { type: 'drop', size: [16, 30] },
    { type: 'basil', color: '#1c9346', size: [22, 44] }, { type: 'drop', size: [10, 20] },
    { type: 'leaf', color: '#9BCA3B', size: [18, 34] }
  ], innerWidth < 700 ? 9 : 15);
  scatter(heroPts, heroBox, true);
  heroPts.forEach(el => {
    gsap.set(el, { x: el._x, y: el._y, rotation: Math.random() * 360, opacity: 0, scale: 0.4 });
    gsap.to(el, { opacity: 1, scale: 1, duration: 1.4, delay: 0.4 + Math.random() * 0.8, ease: 'expo.out' });
    gsap.to(el, { y: '+=' + (14 + Math.random() * 18), rotation: '+=' + (Math.random() * 30 - 15), duration: 2.5 + Math.random() * 2.5, repeat: -1, yoyo: true, ease: 'sine.inOut' });
  });
  const plant = $('[data-plant]');
  gsap.from(plant, { y: 80, scale: 0.85, opacity: 0, duration: 1.8, ease: 'expo.out', delay: 0.1 });
  gsap.to(plant, { rotation: 2, y: -10, duration: 4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.9 });

  // scroll: plant lifts and grows, particles drift up at different speeds, giant word slides
  const heroTL = gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  heroTL.to('[data-stage]', { yPercent: -18, scale: 1.08, ease: 'none' }, 0)
        .to('[data-hero-word] span:first-child', { xPercent: -30, ease: 'none' }, 0)
        .to('[data-hero-word] span:last-child', { xPercent: 30, ease: 'none' }, 0)
        .to('.hero__copy', { yPercent: -12, opacity: 0.2, ease: 'none' }, 0);
  heroPts.forEach(el => heroTL.to(el, { yPercent: -300 * el.dataset.depth, ease: 'none' }, 0));

  // mouse parallax on desktop
  if (matchMedia('(pointer:fine)').matches) {
    const qx = gsap.quickTo('[data-stage] .hero__plant', 'x', { duration: 1, ease: 'power3' });
    const fx = heroPts.map(el => ({ el, x: gsap.quickTo(el, 'xPercent', { duration: 1.2, ease: 'power3' }) }));
    hero.addEventListener('pointermove', e => {
      const nx = e.clientX / innerWidth - 0.5;
      qx(nx * -18);
      fx.forEach(f => f.x(nx * 60 * f.el.dataset.depth));
    });
  }

  /* ---------- stats count-up ---------- */
  $$('[data-count]').forEach(b => {
    const end = +b.dataset.count, pre = b.dataset.prefix || '', suf = b.dataset.suffix || '';
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 2, ease: 'power3.out', delay: 0.8, onUpdate: () => b.textContent = pre + Math.round(o.v) + suf });
  });
  gsap.from('.stat', { y: 40, opacity: 0, duration: 1.2, stagger: 0.08, ease: 'expo.out', delay: 0.7 });

  /* ---------- marquee driven by scroll ---------- */
  const track = $('.marquee__track');
  let mx = 0, vel = 0;
  lenis.on('scroll', e => { vel = e.velocity; });
  gsap.ticker.add(() => {
    mx -= 0.6 + Math.abs(vel) * 0.25;
    const half = track.scrollWidth / 2;
    if (-mx > half) mx += half;
    track.style.transform = `translate3d(${mx}px,0,0)`;
  });

  /* ---------- story: words light up as you read ---------- */
  $$('[data-reveal-words]').forEach(p => {
    p.innerHTML = p.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
    gsap.to($$('.w', p), { opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });

  /* ================= HYDROPONICS: roots in flowing water ================= */
  const roots = $('[data-roots]');
  if (roots) {
    const W = 1200, H = 260, cups = 6;
    let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet">
      <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb3c8" stop-opacity=".35"/><stop offset="1" stop-color="#0e5f31" stop-opacity=".05"/></linearGradient></defs>
      <rect x="0" y="120" width="${W}" height="120" rx="20" fill="url(#wg)"/>
      <path data-wave d="" fill="none" stroke="rgba(252,253,209,.5)" stroke-width="1.5"/>
      <path data-wave2 d="" fill="none" stroke="rgba(252,253,209,.25)" stroke-width="1"/>`;
    for (let i = 0; i < cups; i++) {
      const cx = (W / cups) * (i + 0.5);
      // roots
      for (let r = 0; r < 7; r++) {
        const dx = (r - 3) * 7, len = 70 + Math.random() * 60;
        s += `<path class="root" d="M${cx + dx * 0.4},110 C${cx + dx},${140} ${cx + dx * 1.8 + (Math.random() * 20 - 10)},${150 + len * 0.4} ${cx + dx * 2.2},${110 + len}" stroke="rgba(252,253,209,.55)" stroke-width="1.2" fill="none"/>`;
      }
      // net cup + sprout
      s += `<path d="M${cx - 22},96 L${cx + 22},96 L${cx + 15},118 L${cx - 15},118Z" fill="#0b2a0f" stroke="rgba(252,253,209,.4)"/>
        <g class="sprout" style="transform-origin:${cx}px 96px">
          <path d="M${cx},96 C${cx},70 ${cx - 2},50 ${cx},30" stroke="#5fae3a" stroke-width="3" fill="none"/>
          <path d="M${cx},52 C${cx - 30},40 ${cx - 44},14 ${cx - 40},4 C${cx - 18},8 ${cx - 4},28 ${cx},52Z" fill="#3f9a2f"/>
          <path d="M${cx},44 C${cx + 26},30 ${cx + 40},8 ${cx + 38},-2 C${cx + 16},2 ${cx + 4},22 ${cx},44Z" fill="#9BCA3B"/>
        </g>`;
    }
    s += `<text x="12" y="252" fill="rgba(252,253,209,.5)" font-family="DM Sans" font-size="12" letter-spacing="3">NUTRIENT-RICH WATER, RECIRCULATED</text></svg>`;
    roots.innerHTML = s;
    const wave = $('[data-wave]', roots), wave2 = $('[data-wave2]', roots);
    let ph = 0;
    const draw = () => {
      ph += 0.03;
      const mk = (amp, off, y) => { let d = `M0,${y}`; for (let x = 0; x <= W; x += 20) d += ` L${x},${(y + Math.sin(x / 70 + ph + off) * amp).toFixed(1)}`; return d; };
      wave.setAttribute('d', mk(5, 0, 122)); wave2.setAttribute('d', mk(3, 2, 132));
    };
    const rootEls = $$('.root', roots);
    rootEls.forEach(r => { const l = r.getTotalLength(); r.style.strokeDasharray = l; r.style.strokeDashoffset = l; });
    gsap.to(rootEls, { strokeDashoffset: 0, stagger: 0.01, ease: 'none', scrollTrigger: { trigger: roots, start: 'top 85%', end: 'bottom 40%', scrub: true } });
    gsap.from($$('.sprout', roots), { scale: 0, stagger: 0.08, ease: 'back.out(2)', duration: 1, scrollTrigger: { trigger: roots, start: 'top 75%' } });
    ScrollTrigger.create({ trigger: roots, start: 'top bottom', end: 'bottom top', onToggle: st => st.isActive ? gsap.ticker.add(draw) : gsap.ticker.remove(draw) });
  }

  /* bubbles */
  const bub = $('[data-bubbles]');
  if (bub) for (let i = 0; i < 18; i++) {
    const b = document.createElement('span'), sz = 6 + Math.random() * 18;
    Object.assign(b.style, { width: sz + 'px', height: sz + 'px', left: Math.random() * 100 + '%', animationDuration: (9 + Math.random() * 12) + 's', animationDelay: (-Math.random() * 20) + 's' });
    b.style.setProperty('--dx', (Math.random() * 80 - 40) + 'px');
    bub.appendChild(b);
  }

  /* ================= PRODUCE: pinned scroll story ================= */
  const produce = [
    { name: 'Lettuce', word: 'Lettuce', tag: 'Crisp & Fresh', wt: '100 g', img: 'lettuce', bg: '#E7EFB4', fg: '#002D04', parts: [{ type: 'leaf', color: '#9BCA3B', size: [30, 70] }, { type: 'drop', size: [14, 26] }] },
    { name: 'Cherry Tomatoes', word: 'Tomato', tag: 'Bursting with Goodness', wt: '250 g', img: 'tomato', bg: '#EE4423', fg: '#FCFDD1', parts: [{ type: 'tomato', size: [34, 76] }, { type: 'leaf', color: '#2f7d2a', size: [22, 40] }] },
    { name: 'Kale', word: 'Kale', tag: 'Nutrient Rich', wt: '100 g', img: 'kale', bg: '#19552A', fg: '#FCFDD1', parts: [{ type: 'kale', color: '#3f8f3a', size: [36, 80] }, { type: 'kale', color: '#9BCA3B', size: [24, 44] }] },
    { name: 'Basil', word: 'Basil', tag: 'Fresh & Fragrant', wt: '50 g', img: 'basil', bg: '#9BCA3B', fg: '#002D04', parts: [{ type: 'basil', color: '#1c9346', size: [30, 66] }, { type: 'basil', color: '#0e5f31', size: [20, 40] }] },
    { name: 'Spinach', word: 'Spinach', tag: 'Green Goodness', wt: '100 g', img: 'spinach', bg: '#002D04', fg: '#FCFDD1', parts: [{ type: 'leaf', color: '#2a7a2a', size: [34, 74] }, { type: 'drop', size: [14, 28] }] }
  ];
  const pin = $('.produce__pin');
  const pbg = $('[data-pbg]'), pword = $('[data-pword]'), pimg = $('[data-pimg]'), disc = $('[data-disc]'), ring = $('[data-pring]');
  const pBox = $('[data-particles="produce"]');
  const listItems = $$('[data-plist] li');
  produce.forEach(p => { const i = new Image(); i.src = `assets/img/${p.img}.jpg`; });
  const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  let cur = -1, pPts = [];

  function showProduce(i, dir) {
    if (i === cur) return;
    const p = produce[i], first = cur === -1;
    cur = i;
    pin.style.setProperty('--fg', p.fg);
    gsap.to(pin, { color: p.fg, duration: 0.6 });
    gsap.to(pbg, { backgroundColor: p.bg, duration: first ? 0 : 0.8, ease: 'power2.inOut' });
    // giant word: letters fly in
    pword.innerHTML = `<span>${p.word.split('').map(c => `<b style="display:inline-block">${c}</b>`).join('')}</span>`;
    pword.style.color = hexA(p.fg, 0.1);
    gsap.from($$('b', pword), { yPercent: dir >= 0 ? 110 : -110, opacity: 0, rotation: dir >= 0 ? 8 : -8, duration: 0.9, stagger: 0.035, ease: 'expo.out' });
    // disc swap
    if (first) pimg.src = `assets/img/${p.img}.jpg`;
    else gsap.timeline()
      .to(disc, { scale: 0.6, rotation: '+=' + 90 * dir, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: () => { pimg.src = `assets/img/${p.img}.jpg`; } })
      .to(disc, { scale: 1, opacity: 1, duration: 0.8, ease: 'back.out(1.6)' });
    // text
    $('[data-pnum]').textContent = String(i + 1).padStart(2, '0');
    $('[data-pname]').textContent = p.name;
    $('[data-ptag]').textContent = p.tag;
    $('[data-pwt]').textContent = p.wt;
    gsap.fromTo(['[data-pname]', '[data-ptag]', '[data-pwt]'], { y: 30 * dir || 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'expo.out' });
    listItems.forEach((li, k) => li.classList.toggle('is-on', k === i));
    // particles burst out from the centre
    gsap.to(pPts, { opacity: 0, scale: 0.3, duration: 0.3, onComplete: old => {} });
    const fresh = makeParticles(pBox, p.parts, innerWidth < 700 ? 8 : 14);
    scatter(fresh, pBox, true);
    const cx = pBox.clientWidth / 2, cy = pBox.clientHeight / 2;
    fresh.forEach(el => {
      gsap.fromTo(el, { x: cx, y: cy, scale: 0.2, opacity: 0, rotation: Math.random() * 360 },
        { x: el._x, y: el._y, scale: 1, opacity: 1, rotation: '+=' + (Math.random() * 120 - 60), duration: 1.3, ease: 'expo.out' });
      gsap.to(el, { y: '+=' + (10 + Math.random() * 16), duration: 2 + Math.random() * 2, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 1.3 });
    });
    pPts = fresh;
  }

  showProduce(0, 1);
  ScrollTrigger.create({
    trigger: pin, start: 'top top', end: () => '+=' + innerHeight * 4.5, pin: true, scrub: true, anticipatePin: 1,
    onUpdate: st => {
      const seg = st.progress * produce.length;
      const i = Math.min(produce.length - 1, Math.floor(seg));
      showProduce(i, st.direction);
      ring.style.strokeDashoffset = 1 - Math.min(1, seg - i);
      gsap.set(pimg, { rotation: st.progress * 160 });
      gsap.set(pBox, { y: -st.progress * 80 });
    }
  });

  /* ---------- catalogue book tilts with scroll ---------- */
  gsap.fromTo('[data-book]', { rotationY: -38, rotationX: 14, y: 60 }, { rotationY: -10, rotationX: 4, y: -10, ease: 'none',
    scrollTrigger: { trigger: '[data-cat]', start: 'top bottom', end: 'center center', scrub: true } });
  gsap.from('[data-cat]', { scale: 0.92, borderRadius: 60, opacity: 0.5, ease: 'none', scrollTrigger: { trigger: '[data-cat]', start: 'top bottom', end: 'top 40%', scrub: true } });

  /* ---------- process line ---------- */
  gsap.to('[data-pline]', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-process] .steps', start: 'top 80%', end: 'bottom 55%', scrub: true } });
  gsap.from('.step', { y: 50, opacity: 0, stagger: 0.12, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '[data-process] .steps', start: 'top 78%' } });

  setupUI(lenis);

  /* ================= UI (menu, nav, form) ================= */
  function closeMenu() {
    const b = $('[data-burger]'), m = $('[data-menu]');
    if (!b || b.getAttribute('aria-expanded') !== 'true') return;
    b.setAttribute('aria-expanded', 'false'); m.hidden = true; lenis && lenis.start();
  }
  function setupUI(l) {
    const b = $('[data-burger]'), m = $('[data-menu]');
    b.addEventListener('click', () => {
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); m.hidden = !open;
      if (l) open ? l.stop() : l.start();
    });
    m.addEventListener('click', e => { if (e.target.closest('a') && !l) { b.setAttribute('aria-expanded', 'false'); m.hidden = true; } });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !m.hidden) { b.setAttribute('aria-expanded', 'false'); m.hidden = true; l && l.start(); b.focus(); } });

    // hide nav on scroll down, show on scroll up
    const nav = $('[data-nav]'); let last = 0;
    addEventListener('scroll', () => {
      const y = scrollY;
      nav.classList.toggle('is-hidden', y > 200 && y > last && m.hidden);
      last = y;
      // active link
      $$('.nav__links a').forEach(a => {
        const s = $(a.getAttribute('href')); if (!s) return;
        const r = s.getBoundingClientRect();
        a.classList.toggle('is-on', r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.4);
      });
    }, { passive: true });

    // enquiry form (preview: not connected to email yet)
    const f = $('[data-form]'), msg = $('[data-formmsg]');
    f.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', f).forEach(i => { const bad = !i.value.trim() || (i.type === 'email' && !/^\S+@\S+\.\S+$/.test(i.value)); i.setAttribute('aria-invalid', bad); if (bad) ok = false; });
      msg.textContent = ok ? 'Thank you! (Preview: this form is not connected to email yet.)' : 'Please add your name and a valid email.';
    });
  }
})();

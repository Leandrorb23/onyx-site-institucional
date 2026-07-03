/* ONYX · camada de motion (Anime.js v4, auto-hospedado)
   Progressiva: cada bloco checa presença; se o import falhar, o CSS
   estático segue legível. Respeita prefers-reduced-motion. */
(async () => {
try{
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!motionOK) return;
  const { animate, createTimeline, stagger, svg, createSpring, utils } = await import('../vendor/anime.esm.min.js');
  const desktop = window.matchMedia('(min-width: 900px) and (pointer: fine)').matches;
  const $ = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));

  const splitWords = (el, cls) => {
    const out = [];
    /* dentro de .metal o background-clip:text quebra em filhos transformados;
       cada palavra carrega o próprio gradiente */
    const walk = (node, inMetal) => {
      Array.from(node.childNodes).forEach(n => {
        if(n.nodeType === 3){
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if(!part) return;
            if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement('span');
            w.className = inMetal ? cls + ' metal' : cls;
            w.textContent = part;
            frag.appendChild(w); out.push(w);
          });
          node.replaceChild(frag, n);
        } else if(n.nodeType === 1 && !n.classList.contains(cls)){
          if(n.children.length === 0 && !/\s/.test(n.textContent.trim())){
            const w = document.createElement('span'); w.className = cls;
            n.parentNode.insertBefore(w, n); w.appendChild(n); out.push(w);
          } else walk(n, inMetal || n.classList.contains('metal'));
        }
      });
    };
    walk(el, !!el.closest('.metal'));
    return out;
  };
  const onEnter = (el, cb, threshold) => {
    if(!el) return;
    new IntersectionObserver((es, obs) => es.forEach(e => { if(e.isIntersecting){ obs.disconnect(); cb(); } }),
      { threshold: threshold || .3 }).observe(el);
  };

  /* ---- M1 · O ACENDIMENTO (hero, só na home) ---- */
  const stone = document.getElementById('stoneImg');
  const heroH = document.getElementById('heroH');
  if(stone && heroH){
    const heroWords = [];
    $$('.hero-h .line').forEach(line => { heroWords.push(...splitWords(line, 'lw')); });
    const heroAfter = ['#heroSub', '#heroCta'].map(s => $(s)).filter(Boolean);
    const kicker = $('.hero-body .kicker');
    utils.set(stone, { opacity: 0, scale: .96 });
    utils.set(heroWords, { opacity: 0, translateY: '0.9em' });
    utils.set(heroAfter, { opacity: 0, translateY: 16 });
    if(kicker) utils.set(kicker, { opacity: 0 });
    const ignite = createTimeline({ defaults: { ease: 'out(4)' } });
    ignite.add(stone, { opacity: 1, scale: 1, duration: 1200, ease: 'outExpo' }, 100);
    if(kicker) ignite.add(kicker, { opacity: 1, duration: 700 }, 300);
    ignite.add(heroWords, { opacity: 1, translateY: 0, duration: 900, delay: stagger(80), ease: 'out(5)' }, 400)
          .add(heroAfter, { opacity: 1, translateY: 0, duration: 700, delay: stagger(90) }, 1000);

    const sheen = document.getElementById('sheen');
    if(sheen){
      let heroVisible = true;
      const sweep = () => animate(sheen, { translateX: ['-170%', '170%'], duration: 2400, ease: 'inOut(2)' });
      setTimeout(() => { sweep(); setInterval(() => { if(heroVisible) sweep(); }, 12000); }, 1800);
      new IntersectionObserver(es => es.forEach(e => { heroVisible = e.isIntersecting; })).observe($('.hero'));
    }
    if(desktop){
      const heroBody = document.getElementById('heroBody');
      const hero = $('.hero');
      let hTick = false;
      addEventListener('scroll', () => {
        if(hTick) return; hTick = true;
        requestAnimationFrame(() => {
          const p = Math.min(Math.max(window.scrollY / (hero.offsetHeight * .9), 0), 1);
          stone.style.translate = '0 ' + (-p * 12) + '%';
          stone.style.scale = String(1 - p * .08);
          if(heroBody) heroBody.style.opacity = String(1 - Math.max(0, (p - .45) / .55));
          hTick = false;
        });
      }, { passive: true });
    }
  }

  /* ---- STATEMENT ---- */
  const stmt = document.getElementById('stmt');
  if(stmt){
    const stmtWords = splitWords(stmt, 'sw');
    utils.set(stmtWords, { opacity: 0, translateY: 18 });
    onEnter(stmt, () => animate(stmtWords, { opacity: 1, translateY: 0, duration: 800, delay: stagger(60), ease: 'out(4)' }), .4);
  }
  const pulse = document.getElementById('pulsePath');
  if(pulse){
    const [pd] = svg.createDrawable(pulse);
    utils.set([pd], { draw: '0 0' });
    onEnter($('.pulse-line'), () => animate([pd], { draw: '0 1', duration: 900, ease: 'out(3)' }), .5);
  }

  /* ---- SOLUÇÕES: entrada em stagger + hover spring ---- */
  const idx = document.getElementById('idx');
  if(idx){
    const rows = $$('#idx .row');
    utils.set(rows, { opacity: 0, translateY: 28 });
    onEnter(idx, () => animate(rows, { opacity: 1, translateY: 0, duration: 800, delay: stagger(80), ease: 'out(4)' }), .1);
    if(desktop){
      const springIn = createSpring({ stiffness: 120, damping: 14 });
      rows.forEach(row => {
        const h = row.querySelector('h3');
        row.addEventListener('pointerenter', () => animate(h, { translateX: 14, ease: springIn }));
        row.addEventListener('pointerleave', () => animate(h, { translateX: 0, ease: springIn }));
      });
    }
  }

  /* ---- M2 · A LAPIDAÇÃO (só na página do método) ---- */
  const lap = $('.lap');
  if(lap && document.getElementById('lapSeam')){
    const seam = svg.createDrawable('#lapSeam, #lapSeamHi');
    const rim = svg.createDrawable('#lapRim');
    const allDraw = [...seam, ...rim];
    const steps = $$('.lap-step');
    const dots = $$('#lapProgress i');
    const ghost = document.getElementById('lapGhost');
    const ROMANS = ['i','ii','iii','iv','v','vi'];
    if(desktop){
      document.body.classList.add('pin-on');
      allDraw.forEach(d => utils.set(d, { draw: '0 0' }));
      let current = 0;
      if(ghost) ghost.classList.add('on');
      const setChapter = c => {
        if(c === current) return;
        steps[current].classList.remove('on'); if(dots[current]) dots[current].classList.remove('on');
        current = c;
        steps[c].classList.add('on'); if(dots[c]) dots[c].classList.add('on');
        if(ghost) ghost.textContent = ROMANS[c];
      };
      let lTick = false;
      addEventListener('scroll', () => {
        if(lTick) return; lTick = true;
        requestAnimationFrame(() => {
          const r = lap.getBoundingClientRect();
          const total = r.height - innerHeight;
          const p = Math.min(Math.max(-r.top / (total > 0 ? total : 1), 0), 1);
          const chapter = Math.min(5, Math.floor(p * 6));
          utils.set(seam, { draw: '0 ' + Math.min(1, p / 0.80).toFixed(3) });
          utils.set(rim, { draw: '0 ' + Math.min(1, Math.max(0, (p - 0.52) / 0.46)).toFixed(3) });
          setChapter(chapter);
          lap.classList.toggle('done', p > .96);
          lTick = false;
        });
      }, { passive: true });
    } else {
      allDraw.forEach(d => utils.set(d, { draw: '0 0' }));
      onEnter($('.lap-svg'), () => {
        animate(seam, { draw: '0 1', duration: 1500, ease: 'inOut(2)' });
        animate(rim, { draw: '0 1', duration: 1100, delay: 950, ease: 'out(2)' });
        setTimeout(() => lap.classList.add('done'), 2300);
      }, .3);
      utils.set(steps, { opacity: 0, translateY: 22 });
      steps.forEach(s => onEnter(s, () => animate(s, { opacity: 1, translateY: 0, duration: 700, ease: 'out(4)' }), .25));
    }
  }

  /* ---- FICHA: leader lines crescem ---- */
  $$('.ficha .lead-dots').forEach((ld, i) => {
    utils.set(ld, { scaleX: 0 });
    onEnter(ld.closest('.frow'), () => animate(ld, { scaleX: 1, duration: 900, delay: i % 4 * 70, ease: 'out(4)' }), .6);
  });

  /* ---- M3 · A CONVERGÊNCIA ---- */
  const ctaH = document.getElementById('ctaH');
  const ctaSec = $('.cta');
  if(ctaH && ctaSec){
    const ctaWords = splitWords(ctaH, 'cw');
    if(desktop){
      ctaWords.forEach((w, i) => utils.set(w, { translateX: i % 2 ? 48 : -48, opacity: .35 }));
      let cTick = false;
      addEventListener('scroll', () => {
        if(cTick) return; cTick = true;
        requestAnimationFrame(() => {
          const r = ctaSec.getBoundingClientRect();
          const p = Math.min(Math.max((innerHeight * .85 - r.top) / (innerHeight * .6), 0), 1);
          ctaWords.forEach((w, i) => utils.set(w, { translateX: (i % 2 ? 48 : -48) * (1 - p), opacity: .35 + .65 * p }));
          cTick = false;
        });
      }, { passive: true });
    } else {
      utils.set(ctaWords, { opacity: 0, translateY: 16 });
      onEnter(ctaSec, () => animate(ctaWords, { opacity: 1, translateY: 0, duration: 700, delay: stagger(50), ease: 'out(4)' }), .4);
    }
  }

}catch(err){ console.warn('Camada de motion desativada, base estática segue legível:', err); }
})();

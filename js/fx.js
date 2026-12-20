/* المؤثرات: مشهد 3D، سكرول ناعم، أنيميشن، مؤشر الماوس، إمالة الكروت
   كل جزء بيشتغل لحاله؛ إذا مكتبة ما حمّلت، المتجر بضل شغال بدونها. */
window.FX = (() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = window.gsap, ST = G && window.ScrollTrigger;
  if (ST) G.registerPlugin(ST);
  const api = { to(sel) { const el = document.querySelector(sel); if (!el) return; lenis ? lenis.scrollTo(el, { offset: -80 }) : el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); } };

  /* عناوين الأعمدة لجداول الموبايل */
  new MutationObserver(() => {
    for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; }
  }).observe(document.body, { childList: true, subtree: true });

  /* ---------- سكرول ناعم ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    try {
      lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
      if (ST) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    } catch (e) { lenis = null; }
  }
  // إيقاف السكرول ورا النوافذ المفتوحة
  const dlgObs = new MutationObserver(() => {
    const open = !!document.querySelector('dialog[open]');
    document.documentElement.classList.toggle('dlg-open', open);
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  document.querySelectorAll('dialog').forEach(d => dlgObs.observe(d, { attributes: true, attributeFilter: ['open'] }));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href="#products"]'); if (!a) return;
    e.preventDefault(); api.to('#products');
  });

  /* ---------- الهيدر وشريط التقدم ---------- */
  let lastY = 0;
  function onScroll() {
    const y = scrollY, top = $('top');
    top.classList.toggle('solid', y > 60);
    top.classList.toggle('hide', y > lastY + 4 && y > 400 && !document.querySelector('dialog[open]'));
    if (y < lastY - 4) top.classList.remove('hide');
    lastY = y;
    const h = document.documentElement.scrollHeight - innerHeight;
    $('prog').style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- تقسيم النص لكلمات/حروف ---------- */
  function splitWords(el) {
    if (!el || el.dataset.done === el.textContent) return [];
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w"><span>${esc(w)}</span></span>`).join(' ');
    el.dataset.done = el.textContent;
    return el.querySelectorAll('.w>span');
  }
  function splitChars(el) {
    el.innerHTML = [...el.textContent].map(c => `<span class="w"><span>${esc(c)}</span></span>`).join('');
    return el.querySelectorAll('.w>span');
  }

  /* ---------- مشهد 3D ---------- */
  const stages = [...document.querySelectorAll('.stage')].map(el => ({ el, img: el.dataset.img, color: el.dataset.color }));
  const S = { p: 0, mx: 0, my: 0, stage: -1, visible: true };
  let three = null;

  function shadowTexture() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
    const g = x.createRadialGradient(128, 32, 0, 128, 32, 128); g.addColorStop(0, 'rgba(20,18,16,.7)'); g.addColorStop(1, 'rgba(20,18,16,0)');
    x.setTransform(1, 0, 0, .25, 0, 24); x.fillStyle = g; x.fillRect(0, -100, 256, 400);
    return new THREE.CanvasTexture(c);
  }

  // صور القطع الحقيقية (بدون خلفية) على طبقات عشان يصير إلها سماكة وهي بتلف
  function initThree() {
    if (!window.THREE) return false;
    const canvas = $('gl'); let R;
    try { R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    R.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 0, 11);

    const loader = new THREE.TextureLoader(), tex = {};
    const load = st => tex[st.img] || (tex[st.img] = new Promise(ok => loader.load(st.img, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); ok(t); }, undefined, () => ok(null))));
    stages.forEach(load);

    const H = 4.8, LAYERS = 10, plane = new THREE.PlaneGeometry(1, 1);
    const front = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, depthWrite: true });
    const back = new THREE.MeshBasicMaterial({ color: 0x4a443e, alphaTest: 0.95 });
    const piece = new THREE.Group(), flip = new THREE.Group(), floatG = new THREE.Group(), pivot = new THREE.Group();
    for (let i = 0; i < LAYERS; i++) { const m = new THREE.Mesh(plane, i ? back : front); m.position.z = -i * 0.011; if (i) m.scale.setScalar(0.985); m.renderOrder = LAYERS - i; piece.add(m); }
    flip.add(piece); floatG.add(flip); pivot.add(floatG); scene.add(pivot);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
    shadow.position.set(0, -H / 2 - 0.1, -0.8); pivot.add(shadow);
    function apply(t) {
      if (!t) return;
      front.map = t; back.map = t; front.needsUpdate = back.needsUpdate = true;
      piece.scale.set(H * t.image.width / t.image.height, H, 1);
      shadow.scale.x = Math.max(0.6, piece.scale.x / 3);
    }
    if (stages[0]) load(stages[0]).then(apply);

    const N = 380, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 12; pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const dots = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0x141210, size: 0.03, transparent: true, opacity: 0.35, depthWrite: false }));
    scene.add(dots);

    let layout = { x: 0, y: 0, s: 1 };
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      const vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), vw = vh * cam.aspect;
      layout = cam.aspect < 0.85 ? { x: 0, y: -vh * 0.2, s: Math.min(0.6, vh * 0.42 / H) } : { x: -vw / 4.2, y: -0.15, s: Math.min(1, vh * 0.78 / H) };
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    const rot = { y: 0, x: 0 }, clock = new THREE.Clock(), n = Math.max(1, stages.length);
    function frame() {
      requestAnimationFrame(frame);
      if (!S.visible) return;
      const t = clock.getElapsedTime(), local = (S.p * n) % 1;
      let ty = S.mx * 0.45 + (reduce ? 0 : Math.sin(t * 0.5) * 0.18) + (S.p > 0 ? (local - 0.5) * 0.9 : 0);
      ty = Math.max(-0.95, Math.min(0.95, ty));
      const tx = S.my * 0.18 + (reduce ? 0 : Math.sin(t * 0.7) * 0.03);
      rot.y += (ty - rot.y) * 0.07; rot.x += (tx - rot.x) * 0.07;
      floatG.rotation.set(rot.x, rot.y, reduce ? 0 : Math.sin(t * 0.6) * 0.025);
      const f = reduce ? 0 : Math.sin(t * 1.1) * 0.1;
      floatG.position.y = f;
      shadow.material.opacity = 0.55 - f; shadow.scale.y = 1 - f;
      pivot.position.x += (layout.x - pivot.position.x) * 0.08; pivot.position.y = layout.y;
      pivot.scale.setScalar(layout.s);
      cam.position.x += (S.mx * 0.5 - cam.position.x) * 0.04; cam.position.y += (-S.my * 0.3 - cam.position.y) * 0.04; cam.lookAt(0, 0, 0);
      dots.rotation.y = t * 0.02 + S.p * 0.8; dots.position.y = -S.p * 2;
      R.render(scene, cam);
    }
    frame();

    function setGarment(st) {
      const p = load(st);
      if (G && !reduce) {
        G.to(flip.scale, { x: 0.02, duration: 0.3, ease: 'power3.in', onComplete: () => p.then(t => { apply(t); G.to(flip.scale, { x: 1, duration: 0.9, ease: 'elastic.out(1,0.6)' }); }) });
        G.fromTo(flip.position, { y: 0 }, { y: 0.25, duration: 0.3, yoyo: true, repeat: 1, ease: 'power2.out' });
      } else p.then(apply);
    }
    return { setGarment };
  }

  function setStage(i) {
    if (i === S.stage || !stages[i]) return;
    const first = S.stage < 0; S.stage = i;
    stages.forEach((s, k) => s.el.classList.toggle('on', k === i && (!first || S.p > 0.08)));
    document.querySelectorAll('#dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    $('glow').style.setProperty('--glow', stages[i].color);
    if (three) { if (!first) three.setGarment(stages[i]); }
    else { const im = new Image(); im.src = stages[i].img; im.alt = ''; $('heroFallback').replaceChildren(im); }
  }

  three = (() => { try { return initThree(); } catch (e) { console.warn(e); return false; } })();
  if (!three) $('heroFallback').hidden = false; else $('heroFallback').hidden = true;
  setStage(0);

  // متابعة الماوس
  addEventListener('pointermove', e => { S.mx = (e.clientX / innerWidth - 0.5) * 2; S.my = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  new IntersectionObserver(es => { S.visible = es[0].isIntersecting; }).observe($('hero'));

  /* ---------- أنيميشن السكرول ---------- */
  if (ST && !reduce) {
    const n = Math.max(1, stages.length);
    ST.create({
      trigger: '#hero', start: 'top top', end: '+=' + n * 85 + '%', pin: '#heroStage', scrub: true,
      onUpdate: self => {
        S.p = self.progress;
        setStage(Math.min(n - 1, Math.floor(self.progress * n)));
        stages.forEach((s, k) => s.el.classList.toggle('on', k === S.stage && self.progress > 0.08));
      }
    });
    G.to('.hero-txt', { autoAlpha: 0, y: -70, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=25%', scrub: true } });
    G.to('#hint', { autoAlpha: 0, scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=10%', scrub: true } });

    // دخول الواجهة
    const tl = G.timeline({ delay: 0.15 });
    tl.from(splitChars($('heroTitle')), { yPercent: 110, rotate: 8, duration: 1.2, stagger: 0.07, ease: 'expo.out' })
      .from(splitWords($('heroTag')), { yPercent: 110, duration: 0.9, stagger: 0.025, ease: 'expo.out' }, '-=0.8')
      .from('.hero-act .btn', { y: 30, autoAlpha: 0, duration: 0.8, stagger: 0.1, ease: 'expo.out' }, '-=0.6')
      .from('#gl', { autoAlpha: 0, scale: 0.9, duration: 1.6, ease: 'expo.out' }, 0.2)
      .from('.top-in > *', { y: -20, autoAlpha: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' }, 0.3);

    document.querySelectorAll('.sec-head .split').forEach(h => {
      G.from(splitWords(h), { yPercent: 115, duration: 1, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
    });
    G.from('.step', { y: 60, autoAlpha: 0, duration: 1, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '.steps', start: 'top 80%' } });
    G.to('#stepLine', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.steps', start: 'top 75%', end: 'bottom 60%', scrub: true } });
    G.to('#footName', { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    // الكروت والتصنيفات كل ما ينعاد رسمها
    let batches = [];
    const animateCards = () => {
      batches.forEach(b => b.kill()); batches = [];
      const els = document.querySelectorAll('#grid .card, #favGrid .card, #cats .cat');
      G.set(els, { autoAlpha: 0, y: 60 });
      batches = ST.batch(els, { start: 'top 95%', once: true, onEnter: b => G.to(b, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'expo.out', overwrite: true }) });
    };
    const mo = new MutationObserver(() => { clearTimeout(mo.t); mo.t = setTimeout(animateCards, 20); });
    ['grid', 'favGrid', 'cats'].forEach(id => mo.observe($(id), { childList: true }));
    animateCards();
    addEventListener('hashchange', () => setTimeout(() => ST.refresh(), 60));
    addEventListener('load', () => ST.refresh());
  } else {
    // بدون مكتبة الأنيميشن: تبديل القطع كل كم ثانية
    let i = 0; if (!reduce) setInterval(() => { if (S.visible) setStage(i = (i + 1) % stages.length); }, 3500);
    addEventListener('scroll', () => { S.p = Math.min(1, scrollY / innerHeight) * 0.3; }, { passive: true });
  }

  /* ---------- الشريط المتحرك ---------- */
  (function marquee() {
    const names = (DB.catalog().categories || []).map(c => c.name);
    const words = names.length ? names : ['Sayla'];
    const one = words.map(w => `<span>${esc(w)}</span>`).join('');
    $('mq').innerHTML = one + one + one + one;
    if (!G || reduce) return;
    const tw = G.to('#mq', { xPercent: 50, duration: 40, ease: 'none', repeat: -1 });
    if (ST) ST.create({ onUpdate: self => { const v = Math.min(Math.abs(self.getVelocity()) / 250, 8); G.to(tw, { timeScale: (self.direction < 0 ? -1 : 1) * (1 + v), duration: 0.3, overwrite: true }); G.to(tw, { timeScale: self.direction < 0 ? -1 : 1, duration: 1.2, delay: 0.3 }); } });
  })();

  /* ---------- المؤشر، المغناطيس، الإمالة ---------- */
  if (fine && !reduce) {
    document.documentElement.classList.add('has-cursor');
    const cur = $('cur'), dot = $('curDot'), txt = $('curTxt');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
    (function loop() { cx += (x - cx) * 0.16; cy += (y - cy) * 0.16; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => {
      const pic = e.target.closest('.card .pic'), hov = e.target.closest('a,button,input,select,.chip,label');
      cur.classList.toggle('big', !!pic); cur.classList.toggle('hov', !pic && !!hov);
      txt.textContent = pic ? 'عرض' : '';
    });

    document.addEventListener('pointermove', e => {
      const pic = e.target.closest('.card .pic');
      document.querySelectorAll('.card .pic.tilt').forEach(p => { if (p !== pic) { p.classList.remove('tilt'); p.style.transform = ''; } });
      if (pic) {
        const r = pic.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        pic.classList.add('tilt');
        pic.style.transform = `rotateY(${(px - 0.5) * 14}deg) rotateX(${(0.5 - py) * 14}deg)`;
        pic.style.setProperty('--gx', px * 100 + '%'); pic.style.setProperty('--gy', py * 100 + '%');
      }
      const m = e.target.closest('.mag');
      document.querySelectorAll('.mag.on').forEach(b => { if (b !== m) { b.classList.remove('on'); G ? G.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' }) : (b.style.transform = ''); } });
      if (m) {
        const r = m.getBoundingClientRect(); m.classList.add('on');
        const dx = (e.clientX - r.left - r.width / 2) * 0.35, dy = (e.clientY - r.top - r.height / 2) * 0.35;
        G ? G.to(m, { x: dx, y: dy, duration: 0.4, ease: 'power3.out' }) : (m.style.transform = `translate(${dx}px,${dy}px)`);
      }
    }, { passive: true });
  }

  // نبضة على عداد السلة لما يتغير
  ['cartCount', 'favCount'].forEach(id => {
    const el = $(id); let prev = el.textContent;
    new MutationObserver(() => { if (el.textContent !== prev && +el.textContent > +prev) { $('top').classList.remove('hide'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); } prev = el.textContent; }).observe(el, { childList: true });
  });

  return api;
})();

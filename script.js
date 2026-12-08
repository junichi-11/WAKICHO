(() => {
  requestAnimationFrame(() => document.body.classList.add('is-loaded'));
  const q = (s, p=document) => p.querySelector(s);
  const qa = (s, p=document) => [...p.querySelectorAll(s)];

  const progress = q('.scroll-progress span');
  const reveals = qa('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('is-visible'); });
  }, { threshold: .12 });
  reveals.forEach(el => io.observe(el));

  qa('.floor-tab').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.floor;
    qa('.floor-tab').forEach(b => {
      const active = b === btn;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    qa('.floor-img').forEach(img => img.classList.toggle('active', img.dataset.floorImg === f));
  }));

  const parallaxEls = qa('.parallax');
  const threadSections = qa('.thread-section');
  const memoryThread = q('.memory-thread');
  const homecoming = q('.homecoming-visual');
  const craftedHeads = qa('.section-heading,.plan-intro,.memory-head');
  const headIO = new IntersectionObserver((entries) => { entries.forEach(e => { if(e.isIntersecting) e.target.classList.add('section-active'); }); }, {threshold:.2});
  craftedHeads.forEach(el => headIO.observe(el));

  const clamp = (v, a=0, b=1) => Math.min(b, Math.max(a, v));
  const sectionProgress = (el, start=.78, end=.15) => {
    const r = el.getBoundingClientRect();
    const total = innerHeight * (start - end) + r.height;
    const passed = innerHeight * start - r.top;
    return clamp(passed / total);
  };

  function drawPaths(root, p){
    qa('.thread-main,.thread-soft,.thread-fine,.thread-cross', root).forEach((path, i) => {
      const lag = i * .06;
      const local = clamp((p - lag) / (1 - lag));
      path.style.strokeDashoffset = String(1 - local);
    });
  }

  function update(){
    const max = document.documentElement.scrollHeight - innerHeight;
    if(progress) progress.style.width = `${max > 0 ? clamp(scrollY / max) * 100 : 0}%`;

    parallaxEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const speed = Number(el.dataset.speed || .025);
      const delta = (innerHeight / 2 - (r.top + r.height / 2)) * speed;
      el.style.setProperty('--parallax', `${delta}px`);
    });

    threadSections.forEach(sec => drawPaths(sec, sectionProgress(sec)));
    if(memoryThread) drawPaths(memoryThread, sectionProgress(memoryThread, .9, .25));
    if(homecoming){
      const p = sectionProgress(homecoming, .95, .12);
      const scale = 1.055 - (p * .045);
      homecoming.style.setProperty('--homecoming-scale', scale.toFixed(4));
    }
  }

  let raf = 0;
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); });
  };
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  update();
})();

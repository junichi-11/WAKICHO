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
  const sceneExpand = q('.scene-expand');
  const sceneWindow = q('.scene-window');
  const sceneIntro = q('.scene-intro');
  const craftedHeads = qa('.section-heading,.plan-intro,.memory-head');

  // Design process: shift one architectural image through three study stages.
  const processSection = q('.design-process');
  const processSteps = qa('.process-step');
  const processImages = qa('.process-image');
  const processCurrent = q('.process-counter b');
  const setProcessStage = (idx) => {
    processSteps.forEach((el,i) => el.classList.toggle('is-active', i === idx));
    processImages.forEach((el,i) => el.classList.toggle('is-active', i === idx));
    if(processCurrent) processCurrent.textContent = String(idx + 1).padStart(2,'0');
  };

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

    // Architectural image window: the render itself stays full-size.
    // Scroll only opens the mask, then lets daylight dissolve into dusk.
    if(sceneExpand && sceneWindow){
      const r = sceneExpand.getBoundingClientRect();
      const travel = Math.max(1, sceneExpand.offsetHeight - innerHeight);
      const p = clamp(-r.top / travel);
      const mobile = innerWidth <= 900;

      const open = clamp(p / .58);
      const ease = 1 - Math.pow(1 - open, 3);
      const startTop = mobile ? 47 : 26;
      const startSide = mobile ? 6 : 11;
      const startBottom = mobile ? 18 : 12;
      const startRadius = mobile ? 22 : 30;
      const endTop = mobile ? 27 : 0;
      const endSide = 0;
      const endBottom = mobile ? 27 : 0;
      const topV = startTop + (endTop - startTop) * ease;
      const sideV = startSide + (endSide - startSide) * ease;
      const bottomV = startBottom + (endBottom - startBottom) * ease;
      sceneWindow.style.setProperty('--scene-top', `${topV.toFixed(3)}vh`);
      sceneWindow.style.setProperty('--scene-side', `${sideV.toFixed(3)}vw`);
      sceneWindow.style.setProperty('--scene-bottom', `${bottomV.toFixed(3)}vh`);
      sceneWindow.style.setProperty('--scene-radius', `${(startRadius * (1 - ease)).toFixed(2)}px`);

      const scale = 1.025 - ease * .025;
      sceneWindow.style.setProperty('--scene-scale', scale.toFixed(4));

      const dusk = clamp((p - .34) / .58);
      const duskEase = dusk * dusk * (3 - 2 * dusk);
      sceneWindow.style.setProperty('--scene-dusk', duskEase.toFixed(4));
      sceneWindow.style.setProperty('--scene-shade-opacity', (0.16 + duskEase * .26).toFixed(3));
      sceneWindow.style.setProperty('--scene-time-progress', duskEase.toFixed(4));
      sceneWindow.style.setProperty('--scene-time-opacity', clamp((p - .38) / .18).toFixed(3));
      sceneWindow.style.setProperty('--scene-full-copy', clamp((p - .58) / .22).toFixed(3));
      if(mobile){
        const bgP = clamp((p - .46) / .34);
        const mix = (a,b,t) => Math.round(a + (b-a)*t);
        sceneExpand.querySelector('.scene-expand-sticky').style.backgroundColor = `rgb(${mix(241,15,bgP)},${mix(238,15,bgP)},${mix(230,13,bgP)})`;
      }

      if(sceneIntro){
        const introFade = 1 - clamp((p - .10) / .20);
        sceneIntro.style.setProperty('--scene-intro-opacity', introFade.toFixed(3));
        sceneIntro.style.setProperty('--scene-intro-y', `${(-8 * (1 - introFade)).toFixed(2)}px`);
      }
    }

    if(processSection && processSteps.length){
      const r = processSection.getBoundingClientRect();
      const travel = Math.max(1, processSection.offsetHeight - innerHeight);
      const p = clamp((-r.top + innerHeight * .18) / travel);
      const idx = p < .34 ? 0 : (p < .69 ? 1 : 2);
      setProcessStage(idx);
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

/* v9 — research integration interactions */
(() => {
  const qa = (s,p=document) => [...p.querySelectorAll(s)];
  const q = (s,p=document) => p.querySelector(s);

  const gallery = q('.editorial-gallery');
  const lifeCards = qa('[data-life-card]');
  const lifeButtons = qa('[data-life-target]');

  const setLifeFocus = (idx, focused=true) => {
    lifeButtons.forEach((btn,i) => {
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    lifeCards.forEach((card,i) => card.classList.toggle('is-life-active', i === idx));
    if(gallery) gallery.classList.toggle('is-focused', focused);
  };

  lifeButtons.forEach((btn,idx) => {
    btn.addEventListener('click', () => {
      setLifeFocus(idx, true);
      lifeCards[idx]?.scrollIntoView({behavior:'smooth', block: innerWidth <= 900 ? 'center' : 'nearest'});
    });
  });
  lifeCards.forEach((card,idx) => {
    card.addEventListener('mouseenter', () => setLifeFocus(idx, true));
    card.addEventListener('focus', () => setLifeFocus(idx, true));
  });
  if(gallery){
    gallery.addEventListener('mouseleave', () => gallery.classList.remove('is-focused'));
  }

  const lifeIO = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if(!visible) return;
    const idx = Number(visible.target.dataset.lifeCard || 0);
    setLifeFocus(idx, false);
  }, {threshold:[.35,.6,.8], rootMargin:'-12% 0px -28% 0px'});
  lifeCards.forEach(card => lifeIO.observe(card));

  const rationaleShell = q('.rationale-shell');
  const rationaleToggle = q('.rationale-toggle');
  if(rationaleShell && rationaleToggle){
    rationaleToggle.addEventListener('click', () => {
      const open = rationaleShell.classList.toggle('is-open');
      rationaleToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      const label = rationaleToggle.querySelector('.rationale-title small');
      if(label) label.textContent = open ? '設計の根拠を閉じる' : '設計の根拠を見る';
    });
  }
})();

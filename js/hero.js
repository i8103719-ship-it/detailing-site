(() => {
  // если GSAP не загрузился (CDN недоступен) — показываем страницу без анимации
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    document.documentElement.classList.remove('js');
    return;
  }

  const N = 95;
  const dir = innerWidth < 820 ? 'assets/frames-m/' : 'assets/frames/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.getElementById('car-canvas'), ctx = cv.getContext('2d');
  const t = document.getElementById('t');
  const label = t.textContent.trim();
  t.setAttribute('aria-label', label);
  t.innerHTML = [...label].map(c => `<span aria-hidden="true">${c}</span>`).join('');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const imgs = new Array(N);
  // при reduced-motion показываем один финальный кадр без прокрутки
  let target = reduce ? N - 1 : 0, cur = target, shown = -1;
  const ready = i => imgs[i] && imgs[i].complete && imgs[i].naturalWidth > 0;
  const src = i => dir + 'f' + String(i + 1).padStart(3, '0') + '.webp';

  // очередь загрузки: по 4 кадра параллельно, первый кадр — сразу
  const order = reduce ? [N - 1] : Array.from({ length: N }, (_, i) => i);
  let qi = 0, active = 0;
  function pump() {
    while (active < 4 && qi < order.length) {
      const i = order[qi++], im = new Image();
      active++;
      im.decoding = 'async';
      im.onload = im.onerror = () => { active--; if (i === Math.round(cur)) shown = -1; pump(); };
      im.src = src(i);
      imgs[i] = im;
    }
  }
  pump();

  function draw(i) {
    if (!ready(i)) return false;
    const im = imgs[i];
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    const portrait = h > w, iw = im.naturalWidth, ih = im.naturalHeight;
    // горизонталь: заполняем экран; вертикаль: машина шире экрана, чтобы была крупной
    const k = portrait ? (1.7 * cv.width) / iw : Math.max(cv.width / iw, cv.height / ih) * 1.25;
    const dw = iw * k, dh = ih * k;
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(im, (cv.width - dw) / 2, (cv.height - dh) / 2 + (portrait ? 0 : cv.height * 0.04), dw, dh);
    shown = i; return true;
  }
  addEventListener('resize', () => { shown = -1; });

  // заголовок виден сразу: вступительная анимация идёт по загрузке, а не по скроллу
  if (reduce) {
    gsap.set('.title', { opacity: 1 });
    gsap.set('.spill', { opacity: 0.7 });
  } else {
    gsap.set('.title', { opacity: 1 });
    gsap.timeline({ delay: 0.15, defaults: { ease: 'power2.out' } })
      .from('#t span', { opacity: 0, y: 40, filter: 'blur(16px)', stagger: 0.07, duration: 0.9 })
      .from('#sub', { opacity: 0, letterSpacing: '1.1em', duration: 0.9 }, '-=0.5')
      .from('#cta', { opacity: 0, y: 10, duration: 0.6 }, '-=0.4');

    // скролл только листает кадры и разжигает свечение; scrub:true — без второго сглаживания
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.stage', start: 'top top', end: '+=220%', pin: true, anticipatePin: 1, scrub: true,
        onUpdate: s => { target = Math.min(s.progress / 0.85, 1) * (N - 1); }
      }
    })
      .fromTo('.spill', { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0.1)
      .to('.spill', { opacity: 0.55, duration: 0.15 }, 0.85);
  }

  gsap.ticker.add(() => {
    cur += (target - cur) * 0.18;
    if (Math.abs(target - cur) < 0.01) cur = target;
    // рисуем ближайший уже загруженный кадр
    let i = Math.round(cur);
    while (i > 0 && !ready(i)) i--;
    if (i !== shown) draw(i);
  });
})();

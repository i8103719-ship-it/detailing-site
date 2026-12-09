(() => {
  const N = 95;
  const dir = innerWidth < 820 ? 'assets/frames-m/' : 'assets/frames/';
  const cv = document.getElementById('car-canvas'), ctx = cv.getContext('2d');
  const t = document.getElementById('t');
  t.innerHTML = [...t.textContent].map(c => `<span>${c}</span>`).join('');
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const imgs = new Array(N);
  let target = 0, cur = 0, shown = -1;
  const load = i => { const im = new Image(); im.decoding = 'async';
    im.src = dir + 'f' + String(i + 1).padStart(3, '0') + '.webp'; imgs[i] = im; return im; };

  function draw(i) {
    const im = imgs[i];
    if (!im || !im.complete || !im.naturalWidth) return false;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const portrait = h > w, iw = im.naturalWidth, ih = im.naturalHeight;
    // горизонталь: заполняем экран; вертикаль: машина шире экрана, чтобы была крупной
    const k = portrait ? (1.7 * cv.width) / iw : Math.max(cv.width / iw, cv.height / ih) * 1.25;
    const dw = iw * k, dh = ih * k;
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(im, (cv.width - dw) / 2, (cv.height - dh) / 2 + (portrait ? 0 : cv.height * 0.04), dw, dh);
    shown = i; return true;
  }

  // сначала первый кадр, затем остальные
  load(0).onload = () => draw(0);
  for (let i = 1; i < N; i++) load(i).onload = () => { if (i === Math.round(cur)) draw(i); };
  addEventListener('resize', () => { shown = -1; });

  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.stage', start: 'top top', end: '+=320%', pin: true, anticipatePin: 1, scrub: 0.8,
      onUpdate: s => target = Math.min(s.progress / 0.7, 1) * (N - 1) }
  })
    .fromTo('.spill', { opacity: 0 }, { opacity: 1 }, 0.12)
    .to('.spill', { opacity: .55 }, 0.8)
    .fromTo('#t span', { opacity: 0, y: 50, filter: 'blur(18px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.025, duration: 0.18, ease: 'power2.out' }, 0.55)
    .fromTo('#sub', { opacity: 0, letterSpacing: '1.1em' }, { opacity: 1, letterSpacing: '.55em', duration: 0.2, ease: 'power2.out' }, 0.78)
    .fromTo('#cta', { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.88)
    .to({}, { duration: 0.02 }, 0.98);

  gsap.ticker.add(() => {
    cur += (target - cur) * 0.2;
    if (Math.abs(target - cur) < 0.01) cur = target;
    // рисуем ближайший уже загруженный кадр
    let i = Math.round(cur);
    while (i > 0 && !(imgs[i] && imgs[i].complete && imgs[i].naturalWidth)) i--;
    if (i !== shown) draw(i);
  });
})();

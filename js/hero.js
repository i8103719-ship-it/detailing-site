(() => {
  const v = document.getElementById('car-video');
  const portrait = matchMedia('(orientation:portrait)').matches;
  v.src = innerWidth < 820 ? 'assets/hero-m.mp4' : 'assets/hero.mp4';
  const t = document.getElementById('t');
  t.innerHTML = [...t.textContent].map(c => `<span>${c}</span>`).join('');
  gsap.registerPlugin(ScrollTrigger);
  let dur = 0, target = 0, cur = 0;
  v.addEventListener('loadedmetadata', () => dur = v.duration);
  // iOS/Android: разрешаем управление кадрами после первого жеста
  const unlock = () => { v.play().then(() => v.pause()).catch(() => {}); };
  addEventListener('touchstart', unlock, { once: true, passive: true });
  addEventListener('scroll', unlock, { once: true, passive: true });

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom bottom', scrub: 0.8,
      onUpdate: s => target = Math.min(s.progress / 0.7, 1) * Math.max(dur - 0.05, 0) }
  });
  tl.fromTo('.car', { scale: portrait ? 1 : 1.25 }, { scale: portrait ? 1.22 : 1.6 }, 0)
    .fromTo('.spill', { opacity: 0 }, { opacity: 1 }, 0.12)
    .to('.spill', { opacity: .55 }, 0.8)
    .fromTo('#t span', { opacity: 0, y: 50, filter: 'blur(18px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.025, duration: 0.18, ease: 'power2.out' }, 0.55)
    .fromTo('#sub', { opacity: 0, letterSpacing: '1.1em' }, { opacity: 1, letterSpacing: '.55em', duration: 0.2, ease: 'power2.out' }, 0.78)
    .to({}, { duration: 0.02 }, 0.98);

  gsap.ticker.add(() => {
    if (!dur) return;
    cur += (target - cur) * 0.18;
    if (Math.abs(v.currentTime - cur) > 0.02 && !v.seeking) v.currentTime = cur;
  });
})();

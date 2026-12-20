(() => {
  const body = document.body;
  const menu = document.getElementById('menu'), bg = document.getElementById('bg');
  const rest = [...document.querySelectorAll('#hero,main,footer')];
  menu.innerHTML = document.getElementById('nav').innerHTML;
  menu.inert = true;

  const set = open => {
    body.classList.toggle('open', open);
    bg.setAttribute('aria-expanded', open);
    menu.inert = !open;
    rest.forEach(el => { el.inert = open; });   // фокус не уходит под меню
    if (open) menu.querySelector('a')?.focus();
  };
  const isOpen = () => body.classList.contains('open');

  bg.addEventListener('click', () => set(!isOpen()));
  menu.addEventListener('click', () => set(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen()) { set(false); bg.focus(); } });
  // если окно расширили до десктопа — закрываем меню
  matchMedia('(min-width:761px)').addEventListener('change', e => { if (e.matches && isOpen()) set(false); });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    if (!reduce) {
      gsap.utils.toArray('.reveal').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));

      // Materials: slow zoom of each photo while it crosses the screen + staged text reveal
      gsap.utils.toArray('.mat-item').forEach(item => {
        const img = item.querySelector('.mat-media img');
        const n = item.querySelector('.mat-n');
        const line = item.querySelector('.mat-line');
        const txt = item.querySelectorAll('.mat-copy h3, .mat-copy p');
        const mirrored = item.matches(':nth-child(even)');

        gsap.fromTo(img, { scale: 1.08, yPercent: -3.5 }, { scale: 1.2, yPercent: 3.5, ease: 'none',
          scrollTrigger: { trigger: item, start: 'top bottom', end: 'bottom top', scrub: .6 } });

        gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: item, start: 'top 55%', once: true } })
          .from(n, { opacity: 0, y: 24, duration: 1.1 })
          .from(line, { scaleX: 0, transformOrigin: mirrored ? '100% 50%' : '0% 50%', duration: 1.2 }, '<.15')
          .from(txt, { y: 36, opacity: 0, duration: 1, stagger: .16 }, '<.2');
      });
    }
    // после загрузки шрифтов высоты меняются — пересчитываем позиции триггеров
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }
})();

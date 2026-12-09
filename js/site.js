(() => {
  const body = document.body;
  const menu = document.getElementById('menu'), bg = document.getElementById('bg');
  const rest = [...document.querySelectorAll('#hero,#xray,main,footer')];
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
    }
    // после загрузки шрифтов высоты меняются — пересчитываем позиции триггеров
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }
})();

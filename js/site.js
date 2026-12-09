(() => {
  const menu = document.getElementById('menu'), bg = document.getElementById('bg');
  menu.innerHTML = document.getElementById('nav').innerHTML;
  const set = o => { document.body.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); };
  bg.addEventListener('click', () => set(!document.body.classList.contains('open')));
  menu.addEventListener('click', () => set(false));
  gsap.utils.toArray('.reveal').forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
})();

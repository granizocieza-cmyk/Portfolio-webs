document.addEventListener('DOMContentLoaded', function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = document.getElementById('top');
  var burger = document.getElementById('burger');
  var panel = document.getElementById('panel');
  var main = document.querySelector('main');
  var lenis = null;

  /* --- Scroll suave --- */
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
    // anclas internas con Lenis
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        var dest = id.length > 1 && document.querySelector(id);
        if (!dest) return;
        e.preventDefault();
        cerrarPanel();
        lenis.scrollTo(dest, { offset: -72 });
      });
    });
  }

  /* --- Cabecera: siempre visible; toma fondo al hacer scroll --- */
  function onScroll() {
    top.classList.toggle('is-scrolled', scrollY > 12);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Menú móvil --- */
  function abrirPanel() {
    panel.classList.add('is-open');
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'Cerrar menú');
    main.inert = true;
    if (lenis) lenis.stop(); else document.body.style.overflow = 'hidden';
    setTimeout(function () { panel.querySelector('a').focus({ preventScroll: true }); }, 50);
  }
  function cerrarPanel() {
    if (!panel.classList.contains('is-open')) return;
    panel.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'Abrir menú');
    main.inert = false;
    if (lenis) lenis.start(); else document.body.style.overflow = '';
  }
  burger.addEventListener('click', function () {
    panel.classList.contains('is-open') ? cerrarPanel() : abrirPanel();
  });
  panel.addEventListener('click', function (e) { if (e.target.closest('a') && !lenis) cerrarPanel(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) { cerrarPanel(); burger.focus(); }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', cerrarPanel);

  /* --- Animaciones --- */
  if (reduce || !window.gsap) { document.documentElement.classList.remove('anim'); return; }

  var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('.titular .l > span', { y: 0, duration: 1.3, stagger: 0.12 }, 0.15)
    .to('.etiqueta[data-entra]', { opacity: 1, y: 0, duration: 1 }, 0.05)
    .to('.portada__texto [data-entra]:not(.etiqueta)', { opacity: 1, y: 0, duration: 1, stagger: 0.1 }, 0.6)
    .to('.visual[data-entra]', { opacity: 1, y: 0, duration: 1.4 }, 0.45)
    .to('.portada > .desliza', { opacity: 1, y: 0, duration: 1 }, 1);

  // degradado que se mueve despacio
  gsap.to('.fondo .b1', { xPercent: -14, yPercent: 10, scale: 1.12, duration: 14, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.to('.fondo .b2', { xPercent: 18, yPercent: -12, scale: 0.9, duration: 11, ease: 'sine.inOut', repeat: -1, yoyo: true });
  gsap.to('.fondo .b3', { xPercent: 20, yPercent: 14, duration: 17, ease: 'sine.inOut', repeat: -1, yoyo: true });

  // sin ScrollTrigger: se muestra todo lo de las secciones tal cual
  if (!window.ScrollTrigger) {
    gsap.set('.sec__titulo .l > span, .contact h2 .l > span, [data-revela]', { clearProps: 'all' });
    gsap.set('.pasos__linea', { '--p': 1 });
    return;
  }

  // parallax ligero del móvil
  gsap.to('[data-parallax]', {
    yPercent: -12, ease: 'none',
    scrollTrigger: { trigger: '.portada', start: 'top top', end: 'bottom top', scrub: true }
  });

  // titulares de sección: entran por líneas
  gsap.utils.toArray('.sec__titulo, .contact h2').forEach(function (h) {
    gsap.to(h.querySelectorAll('.l > span'), {
      y: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 88%', once: true }
    });
  });

  // bloques que aparecen al llegar
  ScrollTrigger.batch('[data-revela]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }); }
  });

  // capturas de los proyectos con parallax dentro del marco
  gsap.utils.toArray('.proyecto__img picture').forEach(function (p) {
    gsap.fromTo(p, { yPercent: -4 }, {
      yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: p.parentNode, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // el cartel QR se endereza al bajar
  gsap.fromTo('.stage', { rotate: -5, y: 40 }, {
    rotate: 0, y: 0, ease: 'none',
    scrollTrigger: { trigger: '.qrsec', start: 'top bottom', end: 'center center', scrub: true }
  });

  // la línea del proceso se va llenando
  gsap.to('.pasos__linea', {
    '--p': 1, ease: 'none',
    scrollTrigger: { trigger: '.pasos', start: 'top 80%', end: 'bottom 60%', scrub: true }
  });
});

// Oculta lo que se va a animar solo si hay movimiento permitido; si GSAP no carga, se muestra igual.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('anim');
  setTimeout(function(){ if (!window.gsap) document.documentElement.classList.remove('anim'); }, 3000);
}

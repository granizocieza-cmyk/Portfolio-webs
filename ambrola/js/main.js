// El nombre del pie ocupa todo el ancho, sea cual sea su longitud
(() => {
  const m = document.querySelector('.pie-marca'); if (!m) return;
  const ajustar = () => {
    m.style.fontSize = '100px';
    const cs = getComputedStyle(m.parentElement);
    const ancho = m.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    m.style.fontSize = Math.min(460, Math.floor(100 * ancho / m.scrollWidth * .97)) + 'px';
  };
  document.fonts.ready.then(ajustar);
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(ajustar, 120); });
})();
// Horario: [lunes..domingo], cada día "8:00-20:00", "8:00-14:00,17:00-21:00" o "" (cerrado)
const HORARIO = ["9:00-18:00","9:00-18:00","9:00-18:00","9:00-18:00","9:00-19:00","9:30-19:00","9:30-17:00"];
const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const animar = document.documentElement.classList.contains('anim');

// Estado «abierto ahora» y tabla de horario (hora de Madrid)
(function horario() {
  if (!Array.isArray(HORARIO) || HORARIO.length !== 7) return;
  const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' }));
  const hoy = (ahora.getDay() + 6) % 7;
  const min = ahora.getHours() * 60 + ahora.getMinutes();
  const aMin = h => { const [a, b] = h.split(':').map(Number); return a * 60 + (b || 0); };
  const tramos = d => (HORARIO[d] || '').split(',').filter(Boolean).map(t => t.trim().split('-'));
  const texto = d => tramos(d).map(([a, b]) => a + ' a ' + b).join(' y ') || 'Cerrado';

  let estado = '';
  for (const [ini, fin] of tramos(hoy)) {
    if (min >= aMin(ini) && min < aMin(fin)) { estado = 'Abierto hasta las ' + fin; break; }
    if (min < aMin(ini)) { estado = 'Abre hoy a las ' + ini; break; }
  }
  if (!estado) {
    for (let i = 1; i <= 7; i++) {
      const d = (hoy + i) % 7, t = tramos(d);
      if (t.length) { estado = 'Abre ' + (i === 1 ? 'mañana' : 'el ' + DIAS[d].toLowerCase()) + ' a las ' + t[0][0]; break; }
    }
  }
  document.querySelectorAll('[data-estado]').forEach(el => { el.textContent = estado; });

  // Se construye con nodos y textContent (nunca innerHTML): el texto no se interpreta como HTML
  const nodo = (tag, txt, attrs = {}) => {
    const n = document.createElement(tag);
    if (txt != null) n.textContent = txt;
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  document.querySelectorAll('[data-horario]').forEach(tabla => {
    tabla.replaceChildren(...DIAS.map((d, i) => {
      const tr = nodo('tr', null, i === hoy ? { class: 'hoy' } : {});
      tr.append(nodo('th', d + (i === hoy ? ' (hoy)' : ''), { scope: 'row' }), nodo('td', texto(i)));
      return tr;
    }));
  });

  const abierto = estado.startsWith('Abierto');
  document.querySelectorAll('.visita-estado').forEach(el => el.classList.toggle('abierto', abierto));

  // Resumen para el pie: agrupa días seguidos con el mismo horario
  const resumen = document.getElementById('horario-resumen');
  if (resumen) {
    const grupos = [];
    HORARIO.forEach((h, i) => {
      const g = grupos[grupos.length - 1];
      if (g && g.h === h) g.fin = i; else grupos.push({ h, ini: i, fin: i });
    });
    resumen.replaceChildren(...grupos.map(g =>
      nodo('li', `${DIAS[g.ini]}${g.fin > g.ini ? ' a ' + DIAS[g.fin].toLowerCase() : ''}: ${texto(g.ini).toLowerCase()}`)));
  }
})();

// Titulares por palabras
document.querySelectorAll('[data-split]').forEach(el => {
  const palabras = el.textContent.trim().split(/\s+/);
  el.setAttribute('aria-label', el.textContent.trim());
  el.replaceChildren();
  palabras.forEach((p, i) => {
    const fuera = document.createElement('span');
    fuera.className = 'p';
    fuera.setAttribute('aria-hidden', 'true');
    const dentro = document.createElement('span');
    dentro.style.setProperty('--i', i);
    dentro.textContent = p;
    fuera.append(dentro);
    if (i) el.append(' ');
    el.append(fuera);
  });
});

// Apariciones al entrar en pantalla (una sola vez)
const io = new IntersectionObserver(entradas => {
  entradas.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
const animables = document.querySelectorAll('[data-r], [data-foto], [data-split]');
animables.forEach(el => animar ? io.observe(el) : el.classList.add('in'));
// Red de seguridad: si algo no llega a animarse, que nunca se quede oculto
if (animar) addEventListener('load', () => setTimeout(() => {
  animables.forEach(el => { if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) el.classList.add('in'); });
}, 1200));

// Cabecera con fondo al bajar
const cabecera = document.getElementById('cabecera');
const fondo = () => cabecera.classList.toggle('con-fondo', scrollY > 8);
addEventListener('scroll', fondo, { passive: true }); fondo();

// Menú móvil
const btn = document.querySelector('.menu-btn'), panel = document.getElementById('panel');
const cerrar = () => { btn.setAttribute('aria-expanded', 'false'); panel.classList.remove('abierto'); document.body.classList.remove('menu-abierto'); };
btn && btn.addEventListener('click', () => {
  const abrir = btn.getAttribute('aria-expanded') !== 'true';
  if (!abrir) return cerrar();
  btn.setAttribute('aria-expanded', 'true'); panel.classList.add('abierto'); document.body.classList.add('menu-abierto');
});
panel && panel.querySelectorAll('a, button').forEach(a => a.addEventListener('click', cerrar));
addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('abierto')) { cerrar(); btn.focus(); } });

// Demo: Instagram, WhatsApp y teléfono no llevan a ningún sitio
document.querySelectorAll('a[data-demo]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

// Pestañas de la carta
const pestanas = [...document.querySelectorAll('.carta-tabs [role="tab"]')];
const elegir = t => pestanas.forEach(p => {
  const sel = p === t; p.setAttribute('aria-selected', sel); p.tabIndex = sel ? 0 : -1;
  document.getElementById(p.getAttribute('aria-controls')).hidden = !sel;
  if (sel) p.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});
pestanas.forEach((p, i) => {
  p.addEventListener('click', () => elegir(p));
  p.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { const n = pestanas[(i + d + pestanas.length) % pestanas.length]; elegir(n); n.focus(); }
  });
});

// Ventanas de horario y contacto
document.querySelectorAll('[data-abrir]').forEach(b => b.addEventListener('click', () => {
  const v = document.getElementById(b.dataset.abrir);
  if (!v) return;
  v.showModal();
}));
document.querySelectorAll('dialog.ventana').forEach(v => {
  
  v.addEventListener('click', e => {
    const r = v.getBoundingClientRect();
    const fuera = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (fuera || e.target.closest('[data-cerrar]')) v.close();
  });
});

// El menú marca la sección en pantalla
(() => {
  const enlaces = [...document.querySelectorAll('[data-ir]')];
  const ids = [...new Set(enlaces.map(a => a.dataset.ir))];
  const secciones = ids.map(id => document.getElementById(id)).filter(Boolean);
  if (secciones.length < 2 || !('IntersectionObserver' in window)) return;
  const marcar = id => enlaces.forEach(a => {
    const si = a.dataset.ir === id;
    a.classList.toggle('activo', si);
    si ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
  const visibles = new Map();
  const io = new IntersectionObserver(entradas => {
    entradas.forEach(e => visibles.set(e.target.id, e.isIntersecting));
    // la última sección (en orden) que cruza la franja central
    const activa = secciones.filter(s => visibles.get(s.id)).pop();
    if (activa) marcar(activa.id);
  }, { rootMargin: '-45% 0px -50% 0px' });
  secciones.forEach(s => io.observe(s));
})();

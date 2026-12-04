/* Efectos visuales y animaciones modernas.
   Capa independiente de app.js: si se quita este archivo, la app sigue funcionando igual. */
(function () {
  'use strict';

  var menosMovimiento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tactil = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var raiz = document.documentElement;
  var hero = document.getElementById('inicio');
  var barra = document.querySelector('.barra');

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- 1. Título de la portada letra a letra ---------- */
  var titulo = document.getElementById('tituloHero');
  if (titulo && !menosMovimiento) {
    var texto = titulo.textContent;
    titulo.textContent = '';
    var n = 0;
    texto.split(' ').forEach(function (palabra, i, lista) {
      var pal = document.createElement('span');
      pal.className = 'pal';
      pal.setAttribute('aria-hidden', 'true');
      palabra.split('').forEach(function (letra) {
        var l = document.createElement('span');
        l.className = 'let';
        l.style.setProperty('--n', String(n++));
        l.textContent = letra;
        pal.appendChild(l);
      });
      titulo.appendChild(pal);
      if (i < lista.length - 1) { titulo.appendChild(document.createTextNode(' ')); }
    });
  }

  /* ---------- 2. Contadores animados ---------- */
  function contar(el) {
    var meta = parseFloat(el.getAttribute('data-contar'));
    var dec = Number(el.getAttribute('data-dec') || 0);
    var suf = el.getAttribute('data-sufijo') || '';
    function pintar(v) { el.textContent = v.toFixed(dec).replace('.', ',') + suf; }
    if (menosMovimiento) { pintar(meta); return; }
    var ini = null, dur = 1800;
    function paso(t) {
      if (ini === null) { ini = t; }
      var p = Math.min((t - ini) / dur, 1);
      pintar(meta * (1 - Math.pow(1 - p, 4)));
      if (p < 1) { window.requestAnimationFrame(paso); }
    }
    window.setTimeout(function () { window.requestAnimationFrame(paso); }, 1500);
  }
  $$('[data-contar]').forEach(contar);

  /* ---------- 3. Revelado al hacer scroll ---------- */
  var revelables = $$('[data-reveal], .tabla-wrap');
  $$('.tabla-wrap tbody tr').forEach(function (tr, i) { tr.style.setProperty('--fila', String(i % 6)); });
  // Escalonado: los elementos de una misma sección entran con un pequeño retardo.
  $$('main > section').forEach(function (sec) {
    $$('[data-reveal]', sec).forEach(function (el, i) { el.style.setProperty('--retraso', (Math.min(i, 3) * 0.08) + 's'); });
  });

  if ('IntersectionObserver' in window && !menosMovimiento) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revelables.forEach(function (el) { obs.observe(el); });
  } else {
    revelables.forEach(function (el) { el.classList.add('visto'); });
  }

  /* ---------- 4. Barra compacta, parallax de scroll ---------- */
  var ticking = false;
  function alScroll() {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      if (barra) { barra.classList.toggle('compacta', y > 40); }
      if (hero && y < window.innerHeight * 1.2 && !menosMovimiento) { hero.style.setProperty('--scroll', String(y)); }
    });
  }
  window.addEventListener('scroll', alScroll, { passive: true });
  alScroll();

  /* ---------- 5. Parallax con el ratón en la portada ---------- */
  if (hero && !tactil && !menosMovimiento) {
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3));
      hero.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3));
    });
    hero.addEventListener('mouseleave', function () { hero.style.setProperty('--px', '0'); hero.style.setProperty('--py', '0'); });
  }

  /* ---------- 6. Luz que sigue al cursor ---------- */
  var luz = document.getElementById('luzCursor');
  if (luz && !tactil && !menosMovimiento) {
    var lx = 0, ly = 0, tx = 0, ty = 0, corriendo = false;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      luz.classList.add('activa');
      if (!corriendo) { corriendo = true; window.requestAnimationFrame(seguir); }
    }, { passive: true });
    document.addEventListener('mouseleave', function () { luz.classList.remove('activa'); });
    var seguir = function () {
      lx += (tx - lx) * 0.14;
      ly += (ty - ly) * 0.14;
      luz.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
      if (Math.abs(tx - lx) > 0.5 || Math.abs(ty - ly) > 0.5) { window.requestAnimationFrame(seguir); } else { corriendo = false; }
    };
  }

  /* ---------- 7. Brillo en el borde de las tarjetas + inclinación 3D ---------- */
  $$('.banco, .desplegable').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  if (!tactil && !menosMovimiento) {
    $$('.tilt').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform .1s';
        el.style.transform = 'perspective(1000px) rotateX(' + (-y * 7).toFixed(2) + 'deg) rotateY(' + (x * 9).toFixed(2) + 'deg) scale3d(1.015,1.015,1.015)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)';
        el.style.transform = '';
      });
    });
  }

  /* ---------- 8. Botones magnéticos y onda al pulsar ---------- */
  if (!tactil && !menosMovimiento) {
    $$('.magnetico').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25;
        var y = (e.clientY - r.top - r.height / 2) * 0.35;
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + (y - 3).toFixed(1) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }
  $$('.btn, .chip').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) {
      if (menosMovimiento) { return; }
      var r = b.getBoundingClientRect();
      var o = document.createElement('span');
      o.className = 'ripple';
      o.style.left = (e.clientX - r.left) + 'px';
      o.style.top = (e.clientY - r.top) + 'px';
      b.appendChild(o);
      window.setTimeout(function () { if (o.parentNode) { o.parentNode.removeChild(o); } }, 700);
    });
  });

  /* ---------- 9. Rangos con relleno de color ---------- */
  var rangos = $$('input[type="range"]');
  var cache = new Map();
  function rellenar(r) {
    var min = Number(r.min || 0), max = Number(r.max || 100), v = Number(r.value);
    r.style.setProperty('--llenado', (((v - min) / (max - min)) * 100).toFixed(1) + '%');
  }
  function vigilarRangos() {
    rangos.forEach(function (r) {
      if (cache.get(r) !== r.value) { cache.set(r, r.value); rellenar(r); }
    });
    window.requestAnimationFrame(vigilarRangos);
  }
  vigilarRangos();

  /* ---------- 10. Pequeños rebotes cuando cambian los valores ---------- */
  if ('MutationObserver' in window && !menosMovimiento) {
    function animarCambio(el, clase) {
      el.classList.remove(clase);
      void el.offsetWidth;
      el.classList.add(clase);
    }
    ['zoomValor', 'fpsValor', 'brilloValor', 'tinteValor', 'opacidadValor', 'duracion'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { new MutationObserver(function () { animarCambio(el, 'salta'); }).observe(el, { childList: true, characterData: true, subtree: true }); }
    });
    $$('.ficha dd').forEach(function (dd) {
      new MutationObserver(function () { animarCambio(dd, 'cambio'); }).observe(dd, { childList: true, characterData: true, subtree: true });
    });
    var estado = document.getElementById('zoomEstado');
    if (estado) { new MutationObserver(function () { animarCambio(estado, 'cambia'); }).observe(estado, { childList: true, characterData: true, subtree: true }); }
    var codigo = document.getElementById('codigoCss');
    if (codigo) { new MutationObserver(function () { animarCambio(codigo, 'parpadea'); }).observe(codigo, { childList: true, characterData: true, subtree: true }); }
  }

  /* ---------- 11. Partículas flotantes (luciérnagas) en la portada ---------- */
  var lienzo = document.getElementById('particulas');
  if (lienzo && !menosMovimiento) {
    var c = lienzo.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var visible = true;
    var puntos = [];

    function medir() {
      var r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      lienzo.width = W * dpr; lienzo.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      var cantidad = Math.round(Math.min(70, W / 18));
      puntos = [];
      for (var i = 0; i < cantidad; i++) { puntos.push(nuevo(true)); }
    }
    function nuevo(inicial) {
      return {
        x: Math.random() * W,
        y: inicial ? Math.random() * H : H + 10,
        r: Math.random() * 2.2 + 0.6,
        v: Math.random() * 0.45 + 0.15,
        a: Math.random() * Math.PI * 2,
        f: Math.random() * 0.02 + 0.005,
        c: ['251,230,162', '242,160,184', '150,235,255', '205,175,255', '255,170,120'][Math.floor(Math.random() * 5)]
      };
    }
    function dibujarParticulas() {
      if (visible) {
        c.clearRect(0, 0, W, H);
        puntos.forEach(function (p, i) {
          p.a += p.f;
          p.y -= p.v;
          p.x += Math.sin(p.a) * 0.5;
          if (p.y < -10) { puntos[i] = nuevo(false); return; }
          var brillo = 0.35 + 0.65 * Math.abs(Math.sin(p.a * 1.7));
          var g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
          g.addColorStop(0, 'rgba(' + p.c + ',' + (0.9 * brillo).toFixed(2) + ')');
          g.addColorStop(1, 'rgba(' + p.c + ',0)');
          c.fillStyle = g;
          c.beginPath();
          c.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
          c.fill();
        });
      }
      window.requestAnimationFrame(dibujarParticulas);
    }
    medir();
    window.addEventListener('resize', medir);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
    }
    window.requestAnimationFrame(dibujarParticulas);
  }

  /* ---------- 12. Indicador deslizante del menú ---------- */
  var menu = document.getElementById('menu');
  if (menu) {
    var ind = document.createElement('span');
    ind.className = 'indicador';
    ind.setAttribute('aria-hidden', 'true');
    menu.insertBefore(ind, menu.firstChild);
    var colocar = function () {
      var a = menu.querySelector('a[aria-current="true"]');
      if (!a) { ind.classList.remove('on'); return; }
      var m = menu.getBoundingClientRect(), r = a.getBoundingClientRect(), cs = window.getComputedStyle(a);
      ind.style.setProperty('--ix', (r.left - m.left).toFixed(1) + 'px');
      ind.style.setProperty('--iy', (r.top - m.top).toFixed(1) + 'px');
      ind.style.setProperty('--iw', r.width.toFixed(1) + 'px');
      ind.style.setProperty('--ih', r.height.toFixed(1) + 'px');
      ind.style.setProperty('--c1', cs.getPropertyValue('--c1'));
      ind.style.setProperty('--c2', cs.getPropertyValue('--c2'));
      ind.classList.add('on');
    };
    // El enlace activo cambia de ancho con una transición: se sigue durante medio segundo.
    var seguirIndicador = function () {
      var fin = performance.now() + 700;
      (function paso() { colocar(); if (performance.now() < fin) { window.requestAnimationFrame(paso); } })();
    };
    if ('MutationObserver' in window) {
      new MutationObserver(seguirIndicador).observe(menu, { attributes: true, subtree: true, attributeFilter: ['aria-current'] });
    }
    window.addEventListener('resize', colocar);
    window.addEventListener('load', colocar);
    seguirIndicador();
  }

  /* ---------- 13. El sol de la portada sigue al cursor, despacio y solo en horizontal ---------- */
  var solPos = document.querySelector('.sol-pos');
  if (solPos && hero && !tactil && !menosMovimiento) {
    var sx = 0, objetivoSol = 0, moviendo = false;
    var baseSol = function () { return parseFloat(window.getComputedStyle(solPos).left) || hero.clientWidth * 0.71; };
    var pasoSol = function () {
      sx += (objetivoSol - sx) * 0.022;
      solPos.style.setProperty('--sx', sx.toFixed(1) + 'px');
      if (Math.abs(objetivoSol - sx) > 0.4) { window.requestAnimationFrame(pasoSol); } else { moviendo = false; }
    };
    var arrancarSol = function () { if (!moviendo) { moviendo = true; window.requestAnimationFrame(pasoSol); } };
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      var x = Math.max(r.width * 0.14, Math.min(r.width * 0.86, e.clientX - r.left));
      objetivoSol = x - baseSol();
      arrancarSol();
    });
    hero.addEventListener('mouseleave', function () { objetivoSol = 0; arrancarSol(); });
  }
})();

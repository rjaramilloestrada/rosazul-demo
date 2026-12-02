/* Rosazul Detalles · demo IGNIS
   Contenido: data.json (precio null = "Consulta precio"; fecha límite null = PENDIENTE).
   Movimiento: GSAP + ScrollTrigger + Lenis (solo escritorio). Con
   prefers-reduced-motion o sin GSAP, todo se ve estático y completo. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = matchMedia('(hover: hover) and (pointer: fine)');

  let D = null;
  const M = { fb: false, ga: false };
  const S = { ocasion: null, producto: null, para: '', de: '', msg: '', anon: false, dia: null, franja: null, sector: null, dir: '', tel: '' };
  const fraseIdx = {};

  // Respaldo: si algo falla, el hero se muestra igual.
  setTimeout(() => root.classList.remove('pre'), 2500);

  /* ---------- utilidades ---------- */
  const waLink = text => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
  const occById = id => D.ocasiones.find(o => o.id === id);
  const allProds = () => D.productos.concat(D.productos_extra);
  const prodById = id => allProds().find(p => p.id === id);
  const fmtDia = d => d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
  const precioTxt = p => p.precio ? `$${p.precio}, ${p.precio_nota}` : D.sin_precio;

  function scrollToEl(el, offset = -96) {
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(el, { offset, duration: 1.2 });
    else {
      const y = el.getBoundingClientRect().top + scrollY + offset;
      scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
    }
  }
  function go(id) {
    if (id === 'inicio') { window.__lenis ? window.__lenis.scrollTo(0) : scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); return; }
    scrollToEl(document.getElementById(id), -64);
  }

  /* ---------- medición (solo con IDs) ---------- */
  function initMedicion() {
    const m = D.medicion || {};
    const pid = String(m.meta_pixel_id || '').trim();
    const gid = String(m.ga4_id || '').trim();
    if (/^\d+$/.test(pid)) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', pid); window.fbq('track', 'PageView'); M.fb = true;
    }
    if (/^G-[A-Z0-9]+$/i.test(gid)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', gid);
      const s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gid);
      document.head.appendChild(s); M.ga = true;
    }
  }
  function track(name, params = {}) {
    try {
      if (M.fb && window.fbq) window.fbq('track', name === 'form_submit' ? 'Lead' : 'Contact', params);
      if (M.ga && window.gtag) window.gtag('event', name, params);
    } catch (e) { /* sin medición */ }
  }

  /* ---------- base ---------- */
  function renderBase() {
    if (!D.demo.banner) $('[data-demo-bar]').remove();
    else $('[data-demo-text]').textContent = D.demo.texto;
    $('[data-demo-text-foot]').textContent = D.demo.texto;
    $('[data-fotos-nota]').textContent = D.notas.fotos;
    $('[data-precio-nota]').textContent = D.notas.precios;

    // cinta de temporada
    const t = D.temporada;
    if (!t.activa) $('[data-ribbon]').remove();
    else {
      const limite = t.fecha_limite ? `Pide hasta el ${t.fecha_limite}` : t.fecha_limite_nota;
      const bits = [`<i>${esc(t.titulo)}</i>`, esc(limite), esc(D.lema), esc(D.envio.sectores.join(' · '))];
      const one = bits.map(b => `<span class="ribbon__item">${b}<b>✻</b></span>`).join('');
      const half = one + one;
      $('[data-ribbon-track]').innerHTML = half + half;
      $('[data-ribbon-sr]').textContent = `${t.titulo}. ${limite}.`;
    }

    $$('[data-wa]').forEach(a => { a.href = waLink(D.mensaje.general); a.target = '_blank'; a.rel = 'noopener'; });
    $$('[data-wa-visible]').forEach(a => { a.textContent = D.whatsapp_visible; });
    $('[data-ig]').href = `https://www.instagram.com/${encodeURIComponent(D.instagram)}/`;
    $('[data-ig-eventos]').href = `https://www.instagram.com/${encodeURIComponent(D.instagram_eventos)}/`;
    $('[data-envio-nota]').textContent = D.envio.nota_corta;
    $('[data-envio-largo]').textContent = `Llevamos tu detalle a ${D.envio.sectores.slice(0, -1).join(', ')} y ${D.envio.sectores.slice(-1)}. ${D.envio.nota}`;
    $('[data-foot-zonas]').textContent = D.envio.sectores.join(' · ');
    $('[data-pagos]').textContent = D.pagos;
    $('[data-zones]').innerHTML = D.envio.sectores.map(z => `<li>${esc(z)}</li>`).join('');

    document.addEventListener('click', e => {
      const a = e.target.closest('[data-go]');
      if (a) { e.preventDefault(); go(a.dataset.go); }
      const w = e.target.closest('a[data-wa]');
      if (w) track('whatsapp_click', { origen: w.dataset.wa });
    });
  }

  /* ---------- ocasiones ---------- */
  function renderOcasiones() {
    $('[data-occ-track]').innerHTML = D.ocasiones.map((o, i) => `
      <li class="ocard">
        <button class="ocard__btn" type="button" data-occ="${o.id}" aria-label="${esc(o.nombre)}: armar un detalle">
          <span class="ocard__img"><img src="${esc(o.img)}" alt="" loading="${i < 2 ? 'eager' : 'lazy'}" width="720" height="900"><span class="ref">Foto referencial</span></span>
          <span class="ocard__name">${esc(o.nombre)}</span>
          <span class="ocard__line">${esc(o.linea)}</span>
          <span class="ocard__go">Armar este detalle →</span>
        </button>
      </li>`).join('');
    $('[data-occ-track]').addEventListener('click', e => {
      const b = e.target.closest('[data-occ]'); if (!b) return;
      setOcasion(b.dataset.occ, 'ocasiones');
      scrollToEl($(`[data-bstep="${S.producto ? 'tarjeta' : 'producto'}"]`));
    });
    const view = $('[data-occ-view]');
    const step = () => { const c = $('.ocard', view); return c ? c.offsetWidth + 14 : 300; };
    $('[data-occ-prev]').addEventListener('click', () => view.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }));
    $('[data-occ-next]').addEventListener('click', () => view.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }));
  }

  /* ---------- productos ---------- */
  function renderProductos() {
    $('[data-prods]').innerHTML = D.productos.map(p => `
      <li class="prod${p.destacado ? ' prod--star' : ''}">
        <div class="prod__img" data-bloom-card><img src="${esc(p.img)}" alt="Foto referencial: ${esc(p.nombre)}" loading="lazy" width="720" height="900"><span class="ref">Foto referencial</span></div>
        <h3 class="prod__name">${esc(p.nombre)}</h3>
        <p class="prod__price">${p.precio ? `<b>$${esc(p.precio)}</b>${esc(p.precio_nota)}` : esc(D.sin_precio)}</p>
        <button class="prod__pick" type="button" data-pick="${p.id}">Elegir este</button>
      </li>`).join('');
    $('[data-prods]').addEventListener('click', e => {
      const b = e.target.closest('[data-pick]'); if (!b) return;
      setProducto(b.dataset.pick, 'productos');
      scrollToEl($(`[data-bstep="${S.ocasion ? 'tarjeta' : 'ocasion'}"]`));
    });
  }

  /* ---------- armador ---------- */
  let dias = [];
  function renderArmador() {
    // 1. ocasión
    $('[data-occ-opts]').innerHTML = D.ocasiones.map(o => `<button class="chip" type="button" aria-pressed="false" data-o="${o.id}">${esc(o.nombre)}</button>`).join('')
      + `<button class="chip" type="button" aria-pressed="false" data-o="otra">Otra ocasión</button>`;
    $('[data-occ-opts]').addEventListener('click', e => {
      const b = e.target.closest('[data-o]'); if (!b) return;
      setOcasion(b.dataset.o, 'armador'); nudge('producto');
    });

    // 2. producto
    $('[data-prod-opts]').innerHTML = allProds().map(p => `
      <button class="popt" type="button" aria-pressed="false" data-p="${p.id}">
        <span class="popt__img" aria-hidden="true">${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy" width="88" height="88">` : esc(p.nombre.charAt(0))}</span>
        <span class="popt__name">${esc(p.nombre)}</span>
        <span class="popt__pr">${p.precio ? `<b>$${esc(p.precio)}</b><br>promoción` : (p.libre ? '' : esc(D.sin_precio))}</span>
      </button>`).join('');
    $('[data-prod-opts]').addEventListener('click', e => {
      const b = e.target.closest('[data-p]'); if (!b) return;
      setProducto(b.dataset.p, 'armador'); nudge('tarjeta');
    });

    $('[data-plist-all]').addEventListener('click', () => { $('[data-prod-opts]').classList.remove('is-picked'); });
    $('[data-sum]').addEventListener('click', e => { e.preventDefault(); scrollToEl($('[data-ficha]')); });

    // 3. tarjeta
    const para = $('#f-para'), de = $('#f-de'), msg = $('#f-msg'), anon = $('[data-anon]');
    para.addEventListener('input', () => { S.para = para.value.trim(); writeName('[data-c-para]', S.para); update('tarjeta'); });
    de.addEventListener('input', () => { S.de = de.value.trim(); if (!S.anon) writeName('[data-c-de]', S.de); update('tarjeta'); });
    anon.addEventListener('change', () => { S.anon = anon.checked; writeName('[data-c-de]', S.anon ? 'Alguien que te quiere' : S.de); update('tarjeta'); });
    msg.addEventListener('input', () => { setMsg(msg.value); });
    $('[data-frase]').addEventListener('click', usarFrase);

    // 4. fecha
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    dias = Array.from({ length: D.dias_a_mostrar || 21 }, (_, i) => { const d = new Date(hoy); d.setDate(hoy.getDate() + i); return d; });
    $('[data-days]').innerHTML = dias.map((d, i) => {
      const top = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : d.toLocaleDateString('es-EC', { weekday: 'short' }).replace('.', '');
      const mes = d.toLocaleDateString('es-EC', { month: 'short' }).replace('.', '');
      const xmas = d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 25);
      return `<button class="day${xmas ? ' is-xmas' : ''}" type="button" role="radio" aria-checked="false" data-dia="${i}" aria-label="${esc(fmtDia(d))}"><span>${esc(top)}</span><b>${d.getDate()}</b><small>${esc(mes)}</small></button>`;
    }).join('');
    $('[data-days]').addEventListener('click', e => {
      const b = e.target.closest('[data-dia]'); if (!b) return;
      S.dia = dias[+b.dataset.dia];
      $$('[data-dia]').forEach(x => x.setAttribute('aria-checked', x === b));
      update('fecha'); if (S.franja) nudge('sector');
    });
    $('[data-franjas]').innerHTML = D.franjas.map(f => `<button class="chip" type="button" role="radio" aria-checked="false" data-f="${f.id}">${esc(f.nombre)}</button>`).join('');
    $('[data-franjas]').addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      S.franja = D.franjas.find(f => f.id === b.dataset.f);
      $$('[data-f]').forEach(x => x.setAttribute('aria-checked', x === b));
      update('fecha'); if (S.dia) nudge('sector');
    });

    // 5. sector
    $('[data-sectores]').innerHTML = D.envio.sectores.map(z => `<button class="chip" type="button" role="radio" aria-checked="false" data-s="${esc(z)}">${esc(z)}</button>`).join('');
    $('[data-sectores]').addEventListener('click', e => {
      const b = e.target.closest('[data-s]'); if (!b) return;
      S.sector = b.dataset.s;
      $$('[data-s]').forEach(x => x.setAttribute('aria-checked', x === b));
      update('sector');
    });
    const dir = $('#f-dir'), tel = $('#f-tel');
    dir.addEventListener('input', () => { S.dir = dir.value.trim(); update('sector'); });
    tel.addEventListener('input', () => { S.tel = tel.value.trim(); update(); });

    $('[data-form]').addEventListener('submit', onSubmit);
    update();
  }

  function setOcasion(id, origen) {
    S.ocasion = id;
    $$('[data-o]').forEach(x => x.setAttribute('aria-pressed', x.dataset.o === id));
    fraseIdx[id] = fraseIdx[id] || 0;
    update('ocasion');
    if (origen !== 'armador') track('select_occasion', { ocasion: id, origen });
  }
  function setProducto(id, origen) {
    S.producto = id;
    $$('[data-p]').forEach(x => x.setAttribute('aria-pressed', x.dataset.p === id));
    $('[data-prod-opts]').classList.add('is-picked');
    update('producto');
    if (origen !== 'armador') track('select_product', { producto: id, origen });
  }

  // En móvil, tras elegir, acerca el siguiente paso si está fuera de vista.
  function nudge(step) {
    const el = $(`[data-bstep="${step}"]`);
    if (!el || innerWidth >= 960) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * .7) setTimeout(() => scrollToEl(el), 180);
  }

  /* --- tarjeta escrita a mano --- */
  let writingT = 0;
  function writing() {
    const c = $('[data-gcard]'); c.classList.add('is-writing');
    clearTimeout(writingT); writingT = setTimeout(() => c.classList.remove('is-writing'), 700);
  }
  function writeName(sel, val) {
    const el = $(sel);
    el.className = el.className.replace(/\s?ph/g, '') + (val ? '' : ' ph');
    if (sel === '[data-c-de]') el.classList.add('sig');
    el.textContent = val || '…';
    writing();
  }
  let shown = '';
  function setMsg(val) {
    S.msg = val.trim();
    const box = $('[data-c-msg]');
    $('[data-msg-count]').textContent = `${val.length}/180`;
    if (!val.trim()) { box.innerHTML = `<span class="ph">Tu mensaje aparece aquí, escrito a mano.</span>`; shown = ''; update('tarjeta'); return; }
    if (val.startsWith(shown) && shown && !reduced) {
      const add = val.slice(shown.length);
      if (add) box.insertAdjacentHTML('beforeend', `<span class="ink">${esc(add)}</span>`);
    } else {
      box.innerHTML = reduced ? esc(val) : `<span class="ink">${esc(val)}</span>`;
    }
    shown = val;
    writing();
    update('tarjeta');
  }
  let typing = 0;
  function usarFrase() {
    const key = D.frases[S.ocasion] ? S.ocasion : 'general';
    const list = D.frases[key];
    const i = (fraseIdx[key] || 0) % list.length;
    fraseIdx[key] = i + 1;
    const frase = list[i];
    const ta = $('#f-msg');
    clearInterval(typing);
    if (reduced) { ta.value = frase; setMsg(frase); return; }
    ta.value = ''; setMsg('');
    let n = 0;
    typing = setInterval(() => {
      n += 2;
      ta.value = frase.slice(0, n); setMsg(ta.value);
      if (n >= frase.length) clearInterval(typing);
    }, 34);
  }

  /* --- ficha y mensaje --- */
  function done() {
    return {
      ocasion: !!S.ocasion,
      producto: !!S.producto,
      tarjeta: !!S.para && (!!S.de || S.anon),
      fecha: !!S.dia && !!S.franja,
      sector: !!S.sector && !!S.dir
    };
  }
  const ocNombre = () => S.ocasion === 'otra' ? 'Otra ocasión' : (occById(S.ocasion) || {}).nombre;
  function prodLinea() {
    const p = prodById(S.producto); if (!p) return null;
    return p.precio ? `${p.nombre} ($${p.precio}, ${p.precio_nota})` : p.nombre;
  }
  function deTxt() {
    if (S.anon) return S.de ? `Anónimo (lo pide ${S.de})` : 'Anónimo';
    return S.de;
  }
  function rows() {
    const ent = S.dia ? fmtDia(S.dia) + (S.franja ? `, ${S.franja.nombre.toLowerCase()}` : '') : null;
    return [
      { id: 'ocasion', k: 'Ocasión', v: S.ocasion ? ocNombre() : null, ph: 'por elegir' },
      { id: 'producto', k: 'Detalle', v: prodLinea(), ph: 'por elegir' },
      { id: 'tarjeta', k: 'Tarjeta', v: S.para ? `Para ${S.para}${deTxt() ? `, de ${deTxt()}` : ''}` : null, ph: 'por escribir' },
      { id: 'fecha', k: 'Entrega', v: ent, ph: 'por elegir' },
      { id: 'sector', k: 'Sector', v: S.sector ? S.sector + (S.dir ? ` · ${S.dir}` : '') : null, ph: 'por elegir' }
    ];
  }
  function buildMessage() {
    const L = [D.mensaje.saludo, ''];
    L.push(`Ocasión: ${S.ocasion ? ocNombre() : ''}`);
    L.push(`Detalle: ${prodLinea() || ''}`);
    L.push('', 'Tarjeta');
    L.push(`Para: ${S.para}`);
    L.push(`De: ${deTxt() || ''}`);
    L.push(`Mensaje: ${S.msg ? `"${S.msg}"` : '(sin mensaje)'}`);
    L.push('', `Entrega: ${S.dia ? fmtDia(S.dia) : ''}${S.franja ? `, ${S.franja.nombre.toLowerCase()}` : ''}`);
    L.push(`Sector: ${S.sector || ''}`);
    L.push(`Dirección: ${S.dir}`);
    if (S.tel) L.push(`Teléfono de quien recibe: ${S.tel}`);
    L.push('', D.mensaje.cierre);
    return L.join('\n');
  }
  function update(changed) {
    const d = done();
    $('[data-rows]').innerHTML = rows().map(r =>
      `<div><dt>${esc(r.k)}</dt><dd class="${r.v ? '' : 'ph'}${changed === r.id && r.v ? ' pop' : ''}">${esc(r.v || r.ph)}</dd></div>`).join('');
    Object.entries(d).forEach(([k, v]) => {
      const s = $(`[data-bstep="${k}"]`); if (!s) return;
      s.classList.toggle('is-done', v);
      if (v) clearErr(k);
    });
    const n = Object.values(d).filter(Boolean).length;
    $('[data-count]').textContent = `${n}/5`;
    $('[data-count-m]').textContent = `${n}/5`;
    $('[data-bar]').style.transform = `scaleX(${n / 5})`;
    $('[data-preview]').textContent = buildMessage();
  }

  function showErr(k) { const e = $(`[data-err="${k}"]`); e.hidden = false; e.closest('.bstep').classList.add('is-err'); }
  function clearErr(k) { const e = $(`[data-err="${k}"]`); if (!e) return; e.hidden = true; e.closest('.bstep').classList.remove('is-err'); }

  function onSubmit(e) {
    e.preventDefault();
    const d = done();
    const missing = Object.keys(d).filter(k => !d[k]);
    if (missing.length) {
      missing.forEach(showErr);
      const first = $(`[data-bstep="${missing[0]}"]`);
      scrollToEl(first);
      const focusMap = { tarjeta: S.para ? '#f-de' : '#f-para', sector: S.sector ? '#f-dir' : null };
      if (focusMap[missing[0]]) setTimeout(() => $(focusMap[missing[0]]).focus({ preventScroll: true }), 700);
      if (window.gsap && !reduced) window.gsap.fromTo('.ficha__in', { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' });
      return;
    }
    const url = waLink(buildMessage());
    track('form_submit', { ocasion: S.ocasion, producto: S.producto, sector: S.sector, franja: S.franja.id });
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  }

  /* ---------- UI sin GSAP ---------- */
  function initUI() {
    const top = $('[data-top]'), mbar = $('[data-mbar]');
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      top.classList.toggle('is-hidden', y > lastY && y > 500);
      lastY = y;
      const hero = $('#inicio').getBoundingClientRect();
      const ar = $('#arma').getBoundingClientRect();
      const inArma = ar.top < innerHeight * .8 && ar.bottom > innerHeight * .2;
      const nearEnd = $('.foot').getBoundingClientRect().top < innerHeight;
      const prods = $('#pedidos').getBoundingClientRect();
      mbar.classList.toggle('on', hero.bottom < 0 && prods.top > innerHeight * .5 && !inArma && !nearEnd);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) $$('[data-nav]').forEach(a => a.classList.toggle('is-on', a.dataset.nav === en.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      $$('[data-sec]').forEach(s => io.observe(s));

      // zonas de entrega: se iluminan en secuencia, una vez
      const zs = $$('[data-zones] li');
      const zio = new IntersectionObserver(es => es.forEach(en => {
        if (!en.isIntersecting) return;
        zs.forEach((z, i) => setTimeout(() => z.classList.add('is-lit'), reduced ? 0 : 250 + i * 420));
        zio.disconnect();
      }), { threshold: .6 });
      if (zs.length) zio.observe($('[data-zones]'));
    } else $$('[data-zones] li').forEach(z => z.classList.add('is-lit'));
  }

  /* ---------- movimiento ---------- */
  function motion() {
    const g = window.gsap, ST = window.ScrollTrigger;
    if (!g || !ST || reduced) { root.classList.remove('pre'); return; }
    g.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    root.classList.add('motion');
    const desk = matchMedia('(min-width: 960px)').matches;

    if (desk && window.Lenis && finePtr.matches) {
      const lenis = new window.Lenis({ lerp: .09 });
      window.__lenis = lenis;
      root.classList.add('lenis');
      lenis.on('scroll', ST.update);
      g.ticker.add(t => lenis.raf(t * 1000));
      g.ticker.lagSmoothing(0);
    }

    /* --- hero: el ramo se abre en máscara circular --- */
    const tl = g.timeline({ defaults: { ease: 'expo.out' } });
    g.set('[data-hero-mask]', { clipPath: 'circle(0% at 50% 55%)' });
    g.set('.disc', { scale: 0 });
    root.classList.remove('pre');
    tl.to('.disc--rosa', { scale: 1, duration: 1.2, ease: 'back.out(1.4)' })
      .to('[data-hero-mask]', { clipPath: 'circle(50% at 50% 50%)', duration: 1.6, ease: 'expo.inOut' }, '<.1')
      .from('[data-hero-img]', { scale: 1.4, rotate: -8, duration: 2 }, '<')
      .to('.disc--azul', { scale: 1, duration: .9, ease: 'back.out(2)' }, '-=1.1')
      .from('.hero__t .ln', { yPercent: 110, duration: 1.2, stagger: .12 }, .15)
      .from('.hero__k, .hero__lead, .hero__cta', { y: 22, opacity: 0, duration: .9, stagger: .08 }, .45);

    g.to('[data-hero-img]', { yPercent: 8, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('.disc--azul', { yPercent: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    /* --- títulos de sección --- */
    $$('.h2 .ln').forEach(el => g.from(el, { yPercent: 110, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el.closest('.h2'), start: 'top 88%' } }));

    /* --- ocasiones: avanza con el scroll en escritorio --- */
    const view = $('[data-occ-view]'), trk = $('[data-occ-track]');
    if (desk) {
      const dist = () => Math.max(0, trk.scrollWidth - innerWidth);
      g.to(trk, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.occ', start: 'top top', end: () => '+=' + dist(), pin: '[data-occ-pin]', scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
    }
    g.from('.ocard', { x: 80, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.occ', start: desk ? 'top 60%' : 'top 75%' } });
    if (!desk) {
      const imgs = $$('.ocard__img img', trk);
      const par = () => { const vw = innerWidth; imgs.forEach(img => { const r = img.parentElement.getBoundingClientRect(); const p = ((r.left + r.width / 2) - vw / 2) / vw; img.style.transform = `translateX(${(-p * 8).toFixed(2)}%) scale(1.1)`; }); };
      view.addEventListener('scroll', par, { passive: true }); par();
    }

    /* --- productos: florecen desde el centro, una vez --- */
    $$('[data-bloom-card]').forEach((c, i) => {
      g.fromTo(c, { clipPath: 'circle(0% at 50% 60%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.3, delay: (i % 3) * .1, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
      g.from($('img', c), { scale: 1.35, duration: 1.6, delay: (i % 3) * .1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 88%', once: true } });
    });

    /* --- armador --- */
    g.from('.bstep', { y: 36, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.build', start: 'top 80%' } });
    g.from('.ficha__in', { y: 50, rotate: desk ? 2 : 0, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.build', start: 'top 70%' } });
    g.from('.gcard', { rotate: 6, y: 30, opacity: 0, duration: 1.2, ease: 'back.out(1.3)', scrollTrigger: { trigger: '.gcard', start: 'top 85%' } });

    /* --- entregas --- */
    g.fromTo('[data-ent-frame]', { clipPath: 'inset(12% 12% 12% 12% round 200px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none', scrollTrigger: { trigger: '.ent__fig', start: 'top 90%', end: 'top 35%', scrub: .6 } });
    g.fromTo('[data-ent-frame] img', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.ent__fig', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* --- eventos y pie --- */
    g.from('.evt__link', { x: -30, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.evt', start: 'top 80%' } });
    g.from('.foot__word', { yPercent: 35, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 90%' } });

    addEventListener('load', () => ST.refresh());
  }

  /* ---------- arranque ---------- */
  fetch('data.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error('data.json ' + r.status); return r.json(); })
    .then(data => {
      D = data;
      initMedicion();
      renderBase();
      renderOcasiones();
      renderProductos();
      renderArmador();
      initUI();
      motion();
    })
    .catch(err => {
      console.error(err);
      root.classList.remove('pre');
      const p = document.createElement('p');
      p.className = 'wrap';
      p.textContent = 'No se pudo cargar el contenido. Escríbenos por WhatsApp al 098 695 4737.';
      $('main').prepend(p);
    });
})();

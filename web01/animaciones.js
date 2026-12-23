/* ANIMACIONES — GSAP + ScrollTrigger + SplitType.
   Réplica del comportamiento de la referencia con contenido propio.
   Si GSAP no carga o el usuario pide menos movimiento, todo queda visible y estático. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const G = window.gsap;
  const root = document.documentElement;

  /* ---------- 1. Botones: texto que rueda + flecha que cruza (CSS puro) ---------- */
  const flecha = '<svg viewBox="0 0 13 11" aria-hidden="true"><path d="M.43 9.8 11.34 2.16M9.92 10.23l1.42-8.07L3.28.74"/></svg>';
  $$(".btn").forEach(b => {
    const t = b.textContent.trim();
    b.innerHTML = `<span class="btn-txt"><span>${t}</span><span aria-hidden="true">${t}</span></span><span class="btn-flecha">${flecha}${flecha}</span>`;
  });

  /* ---------- 2. Header: fondo al hacer scroll + menú celular ---------- */
  const top = $("header.top");
  const heroEl0 = $(".hero");
  // vidrio (glass) recién cuando se termina el hero y la sección de abajo llega al encabezado
  // pasado el hero el encabezado se esconde; al volver al hero reaparece
  const onScroll = () => {
    const paso = scrollY > (heroEl0 ? heroEl0.offsetHeight - top.offsetHeight : 10);
    if (paso && !top.classList.contains("oculto") && top.classList.contains("open")) setMenu(false);
    top.classList.toggle("oculto", paso);
  };
  addEventListener("scroll", onScroll, { passive: true });
  const mb = $(".menu-btn");
  const setMenu = o => { top.classList.toggle("open", o); mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Cerrar menú" : "Abrir menú"); };
  mb.addEventListener("click", () => setMenu(!top.classList.contains("open")));
  $$(".menu a").forEach(a => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", e => e.key === "Escape" && setMenu(false));
  onScroll();

  /* Menú: marca en amarillo la sección que se está viendo */
  const enlaces = $$(".menu a");
  const porId = new Map(enlaces.map(a => [a.getAttribute("href").slice(1), a]));
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) enlaces.forEach(a => a.classList.toggle("act", a === porId.get(e.target.id)));
  }), { rootMargin: "-45% 0px -50% 0px" });
  porId.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });

  /* ---------- 3. Acordeones (servicios + preguntas): altura animada ---------- */
  function alto(el, h, dur = .5) {
    if (G && !reduce) G.to(el, { height: h, duration: dur, ease: "power2.inOut", overwrite: true,
      onComplete: () => { if (window.ScrollTrigger) ScrollTrigger.refresh(); } });   // la página cambió de alto: recalcular disparadores
    else el.style.height = typeof h === "number" ? h + "px" : h;
  }
  function accordion(items, getBody, opts = {}) {
    items.forEach((it, i) => {
      const body = getBody(it), btn = $("button", it);
      const open = () => it.classList.contains("on");
      body.inert = true;
      const set = (o, anim) => {
        it.classList.toggle("on", o); btn.setAttribute("aria-expanded", o);
        if (o) it.setAttribute("data-on", ""); else it.removeAttribute("data-on");
        body.inert = !o;
        if (anim) alto(body, o ? body.scrollHeight : 0); else body.style.height = o ? "auto" : "0px";
        opts.onToggle && opts.onToggle(it, o);
      };
      set(i === (opts.first ?? 0), false);
      btn.addEventListener("click", () => {
        const was = open();
        items.forEach(o => o !== it && o.classList.contains("on") && (() => { const b = getBody(o); b.style.height = b.scrollHeight + "px"; setOff(o); })());
        function setOff(o) { getBody(o).inert = true; o.classList.remove("on"); o.removeAttribute("data-on"); $("button", o).setAttribute("aria-expanded", "false"); alto(getBody(o), 0); opts.onToggle && opts.onToggle(o, false); }
        if (!was) { it.classList.add("on"); it.setAttribute("data-on", ""); btn.setAttribute("aria-expanded", "true"); const b = getBody(it); b.inert = false; b.style.height = b.style.height || "0px"; alto(b, b.scrollHeight); opts.onToggle && opts.onToggle(it, true); }
        else { setOff(it); }
      });
    });
    addEventListener("resize", () => items.forEach(it => it.classList.contains("on") && (getBody(it).style.height = "auto")));
  }

  // Preguntas frecuentes: la primera abierta, las cerradas al 60 %
  const qa = $$(".qa-item");
  accordion(qa, it => $(".qa-a", it), { onToggle: (it, o) => {
    const plus = $(".plus", it);
    if (G && !reduce) { G.to(it, { opacity: o ? 1 : .6, duration: .3, overwrite: "auto" }); G.to(plus, { rotation: o ? 90 : 0, duration: .35, ease: "power2.out", overwrite: true }); }
    else it.style.opacity = o ? 1 : .6;
  }});
  qa.forEach(it => { const o = it.classList.contains("on"); it.style.opacity = o ? 1 : .6; if (G && !reduce) G.set($(".plus", it), { rotation: o ? 90 : 0 }); });

  if (!G) return;                       // sin GSAP: contenido visible y estático
  root.classList.add("anim");

  /* ---------- 4. Galería de trabajos: flechas, puntos y arrastre ---------- */
  const trPista = $("#trPista");
  if (trPista) {
    const cards = $$(".tr-card", trPista), puntos = $("#trPuntos");
    const prev = $("[data-prev]"), next = $("[data-next]");
    const max = () => trPista.scrollWidth - trPista.clientWidth;
    const paso = () => cards[1].offsetLeft - cards[0].offsetLeft;
    const actual = () => trPista.scrollLeft >= max() - 2 ? puntos.children.length - 1 : Math.round(trPista.scrollLeft / paso());
    const ir = i => trPista.scrollTo({ left: Math.min(i * paso(), max()), behavior: reduce ? "auto" : "smooth" });
    const pinta = () => {
      const i = actual();
      [...puntos.children].forEach((p, k) => p.setAttribute("aria-current", k === i));
      prev.disabled = trPista.scrollLeft <= 2;
      next.disabled = trPista.scrollLeft >= max() - 2;
    };
    // un punto por cada posición a la que se puede llegar
    const arma = () => {
      const n = Math.ceil((max() - 2) / paso()) + 1;
      puntos.replaceChildren(...Array.from({ length: n }, (_, i) => {
        const b = document.createElement("button");
        b.type = "button"; b.setAttribute("aria-label", "Ir al trabajo " + (i + 1));
        b.addEventListener("click", () => ir(i));
        return b;
      }));
      pinta();
    };
    prev.addEventListener("click", () => ir(actual() - 1));
    next.addEventListener("click", () => ir(actual() + 1));
    trPista.addEventListener("scroll", pinta, { passive: true });
    addEventListener("resize", arma);
    arma();
    // arrastre con el mouse (con el dedo ya desliza solo)
    let x0 = null, inicio = 0, movido = false;
    trPista.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse" || e.button) return; x0 = e.clientX; inicio = trPista.scrollLeft; movido = false; });
    addEventListener("pointermove", e => {
      if (x0 === null) return;
      if (Math.abs(e.clientX - x0) > 5) { movido = true; trPista.classList.add("arrastrando"); }
      if (movido) trPista.scrollLeft = inicio + x0 - e.clientX;
    });
    addEventListener("pointerup", () => { x0 = null; trPista.classList.remove("arrastrando"); });
    // si fue un arrastre, no abrir WhatsApp
    trPista.addEventListener("click", e => { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  }

  /* ---------- Equipos: flechas del carrusel (funciona también sin movimiento) ---------- */
  const eqPista = $("#eqPista");
  if (eqPista) {
    const paso = () => (eqPista.querySelector(".eq-card").offsetWidth + 24) * (innerWidth > 900 ? 1 : 1);
    $("[data-eq-next]").addEventListener("click", () => eqPista.scrollBy({ left: paso(), behavior: reduce ? "auto" : "smooth" }));
    $("[data-eq-prev]").addEventListener("click", () => eqPista.scrollBy({ left: -paso(), behavior: reduce ? "auto" : "smooth" }));
  }

  if (reduce || !window.ScrollTrigger) return;
  G.registerPlugin(ScrollTrigger);

  /* ---------- Equipos: los planos se dibujan solos, se sostienen y se borran (bucle, solo mientras se ven) ---------- */
  $$(".eq-card .plano").forEach((pl, i) => {
    const trazos = pl.querySelectorAll(".t"), notas = pl.querySelectorAll(".f");
    G.set(trazos, { strokeDashoffset: 1 }); G.set(notas, { opacity: 0 });
    const tl = G.timeline({ repeat: -1, repeatDelay: .4, paused: true, delay: i * .25 })
      .to(trazos, { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut", stagger: { amount: 1.8, from: "start" } })
      .to(notas, { opacity: 1, duration: .6 }, "-=.4")
      .to({}, { duration: 2.2 })
      .to([...trazos, ...notas], { opacity: 0, duration: .7, ease: "power1.in" })
      .set(trazos, { strokeDashoffset: 1, opacity: 1 });
    ScrollTrigger.create({ trigger: pl, start: "top 95%", end: "bottom 5%", onToggle: s => s.isActive ? tl.play() : tl.pause() });
  });

  /* ---------- 6. Hero: sin animación de entrada. Queda fijo detrás y la sección de abajo sube y lo tapa;
     mientras tanto se oscurece y la foto se agranda un poco (atado al scroll, sin pin: el scroll queda libre) ---------- */
  const heroEl = $(".hero");
  if (heroEl) {
    const tlHero = G.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: "#como", start: "top bottom", end: "top top", scrub: true } });
    tlHero.to(".hero-cover", { opacity: .9 }, 0)
          .to(".hero-bg img", { scale: 1.08 }, 0)
          .to(".hero .wrap", { yPercent: -6 }, 0);
  }

  /* ---------- 7. Scroll: textos que entran desde el desenfoque ---------- */
  const mm = ScrollTrigger.matchMedia;
  const blurT = $$(".sec:not(.hero) h2, .sec:not(.hero) .lead");
  mm({
    "(min-width: 992px)": () => blurT.forEach(el => G.fromTo(el,
      { opacity: 0, y: 80, filter: "blur(20px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 60%", scrub: 1, invalidateOnRefresh: true } })),
    "(max-width: 991px)": () => blurT.forEach(el => G.from(el,
      { opacity: 0, y: 80, filter: "blur(20px)", duration: .8, ease: "power3.out", clearProps: "filter", scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" } }))
  });

  /* ---------- 8. Tarjetas del proceso: baraja que se abre al llegar y se junta al irte (sin trabar el scroll) ---------- */
  const cartas = $$(".paso"), pasos = $(".pasos");
  ScrollTrigger.matchMedia({
    "(min-width: 992px)": () => {
      const giro = [-9, 6, -5, 8];
      const baraja = G.timeline({ paused: true });
      baraja.fromTo(cartas, {
        x: i => pasos.clientWidth / 2 - (cartas[i].offsetLeft + cartas[i].offsetWidth / 2) + (i - 1.5) * 10,
        y: i => i * -6,
        rotation: i => giro[i],
        zIndex: i => 10 + (3 - i),
        scale: .96
      }, { x: 0, y: 0, rotation: 0, scale: 1, duration: 1.1, ease: "power3.inOut", immediateRender: true });
      // Se abre al llegar desde arriba y se queda abierta. Solo se junta cuando el usuario
      // sigue subiendo y la sección sale por abajo. Sin pin ni scrub: el scroll queda libre.
      ScrollTrigger.create({
        trigger: pasos, start: "top 85%", end: "bottom top",
        onEnter: () => baraja.play(),
        onEnterBack: () => baraja.progress(1),
        onLeaveBack: () => baraja.reverse(),
        onRefresh: self => { if (self.progress === 1) baraja.progress(1); }
      });
      return () => { baraja.kill(); G.set(cartas, { clearProps: "all" }); };
    },
    "(max-width: 991px)": () => {
      G.set(cartas, { opacity: 0, y: 60 });
      ScrollTrigger.batch(cartas, { start: "top 90%", once: true,
        onEnter: b => G.to(b, { opacity: 1, y: 0, duration: .7, ease: "power2.out", stagger: .15 }) });
    }
  });

  /* ---------- 8a. Tarjetas de cifras: entran con el scroll, igual que los títulos (desenfoque → nítido),
     una tras otra de izquierda a derecha ---------- */
  [[".cifras-lista li", ".cifras-lista"], [".eq-card", ".eq-pista"]].forEach(([items, fila]) => {
    const tarjetas = $$(items);
    if (!tarjetas.length) return;
    ScrollTrigger.matchMedia({
      "(min-width: 992px)": () => {
        G.fromTo(tarjetas, { opacity: 0, y: 80, filter: "blur(20px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", ease: "none", stagger: .25,
            scrollTrigger: { trigger: fila, start: "top 92%", end: "top 45%", scrub: 1, invalidateOnRefresh: true } });
      },
      "(max-width: 991px)": () => {
        G.from(tarjetas, { opacity: 0, y: 80, filter: "blur(20px)", duration: .8, ease: "power3.out", stagger: .15, clearProps: "filter",
          scrollTrigger: { trigger: fila, start: "top 88%", toggleActions: "play none none none" } });
      }
    });
  });

  /* ---------- 8b. Cifras: contador (mismo método que CountingNumber: motion animate, 3 s, easeInOut) ---------- */
  $$(".cifras [data-cuenta]").forEach(el => {
    const fin = +el.dataset.cuenta;
    // arranca al 60 % del objetivo; la duración baja en la misma proporción, así la velocidad es la de antes (3 s desde 0)
    const ini = Math.round(fin * .6), dur = 4 * (1 - ini / fin), o = { v: ini };
    const pinta = v => { el.textContent = Math.round(v).toLocaleString(); };
    pinta(ini);
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true,
      onEnter: () => {
        if (window.Motion && Motion.animate) Motion.animate(ini, fin, { duration: dur, ease: [.3, 0, .05, 1], type: "tween", onUpdate: pinta });   // frena más al final
        else G.to(o, { v: fin, duration: dur, ease: "power3.out", onUpdate: () => pinta(o.v) });   // respaldo si motion no carga
      } });
  });

  /* ---------- 9. Imágenes: aparecen subiendo ---------- */
  $$(".sec:not(.hero) > .wrap .foto, .visor, .mapa, .cmp").forEach(el => {
    if (el.closest(".tr-pista")) return;
    G.fromTo(el, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .6, delay: .1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });

  /* Servicios: cada foto llega desde el costado en el que está (en celular, alternadas) */
  $$(".mis-fila").forEach(fila => {
    const desde = fila.classList.contains("mis-fila--inv") ? -1 : 1;   // -1 izquierda, 1 derecha
    const llegada = G.fromTo($(".mis-img", fila), { opacity: 0, x: () => desde * innerWidth * .35 },
      { opacity: 1, x: 0, duration: 1.1, ease: "power3.out", paused: true });
    // se repite cada vez que se llega bajando; subiendo la foto queda quieta
    // arranca cuando la foto ya está a la vista, un poco antes del centro de la pantalla
    ScrollTrigger.create({ trigger: $(".mis-img", fila), start: "center 75%", onEnter: () => llegada.restart() });
    // vuelve al punto de partida recién cuando la fila ya salió por abajo de la pantalla
    ScrollTrigger.create({ trigger: fila, start: "top bottom", onLeaveBack: () => llegada.pause(0) });
  });

  /* ---------- 10. Bloques: aparecen de a poco y desde el desenfoque, como los títulos ----------
     Listas (acordeones, checks, preguntas, formulario): de arriba hacia abajo.
     Tarjetas en fila (cifras, equipos, fotos de trabajos): de izquierda a derecha. */
  const vertical = $$(".checks li, .nota, .feat, .qa-item, dl dt, dl dd, form > *, .pie .wrap > div, .zona .btn, .emb-foto img, .palas .btn, .about .link");
  const horizontal = $$(".tr-card");
  G.set(vertical, { opacity: 0, y: 40, filter: "blur(12px)" });
  G.set(horizontal, { opacity: 0, x: -70, filter: "blur(12px)" });
  [vertical, horizontal].forEach(grupo => ScrollTrigger.batch(grupo, { start: "top 90%", once: true,
    onEnter: b => G.to(b, { opacity: (i, t) => t.classList.contains("qa-item") && !t.classList.contains("on") ? .6 : 1,
      x: 0, y: 0, filter: "blur(0px)", duration: .8, ease: "power2.out", stagger: .14, overwrite: "auto", clearProps: "filter" }) }));

  addEventListener("load", () => ScrollTrigger.refresh());
})();

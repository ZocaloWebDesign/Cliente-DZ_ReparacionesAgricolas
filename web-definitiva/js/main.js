// ===== COMPLETAR =====
// WhatsApp con código de país, sin + ni espacios. Ejemplo de formato: 549XXXXXXXXXX
const WHATSAPP = "5493564576893";
// =====================

// Botones de presupuesto: mensaje según la página (data-msg del body o del propio enlace)
const msg = document.body.dataset.msg || "Hola, quiero mi presupuesto.";
document.querySelectorAll("[data-wa]").forEach(a => {
  if (!WHATSAPP) return; // sin número, el botón lleva a #contacto
  a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(a.dataset.msg || msg);
  a.target = "_blank";
  a.rel = "noopener";
});

// Menú en celular
const burger = document.querySelector(".cab-btn");
const menu = document.getElementById("menu");
if (burger && menu) {
  const set = open => {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  burger.addEventListener("click", () => set(!menu.classList.contains("open")));
  menu.addEventListener("click", e => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) { set(false); burger.focus(); }
  });
}

// Listas: cada elemento entra por separado, 60ms después del anterior (--i, ver .rev en estilos.css)
document.querySelectorAll(".checks,.servs,.faq,.grid,.casos,.pasos,.cab-menu").forEach(lista => {
  lista.classList.remove("rev");
  [...lista.children].forEach((el, i) => {
    el.style.setProperty("--i", i);
    if (!lista.matches(".cab-menu")) el.classList.add("rev");
  });
});

// Botones: se hunden 80ms antes de actuar. Si el toque fue más corto, se espera lo que falta
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const PULSO = 80;
  let boton = null, desde = 0;
  const soltarBoton = b => setTimeout(() => b.classList.remove("pulsado"), Math.max(0, PULSO - (performance.now() - desde)));
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".btn,.cotizar,.cab-btn,.car-btn");
    if (!b || e.button) return;
    boton = b; desde = performance.now();
    b.classList.add("pulsado");
  });
  ["pointerup", "pointercancel"].forEach(t => addEventListener(t, () => { if (boton) soltarBoton(boton); }));
  document.addEventListener("click", e => {
    const b = boton; boton = null;
    // teclado, clic con Ctrl y el WhatsApp flotante (que se arrastra) siguen su curso normal
    if (!b || !e.isTrusted || !b.contains(e.target) || b.matches(".wa-float") || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const falta = PULSO - (performance.now() - desde);
    if (falta <= 0) return;
    e.preventDefault(); e.stopPropagation();
    setTimeout(() => b.click(), falta);
  }, true);
}

// Aparecer al hacer scroll
const items = document.querySelectorAll(".rev");
if ("IntersectionObserver" in window) {
  const aparecer = margen => new IntersectionObserver((entries, io) => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: `0px 0px ${margen} 0px` });
  const general = aparecer("-8%");
  // las tarjetas de datos esperan 110px más abajo (css/datos.css): arrancan apenas su lugar asoma en pantalla
  const datos = aparecer("110px");
  items.forEach(el => (el.matches(".dato") ? datos : general).observe(el));
} else {
  items.forEach(el => el.classList.add("in"));
}

// Encabezado: pasada la portada se esconde; al volver a la portada reaparece
const cab = document.querySelector(".home .cab"), portada = document.querySelector(".hero");
if (cab && portada) {
  const esconder = () => {
    const paso = scrollY > portada.offsetHeight - cab.offsetHeight;
    if (paso && menu?.classList.contains("open")) burger.click();
    cab.classList.toggle("oculto", paso);
  };
  addEventListener("scroll", esconder, { passive: true });
  addEventListener("resize", esconder);
  esconder();
}

// Máquinas que entran: avanzan a medida que la sección sube por la pantalla
const maquinas = document.querySelectorAll("[data-entra]");
if (maquinas.length && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    maquinas.forEach(m => {
      const t = Math.min(1, Math.max(0, (innerHeight - m.getBoundingClientRect().top) / (innerHeight * .7)));
      const p = 1 - (1 - t) ** 3;
      m.style.setProperty("--p", p.toFixed(3));
      // cada rueda gira lo que recorre: ángulo = distancia / radio
      const x = (1 - p) * (m.dataset.entra === "izq" ? -1 : 1) * innerWidth * .6;
      m.querySelectorAll(".rueda").forEach(r => {
        if (r.offsetWidth) r.style.setProperty("--giro", (x / (r.offsetWidth / 2)).toFixed(3) + "rad");
      });
    });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } };
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir);
  mover();
}

// Botones: texto que rueda + flecha que cruza (estilos en css/botones.css)
const flecha = '<svg viewBox="0 0 13 11" aria-hidden="true"><path d="M.43 9.8 11.34 2.16M9.92 10.23l1.42-8.07L3.28.74"/></svg>';
document.querySelectorAll(".btn:not(.wa-float)").forEach(b => {
  const t = b.textContent.trim();
  b.innerHTML = `<span class="btn-txt"><span>${t}</span><span aria-hidden="true">${t}</span></span>`
    + (b.classList.contains("btn--primary") ? `<span class="btn-flecha">${flecha}${flecha}</span>` : "");
  b.classList.add("btn--rueda");
});

// Enlaces: círculo con la misma flecha
document.querySelectorAll(".link,.tr-mas").forEach(a =>
  a.insertAdjacentHTML("beforeend", `<span class="link-flecha">${flecha}${flecha}</span>`));

// Preguntas: el + gira y la respuesta se despliega de a poco
const CURVA = "cubic-bezier(.22,1,.36,1)";
document.querySelectorAll(".faq details").forEach(d => {
  const s = d.querySelector("summary");
  s.insertAdjacentHTML("beforeend", '<span class="plus" aria-hidden="true"></span>');
  let anim;
  s.addEventListener("click", e => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const abrir = !d.open || d.classList.contains("cerrando");
    const desde = d.offsetHeight;
    anim?.cancel();
    d.classList.toggle("cerrando", !abrir);
    if (abrir) d.open = true;
    const hasta = abrir ? d.offsetHeight : s.offsetHeight + d.offsetHeight - d.clientHeight;
    d.style.overflow = "hidden";
    anim = d.animate({ height: [desde + "px", hasta + "px"] }, { duration: 400, easing: CURVA });
    // la respuesta viene 8px atrasada y se acomoda cuando el panel frena
    if (abrir) d.querySelector("p").animate({ translate: ["0 -8px", "0 0"] }, { duration: 200, delay: 400, fill: "backwards", easing: CURVA });
    anim.onfinish = () => {
      if (!abrir) d.open = false;
      d.classList.remove("cerrando");
      d.style.overflow = "";
    };
  });
});

// Trabajos: flechas, puntos y arrastre
const pista = document.getElementById("trPista");
if (pista) {
  const cards = pista.querySelectorAll(".tr-card"), puntos = document.getElementById("trPuntos");
  const prev = document.querySelector("[data-prev]"), next = document.querySelector("[data-next]");
  const max = () => pista.scrollWidth - pista.clientWidth;
  const paso = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const actual = () => pista.scrollLeft >= max() - 2 ? puntos.children.length - 1 : Math.round(pista.scrollLeft / paso());
  const ir = i => pista.scrollTo({ left: Math.min(i * paso(), max()), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const pinta = () => {
    const i = actual();
    [...puntos.children].forEach((p, k) => p.setAttribute("aria-current", String(k === i)));
    prev.disabled = pista.scrollLeft <= 2;
    next.disabled = pista.scrollLeft >= max() - 2;
  };
  // un punto por cada posición a la que se puede llegar
  const arma = () => {
    const n = Math.ceil((max() - 2) / paso()) + 1;
    puntos.replaceChildren(...Array.from({ length: n }, (_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Ir al trabajo " + (i + 1));
      b.addEventListener("click", () => ir(i));
      return b;
    }));
    pinta();
  };
  prev.addEventListener("click", () => ir(actual() - 1));
  next.addEventListener("click", () => ir(actual() + 1));
  pista.addEventListener("scroll", pinta, { passive: true });
  addEventListener("resize", arma);
  arma();
  // arrastre con el mouse (con el dedo ya desliza solo)
  let x0 = null, inicio = 0, movido = false;
  pista.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button) return;
    x0 = e.clientX; inicio = pista.scrollLeft; movido = false;
  });
  addEventListener("pointermove", e => {
    if (x0 === null) return;
    if (Math.abs(e.clientX - x0) > 5) { movido = true; pista.classList.add("arrastrando"); }
    if (movido) pista.scrollLeft = inicio + x0 - e.clientX;
  });
  const soltar = () => { x0 = null; pista.classList.remove("arrastrando"); };
  addEventListener("pointerup", soltar);
  addEventListener("pointercancel", soltar);
  // si fue un arrastre, no abrir el enlace
  pista.addEventListener("click", e => {
    if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; }
  }, true);
}

// Diego: las dos tarjetas suben girando desde los costados, atadas al scroll
const duo = document.querySelector(".duo");
if (duo && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const tarjetas = duo.querySelectorAll(".duo-card");
  let espera = false;
  const girar = () => {
    espera = false;
    const arriba = duo.getBoundingClientRect().top;
    tarjetas.forEach(c => {
      // offsetTop no se altera con el giro: en celular cada tarjeta va a su tiempo
      // casi todo el giro pasa antes de entrar en pantalla (ANTES); a la vista queda solo el final (DESPUES)
      const ANTES = .6, DESPUES = .3; // en alturas de pantalla
      const t = Math.min(1, Math.max(0, ((innerHeight - arriba - c.offsetTop) / innerHeight + ANTES) / (ANTES + DESPUES)));
      c.style.setProperty("--p", (1 - (1 - t) ** 2).toFixed(4));
    });
  };
  const pedirGiro = () => { if (!espera) { espera = true; requestAnimationFrame(girar); } };
  addEventListener("scroll", pedirGiro, { passive: true });
  addEventListener("resize", pedirGiro);
  girar();
}

// WhatsApp flotante: se arrastra hacia arriba y abajo por el borde derecho. Un toque sin mover abre el enlace
const wa = document.querySelector(".wa-float");
if (wa) {
  const MARGEN = 16, UMBRAL = 6;
  let lugar = null, y0 = null, top0 = 0, movido = false; // lugar: 0 = arriba, 1 = abajo
  try { const g = parseFloat(sessionStorage.getItem("wa-lugar")); if (g >= 0 && g <= 1) lugar = g; } catch {}
  // no sube más que el encabezado, para no tapar el menú
  const techo = () => (document.querySelector(".cab")?.offsetHeight || 0) + 8;
  const recorrido = () => Math.max(1, innerHeight - wa.offsetHeight - MARGEN - techo());
  const ubicar = () => {
    if (lugar === null) return; // sin mover: queda donde lo pone el CSS
    wa.style.bottom = "auto";
    wa.style.top = techo() + lugar * recorrido() + "px";
  };
  wa.draggable = false;
  wa.addEventListener("dragstart", e => e.preventDefault());
  wa.addEventListener("pointerdown", e => {
    if (e.button || !e.isPrimary) return;
    y0 = e.clientY; top0 = wa.offsetTop; movido = false;
  });
  addEventListener("pointermove", e => {
    if (y0 === null || !e.isPrimary) return;
    if (!movido && Math.abs(e.clientY - y0) > UMBRAL) {
      movido = true;
      wa.setPointerCapture(e.pointerId);
      wa.classList.add("agarrado");
    }
    if (!movido) return;
    lugar = Math.min(1, Math.max(0, (top0 + e.clientY - y0 - techo()) / recorrido()));
    ubicar();
  });
  const soltarWa = () => {
    if (y0 === null) return;
    y0 = null;
    wa.classList.remove("agarrado");
    if (movido) try { sessionStorage.setItem("wa-lugar", lugar); } catch {}
  };
  addEventListener("pointerup", soltarWa);
  addEventListener("pointercancel", soltarWa);
  // si se arrastró, no abrir el enlace
  wa.addEventListener("click", e => { if (movido) { e.preventDefault(); movido = false; } });
  addEventListener("resize", ubicar);
  ubicar();
}

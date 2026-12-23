// ===== COMPLETAR =====
// WhatsApp con código de país, sin + ni espacios. Ejemplo de formato: 549XXXXXXXXXX
const WHATSAPP = "";
// =====================

// Botones de presupuesto: mensaje según la página (data-msg del body)
const msg = document.body.dataset.msg || "Hola, quiero mi presupuesto.";
document.querySelectorAll("[data-wa]").forEach(a => {
  if (!WHATSAPP) return; // sin número, el botón lleva a #contacto
  a.href = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  a.target = "_blank";
  a.rel = "noopener";
});

// Menú en celular
const burger = document.querySelector(".burger");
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

// Aparecer al hacer scroll
const items = document.querySelectorAll(".rev");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  items.forEach(el => io.observe(el));
} else {
  items.forEach(el => el.classList.add("in"));
}

// Header transparente en la portada: sólido al bajar o con el menú abierto
const top_ = document.querySelector(".home .top");
if (top_) {
  const solid = () => top_.classList.toggle("solid", scrollY > 24 || !!menu?.classList.contains("open"));
  addEventListener("scroll", solid, { passive: true });
  document.addEventListener("click", solid);
  addEventListener("keydown", solid);
  solid();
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

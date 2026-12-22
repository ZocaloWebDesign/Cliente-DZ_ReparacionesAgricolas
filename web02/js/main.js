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

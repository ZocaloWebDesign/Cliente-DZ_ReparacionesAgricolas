// ============ CONFIGURACIÓN (completar) ============
// WhatsApp con código de país, sin + ni espacios. Ej: 5493564123456
const WHATSAPP = "";
// Teléfono fijo/celular para el botón de llamada (opcional). Ej: +543564123456
const TELEFONO = "";
const MSG_DEFAULT = "Hola, quiero mi presupuesto.";
// ===================================================

const waUrl = t => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t);

// Medición: GA4 (gtag) y/o dataLayer si están cargados
function track(name, params = {}) {
  try {
    if (window.gtag) window.gtag("event", name, params);
    if (window.dataLayer) window.dataLayer.push({ event: name, ...params });
  } catch (e) {}
}

// Botones de WhatsApp con mensaje precargado según data-msg
const floatBtn = document.querySelector(".wa");
let floatMsg = MSG_DEFAULT;
document.querySelectorAll(".wa-link").forEach(a => {
  const msg = a.dataset.msg || MSG_DEFAULT;
  a.dataset.section = a.dataset.section || (a.closest("[id]") || {}).id || "general";
  a.href = WHATSAPP ? waUrl(msg) : "#contacto";
  if (WHATSAPP) { a.target = "_blank"; a.rel = "noopener"; }
  a.addEventListener("click", () => {
    if (a === floatBtn) a.href = WHATSAPP ? waUrl(floatMsg) : "#contacto";
    track("click_whatsapp", { seccion: a.dataset.section });
  });
});
document.querySelectorAll(".wa-text").forEach(a => { if (WHATSAPP) a.textContent = "+" + WHATSAPP; });

// El botón flotante cambia de mensaje según la sección visible
const secObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) floatMsg = e.target.dataset.wa;
}), { rootMargin: "-45% 0px -45% 0px" });
document.querySelectorAll("[data-wa]").forEach(s => secObs.observe(s));

// Teléfono
document.querySelectorAll(".tel-link").forEach(a => {
  if (TELEFONO) { a.href = "tel:" + TELEFONO; a.addEventListener("click", () => track("click_telefono")); }
  else a.style.display = "none";
});

// Formulario → WhatsApp
const form = document.getElementById("form");
if (form) form.addEventListener("submit", e => {
  e.preventDefault();
  const out = document.getElementById("msg");
  const t = "Hola, quiero mi presupuesto.\nMáquina: " + maq.value + "\nProblema: " + prob.value + "\nContacto: " + aviso.value;
  track("envio_formulario");
  if (!WHATSAPP) { out.textContent = "Falta configurar el número de WhatsApp (main.js)."; return; }
  out.textContent = "Abriendo WhatsApp…";
  window.open(waUrl(t), "_blank", "noopener");
});

// Clic en mapa / cómo llegar
document.querySelectorAll("[data-ev]").forEach(a => a.addEventListener("click", () => track(a.dataset.ev)));

// Antes / después
const cmp = document.getElementById("cmp");
if (cmp) cmp.querySelector("input").addEventListener("input", e => cmp.style.setProperty("--p", e.target.value + "%"));

// Aparecer al bajar
const io = new IntersectionObserver(es => es.forEach(x => {
  if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); }
}), { threshold: .1 });
document.querySelectorAll(".rev").forEach(el => io.observe(el));

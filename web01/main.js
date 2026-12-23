// ============ CONFIGURACIÓN (datos de la tarjeta de Diego) ============
// WhatsApp con código de país, sin + ni espacios. Ej: 5493564123456
const WHATSAPP = "5493564576893";
// Teléfono fijo/celular para el botón de llamada (opcional). Ej: +543564123456
const TELEFONO = "+5493564576893";
const TEL_TEXTO = "(03564) 15576893";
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
document.querySelectorAll(".wa-text").forEach(a => { if (WHATSAPP) a.textContent = "WhatsApp " + TEL_TEXTO; });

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

/* Embolsadora: los trabajos suben por un arco y se desvanecen en las puntas.
   El mouse encima frena de a poco; al salir, arranca despacio. */
(() => {
  const grid = document.querySelector(".emb-grid");
  if (!grid || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const items = [...grid.querySelectorAll(".emb-item")];
  const ancho = matchMedia("(min-width: 1000px)");

  const RADIO = 27;      // en unidades --u
  const PASO = 19;       // grados entre un trabajo y otro
  const VISIBLE = 22;    // hasta acá se ve pleno
  const BORDE = 40;      // acá ya desapareció
  const VELOCIDAD = 3;   // grados por segundo
  const FRENADA = 2500;  // ms para frenar o tomar velocidad
  const VUELTA = PASO * items.length;

  let giro = 0, paso = 1, meta = 1, antes = performance.now();
  grid.addEventListener("pointerenter", () => (meta = 0));
  grid.addEventListener("pointerleave", () => (meta = 1));

  const cuadro = (ahora) => {
    const ms = Math.min(ahora - antes, 100);
    antes = ahora;
    paso = meta > paso ? Math.min(meta, paso + ms / FRENADA) : Math.max(meta, paso - ms / FRENADA);
    giro = (giro + (ms / 1000) * VELOCIDAD * paso * paso * (3 - 2 * paso)) % VUELTA;
    if (ancho.matches) {
      items.forEach((li, i) => {
        const a = ((i * PASO + giro) % VUELTA) - VUELTA / 2; // negativo: abajo, positivo: arriba
        const rad = (a * Math.PI) / 180;
        const ver = Math.max(0, Math.min(1, (BORDE - Math.abs(a)) / (BORDE - VISIBLE)));
        li.style.translate = `calc(var(--u) * ${(-RADIO * Math.cos(rad)).toFixed(3)}) calc(var(--u) * ${(-RADIO * Math.sin(rad)).toFixed(3)})`;
        li.style.opacity = ver.toFixed(3);
        li.style.filter = ver < 1 ? `blur(${((1 - ver) * 8).toFixed(2)}px)` : "";
      });
    }
    requestAnimationFrame(cuadro);
  };

  // en pantallas angostas vuelven a las dos columnas quietas
  ancho.addEventListener("change", () => {
    if (!ancho.matches) items.forEach((li) => li.removeAttribute("style"));
  });
  grid.classList.add("arco");
  requestAnimationFrame(cuadro);
})();

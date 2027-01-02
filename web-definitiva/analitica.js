// Medición de DZ Reparaciones Agrícolas (hecha por Zócalo): Google Analytics 4 y Microsoft Clarity, solo si la persona acepta las cookies de análisis.
// Completar los dos códigos y publicar. Mientras estén vacíos no se carga nada y no se muestra el aviso.
(() => {
  const GA_ID = '';        // ej. 'G-XXXXXXXXXX'  (GA4 > Administrar > Flujos de datos > ID de medición)
  const CLARITY_ID = '';   // ej. 'abcd1234ef'     (Clarity > Configuración > ID del proyecto)
  if (!GA_ID && !CLARITY_ID) return;

  const KEY = 'dz_cookie_consent_v1';              // misma clave que nombra la política de cookies
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } };
  const guardar = (analisis) => { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, analisis, t: Date.now() })); } catch (e) {} };

  let cargado = false;
  const cargar = () => {
    if (cargado) return; cargado = true;
    if (GA_ID) {
      const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      gtag('js', new Date()); gtag('config', GA_ID);
    }
    if (CLARITY_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY_ID);
    }
  };

  // Eventos de conversión: clic al formulario de la auditoría y clic a WhatsApp (el formulario es de Google: se mide el clic)
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || !cargado) return;
    const h = a.getAttribute("href") || "";
    const wa = h.indexOf("wa.me/") > -1, tel = h.indexOf("tel:") === 0;
    if (!wa && !tel) return;
    const nombre = wa ? "click_whatsapp" : "click_telefono";
    const lugar = a.closest("footer") ? "pie" : a.closest("header") ? "cabecera" : a.classList.contains("wa-flotante") ? "flotante" : "cuerpo";
    if (window.gtag && GA_ID) gtag('event', nombre, { lugar, pagina: location.pathname });
    if (window.clarity && CLARITY_ID) { clarity('event', nombre); clarity('set', 'lugar', lugar); }
  }, true);

  // Aviso de cookies (abajo, chico, sin tapar los botones de la portada)
  const css = document.createElement('style');
  css.textContent = `
  .zd-ck{position:fixed;left:12px;right:12px;bottom:12px;z-index:9000;max-width:520px;margin:0 auto;padding:14px 16px;border-radius:16px;background:#fff;color:#050c24;border:1px solid rgba(5,12,36,.14);box-shadow:0 12px 40px rgba(5,12,36,.18);font:400 13.5px/1.45 system-ui,system-ui,sans-serif;opacity:0;transform:translateY(12px);transition:opacity .4s ease,transform .4s ease}
  .zd-ck.is-in{opacity:1;transform:none}
  .zd-ck p{margin:0 0 10px}.zd-ck a{color:#8a1c1c}
  .zd-ck__b{display:flex;gap:8px}
  .zd-ck button{flex:1;min-height:44px;border-radius:999px;font:500 14px system-ui,system-ui,sans-serif;cursor:pointer;border:1.5px solid #050c24;background:#fff;color:#050c24}
  .zd-ck button[data-ok]{background:#8a1c1c;border-color:#8a1c1c;color:#fff}
  .zd-ck button:focus-visible{outline:3px solid #7cc1ff;outline-offset:2px}
  @media (min-width:721px){.zd-ck{left:auto;right:20px;margin:0}}
  @media (prefers-reduced-motion:reduce){.zd-ck{transition:none}}`;
  document.head.appendChild(css);

  const mostrar = () => {
    if (document.querySelector('.zd-ck')) return;
    const d = document.createElement('div'); d.className = 'zd-ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = '<p>Usamos cookies de análisis (Google Analytics y Microsoft Clarity) para ver cómo se usa el sitio y mejorarlo. Solo si las aceptás.</p><div class="zd-ck__b"><button type="button" data-no>Rechazar</button><button type="button" data-ok>Aceptar</button></div>';
    d.querySelector('[data-ok]').onclick = () => { guardar(true); cargar(); cerrar(d); };
    d.querySelector('[data-no]').onclick = () => { guardar(false); cerrar(d); };
    document.body.appendChild(d); requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-in')));
  };
  const cerrar = (d) => { d.classList.remove('is-in'); setTimeout(() => d.remove(), 450); };

  const estado = leer();
  if (estado && estado.analisis === true) cargar();
  const esperar = () => {            // el aviso aparece cuando termina la pantalla de carga y la animación de entrada
    if (document.documentElement.classList.contains('cargando')) return setTimeout(esperar, 400);
    setTimeout(() => { if (!leer()) mostrar(); }, 2500);
  };
  if (!estado) esperar();

  // Enlace "Preferencias de cookies" en el pie para cambiar la decisión
  const nav = document.querySelector('.legal');
  if (nav) {
    const a = document.createElement('a'); a.href = '#'; a.textContent = 'Preferencias de cookies';
    a.addEventListener('click', (e) => { e.preventDefault(); try { localStorage.removeItem(KEY); } catch (x) {} mostrar(); });
    nav.appendChild(a);
  }
})();

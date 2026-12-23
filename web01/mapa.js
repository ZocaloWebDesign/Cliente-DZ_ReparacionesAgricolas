/* Mapa propio: MapLibre GL + teselas de OpenFreeMap (sin clave), pintado con los colores de la marca */
(() => {
  const caja = document.getElementById("mapa");
  if (!caja || !window.maplibregl) return;

  // UBICACIÓN [longitud, latitud]. Aproximada (centro del Parque Industrial): reemplazar por el punto exacto del taller
  const TALLER = [-62.1212, -31.4418];

  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const trigo = css("--c-gold");

  const iniciar = () => {
    const mapa = new maplibregl.Map({
      container: caja,
      style: "https://tiles.openfreemap.org/styles/dark",
      center: TALLER,
      zoom: 13.6,
      cooperativeGestures: true,   // la rueda del mouse sigue bajando la página
      attributionControl: { compact: true },
      locale: {
        "CooperativeGesturesHandler.WindowsHelpText": "Usá Ctrl + rueda para acercar el mapa",
        "CooperativeGesturesHandler.MacHelpText": "Usá ⌘ + rueda para acercar el mapa",
        "CooperativeGesturesHandler.MobileHelpText": "Usá dos dedos para mover el mapa"
      }
    });
    // en escritorio la tarjeta tapa el cuarto izquierdo: el taller se centra en la parte visible
    const encuadre = () => mapa.jumpTo({ center: TALLER, padding: { left: matchMedia("(min-width: 900px)").matches ? caja.clientWidth * .25 : 0 } });
    encuadre();
    mapa.on("resize", encuadre);

    mapa.on("style.load", () => {
      mapa.getStyle().layers.forEach(c => {
        const id = c.id;
        const pintar = (p, v) => mapa.setPaintProperty(id, p, v);
        if (c.type === "background") pintar("background-color", "#1b1b1b");
        else if (c.type === "fill") {
          if (/water/.test(id)) pintar("fill-color", "#0f1a22");
          else if (/building/.test(id)) pintar("fill-color", "#2e2e2e");
          else if (/park|wood|grass|landcover/.test(id)) pintar("fill-color", "#20241c");
        } else if (c.type === "line" && c["source-layer"] === "transportation") {
          if (/rail/.test(id)) pintar("line-color", "#444");
          else if (/motorway|trunk|primary|major/.test(id)) pintar("line-color", /casing/.test(id) ? "#1b1b1b" : trigo);
          else pintar("line-color", /casing/.test(id) ? "#1b1b1b" : "#4a4a4a");
        } else if (c.type === "symbol" && c.layout && c.layout["text-field"]) {
          pintar("text-color", "#d6d6d6");
          pintar("text-halo-color", "#101010");
        }
      });
    });

    const pin = document.createElement("div");
    pin.className = "pin";
    pin.innerHTML = "<span>Taller DZ</span><i></i>";
    new maplibregl.Marker({ element: pin, anchor: "bottom" }).setLngLat(TALLER).addTo(mapa);
    mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  };

  // se carga recién cuando el mapa está por aparecer
  new IntersectionObserver((e, obs) => {
    if (e[0].isIntersecting) { obs.disconnect(); iniciar(); }
  }, { rootMargin: "400px" }).observe(caja);
})();

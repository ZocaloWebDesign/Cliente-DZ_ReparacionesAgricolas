{
// Carrusel de casos
const galeria = document.querySelector(".galeria");
const flechas = document.querySelectorAll(".car2-ctrl button");
const pintar = () => {
  flechas[0].disabled = galeria.scrollLeft <= 2;
  flechas[1].disabled = galeria.scrollLeft >= galeria.scrollWidth - galeria.clientWidth - 2;
};
flechas.forEach(b => b.addEventListener("click", () => {
  const paso = galeria.firstElementChild.offsetWidth + parseFloat(getComputedStyle(galeria).columnGap);
  galeria.scrollBy({ left: paso * b.dataset.dir, behavior: "smooth" });
}));
galeria.addEventListener("scroll", pintar, { passive: true });
addEventListener("resize", pintar);
pintar();

// Encabezado transparente: letras blancas cuando pasa sobre una sección oscura
const cab = document.querySelector("header.cab");
const oscuras = document.querySelectorAll("#senales, #casos, footer.foot");
const tono = () => {
  const y = cab.offsetHeight / 2;
  const f = document.querySelector(".hero .foto").getBoundingClientRect();
  cab.classList.toggle("sobre-foto", f.top < -150 && f.bottom > y);
  cab.classList.toggle("sobre-oscuro", [...oscuras].some(s => {
    const r = s.getBoundingClientRect();
    return r.top <= y && r.bottom > y;
  }));
};
addEventListener("scroll", tono, { passive: true });
tono();
}

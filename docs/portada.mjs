export function mostrarFotosDestino(destino) {
  const fotos = [...destino.portada, ...destino.fotos];
  const nocturna = fotos.find(foto => foto.titulo === "La quinta de noche");
  const imagenNocturna = document.getElementById("reveal-photo");
  imagenNocturna.parentElement.hidden = !nocturna;
  if (nocturna) {
    imagenNocturna.src = nocturna.url;
    imagenNocturna.alt = nocturna.alt;
  } else {
    imagenNocturna.removeAttribute("src");
    imagenNocturna.alt = "";
  }

  const galeria = document.getElementById("venue-photos");
  const resto = fotos.filter(foto => foto !== nocturna);
  const tarjetas = resto.map((foto, indice) => {
    const figura = document.createElement("figure");
    const pie = document.createElement("figcaption");
    const numero = document.createElement("span");
    numero.className = "tour-number";
    numero.setAttribute("aria-hidden", "true");
    numero.textContent = String(indice + 1).padStart(2, "0");
    pie.append(numero, foto.titulo);

    const imagen = document.createElement("img");
    imagen.alt = foto.alt;
    imagen.loading = "lazy";
    imagen.decoding = "async";
    imagen.src = foto.url;
    if (foto.posicion) imagen.style.objectPosition = foto.posicion;

    const marco = document.createElement("button");
    marco.type = "button";
    marco.className = "photo-frame";
    marco.dataset.photoTitle = foto.titulo;
    marco.setAttribute("aria-label", "Ampliar imagen: " + foto.titulo);

    const icono = document.createElement("span");
    icono.className = "expand-icon";
    icono.setAttribute("aria-hidden", "true");
    icono.textContent = "↗";
    const plano = document.createElement("span");
    plano.className = "photo-plane";
    plano.append(imagen);
    marco.append(plano, icono);
    figura.append(marco, pie);
    return figura;
  });
  galeria.replaceChildren(...tarjetas);
  document.getElementById("photo-tour").hidden = !resto.length;
}

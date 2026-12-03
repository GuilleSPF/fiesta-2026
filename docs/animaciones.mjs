// All controls and photos work with their static styles when motion is disabled.
export function iniciarAnimaciones() {
  const gsap = window.gsap;
  if (!gsap) return;
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", (contexto) => {
    const portada = document.querySelector(".poster");
    const track = portada.parentElement;
    const viaje = document.querySelector("#salida");
    const asistencia = document.querySelector("#asistencia");
    const destino = document.querySelector("#destino");
    const defaults = { duration: 0.65, ease: "power3.out", clearProps: "transform,opacity" };
    const simbolo = portada.querySelector(".portal");
    document.documentElement.classList.add("scroll-story");
    const controlGiro = document.querySelector("#spin-toggle");
    const giro = gsap.to(".symbol-rotor", { rotation: 360, duration: 27, ease: "none", repeat: -1, paused: true });
    let pausado = false;
    let portadaEnVista = true;
    function actualizarGiro() {
      giro.paused(pausado || document.hidden || !portadaEnVista || simbolo.hidden || !!document.querySelector("dialog[open]"));
    }
    function alternarGiro() {
      pausado = !pausado;
      controlGiro.textContent = pausado ? "▶" : "Ⅱ";
      controlGiro.setAttribute("aria-label", pausado ? "Reanudar giro del símbolo" : "Pausar giro del símbolo");
      actualizarGiro();
    }
    controlGiro.hidden = simbolo.hidden;
    controlGiro.textContent = "Ⅱ";
    controlGiro.setAttribute("aria-label", "Pausar giro del símbolo");
    controlGiro.addEventListener("click", alternarGiro);
    const visibilidad = new IntersectionObserver(([entrada]) => {
      portadaEnVista = entrada.isIntersecting;
      actualizarGiro();
    });
    visibilidad.observe(portada);
    const dialogos = new MutationObserver(actualizarGiro);
    document.querySelectorAll("dialog").forEach(dialogo => dialogos.observe(dialogo, { attributes: true, attributeFilter: ["open"] }));
    document.addEventListener("visibilitychange", actualizarGiro);

    // Native scrolling controls these paused timelines in both directions.
    const entrada = gsap.timeline({ paused: true, defaults: { ease: "none" } })
      .fromTo(".party-cover", {
        clipPath: () => getComputedStyle(portada).getPropertyValue("--cover-start").trim(),
      }, {
        clipPath: () => getComputedStyle(portada).getPropertyValue("--cover-end").trim(),
        duration: 0.72, ease: "power2.inOut",
      }, 0)
      .fromTo(".party-cover img", { scale: 1 }, { scale: 1.15, duration: 0.8 }, 0.1)
      .fromTo(".symbol-zoom", { scale: 1, rotation: 0 }, { scale: 1.6, rotation: 90, duration: 0.73 }, 0.12)
      .fromTo(".invitation", { y: 0, opacity: 1 }, { y: -85, opacity: 0.12, duration: 0.54 }, 0.27);
    const llegada = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } })
      .fromTo(".ticket-art", { clipPath: "inset(12% 28% 10% 28% round 4rem)", y: 56 }, {
        clipPath: "inset(0% 0% 0% 0% round 1.55rem)", y: 0, duration: 0.86,
      }, 0)
      .from(".ticket-body > .kicker, .ticket-body > h2", { y: 35, duration: 0.65, stagger: 0.07 }, 0.08)
      .from(".stops article", { y: 36, opacity: 0.45, duration: 0.55, stagger: 0.12 }, 0.33);
    const pase = gsap.from(".pass-panel", {
      y: 30, duration: 1, ease: "none", paused: true,
    });
    const clamp = gsap.utils.clamp(0, 1);
    const pistaFotos = document.querySelector(".tour-track");
    const controlesFotos = document.querySelector("#tour-controls");
    const anterior = document.querySelector("#tour-prev");
    const siguiente = document.querySelector("#tour-next");
    const contador = document.querySelector("#tour-count");
    const pantallaAlta = matchMedia("(min-height: 31rem)");
    let escenas = [];
    let escenaActiva = -1;
    let cuadro = 0;
    function actualizar() {
      cuadro = 0;
      const alto = window.innerHeight;
      const altoPortada = portada.offsetHeight;
      const tramo = Math.max(track.offsetHeight - altoPortada, alto * 0.65);
      entrada.progress(clamp(-track.getBoundingClientRect().top / tramo));
      if (escenas.length) avanzarRecorrido();
      llegada.progress(clamp((alto - viaje.getBoundingClientRect().top) / (alto * 0.82)));
      pase.progress(clamp((alto - asistencia.getBoundingClientRect().top) / (alto * 0.6)));
    }
    function solicitarCuadro() {
      if (!cuadro) cuadro = requestAnimationFrame(actualizar);
    }
    actualizar();
    window.addEventListener("scroll", solicitarCuadro, { passive: true });
    function redimensionar() {
      entrada.invalidate();
      solicitarCuadro();
    }
    window.addEventListener("resize", redimensionar);

    // Delegation also covers the private photos inserted after confirmation.
    contexto.add("realzarMarco", (marco, activo) => {
      const opciones = { duration: activo ? 0.5 : 0.35, ease: "power3.out", overwrite: "auto" };
      gsap.to(marco, { ...opciones, y: activo ? -3 : 0, scale: activo ? 1.02 : 1 });
      gsap.to(marco.querySelector("img"), { ...opciones, scale: activo ? 1.13 : 1 });
      gsap.to(marco.querySelector(".expand-icon"), { ...opciones, rotation: activo ? 45 : 0 });
    });
    function estadoMarco(evento) {
      if (evento.pointerType === "touch") return;
      const marco = evento.target.closest?.(".photo-frame");
      if (!marco || (evento.relatedTarget instanceof Node && marco.contains(evento.relatedTarget))) return;
      const activo = evento.type === "pointerover" || evento.type === "focusin"
        || (evento.type === "focusout" ? marco.matches(":hover") : marco.matches(":focus-visible"));
      contexto.realzarMarco(marco, activo);
    }
    const eventosMarco = ["pointerover", "pointerout", "focusin", "focusout"];
    eventosMarco.forEach(tipo => document.addEventListener(tipo, estadoMarco));
    let fondoCarrete = null;
    let inclinacion = 0;
    let rumboPrevio = 0;
    const fotosCarrete = document.querySelector("#venue-photos");
    // The skew follows the scroll speed and relaxes back to zero.
    function suavizarCarrete() {
      inclinacion *= 0.88;
      gsap.set(fotosCarrete, { skewX: inclinacion });
    }
    function limpiarRecorrido() {
      gsap.ticker.remove(suavizarCarrete);
      for (const { escena } of escenas) {
        escena.inert = false;
        gsap.set([escena, escena.querySelector("img")], { clearProps: "all" });
      }
      gsap.set(fotosCarrete, { clearProps: "all" });
      fondoCarrete?.remove();
      fondoCarrete = null;
      escenas = [];
      escenaActiva = -1;
      pistaFotos.classList.remove("tour-motion");
      pistaFotos.style.removeProperty("--tour-steps");
      controlesFotos.hidden = true;
    }

    function avanzarRecorrido() {
      const { top, height } = pistaFotos.getBoundingClientRect();
      const alto = pistaFotos.firstElementChild.offsetHeight;
      const ultimo = escenas.length - 1;
      const avance = clamp(-top / Math.max(1, height - alto));
      const rumbo = avance * ultimo;
      const paso = escenas[1].escena.offsetLeft - escenas[0].escena.offsetLeft;
      inclinacion = gsap.utils.clamp(-9, 9, inclinacion + (rumbo - rumboPrevio) * 22);
      rumboPrevio = rumbo;
      gsap.set(fotosCarrete, { x: -rumbo * paso });
      if (fondoCarrete) gsap.set(fondoCarrete, { xPercent: -8 - avance * 34 });
      gsap.set(pistaFotos, { "--tour-progress": avance });
      escenas.forEach(({ escena }, indice) => {
        const d = gsap.utils.clamp(-1.6, 1.6, indice - rumbo);
        const lejos = Math.min(1, Math.abs(d));
        gsap.set(escena, {
          rotationY: d * -32, z: -lejos * 260, scale: 1 - lejos * 0.12,
          yPercent: lejos * (indice % 2 ? -6 : 6), "--dim": lejos * 0.7,
        });
        gsap.set(escena.querySelector("img"), { xPercent: d * -9 });
      });
      const activa = Math.round(rumbo);
      if (activa === escenaActiva) return;
      escenaActiva = activa;
      escenas.forEach(({ escena }, indice) => {
        if (indice !== activa && escena.contains(document.activeElement)) {
          siguiente.focus({ preventScroll: true });
        }
        escena.inert = indice !== activa;
        escena.classList.toggle("is-active", indice === activa);
      });
      contador.textContent = (activa + 1) + " / " + escenas.length;
      anterior.setAttribute("aria-disabled", String(activa === 0));
      siguiente.setAttribute("aria-disabled", String(activa === ultimo));
    }

    function elegirEscena(paso) {
      const indice = escenaActiva + paso;
      if (indice < 0 || indice >= escenas.length) return;
      const { top, height } = pistaFotos.getBoundingClientRect();
      const distancia = height - pistaFotos.firstElementChild.offsetHeight;
      window.scrollTo({
        top: window.scrollY + top + distancia * indice / (escenas.length - 1),
        behavior: "smooth",
      });
    }
    const retroceder = () => elegirEscena(-1);
    const avanzar = () => elegirEscena(1);
    anterior.addEventListener("click", retroceder);
    siguiente.addEventListener("click", avanzar);

    contexto.add("prepararRecorrido", () => {
      limpiarRecorrido();
      const tarjetas = [...destino.querySelectorAll("#venue-photos > figure")];
      if (!pantallaAlta.matches || tarjetas.length < 2) return;
      pistaFotos.style.setProperty("--tour-steps", tarjetas.length - 1);
      pistaFotos.classList.add("tour-motion");
      controlesFotos.hidden = false;
      const nombre = document.querySelector("#gallery-title");
      fondoCarrete = document.createElement("p");
      fondoCarrete.className = "tour-backdrop";
      fondoCarrete.setAttribute("aria-hidden", "true");
      fondoCarrete.textContent = (nombre.getAttribute("aria-label") || nombre.textContent) + " ✦";
      fotosCarrete.before(fondoCarrete);
      escenas = tarjetas.map(escena => ({ escena }));
      rumboPrevio = 0;
      gsap.ticker.add(suavizarCarrete);
      avanzarRecorrido();
    });
    if (!destino.hidden) contexto.prepararRecorrido();
    pantallaAlta.addEventListener("change", contexto.prepararRecorrido);
    contexto.add("mostrarFoto", ({ detail: direccion }) => {
      gsap.fromTo("#full-photo", { x: direccion * 16, opacity: 0.5 }, {
        x: 0, opacity: 1, duration: 0.32, ease: "power2.out",
        clearProps: "transform,opacity", overwrite: true,
      });
    });
    contexto.add("mostrarPremio", () => {
      gsap.fromTo("#award-art", { rotation: -12, scale: 0.86 }, {
        rotation: 0, scale: 1, ease: "back.out(1.4)", duration: 0.5,
        clearProps: "transform", overwrite: true,
      });
      gsap.from("#people .person", { ...defaults, y: 12, opacity: 0.6,
        duration: 0.3, stagger: { amount: 0.16 }, overwrite: true });
    });
    document.addEventListener("destino-revelado", contexto.prepararRecorrido);
    document.addEventListener("premio-visible", contexto.mostrarPremio);
    document.addEventListener("foto-ampliada", contexto.mostrarFoto);

    return () => {
      limpiarRecorrido();
      pantallaAlta.removeEventListener("change", contexto.prepararRecorrido);
      anterior.removeEventListener("click", retroceder);
      siguiente.removeEventListener("click", avanzar);
      visibilidad.disconnect();
      dialogos.disconnect();
      controlGiro.hidden = true;
      controlGiro.removeEventListener("click", alternarGiro);
      document.removeEventListener("visibilitychange", actualizarGiro);
      eventosMarco.forEach(tipo => document.removeEventListener(tipo, estadoMarco));
      window.removeEventListener("scroll", solicitarCuadro);
      window.removeEventListener("resize", redimensionar);
      cancelAnimationFrame(cuadro);
      document.documentElement.classList.remove("scroll-story");
      document.removeEventListener("destino-revelado", contexto.prepararRecorrido);
      document.removeEventListener("premio-visible", contexto.mostrarPremio);
      document.removeEventListener("foto-ampliada", contexto.mostrarFoto);
    };
  });
}

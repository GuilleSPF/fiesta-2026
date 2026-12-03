// Decorative GSAP effects. Everything here is aria-hidden or keeps an aria-label,
// and nothing runs when the visitor prefers reduced motion.

// Wraps every character of an element in spans and keeps the text readable for assistive tech.
function partirLetras(elemento) {
  if (!elemento || elemento.dataset.partido) return [];
  elemento.dataset.partido = "1";
  elemento.setAttribute("aria-label", elemento.textContent.replace(/\s+/g, " ").trim());
  const letras = [];
  const recorrer = (nodo) => {
    for (const hijo of [...nodo.childNodes]) {
      if (hijo.nodeType === Node.TEXT_NODE) {
        const fragmento = document.createDocumentFragment();
        for (const palabra of hijo.textContent.split(/(\s+)/)) {
          if (!palabra) continue;
          if (/^\s+$/.test(palabra)) {
            fragmento.append(" ");
            continue;
          }
          const envoltura = document.createElement("span");
          envoltura.className = "word";
          envoltura.setAttribute("aria-hidden", "true");
          for (const caracter of palabra) {
            const letra = document.createElement("span");
            letra.className = "char";
            letra.textContent = caracter;
            envoltura.append(letra);
            letras.push(letra);
          }
          fragmento.append(envoltura);
        }
        hijo.replaceWith(fragmento);
      } else if (hijo.nodeType === Node.ELEMENT_NODE) {
        recorrer(hijo);
      }
    }
  };
  recorrer(elemento);
  return letras;
}

function crearEn(padre, html, antesDe = null) {
  const plantilla = document.createElement("template");
  plantilla.innerHTML = html.trim();
  const nodo = plantilla.content.firstElementChild;
  padre.insertBefore(nodo, antesDe);
  return nodo;
}

export function iniciarEfectos() {
  const gsap = window.gsap;
  if (!gsap) return;
  const media = gsap.matchMedia();

  media.add("(prefers-reduced-motion: no-preference)", (contexto) => {
    const limpiezas = [];
    const escuchar = (objetivo, tipo, fn, opciones) => {
      objetivo.addEventListener(tipo, fn, opciones);
      limpiezas.push(() => objetivo.removeEventListener(tipo, fn, opciones));
    };
    const puntero = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const portada = document.querySelector(".poster");
    const clamp = gsap.utils.clamp(0, 1);

    // 0. Opening curtain: spinning symbol, year counter, then the screen splits open.
    // The opening only makes sense at the top of the cover, unless a link points elsewhere.
    if (!location.hash) {
      history.scrollRestoration = "manual";
      scrollTo(0, 0);
    }
    const telon = crearEn(document.body, `
      <div class="loader" aria-hidden="true">
        <div class="loader-panel top"></div><div class="loader-panel bottom"></div>
        <div class="loader-core">
          <img src="./assets/sympatheia-simbolo.svg" alt="" width="208" height="208" />
          <span class="loader-year">0000</span>
          <span class="loader-line"></span>
        </div>
      </div>`);
    const anio = telon.querySelector(".loader-year");
    const contador = { valor: 0 };
    const apertura = gsap.timeline({ onComplete: () => telon.remove() })
      .from(telon.querySelector("img"), { scale: 0, rotation: -270, duration: 0.9, ease: "back.out(1.7)" })
      .to(telon.querySelector("img"), { rotation: "+=360", duration: 1.6, ease: "power2.inOut" }, 0.5)
      .from(anio, { yPercent: 60, opacity: 0, duration: 0.5, ease: "power3.out" }, 0.25)
      .to(contador, { valor: 2026, duration: 1.15, ease: "power3.out",
        onUpdate: () => { anio.textContent = String(Math.round(contador.valor)).padStart(4, "0"); } }, 0.3)
      .from(telon.querySelector(".loader-line"), { scaleX: 0, duration: 1.15, ease: "power3.out" }, 0.3)
      .to(telon.querySelector(".loader-core"), { scale: 1.25, opacity: 0, filter: "blur(12px)", duration: 0.5, ease: "power2.in" }, 1.65)
      .to(telon.querySelector(".top"), { yPercent: -100, duration: 1.05, ease: "expo.inOut" }, 1.85)
      .to(telon.querySelector(".bottom"), { yPercent: 100, duration: 1.05, ease: "expo.inOut" }, 1.85)
      .call(() => window.dispatchEvent(new Event("telon-abierto")), null, 2.2);
    const acelerar = () => apertura.timeScale(4);
    telon.addEventListener("click", acelerar);
    escuchar(document, "keydown", acelerar, { once: true });
    limpiezas.push(() => { apertura.progress(1); telon.remove(); });
    const inicio = 2.05;

    // 1. Title: 3D character cascade, timed with the opening.
    const titulo = document.querySelector("#titulo");
    const letras = partirLetras(titulo);
    apertura
      .from(".party-cover", { scale: 1.35, duration: 2.2, ease: "expo.out", clearProps: "transform" }, inicio - 0.2)
      .from(".dateline", { y: 24, opacity: 0, letterSpacing: ".45em", duration: 1, ease: "power3.out" }, inicio)
      .from(letras, {
        yPercent: 115, rotationX: -95, opacity: 0, filter: "blur(10px)",
        transformOrigin: "50% 100% -40px",
        duration: 1.05, ease: "expo.out", stagger: { each: 0.045, from: "start" },
        clearProps: "filter",
      }, inicio + 0.1)
      .from(".invitation .btn:not([hidden])", { y: 28, opacity: 0, scale: 0.9, duration: 0.8, ease: "back.out(2)" }, inicio + 0.8)
      .from(".scroll-cue", { opacity: 0, x: -20, duration: 0.6 }, inicio + 0.9)
      .from(".portal", { scale: 0, rotation: -120, duration: 1.1, ease: "back.out(1.6)" }, inicio + 0.5)
      .from(".mast", { y: -30, opacity: 0, duration: 0.7, ease: "power3.out" }, inicio + 0.3);
    // The word "año." keeps a soft golden breathing glow.
    gsap.to("#titulo em .char", {
      textShadow: "0 0 28px rgba(255, 198, 140, .55)",
      duration: 1.6, ease: "sine.inOut", yoyo: true, repeat: -1,
      stagger: { each: 0.08, repeat: -1, yoyo: true }, delay: 4,
    });

    // 2. Floating golden sparks over the cover.
    const capa = crearEn(portada, '<div class="sparks" aria-hidden="true"></div>', portada.querySelector(".poster-inner"));
    const colores = ["#ffd27a", "#e4ed50", "#ff9c7a", "#fff1c9", "#cfc3ff"];
    for (let i = 0; i < 26; i++) {
      const chispa = document.createElement("i");
      chispa.style.setProperty("--c", colores[i % colores.length]);
      capa.append(chispa);
      const tam = gsap.utils.random(3, 9);
      gsap.set(chispa, {
        width: tam, height: tam,
        left: gsap.utils.random(2, 98) + "%", top: gsap.utils.random(5, 95) + "%",
        opacity: 0,
      });
      gsap.to(chispa, {
        y: gsap.utils.random(-140, -40), x: gsap.utils.random(-40, 40),
        duration: gsap.utils.random(4, 9), ease: "sine.inOut",
        repeat: -1, yoyo: true, delay: gsap.utils.random(0, 3),
      });
      gsap.to(chispa, {
        opacity: gsap.utils.random(0.35, 0.95), scale: gsap.utils.random(0.6, 1.6),
        duration: gsap.utils.random(1, 2.6), ease: "sine.inOut",
        repeat: -1, yoyo: true, delay: gsap.utils.random(0.5, 3),
      });
    }

    // 3. Pointer parallax on the cover photo and sparks.
    if (puntero) {
      const imagen = portada.querySelector(".party-cover img");
      const mover = [
        [imagen, 22], [capa, -34], [portada.querySelector(".invitation"), -10],
      ].map(([el, fuerza]) => ({
        x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3.out" }),
        fuerza,
      }));
      escuchar(portada, "pointermove", (e) => {
        const dx = e.clientX / innerWidth - 0.5;
        const dy = e.clientY / innerHeight - 0.5;
        for (const m of mover) { m.x(dx * m.fuerza); m.y(dy * m.fuerza); }
      });
      escuchar(portada, "pointerleave", () => {
        for (const m of mover) { m.x(0); m.y(0); }
      });
    }

    // 4. Magnetic buttons (the shine sweep lives in CSS).
    if (puntero) {
      document.querySelectorAll(".invitation .btn, .pass-section .btn").forEach((boton) => {
        const x = gsap.quickTo(boton, "x", { duration: 0.5, ease: "power3.out" });
        const y = gsap.quickTo(boton, "y", { duration: 0.5, ease: "power3.out" });
        escuchar(boton, "pointermove", (e) => {
          const r = boton.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.28);
          y((e.clientY - r.top - r.height / 2) * 0.4);
        });
        escuchar(boton, "pointerleave", () => {
          gsap.to(boton, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, .35)", overwrite: true });
        });
      });
    }

    // 5. Marquee ribbon between the cover and the trip, sped up by scrolling.
    const pista = document.querySelector(".intro-track");
    const frase = "19 · 12 · 2026 ✦ Fiesta de fin de año ✦ Vamos en bus ✦ Destino sorpresa ✦ ";
    const cinta = crearEn(pista.parentElement, `<div class="ribbon" aria-hidden="true"><div class="ribbon-row"><span>${frase.repeat(3)}</span><span>${frase.repeat(3)}</span></div></div>`, pista.nextElementSibling);
    const fila = cinta.firstElementChild;
    const bucle = gsap.to(fila, { xPercent: -50, duration: 38, ease: "none", repeat: -1 });
    gsap.set(cinta, { rotation: -2 });
    let ultimoScroll = scrollY;
    let empuje = 0;
    const velocidad = () => {
      const delta = scrollY - ultimoScroll;
      ultimoScroll = scrollY;
      empuje = gsap.utils.clamp(-6, 6, empuje * 0.9 + delta * 0.06);
      bucle.timeScale(1 + Math.abs(empuje) * 1.4);
      gsap.set(cinta, { skewX: -empuje * 1.2 });
    };
    gsap.ticker.add(velocidad);
    limpiezas.push(() => gsap.ticker.remove(velocidad));

    // 6. Road drawn with the scroll and the bus driving along it.
    const paradas = document.querySelector(".stops");
    const camino = crearEn(paradas.parentElement, `
      <div class="road" aria-hidden="true">
        <svg viewBox="0 0 600 40" preserveAspectRatio="none"><path class="road-base" d="M4 20 C150 -4 260 44 400 18 S560 14 596 20"/><path class="road-line" d="M4 20 C150 -4 260 44 400 18 S560 14 596 20"/></svg>
        <span class="road-dot start"></span><span class="road-dot end"></span>
        <span class="bus">🚌</span>
      </div>`, paradas);
    const trazo = camino.querySelector(".road-line");
    const largo = trazo.getTotalLength();
    gsap.set(trazo, { strokeDasharray: largo, strokeDashoffset: largo });
    const bus = camino.querySelector(".bus");
    const viajeBus = gsap.timeline({ paused: true, defaults: { ease: "none" } })
      .to(trazo, { strokeDashoffset: 0, duration: 1 }, 0)
      .fromTo(bus, { left: "0%" }, { left: "100%", duration: 1 }, 0)
      .to(bus, { y: -5, duration: 0.08, yoyo: true, repeat: 11, ease: "sine.inOut" }, 0)
      .to(camino.querySelector(".end"), { scale: 1.6, backgroundColor: "#ff8062", duration: 0.08 }, 0.94);
    const viaje = document.querySelector("#salida");
    let cuadro = 0;
    const alScroll = () => {
      cuadro = 0;
      const alto = innerHeight;
      viajeBus.progress(clamp((alto * 0.85 - camino.getBoundingClientRect().top) / (alto * 0.55)));
      revisarRayos();
    };
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(alScroll); };
    escuchar(window, "scroll", pedir, { passive: true });
    escuchar(window, "resize", pedir);

    // 7. Countdown digits bounce when they change.
    const reloj = new MutationObserver((cambios) => {
      for (const cambio of cambios) {
        const b = cambio.target.nodeType === 1 ? cambio.target : cambio.target.parentElement;
        if (!b || b.tagName !== "B") continue;
        gsap.fromTo(b, { yPercent: -45, opacity: 0.2, scale: 1.2, color: "#ff8062" },
          { yPercent: 0, opacity: 1, scale: 1, color: "inherit", duration: 0.55, ease: "back.out(3)", overwrite: true });
      }
    });
    reloj.observe(document.querySelector("#clock"), { childList: true, subtree: true, characterData: true });
    limpiezas.push(() => reloj.disconnect());

    // 8. Light rays and a floating disco ball in the "¿Te sumás?" section.
    const arte = document.querySelector(".pass-art");
    const escenario = document.createElement("div");
    escenario.className = "disco-stage";
    escenario.setAttribute("aria-hidden", "true");
    arte.replaceWith(escenario);
    escenario.append(arte);
    const rayos = crearEn(escenario, '<div class="rays"></div>', arte);
    gsap.to(rayos, { rotation: 360, duration: 24, ease: "none", repeat: -1 });
    gsap.to(arte, { y: -14, rotation: 4, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
    const letrasPase = partirLetras(document.querySelector("#pass-heading"));
    const entradaPase = gsap.timeline({ paused: true })
      .from(escenario, { scale: 0.4, rotation: -30, opacity: 0, duration: 1.1, ease: "back.out(1.6)" })
      .from(letrasPase, { y: 60, rotation: () => gsap.utils.random(-25, 25), opacity: 0, duration: 0.8, ease: "back.out(2.2)", stagger: 0.035 }, 0.25)
      .from(".pass-info p, .pass-info .btn", { y: 24, opacity: 0, duration: 0.6, stagger: 0.1, clearProps: "opacity" }, 0.6);
    let paseVisto = false;
    function revisarRayos() {
      if (paseVisto) return;
      const caja = escenario.getBoundingClientRect();
      if (caja.top < innerHeight * 0.8) {
        paseVisto = true;
        entradaPase.play();
      }
    }
    alScroll();

    // 9. Destination reveal: circular wipe and flying title letters.
    contexto.add("revelarDestino", () => {
      const letrasDestino = partirLetras(document.querySelector("#gallery-title"));
      gsap.timeline({ delay: 0.25 })
        .fromTo(".destination-photo", { clipPath: "circle(0% at 50% 60%)" },
          { clipPath: "circle(150% at 50% 60%)", duration: 1.8, ease: "expo.inOut", clearProps: "clipPath" }, 0)
        .from("#reveal-photo", { scale: 1.35, duration: 2.4, ease: "power3.out", clearProps: "transform" }, 0)
        .from(".destination-heading .kicker", { y: 30, opacity: 0, scale: 0.8, duration: 0.7, ease: "back.out(2)" }, 0.8)
        .from(letrasDestino, {
          y: () => gsap.utils.random(-200, 200), x: () => gsap.utils.random(-150, 150),
          rotation: () => gsap.utils.random(-180, 180), scale: 0, opacity: 0,
          duration: 1.2, ease: "expo.out", stagger: { each: 0.04, from: "random" },
        }, 0.9)
        .from("#gallery-area", { y: 20, opacity: 0, duration: 0.6 }, 1.6)
        .from("#vote-hint:not([hidden])", { y: 30, scale: 0.85, opacity: 0, duration: 0.8, ease: "back.out(2)", clearProps: "transform,opacity" }, 2);
    });
    escuchar(document, "destino-revelado", contexto.revelarDestino);

    limpiezas.push(() => { capa.remove(); cinta.remove(); camino.remove(); cancelAnimationFrame(cuadro); });
    return () => limpiezas.forEach((fn) => fn());
  });
}

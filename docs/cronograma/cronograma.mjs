import { burst } from "../confeti.mjs";

// Times are Paraguay time (UTC-3).
const DIA = "2026-12-19";
const hora = (hhmm) => Date.parse(`${DIA}T${hhmm}:00-03:00`);
const FIN = hora("22:30");

const momentos = [
  { h: "09:45", t: "Salida del bus", d: "Plaza Libertad, Villarrica. A más tardar a esta hora.", i: "🚌", tipo: "bus" },
  { h: "10:00", t: "Llegada y bienvenida", d: "Arranca el día.", i: "👋" },
  { h: "10:30", t: "Sesión de fotos y tereré rupa", d: "Algo rico para empezar mientras pasan por la cámara.", i: "📸" },
  { h: "11:00", t: "Tereré, fotos e integración", d: "Ronda de tereré y a conocerse más.", i: "🧉" },
  { h: "12:30", t: "Fin de la sesión de fotos", d: "Última oportunidad para salir lindo.", i: "🎞️" },
  { h: "13:00", t: "Almuerzo", d: "A la mesa.", i: "🍖" },
  { h: "14:00", t: "Sobremesa, música y descanso", d: "Siesta permitida.", i: "🎶" },
  { h: "15:00", t: "Juegos, piscina y fútbol", d: "Traé la malla y los botines.", i: "⚽" },
  { h: "17:00", t: "Continuación de las actividades", d: "Seguimos con todo.", i: "🏐" },
  { h: "18:00", t: "Baño y cambio de ropa", d: "Ponete la ropa de la noche.", i: "🚿" },
  { h: "19:00", t: "Música y momento de integración", d: "Empieza la noche.", i: "🎉" },
  { h: "19:30", t: "Premiación: 29 categorías divertidas", d: "Los premios del equipo, todo en joda. Tocá para festejar.", i: "🏆", tipo: "premio" },
  { h: "20:45", t: "Foto grupal", d: "Todos juntos, nadie se esconde.", i: "📷" },
  { h: "21:00", t: "Cena", d: "La última comida del año juntos.", i: "🍽️" },
  { h: "22:00", t: "Entrega de regalos y palabras de cierre", d: "Momento emotivo.", i: "🎁", tipo: "regalo" },
  { h: "22:30", t: "Finalización del evento", d: "Gracias por un gran año.", i: "🌙" },
];

const mochila = [
  ["piscina", "🩱", "Ropa para la piscina"],
  ["deporte", "👟", "Ropa deportiva (si vas a jugar)"],
  ["noche", "👕", "Ropa para la noche"],
  ["vasos", "🥤", "Tus propios vasos"],
  ["protector", "🧴", "Protector solar"],
  ["resaca", "💊", "Kit anti resaca"],
];

const $ = (id) => document.getElementById(id);
const gsap = window.gsap;
const movimiento = !matchMedia("(prefers-reduced-motion: reduce)").matches && gsap;

// ---------- Timeline ----------
const lista = $("eventos");
const tarjetas = momentos.map((m, n) => {
  const item = document.createElement("li");
  item.className = "evento" + (m.tipo ? " " + m.tipo : "") + (n % 2 ? " derecha" : "");
  item.dataset.indice = n;
  const nodo = document.createElement(m.tipo === "premio" ? "button" : "div");
  nodo.className = "tarjeta";
  if (m.tipo === "premio") {
    nodo.type = "button";
    nodo.setAttribute("aria-label", `${m.h}, ${m.t}. Tocá para festejar`);
  }
  const marca = document.createElement("span");
  marca.className = "punto";
  marca.setAttribute("aria-hidden", "true");
  const icono = document.createElement("span");
  icono.className = "icono";
  icono.setAttribute("aria-hidden", "true");
  icono.textContent = m.i;
  const textos = document.createElement("div");
  const tiempo = document.createElement("time");
  tiempo.dateTime = `${DIA}T${m.h}-03:00`;
  tiempo.textContent = m.h;
  const titulo = document.createElement("h3");
  titulo.textContent = m.t;
  const detalle = document.createElement("p");
  detalle.textContent = m.d;
  const ahora = document.createElement("span");
  ahora.className = "insignia";
  ahora.textContent = "Ahora";
  ahora.hidden = true;
  textos.append(tiempo, titulo, detalle);
  nodo.append(icono, textos, ahora);
  item.append(marca, nodo);
  lista.append(item);
  return item;
});

// ---------- Now / next ----------
function formato(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(s / 86400);
  const h = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const seg = String(s % 60).padStart(2, "0");
  return d > 0 ? `${d} ${d === 1 ? "día" : "días"} ${h}:${m}:${seg}` : `${h}:${m}:${seg}`;
}
let actual = -1;
function actualizarEstado() {
  const ahora = Date.now();
  const inicio = hora(momentos[0].h);
  let nuevo = -1;
  if (ahora < inicio) {
    $("estado-etiqueta").textContent = "Falta para que salga el bus";
    $("estado-valor").textContent = formato(inicio - ahora);
    $("estado-extra").textContent = "Sábado 09:45 · Plaza Libertad, Villarrica";
  } else if (ahora >= FIN) {
    $("estado-etiqueta").textContent = "La fiesta terminó";
    $("estado-valor").textContent = "¡Gracias por venir! 💛";
    $("estado-extra").textContent = "Nos vemos el año que viene.";
  } else {
    nuevo = momentos.findLastIndex((m) => hora(m.h) <= ahora);
    const siguiente = momentos[nuevo + 1];
    $("estado-etiqueta").textContent = "Ahora";
    $("estado-valor").textContent = `${momentos[nuevo].i} ${momentos[nuevo].t}`;
    $("estado-extra").textContent = siguiente
      ? `Después: ${siguiente.t} en ${formato(hora(siguiente.h) - ahora)}`
      : `Termina en ${formato(FIN - ahora)}`;
  }
  if (nuevo !== actual) {
    actual = nuevo;
    tarjetas.forEach((t, n) => {
      t.classList.toggle("pasado", nuevo >= 0 && n < nuevo);
      t.classList.toggle("en-curso", n === nuevo);
      t.querySelector(".insignia").hidden = n !== nuevo;
    });
    $("ir-ahora").hidden = nuevo < 0;
  }
}
actualizarEstado();
setInterval(actualizarEstado, 1000);
$("ir-ahora").addEventListener("click", () => {
  tarjetas[actual]?.scrollIntoView({ behavior: movimiento ? "smooth" : "instant", block: "center" });
});

// ---------- Calendar (.ics) ----------
$("calendario").addEventListener("click", () => {
  const utc = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const programa = momentos.map((m) => `${m.h} ${m.t}`).join("\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fiesta 2026//Cronograma//ES", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:fiesta-fin-de-anio-2026@cronograma",
    `DTSTAMP:${utc(Date.now())}`,
    `DTSTART:${utc(hora("09:45"))}`,
    `DTEND:${utc(FIN)}`,
    "SUMMARY:Fiesta de fin de año 🎉",
    "LOCATION:Salida: Plaza Libertad\\, Villarrica",
    `DESCRIPTION:El bus sale a más tardar 09:45.\\n\\n${programa}\\n\\nLlevar: ropa para la piscina\\, ropa deportiva\\, ropa para la noche\\, tus propios vasos\\, protector solar y kit anti resaca.`,
    "BEGIN:VALARM", "TRIGGER:-PT12H", "ACTION:DISPLAY", "DESCRIPTION:Mañana es la fiesta: preparar la mochila", "END:VALARM",
    "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:El bus sale a las 09:45", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  enlace.download = "fiesta-fin-de-anio-2026.ics";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 2000);
});

// ---------- Backpack checklist ----------
const CLAVE = "fiesta-mochila-2026";
let marcado = {};
try { marcado = JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch { /* starts empty */ }
const checklist = $("checklist");
for (const [id, icono, texto] of mochila) {
  const item = document.createElement("li");
  const etiqueta = document.createElement("label");
  const caja = document.createElement("input");
  caja.type = "checkbox";
  caja.id = "llevar-" + id;
  caja.checked = !!marcado[id];
  const marcaVisual = document.createElement("span");
  marcaVisual.className = "caja";
  marcaVisual.setAttribute("aria-hidden", "true");
  const simbolo = document.createElement("span");
  simbolo.className = "emoji";
  simbolo.setAttribute("aria-hidden", "true");
  simbolo.textContent = icono;
  const nombre = document.createElement("span");
  nombre.className = "texto";
  nombre.textContent = texto;
  etiqueta.append(caja, marcaVisual, simbolo, nombre);
  item.append(etiqueta);
  checklist.append(item);
  caja.addEventListener("change", () => {
    marcado[id] = caja.checked;
    try { localStorage.setItem(CLAVE, JSON.stringify(marcado)); } catch { /* still works this visit */ }
    if (movimiento && caja.checked) {
      gsap.fromTo(simbolo, { scale: 0.4, rotation: -30 }, { scale: 1, rotation: 0, duration: 0.6, ease: "back.out(3)" });
      gsap.fromTo(etiqueta, { x: -6 }, { x: 0, duration: 0.5, ease: "elastic.out(1, .4)" });
    }
    progreso(true);
  });
}
function progreso(celebrar = false) {
  const hechos = mochila.filter(([id]) => marcado[id]).length;
  const total = mochila.length;
  const barra = $("progreso-barra");
  if (movimiento) gsap.to(barra, { scaleX: hechos / total, duration: 0.6, ease: "power3.out" });
  else barra.style.transform = `scaleX(${hechos / total})`;
  $("progreso-texto").textContent = hechos === total
    ? "¡Mochila lista! Nos vemos el sábado 🎉"
    : `${hechos} de ${total} listos`;
  $("mochila").classList.toggle("completa", hechos === total);
  if (celebrar && hechos === total) burst();
}
progreso();

// ---------- Trophy ----------
const premio = lista.querySelector(".premio .tarjeta");
premio.addEventListener("click", () => {
  burst();
  if (movimiento) {
    gsap.fromTo(premio.querySelector(".icono"),
      { rotation: -25, scale: 1.6 }, { rotation: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, .3)" });
  }
});

// ---------- Motion ----------
if (movimiento) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("con-movimiento");

    // Cover: title letters, state panel and buttons.
    const titulo = $("titulo");
    titulo.setAttribute("aria-label", titulo.textContent.replace(/\s+/g, " ").trim());
    const letras = [];
    titulo.querySelectorAll(".linea, em").forEach((parte) => {
      const texto = parte.textContent;
      parte.textContent = "";
      for (const palabra of texto.split(" ")) {
        if (!palabra) continue;
        const caja = document.createElement("span");
        caja.className = "palabra";
        caja.setAttribute("aria-hidden", "true");
        for (const c of palabra) {
          const letra = document.createElement("span");
          letra.className = "letra";
          letra.textContent = c;
          caja.append(letra);
          letras.push(letra);
        }
        parte.append(caja, " ");
      }
    });
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".cabecera", { y: -30, opacity: 0, duration: 0.8 })
      .from(".fecha", { y: 20, opacity: 0, letterSpacing: ".5em", duration: 1 }, 0.1)
      .from(letras, { yPercent: 120, rotationX: -90, opacity: 0, duration: 1, stagger: 0.035 }, 0.2)
      .from(".estado", { y: 40, opacity: 0, scale: 0.95, duration: 0.9 }, 0.7)
      .from(".botones > *:not([hidden]), .pista", { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, 0.9);

    // Stars for the night sky.
    const estrellas = $("estrellas");
    for (let n = 0; n < 60; n++) {
      const e = document.createElement("i");
      e.style.left = Math.random() * 100 + "%";
      e.style.top = Math.random() * 70 + "%";
      e.style.setProperty("--t", (1 + Math.random() * 2.5).toFixed(1));
      estrellas.append(e);
    }

    // The sky goes from morning to night as the timeline scrolls by.
    const cielo = gsap.timeline({ paused: true, defaults: { ease: "none", duration: 1 } })
      .fromTo(document.body,
        { "--cielo-a": "#ffd98a", "--cielo-b": "#ff9f6e", "--cielo-c": "#7a3b6e" },
        { "--cielo-a": "#ffb35c", "--cielo-b": "#ff7a59", "--cielo-c": "#5b2a63" })
      .to(document.body, { "--cielo-a": "#f0634f", "--cielo-b": "#a8336a", "--cielo-c": "#3a1d4f" })
      .to(document.body, { "--cielo-a": "#3a2463", "--cielo-b": "#251643", "--cielo-c": "#120a22" })
      .fromTo("#astro", { xPercent: -40, y: "62vh" }, { xPercent: 0, y: "6vh", duration: 1.4, ease: "sine.out" }, 0)
      .to("#astro", { xPercent: 40, y: "64vh", duration: 1.3, ease: "sine.in" }, 1.4)
      .to("#astro .sol", { opacity: 0, scale: 0.6, duration: 0.25 }, 2.55)
      .fromTo("#astro .luna", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.3 }, 2.6)
      .to("#astro", { y: "12vh", duration: 0.3, ease: "power2.out" }, 2.7)
      .fromTo("#estrellas", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 2.55);
    const avanceCielo = { p: 0 };
    const minutosDe = (n) => {
      const [h, m] = momentos[n].h.split(":").map(Number);
      return h * 60 + m;
    };
    // 09:45 morning, 13:00 midday, 18:30 sunset, 20:00 dusk, 22:30 night.
    const cieloSegunHora = (min) => {
      const puntos = [[585, 0], [780, 0.33], [1110, 0.62], [1200, 0.86], [1350, 1]];
      if (min <= puntos[0][0]) return 0;
      for (let n = 1; n < puntos.length; n++) {
        const [m1, p1] = puntos[n];
        const [m0, p0] = puntos[n - 1];
        if (min <= m1) return p0 + ((min - m0) / (m1 - m0)) * (p1 - p0);
      }
      return 1;
    };

    // Cards enter once, alternating sides.
    tarjetas.forEach((t) => gsap.set(t.querySelector(".tarjeta"), { opacity: 0, x: t.classList.contains("derecha") ? 60 : -60, rotation: t.classList.contains("derecha") ? 3 : -3 }));
    const entrada = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        entrada.unobserve(e.target);
        const tarjeta = e.target.querySelector(".tarjeta");
        gsap.to(tarjeta, { opacity: 1, x: 0, rotation: 0, duration: 0.9, ease: "expo.out" });
        gsap.from(e.target.querySelector(".punto"), { scale: 0, duration: 0.6, ease: "back.out(3)", delay: 0.1 });
        gsap.from(tarjeta.querySelector(".icono"), { scale: 0, rotation: -90, duration: 0.8, ease: "back.out(2.5)", delay: 0.15 });
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    tarjetas.forEach((t) => entrada.observe(t));

    // Gentle tilt on pointer devices.
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      for (const t of tarjetas) {
        const tarjeta = t.querySelector(".tarjeta");
        const rx = gsap.quickTo(tarjeta, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(tarjeta, "rotationY", { duration: 0.5, ease: "power3.out" });
        tarjeta.addEventListener("pointermove", (e) => {
          const r = tarjeta.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
        });
        tarjeta.addEventListener("pointerleave", () => { rx(0); ry(0); });
      }
    }

    // Scroll: fills the rail, moves the sky, and highlights the card in the middle.
    const linea = $("linea");
    const relleno = $("riel-relleno");
    let enfocada = -1;
    let cuadro = 0;
    function alDesplazar() {
      cuadro = 0;
      const r = linea.getBoundingClientRect();
      const medio = innerHeight / 2;
      const p = gsap.utils.clamp(0, 1, (medio - r.top) / r.height);
      gsap.to(relleno, { scaleY: p, duration: 0.3, ease: "power2.out", overwrite: true });
      let mejor = -1;
      let distancia = Infinity;
      const centros = tarjetas.map((t) => {
        const c = t.getBoundingClientRect();
        return c.top + c.height / 2;
      });
      centros.forEach((c, n) => {
        const d = Math.abs(c - medio);
        if (d < distancia) { distancia = d; mejor = n; }
      });
      // The sky follows the clock time of what is in the middle of the screen.
      let minutos = minutosDe(0);
      if (medio >= centros.at(-1)) minutos = minutosDe(momentos.length - 1);
      else if (medio > centros[0]) {
        const n = centros.findIndex((c) => c > medio) - 1;
        const f = (medio - centros[n]) / (centros[n + 1] - centros[n]);
        minutos = minutosDe(n) + f * (minutosDe(n + 1) - minutosDe(n));
      }
      gsap.to(avanceCielo, {
        p: cieloSegunHora(minutos), duration: 0.8, ease: "power2.out", overwrite: true,
        onUpdate: () => cielo.progress(avanceCielo.p),
      });
      if (distancia > innerHeight * 0.35) mejor = -1;
      if (mejor !== enfocada) {
        enfocada = mejor;
        tarjetas.forEach((t, n) => t.classList.toggle("enfocada", n === mejor));
      }
    }
    const pedir = () => { if (!cuadro) cuadro = requestAnimationFrame(alDesplazar); };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    alDesplazar();

    // Checklist items pop in when the section appears.
    const items = [...checklist.children];
    gsap.set(items, { opacity: 0, y: 30, scale: 0.92 });
    gsap.set(".aviso-bus", { opacity: 0, y: 40 });
    const vistaMochila = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vistaMochila.disconnect();
      gsap.timeline()
        .to(".aviso-bus", { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" })
        .fromTo(".aviso-icono", { x: -80 }, { x: 0, duration: 1, ease: "back.out(1.5)" }, 0)
        .to(items, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(2)", stagger: 0.07 }, 0.3);
    }, { rootMargin: "0px 0px -15% 0px" });
    vistaMochila.observe($("mochila"));
  });
}

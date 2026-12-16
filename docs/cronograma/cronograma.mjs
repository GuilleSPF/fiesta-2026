import { burst } from "../confeti.mjs";

// Times are Paraguay time (UTC-3).
const DIA = "2026-12-19";
const hora = (hhmm) => Date.parse(`${DIA}T${hhmm}:00-03:00`);
const minutosDe = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const aHora = (min) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(Math.floor(min % 60)).padStart(2, "0")}`;
const FIN = hora("22:30");

const momentos = [
  { h: "09:45", t: "Salida del bus", d: "Plaza Libertad, Villarrica. A más tardar a esta hora.", i: "🚌", tipo: "bus" },
  { h: "10:00", t: "Llegada y bienvenida", d: "Arranca el día.", i: "👋" },
  { h: "10:30", t: "Sesión de fotos y tereré rupa", d: "Algo rico para empezar mientras pasan por la cámara.", i: "📸" },
  { h: "11:00", t: "Tereré, fotos e integración", d: "Ronda de tereré y a conocerse más.", i: "🧉" },
  { h: "12:30", hasta: "13:00", t: "Premiación: 29 categorías divertidas", d: "Termina la sesión de fotos y arrancan los premios del equipo, todo en joda. Tocá para festejar.", i: "🏆", tipo: "premio" },
  { h: "13:00", t: "Almuerzo", d: "A la mesa.", i: "🍖" },
  { h: "14:00", t: "Sobremesa, música y descanso", d: "Siesta permitida.", i: "🎶" },
  { h: "15:00", t: "Juegos, piscina y fútbol", d: "Traé la malla y los botines.", i: "⚽" },
  { h: "17:00", t: "Continuación de las actividades", d: "Seguimos con todo.", i: "🏐" },
  { h: "18:00", t: "Baño y cambio de ropa", d: "Ponete la ropa de la noche.", i: "🚿" },
  { h: "19:00", t: "Música y momento de integración", d: "Empieza la noche.", i: "🎉" },
  { h: "20:45", t: "Foto grupal", d: "Todos juntos, nadie se esconde.", i: "📷" },
  { h: "21:00", t: "Cena", d: "La última comida del año juntos.", i: "🍽️" },
  { h: "22:00", t: "Entrega de regalos y palabras de cierre", d: "Momento emotivo.", i: "🎁", tipo: "regalo" },
  { h: "22:30", t: "Finalización del evento", d: "Gracias por un gran año.", i: "🌙" },
];

// Words for the cover title, each with its time for the clock.
const destacados = [
  ["fiesta.", "09:45", "Sale el bus", "#e4ed50"],
  ["tereré", "11:00", "Tereré e integración", "#9ee493"],
  ["premios", "12:30", "Premiación", "#e4ed50"],
  ["comida", "13:00", "Almuerzo", "#ffc68c"],
  ["piscina", "15:00", "Juegos, piscina y fútbol", "#7fd3ff"],
  ["fútbol", "17:00", "Siguen las actividades", "#b6f08c"],
  ["música", "19:00", "Música e integración", "#cfc3ff"],
  ["regalos", "22:00", "Regalos y cierre", "#ff9c7a"],
];

// ---------- Hand-drawn icons for what to bring ----------
const rayos = Array.from({ length: 8 }, (_, n) => {
  const a = (n * Math.PI) / 4;
  const x1 = 88 + Math.cos(a) * 17, y1 = 30 + Math.sin(a) * 17;
  const x2 = 88 + Math.cos(a) * 24, y2 = 30 + Math.sin(a) * 24;
  return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
}).join("");
const iconos = {
  piscina: (u) => `<svg viewBox="0 0 120 120">
    <g class="anillo">
      <circle cx="60" cy="48" r="27" fill="none" stroke="#fff5df" stroke-width="15"/>
      <circle class="franjas" cx="60" cy="48" r="27" fill="none" stroke="#ff8062" stroke-width="15" stroke-dasharray="21.2 21.2"/>
      <circle class="trazo" cx="60" cy="48" r="35" fill="none" stroke="#1a1030" stroke-width="2.5"/>
      <circle class="trazo" cx="60" cy="48" r="19" fill="none" stroke="#1a1030" stroke-width="2.5"/>
    </g>
    <g class="olas">
      <path class="trazo" d="M-20 92 q12.5 -10 25 0 t25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="#7fd3ff" stroke-width="6" stroke-linecap="round"/>
      <path d="M-45 106 q12.5 -10 25 0 t25 0 t25 0 t25 0 t25 0 t25 0 t25 0" fill="none" stroke="#4fb3e8" stroke-width="6" stroke-linecap="round"/>
    </g></svg>`,
  deporte: () => `<svg viewBox="0 0 120 120">
    <ellipse class="sombra" cx="60" cy="106" rx="24" ry="5" fill="#0006"/>
    <g class="pelota">
      <circle class="trazo" cx="60" cy="52" r="30" fill="#fff5df" stroke="#1a1030" stroke-width="4"/>
      <path d="M60 38 l13 9.5 -5 15.5 h-16 l-5 -15.5 z" fill="#1a1030"/>
      <path class="trazo" d="M60 38 v-16 M73 47.5 l15 -5 M68 63 l9 13 M52 63 l-9 13 M47 47.5 l-15 -5" stroke="#1a1030" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g></svg>`,
  noche: () => `<svg viewBox="0 0 120 120">
    <path class="trazo remera" d="M40 30 L52 24 Q60 34 68 24 L80 30 L98 46 L86 58 L80 52 L80 102 L40 102 L40 52 L34 58 L22 46 Z" fill="#b6a0ff" stroke="#1a1030" stroke-width="4" stroke-linejoin="round"/>
    <path class="trazo" d="M52 24 Q60 40 68 24" fill="none" stroke="#1a1030" stroke-width="4"/>
    <path class="brillo" d="M100 10 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#e4ed50"/>
    <path class="brillo" d="M18 70 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2z" fill="#fff5df"/>
    <path class="brillo" d="M96 80 l2.5 7 7 2.5 -7 2.5 -2.5 7 -2.5 -7 -7 -2.5 7 -2.5z" fill="#ff9c7a"/>
    </svg>`,
  vasos: (u) => `<svg viewBox="0 0 120 120">
    <defs><clipPath id="vaso-${u}"><path d="M34 34 L86 34 L79 102 L41 102 Z"/></clipPath></defs>
    <g clip-path="url(#vaso-${u})">
      <path class="liquido" d="M0 66 q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 V130 H0 Z" fill="#e4ed50"/>
      <circle class="burbuja" cx="52" cy="96" r="3" fill="#ffffffaa"/>
      <circle class="burbuja" cx="64" cy="98" r="2.5" fill="#ffffffaa"/>
      <circle class="burbuja" cx="72" cy="96" r="2" fill="#ffffffaa"/>
    </g>
    <path class="trazo" d="M34 34 L86 34 L79 102 L41 102 Z" fill="none" stroke="#fff5df" stroke-width="5" stroke-linejoin="round"/>
    <path class="trazo" d="M66 34 L74 10 L88 10" stroke="#ff8062" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
  protector: () => `<svg viewBox="0 0 120 120">
    <g class="sol-mini"><g class="rayos" stroke="#ffd35c" stroke-width="4" stroke-linecap="round">${rayos}</g>
    <circle cx="88" cy="30" r="12" fill="#ffd35c"/></g>
    <g class="frasco">
      <rect class="trazo" x="34" y="48" width="44" height="60" rx="12" fill="#fff5df" stroke="#1a1030" stroke-width="4"/>
      <rect x="45" y="30" width="22" height="18" rx="4" fill="#ff8062" stroke="#1a1030" stroke-width="4"/>
      <path d="M44 72 h24 M44 84 h14" stroke="#ff8062" stroke-width="6" stroke-linecap="round"/>
    </g></svg>`,
  resaca: () => `<svg viewBox="0 0 120 120">
    <g class="capsula">
      <rect x="26" y="50" width="68" height="30" rx="15" fill="#ff8062"/>
      <path d="M60 50 h19 a15 15 0 0 1 0 30 h-19 z" fill="#e4ed50"/>
      <rect class="trazo" x="26" y="50" width="68" height="30" rx="15" fill="none" stroke="#1a1030" stroke-width="4"/>
      <path d="M60 50 v30" stroke="#1a1030" stroke-width="4"/>
      <path d="M36 60 h10" stroke="#fff8" stroke-width="4" stroke-linecap="round"/>
    </g>
    <path class="energia" d="M92 14 l-9 16 h8 l-5 14 l13 -19 h-8 l5 -11 z" fill="#e4ed50" stroke="#1a1030" stroke-width="2.5" stroke-linejoin="round"/>
    <path class="energia" d="M22 22 l-6 11 h6 l-3 9 l9 -13 h-6 l3 -7 z" fill="#ffc68c" stroke="#1a1030" stroke-width="2" stroke-linejoin="round"/>
    <path class="energia" d="M100 82 l-6 10 h5 l-3 9 l9 -12 h-5 l3 -7 z" fill="#ff9c7a" stroke="#1a1030" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
};
const equipaje = [
  { id: "piscina", t: "Ropa para la piscina", n: "Malla o short de baño." },
  { id: "deporte", t: "Ropa deportiva", n: "Para el fútbol y los juegos." },
  { id: "noche", t: "Ropa para la noche", n: "Para la música y la cena." },
  { id: "vasos", t: "Tus propios vasos", n: "Cada uno trae el suyo." },
  { id: "protector", t: "Protector solar", n: "Por si pega fuerte el sol." },
];

const $ = (id) => document.getElementById(id);
const gsap = window.gsap;
const movimiento = !matchMedia("(prefers-reduced-motion: reduce)").matches && !!gsap;
const esTelefono = () => matchMedia("(max-width: 44rem)").matches;

// ---------- Timeline cards ----------
const lista = $("eventos");
const tarjetas = momentos.map((m, n) => {
  const item = document.createElement("li");
  item.className = "evento" + (m.tipo ? " " + m.tipo : "") + (n % 2 ? " derecha" : "");
  const nodo = document.createElement(m.tipo === "premio" ? "button" : "div");
  nodo.className = "tarjeta";
  if (m.tipo === "premio") {
    nodo.type = "button";
    nodo.setAttribute("aria-label", `${m.h}${m.hasta ? " a " + m.hasta : ""}, ${m.t}. Tocá para festejar`);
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
  tiempo.textContent = m.hasta ? `${m.h} – ${m.hasta}` : m.h;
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

// ---------- What to bring ----------
const objetos = $("objetos");
const piezas = equipaje.map((e) => {
  const pieza = document.createElement("div");
  pieza.className = "objeto";
  pieza.innerHTML = `<div class="objeto-icono">${iconos[e.id]("e" + e.id)}</div>`;
  const titulo = document.createElement("p");
  titulo.className = "objeto-titulo";
  titulo.textContent = e.t;
  const nota = document.createElement("p");
  nota.className = "objeto-nota";
  nota.textContent = e.n;
  pieza.append(titulo, nota);
  objetos.append(pieza);
  return pieza;
});
$("kit-icono").innerHTML = iconos.resaca();
const repaso = $("repaso");
for (const e of equipaje) {
  const item = document.createElement("li");
  item.innerHTML = `<span class="repaso-icono" aria-hidden="true">${iconos[e.id]("r" + e.id)}</span>`;
  const texto = document.createElement("div");
  const titulo = document.createElement("strong");
  titulo.textContent = e.t;
  const nota = document.createElement("span");
  nota.textContent = e.n;
  texto.append(titulo, nota);
  item.append(texto);
  repaso.append(item);
}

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
  const programa = momentos.map((m) => `${m.hasta ? m.h + "–" + m.hasta : m.h} ${m.t}`).join("\\n");
  const llevar = equipaje.map((e) => e.t.toLowerCase()).join("\\, ");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fiesta 2026//Cronograma//ES", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    "UID:fiesta-fin-de-anio-2026@cronograma",
    `DTSTAMP:${utc(Date.now())}`,
    `DTSTART:${utc(hora("09:45"))}`,
    `DTEND:${utc(FIN)}`,
    "SUMMARY:Fiesta de fin de año 🎉",
    "LOCATION:Salida: Plaza Libertad\\, Villarrica",
    `DESCRIPTION:El bus sale a más tardar 09:45.\\n\\n${programa}\\n\\nLlevar sí o sí: ${llevar}.\\nKit anti resaca: ya viene incluido\\, lo entregamos antes de la fiesta. Tomalo antes de ir.`,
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

// ---------- Trophy ----------
const premio = lista.querySelector(".premio .tarjeta");
premio.addEventListener("click", () => {
  burst();
  if (movimiento) {
    gsap.fromTo(premio.querySelector(".icono"),
      { rotation: -25, scale: 1.6 }, { rotation: 0, scale: 1, duration: 0.9, ease: "elastic.out(1, .3)" });
  }
});

// ---------- Venue photos (day and night) ----------
const quinta = true;
document.documentElement.classList.add("con-quinta");

// ---------- Cover clock (static) ----------
const marcas = $("marcas");
for (let n = 0; n < 12; n++) {
  const a = (n * Math.PI) / 6;
  const largo = n % 3 === 0 ? 9 : 5;
  const l = document.createElementNS("http://www.w3.org/2000/svg", "line");
  l.setAttribute("x1", 60 + Math.sin(a) * (48 - largo));
  l.setAttribute("y1", 60 - Math.cos(a) * (48 - largo));
  l.setAttribute("x2", 60 + Math.sin(a) * 48);
  l.setAttribute("y2", 60 - Math.cos(a) * 48);
  l.setAttribute("class", n % 3 === 0 ? "marca-grande" : "marca");
  marcas.append(l);
}
const fijarAgujas = (min) => {
  $("aguja-hora").setAttribute("transform", `rotate(${(min / 720) * 360} 60 60)`);
  $("aguja-minuto").setAttribute("transform", `rotate(${(min / 60) * 360} 60 60)`);
};
fijarAgujas(minutosDe("09:45"));

// ---------- Motion ----------
if (movimiento) {
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    document.documentElement.classList.add("con-movimiento");

    // Cover entrance.
    const linea = document.querySelector("#titulo .linea");
    const letras = [];
    const texto = linea.textContent.trim();
    linea.textContent = "";
    for (const palabra of texto.split(" ")) {
      const caja = document.createElement("span");
      caja.className = "palabra";
      for (const c of palabra) {
        const letra = document.createElement("span");
        letra.className = "letra";
        letra.textContent = c;
        caja.append(letra);
        letras.push(letra);
      }
      linea.append(caja, " ");
    }
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(".cabecera", { y: -30, opacity: 0, duration: 0.8 })
      .from(".fecha", { y: 20, opacity: 0, letterSpacing: ".5em", duration: 1 }, 0.1)
      .from(letras, { yPercent: 120, rotationX: -90, opacity: 0, duration: 1, stagger: 0.035 }, 0.2)
      .from(".rotador", { yPercent: 100, opacity: 0, duration: 1 }, 0.55)
      .from(".reloj-portada", { scale: 0.4, rotation: -120, opacity: 0, duration: 1.4, ease: "back.out(1.4)" }, 0.4)
      .from("#marcas line", { scale: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.04, ease: "back.out(3)" }, 0.8)
      .from(".estado", { y: 40, opacity: 0, scale: 0.95, duration: 0.9 }, 0.8)
      .from(".botones > *:not([hidden]), .pista", { y: 20, opacity: 0, duration: 0.7, stagger: 0.08 }, 1);

    // Rotating word + clock hands moving to each moment's time, always forward.
    const palabra = $("rotador-palabra");
    const agujaH = $("aguja-hora");
    const agujaM = $("aguja-minuto");
    let acumulado = minutosDe("09:45");
    gsap.set(agujaH, { rotation: (acumulado / 720) * 360, svgOrigin: "60 60" });
    gsap.set(agujaM, { rotation: (acumulado / 60) * 360, svgOrigin: "60 60" });
    let indice = 0;
    function siguientePalabra() {
      indice = (indice + 1) % destacados.length;
      const [texto, h, que, color] = destacados[indice];
      const destino = minutosDe(h);
      acumulado += ((destino - (acumulado % 1440)) + 1440) % 1440;
      gsap.timeline()
        .to(palabra, { yPercent: -110, rotationX: 70, opacity: 0, duration: 0.45, ease: "power3.in" })
        .call(() => { palabra.textContent = texto; palabra.style.color = color; })
        .fromTo(palabra, { yPercent: 110, rotationX: -70, opacity: 0 },
          { yPercent: 0, rotationX: 0, opacity: 1, duration: 0.8, ease: "expo.out" })
        .to(agujaH, { rotation: (acumulado / 720) * 360, duration: 1.3, ease: "power3.inOut" }, 0.1)
        .to(agujaM, { rotation: (acumulado / 60) * 360, duration: 1.3, ease: "power3.inOut" }, 0.1)
        .call(() => {
          $("reloj-portada-hora").textContent = h;
          $("reloj-portada-que").textContent = que;
        }, null, 0.9)
        .fromTo(".reloj-portada-texto", { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 0.9);
    }
    gsap.delayedCall(2.6, function ciclo() {
      siguientePalabra();
      gsap.delayedCall(2.4, ciclo);
    });

    // Stars.
    const estrellas = $("estrellas");
    for (let n = 0; n < 60; n++) {
      const e = document.createElement("i");
      e.style.left = Math.random() * 100 + "%";
      e.style.top = Math.random() * 70 + "%";
      e.style.setProperty("--t", (1 + Math.random() * 2.5).toFixed(1));
      estrellas.append(e);
    }

    // Sky from morning to night.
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
    if (quinta) {
      // Morning soft and warm, midday bright, golden sunset, then the lit-up night shot fades in.
      cielo
        .fromTo("#quinta-dia",
          { filter: "brightness(0.8) saturate(0.9) sepia(0.2) hue-rotate(0deg)", scale: 1.12 },
          { filter: "brightness(1.12) saturate(1.2) sepia(0) hue-rotate(0deg)", scale: 1.04, duration: 1 }, 0)
        .to("#quinta-dia", { filter: "brightness(0.9) saturate(1.4) sepia(0.5) hue-rotate(-12deg)", scale: 1, duration: 1 }, 1)
        .to("#quinta-dia", { filter: "brightness(0.3) saturate(0.7) sepia(0.3) hue-rotate(-20deg)", duration: 0.6 }, 2)
        .fromTo("#quinta-noche",
          { opacity: 0, filter: "brightness(0.4) saturate(0.8)", scale: 1.1 },
          { opacity: 1, filter: "brightness(1.15) saturate(1.15)", scale: 1, duration: 0.8 }, 2.2)
        .fromTo("#estrellas", { opacity: 0 }, { opacity: 0.5, duration: 0.4, immediateRender: false }, 2.55);
    }
    const avanceCielo = { p: 0 };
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

    // Cards: 3D flip in from below, once.
    const caras = tarjetas.map((t) => t.querySelector(".tarjeta"));
    gsap.set(caras, { opacity: 0, y: 70, rotationX: -55, scale: 0.86, transformOrigin: "50% 0%" });
    const entrada = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        entrada.unobserve(e.target);
        const cara = e.target.querySelector(".tarjeta");
        const lado = e.target.classList.contains("derecha") ? 1 : -1;
        gsap.timeline()
          .fromTo(cara, { x: esTelefono() ? 0 : 50 * lado },
            { opacity: 1, y: 0, x: 0, rotationX: 0, duration: 1, ease: "expo.out" })
          .from(e.target.querySelector(".punto"), { scale: 0, duration: 0.6, ease: "back.out(3)" }, 0.1)
          .from(cara.querySelector(".icono"), { scale: 0, rotation: -120, duration: 0.8, ease: "back.out(2.5)" }, 0.15)
          .from(cara.querySelector("time"), { x: -16, opacity: 0, duration: 0.5 }, 0.25);
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    tarjetas.forEach((t) => entrada.observe(t));

    // Tilt on pointer devices.
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      for (const cara of caras) {
        const rx = gsap.quickTo(cara, "rotationX", { duration: 0.5, ease: "power3.out" });
        const ry = gsap.quickTo(cara, "rotationY", { duration: 0.5, ease: "power3.out" });
        cara.addEventListener("pointermove", (e) => {
          const r = cara.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 10);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
        });
        cara.addEventListener("pointerleave", () => { rx(0); ry(0); });
      }
    }

    // Elastic list: skews with scroll speed and settles back.
    let ultimoScroll = scrollY;
    let inclinacion = 0;
    const elastico = () => {
      const delta = scrollY - ultimoScroll;
      ultimoScroll = scrollY;
      inclinacion = gsap.utils.clamp(-5, 5, inclinacion * 0.85 + delta * 0.06);
      gsap.set(lista, { skewY: inclinacion * (esTelefono() ? 0.8 : 0.4) });
    };
    gsap.ticker.add(elastico);

    // Scroll: rail, travelling sun, floating clock, sky and spotlight.
    const seccion = $("linea");
    const riel = document.querySelector(".riel");
    const relleno = $("riel-relleno");
    const viajero = $("viajero");
    const reloj = $("reloj-dia");
    gsap.set(reloj, { autoAlpha: 0, yPercent: -40 });
    let relojVisible = false;
    let enfocada = -1;
    let cuadro = 0;
    function alDesplazar() {
      cuadro = 0;
      const medio = innerHeight / 2;
      const r = riel.getBoundingClientRect();
      const p = gsap.utils.clamp(0, 1, (medio - r.top) / r.height);
      gsap.to(relleno, { scaleY: p, duration: 0.3, ease: "power2.out", overwrite: true });
      gsap.to(viajero, { y: p * r.height, duration: 0.35, ease: "power2.out", overwrite: true });

      const centros = tarjetas.map((t) => {
        const c = t.getBoundingClientRect();
        return c.top + c.height / 2;
      });
      let mejor = -1;
      let distancia = Infinity;
      centros.forEach((c, n) => {
        const d = Math.abs(c - medio);
        if (d < distancia) { distancia = d; mejor = n; }
      });
      let minutos = minutosDe(momentos[0].h);
      if (medio >= centros.at(-1)) minutos = minutosDe(momentos.at(-1).h);
      else if (medio > centros[0]) {
        const n = centros.findIndex((c) => c > medio) - 1;
        const f = (medio - centros[n]) / (centros[n + 1] - centros[n]);
        minutos = minutosDe(momentos[n].h) + f * (minutosDe(momentos[n + 1].h) - minutosDe(momentos[n].h));
      }
      gsap.to(avanceCielo, {
        p: cieloSegunHora(minutos), duration: 0.8, ease: "power2.out", overwrite: true,
        onUpdate: () => cielo.progress(avanceCielo.p),
      });
      const noche = minutos >= 1140;
      viajero.classList.toggle("noche", noche);

      // Floating clock only while the timeline is on screen.
      const s = seccion.getBoundingClientRect();
      const visible = s.top < innerHeight * 0.45 && s.bottom > innerHeight * 0.55;
      if (visible !== relojVisible) {
        relojVisible = visible;
        gsap.to(reloj, { autoAlpha: visible ? 1 : 0, yPercent: visible ? 0 : -40, duration: 0.4, ease: "power3.out" });
      }
      $("reloj-hora").textContent = aHora(minutos);
      $("reloj-astro").textContent = noche ? "🌙" : minutos >= 1080 ? "🌇" : "☀️";
      if (distancia > innerHeight * 0.35) mejor = -1;
      if (mejor !== enfocada) {
        enfocada = mejor;
        if (mejor >= 0) {
          $("reloj-que").textContent = momentos[mejor].t;
          gsap.fromTo("#reloj-que", { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 });
        }
        const telefono = esTelefono();
        tarjetas.forEach((t, n) => {
          t.classList.toggle("enfocada", n === mejor);
          gsap.to(caras[n], {
            scale: mejor < 0 ? 1 : n === mejor ? (telefono ? 1.05 : 1.03) : telefono ? 0.93 : 0.97,
            "--atenuado": mejor < 0 || n === mejor ? 0 : telefono ? 0.55 : 0.3,
            duration: 0.5, ease: "power3.out", overwrite: "auto",
          });
        });
      }
    }

    // What to bring: pinned scene where each item lands in the backpack.
    const equipajeBox = $("equipaje");
    const bolso = $("bolso");
    const contador = $("contador");
    document.documentElement.classList.add("equipaje-animado");
    equipajeBox.style.setProperty("--piezas", piezas.length);
    const desplazamiento = (pieza) => {
      const a = pieza.getBoundingClientRect();
      const b = bolso.getBoundingClientRect();
      const x = gsap.getProperty(pieza, "x");
      const y = gsap.getProperty(pieza, "y");
      return { x: b.left + b.width / 2 - (a.left + a.width / 2 - x), y: b.top + b.height * 0.45 - (a.top + a.height / 2 - y) };
    };
    const escena = gsap.timeline({ paused: true });
    piezas.forEach((pieza, n) => {
      const trazos = [...pieza.querySelectorAll(".trazo")];
      trazos.forEach((t) => {
        const largo = t.getTotalLength?.() ?? 300;
        gsap.set(t, { strokeDasharray: largo, strokeDashoffset: largo });
      });
      escena
        .fromTo(pieza, { autoAlpha: 0, scale: 0.3, y: 90, rotation: -14 },
          { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.32, ease: "back.out(1.7)" }, n)
        .to(trazos, { strokeDashoffset: 0, duration: 0.3, ease: "power2.out", stagger: 0.03 }, n + 0.05)
        .from(pieza.querySelectorAll(".objeto-titulo, .objeto-nota"), { y: 20, opacity: 0, duration: 0.2, stagger: 0.05 }, n + 0.15)
        .to(pieza, {
          x: () => desplazamiento(pieza).x, y: () => desplazamiento(pieza).y,
          scale: 0.12, rotation: 25, autoAlpha: 0, duration: 0.33, ease: "power2.in",
        }, n + 0.62);
    });
    escena.to({}, { duration: 0.35 });
    const aterrizajes = piezas.map((_, n) => n + 0.93);
    let guardados = 0;
    let celebrado = false;
    function marcarGuardados(cantidad) {
      if (cantidad === guardados) return;
      const subio = cantidad > guardados;
      guardados = cantidad;
      contador.textContent = `${cantidad}/${piezas.length}`;
      bolso.classList.toggle("lista", cantidad === piezas.length);
      gsap.to(".bolso-svg .cuerpo", { attr: { x: 34 - cantidad * 2, width: 132 + cantidad * 4 }, duration: 0.5, ease: "elastic.out(1, .5)" });
      if (subio) {
        gsap.fromTo(bolso, { scaleY: 0.82, scaleX: 1.14 }, { scaleY: 1, scaleX: 1, duration: 0.7, ease: "elastic.out(1, .35)", overwrite: true });
        gsap.fromTo(contador, { scale: 1.5 }, { scale: 1, duration: 0.5, ease: "back.out(3)" });
      }
      if (cantidad === piezas.length) {
        contador.textContent = `¡Lista! ${cantidad}/${piezas.length}`;
        gsap.fromTo(".bolso-svg .cierre", { strokeDasharray: 140, strokeDashoffset: 140 }, { strokeDashoffset: 0, duration: 0.6 });
        if (!celebrado) { celebrado = true; burst(); }
      }
    }
    const avanceEscena = { t: 0 };
    function alDesplazarEquipaje() {
      const r = equipajeBox.getBoundingClientRect();
      const p = gsap.utils.clamp(0, 1, -r.top / Math.max(1, r.height - innerHeight));
      gsap.to(avanceEscena, {
        t: p * escena.duration(), duration: 0.5, ease: "power2.out", overwrite: true,
        onUpdate: () => {
          escena.time(avanceEscena.t);
          marcarGuardados(aterrizajes.filter((a) => avanceEscena.t >= a).length);
        },
      });
    }

    // Idle loops for the icons.
    for (const svg of document.querySelectorAll(".objeto-icono svg, .repaso-icono svg, .kit-icono svg")) {
      const q = (sel) => svg.querySelectorAll(sel);
      if (q(".anillo").length) {
        gsap.to(q(".anillo"), { y: -6, duration: 1.4, ease: "sine.inOut", yoyo: true, repeat: -1 });
        gsap.to(q(".franjas"), { rotation: 360, svgOrigin: "60 48", duration: 6, ease: "none", repeat: -1 });
        gsap.to(q(".olas path"), { x: -50, duration: 2.2, ease: "none", repeat: -1 });
      }
      if (q(".pelota").length) {
        gsap.to(q(".pelota"), { y: -26, duration: 0.45, ease: "power2.out", yoyo: true, repeat: -1 });
        gsap.to(q(".pelota"), { rotation: 360, svgOrigin: "60 52", duration: 1.8, ease: "none", repeat: -1 });
        gsap.to(q(".sombra"), { scaleX: 0.6, opacity: 0.4, svgOrigin: "60 106", duration: 0.45, ease: "power2.out", yoyo: true, repeat: -1 });
      }
      if (q(".remera").length) {
        gsap.to(q(".remera"), { rotation: 5, svgOrigin: "60 24", duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
        q(".brillo").forEach((b, n) => {
          gsap.fromTo(b, { scale: 0.2, opacity: 0.3, transformOrigin: "50% 50%" },
            { scale: 1.2, opacity: 1, duration: 0.8, ease: "sine.inOut", yoyo: true, repeat: -1, delay: n * 0.35 });
        });
      }
      if (q(".liquido").length) {
        gsap.fromTo(q(".liquido"), { y: 34 }, { y: -18, duration: 2.6, ease: "power1.inOut", yoyo: true, repeat: -1 });
        gsap.to(q(".liquido"), { x: -40, duration: 1.6, ease: "none", repeat: -1 });
        q(".burbuja").forEach((b, n) => {
          gsap.fromTo(b, { y: 0, opacity: 0 }, { y: -44, opacity: 1, duration: 1.6, ease: "power1.out", repeat: -1, delay: n * 0.5 });
        });
      }
      if (q(".rayos").length) {
        gsap.to(q(".rayos"), { rotation: 360, svgOrigin: "88 30", duration: 8, ease: "none", repeat: -1 });
        gsap.to(q(".frasco"), { scaleY: 0.94, scaleX: 1.04, svgOrigin: "56 108", duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: -1 });
      }
      if (q(".capsula").length) {
        gsap.fromTo(q(".capsula"), { rotation: -26 }, { rotation: -14, svgOrigin: "60 65", duration: 0.25, ease: "sine.inOut", yoyo: true, repeat: -1, repeatDelay: 0.8 });
        q(".energia").forEach((rayo, n) => {
          gsap.fromTo(rayo, { scale: 0.3, opacity: 0, transformOrigin: "50% 50%" },
            { scale: 1.15, opacity: 1, duration: 0.35, ease: "back.out(3)", yoyo: true, repeat: -1, repeatDelay: 0.6, delay: n * 0.3 });
        });
      }
    }

    // Bus banner.
    gsap.set(".aviso-bus", { opacity: 0, y: 40 });
    const vistaAviso = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      vistaAviso.disconnect();
      gsap.timeline()
        .to(".aviso-bus", { opacity: 1, y: 0, duration: 0.8, ease: "expo.out" })
        .fromTo(".aviso-icono", { x: -120 }, { x: 0, duration: 1.1, ease: "back.out(1.5)" }, 0);
    }, { rootMargin: "0px 0px -15% 0px" });
    vistaAviso.observe(document.querySelector(".aviso-bus"));

    const pedir = () => {
      if (cuadro) return;
      cuadro = requestAnimationFrame(() => { alDesplazar(); alDesplazarEquipaje(); });
    };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", () => { escena.invalidate(); pedir(); });
    alDesplazar();
    alDesplazarEquipaje();
  });
}

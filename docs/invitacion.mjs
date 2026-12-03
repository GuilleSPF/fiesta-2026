import {
  callDemo,
  callFiesta,
  configured,
  demoCi,
  normalizeCi,
  resetDemo,
} from "./datos.mjs";
import { burst, welcomeBurst } from "./confeti.mjs";
import { mostrarFotosDestino } from "./portada.mjs";
import { iniciarAnimaciones } from "./animaciones.mjs";
import { iniciarEfectos } from "./efectos.mjs";

const $ = (id) => document.getElementById(id);
const preview = new URLSearchParams(location.search).get("demo") === "1";
const request = preview ? callDemo : callFiesta;
const pass = $("pass");
const departure = Date.parse("2026-12-19T10:00:00-03:00");

function readPass() {
  const fromUrl = new URLSearchParams(location.hash.slice(1)).get("pase");
  try {
    if (fromUrl) {
      sessionStorage.setItem("fiesta-pase", fromUrl);
      history.replaceState(null, "", location.pathname + location.search);
    }
    return fromUrl || sessionStorage.getItem("fiesta-pase");
  } catch {
    return fromUrl;
  }
}
const personalPass = readPass();

function tick() {
  let left = Math.ceil((departure - Date.now()) / 1000);
  if (left <= 0) {
    $("clock").hidden = true;
    $("count-label").textContent = "¡Llegó la hora de la fiesta!";
    return false;
  }
  for (const [id, length] of [
    ["days", 86400],
    ["hours", 3600],
    ["minutes", 60],
    ["seconds", 1],
  ]) {
    $(id).textContent = String(Math.floor(left / length)).padStart(2, "0");
    left %= length;
  }
  return true;
}
if (tick()) {
  const timer = setInterval(() => {
    if (!tick()) clearInterval(timer);
  }, 1000);
}

iniciarAnimaciones();
iniciarEfectos();
// With motion, the confetti waits for the opening curtain; without it, burst() does nothing.
if (document.querySelector(".loader")) window.addEventListener("telon-abierto", welcomeBurst, { once: true });
else welcomeBurst();

const audio = $("cafecito");
const sound = $("sound");
let quiet = false,
  played = false,
  stopTimer;
try {
  quiet = localStorage.getItem("fiesta-silencio") === "1";
} catch {
  /* Playback also works without browser storage. */
}
function soundLabel() {
  sound.setAttribute("aria-pressed", String(!quiet));
  sound.setAttribute(
    "aria-label",
    quiet ? "Activar sonido" : "Silenciar sonido",
  );
  sound.querySelector("span").textContent = quiet ? "En silencio" : "Sonido";
}
function stopSound() {
  clearTimeout(stopTimer);
  audio.pause();
}
function playIntro() {
  if (quiet || played || document.hidden) return;
  audio.volume = 0.52;
  audio.play().catch(() => {}); // A blocked autoplay is retried during the first gesture.
}
audio.addEventListener(
  "playing",
  () => {
    played = true;
    clearTimeout(stopTimer);
    stopTimer = setTimeout(stopSound, 6000);
  },
  { once: true },
);
audio.addEventListener("timeupdate", () => {
  if (audio.currentTime >= 6 && !audio.paused) stopSound();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopSound();
  else playIntro();
});
sound.addEventListener("click", () => {
  quiet = !quiet;
  try {
    localStorage.setItem("fiesta-silencio", quiet ? "1" : "0");
  } catch {}
  if (quiet) stopSound();
  else playIntro();
  soundLabel();
});
for (const event of ["click", "keydown"]) {
  document.addEventListener(event, (e) => {
    if (!sound.contains(e.target)) playIntro();
  });
}
soundLabel();
playIntro();

let stage = "ci";
let data = null;
let index = 0;
let choices = {};
let busy = false;

function mostrarEnlace(elemento, url) {
  elemento.hidden = !url;
  if (url) elemento.href = url;
  else elemento.removeAttribute("href");
}

function revelarDestino(destino) {
  $("stop-name").textContent = destino.nombre;
  $("stop-area").textContent = $("gallery-area").textContent = destino.zona;
  $("gallery-title").textContent = destino.nombre;
  mostrarEnlace($("stop-map"), destino.mapa);
  mostrarEnlace($("gallery-link"), destino.galeria);
  $("destino").hidden = false;
  $("nav-destination").href = "#destino";
  $("nav-destination").textContent = "El destino";
  $("inicio").querySelector("[data-confirm]").hidden = true;
  $("hero-destination").hidden = false;
  $("scroll-cue").hidden = true;
  $("pass-heading").textContent = "Premios del equipo";
  mostrarFotosDestino(destino);
}

const visor = $("photo-viewer");
let marcosVisor = [];
let indiceVisor = 0;

function cargarFotoVisor(direccion) {
  indiceVisor = (indiceVisor + direccion + marcosVisor.length) % marcosVisor.length;
  const marco = marcosVisor[indiceVisor];
  const foto = marco.querySelector("img");
  $("photo-title").textContent = marco.dataset.photoTitle;
  $("full-photo").alt = foto.alt;
  $("full-photo").src = foto.currentSrc || foto.src;
  $("viewer-count").textContent = (indiceVisor + 1) + " / " + marcosVisor.length;
}

function avanzarVisor(direccion) {
  cargarFotoVisor(direccion);
  document.dispatchEvent(new CustomEvent("foto-ampliada", { detail: direccion }));
}

document.addEventListener("click", (evento) => {
  const marco = evento.target.closest("button[data-photo-title]");
  if (!marco) return;
  const galeria = marco.closest("#venue-photos");
  marcosVisor = galeria ? Array.from(galeria.querySelectorAll("button[data-photo-title]")) : [marco];
  indiceVisor = marcosVisor.indexOf(marco);
  $("viewer-nav").hidden = marcosVisor.length < 2;
  cargarFotoVisor(0);
  visor.showModal();
  document.dispatchEvent(new CustomEvent("foto-ampliada", { detail: 0 }));
});
$("viewer-prev").onclick = () => avanzarVisor(-1);
$("viewer-next").onclick = () => avanzarVisor(1);
visor.addEventListener("keydown", (evento) => {
  if (marcosVisor.length < 2 || (evento.key !== "ArrowLeft" && evento.key !== "ArrowRight")) return;
  evento.preventDefault();
  avanzarVisor(evento.key === "ArrowLeft" ? -1 : 1);
});
$("close-photo").onclick = () => visor.close();
visor.addEventListener("close", () => {
  $("full-photo").removeAttribute("src");
  marcosVisor = [];
});

function showStage(name, title, copy) {
  stage = name;
  pass.dataset.stage = name;
  $("stage-title").textContent = title;
  $("stage-copy").textContent = copy;
  $("identity").hidden = name !== "ci";
  $("ballot").hidden = name !== "ballot";
  $("finish").hidden = !["done", "unavailable"].includes(name);
  $("demo-note").hidden = !preview || name !== "ci";
  $("status").replaceChildren();
  const section = name === "ballot" ? "Premios del equipo" : "Mi invitación";
  $("pass-label").textContent = preview ? section + " · Demo" : section;
  if (pass.open) {
    pass.scrollTop = 0;
    $("stage-title").focus({ preventScroll: true });
  }
}

function showIdentity() {
  data = null;
  index = 0;
  choices = {};
  showStage(
    "ci",
    "Confirmá tu asistencia",
    "Ingresá tu CI para confirmar tu lugar en el bus y descubrir a dónde vamos.",
  );
  if (preview) {
    $("ci").value = demoCi;
    $("demo-note").textContent =
      "Demo con CI de ejemplo 1.234.567 y retratos ficticios.";
  }
}

function openInvite() {
  pass.showModal();
  if (!preview && (!configured || !personalPass)) {
    showStage(
      "unavailable",
      "Tu pase personal",
      configured
        ? "Abrí el enlace personal que te compartió la organización para confirmar con tu CI."
        : "Las confirmaciones reales todavía no están habilitadas.",
    );
    if (!configured) {
      const link = document.createElement("a");
      link.href = "?demo=1#asistencia";
      link.textContent = "Probar la invitación con datos de ejemplo";
      $("status").append(link);
    }
  } else if (stage === "ready") {
    if (data.estado === "enviado") done();
    else if (data.preguntas.length && data.candidatos.length) renderQuestion();
    else showIdentity();
  } else if (stage === "ci") showIdentity();
}
document
  .querySelectorAll("[data-confirm]")
  .forEach((button) => button.addEventListener("click", openInvite));
$("close").onclick = $("finish").onclick = () => pass.close();
if (preview && location.hash === "#asistencia") openInvite();

function done() {
  data = null;
  choices = {};
  $("people").replaceChildren();
  $("pass-action").textContent = "Ver mi confirmación";
  $("pass-description").textContent = "¡Gracias por votar! Ya registramos tu participación.";
  showStage(
    "done",
    "¡Nos vemos en la fiesta!",
    "Tu asistencia está confirmada y tu pase ya registró un envío. ¡Gracias por votar!",
  );
  if (preview) {
    const restart = document.createElement("button");
    restart.type = "button";
    restart.className = "under";
    restart.textContent = "Reiniciar la demo";
    restart.onclick = () => {
      resetDemo();
      location.reload();
    };
    $("status").append(restart);
  }
}

async function sending(button, action) {
  if (busy) return;
  busy = true;
  const previous = button.textContent;
  button.textContent = "Enviando…";
  button.disabled = true;
  $("back").disabled = true;
  $("status").textContent = "";
  try {
    await action();
  } catch {
    $("status").textContent =
      "No pudimos comprobar el envío. Reintentá con este pase.";
  } finally {
    busy = false;
    button.disabled = false;
    $("back").disabled = false;
    if (button.textContent === "Enviando…") button.textContent = previous;
  }
}

$("identity").addEventListener("submit", (event) => {
  event.preventDefault();
  const ci = normalizeCi($("ci").value);
  if (!/^\d{1,12}$/.test(ci)) {
    $("status").textContent = "Revisá los números de tu cédula.";
    return;
  }
  sending(
    event.submitter || $("identity").querySelector("button"),
    async () => {
      const response = await request({
        accion: "confirmar",
        ci,
        pase: personalPass,
      });
      if (response.estado === "invalido") {
        $("status").textContent =
          "La CI y el pase no coinciden. Revisá la cédula y abrí tu enlace personal.";
        return;
      }
      if (!["enviado", "confirmado"].includes(response.estado) || !response.destino)
        throw new Error("Estado inesperado");
      $("ci").value = "";
      data = response;
      revelarDestino(data.destino);
      const hayPremios = data.estado === "confirmado" && data.preguntas.length && data.candidatos.length;
      if (data.estado === "enviado") {
        $("pass-action").textContent = "Ver mi confirmación";
        $("pass-description").textContent = "¡Gracias por votar! Ya registramos tu participación.";
      } else if (hayPremios) {
        $("pass-action").textContent = "Ir a votar";
        $("pass-description").textContent = "Elegí a tus compañeros para los premios de la fiesta. Tu voto es anónimo.";
      } else {
        $("pass-action").textContent = "Consultar los premios";
        $("pass-description").textContent = "Los premios todavía se están preparando.";
      }
      stage = "ready";
      pass.close();
      document.dispatchEvent(new Event("destino-revelado"));
      const destino = $("destino");
      const movimientoReducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
      $("gallery-title").focus({ preventScroll: true });
      destino.scrollIntoView({ behavior: movimientoReducido ? "instant" : "smooth" });
      burst();
    },
  );
});

function renderQuestion() {
  const q = data.preguntas[index];
  showStage(
    "ballot",
    "Premios del equipo",
    index === 0
      ? "Tu voto es anónimo. Solo se guardan los totales."
      : "Tu voto es anónimo. Podés revisar tus elecciones antes de enviar.",
  );
  $("step").textContent =
    "Pregunta " + (index + 1) + " de " + data.preguntas.length;
  $("progress").replaceChildren(
    ...data.preguntas.map((_, i) => {
      const mark = document.createElement("i");
      if (i <= index) mark.className = "on";
      return mark;
    }),
  );
  $("question").textContent = q.titulo;
  $("detail").textContent = q.detalle || "";
  const illustration = /manzanilla/i.test(q.titulo)
    ? "taza"
    : /meme/i.test(q.titulo)
      ? "meme"
      : /\bGPS\b/i.test(q.titulo)
        ? "brujula"
        : ["disco", "taza", "meme", "brujula"][index % 4];
  $("award-art").src = "./assets/premio-" + illustration + ".jpg";
  $("people").replaceChildren(
    ...data.candidatos.map((person) => {
      const label = document.createElement("label");
      label.className = "person";
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "persona";
      radio.value = person.id;
      radio.required = true;
      radio.checked = choices[q.id] === person.id;
      radio.onchange = () => {
        choices[q.id] = person.id;
      };
      const portrait = document.createElement("span");
      portrait.className = "portrait";
      portrait.setAttribute("aria-hidden", "true");
      const initials = person.nombre
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join("");
      portrait.textContent = initials;
      if (person.foto) {
        const image = document.createElement("img");
        image.alt = "";
        image.onerror = () => {
          portrait.textContent = initials;
        };
        image.src = person.foto;
        portrait.replaceChildren(image);
      }
      const name = document.createElement("strong");
      name.textContent = person.nombre;
      label.append(radio, portrait, name);
      return label;
    }),
  );
  $("back").hidden = index === 0;
  $("next").textContent =
    index === data.preguntas.length - 1 ? "Enviar mis votos" : "Siguiente";
  document.dispatchEvent(new Event("premio-visible"));
}
$("back").onclick = () => {
  if (!busy && index > 0) {
    index--;
    renderQuestion();
  }
};
$("choices").addEventListener("submit", (event) => {
  event.preventDefault();
  if (busy) return;
  if (index < data.preguntas.length - 1) {
    index++;
    renderQuestion();
    return;
  }
  const fieldset = $("choices").querySelector("fieldset");
  fieldset.disabled = true;
  sending($("next"), async () => {
    const response = await request({
      accion: "votar",
      boleto: data.boleto,
      elecciones: choices,
    });
    if (response.estado === "enviado") {
      done();
      burst(pass);
      return;
    }
    showIdentity();
    $("status").textContent =
      "Volvé a ingresar con tu pase para cargar la votación actual.";
  }).finally(() => {
    fieldset.disabled = false;
  });
});

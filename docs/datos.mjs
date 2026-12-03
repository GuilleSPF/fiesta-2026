import { supabase } from "./config.mjs";

export const configured = Boolean(supabase.url && supabase.publishableKey);
export const demoCi = "1234567";
export const normalizeCi = (text) =>
  text.replace(/[.\s]/g, "").replace(/^0+/, "");

export async function callFiesta(body) {
  const response = await fetch(
    supabase.url.replace(/\/$/, "") + "/functions/v1/fiesta",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: supabase.publishableKey,
      },
      cache: "no-store",
      referrerPolicy: "no-referrer",
      body: JSON.stringify(body),
    },
  );
  if (!response.ok) throw new Error("No se pudo contactar con la fiesta.");
  return response.json();
}

const demoKey = "fiesta-demo-voto-2026";
const preguntas = [
  {
    id: 1,
    titulo: "¿Quién es té de manzanilla?",
    detalle: "No hace nada, pero cae bien.",
  },
  {
    id: 2,
    titulo: "¿Quién siempre tiene un meme a mano?",
    detalle: "Para cualquier reunión, hay un meme.",
  },
  {
    id: 3,
    titulo: "¿Quién se merece el premio GPS?",
    detalle: "Siempre sabe dónde quedó lo que estamos buscando.",
  },
];
const candidatos = ["Luz", "Dani", "Majo", "Nico"].map((nombre, index) => ({
  id: index + 1,
  nombre,
  foto: "./assets/demo-" + (index + 1) + ".jpg",
}));
export function resetDemo() {
  localStorage.removeItem(demoKey);
}
export async function callDemo(body) {
  if (body.accion === "confirmar") {
    if (normalizeCi(body.ci) !== demoCi) return { estado: "invalido" };
    let destino = { nombre: "Jardín de muestra", zona: "Destino ficticio de la demo", portada: [], fotos: [] };
    const demoOrigin = location.protocol === "http:" && location.port === "8766"
      ? location.origin
      : ["localhost", "127.0.0.1"].includes(location.hostname)
        ? "http://127.0.0.1:8766"
        : null;
    if (demoOrigin) {
      const response = await fetch(demoOrigin + "/demo/confirmar", {
        method: "POST", body: demoCi, cache: "no-store", referrerPolicy: "no-referrer",
      });
      if (!response.ok) throw new Error("Destino no disponible");
      destino = await response.json();
      for (const foto of [...destino.portada, ...destino.fotos]) {
        foto.url = new URL(foto.url, response.url).href;
      }
    }
    if (localStorage.getItem(demoKey)) return { estado: "enviado", destino };
    return { estado: "confirmado", boleto: "muestra", preguntas, candidatos, destino };
  }
  if (localStorage.getItem(demoKey)) return { estado: "enviado" };
  if (
    !preguntas.every((q) =>
      candidatos.some((c) => c.id === body.elecciones[q.id]),
    )
  )
    return { estado: "revisar" };
  localStorage.setItem(demoKey, "1");
  return { estado: "enviado" };
}

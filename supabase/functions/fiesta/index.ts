import { createClient } from "npm:@supabase/supabase-js@2.119.2";

const db = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  },
);
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, apikey",
  "Cache-Control": "no-store",
};
const reply = (value: unknown, status = 200) =>
  Response.json(value, { status, headers });

type Foto = { archivo: string; titulo: string; alt: string; posicion?: string };
async function destinoConfirmado() {
  const bucket = db.storage.from("fiesta-destino");
  const { data: metadata, error } = await bucket.download("destino/destino.json");
  if (error || !metadata) throw new Error("Destino sin configurar");
  const destino = JSON.parse(await metadata.text());
  const fotos: Foto[] = [...destino.portada, ...destino.fotos];
  if (fotos.length) {
    const { data, error } = await bucket.createSignedUrls(
      fotos.map(foto => "destino/" + foto.archivo), 86400,
    );
    if (error || !data) throw new Error("Fotos no disponibles");
    const enlaces = new Map(data.map(item => [item.path, item.signedUrl]));
    const conEnlace = (foto: Foto) => ({
      titulo: foto.titulo, alt: foto.alt, posicion: foto.posicion,
      url: enlaces.get("destino/" + foto.archivo),
    });
    destino.portada = destino.portada.map(conEnlace).filter((foto: {url?: string}) => foto.url);
    destino.fotos = destino.fotos.map(conEnlace).filter((foto: {url?: string}) => foto.url);
  }
  return destino;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return reply({}, 405);
  let body;
  try {
    body = await request.json();
  } catch {
    return reply({}, 400);
  }
  if (!body || typeof body !== "object") return reply({}, 400);
  try {
    if (body.accion === "confirmar") {
      if (
        typeof body.ci !== "string" ||
        body.ci.length > 30 ||
        typeof body.pase !== "string" ||
        !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(body.pase)
      ) {
        return reply({ estado: "invalido" });
      }
      const { data, error } = await db.rpc("fiesta_confirmar", {
        p_ci: body.ci,
        p_pase: body.pase,
      });
      if (error) return reply({}, 503);
      if (data.estado === "confirmado" || data.estado === "enviado") {
        data.destino = await destinoConfirmado();
      }
      if (data.estado === "confirmado") {
        const paths = data.candidatos.flatMap(
          (item: { foto: string | null }) => (item.foto ? [item.foto] : []),
        );
        const signed = paths.length
          ? await db.storage.from("fiesta-fotos").createSignedUrls(paths, 3600)
          : null;
        const photos = new Map(
          signed?.data?.map((item) => [item.path, item.signedUrl]),
        );
        data.candidatos = data.candidatos.map(
          (item: { id: number; nombre: string; foto: string }) => ({
            id: item.id,
            nombre: item.nombre,
            foto: photos.get(item.foto) ?? null,
          }),
        );
      }
      return reply(data);
    }
    if (
      body.accion === "votar" &&
      typeof body.boleto === "string" &&
      /^[0-9a-f]{64}$/.test(body.boleto)
    ) {
      const { data, error } = await db.rpc("fiesta_depositar", {
        p_boleto: body.boleto,
        p_elecciones: body.elecciones,
      });
      return error ? reply({}, 503) : reply({ estado: data });
    }
    return reply({}, 400);
  } catch {
    return reply({}, 503);
  }
});

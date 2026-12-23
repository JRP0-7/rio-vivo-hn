import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { insideHonduras, RIVERS } from "@/lib/domain";
import { classify } from "@/lib/gemini";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_PER_HOUR = 10;

const fail = (message: string, status: number) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Solicitud inválida.", 400);
  const photo = form.get("photo");
  const river = String(form.get("river"));
  const lat = Number(form.get("lat") || NaN);
  const lng = Number(form.get("lng") || NaN);

  if (!(photo instanceof File) || photo.size === 0 || photo.size > MAX_BYTES) return fail("Foto ausente o demasiado grande.", 400);
  if (!(RIVERS as readonly string[]).includes(river)) return fail("Río no válido.", 400);
  if (!insideHonduras(lat, lng)) return fail("La ubicación debe estar dentro de Honduras.", 400);
  const jpeg = Buffer.from(await photo.arrayBuffer());
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8 || jpeg[2] !== 0xff) return fail("Solo se aceptan fotos JPEG.", 400);

  try {
    const supabase = db();
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
    const ip_hash = createHash("sha256").update(ip + process.env.SUPABASE_SERVICE_ROLE_KEY).digest("hex");
    const logged = await supabase.from("attempts").insert({ ip_hash });
    if (logged.error) throw new Error(logged.error.message);
    const since = new Date(Date.now() - 3600_000).toISOString();
    const recent = await supabase.from("attempts").select("id", { count: "exact", head: true }).eq("ip_hash", ip_hash).gte("created_at", since);
    if (recent.error) throw new Error(recent.error.message);
    if ((recent.count ?? 0) > MAX_PER_HOUR) return fail("Demasiados reportes. Intenta más tarde.", 429);

    const result = await classify(jpeg);
    if (!result.pollution) return fail("La IA no detectó contaminación en la foto. Toma otra más cercana.", 422);

    const path = `${crypto.randomUUID()}.jpg`;
    const upload = await supabase.storage.from("photos").upload(path, jpeg, { contentType: "image/jpeg" });
    if (upload.error) throw new Error(upload.error.message);
    const photo_url = supabase.storage.from("photos").getPublicUrl(path).data.publicUrl;

    const { pollution, ...classification } = result;
    const inserted = await supabase.from("reports").insert({ river, lat, lng, photo_url, ...classification });
    if (inserted.error) {
      await supabase.storage.from("photos").remove([path]);
      throw new Error(inserted.error.message);
    }
    return Response.json(classification, { status: 201 });
  } catch (error) {
    console.error(error);
    return fail("No se pudo guardar el reporte. Intenta de nuevo.", 500);
  }
}

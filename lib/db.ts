import { createClient } from "@supabase/supabase-js";
import type { Report } from "./domain.ts";

export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY");
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function listReports(): Promise<Report[]> {
  const { data, error } = await db()
    .from("reports")
    .select("id,created_at,river,lat,lng,photo_url,trash_type,severity,summary,demo")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return data as Report[];
}

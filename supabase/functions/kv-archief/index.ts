// Kopieert de foto's uit oude nieuwsbrieven naar onze eigen opslag, zodat ze blijven bestaan. Enkel voor de beheerder.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const MAG = new Set(["mcusercontent.com", "brand-assets.mailchimp.com", "cdn-images.mailchimp.com", "tamtamtenants.s3-eu-west-1.amazonaws.com", "s7209706.sendpul.se", "app.tamtam.to", "fonts.gstatic.com"]);
const SOORT: Record<string, string> = { "image/png": ".png", "image/jpeg": ".jpg", "image/gif": ".gif", "image/webp": ".webp" };
const soort = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 ? "image/png" : b[0] === 0xff && b[1] === 0xd8 ? "image/jpeg" : b[0] === 0x47 && b[1] === 0x49 ? "image/gif" : b[0] === 0x52 && b[8] === 0x57 ? "image/webp" : "";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
  const { data: ik } = user ? await db.from("kv_team").select("beheer").eq("user_id", user.id).maybeSingle() : { data: null };
  if (!ik?.beheer) return uit({ fout: "Dit kan enkel de beheerder." }, 403);
  const b = await req.json().catch(() => ({})), lijst = (Array.isArray(b.beelden) ? b.beelden : []).slice(0, 40).map(String), o: Record<string, string> = {};
  await Promise.all(lijst.map(async (u: string) => {
    try {
      const x = new URL(u); if (x.protocol !== "https:" || !MAG.has(x.hostname)) return;
      const r = await fetch(x, { redirect: "error", signal: AbortSignal.timeout(20000) }); if (!r.ok) return;
      const d = new Uint8Array(await r.arrayBuffer()), t = soort(d); if (!t || d.length > 8e6) return;
      const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", d))].slice(0, 12).map((y) => y.toString(16).padStart(2, "0")).join(""), pad = h + SOORT[t], st = db.storage.from("kv-mail");
      const { error } = await st.upload(pad, d, { contentType: t, cacheControl: "31536000", upsert: true }); if (error) return;
      o[u] = st.getPublicUrl(pad).data.publicUrl;
    } catch { /* deze foto blijft op haar oude plaats staan */ }
  }));
  return uit({ beelden: o });
});

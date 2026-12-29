// Haalt de publieke agenda van kunst-veredelt.be op en bewaart die in kv_web.
// Geen login nodig: er gaat niets binnen en er komt enkel een telling buiten. Hoogstens één keer per vijf minuten.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const kaal = (s: string) => (s || "").replace(/<[^>]+>/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const G: Record<string, string> = { harmonie: "HM", drumband: "DB", muziekfabriek: "MF" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: laatst } = await db.from("kv_web").select("bijgewerkt").order("bijgewerkt", { ascending: false }).limit(1);
  if (laatst?.[0] && Date.now() - +new Date(laatst[0].bijgewerkt) < 300000) return uit({ ok: true, vers: true });
  const vandaag = new Date().toLocaleDateString("sv", { timeZone: "Europe/Brussels" });
  const r = await fetch(`https://kunst-veredelt.be/wp-json/tribe/events/v1/events?per_page=50&start_date=${vandaag}`, { headers: { "User-Agent": "KV-nieuwsbriefmaker" } }).catch(() => null);
  if (!r?.ok) return uit({ fout: "De website antwoordt niet.", status: r?.status }, 502);
  const j = await r.json(), nu = new Date().toISOString(), rijen = [];
  for (const e of j.events ?? []) {
    const d = e.start_date.slice(0, 10), tot = e.end_date.slice(0, 10), [u, m] = e.start_date.slice(11, 16).split(":");
    const beeld = e.image?.sizes?.large?.url || e.image?.url || "";
    let foto = "";
    if (beeld.startsWith("https://kunst-veredelt.be/")) {
      foto = `web-${e.id}-${e.image.id}`;
      const { data: al } = await db.from("kv_fotos").select("id").eq("id", foto).maybeSingle();
      if (!al) {
        const b = await fetch(beeld).catch(() => null), type = b?.headers.get("content-type") ?? "";
        if (b?.ok && /image\/(jpeg|png)/.test(type)) {
          const data = new Uint8Array(await b.arrayBuffer());
          const { error } = await db.storage.from("kv-fotos").upload(foto + ".jpg", data, { contentType: type.split(";")[0], upsert: true });
          if (error) foto = ""; else await db.from("kv_fotos").upsert({ id: foto, soort: "website", titel: kaal(e.title), door: null });
        } else foto = "";
      }
    }
    rijen.push({ id: e.id, d, e: tot > d ? tot : null, t: kaal(e.title), h: e.all_day ? "" : +u + "u" + (m === "00" ? "" : m),
      p: kaal(e.venue?.venue ?? "").replace(/, Ingelmunster$/, ""), groepen: (e.categories ?? []).map((c: { slug: string }) => G[c.slug]).filter(Boolean),
      url: e.url, foto, uittreksel: kaal(e.excerpt || e.description).slice(0, 300), weg: false, bijgewerkt: nu });
  }
  if (rijen.length) { const { error } = await db.from("kv_web").upsert(rijen); if (error) return uit({ fout: error.message }, 500); }
  await db.from("kv_web").update({ weg: true }).gte("d", vandaag).lt("bijgewerkt", nu);
  return uit({ ok: true, aantal: rijen.length });
});

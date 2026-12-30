// Kijkt na of adressen mail kunnen ontvangen. Enkel het domein gaat naar buiten, nooit het volledige adres.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
/* true = kan zeker geen mail ontvangen; bij twijfel false */
async function geenMail(d: string) {
  try {
    const vraag = async (t: string) => (await fetch(`https://dns.google/resolve?name=${encodeURIComponent(d)}&type=${t}`, { signal: AbortSignal.timeout(4000) })).json();
    const mx = await vraag("MX");
    if (mx.Status === 3) return true;
    if (mx.Status !== 0) return false;
    const r = (mx.Answer ?? []).filter((x: { type: number }) => x.type === 15).map((x: { data: string }) => x.data.trim());
    if (r.length) return r.every((x: string) => x.split(" ").pop() === ".");
    const a = await vraag("A");
    return a.Status === 0 && !(a.Answer ?? []).some((x: { type: number }) => x.type === 1);
  } catch { return false; }
}
/* geblokkeerd in Brevo: zelf uitgeschreven, of bestaat de mailbox niet? */
async function onbestaand(e: string) {
  try {
    const r = await fetch("https://api.brevo.com/v3/contacts/" + encodeURIComponent(e), { headers: { "api-key": Deno.env.get("BREVO_API_KEY")!, accept: "application/json" } });
    return r.ok && !!(await r.json()).statistics?.hardBounces?.length;
  } catch { return false; }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
  const { data: ik } = user ? await db.from("kv_team").select("user_id").eq("user_id", user.id).maybeSingle() : { data: null };
  if (!ik) return uit({ fout: "Meld je eerst aan." }, 403);
  const b = await req.json().catch(() => ({})), rij = (x: unknown, n: number) => [...new Set((Array.isArray(x) ? x : []).map((y) => String(y).toLowerCase()))].slice(0, n);
  const zeef = async (l: string[], f: (x: string) => Promise<boolean>) => { const o: string[] = []; for (let i = 0; i < l.length; i += 20) await Promise.all(l.slice(i, i + 20).map(async (x) => { if (await f(x)) o.push(x); })); return o; };
  return uit({ weg: await zeef(rij(b.domeinen, 300).filter((x) => /^[a-z0-9.-]{3,120}$/.test(x)), geenMail), fout: await zeef(rij(b.geblokkeerd, 40), onbestaand) });
});

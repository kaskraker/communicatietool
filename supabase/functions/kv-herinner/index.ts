// Herinnert wie nog niet antwoordde. De databank roept dit elke dag om 18 uur op met een eigen sleutel; het team kan het ook voor één activiteit.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
type Rij = { endpoint: string; sub: webpush.PushSubscription; moment: string; titel: string; dag: string; uur: string; lid: string; voornaam: string; eigen: boolean };
const DG = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"], MD = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const vandaag = (n = 0) => new Date(Date.now() + n * 864e5).toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" });
const wanneer = (r: Rij) => { const d = new Date(r.dag + "T12:00:00Z"), t = r.dag === vandaag() ? "vandaag" : r.dag === vandaag(1) ? "morgen" : `${DG[d.getUTCDay()]} ${d.getUTCDate()} ${MD[d.getUTCMonth()]}`; return t + (r.uur ? ` om ${r.uur}` : ""); };
const enz = (l: string[]) => l.length > 1 ? l.slice(0, -1).join(", ") + " en " + l.at(-1) : l[0];
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const geheim = async (id: string) => (await db.from("kv_geheim").select("inhoud").eq("id", id).maybeSingle()).data?.inhoud;
    const s = req.headers.get("x-kv-sleutel"), b = await req.json().catch(() => ({}));
    let moment: string | null = null;
    if (s) { if (s !== (await geheim("herinner"))?.sleutel) return uit({ fout: "nee" }, 403); }
    else {
      const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
      moment = String(b.moment ?? "");
      if (!user || !/^[0-9a-f-]{36}$/.test(moment) || !(await db.rpc("kv_mag_herinner", { p_user: user.id, p_moment: moment })).data) return uit({ fout: "Je mag hier geen herinnering voor sturen." }, 403);
    }
    const { data, error } = await db.rpc("kv_herinneringen", { p_moment: moment });
    if (error) throw error;
    const rijen = (data ?? []) as Rij[];
    if (!rijen.length) return uit({ ok: true, leden: 0 });
    const sleutel = moment ?? "dag";
    if (!(await db.rpc("kv_herinner_claim", { p_sleutel: sleutel })).data) return uit({ fout: "Vandaag is er al een herinnering gestuurd." }, 409);
    const k = await geheim("push"); if (!k) return uit({ ok: true, leden: 0 });
    /* één melding per toestel, ook voor een gezin of voor meer activiteiten */
    const per = new Map<string, Rij[]>(); for (const r of rijen) per.set(r.endpoint, [...(per.get(r.endpoint) ?? []), r]);
    const klaar = new Set<string>(), weg: string[] = [], lijst = [...per.values()];
    for (let i = 0; i < lijst.length; i += 25) await Promise.all(lijst.slice(i, i + 25).map(async (l) => {
      const m = [...new Map(l.map((r) => [r.moment, r])).values()], wie = [...new Set(l.map((r) => r.voornaam))], zelf = l.every((r) => r.eigen) && wie.length === 1;
      const titel = zelf ? "Ben je erbij?" : `${wie.length > 1 ? "Zijn" : "Is"} ${enz(wie)} erbij?`, tekst = m.length > 3 ? `Je moet nog op ${m.length} activiteiten antwoorden.` : m.map((r) => `${r.titel}, ${wanneer(r)}.`).join("\n");
      try {
        const d = webpush.generateRequestDetails(l[0].sub, JSON.stringify({ titel, tekst, url: "/leden/" }), { vapidDetails: { subject: "mailto:info@kunst-veredelt.be", ...k }, TTL: 43200, urgency: "normal" });
        const r = await fetch(d.endpoint, { method: "POST", headers: d.headers as Record<string, string>, body: d.body });
        if (r.ok) l.forEach((x) => klaar.add(x.lid)); else if (r.status === 404 || r.status === 410) weg.push(l[0].endpoint); else console.error("push", r.status, (await r.text()).slice(0, 200));
      } catch (e) { console.error("push", e); }
    }));
    if (weg.length) await db.from("kv_push").delete().in("endpoint", weg);
    await db.from("kv_herinnerd").update({ aantal: klaar.size }).eq("dag", vandaag()).eq("sleutel", sleutel);
    return uit({ ok: true, leden: klaar.size });
  } catch (e) { console.error(e); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
});

// Meldingen op de gsm (web push). De sleutel wordt hier één keer gemaakt en blijft in de databank; de app krijgt enkel het openbare deel.
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const GR = ["HM", "DB", "MF"];
type Sub = { endpoint: string; keys: { p256dh: string; auth: string } };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
    if (!user) return uit({ fout: "Meld je opnieuw aan." }, 401);
    const lees = async () => (await db.from("kv_geheim").select("inhoud").eq("id", "push").maybeSingle()).data?.inhoud as { publicKey: string; privateKey: string } | undefined;
    let k = await lees();
    if (!k) { await db.from("kv_geheim").upsert({ id: "push", inhoud: webpush.generateVAPIDKeys() }, { onConflict: "id", ignoreDuplicates: true }); k = await lees(); }
    if (!k) throw new Error("geen sleutel");
    const b = await req.json().catch(() => ({}));
    if (b.actie === "sleutel") return uit({ sleutel: k.publicKey });
    const stuur = async (subs: Sub[], inhoud: Record<string, string>) => {
      let ok = 0; const weg: string[] = [];
      for (let i = 0; i < subs.length; i += 25) await Promise.all(subs.slice(i, i + 25).map(async (s) => {
        try {
          const d = webpush.generateRequestDetails(s, JSON.stringify(inhoud), { vapidDetails: { subject: "mailto:info@kunst-veredelt.be", ...k! }, TTL: 86400, urgency: "high" });
          const r = await fetch(d.endpoint, { method: "POST", headers: d.headers as Record<string, string>, body: d.body });
          if (r.ok) ok++; else { if (r.status === 404 || r.status === 410) weg.push(s.endpoint); else console.error("push", r.status, (await r.text()).slice(0, 200)); }
        } catch (e) { console.error("push", e); }
      }));
      /* toestellen die de app niet meer hebben */
      if (weg.length) await db.from("kv_push").delete().in("endpoint", weg);
      return ok;
    };
    if (b.actie === "proef") {
      const { data } = await db.from("kv_push").select("sub").eq("user_id", user.id);
      return uit({ ok: true, aantal: await stuur((data ?? []).map((x) => x.sub), { titel: "De meldingen werken", tekst: "Zo laten we je weten als er iets wijzigt.", url: "/" }) });
    }
    if (b.actie === "stuur") {
      const { data: ik } = await db.from("kv_team").select("naam,beheer,kalender").eq("user_id", user.id).maybeSingle();
      if (!ik?.beheer && !ik?.kalender) return uit({ fout: "Je mag geen berichten sturen." }, 403);
      const s = (x: unknown, n: number) => String(x ?? "").trim().replace(/\s+/g, " ").slice(0, n), titel = s(b.titel, 80), tekst = s(b.tekst, 300);
      const groepen = [...new Set((Array.isArray(b.groepen) ? b.groepen : []).map(String))].filter((g) => GR.includes(g)), voor = (groepen.length === 1 || groepen.includes("DB")) && Array.isArray(b.voor) && b.voor.length ? b.voor.map(String).slice(0, 5) : null;
      if (!titel) return uit({ fout: "Vul een titel in." }, 400);
      if (!groepen.length) return uit({ fout: "Kies voor wie het is." }, 400);
      const { data: o, error } = await db.rpc("kv_ontvangers", { p_groepen: groepen, p_voor: voor });
      if (error) throw error;
      const subs = [...new Map((o ?? []).filter((x: { endpoint: string | null }) => x.endpoint).map((x: { endpoint: string; sub: Sub }) => [x.endpoint, x.sub])).values()] as Sub[];
      const { data: r, error: f } = await db.from("kv_berichten").insert({ wie: ik.naam, titel, tekst, groepen, voor, kal: b.kal ? s(b.kal, 60) : null }).select("id").single();
      if (f) throw f;
      const aantal = await stuur(subs, { titel, tekst, url: "/leden/" });
      await db.from("kv_berichten").update({ toestellen: aantal }).eq("id", r.id);
      return uit({ ok: true, aantal });
    }
    return uit({ fout: "Onbekende vraag." }, 400);
  } catch (e) { console.error(e); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
});

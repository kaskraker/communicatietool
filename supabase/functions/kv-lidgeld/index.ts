// Mailt wie zijn lidgeld nog niet betaalde, met het eigen bedrag en de eigen mededeling. Met proef:true komt enkel een voorbeeld terug.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const MD = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];
const dag = (k: string) => `${+k.slice(8)} ${MD[+k.slice(5, 7) - 1]} ${k.slice(0, 4)}`;
const euro = (n: number) => "€ " + (n % 1 ? n.toFixed(2).replace(".", ",") : String(n));
/* gestructureerde mededeling: twee cijfers werkjaar, lidnummer, controlegetal */
const mede = (wj: string, nr: number) => { const b = wj.slice(2, 4) + String(nr).padStart(8, "0"), c = String(Number(BigInt(b) % 97n) || 97).padStart(2, "0"), t = b + c; return `+++${t.slice(0, 3)}/${t.slice(3, 7)}/${t.slice(7)}+++`; };
type Lid = { id: string; nr: number; naam: string; mails: string[]; groepen: Record<string, string>; ouders: { naam: string; mail: string }[]; gestopt: string | null };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
    const { data: ik } = user ? await db.from("kv_team").select("beheer,leden").eq("user_id", user.id).maybeSingle() : { data: null };
    if (!ik?.beheer && !ik?.leden) return uit({ fout: "Je hebt geen toegang tot de leden." }, 403);
    const b = await req.json().catch(() => ({})), ids = new Set((Array.isArray(b.leden) ? b.leden : []).map(String));
    const [{ data: w }, { data: r, error: e1 }, { data: l, error: e2 }] = await Promise.all([db.from("kva_werkjaar").select("*").eq("id", String(b.werkjaar)).maybeSingle(), db.from("kva_lidgeld").select("*").eq("werkjaar", String(b.werkjaar)), db.from("kva_leden").select("id,nr,naam,mails,groepen,ouders,gestopt").limit(1000)]);
    if (!w || e1 || e2) return uit({ fout: "Het werkjaar is niet gevonden." }, 404);
    if (!w.rekening) return uit({ fout: "Vul eerst het rekeningnummer in, bij Instellen." }, 409);
    const nu = new Date().toISOString().slice(0, 10), rij = new Map((r ?? []).map((x) => [x.lid, x]));
    /* wie intussen betaalde, krijgt niets meer */
    const wie = (l as Lid[]).filter((x) => ids.has(x.id) && !rij.get(x.id)?.betaald_op).map((x) => ({ x, bedrag: Number(rij.get(x.id)?.bedrag ?? Math.max(0, ...Object.keys(x.groepen).map((g) => Number(w.bedragen[g]) || 0))) })).filter((y) => y.bedrag > 0 && y.x.mails.length);
    const html = ({ x, bedrag }: { x: Lid; bedrag: number }) => {
      const ouder = x.ouders?.length ? x.ouders.map((o) => o.naam.split(" ")[0]).join(" en ") : "", vn = x.naam.split(" ")[0], laat = w.vervalt && w.vervalt < nu;
      const regel = (a: string, c: string) => `<tr><td style="padding:5px 22px 5px 0;color:#5f5b54">${a}</td><td style="padding:5px 0;font-weight:bold">${esc(c)}</td></tr>`;
      return `<div style="font:16px/1.55 Helvetica,Arial,sans-serif;color:#272727;max-width:560px"><p>Dag ${esc(ouder || vn)}</p><p>Het lidgeld van ${ouder ? esc(vn) : "jou"} voor het werkjaar ${w.id} is nog niet betaald.${w.vervalt ? laat ? ` Dat kon tot ${dag(w.vervalt)}. Wil je het deze week in orde brengen?` : ` Wil je dat in orde brengen voor ${dag(w.vervalt)}?` : ""}</p><table cellpadding="0" cellspacing="0" style="font:inherit;margin:18px 0">${regel("Bedrag", euro(bedrag))}${regel("Rekeningnummer", w.rekening)}${regel("Op naam van", "Kunst Veredelt")}${regel("Mededeling", mede(w.id, x.nr))}</table><p>Heb je net betaald? Dan mag je deze mail negeren.</p><p>Muzikale groeten<br>Kunst Veredelt</p></div>`;
    };
    if (b.proef) return uit({ aantal: wie.length, html: wie.length ? html(wie[0]) : "", naam: wie[0]?.x.naam ?? "" });
    if (wie.length > 280) return uit({ fout: "Brevo laat 300 mails per dag toe. Kies een groep en stuur in delen." }, 409);
    /* verzonnen proefadressen krijgen nooit mail */
    const echt = wie.map((y) => ({ ...y, naar: y.x.mails.filter((m) => !m.endsWith("@voorbeeld.be")) })).filter((y) => y.naar.length);
    if (!echt.length) return uit({ fout: "Dit zijn enkel verzonnen adressen. Er is niets verstuurd." }, 409);
    const h = { "api-key": Deno.env.get("BREVO_API_KEY")!, accept: "application/json", "content-type": "application/json" };
    const af = ((await (await fetch("https://api.brevo.com/v3/senders", { headers: h })).json()).senders ?? []).filter((x: { active: boolean }) => x.active), van = af.find((x: { email: string }) => x.email.endsWith("@kunst-veredelt.be")) ?? af[0];
    if (!van) return uit({ fout: "Er is in Brevo nog geen bevestigde afzender." }, 409);
    let ok = 0; const mis: string[] = [];
    for (const y of echt) {
      const a = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: h, body: JSON.stringify({ sender: { name: "Kunst Veredelt", email: van.email }, replyTo: { email: "info@kunst-veredelt.be" }, to: y.naar.map((email) => ({ email })), subject: `Lidgeld ${w.id} van ${y.x.naam}`, htmlContent: html(y) }) });
      if (a.ok) { ok++; await db.from("kva_lidgeld").upsert({ werkjaar: w.id, lid: y.x.id, herinnerd_op: nu }, { onConflict: "werkjaar,lid" }); } else { mis.push(y.x.naam); console.error("brevo", a.status, await a.text()); if (a.status === 401 || a.status === 403 || a.status === 429) break; }
    }
    if (!ok) return uit({ fout: "Brevo kon de mails niet versturen." }, 502);
    return uit({ ok: true, aantal: ok, mis });
  } catch (e) { console.error(e); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
});

// Openbaar inschrijfformulier. Schrijft enkel in de wachtrij kva_inschrijving en geeft nooit gegevens terug.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "https://app.kunst-veredelt.be", "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const G: Record<string, string> = { HM: "Harmonie", DB: "Drumband", MF: "Muziekfabriek" };
const s = (x: unknown, n: number) => String(x ?? "").trim().replace(/\s+/g, " ").slice(0, n);
const mailOk = (e: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e), telOk = (t: string) => /^[+\d][\d\s./()-]{7,24}$/.test(t);
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
class Fout extends Error {}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return uit({ fout: "Onbekende actie." }, 405);
  try {
    const ruw = await req.text(); if (ruw.length > 8000) throw new Fout("Dit is te lang.");
    let b; try { b = JSON.parse(ruw); } catch { throw new Fout("Dat lukte niet."); }
    /* een robot vult ook het verborgen vak in */
    if (b.website) return uit({ ok: true });
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: st } = await db.from("kv_instelling").select("inhoud").eq("id", 1).maybeSingle(), inst = (st?.inhoud ?? {}) as Record<string, unknown>;
    if (inst.inschrijven === false) throw new Fout("Inschrijven via deze pagina kan nu niet.");
    const naam = s(b.naam, 80), geboren = s(b.geboren, 10), tel = s(b.tel, 25), mail = s(b.mail, 120).toLowerCase(), groepen: Record<string, string> = {};
    for (const [k, v] of Object.entries((b.groepen ?? {}) as Record<string, unknown>)) if (G[k]) groepen[k] = k === "DB" ? "" : s(v, 40);
    if (!naam.includes(" ")) throw new Fout("Vul je voornaam en naam in.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(geboren) || isNaN(+new Date(geboren)) || geboren < "1900-01-01" || geboren > new Date().toISOString().slice(0, 10)) throw new Fout("De geboortedatum klopt niet.");
    if (!Object.keys(groepen).length) throw new Fout("Kies minstens één groep.");
    const nu = new Date(), kind = new Date(geboren) > new Date(Date.UTC(nu.getUTCFullYear() - 18, nu.getUTCMonth(), nu.getUTCDate()));
    const ouders = (Array.isArray(b.ouders) ? b.ouders : []).slice(0, 3).map((o: Record<string, unknown>) => ({ naam: s(o?.naam, 80), mail: s(o?.mail, 120).toLowerCase(), tel: s(o?.tel, 25) })).filter((o: { naam: string; mail: string; tel: string }) => o.naam || o.mail || o.tel);
    if (kind && !ouders.length) throw new Fout("Vul de gegevens van een ouder in.");
    if (!kind && (!tel || !mail)) throw new Fout("Vul je gsm-nummer en e-mailadres in.");
    if (mail && !mailOk(mail)) throw new Fout("Het e-mailadres klopt niet.");
    if (tel && !telOk(tel)) throw new Fout("Het gsm-nummer klopt niet.");
    ouders.forEach((o: { naam: string; mail: string; tel: string }, i: number) => { if (!o.naam) throw new Fout("Vul de naam van de ouder in."); if (i === 0 && (!o.mail || !o.tel)) throw new Fout(`Vul het gsm-nummer en e-mailadres van ${o.naam} in.`); if (o.mail && !mailOk(o.mail)) throw new Fout(`Het e-mailadres van ${o.naam} klopt niet.`); if (o.tel && !telOk(o.tel)) throw new Fout(`Het gsm-nummer van ${o.naam} klopt niet.`); });
    const a = (b.adres ?? {}) as Record<string, unknown>, adres = { straat: s(a.straat, 100), postcode: s(a.postcode, 10), gemeente: s(a.gemeente, 60) };
    if (!adres.straat || !adres.postcode || !adres.gemeente) throw new Fout("Vul het volledige adres in.");
    const foto = b.foto === "ja" || b.foto === "nee" ? b.foto : "";
    if (inst.foto !== false && !foto) throw new Fout("Kies of we foto’s mogen gebruiken.");
    /* rem tegen misbruik: hoogstens 40 per uur en 300 wachtend */
    const t = (q: number) => new Date(Date.now() - q).toISOString();
    const [u, w] = await Promise.all([db.from("kva_inschrijving").select("id", { count: "exact", head: true }).gte("sinds", t(36e5)), db.from("kva_inschrijving").select("id", { count: "exact", head: true })]);
    if ((u.count ?? 0) >= 40 || (w.count ?? 0) >= 300) return uit({ fout: "Het is nu erg druk. Probeer het over een uur opnieuw." }, 429);
    const { error } = await db.from("kva_inschrijving").insert({ gegevens: { naam, geboren, tel, mails: mail ? [mail] : [], adres, groepen, ouders: kind ? ouders : [], foto } });
    if (error) { console.error(error); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
    /* wie de leden beheert krijgt een mailtje, zonder adres of telefoonnummer erin; lukt dat niet, dan staat de inschrijving toch klaar in de app */
    if (inst.melding !== false) try {
      const sleutel = Deno.env.get("BREVO_API_KEY"); if (!sleutel) throw new Error("geen sleutel");
      const h = { "api-key": sleutel, accept: "application/json", "content-type": "application/json" };
      const { data: team } = await db.from("kv_team").select("email").or("beheer.eq.true,leden.eq.true");
      const af = ((await (await fetch("https://api.brevo.com/v3/senders", { headers: h })).json()).senders ?? []).filter((x: { active: boolean }) => x.active), van = af.find((x: { email: string }) => x.email.endsWith("@kunst-veredelt.be")) ?? af[0];
      if (team?.length && van) {
        const wat = Object.keys(groepen).map((k) => G[k]).join(", ");
        const r = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: h, body: JSON.stringify({ sender: { name: "Kunst Veredelt", email: van.email }, to: [{ email: van.email }], bcc: team.map((x) => ({ email: x.email })).slice(0, 50), subject: `Nieuwe inschrijving: ${naam}`, htmlContent: `<div style="font:16px/1.5 Helvetica,Arial,sans-serif;color:#272727"><p>De gegevens van <b>${esc(naam)}</b> (${wat}) zijn ingevuld.</p><p><a href="https://app.kunst-veredelt.be" style="color:#272727">Kijk ze na in de app</a>, bij Leden.</p></div>` }) });
        if (!r.ok) console.error("brevo", r.status, await r.text());
      }
    } catch (e) { console.error("melding", (e as Error).message); }
    return uit({ ok: true });
  } catch (e) { if (e instanceof Fout) return uit({ fout: e.message }, 400); console.error(e); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
});

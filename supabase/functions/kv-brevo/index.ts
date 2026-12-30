// Lezers en verzending via Brevo. De sleutel staat enkel hier (BREVO_API_KEY), nooit in de app.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const NAAM: Record<string, string> = { HM: "KV Harmonie", DB: "KV Drumband", MF: "KV Muziekfabriek", F: "KV Fans" };
/* een brief aan iedereen gaat naar de drie ledenlijsten; Brevo stuurt elk adres maar één keer */
const LEDEN = ["HM", "DB", "MF"];
const mailOk = (e: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e);
class Fout extends Error { constructor(m: string, public s = 502) { super(m); } }
async function brevo(pad: string, methode = "GET", body?: unknown) {
  const r = await fetch("https://api.brevo.com/v3" + pad, { method: methode, headers: { "api-key": Deno.env.get("BREVO_API_KEY")!, accept: "application/json", "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : {}; } catch { /* geen json */ }
  if (!r.ok) throw new Fout("Brevo: " + (j?.message ?? "fout " + r.status));
  return j;
}
async function lijsten() {
  const m: Record<string, { id: number; aantal: number }> = {}, alle = [];
  for (let o = 0; ; o += 50) { const j = await brevo(`/contacts/lists?limit=50&offset=${o}`); alle.push(...(j.lists ?? [])); if ((j.lists ?? []).length < 50) break; }
  for (const [g, n] of Object.entries(NAAM)) { const l = alle.find((x) => x.name === n); if (l) m[g] = { id: l.id, aantal: l.uniqueSubscribers ?? l.totalSubscribers ?? 0 }; }
  const mist = Object.keys(NAAM).filter((g) => !m[g]);
  if (mist.length) {
    const f = (await brevo("/contacts/folders?limit=50")).folders ?? [];
    const map = f.find((x: { name: string }) => x.name === "Kunst Veredelt")?.id ?? (await brevo("/contacts/folders", "POST", { name: "Kunst Veredelt" })).id;
    for (const g of mist) m[g] = { id: (await brevo("/contacts/lists", "POST", { name: NAAM[g], folderId: map })).id, aantal: 0 };
  }
  return m;
}
/* Brevo stuurt een test enkel naar iemand die in een lijst staat; deze lijst telt nergens mee als lezers */
async function testlijst() {
  for (let o = 0; ; o += 50) { const l = (await brevo(`/contacts/lists?limit=50&offset=${o}`)).lists ?? [], t = l.find((x: { name: string }) => x.name === "KV Test"); if (t) return t.id; if (l.length < 50) break; }
  const f = ((await brevo("/contacts/folders?limit=50")).folders ?? []).find((x: { name: string }) => x.name === "Kunst Veredelt")?.id;
  return (await brevo("/contacts/lists", "POST", { name: "KV Test", folderId: f })).id;
}
async function ledental(m: Record<string, { id: number; aantal: number }>) {
  const s = new Set<string>();
  await Promise.all(LEDEN.filter((g) => m[g].aantal).map(async (g) => {
    for (let o = 0; o < 5000; o += 500) { const c = (await brevo(`/contacts/lists/${m[g].id}/contacts?limit=500&offset=${o}`)).contacts ?? []; c.forEach((x: { email: string }) => s.add(x.email)); if (c.length < 500) break; }
  }));
  return s.size;
}
async function afzender() {
  const s = ((await brevo("/senders")).senders ?? []).filter((x: { active: boolean }) => x.active);
  const a = s.find((x: { email: string }) => x.email.endsWith("@kunst-veredelt.be")) ?? s[0];
  if (!a) throw new Fout("Er is in Brevo nog geen bevestigde afzender.", 409);
  return a as { name: string; email: string };
}
async function velden() {
  const n = ((await brevo("/contacts/attributes")).attributes ?? []).map((x: { name: string }) => x.name);
  return { voor: ["FIRSTNAME", "VOORNAAM", "PRENOM"].find((x) => n.includes(x)), achter: ["LASTNAME", "ACHTERNAAM", "NOM"].find((x) => n.includes(x)) };
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
    const { data: ik } = user ? await db.from("kv_team").select("*").eq("user_id", user.id).maybeSingle() : { data: null };
    if (!ik) return uit({ fout: "Meld je eerst aan." }, 403);
    if (!Deno.env.get("BREVO_API_KEY")) return uit({ gekoppeld: false });
    const b = await req.json().catch(() => ({})), g = String(b.groep ?? "");
    if (b.actie !== "status" && b.actie !== "resultaat" && b.actie !== "cijfers" && b.actie !== "los" && !NAAM[g] && !(g === "A" && ["test", "verstuur", "plan"].includes(b.actie))) return uit({ fout: "Onbekende groep." }, 400);
    /* namen en adressen zien of wijzigen is een apart recht, net als nieuwsbrieven versturen */
    if (["lezers", "toevoegen", "weg"].includes(b.actie) && !ik.beheer && !ik.leden) return uit({ fout: "Je hebt geen toegang tot de leden." }, 403);
    if (["test", "verstuur", "plan", "los", "cijfers", "resultaat"].includes(b.actie) && !ik.beheer && !ik.brieven) return uit({ fout: "Je hebt geen toegang tot de nieuwsbrieven." }, 403);
    if (b.actie === "status") {
      const l = await lijsten(), acc = await brevo("/account"); let a = null; try { a = await afzender(); } catch { /* nog geen afzender */ }
      return uit({ gekoppeld: true, aantallen: { ...Object.fromEntries(Object.entries(l).map(([k, v]) => [k, v.aantal])), A: await ledental(l) }, afzender: a?.email ?? "", eigenDomein: !!a?.email.endsWith("@kunst-veredelt.be"), plan: acc.plan ?? [] });
    }
    if (b.actie === "lezers") {
      const id = (await lijsten())[g].id, uitvoer = [], v = await velden();
      for (let o = 0; o < 5000; o += 500) {
        const j = await brevo(`/contacts/lists/${id}/contacts?limit=500&offset=${o}`);
        for (const c of j.contacts ?? []) uitvoer.push({ email: c.email, naam: [c.attributes?.[v.voor ?? ""], c.attributes?.[v.achter ?? ""]].filter(Boolean).join(" "), uit: !!c.emailBlacklisted });
        if ((j.contacts ?? []).length < 500) break;
      }
      return uit({ lezers: uitvoer });
    }
    if (b.actie === "toevoegen") {
      const m = (Array.isArray(b.mensen) ? b.mensen : []).map((x: { email: string; naam: string }) => ({ email: String(x.email ?? "").trim().toLowerCase(), naam: String(x.naam ?? "").trim().slice(0, 100) })).filter((x: { email: string }) => mailOk(x.email)).slice(0, 2000);
      if (!m.length) return uit({ fout: "Geen geldig e-mailadres gevonden." }, 400);
      const id = (await lijsten())[g].id, v = await velden();
      const attr = (n: string) => { const [a, ...r] = n.split(/\s+/), o: Record<string, string> = {}; if (a && v.voor) o[v.voor] = a; if (r.length && v.achter) o[v.achter] = r.join(" "); return o; };
      if (m.length <= 20) for (const x of m) await brevo("/contacts", "POST", { email: x.email, attributes: attr(x.naam), listIds: [id], updateEnabled: true });
      else await brevo("/contacts/import", "POST", { jsonBody: m.map((x: { email: string; naam: string }) => ({ email: x.email, attributes: attr(x.naam) })), listIds: [id], updateExistingContacts: true, emptyContactsAttributes: false });
      return uit({ ok: true, aantal: m.length, later: m.length > 20 });
    }
    if (b.actie === "weg") {
      await brevo(`/contacts/lists/${(await lijsten())[g].id}/contacts/remove`, "POST", { emails: [String(b.email)] });
      return uit({ ok: true });
    }
    if (b.actie === "test" || b.actie === "verstuur" || b.actie === "plan") {
      const html = String(b.html ?? ""), subject = String(b.onderwerp ?? "").trim().slice(0, 200);
      if (!subject) return uit({ fout: "Vul eerst een onderwerp in." }, 400);
      if (html.length < 500 || html.length > 900000 || !html.includes("{{ unsubscribe }}")) return uit({ fout: "De mail is niet volledig." }, 400);
      const a = await afzender(), l = await lijsten(), test = b.actie === "test";
      const basis = { sender: { name: "Kunst Veredelt", email: a.email }, replyTo: a.email, subject, htmlContent: html, previewText: String(b.voorproef ?? "").slice(0, 150) || undefined };
      if (test) {
        const v = await velden();
        await brevo("/contacts", "POST", { email: ik.email, attributes: v.voor ? { [v.voor]: ik.naam } : {}, listIds: [await testlijst()], updateEnabled: true });
        const c = await brevo("/emailCampaigns", "POST", { ...basis, name: "Test van " + ik.naam });
        /* een nieuw contact is soms pas na enkele tellen bekend */
        try {
          for (let k = 0; ; k++) try { await brevo(`/emailCampaigns/${c.id}/sendTest`, "POST", { emailTo: [ik.email] }); break; } catch (e) { if (k > 2 || !/non-existent/.test((e as Error).message)) throw e; await new Promise((z) => setTimeout(z, 2500)); }
        }
        finally { await brevo(`/emailCampaigns/${c.id}`, "DELETE").catch(() => 0); }
        return uit({ ok: true, naar: ik.email });
      }
      const doel = g === "A" ? LEDEN : [g], aantal = g === "A" ? await ledental(l) : l[g].aantal, plan = b.actie === "plan", op = new Date(String(b.op ?? ""));
      if (!aantal) return uit({ fout: "Deze groep heeft nog geen lezers." }, 409);
      if (plan && !(op.getTime() > Date.now() + 120000 && op.getTime() < Date.now() + 366 * 864e5)) return uit({ fout: "Kies een later tijdstip." }, 400);
      const stand = plan ? { gepland: op.toISOString() } : { verzonden: new Date().toISOString() };
      const { data: brief } = await db.from("kv_brieven").update({ ...stand, door: user!.id }).eq("id", String(b.id)).eq("inhoud->>g", g).is("verzonden", null).is("gepland", null).select("id");
      if (!brief?.length) return uit({ fout: "Deze nieuwsbrief is al verstuurd of ingepland, of bestaat niet meer." }, 409);
      let id = 0;
      try {
        id = (await brevo("/emailCampaigns", "POST", { ...basis, name: subject, recipients: { listIds: doel.map((x) => l[x].id) }, ...(plan && { scheduledAt: op.toISOString() }) })).id;
        if (!plan) await brevo(`/emailCampaigns/${id}/sendNow`, "POST");
      } catch (e) {
        await db.from("kv_brieven").update({ verzonden: null, gepland: null }).eq("id", String(b.id));
        if (id) await brevo(`/emailCampaigns/${id}`, "DELETE").catch(() => 0);
        throw e;
      }
      await db.from("kv_brieven").update({ campagne: id }).eq("id", String(b.id));
      return uit({ ok: true, aantal });
    }
    if (b.actie === "los") {
      const { data: br } = await db.from("kv_brieven").select("campagne,gepland,verzonden").eq("id", String(b.id)).maybeSingle();
      if (!br?.gepland || br.verzonden) return uit({ fout: "Deze nieuwsbrief is niet ingepland." }, 409);
      if (new Date(br.gepland).getTime() < Date.now() + 60000) return uit({ fout: "Te laat: deze nieuwsbrief vertrekt nu of is al vertrokken." }, 409);
      if (!br.campagne) return uit({ fout: "Het inplannen is nog bezig. Probeer het zo dadelijk opnieuw." }, 409);
      /* pas vrijgeven als Brevo zeker niets meer verstuurt */
      await brevo(`/emailCampaigns/${br.campagne}/status`, "PUT", { status: "suspended" });
      const st = (await brevo(`/emailCampaigns/${br.campagne}`)).status;
      if (st !== "suspended" && st !== "draft") return uit({ fout: "Brevo kon de brief niet tegenhouden. Kijk het na in Brevo zelf." }, 502);
      await db.from("kv_brieven").update({ gepland: null, campagne: null }).eq("id", String(b.id));
      return uit({ ok: true });
    }
    if (b.actie === "cijfers") {
      const { data: br } = await db.from("kv_brieven").select("id,campagne").not("campagne", "is", null), c = (await brevo("/emailCampaigns?status=sent&statistics=globalStats&limit=50&sort=desc")).campaigns ?? [], o: Record<string, unknown> = {};
      for (const x of br ?? []) { const s = c.find((y: { id: number }) => y.id === x.campagne)?.statistics?.globalStats; if (s?.delivered) o[x.id] = { aangekomen: s.delivered, geopend: s.uniqueViews ?? 0 }; }
      return uit({ cijfers: o });
    }
    if (b.actie === "resultaat") {
      const { data: br } = await db.from("kv_brieven").select("campagne").eq("id", String(b.id)).maybeSingle();
      if (!br?.campagne) return uit({ fout: "Nog geen resultaat." }, 404);
      const s = (await brevo(`/emailCampaigns/${br.campagne}?statistics=globalStats`)).statistics?.globalStats ?? {};
      return uit({ aangekomen: s.delivered ?? 0, geopend: s.uniqueViews ?? 0, geklikt: s.uniqueClicks ?? 0, uitgeschreven: s.unsubscriptions ?? 0 });
    }
    return uit({ fout: "Onbekende actie." }, 400);
  } catch (e) { return uit({ fout: (e as Error).message }, e instanceof Fout ? e.s : 500); }
});

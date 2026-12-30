// Eén ledenlijst: bewaart personen in kva_leden en dirigenten in kva_leiding, en houdt de mailgroepen in Brevo gelijk.
// Raakt in Brevo enkel adressen aan die bij de gewijzigde persoon horen of hoorden.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const NAAM: Record<string, string> = { HM: "KV Harmonie", DB: "KV Drumband", MF: "KV Muziekfabriek" }, GR = Object.keys(NAAM);
const WAT = ["HM", "MF", "DB:Starters", "DB:Gevorderden"], DEEL = ["Starters", "Gevorderden"];
const mailOk = (e: string) => /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(e), telOk = (t: string) => /^[+\d][\d\s./()-]{7,24}$/.test(t);
/* verzonnen proefadressen gaan nooit naar Brevo */
const echt = (e: string) => !e.endsWith("@voorbeeld.be");
type Ouder = { id: string; naam: string; mail: string; tel: string };
type Fiche = { geboren?: string | null; tel?: string; adres?: Record<string, string>; foto?: string | null; foto_op?: string | null };
type Lid = { id?: string; naam: string; mails: string[]; groepen: Record<string, string>; gestopt?: string | null; ouders?: Ouder[]; foto?: string | null; fiche?: Fiche };
class Fout extends Error { constructor(m: string, public s = 502) { super(m); } }
async function brevo(pad: string, methode = "GET", body?: unknown) {
  const r = await fetch("https://api.brevo.com/v3" + pad, { method: methode, headers: { "api-key": Deno.env.get("BREVO_API_KEY")!, accept: "application/json", "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : {}; } catch { /* geen json */ }
  if (!r.ok) throw new Fout("Brevo: " + (j?.message ?? "fout " + r.status));
  return j;
}
async function lijsten() {
  const m: Record<string, number> = {}, alle = [];
  for (let o = 0; ; o += 50) { const l = (await brevo(`/contacts/lists?limit=50&offset=${o}`)).lists ?? []; alle.push(...l); if (l.length < 50) break; }
  for (const g of GR) { const l = alle.find((x: { name: string }) => x.name === NAAM[g]); if (l) m[g] = l.id; }
  if (GR.some((g) => !m[g])) throw new Fout("De mailgroepen ontbreken nog in Brevo.");
  return m;
}
async function velden() {
  const n = ((await brevo("/contacts/attributes")).attributes ?? []).map((x: { name: string }) => x.name);
  return { voor: ["FIRSTNAME", "VOORNAAM", "PRENOM"].find((x) => n.includes(x)), achter: ["LASTNAME", "ACHTERNAAM", "NOM"].find((x) => n.includes(x)) };
}
/* deelgroepen van de drumband mogen samen: Starters, Gevorderden */
const deel = (s: string) => { const d = DEEL.filter((x) => s.toLowerCase().includes(x.toLowerCase())); return d.length ? d.join(", ") : s; };
function erbij(oud: Record<string, string>, nieuw: Record<string, string>) {
  const o = { ...oud };
  for (const [k, v] of Object.entries(nieuw)) if (!(k in o)) o[k] = v; else if (v) o[k] = k === "DB" ? deel(o[k] + ", " + v) : v;
  return o;
}
const schoon = (s: unknown, n: number) => String(s ?? "").trim().replace(/\s+/g, " ").slice(0, n);
const adressen = (a: unknown) => [...new Set((Array.isArray(a) ? a : []).map((e) => String(e).trim().toLowerCase()).filter(Boolean))];
/* mails = eigen adressen + die van de ouders */
const eigen = (l: Lid) => l.mails.filter((e) => !(l.ouders ?? []).some((o) => o.mail === e));
const samenM = (e: string[], o: Ouder[]) => [...new Set([...e, ...o.map((x) => x.mail).filter(Boolean)])];
function netjes(x: Record<string, unknown>): Lid {
  const naam = schoon(x.naam, 80), groepen: Record<string, string> = {}, fiche: Fiche = {};
  let mails = adressen(x.mails), ouders: Ouder[] | undefined;
  for (const [k, v] of Object.entries((x.groepen ?? {}) as Record<string, unknown>)) if (GR.includes(k)) { const s = String(v ?? "").trim().slice(0, 40); groepen[k] = k === "DB" ? deel(s) : s; }
  if (!naam) throw new Fout("Vul een naam in.", 400);
  if (Array.isArray(x.ouders)) {
    ouders = x.ouders.slice(0, 4).map((o) => ({ id: /^[0-9a-f-]{36}$/.test(String(o?.id)) ? String(o.id) : crypto.randomUUID(), naam: schoon(o?.naam, 80), mail: schoon(o?.mail, 120).toLowerCase(), tel: schoon(o?.tel, 25) })).filter((o) => o.naam || o.mail || o.tel);
    for (const o of ouders) { if (!o.naam) throw new Fout("Vul de naam van de ouder in.", 400); if (o.tel && !telOk(o.tel)) throw new Fout(`Het gsm-nummer van ${o.naam} klopt niet.`, 400); }
    mails = samenM(mails, ouders);
  }
  if (x.geboren !== undefined) {
    const d = String(x.geboren ?? ""); if (d && (!/^\d{4}-\d{2}-\d{2}$/.test(d) || isNaN(+new Date(d)) || d < "1900-01-01" || d > new Date().toISOString().slice(0, 10))) throw new Fout("De geboortedatum klopt niet.", 400);
    fiche.geboren = d || null;
  }
  if (x.tel !== undefined) { fiche.tel = schoon(x.tel, 25); if (fiche.tel && !telOk(fiche.tel)) throw new Fout(`Het gsm-nummer van ${naam} klopt niet.`, 400); }
  if (x.adres !== undefined) { const a = (x.adres ?? {}) as Record<string, unknown>; fiche.adres = Object.fromEntries(([["straat", 100], ["postcode", 10], ["gemeente", 60]] as [string, number][]).map(([k, n]) => [k, schoon(a[k], n)]).filter(([, v]) => v)); }
  if (x.foto !== undefined) fiche.foto = x.foto === "ja" || x.foto === "nee" ? x.foto : null;
  if (!Object.keys(groepen).length) throw new Fout(`Kies een orkest voor ${naam}.`, 400);
  if (mails.some((e) => !mailOk(e))) throw new Fout(`Een e-mailadres bij ${naam} klopt niet.`, 400);
  if (mails.length > 8) throw new Fout("Meer dan acht adressen kan niet.", 400);
  return { ...(x.id ? { id: String(x.id) } : {}), naam, mails, groepen, fiche, ...(ouders ? { ouders } : {}) };
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
    const { data: ik } = user ? await db.from("kv_team").select("user_id,beheer,leden").eq("user_id", user.id).maybeSingle() : { data: null };
    if (!ik) return uit({ fout: "Meld je eerst aan." }, 403);
    if (!ik.beheer && !ik.leden) return uit({ fout: "Je hebt geen toegang tot de leden." }, 403);
    const b = await req.json().catch(() => ({}));
    const alle = async () => { const o: Lid[] = []; for (let i = 0; ; i += 1000) { const { data, error } = await db.from("kva_leden").select("*").order("id").range(i, i + 999); if (error) { console.error(error); throw new Fout("De ledenlijst is niet bereikbaar."); } o.push(...data as Lid[]); if (data.length < 1000) return o; } };
    /* dirigenten krijgen de brieven van hun orkest, ook als ze zelf niet meespelen */
    const dirigenten = async (): Promise<Lid[]> => { const { data, error } = await db.from("kva_leiding").select("email,naam,wat"); if (error) { console.error(error); throw new Fout("De dirigenten zijn niet bereikbaar."); } return data.map((d) => ({ naam: d.naam, mails: [d.email], groepen: Object.fromEntries((d.wat as string[]).map((w) => [w.split(":")[0], ""])) })); };
    /* wie in het team de leden mag zien en wijzigen: enkel de beheerder beslist dat */
    if (b.actie === "recht") {
      if (!ik.beheer) return uit({ fout: "Enkel de beheerder kan dit wijzigen." }, 403);
      const email = String(b.email ?? "").trim().toLowerCase(), leden = b.leden === true;
      for (const t of ["kv_team", "kv_toegelaten"]) { const { error } = await db.from(t).update({ leden }).eq("email", email); if (error) { console.error(error); throw new Fout("Bewaren lukte niet."); } }
      return uit({ ok: true });
    }
    /* een inschrijving weigeren */
    if (b.actie === "weiger") { const { error } = await db.from("kva_inschrijving").delete().eq("id", String(b.id)); if (error) throw new Fout("Dat lukte niet."); return uit({ ok: true }); }
    /* wie staat er in welke mailgroep, en wie is uitgeschreven */
    if (b.actie === "mail") {
      const l = await lijsten(), v = await velden(), m: Record<string, { naam: string; uit: boolean; groepen: string[] }> = {};
      for (const g of GR) for (let o = 0; o < 5000; o += 500) {
        const c = (await brevo(`/contacts/lists/${l[g]}/contacts?limit=500&offset=${o}`)).contacts ?? [];
        for (const x of c) { const e = m[x.email] ??= { naam: [x.attributes?.[v.voor ?? ""], x.attributes?.[v.achter ?? ""]].filter(Boolean).join(" "), uit: !!x.emailBlacklisted, groepen: [] }; e.groepen.push(g); }
        if (c.length < 500) break;
      }
      return uit({ mail: m });
    }
    const voor = await alle(), geraakt = new Map<string, Set<string>>();
    const raak = (l?: Lid) => l?.mails.filter(echt).forEach((e) => { const s = geraakt.get(e) ?? new Set<string>(); Object.keys(l.groepen).forEach((g) => s.add(g)); geraakt.set(e, s); });
    const zelfde = (x: Lid) => (l: Lid) => l.naam.toLowerCase() === x.naam.toLowerCase() && (!l.mails.length || !x.mails.length || l.mails.some((e) => x.mails.includes(e)));
    /* een ouder van broers en zussen wijzigt overal mee */
    const gezin = async (ouders: Ouder[], zelf?: string) => {
      for (const l of voor) {
        if (l.id === zelf || !(l.ouders ?? []).some((o) => ouders.some((n) => n.id === o.id && (n.naam !== o.naam || n.mail !== o.mail || n.tel !== o.tel)))) continue;
        raak(l); const e = eigen(l), n = l.ouders!.map((o) => ouders.find((x) => x.id === o.id) ?? o), mails = samenM(e, n);
        const { error } = await db.from("kva_leden").update({ ouders: n, mails }).eq("id", l.id!); if (error) throw new Fout("Bewaren lukte niet.");
        Object.assign(l, { ouders: n, mails }); raak(l);
      }
    };
    let aantal = 0, samen = 0;
    if (b.actie === "bewaar") {
      const vandaag = new Date().toISOString().slice(0, 10), in_ = (Array.isArray(b.leden) ? b.leden : []).slice(0, 500).map(netjes);
      if (!in_.length) return uit({ fout: "Er is niets om te bewaren." }, 400);
      const nieuw: Lid[] = [];
      for (const x of in_) {
        /* zelfde naam en geen ander adres: dat is dezelfde persoon, die er een orkest of deelgroep bij krijgt */
        const oud = x.id ? voor.find((l) => l.id === x.id) : b.apart ? undefined : voor.find(zelfde(x));
        if (x.id && !oud) throw new Fout("Deze persoon bestaat niet meer.", 409);
        if (x.fiche?.foto !== undefined && x.fiche.foto !== (oud?.foto ?? null)) x.fiche.foto_op = x.fiche.foto ? vandaag : null;
        if (oud) {
          raak(oud);
          const n: Lid = x.id ? x : { id: oud.id, naam: oud.naam, mails: [...new Set([...oud.mails, ...x.mails])].slice(0, 8), groepen: erbij(oud.groepen, x.groepen) };
          /* wie gestopt was en opnieuw in een lijst staat, doet weer mee */
          const { error } = await db.from("kva_leden").update({ naam: n.naam, mails: n.mails, groepen: n.groepen, ...(n.fiche ?? {}), ...(n.ouders ? { ouders: n.ouders } : {}), ...(oud.gestopt && (!x.id || b.inschrijving) ? { gestopt: null } : {}) }).eq("id", oud.id!);
          if (error) { console.error(error); throw new Fout("Bewaren lukte niet."); }
          Object.assign(oud, n); if (!x.id || b.inschrijving) oud.gestopt = null; raak(oud); if (!x.id) samen++;
        } else {
          const dub = b.apart ? undefined : nieuw.find(zelfde(x));
          if (dub) { dub.mails = [...new Set([...dub.mails, ...x.mails])].slice(0, 8); dub.groepen = erbij(dub.groepen, x.groepen); } else nieuw.push(x);
        }
        if (x.ouders?.length) await gezin(x.ouders, oud?.id);
        aantal++;
      }
      if (nieuw.length) { const { error } = await db.from("kva_leden").insert(nieuw.map(({ naam, mails, groepen, ouders, fiche }) => ({ naam, mails, groepen, ouders: ouders ?? [], geboren: fiche?.geboren ?? null, tel: fiche?.tel ?? "", adres: fiche?.adres ?? {}, foto: fiche?.foto ?? null, foto_op: fiche?.foto_op ?? null }))); if (error) { console.error(error); throw new Fout("Bewaren lukte niet."); } nieuw.forEach(raak); }
      /* een goedgekeurde inschrijving is afgehandeld */
      if (b.inschrijving) { const { error } = await db.from("kva_inschrijving").delete().eq("id", String(b.inschrijving)); if (error) console.error(error); }
    } else if (b.actie === "weg") {
      const oud = voor.find((l) => l.id === String(b.id)); if (!oud) return uit({ ok: true });
      raak(oud);
      const { error } = await db.from("kva_leden").delete().eq("id", oud.id!); if (error) throw new Fout("Verwijderen lukte niet.");
    } else if (b.actie === "stop") {
      /* datum = laatste dag, null = doet weer mee */
      const oud = voor.find((l) => l.id === String(b.id)); if (!oud) throw new Fout("Deze persoon bestaat niet meer.", 409);
      const d = b.datum === null ? null : String(b.datum ?? "");
      if (d !== null && (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d > new Date(Date.now() + 864e5).toISOString().slice(0, 10))) throw new Fout("Kies een dag die al voorbij is, of vandaag.", 400);
      raak(oud);
      const { error } = await db.from("kva_leden").update({ gestopt: d }).eq("id", oud.id!); if (error) throw new Fout("Bewaren lukte niet.");
    } else if (b.actie === "dirigent") {
      /* functie van een dirigent zetten; een lege lijst haalt de functie weg. Enkel voor de beheerder */
      if (!ik.beheer) throw new Fout("Enkel de beheerder kan dit wijzigen.", 403);
      const email = String(b.email ?? "").trim().toLowerCase(), naam = schoon(b.naam, 80), wat = [...new Set((Array.isArray(b.wat) ? b.wat : []).map(String))].filter((w) => WAT.includes(w));
      if (!mailOk(email)) throw new Fout("Het e-mailadres klopt niet.", 400);
      raak((await dirigenten()).find((d) => d.mails[0] === email));
      if (wat.length) { if (!naam) throw new Fout("Vul een naam in.", 400); const { error } = await db.from("kva_leiding").upsert({ email, naam, wat }, { onConflict: "email" }); if (error) throw new Fout("Bewaren lukte niet."); raak({ naam, mails: [email], groepen: Object.fromEntries(wat.map((w) => [w.split(":")[0], ""])) }); }
      else { const { error } = await db.from("kva_leiding").delete().eq("email", email); if (error) throw new Fout("Bewaren lukte niet."); }
    } else if (b.actie === "link") {
      const code = crypto.randomUUID().replace(/-/g, ""), { data } = await db.from("kva_leden").update({ code }).eq("id", String(b.id)).select("code");
      if (!data?.length) throw new Fout("Deze persoon bestaat niet meer.", 409);
      return uit({ ok: true, code });
    } else return uit({ fout: "Onbekende actie." }, 400);
    /* mailgroepen gelijkzetten; de ledenlijst is dan al bewaard */
    let mail = true, reden = "";
    if (geraakt.size) try {
      const l = await lijsten(), v = await velden(), na = [...(await alle()).filter((x) => !x.gestopt), ...await dirigenten()], bij: { email: string; attributes: Record<string, string>; groepen: string[] }[] = [], af: Record<string, string[]> = { HM: [], DB: [], MF: [] };
      for (const [e, oude] of geraakt) {
        /* het adres van een ouder krijgt de naam van die ouder, niet die van het kind */
        const p = na.filter((x) => x.mails.includes(e)), wil = new Set(p.flatMap((x) => Object.keys(x.groepen))), heet = p.map((x) => (x.ouders ?? []).find((o) => o.mail === e)?.naam ?? x.naam), namen = new Set(heet.map((n) => n.toLowerCase()));
        for (const g of oude) if (!wil.has(g)) af[g].push(e);
        const attributes: Record<string, string> = {}; if (namen.size === 1) { const [a, ...r] = heet[0].split(" "); if (v.voor) attributes[v.voor] = a; if (v.achter && r.length) attributes[v.achter] = r.join(" "); }
        if (wil.size) bij.push({ email: e, attributes, groepen: [...wil] });
      }
      if (bij.length <= 20) for (const x of bij) await brevo("/contacts", "POST", { email: x.email, attributes: x.attributes, listIds: x.groepen.map((g) => l[g]), updateEnabled: true });
      else for (const g of GR) { const m = bij.filter((x) => x.groepen.includes(g)); if (m.length) await brevo("/contacts/import", "POST", { jsonBody: m.map((x) => ({ email: x.email, attributes: x.attributes })), listIds: [l[g]], updateExistingContacts: true, emptyContactsAttributes: false }); }
      for (const g of GR) for (let i = 0; i < af[g].length; i += 150) try { await brevo(`/contacts/lists/${l[g]}/contacts/remove`, "POST", { emails: af[g].slice(i, i + 150) }); } catch (x) { if (!/already removed|does not exist|not in list/i.test((x as Error).message)) throw x; }
    } catch (e) { mail = false; reden = (e as Error).message; }
    return uit({ ok: true, aantal, samen, mail, reden, later: geraakt.size > 20 });
  } catch (e) { return uit({ fout: (e as Error).message }, e instanceof Fout ? e.s : 500); }
});

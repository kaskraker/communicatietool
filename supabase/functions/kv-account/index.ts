// Accounts voor leden en team. Zonder aanmelden: een code aanvragen om een wachtwoord te kiezen. Met ledenrecht: mensen uitnodigen.
import { createClient } from "npm:@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Content-Type": "application/json" };
const uit = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const h = { "api-key": Deno.env.get("BREVO_API_KEY")!, accept: "application/json", "content-type": "application/json" };
const proef = (m: string) => m.endsWith("@voorbeeld.be");
const afzender = async () => {
  const af = ((await (await fetch("https://api.brevo.com/v3/senders", { headers: h })).json()).senders ?? []).filter((x: { active: boolean }) => x.active);
  return (af.find((x: { email: string }) => x.email.endsWith("@kunst-veredelt.be")) ?? af[0])?.email as string | undefined;
};
const mail = async (van: string, naar: string, subject: string, binnen: string) => {
  const a = await fetch("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: h, body: JSON.stringify({ sender: { name: "Kunst Veredelt", email: van }, replyTo: { email: "info@kunst-veredelt.be" }, to: [{ email: naar }], subject, htmlContent: `<div style="font:16px/1.55 Helvetica,Arial,sans-serif;color:#272727;max-width:560px">${binnen}<p>Muzikale groeten<br>Kunst Veredelt</p></div>` }) });
  if (!a.ok) console.error("brevo", a.status, await a.text());
  return a;
};
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const b = await req.json().catch(() => ({}));
    if (b.actie === "code") {
      const m = String(b.mail ?? "").trim().toLowerCase();
      if (m.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(m)) return uit({ fout: "Vul een geldig e-mailadres in." }, 400);
      const { data: mag, error } = await db.rpc("kv_code_vraag", { p_mail: m });
      if (error) throw error;
      /* het antwoord verklapt niet of iemand lid is */
      if (mag !== "ok" || proef(m)) return uit({ ok: true });
      const { error: f } = await db.auth.admin.createUser({ email: m });
      if (f && f.code !== "email_exists") throw f;
      const { data: l, error: g } = await db.auth.admin.generateLink({ type: "recovery", email: m });
      if (g) throw g;
      const van = await afzender(), code = l.properties.email_otp;
      const a = van && await mail(van, m, `${code} is je code voor Kunst Veredelt`, `<p>Met deze code kies je een wachtwoord voor de app van Kunst Veredelt:</p><p style="font-size:32px;font-weight:bold;letter-spacing:4px;margin:22px 0">${esc(code)}</p><p>De code werkt één uur. Vroeg je dit niet zelf? Dan mag je deze mail negeren.</p>`);
      if (!a || !a.ok) return uit({ fout: "De mail kon niet vertrekken. Probeer het straks opnieuw." }, 502);
      return uit({ ok: true });
    }
    if (b.actie === "uitnodigen") {
      const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") ?? "").replace("Bearer ", ""));
      const { data: ik } = user ? await db.from("kv_team").select("beheer,leden").eq("user_id", user.id).maybeSingle() : { data: null };
      if (!ik?.beheer && !ik?.leden) return uit({ fout: "Je hebt geen toegang tot de leden." }, 403);
      const ids = (Array.isArray(b.leden) ? b.leden : []).map(String).slice(0, 1000);
      const { data: l, error } = await db.from("kva_leden").select("id,naam,mails,ouders").is("gestopt", null).in("id", ids);
      if (error) throw error;
      /* één mail per adres, ook als een ouder meer kinderen bij KV heeft */
      const per = new Map<string, { id: string; naam: string; ouder: string }[]>();
      for (const x of l ?? []) for (const m of x.mails as string[]) if (!proef(m)) per.set(m, [...(per.get(m) ?? []), { id: x.id, naam: x.naam.split(" ")[0], ouder: (x.ouders ?? []).find((o: { mail?: string }) => o.mail?.toLowerCase() === m)?.naam?.split(" ")[0] ?? "" }]);
      if (!per.size) return uit({ fout: l?.length ? "Er zijn geen echte mailadressen bij. Er is niets verstuurd." : "Niemand gevonden." }, 409);
      if (per.size > 250) return uit({ fout: "Brevo laat 300 mails per dag toe. Nodig één orkest tegelijk uit." }, 409);
      const van = await afzender();
      if (!van) return uit({ fout: "Er is in Brevo nog geen bevestigde afzender." }, 409);
      let ok = 0, mis = 0; const klaar = new Set<string>();
      for (const [m, wie] of per) {
        const n = [...new Set(wie.map((w) => w.naam))], namen = n.length > 1 ? n.slice(0, -1).join(", ") + " en " + n.at(-1) : n[0], ouder = wie.find((w) => w.ouder)?.ouder;
        const url = `https://app.kunst-veredelt.be/?nieuw=${encodeURIComponent(m)}`;
        const a = await mail(van, m, "Jouw app van Kunst Veredelt", `<p>Dag ${esc(ouder || namen)}</p><p>Kunst Veredelt heeft een eigen app. Je vindt er de agenda${ouder ? ` van ${esc(namen)}` : ""} en laat er weten of ${ouder ? `${esc(namen)} ${n.length > 1 ? "komen" : "komt"}` : "je komt"} naar repetities en concerten.</p><p style="margin:24px 0"><a href="${esc(url)}" style="background:#272727;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 24px;border-radius:99px;display:inline-block">Account maken</a></p><p>Je meldt je aan met dit adres: <b>${esc(m)}</b></p>`);
        if (a.ok) { ok++; wie.forEach((w) => klaar.add(w.id)); } else { mis++; if ([401, 403, 429].includes(a.status)) { mis = per.size - ok; break; } }
      }
      if (klaar.size) await db.from("kva_leden").update({ uitgenodigd: new Date().toISOString() }).in("id", [...klaar]);
      if (!ok) return uit({ fout: "Brevo kon de mails niet versturen." }, 502);
      return uit({ ok: true, aantal: ok, mis });
    }
    return uit({ fout: "Onbekende vraag." }, 400);
  } catch (e) { console.error(e); return uit({ fout: "Dat lukte niet. Probeer het straks opnieuw." }, 500); }
});

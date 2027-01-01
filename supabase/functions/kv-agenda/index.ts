// Kalenderabonnement van één lid (.ics). De persoonlijke code is de sleutel; er staat enkel in wat ook op de eigen pagina staat.
import { createClient } from "npm:@supabase/supabase-js@2";
type A = { k: string; t: string; d: string; e?: string; h?: string; p?: string; n?: string; so?: string; s?: string; af?: boolean; gast?: boolean; l?: string };
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
/* regels van hoogstens 75 bytes, zoals de norm vraagt */
const vouw = (r: string) => { const e = new TextEncoder(), o: string[] = []; let s = "", n = 0; for (const c of r) { const b = e.encode(c).length; if (n + b > 73) { o.push(s); s = " "; n = 1; } s += c; n += b; } o.push(s); return o.join("\r\n"); };
const dag = (k: string, n = 0) => { const d = new Date(k + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10).replace(/-/g, ""); };
Deno.serve(async (req) => {
  const c = new URL(req.url).searchParams.get("c") ?? "";
  if (!/^[0-9a-f]{32}$/.test(c)) return new Response("Deze link klopt niet.", { status: 400 });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { auth: { persistSession: false } });
  const { data, error } = await db.rpc("kva_mij", { p_code: c });
  if (error) { console.error(error); return new Response("Probeer het later opnieuw.", { status: 503 }); }
  if (!data) return new Response("Deze link werkt niet meer.", { status: 404 });
  const nu = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const ev = (data.agenda as A[]).flatMap((a) => {
    const u = a.h?.match(/^(\d{1,2})u(\d{2})?/), tot = a.e && a.e > a.d ? a.e : a.d, r = ["BEGIN:VEVENT", `UID:${a.k}@kunst-veredelt.be`, `DTSTAMP:${nu}`];
    if (u && +u[1] < 24 && tot === a.d) {
      /* zonder einduur rekenen we twee uur */
      const m = +u[1] * 60 + +(u[2] ?? 0), w = (x: number) => `${dag(a.d, x >= 1440 ? 1 : 0)}T${String(Math.floor(x / 60) % 24).padStart(2, "0")}${String(x % 60).padStart(2, "0")}00`;
      r.push(`DTSTART;TZID=Europe/Brussels:${w(m)}`, `DTEND;TZID=Europe/Brussels:${w(m + 120)}`);
    } else r.push(`DTSTART;VALUE=DATE:${dag(a.d)}`, `DTEND;VALUE=DATE:${dag(tot, 1)}`);
    r.push(`SUMMARY:${esc((a.af ? "Gaat niet door: " : "") + a.t + (a.s && a.s !== "z" ? " (nog niet zeker)" : "") + (a.gast ? " (kom kijken)" : ""))}`);
    if (a.p) r.push(`LOCATION:${esc(a.p)}`);
    const o = [a.n, a.l].filter(Boolean).join("\n"); if (o) r.push(`DESCRIPTION:${esc(o)}`);
    if (a.af) r.push("STATUS:CANCELLED");
    r.push("END:VEVENT"); return r;
  });
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kunst Veredelt//KV//NL", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", `X-WR-CALNAME:${esc("Kunst Veredelt, " + data.naam.split(" ")[0])}`, "X-WR-TIMEZONE:Europe/Brussels", "REFRESH-INTERVAL;VALUE=DURATION:PT6H", "X-PUBLISHED-TTL:PT6H",
    "BEGIN:VTIMEZONE", "TZID:Europe/Brussels", "BEGIN:DAYLIGHT", "DTSTART:19810329T020000", "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU", "TZOFFSETFROM:+0100", "TZOFFSETTO:+0200", "TZNAME:CEST", "END:DAYLIGHT", "BEGIN:STANDARD", "DTSTART:19961027T030000", "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU", "TZOFFSETFROM:+0200", "TZOFFSETTO:+0100", "TZNAME:CET", "END:STANDARD", "END:VTIMEZONE", ...ev, "END:VCALENDAR"];
  return new Response(ics.map(vouw).join("\r\n") + "\r\n", { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="kunst-veredelt.ics"', "Cache-Control": "private, max-age=900" } });
});

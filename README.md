# KV Communicatietool

Web-app van Kunst Veredelt Ingelmunster waarmee Bart, Rhine, Lore en Kasper de nieuwsbrieven maken, met één gedeelde kalender.

- `index.html`, `app.js`: de app. `db.js`: verbinding met Supabase (tabellen met `kv_` vooraan, in het project van de pannenkoekenbak).
- `supabase/functions/kv-site`: haalt de agenda van kunst-veredelt.be op.
- `supabase/functions/kv-brevo`: lezers en verzending via Brevo. De sleutel staat als geheim `BREVO_API_KEY` in Supabase, nooit hier.
- Toegang: één aanmelding voor team en leden, met e-mail en wachtwoord. Enkel adressen uit `kv_toegelaten`, `kva_leiding` en `kva_leden`; `kv-account` mailt een code.
- `manifest.webmanifest`, `sw.js`, `beginscherm.js`, `app-*.png`: de app op het beginscherm; `symbool.svg` voor het tabblad. Het icoon is het symbool uit de brandingmap.
- Hosting: GitHub Pages. Foto's en adressen staan niet in deze map.

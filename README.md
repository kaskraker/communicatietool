# KV Communicatietool

Web-app van Kunst Veredelt Ingelmunster waarmee Bart, Rhine, Lore en Kasper de nieuwsbrieven maken, met één gedeelde kalender.

- `index.html`, `app.js`: de app. `db.js`: verbinding met Supabase (tabellen met `kv_` vooraan, in het project van de pannenkoekenbak).
- `supabase/functions/kv-site`: haalt de agenda van kunst-veredelt.be op.
- `supabase/functions/kv-brevo`: lezers en verzending via Brevo. De sleutel staat als geheim `BREVO_API_KEY` in Supabase, nooit hier.
- Toegang: enkel e-mailadressen in `kv_toegelaten`, na bevestiging van het adres.
- Hosting: GitHub Pages. Foto's en adressen staan niet in deze map.

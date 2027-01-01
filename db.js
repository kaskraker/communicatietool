/* Verbinding met Supabase. De app kent enkel de publieke sleutel; wie niet in het KV-team zit, krijgt niets te zien. */
(() => {
  const URL_ = 'https://zgwpvryzfibbzrxyhfee.supabase.co', KEY = 'sb_publishable_t702LIH3iFqfLKRoTGkNHA__DkBMgl_';
  const sb = window.supabase.createClient(URL_, KEY, { auth: { storageKey: 'kv-nieuwsbrief' } });
  const bekend = new Map(), kap = o => { const { id, verz, plan, by, at, ...r } = o; return JSON.stringify(r) };
  const los = ({ data, error }) => { if (error) throw error; return data };
  let namen = {};
  /* een ingeplande brief waarvan het uur voorbij is, is verstuurd */
  const stand = r => r.verzonden ? { verz: r.verzonden } : !r.gepland ? {} : new Date(r.gepland) <= new Date() ? { verz: r.gepland } : { plan: r.gepland };
  const DB = window.DB = {
    sb, ik: null, status: () => {}, botsing: () => {},
    async sessie() {
      const { data: { session } } = await sb.auth.getSession(); DB.ik = null;
      if (!session) return 'uit';
      if (!los(await sb.rpc('kv_aanmelden'))) {
        /* enkel dirigent: kijkt in de kalender en vult aanwezigheden in */
        const d = los(await sb.rpc('kva_aanmelden')); if (!d) return 'geen';
        DB.ik = { user_id: session.user.id, naam: d.naam, email: session.user.email, groep: 'A', wat: d.wat || [], dir: true }; return 'ok';
      }
      DB.ik = los(await sb.from('kv_team').select('*').eq('user_id', session.user.id).single());
      if (!DB.ik.beheer) DB.ik.wat = los(await sb.rpc('kva_aanmelden'))?.wat || []; return 'ok';
    },
    in: (email, password) => sb.auth.signInWithPassword({ email, password }),
    /* een nieuw account en een vergeten wachtwoord lopen gelijk: een code per mail, en dan zelf een wachtwoord kiezen */
    code: mail => DB.functie('kv-account', { actie: 'code', mail }),
    kiest: false, goed: '',
    async kies(email, code, password) {
      DB.kiest = true;
      try {
        if (DB.goed !== email + code) { const { error } = await sb.auth.verifyOtp({ email, token: code, type: 'recovery' }); if (error) return { error, code: true }; DB.goed = email + code }
        const { error } = await sb.auth.updateUser({ password });
        return error && error.code !== 'same_password' ? { error } : {};
      } finally { DB.kiest = false }
    },
    async mijnleden() { return los(await sb.rpc('kva_ik')) || [] },
    async profiel(naam, groepen) { const r = los(await sb.from('kv_team').update({ naam, groepen, groep: groepen.length === 1 ? groepen[0] : 'A' }).eq('user_id', DB.ik.user_id).select('naam,groep')); if (!r.length) throw new Error('niet bewaard'); namen[DB.ik.user_id] = naam },
    wachtwoord: password => sb.auth.updateUser({ password }),
    async uit() { try { sessionStorage.removeItem('kv-l'); localStorage.removeItem('kv-b'); localStorage.removeItem('kv-kant') } catch {} await window.MLD?.los(sb); await sb.auth.signOut({ scope: 'local' }); location.reload() },
    async functie(naam, body = {}) {
      const { data, error } = await sb.functions.invoke(naam, { body });
      if (!error) return data;
      let m = 'Dat lukte niet. Probeer het straks opnieuw.'; try { m = (await error.context.json()).fout || m } catch {}
      throw new Error(m);
    },
    async laad() {
      const [d, b, w, f, t, a] = (await Promise.all([sb.from('kv_data').select('id,inhoud,bijgewerkt,door'), sb.from('kv_brieven').select('id,inhoud,bijgewerkt,verzonden,gepland,door').order('bijgewerkt', { ascending: false }), sb.from('kv_web').select('*').order('d'), sb.from('kv_fotos').select('*').order('sinds'), sb.from('kv_team').select('user_id,naam'), sb.from('kv_archief').select('id,datum,titel,groep,door').order('datum', { ascending: false })])).map(los);
      DB.kan = !(await sb.from('kva_momenten').select('kal').limit(1)).error;
      /* de inschrijvingen staan pas in de app als de databank ze kent */
      DB.ins = !(await sb.rpc('kv_inslijst', { p_kal: '' })).error;
      bekend.clear(); namen = Object.fromEntries(t.map(x => [x.user_id, x.naam]));
      const ev = d.map(r => { const o = { ...r.inhoud, id: r.id, by: namen[r.door] || '', at: r.bijgewerkt }; bekend.set('kv_data:' + r.id, { j: kap(o), s: r.bijgewerkt }); return o });
      const L = b.map(r => { const o = { ...r.inhoud, id: r.id, ...stand(r), by: namen[r.door] || '', at: r.bijgewerkt }; bekend.set('kv_brieven:' + r.id, { j: kap(o), s: r.bijgewerkt }); return o });
      return { ev, L, web: w, fotos: await DB.links(f), oud: a.map(x => ({ id: x.id, t: x.titel, g: x.groep, by: x.door, verz: x.datum })) };
    },
    /* kan = de kalender stuurt ook de aanwezigheden aan */
    kan: false,
    async komt(id) { return los(await sb.rpc('kv_komt', { p_kal: id })) },
    async mails() {
      return los(await sb.from('kv_brieven').select('id,g:inhoud->>g,verzonden,gepland,door').or('verzonden.not.is.null,gepland.not.is.null')).map(r => ({ id: r.id, g: r.g, by: namen[r.door] || '', ...stand(r) }));
    },
    /* de mail zoals hij vertrekt: zo kunnen leden hem in de app lezen */
    async html(id, html) { const r = los(await sb.from('kv_brieven').update({ html }).eq('id', id).select('bijgewerkt')), b = bekend.get('kv_brieven:' + id); if (b && r.length) b.s = r[0].bijgewerkt },
    /* nieuwsbrieven van voor deze app, met hun oorspronkelijke opmaak */
    async oud(id) { return los(await sb.from('kv_archief').select('html').eq('id', id).single()).html },
    /* tijdelijke links: de fotobibliotheek is niet openbaar */
    async links(f) {
      if (!f.length) return [];
      const paden = f.flatMap(x => x.soort === 'website' ? [x.id + '.jpg'] : [x.id + '.jpg', 't-' + x.id + '.jpg']);
      const u = Object.fromEntries(los(await sb.storage.from('kv-fotos').createSignedUrls(paden, 86400)).map(x => [x.path, x.signedUrl]));
      return f.map(x => ({ ...x, vol: u[x.id + '.jpg'], mini: u['t-' + x.id + '.jpg'] || u[x.id + '.jpg'] })).filter(x => x.vol);
    },
    async foto(id, soort, titel, vol, mini) {
      const st = sb.storage.from('kv-fotos'), o = b => ({ contentType: b.type || 'image/jpeg', upsert: true });
      los(await st.upload(id + '.jpg', vol, o(vol))); los(await st.upload('t-' + id + '.jpg', mini, o(mini)));
      return (await DB.links([los(await sb.from('kv_fotos').upsert({ id, soort, titel }).select().single())]))[0];
    },
    async mailbeeld(blob) {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer()))].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
      const pad = h + (blob.type === 'image/png' ? '.png' : '.jpg'), { error } = await sb.storage.from('kv-mail').upload(pad, blob, { contentType: blob.type, cacheControl: '31536000' });
      if (error && !/exist|duplicate/i.test(error.message)) throw error;
      return `${URL_}/storage/v1/object/public/kv-mail/${pad}`;
    },
    /* live: wie is waar bezig, en een seintje als iemand iets bewaart. Lukt dat niet, dan werkt de rest gewoon door */
    kanaal: null, mij: null,
    async live(wie, bewaard) {
      if (DB.ik.dir) return;
      try {
        await sb.realtime.setAuth(); const ik = DB.ik.user_id, k = DB.kanaal = sb.channel('kv-team', { config: { private: true, presence: { key: ik } } });
        k.on('presence', { event: 'sync' }, () => wie(Object.entries(k.presenceState()).filter(([u]) => u !== ik).flatMap(([, l]) => l)))
          .on('broadcast', { event: 'bewaard' }, bewaard)
          .subscribe(st => { if (st === 'SUBSCRIBED' && DB.mij) k.track(DB.mij) });
      } catch {}
    },
    zit(mij) { DB.mij = mij; if (DB.kanaal?.state === 'joined') DB.kanaal.track(mij) },
    /* enkel wat veranderd is gaat naar de databank, één ding tegelijk */
    bezig: false, wacht: null, timer: 0,
    bewaar(ev, L) { DB.wacht = { ev, L }; clearTimeout(DB.timer); DB.status('Bewaren…'); DB.timer = setTimeout(DB.schrijf, 700) },
    open: () => DB.bezig || !!DB.wacht,
    async schrijf() {
      if (DB.bezig || !DB.wacht) return; DB.bezig = true;
      const { ev, L } = DB.wacht, werk = []; DB.wacht = null;
      for (const [t, rij, recht] of [['kv_data', ev, 'kalender'], ['kv_brieven', L, 'brieven']]) {
        if (!DB.ik.beheer && !DB.ik[recht]) continue;
        const nu = new Set();
        for (const o of rij) { nu.add(t + ':' + o.id); if (!o.verz && !o.plan && bekend.get(t + ':' + o.id)?.j !== kap(o)) werk.push([t, o.id, kap(o)]) }
        for (const k of bekend.keys()) if (k.startsWith(t + ':') && !nu.has(k)) werk.push([t, k.slice(t.length + 1), null]);
      }
      let nu_ = '';
      try {
        for (const [t, id, j] of werk) {
          nu_ = id;
          const k = t + ':' + id, b = bekend.get(k);
          if (j === null) { los(await sb.from(t).delete().eq('id', id)); bekend.delete(k); continue }
          const r = b ? los(await sb.from(t).update({ inhoud: JSON.parse(j) }).eq('id', id).eq('bijgewerkt', b.s).select('bijgewerkt'))
                      : los(await sb.from(t).insert({ id, inhoud: JSON.parse(j) }).select('bijgewerkt'));
          if (!r.length) { DB.wacht = null; DB.bezig = false; DB.status('Bewaard'); return DB.botsing() }
          bekend.set(k, { j, s: r[0].bijgewerkt });
        }
        DB.bezig = false; if (werk.length) DB.kanaal?.send({ type: 'broadcast', event: 'bewaard', payload: {} }); if (DB.wacht) DB.schrijf(); else DB.status('Bewaard');
      } catch (e) {
        DB.bezig = false; /* twee mensen kregen tegelijk hetzelfde nieuwe evenement van de website: gewoon herladen */ if (e?.code === '23505') return DB.botsing(/^w\d+$/.test(nu_));
        DB.wacht ??= { ev, L }; DB.status('Niet bewaard, we proberen opnieuw'); DB.timer = setTimeout(DB.schrijf, 6000);
      }
    }
  };
  addEventListener('beforeunload', e => { if (DB.open()) e.preventDefault() });
})();

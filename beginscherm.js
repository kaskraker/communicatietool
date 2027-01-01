/* De app op het beginscherm: installeren met één tik waar dat kan, anders korte uitleg. */
(() => {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
  /* een app die lang open bleef staan, haalt de nieuwste versie op zodra je terugkomt, behalve als je ergens mee bezig bent */
  { let v, weg = 0; const merk = async () => { try { return (await fetch('/index.html', { method: 'HEAD', cache: 'no-store' })).headers.get('etag') } catch {} };
    if (location.protocol === 'https:' && window === top) { merk().then(x => v = x); document.addEventListener('visibilitychange', async () => { if (document.hidden) return weg = Date.now(); if (!weg || Date.now() - weg < 6e5) return; const n = await merk(); if (v && n && n !== v && !document.querySelector('dialog[open]') && !window.BEZIG?.()) location.reload() }) } }
  let vraag = null; const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); vraag = e; BS.klaar() });
  addEventListener('appinstalled', () => { vraag = null; BS.weg(); BS.klaar() });
  const stil = k => { try { return localStorage.getItem(k) } catch { return null } };
  const BS = window.BS = {
    klaar() {},
    gsm: matchMedia('(pointer:coarse)').matches,
    app: () => matchMedia('(display-mode:standalone)').matches || navigator.standalone === true,
    /* de kaart op de startpagina: enkel op een gsm, tot iemand ze wegklikt */
    tonen: () => BS.gsm && !BS.app() && !stil('kv-bs'),
    weg() { try { localStorage.setItem('kv-bs', '1') } catch {} },
    eentik: () => !!vraag,
    async zet() { if (!vraag) return false; const v = vraag; vraag = null; v.prompt(); const r = await v.userChoice; BS.klaar(); return r.outcome === 'accepted' },
    stappen: () => ios ? [/crios|fxios|edgios/i.test(ua) ? 'Tik bovenaan op het deelicoon, een vierkant met een pijl omhoog' : 'Tik op Delen, het vierkant met een pijl omhoog', 'Kies "Zet op beginscherm"', 'Open de app op je beginscherm en meld je één keer aan']
      : BS.gsm ? ['Open het menu van je browser, de drie puntjes', 'Kies "Toevoegen aan startscherm" of "App installeren"'] : ['Klik rechts in de adresbalk op het icoon om te installeren', 'Zie je dat niet? Gebruik Chrome of Edge']
  };
  /* meldingen op dit toestel */
  const reg = async () => (await navigator.serviceWorker?.getRegistration('/'))?.pushManager?.getSubscription();
  window.MLD = {
    kan: () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window,
    /* niet: kan hier niet, eerst: iPhone zonder app op het beginscherm, dicht: geweigerd, aan of uit */
    async staat() { if (!MLD.kan()) return ios && !BS.app() ? 'eerst' : 'niet'; if (Notification.permission === 'denied') return 'dicht'; return Notification.permission === 'granted' && await reg() ? 'aan' : 'uit' },
    async aan(sb) {
      if (await Notification.requestPermission() !== 'granted') return Notification.permission === 'denied' ? 'dicht' : 'uit';
      const { data, error } = await sb.functions.invoke('kv-melding', { body: { actie: 'sleutel' } }); if (error) throw error;
      const r = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
      const k = Uint8Array.from(atob(data.sleutel.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      let a = await r.pushManager.getSubscription(); if (!a) a = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
      const z = await sb.rpc('kv_push_zet', { p_sub: a.toJSON() }); if (z.error || !z.data) { await a.unsubscribe(); throw new Error('niet bewaard') }
      return 'aan';
    },
    async los(sb) { try { const a = await reg(); if (a) { await sb.rpc('kv_push_weg', { p_endpoint: a.endpoint }); await a.unsubscribe() } } catch {} },
    /* het toestel hoort bij wie nu aangemeld is */
    async ververs(sb) { try { const a = MLD.kan() && Notification.permission === 'granted' && await reg(); if (a) await sb.rpc('kv_push_zet', { p_sub: a.toJSON() }) } catch {} },
    proef: sb => sb.functions.invoke('kv-melding', { body: { actie: 'proef' } }),
    uitleg: { niet: 'Deze browser kan geen meldingen tonen.', eerst: 'Zet eerst de app op je beginscherm en open ze van daaruit.', dicht: 'Je hebt meldingen geweigerd. Zet ze weer aan bij de instellingen van je toestel.' }
  };
})();

/* De app op het beginscherm: installeren met één tik waar dat kan, anders korte uitleg. */
(() => {
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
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
    stappen: () => ios ? [/crios|fxios|edgios/i.test(ua) ? 'Tik bovenaan op het deelicoon, een vierkant met een pijl omhoog' : 'Tik op Delen, het vierkant met een pijl omhoog', 'Kies "Zet op beginscherm"', 'Open Kunst Veredelt op je beginscherm en meld je één keer aan']
      : BS.gsm ? ['Open het menu van je browser, de drie puntjes', 'Kies "Toevoegen aan startscherm" of "App installeren"'] : ['Klik rechts in de adresbalk op het icoon om te installeren', 'Zie je dat niet? Gebruik Chrome of Edge']
  };
})();

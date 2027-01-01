/* Maakt een eenvoudige tabel als pdf, zonder bibliotheek. Zelfde cellen als xlsx.js. Te brede tabellen lopen door op een volgend blad, telkens met de eerste kolom. */
(() => {
  const W = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '–': 150, '—': 151, 'Œ': 140, 'œ': 156, 'Š': 138, 'š': 154, 'Ž': 142, 'ž': 158 };
  const hex = s => [...s.normalize('NFC')].map(c => { const n = W[c] ?? (c.charCodeAt(0) < 256 ? c.charCodeAt(0) : c.normalize('NFD').charCodeAt(0)); return (n < 32 || n > 255 ? 63 : n).toString(16).padStart(2, '0') }).join('');
  const t_ = v => v == null ? '' : v.d ? v.d.split('-').reverse().map(Number).join('/') : v.e !== undefined ? '€ ' + Number(v.e).toFixed(2).replace('.', ',').replace(',00', '') : String(v);
  const X = document.createElement('canvas').getContext('2d'), breed = (s, z, vet) => { X.font = `${vet ? 'bold ' : ''}${z * 10}px Arial,Helvetica`; return X.measureText(s).width / 10 };
  window.naarPdf = (naam, titel, bladen) => {
    const B = 841.9, H = 595.3, M = 36, Z = 8.5, R = 17, blz = [];
    for (const b of bladen) {
      const rij = b.rijen.map(r => b.kop.map((_, i) => t_(r[i]))), br = b.kop.map((k, i) => Math.min(190, Math.max(breed(k, Z, 1), ...rij.map(r => breed(r[i], Z))) + 12));
      const delen = []; let d = [0], s = br[0];
      for (let i = 1; i < br.length; i++) { if (s + br[i] > B - 2 * M && d.length > 1) { delen.push(d); d = [0]; s = br[0] } d.push(i); s += br[i] }
      delen.push(d);
      const per = Math.floor((H - 2 * M - 64) / R);
      for (const kol of delen) for (let a = 0; a < Math.max(1, rij.length); a += per) {
        const o = [], tekst = (s, x, y, z, vet, kl = '0.153') => o.push(`BT /F${vet ? 2 : 1} ${z} Tf ${kl} g ${x.toFixed(1)} ${y.toFixed(1)} Td <${hex(s)}> Tj ET`);
        const kort = (s, w, vet) => { if (breed(s, Z, vet) <= w) return s; while (s && breed(s + '…', Z, vet) > w) s = s.slice(0, -1); return s + '…' };
        tekst(titel, M, H - M - 12, 16, 1); tekst(b.naam, M, H - M - 28, 9.5, 0, '0.4');
        let y = H - M - 52, x = M; for (const k of kol) { tekst(kort(b.kop[k], br[k] - 8, 1), x, y, Z, 1); x += br[k] }
        o.push(`0.153 G 0.8 w ${M} ${(y - 5).toFixed(1)} m ${(M + kol.reduce((q, k) => q + br[k], 0)).toFixed(1)} ${(y - 5).toFixed(1)} l S`);
        for (const r of rij.slice(a, a + per)) { y -= R; x = M; for (const k of kol) { if (r[k]) tekst(kort(r[k], br[k] - 8), x, y, Z, 0); x += br[k] } o.push(`0.82 G 0.4 w ${M} ${(y - 5).toFixed(1)} m ${x.toFixed(1)} ${(y - 5).toFixed(1)} l S`) }
        blz.push(o);
      }
    }
    const ob = ['<</Type/Catalog/Pages 2 0 R>>', `<</Type/Pages/Count ${blz.length}/Kids[${blz.map((_, i) => `${5 + i * 2} 0 R`).join(' ')}]>>`, ...['Helvetica', 'Helvetica-Bold'].map(f => `<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
    blz.forEach((o, i) => { o.push(`BT /F1 8 Tf 0.4 g ${B - M - 24} ${M - 12} Td <${hex(`${i + 1} / ${blz.length}`)}> Tj ET`); const s = o.join('\n'); ob.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${B} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`, `<</Length ${s.length}>>stream\n${s}\nendstream`) });
    let p = '%PDF-1.4\n'; const pos = ob.map((s, i) => { const q = p.length; p += `${i + 1} 0 obj\n${s}\nendobj\n`; return q }), xr = p.length;
    p += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${pos.map(q => String(q).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${ob.length + 1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([p], { type: 'application/pdf' })); a.download = naam.replace(/[^\p{L}\p{N} ._-]/gu, '') + '.pdf'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
  };
})();

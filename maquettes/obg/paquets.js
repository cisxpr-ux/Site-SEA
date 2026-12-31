/* Rien ne se fige : la page se prépare zone par zone, la plus proche de l'écran d'abord, une seule à la fois, par petits morceaux, et jamais pendant qu'on défile.
   La méthode vient de Hashtag (METHODE.md, § 18) et de Gusto (partie 23).
   Paquets.zone(section, async souffle => { … ; await souffle() ; … }) ; Paquets.ouvre() : l'ouverture est finie, la file peut partir ; Paquets.images([noms], souffle) : trois par trois. */
window.Paquets = (() => {
  let defile = -1e4, ouvert = false, sert = false; const file = [], dort = ms => new Promise(ok => setTimeout(ok, ms)), oisif = () => new Promise(ok => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 250 }) : setTimeout(ok, 40));
  addEventListener('scroll', () => { defile = performance.now(); }, { passive: true });
  const loin = z => { const b = z.getBoundingClientRect(); return b.top > innerHeight ? b.top - innerHeight : b.bottom < 0 ? -b.bottom : 0; };
  /* une zone déjà à l'écran n'attend pas la fin du défilement */
  const souffle = z => async () => { await oisif(); while (performance.now() - defile < 140 && loin(z)) await dort(60); };
  async function sers() {
    if (sert || !ouvert) return; sert = true;
    while (file.length) { let k = 0; const d = file.map(f => loin(f.z)); d.forEach((v, i) => { if (v < d[k]) k = i; }); const { z, prepare } = file.splice(k, 1)[0], s = souffle(z); await s(); try { await prepare(s); } catch (e) { console.warn('Une zone ne s\'est pas préparée', z.id, e); } }
    sert = false;
  }
  return {
    zone(z, prepare) { file.push({ z, prepare }); sers(); }, ouvre() { ouvert = true; sers(); },
    async images(noms, s) { const l = [...new Set(noms)]; while (l.length) { await s(); await Promise.all(l.splice(0, 3).map(n => { const i = new Image(); i.src = Volume.adresse(n); return i.decode().catch(() => {}); })); } }
  };
})();

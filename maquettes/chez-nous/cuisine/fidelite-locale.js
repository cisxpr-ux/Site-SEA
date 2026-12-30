// La fidélité sans serveur : les mêmes tampons que ceux de la page de commande, dans ce navigateur (cc-clients, cc-tampons, cc-fidelite).
export function fideliteLocale(lire, ecrire) {
  const regle = () => lire('cc-fidelite', null), liste = () => lire('cc-tampons', []);
  const solde = carte => liste().filter(t => t.carte === carte).reduce((s, t) => s + t.n, 0);
  const poser = (carte, n, quoi, commande) => { if (!commande || !liste().some(t => t.commande === commande && t.quoi === quoi)) ecrire('cc-tampons', [...liste(), { carte, n, quoi, commande, quand: Date.now() }]); };
  const GESTES = { tampon: () => [1, 'main'], retrait: () => [-1, 'retrait'], offrir: () => [-regle().tampons, 'recompense'] };
  async function client(code) {
    const c = lire('cc-clients', []).find(x => x.carte === code.toUpperCase()); if (!c) throw new Error("Aucun client n'a ce code.");
    return { carte: c.carte, prenom: c.prenom, tampons: solde(c.carte) };
  }
  return {
    regle, client,
    async tamponner(code, geste) {
      const c = await client(code), [n, quoi] = GESTES[geste]();
      if (c.tampons + n < 0) throw new Error(geste === 'offrir' ? "Sa carte n'est pas pleine." : "Sa carte n'a aucun tampon.");
      poser(c.carte, n, quoi); return client(code);
    },
    // remise : un tampon si un plat compte ; refusée : la récompense dépensée revient
    finir: commandes => commandes.filter(c => c.client).forEach(c => {
      const pris = liste().find(t => t.commande === c.jeton && t.quoi === 'recompense'), f = regle();
      if (c.etat === 'refusee') { if (pris) poser(c.client, -pris.n, 'rendu', c.jeton); return; }
      if (f && c.lignes.some(l => (!f.plats.length || f.plats.includes(l.plat)) && l.n > (l.offert ? 1 : 0))) poser(c.client, 1, 'tampon', c.jeton);
    }),
  };
}

// Le pont de la cuisine : le serveur WordPress, ou le navigateur sur une maquette. Le même écran parle aux deux.
// Il rend : suivre(quand(etat), reseau(ok)), avancer, rupture, pause, encaisser, ticket, client(code), tamponner(code, geste). etat : { commandes, ruptures, pause }.
import { fideliteLocale } from './fidelite-locale.js';

const reglage = window.COMMANDE || {};
export const { carte } = reglage;
export const tpe = !!(reglage.api && reglage.tpe), imprimante = !!(reglage.api && reglage.imprimante);

const TOUR = 3000, PATIENCE = 8000;
const finie = c => ['remise', 'refusee'].includes(c.etat);

function serveur({ api, nonce }) {
  const racine = api.replace(/\/$/, ''), etat = { commandes: [], ruptures: [], pause: false };
  let version = 0, rates = 0, quand = () => {}, reseau = () => {}, tour = 0, enCours = false, encore = false;

  async function appeler(chemin, corps) {
    const r = await fetch(racine + chemin, {
      method: corps ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(corps ? 20000 : PATIENCE),
      headers: { 'X-WP-Nonce': nonce, ...(corps && { 'Content-Type': 'application/json' }) }, body: corps && JSON.stringify(corps),
    }).catch(() => { throw new Error('Le réseau est coupé : réessaie quand il revient.'); });
    nonce = r.headers.get('X-WP-Nonce') || nonce; // WordPress le renouvelle : l'écran peut rester ouvert des semaines
    const d = await r.json().catch(() => null);
    if (r.ok && d) return d;
    if (r.status === 401 || d?.code === 'rest_cookie_invalid_nonce') location.reload(); // session finie : la page mène à la connexion
    throw new Error(d?.message || 'Le site ne répond pas.');
  }
  // Une lecture à la fois ; demandée pendant une autre, elle repart juste après.
  async function relire() {
    if (enCours) { encore = true; return; }
    enCours = true; clearTimeout(tour);
    const d = await appeler(`/cuisine${racine.includes('?') ? '&' : '?'}depuis=${version}`).catch(() => null);
    enCours = false; tour = setTimeout(relire, encore ? 0 : TOUR); encore = false;
    if (d) {
      const par = new Map(d.complet ? [] : etat.commandes.map(c => [c.jeton, c]));
      d.commandes.forEach(c => par.set(c.jeton, c));
      Object.assign(etat, { commandes: [...par.values()].filter(c => !finie(c)), ruptures: d.ruptures, pause: d.pause });
      version = d.version; rates = 0; reseau(true); quand(etat);
    } else if (++rates >= 2) { version = 0; reseau(false); }
  }
  const faire = async (chemin, corps) => { const d = await appeler(chemin, corps); relire(); return d; };
  return {
    suivre(f, g) { quand = f; reseau = g; relire(); addEventListener('online', relire); document.addEventListener('visibilitychange', relire); },
    avancer: (numero, etat, delai) => faire(`/cuisine/${numero}`, { etat, delai }),
    rupture: (plat, rupture) => faire('/cuisine/rupture', { plat, rupture }),
    pause: pause => faire('/cuisine/pause', { pause }),
    encaisser: (numero, annuler = false) => faire(`/cuisine/${numero}/encaisser`, { annuler }),
    ticket: numero => faire(`/cuisine/${numero}/ticket`, {}),
    client: code => appeler(`/cuisine/client/${code}`),
    tamponner: (code, geste) => appeler(`/cuisine/client/${code}`, { geste }),
  };
}

function navigateur() {
  const memoire = {}; let canal = null, quand = () => {};
  const lire = (cle, defaut) => { try { const t = localStorage.getItem(cle); if (t !== null) return JSON.parse(t); } catch { /* stockage refusé */ } return memoire[cle] ?? defaut; };
  const dire = () => quand({ commandes: lire('cc-commandes', []).filter(c => !finie(c)), ruptures: lire('cc-ruptures', []), pause: lire('cc-pause', false) });
  function ecrire(cle, valeur) {
    memoire[cle] = valeur;
    try { localStorage.setItem(cle, JSON.stringify(valeur)); } catch { /* idem */ }
    canal?.postMessage({ cle }); dire();
  }
  try { canal = new BroadcastChannel('cc'); canal.onmessage = dire; } catch { /* l'événement storage suffit */ }
  addEventListener('storage', dire);
  const tampons = fideliteLocale(lire, ecrire);
  return {
    ...tampons,
    suivre(f) { quand = f; dire(); },
    async avancer(numero, etat, delai) {
      ecrire('cc-commandes', lire('cc-commandes', []).map(c => c.numero !== numero || finie(c) ? c : {
        ...c, etat, heures: { ...c.heures, [etat]: Date.now() }, paye: c.paye || etat === 'remise',
        pret: etat === 'acceptee' ? c.pour || Date.now() + delai * 60000 : c.pret,
      }));
      if (finie({ etat })) tampons.finir(lire('cc-commandes', []).filter(c => c.numero === numero && c.etat === etat));
    },
    async rupture(plat, rupture) { const sans = lire('cc-ruptures', []).filter(id => id !== plat); ecrire('cc-ruptures', rupture ? [...sans, plat] : sans); },
    async pause(pause) { ecrire('cc-pause', pause); },
  };
}

export const pont = reglage.api ? serveur(reglage) : navigateur();
// La règle de la carte à tampons, null si elle est éteinte. Sur une maquette, c'est la page de commande qui l'a posée.
export const fidelite = () => reglage.api ? reglage.fidelite : pont.regle();

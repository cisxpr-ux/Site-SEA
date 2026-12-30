// Un bon de commande, tel que la cuisine le lit : le numéro et l'heure, les plats, le mot, le client, un seul gros bouton.
import { net, euros, telephone, heure, date, memeJour, ICONES } from './outils.js';
import { tpe, imprimante } from './pont.js';

const MODES = { emporter: 'À emporter', livraison: 'Livraison', 'sur-place': 'Sur place' };
const SUITE = { acceptee: ['preparation', 'Préparer'], preparation: ['prete', 'C\'est prêt'], prete: ['remise', 'Remettre'] };
const case_ = (titre, valeur, classe = '') => `<div class="${classe}"><span class="titre">${titre}</span><span class="valeur">${valeur}</span></div>`;

// L'heure change toute seule : elle est à part, pour ne pas redessiner le bon sous le doigt.
export function moment(c) {
  const t = Date.now();
  if (c.etat === 'recue' && !c.pour) { const m = Math.max(0, Math.floor((t - c.heures.recue) / 60000)); return { titre: 'Attend', valeur: `${m}\u00a0min`, presse: m >= 5 }; }
  const quand = c.pret || c.pour;
  if (!memeJour(quand, t)) return { titre: memeJour(quand, t + 864e5) ? 'Pour demain' : date(quand), valeur: heure(quand), presse: false };
  return { titre: c.etat === 'recue' ? 'Pour' : 'Prête à', valeur: heure(quand), presse: quand < t && c.etat !== 'prete' };
}

const ligne = l => `<li><b>${l.n}</b><div><strong>${net(l.nom)}</strong>${l.menu || l.details?.length ? `<p>${[...(l.menu ? ['En menu'] : []), ...(l.details || [])].map(d => `<span>${net(d)}</span>`).join(' ')}</p>` : ''}${l.mot ? `<p class="precision">${net(l.mot)}</p>` : ''}${l.offert ? `<p class="precision">Un offert, sa carte est pleine</p>` : ''}</div></li>`;

function gestes(c, { delai, delais, refuser }) {
  if (refuser) return `<p class="question">${c.paye ? 'Refuser ? Elle est déjà payée.' : 'Refuser cette commande ?'}</p><div class="deux"><button class="bouton" data-garder>Garder</button><button class="bouton bouton--action" data-vers="refusee">Refuser</button></div>`;
  if (c.etat === 'recue') return (c.pour ? '' : `<span class="titre">Prête dans, en minutes</span><div class="delais">${delais.map(m => `<button data-delai="${m}" aria-pressed="${m === delai}">${m}</button>`).join('')}</div>`) + '<button class="bouton bouton--action" data-vers="acceptee">Accepter</button>';
  const [vers, mot] = SUITE[c.etat];
  if (c.encaissement === 'attente') return '<p class="question">Le TPE attend la carte.</p><button class="bouton" data-annuler>Annuler l\'encaissement</button>';
  const encaisser = tpe && !c.paye && c.etat === 'prete';
  return `${encaisser && c.encaissement === 'echec' ? '<p class="question">Le paiement n\'est pas passé.</p>' : ''}${encaisser ? '<button class="bouton bouton--accent" data-encaisser>Encaisser sur le TPE</button>' : ''}<button class="bouton ${encaisser ? '' : 'bouton--action'}" data-vers="${vers}">${mot}</button>`;
}

export function bon(c, choix) {
  const a = c.adresse, m = moment(c);
  return `<div class="bon__tete">${case_(c.table ? `Table ${net(c.table)}` : net(MODES[c.mode] || c.mode), c.numero, 'numero')}${case_(m.titre, m.valeur, `moment${m.presse ? ' presse' : ''}`)}</div>
    <ul>${c.lignes.map(ligne).join('')}</ul>
    ${c.mot ? `<p class="mot">${net(c.mot)}</p>` : ''}
    <div class="client">${case_('Client', net(c.nom))}${case_(c.paye ? 'Payée' : 'À payer', euros(c.total))}${c.tel ? case_('Téléphone', telephone(net(c.tel))) : ''}${a ? case_('Adresse', `${net(a.rue)}<br>${net(a.cp)} ${net(a.ville)}`, 'large') : ''}</div>
    <div class="gestes">${gestes(c, choix)}</div>
    <div class="bas">${['recue', 'acceptee'].includes(c.etat) && !choix.refuser ? '<button data-refuser>Refuser</button>' : '<span></span>'}<button data-ticket aria-label="${imprimante ? 'Réimprimer le ticket' : 'Imprimer le ticket'}">Ticket${ICONES.ticket}</button></div>`;
}

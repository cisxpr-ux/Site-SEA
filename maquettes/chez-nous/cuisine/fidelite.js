// La carte d'un client au comptoir : il dit son code, on tamponne, on retire, on donne ce qui est offert.
import { $, net, ICONES } from './outils.js';
import { pont } from './pont.js';

let zone, regle, client, faute;
const TAILLE = 5; // les signes d'un code

export function ouvrirFidelite(dialogue, f) {
  zone = dialogue; regle = f; client = null; faute = '';
  zone.onsubmit = e => { e.preventDefault(); chercher(); };
  zone.oninput = () => { const i = $('input', zone); i.value = i.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, TAILLE); if (i.value.length === TAILLE) chercher(); };
  zone.onclick = e => { const b = e.target.closest('[data-geste]'); if (b) faire(b, () => pont.tamponner(client.carte, b.dataset.geste)); else if (e.target.closest('[data-autre]')) { client = null; faute = ''; dessiner(); } };
  dessiner(); zone.showModal(); $('input', zone).focus();
}
const chercher = () => faire($('input', zone), () => pont.client($('input', zone).value));
async function faire(touche, demande) {
  if (touche.disabled) return; touche.disabled = true; faute = '';
  const code = $('input', zone)?.value || '';
  try { client = await demande(); } catch (e) { faute = e.message; }
  if (zone.open) dessiner(code);
}
function dessiner(code = '') {
  const plein = client && client.tampons >= regle.tampons;
  zone.innerHTML = `<div class="carte__tete"><h2 tabindex="-1">Fidélité</h2><button class="croix" data-fermer aria-label="Fermer">${ICONES.croix}</button></div>
    ${client ? `<div class="client-carte"><div><span class="titre">Client ${net(client.carte)}</span><span class="valeur">${net(client.prenom || 'Sans prénom')}</span></div><div><span class="titre">Tampons</span><span class="valeur">${client.tampons} sur ${regle.tampons}</span></div></div>
      <div class="gestes">${plein ? `<button class="bouton bouton--accent" data-geste="offrir">Offrir : ${net(regle.offre.nom)}</button>` : ''}<button class="bouton ${plein ? '' : 'bouton--action'}" data-geste="tampon">Tamponner</button><div class="deux"><button class="bouton" data-geste="retrait" ${client.tampons ? '' : 'disabled'}>Retirer un tampon</button><button class="bouton" data-autre>Autre client</button></div></div>`
    : `<form><label><span class="titre">Code du client</span><input value="${net(code)}" maxlength="${TAILLE}" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="search"></label></form>`}
    <p class="question" role="alert">${net(faute)}</p>`;
  if (!client) $('input', zone).select();
}

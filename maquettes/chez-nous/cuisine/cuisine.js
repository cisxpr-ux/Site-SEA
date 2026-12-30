// L'écran de cuisine : quatre colonnes, un gros bouton par étape. Il reçoit l'état du pont et n'en garde pas d'autre.
import { $, net, heure, date, reglerFuseau, poserCouleurs, ICONES } from './outils.js';
import { carte, pont, imprimante, fidelite } from './pont.js';
import { bon, moment } from './bon.js';
import { ouvrirFidelite } from './fidelite.js';
import { sonner, alerter, commencer } from './veille.js';

const COLONNES = { recue: 'Reçues', acceptee: 'Acceptées', preparation: 'En préparation', prete: 'Prêtes' };
const resto = carte.restaurant, base = resto.preparation || 20;
const DELAIS = [Math.max(5, base - 10), base, base + 10, base + 25].filter((m, i, l) => l.indexOf(m) === i);
let etat = { commandes: [], ruptures: [], pause: false }, ici = 'recue', refuser = '', commence = false, coupe = 0, connues = null;
const delais = {}; // le délai touché, par commande

reglerFuseau(resto.fuseau); poserCouleurs(resto.couleurs);
const app = $('#cuisine');
app.innerHTML = `
  <header class="haut">
    <div><span class="titre" id="date"></span><span class="valeur" id="heure"></span></div>
    <h1>${net(resto.nom)}</h1>
    <div class="haut__fin"><button class="bouton" id="ouvrir-fidelite">Fidélité</button><button class="bouton" id="ouvrir-carte"></button><button class="bouton" id="pause"></button></div>
  </header>
  <p class="alerte" id="reseau" role="alert" hidden></p>
  <p class="alerte alerte--accent" id="en-pause" hidden>En pause : plus aucune commande n'entre.</p>
  <main>${Object.entries(COLONNES).map(([k, nom]) => `<section class="colonne" data-colonne="${k}" aria-label="${nom}"><button class="colonne__tete" data-onglet="${k}"><span class="titre">${nom}</span><span class="valeur">0</span></button><div class="file"></div></section>`).join('')}</main>
  <div class="mot-fautif" role="alert" hidden><p></p><button data-taire aria-label="Fermer">${ICONES.croix}</button></div>
  <dialog class="carte" aria-label="Les ruptures"></dialog>
  <dialog class="carte carte--client" aria-label="La fidélité"></dialog>
  <div class="debut"><div><span class="titre" id="debut-titre">Commandes à accepter</span><span class="valeur" id="debut-nombre">0</span></div><button class="bouton bouton--action" id="commencer">Commencer le service</button></div>
  <div class="papier" aria-hidden="true"></div>`;
const dialogue = $('dialog.carte');

const choix = c => ({ delais: DELAIS, delai: delais[c.jeton] || base, refuser: refuser === c.jeton });
const ordre = { recue: (a, b) => a.heures.recue - b.heures.recue };
const attendent = () => etat.commandes.filter(c => c.etat === 'recue');

// Seul le bon qui change est redessiné : un toucher ne tombe jamais dans le vide.
function dessinerFile(file, liste) {
  const poses = new Map([...file.children].map(e => [e.dataset.jeton, e]));
  liste.forEach((c, i) => {
    const marque = JSON.stringify([c, choix(c)]);
    let e = poses.get(c.jeton); poses.delete(c.jeton);
    if (!e) { e = document.createElement('article'); e.className = `bon bon--${c.etat}`; e.dataset.jeton = c.jeton; }
    if (e.marque !== marque) { e.innerHTML = bon(c, choix(c)); e.marque = marque; }
    if (file.children[i] !== e) file.insertBefore(e, file.children[i] || null);
  });
  poses.forEach(e => e.remove());
}
function dessiner() {
  for (const k of Object.keys(COLONNES)) {
    const col = $(`[data-colonne=${k}]`), liste = etat.commandes.filter(c => c.etat === k).sort(ordre[k] || ((a, b) => a.pret - b.pret));
    dessinerFile($('.file', col), liste);
    $('.valeur', col).textContent = liste.length;
    col.classList.toggle('ici', k === ici); col.classList.toggle('attend', k === 'recue' && !!liste.length);
  }
  const n = attendent().length, sans = etat.ruptures.length;
  $('#debut-nombre').textContent = n;
  $('#ouvrir-carte').textContent = sans ? `Ruptures : ${sans}` : 'Ruptures';
  $('#pause').textContent = etat.pause ? 'Reprendre' : 'Pause';
  $('#pause').classList.toggle('bouton--accent', etat.pause); $('#en-pause').hidden = !etat.pause;
  document.title = `${n ? `(${n}) ` : ''}Cuisine · ${resto.nom}`;
  $('#ouvrir-fidelite').hidden = !fidelite();
  if (dialogue.open) dessinerCarte();
}
function dessinerHeures() {
  const t = Date.now(); $('#date').textContent = date(t); $('#heure').textContent = heure(t);
  document.querySelectorAll('article.bon').forEach(e => {
    const c = etat.commandes.find(x => x.jeton === e.dataset.jeton); if (!c) return;
    const m = moment(c), z = $('.moment', e); $('.titre', z).textContent = m.titre; $('.valeur', z).textContent = m.valeur; z.classList.toggle('presse', m.presse);
  });
}
// Un plat, ou un seul choix (« boisson:fanta-mangue ») : le même bouton. Une crudité retirée n'est pas une rupture.
const vente = (id, nom) => { const sans = etat.ruptures.includes(id); return `<button data-plat="${net(id)}" aria-pressed="${sans}"><span class="titre">${sans ? 'En rupture' : 'En vente'}</span><span>${net(nom)}</span></button>`; };
const rayon = (nom, boutons) => `<h3>${net(nom)}</h3><div class="plats">${boutons.join('')}</div>`;
function dessinerCarte() {
  const haut = $('.rayons', dialogue)?.scrollTop || 0;
  dialogue.innerHTML = `<div class="carte__tete"><h2 tabindex="-1" autofocus>Les ruptures</h2><button class="croix" data-fermer aria-label="Fermer">${ICONES.croix}</button></div>
    <div class="rayons">${carte.categories.map(k => rayon(k.nom, k.plats.map(p => vente(p.id, p.nom)))).join('')}${carte.options.filter(g => !g.retirer).map(g => rayon(`Au choix : ${g.nom.toLowerCase()}`, g.choix.map(c => vente(`${g.id}:${c.id}`, c.nom)))).join('')}</div>`;
  $('.rayons', dialogue).scrollTop = haut;
}

// Un geste : il part tout de suite, le bouton attend la réponse, un refus se lit en clair.
let taire = 0;
function dire(mot) { const z = $('.mot-fautif'); $('p', z).textContent = mot; z.hidden = !mot; clearTimeout(taire); if (mot) taire = setTimeout(dire, 12000, ''); }
async function faire(bouton, geste) {
  if (bouton.disabled) return; bouton.disabled = true; dire('');
  try { await geste(); } catch (e) { dire(e.message); } finally { bouton.disabled = false; }
}
function imprimer(e) { $('.papier').innerHTML = `<h1>${net(resto.nom)}</h1>${e.innerHTML}`; print(); }

app.addEventListener('click', e => {
  if (e.target.matches('dialog')) return e.target.close();
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, article = b.closest('article.bon'), c = article && etat.commandes.find(x => x.jeton === article.dataset.jeton);
  if (b.id === 'commencer') { commence = true; $('.debut').hidden = true; commencer(); }
  else if (b.id === 'ouvrir-carte') { dessinerCarte(); dialogue.showModal(); $('.rayons', dialogue).scrollTop = 0; }
  else if (b.id === 'pause') faire(b, () => pont.pause(!etat.pause));
  else if (b.id === 'ouvrir-fidelite') ouvrirFidelite($('.carte--client'), fidelite());
  else if ('fermer' in d) b.closest('dialog').close();
  else if ('taire' in d) dire('');
  else if (d.onglet) { ici = d.onglet; dessiner(); }
  else if (d.plat) faire(b, () => pont.rupture(d.plat, !etat.ruptures.includes(d.plat)));
  else if (!c) return;
  else if (d.delai) { delais[c.jeton] = +d.delai; dessiner(); }
  else if ('refuser' in d) { refuser = c.jeton; dessiner(); }
  else if ('garder' in d) { refuser = ''; dessiner(); }
  else if (d.vers) faire(b, () => pont.avancer(c.numero, d.vers, d.vers === 'acceptee' && !c.pour ? choix(c).delai : undefined));
  else if ('encaisser' in d) faire(b, () => pont.encaisser(c.numero));
  else if ('annuler' in d) faire(b, () => pont.encaisser(c.numero, true));
  else if ('ticket' in d) imprimante ? faire(b, () => pont.ticket(c.numero)) : imprimer(article);
});

pont.suivre(neuf => {
  etat = neuf;
  const recues = attendent().map(c => c.jeton);
  if (connues && recues.some(j => !connues.has(j))) sonner();
  connues = new Set(recues);
  dessiner(); dessinerHeures();
}, ok => {
  if (ok === !coupe) return;
  coupe = ok ? 0 : Date.now();
  $('#reseau').hidden = ok; $('#reseau').textContent = ok ? '' : `Réseau coupé depuis ${heure(coupe)} : les nouvelles commandes n'arrivent plus.`;
});
setInterval(dessinerHeures, 5000);
setInterval(() => { if (!commence) return; if (coupe) alerter(); else if (attendent().length) sonner(); }, 7000); // il insiste tant qu'une commande attend

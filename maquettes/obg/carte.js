/* La carte et la fiche d'un plat, au système de Hashtag (../hashtag-bangers/site/src/modules/carte et fiche, METHODE § 40, 47, 49) : six plats par page et des chevrons, jamais de barre de défilement ;
   le sac suit la ligne ; un appui ouvre la fiche : à gauche l'affiche et les ingrédients, à droite la formule, les choix, Commander.
   Commander : la page envoie « commande » ({ plat, formule }) ; un outil de commande qui l'écoute et fait preventDefault() prend la main, sinon le lien mène à leur boutique. */
window.Carte = (D, { img, euros, joue, calme, dechire }) => {
  const PAR_PAGE = 6, DOUX = 'cubic-bezier(.16,1,.3,1)', $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const neuf = (nom, classe, html = '') => { const e = document.createElement(nom); if (classe) e.className = classe; e.innerHTML = html; return e; }, bouton = (html, clic) => { const b = neuf('button', '', html); b.type = 'button'; b.onclick = clic; return b; };
  /* un plat en menu : le même, avec frites et boisson. Sans prix affiché dans le restaurant, la page ne l'invente pas. */
  const enMenu = p => p.enMenu && (p.menuFait ??= { ...p, prix: p.enMenu, enMenu: 0, menu: true, choix: ['boisson', ...(p.choix || []).filter(c => /sauces/.test(c)), ...(p.choix?.some(c => /sauces/.test(c)) ? [] : ['sauces'])] }), montant = p => p.prix ? euros(p.prix) : 'Au comptoir';
  const grand = t => t[0].toUpperCase() + t.slice(1), tous = D.carte.flatMap(f => f.plats.map(p => (p.famille = f.nom, p)));
  /* le produit tient dans un cercle, centré, quelle que soit sa forme : jamais au bord de son cadre */
  const caler = i => { const pose = () => { const r = i.naturalWidth / i.naturalHeight, c = Math.hypot(r, 1); i.style.setProperty('--l', r / c); i.style.setProperty('--h', 1 / c); }; i.complete && i.naturalWidth ? pose() : i.addEventListener('load', pose, { once: true }); return i; };

  /* ---------- Une liste par pages, partout pareille : deux chevrons, « 1 / 4 », et le doigt qui tourne la page ---------- */
  function feuillets(liste, mot, tourner) {
    const fl = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, zone = neuf('div', 'pages', `<button type="button" aria-label="${mot} d'avant">${fl('M14.6 5.6 8.4 12l6.2 6.4')}</button><span aria-live="polite"></span><button type="button" aria-label="${mot} d'après">${fl('M9.4 5.6 15.6 12l-6.2 6.4')}</button>`); let x0 = 0, y0 = 0, seule = true;
    $$('button', zone).forEach((b, k) => b.onclick = () => tourner(k ? 1 : -1)); liste.addEventListener('touchstart', e => [x0, y0] = [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
    liste.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (!seule && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.8) tourner(-Math.sign(dx)); }, { passive: true });
    return { zone, dire(k, n) { seule = n < 2; zone.classList.toggle('est-seule', seule); $('span', zone).textContent = `${k + 1} / ${n}`; } };
  }
  const arrivent = (l, sens) => l.forEach((e, n) => joue(e, [{ transform: sens ? `translateX(${sens * 34}px)` : 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, n * 28));

  /* ---------- La liste ---------- */
  const assiette = $('#assiette'), lignes = $('#plats'), familles = $('#familles'); let rayon = -1, page = 0, montre = '';
  function montrer(p) {
    const n = p.img + !!p.menu; if (montre === n) return; const debut = !montre; montre = n; assiette.classList.toggle('est-menu', !!p.menu); assiette.classList.toggle('est-gobelet', p.famille === 'Milkshakes');
    const i = $('.assiette__plat', assiette); i.src = img(p.img); i.decode().catch(() => {}).then(() => { if (montre === n) caler(i); }); if (!debut) joue(i, [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX);
  }
  function feuilleter(k, sens = 0) {
    const P = D.carte[rayon].plats, n = Math.ceil(P.length / PAR_PAGE); page = (k + n) % n; const vus = P.slice(page * PAR_PAGE, (page + 1) * PAR_PAGE);
    lignes.replaceChildren(...vus.map(p => { const b = bouton(`<i class="mini"><img src="${img(p.img)}" alt="" draggable="false"></i><b style="--n:${p.nom.length}">${p.nom}</b><strong${p.prix ? '' : ' class="est-mot"'}>${montant(p)}</strong>`, () => ouvrir(p)); b.setAttribute('aria-haspopup', 'dialog'); b.onpointerenter = b.onfocus = () => montrer(p); caler($('img', b)); return b; }));
    arrivent([...lignes.children], sens); montrer(vus[0]); pages.dire(page, n);
  }
  const pages = feuillets(lignes, 'Plats', pas => feuilleter(page + pas, pas)); lignes.after(pages.zone);
  function famille(i) { if (i === rayon) return; rayon = i; [...familles.children].forEach((b, k) => b.setAttribute('aria-selected', k === i)); feuilleter(0); }
  /* une famille = la photo d'un de ses plats et son nom ; celle qu'on lit est plus grande, son nom sur un bout de papier. Trop étroit pour les neuf : des chevrons, à droite du titre */
  familles.append(...D.carte.map((f, i) => { const b = bouton(`<img src="${img('v-' + f.photo)}" alt="" draggable="false"><span class="bout" style="--dechire:${dechire(i + 40, 14)}">${f.nom}</span>`, () => famille(i)); b.setAttribute('role', 'tab'); return b; }));
  let lot = 0; const parLot = () => innerWidth < 560 ? 3 : innerWidth < 901 ? 5 : D.carte.length;
  function lots(k, sens = 0) { const l = parLot(), n = Math.ceil(D.carte.length / l), B = [...familles.children]; lot = (k + n) % n; familles.style.setProperty('--lot', l); B.forEach((b, i) => b.hidden = Math.floor(i / l) !== lot); rayons.dire(lot, n); if (sens) arrivent(B.filter(b => !b.hidden), sens); }
  const rayons = feuillets(familles, 'Familles', pas => lots(lot + pas, pas)); $('.carte__tete').append(rayons.zone); lots(0); { let l = parLot(); addEventListener('resize', () => { if (l !== parLot()) { l = parLot(); lots(Math.floor(rayon / l)); } }); }

  /* ---------- Un mot de leur recette, un nom court et sa photo (outils/ingredients.py). Le premier motif reconnu l'emporte. ---------- */
  const S = n => 'v-s-' + n, LEXIQUE = [
    [/sauce au choix/, 'Ta sauce', S('samourai')], [/mythique/, 'Sauce mythique', S('biggy')], [/chili tha/, 'Chili thaï', 'y-chili-thai'], [/secrète/, 'Sauce secrète', S('biggy')], [/fish/, 'Sauce fish', S('mayonnaise')], [/biggy/, 'Biggy Burger', S('biggy')], [/barbecue/, 'Barbecue', S('barbecue')], [/pepper/, 'Sauce Pepper', S('pepper')], [/spicy/, 'Sauce Spicy', S('spicy')],
    [/mayo/, 'Mayonnaise', S('mayonnaise')], [/ketchup/, 'Ketchup', S('ketchup')], [/moutarde/, 'Moutarde', 'y-moutarde'], [/sarrasin/, 'Pavot sarrasin', 'y-pain-pavot'], [/fariné/, 'Pain fariné', 'y-pain-farine'], [/sans sésame/, 'Pain rond', 'y-pain-rond'], [/brioché/, 'Pain brioché', 'y-pain-rond'], [/pain rond/, 'Pain rond', 'y-pain-rond'], [/sésame/, 'Pain sésame', 'y-pain-sesame'],
    [/pommes? de terre/, 'Galette pommes', 'y-galette-pommes'], [/^galette/, 'Galette', 'y-tortilla'], [/steak/, 'Steak grillé', 'y-steak'], [/zinger/, 'Poulet zinger', 'y-poulet'], [/poisson/, 'Poisson pané', 'y-poulet'], [/escalopine/, 'Escalopine', 'y-poulet'], [/poulet/, 'Poulet épicé', 'y-tenders'], [/bacon/, 'Bacon de dinde', 'y-bacon'], [/cheddar|fromage/, 'Cheddar', 'y-cheddar'],
    [/iceberg/, 'Iceberg', 'y-iceberg'], [/salade/, 'Salade', 'y-salade'], [/tomate/, 'Tomates', 'y-tomates'], [/oignons rouges/, 'Oignons rouges', 'y-oignons'], [/oignon/, 'Oignons', 'y-oignons'], [/cornichon/, 'Cornichons', 'y-cornichons'], [/jalape/, 'Jalapeños', 'y-jalapenos']
  ], COMBIEN = { double: 2, triple: 3 };
  const lire = mot => { const m = mot.toLowerCase(), [, nom, image] = LEXIQUE.find(([r]) => r.test(m)) ?? [], n = COMBIEN[m.split(' ')[0]] ?? +(m.match(/^\d+/)?.[0] ?? 1), pluriel = n > 1 ? { 'Steak grillé': `${n} steaks`, Cheddar: `${n} cheddars` }[nom] : 0; return image && { nom: pluriel || nom, image, n: pluriel ? Math.min(n, 3) : 1 }; };
  const phrases = p => (p.quoi || D.milkshakes.find(m => m.img === p.img)?.quoi || '').split(/(?<=\.) /).map(t => t.replace(/\.$/, '')).filter(Boolean);
  /* la recette, sans ce que la formule ajoute. Un seul mot sans photo, et la fiche garde leurs mots : jamais une image devinée. */
  function recette(p) {
    const t = phrases(p), mots = t, l = (mots[0] ?? '').replace(/sauce (ketchup|biggy burger) et (?=moutarde|barbecue)/i, 'sauce $1, ').split(/, | et (?=sauce|oignons|surprise)/).map(lire);
    return mots.length === 1 && l.every(Boolean) ? { photos: l } : { mots: mots.flatMap(x => /^contient|^canette|^bouteille/i.test(x) ? [x] : x.split(/, | et (?=surprise)/)).map(x => grand(x.replace(/^avec une /i, ''))) };
  }

  /* ---------- Ce qu'on choisit avec un plat, un rayon à la fois ---------- */
  const boissons = Object.fromEntries(D.carte.find(f => f.nom === 'Boissons').plats.map(p => [p.nom, p.img])), sauces = Object.fromEntries(D.sauces.map(s => [s.nom, S(s.img)]));
  const IMAGES = { ...boissons, ...sauces, Hamburger: 'hamburger', '4 nuggets': 'nuggets' };
  const COURTS = { 'Lipton Pastèque Menthe': 'Lipton Pastèque', 'Oasis Pomme Cassis Framboise': 'Oasis Cassis' };
  const options = c => D.choix[c].liste.map(x => { const [nom, plus] = Array.isArray(x) ? x : [x], [image, n = 1, taille = 1] = [IMAGES[nom] ?? null].flat(); return { nom: COURTS[nom] ?? nom, plus, image, n, taille }; }).sort((a, b) => !!a.plus - !!b.plus);
  const pile = (image, n = 1, taille = 1) => image ? `<i class="pile" data-n="${n}"${taille !== 1 ? ` style="scale:${taille}"` : ''}>${`<img src="${img(image)}" alt="" draggable="false">`.repeat(n)}</i>` : '';
  let seul = null; const paire = () => seul.enMenu ? [seul, enMenu(seul)] : null;

  /* ---------- La fiche ---------- */
  const f = $('#fiche'), filtre = Filtre($('.fiche__formule', f), { dechire }), noms = { ingredients: true, produits: true }, choisir = $('.choisir', f), cartes = $('ul', choisir), nav = $('nav', choisir), commander = $('.fiche__commander', f); let ici = null, opts = [], feuille = 0;
  /* un nom tient sur sa ligne : il rétrécit juste ce qu'il faut (scrollWidth ne voit pas la chute, qui le rapetisse) */
  function tenir(e) { e.style.fontSize = ''; e.style.textAlign = 'left';   /* centré, il déborde des deux côtés et la moitié ne se compte pas */ const s = getComputedStyle(e), bords = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight), l = e.scrollWidth - bords, place = e.clientWidth - bords; if (l > place) e.style.fontSize = parseFloat(s.fontSize) * place / l * .97 + 'px'; e.style.textAlign = ''; }
  const ajuster = () => { if (f.open) $$('h3,.choisir li>span,.recette--photos li>span', f).forEach(tenir); };
  function tourne(k, sens = 0) {
    const n = Math.ceil(opts.length / PAR_PAGE), l = Math.min(opts.length, PAR_PAGE); feuille = (k + n) % n; cartes.style.setProperty('--colonnes', l > 4 ? 3 : Math.min(l, 2)); cartes.style.setProperty('--rangs', l > 2 ? 2 : 1);
    cartes.innerHTML = opts.slice(feuille * PAR_PAGE, (feuille + 1) * PAR_PAGE).map((o, i) => `<li${o.image ? '' : ' class="est-mot"'}>${pile(o.image, o.n, o.taille)}<span style="--dechire:${dechire(i + 60, 16)}">${o.nom}</span><b${o.plus ? '' : ' class="inclus"'}>${o.plus ? '+ ' + euros(o.plus) : 'Inclus'}</b></li>`).join(''); choixPages.dire(feuille, n); ajuster(); if (sens) arrivent([...cartes.children], sens);
  }
  const choixPages = feuillets(cartes, 'Choix', pas => tourne(feuille + pas, pas)); $('header', choisir).append(choixPages.zone);
  /* le filtre : la formule, et les noms qu'on veut lire. Une ligne n'apparaît que si elle sert à ce plat ; les noms gardent leur réglage d'un plat à l'autre */
  function regler() {
    const deux = paire(), nommer = (nom, quoi) => ({ nom, actif: noms[quoi], change: oui => { noms[quoi] = oui; f.classList.toggle('sans-' + quoi, !oui); $$('.dit', f).forEach(e => e.classList.remove('dit')); regler(); ajuster(); } });
    filtre.poser(deux ? ici.menu ? 'En menu' : 'Seul' : /^(canette|bouteille)/i.exec(ici.quoi)?.[0] ?? 'Prix', [
      deux && { nom: 'En menu', plus: '+ ' + euros(seul.enMenu - seul.prix), actif: ici.menu, change: oui => sert(deux[+oui], true) },
      $('.recette--photos', f) && nommer('Noms des ingrédients', 'ingredients'), (deux ?? [ici]).some(q => q.choix?.length) && nommer('Noms des produits', 'produits')].filter(Boolean));
  }
  const nomme = e => { const l = e.target.closest('li'); $$('.dit', f).forEach(x => x !== l && x.classList.remove('dit')); if (l) l.classList.toggle('dit'); }; cartes.onclick = $('.recette ul', f).onclick = nomme;   /* noms cachés : un appui dit celui-là, un seul à la fois */
  function sert(p, change) {
    ici = p; const deux = paire(); $('.affiche', f).classList.toggle('est-menu', !!p.menu); $('.fiche__montant', f).textContent = montant(p); $('.fiche__montant', f).classList.toggle('est-mot', !p.prix); if (change) joue($('.fiche__montant', f), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX);
    regler();
    const R = p.choix || []; choisir.hidden = !R.length; nav.hidden = R.length < 2; f.classList.toggle('est-simple', !(deux ?? [p]).some(q => q.choix?.length));   /* la même taille, seul ou en menu */ nav.style.setProperty('--rayons', R.length);
    const prend = k => { const c = D.choix[R[k]]; [...nav.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); opts = options(R[k]); $('h4', choisir).textContent = nav.hidden ? c.nom : p.menu ? 'Ton menu' : 'Au choix'; $('small', choisir).textContent = c.dit || 'En plus'; tourne(0); };
    nav.replaceChildren(...R.map((c, k) => bouton(COURTS[D.choix[c].nom] ?? D.choix[c].nom, () => prend(k)))); [...nav.children].forEach((b, k) => { b.className = 'bout'; b.style.setProperty('--dechire', dechire(k + 70, 14)); }); if (R.length) prend(0); ajuster();
  }
  async function ouvrir(p) {
    seul = p;
    const i = $('.affiche__plat', f), zone = $('.recette', f), r = recette(p); i.src = img(p.img); await Promise.race([i.decode().catch(() => {}), new Promise(ok => setTimeout(ok, 400))]); caler(i);   /* elle s'ouvre avec sa photo, jamais vide */
    $('.affiche', f).dataset.famille = p.famille; $('h3', f).textContent = p.nom; zone.hidden = !r.photos && !r.mots.length; zone.classList.toggle('recette--photos', !!r.photos); $('h4', zone).textContent = r.photos ? 'Ingrédients' : p.famille === 'Boissons' ? 'À savoir' : 'Dedans';
    const n = r.photos?.length ?? 0; zone.style.setProperty('--rang', n > 6 ? Math.ceil(n / 2) : Math.max(n, 4)); zone.style.setProperty('--colonnes', [3, 5, 6, 9].includes(n) ? 3 : 4);
    $('ul', zone).replaceChildren(...(r.photos ? r.photos.map((x, k) => { const e = neuf('li', '', pile(x.image, x.n) + `<span>${x.nom}</span>`); e.style.animationDelay = k * 35 + 'ms'; return e; }) : r.mots.map(x => neuf('li', '', x))));
    $('.fiche__dit', f).innerHTML = p.famille === 'Milkshakes' ? 'Tu viens,<br>tu commandes,<br>tu fonds' : 'Quoi ?<br>T\'as pas encore<br>goûté ?';
    sert(p); f.showModal(); f.scrollTop = 0; ajuster(); f.focus();
  }
  $('.fermer', f).onclick = () => f.close(); f.onclick = e => { if (e.target === f) f.close(); }; addEventListener('resize', ajuster);
  commander.href = D.commande; commander.onclick = e => { if (!dispatchEvent(new CustomEvent('commande', { cancelable: true, detail: { plat: ici, formule: ici.menu ? 'menu' : 'seul' } }))) { e.preventDefault(); f.close(); } };
  /* la page derrière ne bouge pas : seule une fiche plus haute que l'écran défile, dans elle-même */
  const tient = e => { if (e.target === f || f.scrollHeight <= f.clientHeight + 1) e.preventDefault(); }; f.addEventListener('wheel', tient, { passive: false }); f.addEventListener('touchmove', tient, { passive: false });
  /* au téléphone, elle suit le doigt vers le bas ; tirée assez loin, elle se ferme */
  { let y0 = null, dy = 0; f.addEventListener('touchstart', e => y0 = innerWidth < 901 && f.scrollTop <= 0 ? e.touches[0].clientY : null, { passive: true }); f.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); f.style.translate = `0 ${dy}px`; }, { passive: true });
    f.addEventListener('touchend', () => { if (dy > 90) f.close(); else if (dy) f.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: calme ? 1 : 260, easing: DOUX }); f.style.translate = ''; dy = 0; }); }
  famille(0);
  /* tout ce que la carte et la fiche montrent, chargé d'avance */
  return { images: ['steak-rond', 'flamme', ...tous.map(p => p.img), ...LEXIQUE.map(l => l[2]), ...Object.values(IMAGES).map(x => [x].flat()[0])] };
};

/* La carte et la fiche d'un plat, au système de Hashtag (../hashtag-bangers/site/src/modules/carte et fiche, METHODE § 40, 47, 49) : six plats par page et des chevrons, jamais de barre de défilement ;
   le sac suit la ligne ; un appui ouvre la fiche : à gauche l'affiche et les ingrédients, à droite la formule, les choix, Commander.
   Commander : la page envoie « commande » ({ plat, formule }) ; un outil de commande qui l'écoute et fait preventDefault() prend la main, sinon le lien mène à leur boutique. */
window.Carte = (D, { img, euros, joue, calme, dechire }) => {
  const PAR_PAGE = 6, DOUX = 'cubic-bezier(.16,1,.3,1)', $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const neuf = (nom, classe, html = '') => { const e = document.createElement(nom); if (classe) e.className = classe; e.innerHTML = html; return e; }, bouton = (html, clic) => { const b = neuf('button', '', html); b.type = 'button'; b.onclick = clic; return b; };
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
    lignes.replaceChildren(...vus.map(p => { const b = bouton(`<i class="mini"><img src="${img(p.img)}" alt="" draggable="false"></i><b style="--n:${p.nom.length}">${p.nom}</b><strong>${euros(p.prix)}</strong>`, () => ouvrir(p)); b.setAttribute('aria-haspopup', 'dialog'); b.onpointerenter = b.onfocus = () => montrer(p); caler($('img', b)); return b; }));
    arrivent([...lignes.children], sens); montrer(vus[0]); pages.dire(page, n);
  }
  const pages = feuillets(lignes, 'Plats', pas => feuilleter(page + pas, pas)); lignes.after(pages.zone);
  function famille(i) { if (i === rayon) return; rayon = i; [...familles.children].forEach((b, k) => b.setAttribute('aria-selected', k === i)); feuilleter(0); }
  familles.append(...D.carte.map((f, i) => { const b = bouton(f.nom, () => famille(i)); b.setAttribute('role', 'tab'); return b; }));

  /* ---------- Un mot de leur recette, un nom court et sa photo (outils/ingredients.py). Le premier motif reconnu l'emporte. ---------- */
  const S = n => 'v-s-' + n, LEXIQUE = [
    [/sauce au choix/, 'Ta sauce', S('samourai')], [/mythique/, 'Sauce mythique', S('biggy')], [/chili tha/, 'Chili thaï', 'y-chili-thai'], [/biggy/, 'Biggy Burger', S('biggy')], [/barbecue/, 'Barbecue', S('barbecue')], [/pepper/, 'Sauce Pepper', S('pepper')], [/spicy/, 'Sauce Spicy', S('spicy')],
    [/mayo/, 'Mayonnaise', S('mayonnaise')], [/ketchup/, 'Ketchup', S('ketchup')], [/moutarde/, 'Moutarde', 'y-moutarde'], [/sarrasin/, 'Pavot sarrasin', 'y-pain-pavot'], [/fariné/, 'Pain fariné', 'y-pain-farine'], [/sans sésame/, 'Pain rond', 'y-pain-rond'], [/brioché/, 'Pain brioché', 'y-pain-rond'], [/sésame/, 'Pain sésame', 'y-pain-sesame'],
    [/pommes? de terre/, 'Galette pommes', 'y-galette-pommes'], [/^galette/, 'Galette', 'y-tortilla'], [/steak/, 'Steak grillé', 'y-steak'], [/escalopine/, 'Escalopine', 'y-poulet'], [/poulet/, 'Poulet épicé', 'y-tenders'], [/bacon/, 'Bacon de dinde', 'y-bacon'], [/cheddar/, 'Cheddar', 'y-cheddar'],
    [/iceberg/, 'Iceberg', 'y-iceberg'], [/salade/, 'Salade', 'y-salade'], [/tomate/, 'Tomates', 'y-tomates'], [/oignons rouges/, 'Oignons rouges', 'y-oignons'], [/oignon/, 'Oignons', 'y-oignons'], [/cornichon/, 'Cornichons', 'y-cornichons'], [/jalape/, 'Jalapeños', 'y-jalapenos']
  ], COMBIEN = { double: 2, triple: 3 };
  const lire = mot => { const m = mot.toLowerCase(), [, nom, image] = LEXIQUE.find(([r]) => r.test(m)) ?? [], n = COMBIEN[m.split(' ')[0]] ?? +(m.match(/^\d+/)?.[0] ?? 1), pluriel = n > 1 ? { 'Steak grillé': `${n} steaks`, Cheddar: `${n} cheddars` }[nom] : 0; return image && { nom: pluriel || nom, image, n: pluriel ? Math.min(n, 3) : 1 }; };
  const phrases = p => (p.quoi || D.milkshakes.find(m => m.img === p.img)?.quoi || '').split(/(?<=\.) /).map(t => t.replace(/\.$/, '')).filter(Boolean);
  /* la recette, sans ce que la formule ajoute. Un seul mot sans photo, et la fiche garde leurs mots : jamais une image devinée. */
  function recette(p) {
    const t = phrases(p), mots = t.filter(x => !/^avec frites/i.test(x)), l = (mots[0] ?? '').replace(/sauce (ketchup|biggy burger) et (?=moutarde|barbecue)/i, 'sauce $1, ').split(/, | et (?=sauce|oignons|surprise)/).map(lire);
    return mots.length === 1 && l.every(Boolean) ? { photos: l } : { mots: mots.flatMap(x => /^contient|^canette|^bouteille/i.test(x) ? [x] : x.split(/, | et (?=surprise)/)).map(x => grand(x.replace(/^avec une /i, ''))) };
  }

  /* ---------- Ce qu'on choisit avec un plat, un rayon à la fois ---------- */
  const boissons = Object.fromEntries(D.carte.find(f => f.nom === 'Boissons').plats.map(p => [p.nom, p.img])), sauces = Object.fromEntries(D.sauces.map(s => [s.nom, S(s.img)]));
  const IMAGES = { ...boissons, ...sauces, 'Sauce cheddar': S('cheddar'), 'Sauce cheddar et bacon': S('cheddar-bacon'), Steak: 'y-steak', 'Petit steak': 'y-steak', 'Grand steak': 'y-steak', Bacon: 'y-bacon', 'Pomme de terre': 'y-galette-pommes', Potatoes: 'y-potatoes', '2 steaks': ['y-steak', 2], '3 steaks': ['y-steak', 3], Moyenne: ['frites', 1, .72], Grande: 'frites', Hamburger: 'hamburger', '4 nuggets': 'nuggets' };
  const COURTS = { 'Cheddar Bacon Oignons': 'Bacon Oignons', 'Ajouter une boisson': 'Boisson', 'Sauce cheddar et bacon': 'Cheddar Bacon' };
  const options = (c, titre) => D.choix[c].liste.map(x => { const [nom, plus] = Array.isArray(x) ? x : [x], [image, n = 1, taille = 1] = [IMAGES[nom === 'Cheddar' && titre === 'Suppléments' ? '' : nom] ?? (nom === 'Cheddar' ? 'y-cheddar' : null)].flat(); return { nom: COURTS[nom] ?? nom, plus, image, n, taille }; }).sort((a, b) => !!a.plus - !!b.plus);
  const pile = (image, n = 1, taille = 1) => image ? `<i class="pile" data-n="${n}"${taille !== 1 ? ` style="scale:${taille}"` : ''}>${`<img src="${img(image)}" alt="" draggable="false">`.repeat(n)}</i>` : '';
  /* seul ou en menu : le même plat est écrit deux fois dans leur carte ; la fiche les réunit */
  const nu = p => p.nom.replace(/^Menu /, ''), paire = p => { const l = tous.filter(q => q !== p && nu(q) === nu(p) && !!q.menu !== !!p.menu && q.img === p.img); return l.length ? (p.menu ? [l[0], p] : [p, l[0]]) : null; };

  /* ---------- La fiche ---------- */
  const f = $('#fiche'), noms = $('.recette__noms', f), choisir = $('.choisir', f), cartes = $('ul', choisir), nav = $('nav', choisir), commander = $('.fiche__commander', f); let ici = null, opts = [], feuille = 0;
  /* un nom tient sur sa ligne : il rétrécit juste ce qu'il faut (scrollWidth ne voit pas la chute, qui le rapetisse) */
  function tenir(e) { e.style.fontSize = ''; e.style.textAlign = 'left';   /* centré, il déborde des deux côtés et la moitié ne se compte pas */ const s = getComputedStyle(e), bords = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight), l = e.scrollWidth - bords, place = e.clientWidth - bords; if (l > place) e.style.fontSize = parseFloat(s.fontSize) * place / l * .97 + 'px'; e.style.textAlign = ''; }
  const ajuster = () => { if (f.open) $$('h3,.choisir li>span,.recette--photos li>span', f).forEach(tenir); };
  function tourne(k, sens = 0) {
    const n = Math.ceil(opts.length / PAR_PAGE), l = Math.min(opts.length, PAR_PAGE); feuille = (k + n) % n; cartes.style.setProperty('--colonnes', l > 4 ? 3 : Math.min(l, 2)); cartes.style.setProperty('--rangs', l > 2 ? 2 : 1);
    cartes.innerHTML = opts.slice(feuille * PAR_PAGE, (feuille + 1) * PAR_PAGE).map((o, i) => `<li${o.image ? '' : ' class="est-mot"'}>${pile(o.image, o.n, o.taille)}<span style="--dechire:${dechire(i + 60, 16)}">${o.nom}</span><b${o.plus ? '' : ' class="inclus"'}>${o.plus ? '+ ' + euros(o.plus) : 'Inclus'}</b></li>`).join(''); choixPages.dire(feuille, n); ajuster(); if (sens) arrivent([...cartes.children], sens);
  }
  const choixPages = feuillets(cartes, 'Choix', pas => tourne(feuille + pas, pas)); $('header', choisir).append(choixPages.zone);
  function sert(p, change) {
    ici = p; const deux = paire(p); $('.affiche', f).classList.toggle('est-menu', !!p.menu); $('.fiche__montant', f).textContent = euros(p.prix); if (change) joue($('.fiche__montant', f), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX);
    $('.fiche__formule', f).replaceChildren(...(deux ? deux.map((q, k) => { const b = bouton(k ? 'En menu' : 'Seul', () => { if (q !== ici) sert(q, true); }); b.setAttribute('aria-pressed', q === p); return b; }) : [neuf('span', '', p.menu ? 'En menu' : /^(canette|bouteille)/i.exec(p.quoi)?.[0] ?? 'Prix')]));
    const R = p.choix || []; choisir.hidden = !R.length; nav.hidden = R.length < 2; f.classList.toggle('est-simple', !(deux ?? [p]).some(q => q.choix?.length));   /* la même taille, seul ou en menu */ nav.style.setProperty('--rayons', R.length);
    const prend = k => { const c = D.choix[R[k]]; [...nav.children].forEach((b, i) => b.setAttribute('aria-pressed', i === k)); opts = options(R[k], c.nom); $('h4', choisir).textContent = nav.hidden ? c.nom : p.menu ? 'Ton menu' : 'Au choix'; $('small', choisir).textContent = c.dit || 'En plus'; tourne(0); };
    nav.replaceChildren(...R.map((c, k) => bouton(COURTS[D.choix[c].nom] ?? D.choix[c].nom, () => prend(k)))); if (R.length) prend(0); ajuster();
  }
  async function ouvrir(p) {
    const i = $('.affiche__plat', f), zone = $('.recette', f), r = recette(p); i.src = img(p.img); await Promise.race([i.decode().catch(() => {}), new Promise(ok => setTimeout(ok, 400))]); caler(i);   /* elle s'ouvre avec sa photo, jamais vide */
    $('.affiche', f).dataset.famille = p.famille; $('h3', f).textContent = paire(p) ? nu(p) : p.nom; zone.hidden = !r.photos && !r.mots.length; zone.classList.toggle('recette--photos', !!r.photos); $('h4', zone).textContent = r.photos ? 'Ingrédients' : p.famille === 'Boissons' ? 'À savoir' : 'Dedans';
    const n = r.photos?.length ?? 0; zone.style.setProperty('--rang', n > 6 ? Math.ceil(n / 2) : Math.max(n, 4)); zone.style.setProperty('--colonnes', [3, 5, 6, 9].includes(n) ? 3 : 4);
    $('ul', zone).replaceChildren(...(r.photos ? r.photos.map((x, k) => { const e = neuf('li', '', pile(x.image, x.n) + `<span>${x.nom}</span>`); e.style.animationDelay = k * 35 + 'ms'; e.onclick = () => e.classList.toggle('dit'); return e; }) : r.mots.map(x => neuf('li', '', x))));
    $('.fiche__dit', f).innerHTML = p.famille === 'Milkshakes' ? 'Tu viens,<br>tu commandes,<br>tu fonds' : 'Quoi ?<br>T\'as pas encore<br>goûté ?';
    sert(p); f.showModal(); f.scrollTop = 0; ajuster(); f.focus();
  }
  noms.onclick = () => { const seules = $('.recette', f).classList.toggle('recette--seules'); noms.setAttribute('aria-pressed', !seules); };
  $('.fermer', f).onclick = () => f.close(); f.onclick = e => { if (e.target === f) f.close(); }; addEventListener('resize', ajuster);
  commander.href = D.commande; commander.onclick = e => { if (!dispatchEvent(new CustomEvent('commande', { cancelable: true, detail: { plat: ici, formule: ici.menu ? 'menu' : 'seul' } }))) { e.preventDefault(); f.close(); } };
  /* la page derrière ne bouge pas : seule une fiche plus haute que l'écran défile, dans elle-même */
  const tient = e => { if (e.target === f || f.scrollHeight <= f.clientHeight + 1) e.preventDefault(); }; f.addEventListener('wheel', tient, { passive: false }); f.addEventListener('touchmove', tient, { passive: false });
  /* au téléphone, elle suit le doigt vers le bas ; tirée assez loin, elle se ferme */
  { let y0 = null, dy = 0; f.addEventListener('touchstart', e => y0 = innerWidth < 901 && f.scrollTop <= 0 ? e.touches[0].clientY : null, { passive: true }); f.addEventListener('touchmove', e => { if (y0 === null) return; dy = Math.max(0, e.touches[0].clientY - y0); f.style.translate = `0 ${dy}px`; }, { passive: true });
    f.addEventListener('touchend', () => { if (dy > 90) f.close(); else if (dy) f.animate([{ translate: `0 ${dy}px` }, { translate: '0 0' }], { duration: calme ? 1 : 260, easing: DOUX }); f.style.translate = ''; dy = 0; }); }
  famille(0);
  /* tout ce que la carte et la fiche montrent, chargé d'avance */
  return { images: [...tous.map(p => p.img), ...LEXIQUE.map(l => l[2]), ...Object.values(IMAGES).map(x => [x].flat()[0])] };
};

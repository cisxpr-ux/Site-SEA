(() => {
  const D = window.OBG, $ = id => document.getElementById(id), { calme } = Feu;
  const nombre = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2 }), euros = n => nombre.format(n) + ' €', img = n => (window.IMAGES || {})[n] || `img/${n}.webp`;
  const joue = (el, pas, temps, courbe, retard = 0) => el.animate(pas, { duration: calme ? 1 : temps, delay: calme ? 0 : retard, easing: courbe, fill: 'both' });
  const PART = 'cubic-bezier(.55,.05,.85,.4)', DOUX = 'cubic-bezier(.16,1,.3,1)';
  const bouton = (html, clic) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.onclick = clic; return b; };

  /* Chaque bouton de papier a sa propre déchirure. */
  document.querySelectorAll('.papier').forEach((p, k) => {
    const n = 26, h = i => (Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1, pts = [];
    for (let i = 0; i <= n; i++) pts.push(`${i / n * 100}% ${h(i) * 13}%`);
    for (let i = 1; i < 5; i++) pts.push(`${100 - h(i + 40) * 2.2}% ${i * 20}%`);
    for (let i = n; i >= 0; i--) pts.push(`${i / n * 100}% ${100 - h(i + 80) * 13}%`);
    for (let i = 4; i > 0; i--) pts.push(`${h(i + 120) * 2.2}% ${i * 20}%`);
    p.style.setProperty('--dechire', `polygon(${pts.join()})`);
  });

  /* La rangée où l'on choisit : la photo de chacun, et son mot dessous quand il en a un. */
  const vignettes = (ou, liste, clic) => { ou.append(...liste.map((m, i) => { const b = bouton(`<img src="${img('v-' + m.img)}" alt="" draggable="false">${m.mot ? `<span>${m.mot}</span>` : ''}`, () => clic(i)); b.setAttribute('aria-label', m.nom); return b; })); return n => [...ou.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); };

  /* ---------- Le gril : on choisit son Woopper, il se pose sur la grille ---------- */
  const braises = Feu.braises($('braises')); let steaks = 3, gril = null;
  const choisit = vignettes($('woopper-choix'), D.woopper.map(w => ({ ...w, mot: w.combien })), n => {
    if (!gril || n === steaks) return; steaks = n; choisit(n);
    gril.sert(n, false, () => { if (n !== steaks) return; dit(n); joue($('woopper-combien'), [{ opacity: 0 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .4 }, { opacity: 1 }], 520, 'steps(6,end)'); joue($('replique'), [{ clipPath: 'inset(-20% 100% -20% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)' }], 520, DOUX); joue($('woopper-prix'), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX); });
  });
  function dit(n) { const w = D.woopper[n]; $('woopper-combien').textContent = w.combien; $('woopper-nom').setAttribute('aria-label', w.nom); $('woopper-prix').textContent = euros(w.prix); $('replique').textContent = w.dit; }
  choisit(steaks); dit(steaks);
  const papier = Feu.brulure($('allumage'), { trame: 0 }); papier.couvre(['#f6efe1', '#e6d9c1']);
  /* L'allumage : la page est un papier qui prend feu, et le gril est dessous. Le reste des images se charge après. */
  Gril($('gril'), { mot: D.mot, burgers: D.woopper, calme, entete: () => document.querySelector('.barre').offsetHeight + $('grill-titre').offsetHeight + 12 }).then(async g => {
    gril = g; const brule = papier.passe(['#f6efe1', '#e6d9c1'], null, { x: .5, y: .78, temps: 1500 }); setTimeout(() => g?.sert(3, true, braises.souffle), calme ? 0 : 420); await brule; $('allumage').remove(); Paquets.ouvre();
    if (g) Paquets.zone($('grill'), async souffle => { for (const n of [2, 1, 0]) { await g.charge(n); await souffle(); } });
  });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') gril?.regarde(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });

  /* ---------- Les milkshakes : l'un pousse l'autre, le papier de la nouvelle couleur brûle derrière lui ---------- */
  { const M = D.milkshakes, roules = [...document.querySelectorAll('.shakes .roule>span')], teintes = m => [m.fond, m.halo]; let ici = 0, peint = 0, tour = 0, shakes = null, fond = null;
    const textes = m => { $('shake-nom').textContent = m.nom; $('shake-quoi').textContent = m.quoi; $('shake-prix').textContent = m.prix ? euros(m.prix) : m.mention; $('shake-prix').parentNode.classList.toggle('est-mot', !m.prix); };
    const marque = vignettes($('vignettes'), M.map(({ img, nom }) => ({ img, nom })), i => shakes?.va(i, i > ici ? 1 : -1));
    async function change(i) { ici = i; marque(i); const moi = ++tour; await Promise.all(roules.map((r, n) => joue(r, [{ transform: 'none' }, { transform: 'translateY(-110%)' }], 220, PART, n * 24).finished)); if (moi !== tour) return; textes(M[i]); roules.forEach((r, n) => joue(r, [{ transform: 'translateY(110%)' }, { transform: 'none' }], 700, DOUX, 60 + n * 45)); }
    const couleur = (i, sens) => { fond.passe(teintes(M[peint]), teintes(M[i]), { x: sens > 0 ? .62 : .38, y: .55, temps: 900 }); peint = i; };
    addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = $('milkshakes').getBoundingClientRect(); if (s && b.top < innerHeight / 2 && b.bottom > innerHeight / 2) shakes?.suivant(s); });
    $('fond').parentNode.style.background = M[0].fond; textes(M[0]); marque(0); Paquets.zone($('milkshakes'), async souffle => {
      fond = Feu.brulure($('fond')); fond.pose(teintes(M[0])); await souffle(); const s = Milkshakes($('milkshakes'), M, { change, couleur, calme }); await s.pret(); await s.charge(0); shakes = s;
      Paquets.zone($('milkshakes'), async souffle => { for (let i = 1; i < M.length; i++) { await souffle(); await s.charge(i); } }); }); }

  /* ---------- Les boissons : le module de SEA, avec la DA d'OBG ---------- */
  { const b = $('canettes'), s = document.createElement('script'); b.dataset.boissons = D.canettes; if (D.commande) b.dataset.action = D.commande; s.src = 'boire/boissons.js'; Paquets.zone($('boissons'), () => new Promise(ok => { s.onload = s.onerror = ok; document.body.append(s); })); }

  /* ---------- Les desserts : ils arrivent par lots ---------- */
  { const doux = D.carte.find(f => f.nom === 'Desserts').plats, L = D.desserts.map(g => ({ ...g, plats: g.plats.map(q => ({ ...doux.find(p => p.nom === q.nom), ...q })) })), P = L.flatMap(g => g.plats), z = $('desserts'); let desserts = null;
    const marque = vignettes($('dessert-choix'), P.map(({ img, nom }) => ({ img, nom })), i => desserts?.vers(P[i].img)); L.reduce((n, g) => { if (n) $('dessert-choix').children[n].classList.add('est-lot'); return n + g.plats.length; }, 0);
    const couleur = i => { z.style.setProperty('--fond', L[i].fond); z.style.setProperty('--coin', L[i].coin); };
    const change = p => { marque(P.indexOf(p)); const [, sorte, nom] = p.nom.match(/^(Tiramisu )?(.*)/); $('dessert-sorte').textContent = sorte || 'Dessert'; $('dessert-nom').textContent = nom; $('dessert-prix').textContent = euros(p.prix); for (const e of [$('dessert-nom'), $('dessert-prix')]) joue(e, [{ transform: 'translateY(26%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX); };
    couleur(0); change(P[0]); Paquets.zone(z, async souffle => { const d = Desserts(z, L, { change, couleur, calme }); await d.pret(); await d.charge(0, souffle); desserts = d; Paquets.zone(z, async souffle => { for (let i = 1; i < L.length; i++) await d.charge(i, souffle); }); }); }

  /* ---------- Les sauces : le tender repasse avec celle qu'on choisit ---------- */
  { const S = D.sauces, z = $('sauces'); let sauces = null; const marque = vignettes($('sauce-choix'), S.map(({ img, nom }) => ({ img: 's-' + img, nom })), i => sauces?.va(i)); $('sauce-choix').children[S.findIndex(s => s.prix)].classList.add('est-lot');
    const change = (s, i) => { marque(i); $('sauce-sorte').textContent = s.prix ? 'En plus dans ton menu' : 'Dans ton menu'; $('sauce-nom').textContent = s.nom; $('sauce-nom').classList.toggle('est-long', s.nom.length > 16); $('sauce-prix').textContent = s.prix ? '+' + euros(s.prix) : 'Comprise'; for (const e of [$('sauce-nom'), $('sauce-prix')]) joue(e, [{ transform: 'translateY(26%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX); };
    change(S[0], 0); Paquets.zone(z, async souffle => { const s = Sauces(z, S, { change, calme }); await s.pret(); await s.charge(0); sauces = s; Paquets.zone(z, async souffle => { for (let i = 1; i < S.length; i++) { await souffle(); await s.charge(i); } }); }); }

  /* ---------- La carte : la zone a une hauteur fixe et sa liste défile dedans ; quoi qu'on ouvre, la page ne bouge pas ---------- */
  let rayon = -1; const assiette = $('assiette'), liste = $('plats');
  /* le produit tient dans un cercle, centré, quelle que soit sa forme : jamais au bord de la grille */
  assiette.lastChild.onload = e => { const i = e.target, r = i.naturalWidth / i.naturalHeight, c = Math.hypot(r, 1); i.style.setProperty('--l', r / c); i.style.setProperty('--h', 1 / c); };
  /* une phrase par ligne ; une recette devient une liste, un ingrédient par ligne : jamais un pâté */
  const grand = t => t[0].toUpperCase() + t.slice(1), phrases = t => t.split(/(?<=\.) /).map(p => { const l = p.replace(/\.$/, '').split(/, | et (?=sauce|oignons|surprise)/); return l.length > 2 ? `<ul class="recette">${l.map(x => `<li>${grand(x)}</li>`).join('')}</ul>` : `<p>${p}</p>`; }).join('');
  const choix = c => { const g = D.choix[c]; return `<h4>${g.nom}${g.dit ? `<small>${g.dit}</small>` : ''}</h4><ul>${g.liste.map(x => Array.isArray(x) ? `<li>${x[0]}<em>+ ${euros(x[1])}</em></li>` : `<li>${x}</li>`).join('')}</ul>`; };
  function ouvre(li, plat, fixe) {
    const b = li.firstChild, haut = b.getBoundingClientRect().top, etait = li.classList.contains('est-ouvert');
    [...$('plats').children].forEach(l => { l.classList.toggle('est-ouvert', l === li && (!etait || fixe)); l.firstChild.setAttribute('aria-expanded', l.classList.contains('est-ouvert')); });
    if (!fixe) { liste.scrollTop += b.getBoundingClientRect().top - haut;   /* une fiche se ferme au-dessus : le plat touché reste sous le doigt */
      const z = liste.getBoundingClientRect(), r = li.getBoundingClientRect(), reste = Math.min(r.bottom - z.bottom, r.top - z.top); if (li.classList.contains('est-ouvert') && reste > 0) liste.scrollBy({ top: reste, behavior: calme ? 'instant' : 'smooth' }); }
    const n = plat.img + !!plat.menu; if (assiette.dataset.n === n) return; assiette.dataset.n = n; assiette.classList.toggle('est-menu', !!plat.menu); assiette.classList.toggle('est-gobelet', D.milkshakes.some(m => m.img === plat.img)); assiette.lastChild.src = img(plat.img);
    if (!fixe) joue(assiette.lastChild, [{ transform: 'scale(.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX);
  }
  function famille(i) {
    if (i === rayon) return; rayon = i; [...$('familles').children].forEach((b, k) => b.setAttribute('aria-selected', k === i)); const P = D.carte[i].plats; liste.scrollTop = 0;
    $('plats').replaceChildren(...P.map(p => { const li = document.createElement('li'), b = bouton(`<b style="--n:${p.nom.length}">${p.nom}</b><strong>${euros(p.prix)}</strong><i aria-hidden="true"></i>`, () => ouvre(li, p)), f = document.createElement('div'); f.className = 'fiche'; f.innerHTML = '<div>' + (p.quoi ? phrases(p.quoi) : '') + (p.choix || []).map(choix).join('') + '</div>'; li.append(b, f); return li; }));
    ouvre($('plats').firstChild, P[0], true); [...$('plats').children].forEach((l, n) => joue(l, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, Math.min(n, 12) * 24));
  }
  Paquets.zone($('carte'), souffle => Paquets.images(['pepsi', 'frites', ...D.carte.flatMap(f => f.plats.map(p => p.img))], souffle));   /* chargées d'avance, trois par trois : aucune attente en touchant un plat */
  $('familles').append(...D.carte.map((f, i) => { const b = bouton(f.nom, () => famille(i)); b.setAttribute('role', 'tab'); return b; })); famille(0);

  /* ---------- Venir ---------- */
  document.querySelectorAll('[data-tel]').forEach(a => { a.href = 'tel:+33' + D.tel.replace(/\s/g, '').slice(1); a.querySelector('span').textContent = D.tel; });
  $('plan').href = D.plan; $('insta').href = D.insta; $('adresse').textContent = D.adresse; document.querySelectorAll('[data-commande]').forEach(a => D.commande ? a.href = D.commande : a.remove());
  const J = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], heure = m => `${m / 60 % 24 | 0} h${m % 60 ? ' ' + m % 60 : ''}`;
  function horloge() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    let j = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = +p.hour * 60 + +p.minute; const hier = (j + 6) % 7;
    if (m + 1440 < D.heures[hier][1]) { j = hier; m += 1440; } const [o, f] = D.heures[j];
    $('ouvert').textContent = m >= o && m < f ? `Ouvert jusqu'à ${heure(f)}` : `Ouvre à ${heure(m < o ? o : D.heures[(j + 1) % 7][0])}`;
    $('heures').replaceChildren(...[1, 2, 3, 4, 5, 6, 0].map(k => { const d = document.createElement('div'); d.innerHTML = `<dt>${J[k]}</dt><dd>${heure(D.heures[k][0])} – ${heure(D.heures[k][1])}</dd>`; d.classList.toggle('est-ici', k === j); return d; }));
  }
  horloge(); setInterval(horloge, 60000);
})();

(() => {
  const D = window.OBG, $ = id => document.getElementById(id), { calme } = Feu;
  const euros = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' €', img = n => (window.IMAGES || {})[n] || `img/${n}.webp`;
  const joue = (el, pas, temps, courbe, retard = 0) => el.animate(pas, { duration: calme ? 1 : temps, delay: calme ? 0 : retard, easing: courbe, fill: 'both' });
  const PART = 'cubic-bezier(.55,.05,.85,.4)', ARRIVE = 'cubic-bezier(.24,1.28,.42,1)', DOUX = 'cubic-bezier(.16,1,.3,1)';
  const suites = [], suite = () => suites.splice(0).forEach(f => f());   /* ce qui attend que l'ouverture soit finie */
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

  /* ---------- Le gril : un steak de plus, le burger saute, tourne et retombe dans les flammes ---------- */
  const braises = Feu.braises($('braises')), steak = $('ajoute'); let steaks = 3, gril = null;
  function dit(n) { const w = D.woopper[n]; $('woopper-combien').textContent = w.combien; $('woopper-nom').setAttribute('aria-label', w.nom); $('woopper-prix').textContent = euros(w.prix); $('replique').textContent = w.dit; steak.lastChild.textContent = n < 3 ? 'Rajoute un steak' : 'On recommence ?'; }
  /* On touche le steak qui grille : il saute dans le burger. À quatre, on repart d'un seul. */
  function rajoute() {
    if (!gril || steak.dataset.vole) return; steak.dataset.vole = 1; const n = (steaks + 1) % 4, i = steak.querySelector('img'), a = i.getBoundingClientRect(), z = $('gril').getBoundingClientRect(), dx = z.left + z.width / 2 - a.left - a.width / 2, dy = z.top + z.height * .46 - a.top;
    const vol = n ? joue(i, [{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * 1.25}px) rotate(-200deg) scale(1.15)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) rotate(-360deg) scale(1)`, offset: .92, opacity: 1 }, { transform: `translate(${dx}px,${dy}px) rotate(-360deg) scale(.7)`, opacity: 0 }], 620, 'cubic-bezier(.3,.1,.5,1)') : joue(i, [{ transform: 'none' }, { transform: 'scale(.9,.8)' }, { transform: 'none' }], 300, 'ease');
    setTimeout(() => { steaks = n; gril.sert(n, false, () => { dit(n); braises.souffle(); joue($('woopper-combien'), [{ opacity: 0 }, { opacity: 1 }, { opacity: .15 }, { opacity: 1 }, { opacity: .4 }, { opacity: 1 }], 520, 'steps(6,end)'); joue($('replique'), [{ clipPath: 'inset(-20% 100% -20% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)' }], 520, DOUX); joue($('woopper-prix'), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX); }); }, calme ? 0 : n ? 330 : 60);
    vol.finished.then(() => { vol.cancel(); joue(i, [{ transform: 'translateY(-26px) scale(.8)', opacity: 0 }, { transform: 'translateY(4px) scale(1.04)', opacity: 1, offset: .7 }, { transform: 'none' }], 420, 'ease-out'); delete steak.dataset.vole; });
  }
  steak.onclick = rajoute; dit(steaks);
  const papier = Feu.brulure($('allumage'), { trame: 0 }); papier.couvre(['#f6efe1', '#e6d9c1']);
  /* L'allumage : la page est un papier qui prend feu, et le gril est dessous. Le reste des images se charge après. */
  Gril($('gril'), { mot: D.mot, burgers: D.woopper, calme, entete: () => document.querySelector('.barre').offsetHeight + $('grill-titre').offsetHeight + 12 }).then(async g => {
    gril = g; const brule = papier.passe(['#f6efe1', '#e6d9c1'], null, { x: .5, y: .78, temps: 1500 }); g?.pret[3].then(() => setTimeout(() => g.sert(3, true, braises.souffle), calme ? 0 : 420)); await brule; $('allumage').remove(); suite();
  });
  { const z = $('tenir'); let x = null, v = 0, q = 0, total = 0;
    z.addEventListener('pointerdown', e => { x = e.clientX; v = total = 0; q = e.timeStamp; z.setPointerCapture(e.pointerId); });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') gril?.regarde(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (x === null) return; const d = e.clientX - x; v = d / Math.max(1, e.timeStamp - q); x = e.clientX; q = e.timeStamp; total += Math.abs(d); gril?.tient(d); }, { passive: true });
    for (const f of ['pointerup', 'pointercancel']) z.addEventListener(f, () => { if (x !== null) { x = null; total < 5 && f === 'pointerup' ? rajoute() : gril?.lache(v); } }); }

  /* ---------- Les milkshakes : l'un pousse l'autre, le papier de la nouvelle couleur brûle derrière lui ---------- */
  { const M = D.milkshakes, roules = [...document.querySelectorAll('.shakes .roule>span')], fond = Feu.brulure($('fond')), teintes = m => [m.fond, m.halo]; let ici = 0, peint = 0, tour = 0, shakes = null;
    const textes = m => { $('shake-nom').textContent = m.nom; $('shake-quoi').textContent = m.quoi; $('shake-prix').textContent = m.prix ? euros(m.prix) : m.mention; $('shake-prix').parentNode.classList.toggle('est-mot', !m.prix); };
    const marque = () => [...$('vignettes').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ici));
    async function change(i) { ici = i; marque(); const moi = ++tour; await Promise.all(roules.map((r, n) => joue(r, [{ transform: 'none' }, { transform: 'translateY(-110%)' }], 220, PART, n * 24).finished)); if (moi !== tour) return; textes(M[i]); roules.forEach((r, n) => joue(r, [{ transform: 'translateY(110%)' }, { transform: 'none' }], 700, DOUX, 60 + n * 45)); }
    const couleur = (i, sens) => { fond.passe(teintes(M[peint]), teintes(M[i]), { x: sens > 0 ? .62 : .38, y: .55, temps: 900 }); peint = i; };
    $('vignettes').append(...M.map((m, i) => { const b = bouton(`<img src="${img(m.img)}" alt="" draggable="false">`, () => shakes?.va(i, i > ici ? 1 : -1)); b.setAttribute('aria-label', m.nom); return b; }));
    addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = $('milkshakes').getBoundingClientRect(); if (s && b.top < innerHeight / 2 && b.bottom > innerHeight / 2) shakes?.suivant(s); });
    fond.pose(teintes(M[0])); textes(M[0]); marque(); suites.push(() => { shakes = Milkshakes($('milkshakes'), M, { change, couleur, calme }); }); }

  /* ---------- Les boissons : le module de SEA, avec la DA d'OBG ---------- */
  { const b = $('canettes'), s = document.createElement('script'); b.dataset.boissons = D.canettes; if (D.commande) b.dataset.action = D.commande; s.src = 'boire/boissons.js'; suites.push(() => document.body.append(s)); }

  /* ---------- Les desserts, sur la plaque ---------- */
  { const doux = D.carte.find(f => f.nom === 'Desserts').plats, P = D.plaque.map(q => ({ ...doux.find(p => p.nom === q.nom), ...q })); let plaque = null;
    const change = i => { const [, sorte, nom] = P[i].nom.match(/^(Tiramisu )?(.*)/); $('dessert-sorte').textContent = sorte || 'Dessert'; $('dessert-nom').textContent = nom; $('dessert-prix').textContent = euros(P[i].prix); for (const e of [$('dessert-nom'), $('dessert-prix')]) joue(e, [{ transform: 'translateY(26%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX); };
    change(0); suites.push(() => Desserts($('plaque'), P, { change, calme }).then(p => { plaque = p; })); $('dessert-avant').onclick = () => plaque?.va(-1); $('dessert-apres').onclick = () => plaque?.va(1); }

  /* ---------- La carte : toucher un plat ouvre sa fiche ; au téléphone, sa photo vient dedans ---------- */
  let rayon = -1; const assiette = $('assiette'), corps = assiette.parentNode, petit = matchMedia('(max-width:900px)');
  /* une phrase par ligne ; une recette devient une liste, un ingrédient par ligne : jamais un pâté */
  const grand = t => t[0].toUpperCase() + t.slice(1), phrases = t => t.split(/(?<=\.) /).map(p => { const l = p.replace(/\.$/, '').split(/, | et (?=sauce|oignons|surprise)/); return l.length > 2 ? `<ul class="recette">${l.map(x => `<li>${grand(x)}</li>`).join('')}</ul>` : `<p>${p}</p>`; }).join('');
  const choix = c => { const g = D.choix[c]; return `<h4>${g.nom}${g.dit ? `<small>${g.dit}</small>` : ''}</h4><ul>${g.liste.map(x => Array.isArray(x) ? `<li>${x[0]}<em>+ ${euros(x[1])}</em></li>` : `<li>${x}</li>`).join('')}</ul>`; };
  function ouvre(li, plat, fixe) {
    const b = li.firstChild, haut = b.getBoundingClientRect().top, etait = li.classList.contains('est-ouvert');
    [...$('plats').children].forEach(l => { l.classList.toggle('est-ouvert', l === li && (!etait || fixe)); l.firstChild.setAttribute('aria-expanded', l.classList.contains('est-ouvert')); });
    petit.matches ? li.lastChild.prepend(assiette) : corps.prepend(assiette);
    if (!fixe) scrollBy({ top: b.getBoundingClientRect().top - haut, behavior: 'instant' });   /* une fiche se ferme au-dessus : le plat touché reste sous le doigt */
    const n = plat.img + !!plat.menu; if (assiette.dataset.n === n) return; assiette.dataset.n = n; assiette.classList.toggle('est-menu', !!plat.menu); assiette.lastChild.src = img(plat.img);
    if (!fixe) joue(assiette.lastChild, [{ transform: 'translateY(-40%) rotate(-7deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 560, ARRIVE);
  }
  function famille(i) {
    if (i === rayon) return; rayon = i; [...$('familles').children].forEach((b, k) => b.setAttribute('aria-selected', k === i)); const P = D.carte[i].plats; corps.prepend(assiette);
    $('plats').replaceChildren(...P.map(p => { const li = document.createElement('li'), b = bouton(`<b style="--n:${p.nom.length}">${p.nom}</b><strong>${euros(p.prix)}</strong><i aria-hidden="true"></i>`, () => ouvre(li, p)), f = document.createElement('div'); f.className = 'fiche'; f.innerHTML = '<div>' + (p.quoi ? phrases(p.quoi) : '') + (p.choix || []).map(choix).join('') + '</div>'; li.append(b, f); return li; }));
    ouvre($('plats').firstChild, P[0], true); [...$('plats').children].forEach((l, n) => joue(l, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, Math.min(n, 12) * 24));
  }
  petit.addEventListener('change', () => { const r = rayon; rayon = -1; famille(r); });
  suites.push(() => D.carte.forEach(f => f.plats.forEach(p => { new Image().src = img(p.img); })));   /* chargées d'avance : aucune attente en touchant un plat */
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

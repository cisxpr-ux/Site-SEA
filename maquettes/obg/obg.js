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
  const braises = Feu.braises($('braises')); let steaks = 3, gril = null;
  function dit(n) { [...$('steaks').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); $('woopper-nom').textContent = D.woopper[n].nom; $('woopper-prix').textContent = euros(D.woopper[n].prix); }
  function grille(n) { if (n === steaks) return; steaks = n; dit(n); joue($('woopper-prix'), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, 260); gril?.sert(n, false, braises.souffle); }
  $('steaks').append(...D.woopper.map((w, i) => { const b = bouton(i + 1, () => grille(i)); b.setAttribute('aria-label', `${i + 1} steak${i ? 's' : ''}, ${w.nom}`); return b; })); dit(steaks);
  const papier = Feu.brulure($('allumage'), { trame: 0 }); papier.couvre(['#f6efe1', '#e6d9c1']);
  /* L'allumage : la page est un papier qui prend feu, et le gril est dessous. Le reste des images se charge après. */
  Gril($('gril'), { mot: D.mot, burgers: D.woopper, calme, entete: () => document.querySelector('.barre').offsetHeight + $('grill-titre').offsetHeight + 12 }).then(async g => {
    gril = g; const brule = papier.passe(['#f6efe1', '#e6d9c1'], null, { x: .5, y: .78, temps: 1500 }); g?.pret[3].then(() => setTimeout(() => g.sert(3, true, braises.souffle), calme ? 0 : 420)); await brule; $('allumage').remove(); suite();
  });
  { const z = $('tenir'); let x = null, v = 0, q = 0;
    z.addEventListener('pointerdown', e => { x = e.clientX; v = 0; q = e.timeStamp; z.setPointerCapture(e.pointerId); });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') gril?.regarde(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); if (x === null) return; const d = e.clientX - x; v = d / Math.max(1, e.timeStamp - q); x = e.clientX; q = e.timeStamp; gril?.tient(d); }, { passive: true });
    for (const f of ['pointerup', 'pointercancel']) z.addEventListener(f, () => { if (x !== null) { x = null; gril?.lache(v); } }); }

  /* ---------- Les milkshakes : le verre qu'on pousse, le fond qui brûle ---------- */
  const M = D.milkshakes, verre = $('gobelet'), roules = [...document.querySelectorAll('.shakes .roule>span')], fond = Feu.brulure($('fond'));
  const teintes = m => [m.fond, m.halo]; let ici = 0, tour = 0, allume = null, gobelet = 0, vire = 0, elan = 0;
  function textes(m) { $('shake-nom').textContent = m.nom; $('shake-quoi').textContent = m.quoi; $('shake-prix').textContent = m.prix ? euros(m.prix) : m.mention; $('shake-prix').parentNode.classList.toggle('est-mot', !m.prix); gobelet = M.indexOf(m); }
  function mot(m, sens) {
    $('milkshakes').style.setProperty('--n', Math.max(7.4, m.mot.length)); $('shake-mot').replaceChildren(...[...m.mot].map(l => Object.assign(document.createElement('span'), { textContent: l })));
    const l = [...$('shake-mot').children]; if (sens < 0) l.reverse(); l.forEach((s, i) => joue(s, [{ transform: 'translateY(105%) rotate(7deg)' }, { transform: 'none' }], 700, DOUX, i * 36));
  }
  const marque = () => [...$('vignettes').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ici));
  const pose = x => `translateX(${x}px) rotate(${x * .045}deg)`, retour = x => joue(verre, [{ transform: pose(x) }, { transform: 'none' }], 700, ARRIVE);
  async function va(i, sens = 1, depuis = 0) {
    i = (i + M.length) % M.length; if (i === ici) return retour(depuis);
    const moi = ++tour, m = M[i], large = Math.max(verre.offsetWidth * 1.2, innerWidth * .36), de = allume || teintes(M[ici]); ici = i; allume = teintes(m); marque();
    elan = sens * 9; fond.passe(de, teintes(m), { x: sens > 0 ? .86 : .14, y: .6, temps: 1150 });
    roules.forEach((r, n) => joue(r, [{ transform: 'none' }, { transform: 'translateY(-110%)' }], 280, PART, n * 24));
    [...$('shake-mot').children].forEach((s, n) => joue(s, [{ transform: 'none' }, { transform: 'translateY(-105%)' }], 330, PART, n * 16));
    await joue(verre, [{ transform: pose(depuis), opacity: 1 }, { opacity: 1, offset: .6 }, { transform: `translateX(${-sens * large}px) rotate(${-sens * 16}deg) scale(.9)`, opacity: 0 }], 430 * (1 - Math.min(Math.abs(depuis) / large, .7)), PART).finished;
    if (moi !== tour) return; textes(m); mot(m, sens);
    joue(verre, [{ transform: `translateX(${sens * large * 1.15}px) rotate(${sens * 20}deg) scale(.9)`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'none', opacity: 1 }], 950, ARRIVE);
    roules.forEach((r, n) => joue(r, [{ transform: 'translateY(110%)' }, { transform: 'none' }], 750, DOUX, 60 + n * 55));
  }
  let debut = null, ecart = 0;
  verre.addEventListener('pointerdown', e => { debut = e.clientX; ecart = 0; verre.setPointerCapture(e.pointerId); });
  verre.addEventListener('pointermove', e => { if (debut === null) return; vire += (e.clientX - debut - ecart) * .012; ecart = e.clientX - debut; verre.getAnimations().forEach(a => a.cancel()); verre.style.transform = pose(ecart); });
  const lache = () => { if (debut === null) return; debut = null; verre.style.transform = ''; const s = ecart < 0 ? 1 : -1; if (Math.abs(ecart) > 60) va(ici + s, s, ecart); else if (ecart) retour(ecart); };
  verre.addEventListener('pointerup', lache); verre.addEventListener('pointercancel', lache);
  $('avant').onclick = () => va(ici - 1, -1); $('apres').onclick = () => va(ici + 1, 1);
  addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = $('milkshakes').getBoundingClientRect(); if (s && b.top < innerHeight / 2 && b.bottom > innerHeight / 2) va(ici + s, s); });
  $('vignettes').append(...M.map((m, i) => { const b = bouton(`<img src="${img(m.img)}" alt="" draggable="false">`, () => va(i, i > ici ? 1 : -1)); b.setAttribute('aria-label', m.nom); return b; }));
  fond.pose(teintes(M[0])); textes(M[0]); mot(M[0], 1); marque();
  /* Le gobelet : leur photo, en volume ; il tourne sur lui-même quand on le pousse. */
  { const t = $('shake-toile'), gl = t.getContext('webgl2', { alpha: true, antialias: true }), V = gl && Volume(gl), verres = [];
    if (V) { suites.push(() => M.forEach((m, i) => Volume.image(m.img).then(im => { verres[i] = V.charger(im); })));
      Volume.boucle(t, (s, dt, l, H, d) => { if (debut === null) { vire += elan * dt; elan *= Math.exp(-dt * 2.3); if (Math.abs(elan) < 1.6) vire += (Math.round(vire / 6.2832) * 6.2832 - vire) * (1 - Math.exp(-dt * 3.4)); }
        gl.viewport(0, 0, t.width, t.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); const o = verres[gobelet]; if (!o) return; const h = Math.min(H * .94, l * .74 / o.ratio), a = calme ? 0 : Math.sin(s * .9);
        V.pose(o, { x: l / 2 * d, y: (H * .03 + (a + 1) * 5) * d, h: h * d, tour: vire + a * .20, penche: .03, roule: a * .012, clair: .84, lueur: .10, feu: [1, .8, .5], torche: [Math.sin(s * .6) * .9, .5, .9], l: t.width, H: t.height }); }); } }

  /* ---------- Les boissons : le module de SEA, avec la DA d'OBG ---------- */
  { const b = $('canettes'), s = document.createElement('script'); b.dataset.boissons = D.canettes; if (D.commande) b.dataset.action = D.commande; s.src = 'boire/boissons.js'; suites.push(() => document.body.append(s)); }

  /* ---------- Les desserts, sur la plaque ---------- */
  { const doux = D.carte.find(f => f.nom === 'Desserts').plats, P = D.plaque.map(q => ({ ...doux.find(p => p.nom === q.nom), ...q })); let plaque = null;
    const change = i => { const [, sorte, nom] = P[i].nom.match(/^(Tiramisu )?(.*)/); $('dessert-sorte').textContent = sorte || 'Dessert'; $('dessert-nom').textContent = nom; $('dessert-nom').style.setProperty('--n', Math.max(12, nom.length)); $('dessert-prix').textContent = euros(P[i].prix); for (const e of [$('dessert-nom'), $('dessert-prix')]) joue(e, [{ transform: 'translateY(26%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX); };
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

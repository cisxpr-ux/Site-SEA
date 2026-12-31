(() => {
  const D = window.OBG, $ = id => document.getElementById(id), { calme } = Feu;
  const euros = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' €', img = n => (window.IMAGES || {})[n] || `img/${n}.webp`;
  const joue = (el, pas, temps, courbe, retard = 0) => el.animate(pas, { duration: calme ? 1 : temps, delay: calme ? 0 : retard, easing: courbe, fill: 'both' });
  const PART = 'cubic-bezier(.55,.05,.85,.4)', ARRIVE = 'cubic-bezier(.24,1.28,.42,1)', DOUX = 'cubic-bezier(.16,1,.3,1)';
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

  /* ---------- Le grill : un steak de plus, le burger grandit ---------- */
  const braises = Feu.braises($('braises')); let steaks = -1;
  const burgers = D.woopper.map(w => { const i = new Image(); i.src = img(w.img); i.alt = w.nom; i.draggable = false; i.style.setProperty('--t', w.taille); $('burger').append(i); return i; });
  function grille(n, premier) {
    if (n === steaks) return; const avant = burgers[steaks]; steaks = n;
    burgers.forEach((b, i) => b.classList.toggle('est-la', i === n)); [...$('steaks').children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    $('woopper-nom').textContent = D.woopper[n].nom; $('woopper-prix').textContent = euros(D.woopper[n].prix); braises.souffle();
    const k = avant ? avant.offsetHeight / burgers[n].offsetHeight : .2;
    joue(burgers[n], premier ? [{ transform: 'translateY(-130%) scale(.94,1.08)' }, { transform: 'scale(1.09,.86)', offset: .62 }, { transform: 'scale(.97,1.05)', offset: .82 }, { transform: 'none' }]
      : [{ transform: `scale(1.02,${k})` }, { transform: `scale(1.1,${k * .8})`, offset: .22 }, { transform: 'scale(.95,1.09)', offset: .6 }, { transform: 'scale(1.03,.97)', offset: .82 }, { transform: 'none' }], premier ? 900 : 620, 'ease-in-out');
    joue($('woopper-prix'), [{ transform: 'translateY(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX);
  }
  $('steaks').append(...D.woopper.map((w, i) => { const b = bouton(i + 1, () => grille(i)); b.setAttribute('aria-label', `${i + 1} steak${i ? 's' : ''}, ${w.nom}`); return b; }));

  /* L'allumage : la page est un papier qui prend feu, et le grill est dessous. */
  const papier = Feu.brulure($('allumage'), { trame: 0 }); papier.couvre(['#f6efe1', '#e6d9c1']);
  Promise.all([burgers[3].decode().catch(() => {}), document.fonts.ready]).then(async () => {
    setTimeout(() => { grille(3, true); joue(document.querySelector('.grill h1 .geant'), [{ transform: 'translateY(30%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], 900, DOUX); joue(document.querySelector('.grill h1 .pinceau'), [{ clipPath: 'inset(-20% 100% -20% -5%)' }, { clipPath: 'inset(-20% -5% -20% -5%)' }], 800, DOUX, 700); }, calme ? 0 : 650);
    await papier.passe(['#f6efe1', '#e6d9c1'], null, { x: .5, y: .72, temps: 1700 }); $('allumage').remove();
  });

  /* ---------- Les milkshakes : le verre qu'on pousse, le fond qui brûle ---------- */
  const M = D.milkshakes, verre = $('gobelet'), roules = [...document.querySelectorAll('.shakes .roule>span')], fond = Feu.brulure($('fond'));
  const teintes = m => [m.fond, m.halo]; let ici = 0, tour = 0, allume = null;
  function textes(m) { $('shake-nom').textContent = m.nom; $('shake-quoi').textContent = m.quoi; $('shake-prix').textContent = m.prix ? euros(m.prix) : m.mention; $('shake-photo').src = img(m.img); $('shake-photo').alt = 'Milkshake ' + m.nom; }
  function mot(m, sens) {
    $('shake-mot').style.setProperty('--n', Math.max(7.4, m.mot.length)); $('shake-mot').replaceChildren(...[...m.mot].map(l => Object.assign(document.createElement('span'), { textContent: l })));
    const l = [...$('shake-mot').children]; if (sens < 0) l.reverse(); l.forEach((s, i) => joue(s, [{ transform: 'translateY(105%) rotate(7deg)' }, { transform: 'none' }], 700, DOUX, i * 36));
  }
  const marque = () => [...$('vignettes').children].forEach((b, i) => b.setAttribute('aria-pressed', i === ici));
  const pose = x => `translateX(${x}px) rotate(${x * .045}deg)`, retour = x => joue(verre, [{ transform: pose(x) }, { transform: 'none' }], 700, ARRIVE);
  async function va(i, sens = 1, depuis = 0) {
    i = (i + M.length) % M.length; if (i === ici) return retour(depuis);
    const moi = ++tour, m = M[i], large = Math.max(verre.offsetWidth * 1.2, innerWidth * .36), de = allume || teintes(M[ici]); ici = i; allume = teintes(m); marque();
    fond.passe(de, teintes(m), { x: sens > 0 ? .86 : .14, y: .6, temps: 1150 });
    roules.forEach((r, n) => joue(r, [{ transform: 'none' }, { transform: 'translateY(-110%)' }], 280, PART, n * 24));
    [...$('shake-mot').children].forEach((s, n) => joue(s, [{ transform: 'none' }, { transform: 'translateY(-105%)' }], 330, PART, n * 16));
    await joue(verre, [{ transform: pose(depuis), opacity: 1 }, { opacity: 1, offset: .6 }, { transform: `translateX(${-sens * large}px) rotate(${-sens * 16}deg) scale(.9)`, opacity: 0 }], 430 * (1 - Math.min(Math.abs(depuis) / large, .7)), PART).finished;
    if (moi !== tour) return; textes(m); mot(m, sens);
    joue(verre, [{ transform: `translateX(${sens * large * 1.15}px) rotate(${sens * 20}deg) scale(.9)`, opacity: 0 }, { opacity: 1, offset: .22 }, { transform: 'none', opacity: 1 }], 950, ARRIVE);
    roules.forEach((r, n) => joue(r, [{ transform: 'translateY(110%)' }, { transform: 'none' }], 750, DOUX, 60 + n * 55));
  }
  let debut = null, ecart = 0;
  verre.addEventListener('pointerdown', e => { debut = e.clientX; ecart = 0; verre.setPointerCapture(e.pointerId); });
  verre.addEventListener('pointermove', e => { if (debut === null) return; ecart = e.clientX - debut; verre.getAnimations().forEach(a => a.cancel()); verre.style.transform = pose(ecart); });
  const lache = () => { if (debut === null) return; debut = null; verre.style.transform = ''; const s = ecart < 0 ? 1 : -1; if (Math.abs(ecart) > 60) va(ici + s, s, ecart); else if (ecart) retour(ecart); };
  verre.addEventListener('pointerup', lache); verre.addEventListener('pointercancel', lache);
  $('avant').onclick = () => va(ici - 1, -1); $('apres').onclick = () => va(ici + 1, 1);
  addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = $('milkshakes').getBoundingClientRect(); if (s && b.top < innerHeight / 2 && b.bottom > innerHeight / 2) va(ici + s, s); });
  $('vignettes').append(...M.map((m, i) => { const b = bouton(`<img src="${img(m.img)}" alt="" draggable="false">`, () => va(i, i > ici ? 1 : -1)); b.setAttribute('aria-label', m.nom); return b; }));
  fond.pose(teintes(M[0])); textes(M[0]); mot(M[0], 1); marque(); M.forEach(m => { const i = new Image(); i.src = img(m.img); i.decode().catch(() => {}); });

  /* ---------- La carte ---------- */
  let rayon = -1;
  function montre(li, plat, fixe) {
    [...$('plats').querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', b === li)); const n = plat[3] || 'logo';   /* sans photo : leur logo, jamais la photo d'un autre plat */
    if ($('assiette').dataset.n === n) return;
    $('assiette').dataset.n = n; $('assiette').src = img(n); if (!fixe) joue($('assiette'), [{ transform: 'translateY(-46%) rotate(-7deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], 620, ARRIVE);
  }
  function famille(i) {
    if (i === rayon) return; rayon = i; [...$('familles').children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
    const P = D.carte[i].plats; $('plats').replaceChildren(...P.map(p => { const li = document.createElement('li'), b = bouton(`<b>${p[0]}</b><strong>${euros(p[1])}</strong><span>${p[2]}</span>`, () => montre(b, p)); li.append(b); return li; }));
    montre($('plats').children[0].firstChild, P[0]);
    [...$('plats').children].forEach((l, n) => joue(l, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, n * 28));
  }
  D.carte.forEach(f => f.plats.forEach(p => { if (p[3]) new Image().src = img(p[3]); }));   /* chargées d'avance : aucune attente en touchant un plat */
  $('familles').append(...D.carte.map((f, i) => { const b = bouton(f.nom, () => famille(i)); b.setAttribute('role', 'tab'); return b; })); famille(0);

  /* ---------- Venir ---------- */
  document.querySelectorAll('[data-tel]').forEach(a => { a.href = 'tel:+33' + D.tel.replace(/\s/g, '').slice(1); a.querySelector('span').textContent = D.tel; });
  $('plan').href = D.plan; $('insta').href = D.insta; $('adresse').textContent = D.adresse; D.commande ? $('commande').href = D.commande : $('commande').remove();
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

/* « Merci » : leur story à la une, tirée sur papier et couchée en diagonale. Le système est celui de Hashtag (modules/insta) : les colonnes glissent en sens contraire,
   un appui redresse une photo face à nous. Ici le mur tient en entier dans sa place, par pages ; une seule vidéo joue à la fois, l'une après l'autre, muette.
   Merci(zone, clips, { calme, dossier, dechire }) : zone est la <section>, clips vient de donnees-merci.js, dossier est celui des images. */
window.Merci = (zone, clips, { calme = matchMedia('(prefers-reduced-motion:reduce)').matches, dossier = 'clips/' } = {}) => {
  const $ = (q, r = zone) => r.querySelector(q), DOUX = 'cubic-bezier(.16,1,.3,1)', PART = 'cubic-bezier(.55,.05,.85,.4)';
  const neuf = (nom, classe, html = '') => { const e = document.createElement(nom); if (classe) e.className = classe; e.innerHTML = html; return e; };
  const joue = (el, pas, temps, courbe, retard = 0) => el.animate(pas, { duration: calme ? 1 : temps, delay: calme ? 0 : retard, easing: courbe, fill: 'backwards' });
  const vue = document.getElementById('merci-vue'), film = $('.merci-vue__film', vue), image = $('.merci-vue__image', vue), son = $('.merci-vue__son', vue), gestes = $('.merci-vue__gestes', vue);
  const scene = $('.merci__scene'), plan = $('.merci__plan'), mur = $('.merci__mur'), etroit = matchMedia('(max-width:600px)');
  const LIRE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.500v13l10.500-6.500z"/></svg>', chemin = (c, fin) => dossier + c.fichier + fin;

  /* Une déchirure en pixels : la même finesse sur une carte ou sur un grand papier. */
  function dechire(k, creux, n = 18, m = 26) {
    const h = i => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1 * creux).toFixed(1), p = [];
    for (let i = 0; i <= n; i++) p.push(`${i / n * 100}% ${h(i)}px`);
    for (let i = 1; i < m; i++) p.push(`calc(100% - ${h(i + 40)}px) ${i / m * 100}%`);
    for (let i = n; i >= 0; i--) p.push(`${i / n * 100}% calc(100% - ${h(i + 80)}px)`);
    for (let i = m - 1; i > 0; i--) p.push(`${h(i + 120)}px ${i / m * 100}%`);
    return `polygon(${p.join()})`;
  }
  zone.querySelectorAll('.papier').forEach((p, k) => p.style.setProperty('--dechire', dechire(k + 5, 7, 22, 6)));
  vue.querySelectorAll('.papier').forEach((p, k) => p.style.setProperty('--dechire', dechire(k + 9, 7, 22, 6)));
  $('.merci__suivre').style.setProperty('--dechire', dechire(3, 7, 30, 16)); $('.merci__logo').style.setProperty('--dechire', dechire(4, 6, 9, 9)); film.style.setProperty('--dechire', dechire(2, 7, 34, 60));
  $('.merci__sac').innerHTML = `<b>${'OBG '.repeat(10)}</b>`.repeat(14);

  function feuillets(mot, tourner) {
    const fl = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, e = neuf('div', 'pages', `<button type="button" aria-label="${mot} d'avant">${fl('M14.6 5.6 8.4 12l6.2 6.4')}</button><span aria-live="polite"></span><button type="button" aria-label="${mot} d'après">${fl('M9.4 5.6 15.6 12l-6.2 6.4')}</button>`);
    e.querySelectorAll('button').forEach((b, k) => b.onclick = () => tourner(k ? 1 : -1)); return { e, dire: (k, n) => { e.children[1].textContent = `${k + 1} / ${n}`; e.classList.toggle('est-seule', n < 2); } };
  }
  /* le doigt tourne la page ; un glissé ne compte pas comme un appui */
  function glisser(ou, tourner) {
    let x = 0, y = 0; ou.addEventListener('touchstart', e => [x, y] = [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
    ou.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) tourner(-Math.sign(dx)); }, { passive: true });
  }

  /* ---------- Le mur ---------- */
  let page = -1, parPage = 10, cartes = [], proche = false, visible = false, tour = 0;
  const pages = feuillets('Page', s => va(page + s, s)); $('.merci__pages').append(pages.e); glisser(scene, s => va(page + s, s));
  function carte(c, i) {
    const b = neuf('button', 'merci-carte', `<span class="merci-carte__image"><img alt="" draggable="false" decoding="async"></span>${c.film ? `<i class="merci-carte__lire" style="--dechire:${dechire(i + 60, 5, 7, 7)}">${LIRE}</i>` : ''}`);
    b.type = 'button'; b.setAttribute('aria-label', (c.film ? 'Vidéo : ' : 'Photo : ') + c.nom); b.style.setProperty('--dechire', dechire(i + 20, 5)); if (proche) $('img', b).src = chemin(c, '.webp');
    b.onclick = () => ouvrir(i, b); if (c.film) b.onpointerenter = e => { if (e.pointerType === 'mouse' && lu !== i) lire(i); }; b.i = i; return b;
  }
  const colonnes = () => etroit.matches ? 2 : 5;
  /* La taille du mur se mesure : on projette, on compare à la place, on corrige. Aucune carte ne sort, à aucune largeur. */
  function tenir() {
    const place = scene.getBoundingClientRect(); if (!place.width) return; let k = 1, dx = 0, dy = 0; const pose = () => { plan.style.setProperty('--k', k); plan.style.setProperty('--dx', dx + 'px'); plan.style.setProperty('--dy', dy + 'px'); };
    mur.classList.add('est-mesure'); pose();
    for (let t = 0; t < 4; t++) {
      const r = cartes.map(c => c.getBoundingClientRect()), g = Math.min(...r.map(x => x.left)), d = Math.max(...r.map(x => x.right)), h = Math.min(...r.map(x => x.top)), b = Math.max(...r.map(x => x.bottom));
      k *= Math.min((place.width - 16) / (d - g), (place.height - 34) / (b - h)); dx += (place.left + place.right - g - d) / 2; dy += (place.top + place.bottom - h - b) / 2; pose();
    }
    mur.classList.remove('est-mesure');
  }
  async function va(k, sens = 0) {
    const n = Math.ceil(clips.length / parPage), moi = ++tour; k = (k + n) % n; if (k === page && sens) return; taire(); page = k; pages.dire(page, n);
    if (sens && !calme) await Promise.all(cartes.map((c, i) => c.animate([{ translate: '0 0', opacity: 1 }, { translate: `${-sens * 220}px 0`, opacity: 0 }], { duration: 230, delay: (i % colonnes()) * 18, easing: PART, fill: 'forwards' }).finished)).catch(() => {});
    if (moi !== tour) return;
    cartes = clips.slice(page * parPage, (page + 1) * parPage).map((c, i) => carte(c, page * parPage + i)); mur.style.setProperty('--colonnes', colonnes()); mur.replaceChildren(...cartes); tenir(); glisse();
    if (sens) cartes.forEach((c, i) => joue(c, [{ translate: `${sens * 260}px 0`, opacity: 0 }, { translate: '0 0', opacity: 1 }], 620, DOUX, (i % colonnes()) * 34));
    suite();
  }
  function monter() { const premier = page < 0 ? 0 : page * parPage; parPage = etroit.matches ? 4 : 10; page = -1; va(Math.floor(premier / parPage)); }

  /* Les colonnes glissent en sens contraire quand on défile ; la page garde la main, rien ne tourne au repos. */
  let prevu = 0; const glisse = () => { prevu = 0; if (calme) return; const r = zone.getBoundingClientRect(), p = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)); cartes.forEach((c, i) => c.style.top = (i % colonnes() % 2 ? 1 : -1) * p * 34 + 'px'); };
  addEventListener('scroll', () => { if (visible && !prevu) prevu = requestAnimationFrame(glisse); }, { passive: true });

  /* ---------- Une vidéo à la fois : le même lecteur passe d'une carte à la suivante ---------- */
  const lecteur = neuf('video'); Object.assign(lecteur, { muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true }); let lu = -1;
  const taire = () => { lu = -1; lecteur.pause(); lecteur.classList.remove('est-la'); if (lecteur.src) { lecteur.removeAttribute('src'); lecteur.load(); } lecteur.remove(); };
  function lire(i) { if (calme || !visible || vue.open || document.hidden) return; taire(); lu = i; $('.merci-carte__image', cartes[i - page * parPage]).append(lecteur); lecteur.src = chemin(clips[i], '.mp4'); lecteur.play().catch(() => {}); }
  const suite = () => { const l = cartes.filter(c => clips[c.i].film).map(c => c.i); if (l.length) lire(l[(l.indexOf(lu) + 1) % l.length]); };
  lecteur.addEventListener('playing', () => lecteur.classList.add('est-la')); lecteur.addEventListener('ended', suite); lecteur.addEventListener('error', () => lecteur.classList.remove('est-la'));

  /* ---------- Une photo redressée, et ses voisines ---------- */
  let ici = 0, gros = null, bruyant = false; const duo = feuillets('Clip', s => montrer(ici + s, s)); $('.merci-vue__pages', vue).append(duo.e); glisser(vue, s => montrer(ici + s, s));
  const etat = () => { image.classList.toggle('est-pause', !!gros?.paused); son.textContent = bruyant ? 'Couper le son' : 'Mettre le son'; son.setAttribute('aria-pressed', bruyant); };
  const vider = () => { if (gros) { gros.pause(); gros.removeAttribute('src'); gros.load(); gros = null; } image.replaceChildren(); };
  function montrer(i, sens = 0) {
    ici = (i + clips.length) % clips.length; const c = clips[ici]; vider(); image.append(neuf('img')); const p = image.firstChild; p.alt = c.nom; p.draggable = false; p.src = chemin(c, '-grand.webp');
    if (c.film) { gros = neuf('video'); Object.assign(gros, { muted: !bruyant, loop: true, playsInline: true, poster: chemin(c, '-grand.webp'), src: chemin(c, '.mp4'), disablePictureInPicture: true }); gros.onplay = gros.onpause = etat; image.append(gros, neuf('span', '', LIRE).firstChild); if (!calme) gros.play().catch(etat); }
    const h = $('h3', vue); h.textContent = c.nom; h.style.setProperty('--n', Math.max(c.nom.length, 8)); gestes.classList.toggle('est-photo', !c.film); film.style.cursor = c.film ? '' : 'default'; duo.dire(ici, clips.length); etat();
    if (sens) { joue(film, [{ transform: `translateX(${sens * 70}px) rotateZ(${sens * 3}deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX); joue(h, [{ transform: 'translateY(26%)', opacity: 0 }, { transform: 'none', opacity: 1 }], 380, DOUX); }
    for (const v of [1, -1]) new Image().src = chemin(clips[(ici + v + clips.length) % clips.length], '-grand.webp');   /* les voisines, d'avance */
  }
  function ouvrir(i, b) {
    const d = b.getBoundingClientRect(); taire(); bruyant = false; montrer(i); vue.showModal(); vue.focus(); const f = film.getBoundingClientRect(), s = getComputedStyle(zone);
    /* elle part couchée, à sa place sur le mur, et se redresse */
    joue(film, [{ transform: `translate(${d.left + d.width / 2 - f.left - f.width / 2}px,${d.top + d.height / 2 - f.top - f.height / 2}px) scale(${Math.min(d.width / f.width, d.height / f.height)}) rotateX(${s.getPropertyValue('--px')}) rotateZ(${s.getPropertyValue('--pz')})` }, { transform: 'none' }], 620, DOUX);
    joue($('.merci-vue__texte', vue), [{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 420, DOUX, 180);
  }
  film.onclick = () => { if (gros) gros.paused ? gros.play().catch(() => {}) : gros.pause(); };
  son.onclick = () => { bruyant = !bruyant; if (gros) { gros.muted = !bruyant; if (bruyant && gros.paused) gros.play().catch(() => {}); } etat(); };
  $('.merci-vue__fermer', vue).onclick = () => vue.close(); vue.onclick = e => { if (e.target === vue || e.target.classList.contains('merci-vue__cadre')) vue.close(); };
  vue.addEventListener('keydown', e => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); montrer(ici + s, s); } });
  /* au retour, le mur est à la page de la dernière photo vue */
  vue.addEventListener('close', () => { vider(); const k = Math.floor(ici / parPage); k !== page ? va(k) : suite(); cartes[ici - k * parPage]?.focus({ preventScroll: true }); });
  for (const t of ['wheel', 'touchmove']) vue.addEventListener(t, e => e.preventDefault(), { passive: false });   /* la page derrière ne bouge jamais */

  /* ---------- Rien ne se charge loin de l'écran, rien ne joue hors de lui ---------- */
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; proche = true; o.disconnect(); cartes.forEach(c => $('img', c).src = chemin(clips[c.i], '.webp')); let i = 0; const reste = () => { for (let n = 0; n < 3 && i < clips.length; n++) new Image().src = chemin(clips[i++], '.webp'); if (i < clips.length) setTimeout(reste, 160); }; setTimeout(reste, 600); }, { rootMargin: '900px' }).observe(zone);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) return taire(); glisse(); if (!vue.open && lu < 0) suite(); }, { threshold: .2 }).observe(scene);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { taire(); gros?.pause(); } else if (visible && !vue.open) suite(); });
  let attend = 0; new ResizeObserver(() => { clearTimeout(attend); attend = setTimeout(() => cartes.length && tenir(), 60); }).observe(scene); etroit.addEventListener('change', monter);
  document.addEventListener('dragstart', e => { if (zone.contains(e.target) || vue.contains(e.target)) e.preventDefault(); });
  monter();
};

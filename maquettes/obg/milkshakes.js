/* Les milkshakes : l'un pousse l'autre. Le geste vient du reel « Froth » (../../recettes/snack-restaurant-gestes.md, § 1) : les deux gobelets se voient ensemble, la couleur arrive
   après, comme si le nouveau l'avait apportée, puis ses ingrédients sortent de lui, à trois profondeurs. Images et code à nous.
   Milkshakes(zone, liste, { change(i, sens), couleur(i, sens), calme }) → { va(i, sens) } ; un milkshake : { img, mot, morceaux } */
window.Milkshakes = (zone, liste, { change, couleur, calme }) => {
  /* autour du gobelet : x, y (1 : le bord de la scène), taille (en hauteur de scène), profondeur (1 : contre l'œil, déjà flou), angle, quel morceau */
  const PLACES = [[-.50, -.40, .23, .50, -18, 0], [.52, -.34, .20, .45, 22, 1], [.42, .34, .17, .40, 40, 0], [-.40, .30, .15, .35, 12, 1], [-.90, .34, .44, 1, 24, 0], [.92, -.62, .38, .9, -14, 1], [.80, .20, .11, .30, -40, 0], [-.80, -.10, .10, .28, 130, 1]];
  const ETROIT = [[-.70, -.62, .15, .50, -18, 0], [.72, -.50, .14, .45, 22, 1], [.74, .40, .12, .40, 40, 0], [-.74, .28, .11, .35, 12, 1], [-1.02, .74, .26, 1, 24, 0], [1.04, -.90, .24, .9, -14, 1]];
  const N = liste.length, rang = k => ((k % N) + N) % N, img = n => (window.IMAGES || {})[n] || `img/${n}.webp`, $ = q => zone.querySelector(q), toile = $('.shakes__toile'), loin = $('.shakes__loin'), pres = $('.shakes__pres'), geant = $('.shakes__geant');
  const gl = toile.getContext('webgl2', { alpha: true, antialias: true }), V = gl && Volume(gl), RESSORT = [88, 13.5], JET = [60, 10], hasard = k => (Math.sin(k * 91.7) * 43758.5 % 1 + 1) % 1;
  const vues = liste.map((m, i) => {
    const mot = document.createElement('span'); mot.textContent = m.mot; mot.style.setProperty('--n', m.mot.length); geant.append(mot);
    const eclats = PLACES.map(([, , , p, , q], k) => { const e = new Image(); e.dataset.n = `m-${m.morceaux[q % m.morceaux.length]}${p > .8 ? '-flou' : ''}`; e.alt = ''; e.style.display = 'none'; e.draggable = false; (p > .8 ? pres : loin).append(e); return { e, k, p }; });
    return { x: 1, v: 0, but: 1, jet: 0, vj: 0, retard: 0, mot, eclats, o: null };
  });
  /* un gobelet et ses fruits, chargés une seule fois, à leur tour ou dès qu'on les demande */
  const charge = i => vues[i].pret ??= (async () => { for (const { e } of vues[i].eclats) if (!e.src) e.src = img(e.dataset.n); if (V) vues[i].o = V.charger(await Volume.image(liste[i].img)); })();
  Object.assign(vues[0], { x: 0, but: 0 }); let ici = 0, doigt = null, arrive = 0, attente = 0, teint = 0, sensT = 1; const souris = { x: 0, y: 0, sx: 0, sy: 0 };
  const ressort = (o, x, v, but, [k, f], dt) => { for (let i = 0; i < 4; i++) { o[v] += ((but - o[x]) * k - o[v] * f) * dt / 4; o[x] += o[v] * dt / 4; } };
  function va(i, sens = 1) {
    i = rang(i); if (i === ici) return; charge(i); const avant = vues[ici], v = vues[i]; ici = i; if (Math.abs(v.x) > .9) Object.assign(v, { x: sens, v: 0 });
    Object.assign(avant, { but: -sens, retard: .10 }); Object.assign(v, { but: 0, retard: .22, jet: 0, vj: 0 }); attente = .46; teint = i; sensT = sens; change(i, sens); if (calme) { avant.x = -sens; v.x = 0; }
  }
  let mesure = '', haut = 0, bas = 0;
  Volume.boucle(toile, (t, dt, l, H, d) => {
    if (gl) { gl.viewport(0, 0, toile.width, toile.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); } if (attente > 0 && (attente -= dt) <= 0) couleur(teint, sensT);
    souris.sx += (souris.x - souris.sx) * (1 - Math.exp(-dt * 5)); souris.sy += (souris.y - souris.sy) * (1 - Math.exp(-dt * 5)); arrive += (1 - arrive) * (1 - Math.exp(-dt * 3.2));
    if (mesure !== l + 'x' + H) { mesure = l + 'x' + H; const s = getComputedStyle(zone); haut = parseFloat(s.getPropertyValue('--scene-haut')); bas = parseFloat(s.getPropertyValue('--scene-bas')); }
    const etroit = l < 900, h = H - haut - bas, L = Math.min(l, h * 2.1), vie = calme ? 0 : 1, places = etroit ? ETROIT : PLACES;
    vues.forEach((w, i) => {
      if ((w.retard -= dt) < 0 && !(doigt?.bouge && i === ici)) ressort(w, 'x', 'v', w.but, RESSORT, dt); const pret = i === ici && Math.abs(w.x) < .32; calme ? w.jet = +pret : ressort(w, 'jet', 'vj', pret ? 1 : 0, JET, dt);
      const dehors = Math.abs(w.x) > .985 && w.but; w.mot.style.visibility = dehors ? 'hidden' : ''; for (const { e } of w.eclats) e.style.display = dehors ? 'none' : ''; if (dehors) return;
      const a = Math.abs(w.x), D = Math.min(l * .5 + h * .36, h * 1.12), x = w.x * D + vie * souris.sx * 14, leve = Math.sin(Math.PI * Math.min(a, 1)) * h * .05 + (1 - arrive) * -h * .5 + vie * Math.sin(t * 1.1) * 5;
      w.mot.style.transform = `translateX(${w.x * 104 - souris.sx * .7}%)`;
      if (w.o && V) V.pose(w.o, { x: (l / 2 + x) * d, y: (bas + leve) * d, h: h * 1.10 * (1 - .12 * Math.min(a, 1)) * d, tour: -w.x * 1.5 + vie * (Math.sin(t * .8) * .10 + souris.sx * .22), penche: .02, roule: -w.x * .26 + vie * Math.sin(t * .9) * .012, alpha: 1 - Math.max(0, Math.min(1, (a - .5) / .42)), clair: .93, lueur: .06, feu: [1, .85, .6], torche: [-.4 + souris.sx, .5, .9], l: toile.width, H: toile.height });
      w.eclats.forEach(({ e, k, p }) => {
        const q = places[k]; if (!q) return void (e.style.display = 'none'); const j = w.jet * 1.5 * arrive - k * .06, j1 = Math.max(0, Math.min(1.12, j)), f = vie * (.35 + p), T = q[2] * h;
        const X = x * (1 - p * .3) + q[0] * L / 2 * j1 + f * (Math.sin(t * (.5 + hasard(k) * .4) + k * 2) * 9 - souris.sx * 44), Y = -h * .20 * (1 - j1) + q[1] * h / 2 * j1 + f * (Math.cos(t * (.6 + hasard(k + 9) * .4) + k) * 11 - souris.sy * 32);
        e.style.width = T + 'px'; e.style.transform = `translate(${l / 2 + X}px,${haut + h / 2 + Y}px) translate(-50%,-50%) rotate(${q[4] + (1 - j1) * 200 + vie * Math.sin(t * .35 + k) * 14}deg) scale(${Math.min(1, j1 / .7)})`; e.style.opacity = Math.max(0, Math.min(1, j * 4));
      });
    });
  });
  const main = $('.shakes__main'); main.addEventListener('pointerdown', e => { doigt = { x: e.clientX, t: e.timeStamp, bouge: false }; main.setPointerCapture(e.pointerId); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { souris.x = e.clientX / innerWidth * 2 - 1; souris.y = e.clientY / innerHeight * 2 - 1; } if (!doigt) return; const dx = e.clientX - doigt.x; if (Math.abs(dx) > 6) doigt.bouge = true; if (doigt.bouge) vues[ici].x = Math.max(-.45, Math.min(.45, dx / zone.clientWidth)); }, { passive: true });
  const lache = e => { if (!doigt) return; const f = doigt, dx = e.clientX - f.x; doigt = null; if (!f.bouge) return; if (e.type === 'pointerup' && (Math.abs(dx) > zone.clientWidth * .13 || (Math.abs(dx) > 26 && e.timeStamp - f.t < 320))) va(ici - Math.sign(dx), -Math.sign(dx)); };   /* un appui sur celui qu'on voit ne rejoue rien : le geste ne part que quand on change (Clément, 31/12/2026, 14 h 15) */
  main.addEventListener('pointerup', lache); main.addEventListener('pointercancel', lache);
  return { charge, pret: () => V?.pret(), va, suivant: s => va(ici + s, s) };
};

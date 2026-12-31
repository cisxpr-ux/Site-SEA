/* Les desserts : ils flottent au milieu de l'écran et arrivent par lots ; un lot pousse l'autre, ses gourmandises sortent de derrière lui. Le geste vient des desserts de Hashtag (METHODE.md, § 23).
   Desserts(zone, lots, { change(plat, lot), couleur(lot), calme }) → { vers(img) } ; un lot : { plats: [{ img, taille, plat }], morceaux } ; plat : une part, elle reste de face. */
window.Desserts = (zone, lots, { change, couleur, calme }) => {
  /* la place de chacun dans son lot, le premier devant : x, y (en hauteur de scène), taille, roulis */
  const LARGE = { 3: [[0, 0, 1, 0], [.72, .05, .76, -.13], [-.72, .05, .76, .13]], 2: [[-.30, 0, .96, .06], [.52, .03, .84, -.10]] };
  const ETROIT = { 3: [[0, -.15, .80, 0], [.27, .22, .58, -.12], [-.27, .22, .58, .12]], 2: [[-.07, -.17, .74, .06], [.10, .25, .66, -.08]] };
  /* autour : x, y (1 : le bord de la scène), taille, profondeur (1 : contre l'œil, déjà flou), angle, quel morceau */
  const PRES = { large: [[-.35, -.74, .13, .4, -18, 0], [.35, -.76, .12, .4, 22, 1], [.86, .56, .12, .35, 40, 0], [-.86, .52, .12, .35, 12, 1], [-1.05, -.16, .28, 1, 24, 0], [1.06, -.26, .26, .95, -14, 1]],
    etroit: [[-.60, -.62, .15, .4, -18, 0], [.62, -.58, .14, .4, 22, 1], [.74, .62, .12, .35, 40, 0], [-.74, .56, .12, .35, 12, 1], [-1.02, .06, .32, 1, 24, 0], [1.04, -.10, .30, .95, -14, 1]] };
  const $ = q => zone.querySelector(q), toile = $('.desserts__toile'), titre = $('.desserts__infos'), pied = $('.pied'), loin = $('.desserts__loin'), pres = $('.desserts__pres'), gl = toile.getContext('webgl2', { alpha: true, antialias: true }), V = gl && Volume(gl), RESSORT = [70, 13], JET = [60, 11];
  const ressort = (o, x, v, but, [k, f], dt) => { for (let i = 0; i < 4; i++) { o[v] += ((but - o[x]) * k - o[v] * f) * dt / 4; o[x] += o[v] * dt / 4; } }, N = lots.length, rang = k => ((k % N) + N) % N;
  const G = lots.map((g, i) => ({
    but: i ? 1 : 0, jet: 0, vj: 0, devant: 0,
    pots: g.plats.map((q, k) => { const p = { ...q, x: 1, vx: 0, attend: 0, but: 1, o: null, place: null, k }; Volume.image(q.img).then(im => { if (V) p.o = V.charger(im); }); return p; }),
    eclats: PRES.large.map(([, , , p, , q], k) => { const e = new Image(); e.src = Volume.adresse(`m-${g.morceaux[q % g.morceaux.length]}${p > .8 ? '-flou' : ''}`); e.alt = ''; e.draggable = false; e.style.visibility = 'hidden'; (p > .8 ? pres : loin).append(e); return { e, k, p }; })
  }));
  let ici = 0, vu = false, doigt = null, zones = []; const souris = { x: 0, y: 0, sx: 0, sy: 0 };
  const dit = () => change(lots[ici].plats[G[ici].devant], ici);
  /* un lot entre du côté `sens`, un dessert après l'autre ; celui d'avant sort en face */
  function entre(i, sens, n = 0) {
    const g = G[i]; g.jet = g.vj = 0; g.pots.forEach((p, k) => { if (Math.abs(p.x) > .9) { p.x = sens; p.vx = 0; } p.but = 0; p.attend = .14 + ((k - n + g.pots.length) % g.pots.length) * .13; if (calme) p.x = 0; });
  }
  function va(i, sens, n = 0) {
    i = rang(i); const g = G[i]; if (i === ici) { g.devant = n; return dit(); }
    G[ici].pots.forEach((p, k) => { p.but = -sens; p.attend = k * .05; if (calme) p.x = -sens; }); if (g.pots.every(p => Math.abs(p.x) > .9)) for (const p of g.pots) p.place = null; g.devant = n; ici = i; entre(i, sens, n); couleur(i); dit();
  }
  Volume.boucle(toile, (t, dt, l, H, d) => {
    if (!vu) { vu = true; entre(0, 1); }
    if (gl) { gl.viewport(0, 0, toile.width, toile.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    souris.sx += (souris.x - souris.sx) * (1 - Math.exp(-dt * 5)); souris.sy += (souris.y - souris.sy) * (1 - Math.exp(-dt * 5));
    const etroit = l < 900, haut = titre.offsetTop + titre.offsetHeight + 24, bas = H - pied.offsetTop + 24, h = H - haut - bas, L = Math.min(l, h * 2.5), vie = calme ? 0 : 1, U = etroit ? Math.min(h, l * 1.25) : Math.min(h, l * .40), D = l * .5 + U * .5; zones = [];
    G.forEach((g, i) => {
      const n = g.pots.length, pret = i === ici && g.pots.every(p => Math.abs(p.x) < .25); calme ? g.jet = +pret : ressort(g, 'jet', 'vj', pret ? 1 : 0, JET, dt);
      for (const p of g.pots) {
        if ((p.attend -= dt) < 0) ressort(p, 'x', 'vx', p.but, RESSORT, dt);
        const but = (etroit ? ETROIT : LARGE)[n][(p.k - g.devant + n) % n]; p.place = p.place && !calme ? p.place.map((v, j) => v + (but[j] - v) * (1 - Math.exp(-dt * 7))) : [...but];
        if (!p.o || Math.abs(p.x) > .985 && p.but) continue; const [px, py, ps, pr] = p.place, a = Math.min(1, Math.abs(p.x)), glisse = i === ici && doigt?.bouge ? doigt.dx : 0, f = vie * (1.2 - ps * .5), T = U * ps * (p.taille || 1), hp = p.o.ratio > 1 ? T * .92 / p.o.ratio : T * .92;
        zones.push({ p, i, ps, x: l / 2 + p.x * D + px * U + glisse + souris.sx * 18 * f, y: bas + h / 2 - py * U + (Math.sin(t * (.9 + p.k * .13) + p.k * 2.1) * .018 * vie + Math.sin(Math.PI * a) * .06) * U - souris.sy * 10 * f, h: hp, l: hp * p.o.ratio, roule: pr - p.x * .5 + Math.sin(t * .7 + p.k * 1.7) * .03 * vie });
      }
      const hors = i !== ici && g.jet < .02; g.eclats.forEach(({ e, k, p }) => {
        if (hors) return void (e.style.visibility = 'hidden'); const q = PRES[etroit ? 'etroit' : 'large'][k], j = Math.max(0, Math.min(1.1, g.jet * 1.4 - k * .05)), f = vie * (.35 + p), X = q[0] * L / 2 * j + f * (Math.sin(t * .6 + k * 2) * 9 - souris.sx * 40), Y = q[1] * h / 2 * j + f * (Math.cos(t * .7 + k) * 10 - souris.sy * 28);
        e.style.visibility = ''; e.style.width = q[2] * U + 'px'; e.style.opacity = Math.max(0, Math.min(1, j * 3)); e.style.transform = `translate(${l / 2 + X}px,${haut + h / 2 + Y}px) translate(-50%,-50%) rotate(${q[4] + (1 - j) * 160 + vie * Math.sin(t * .35 + k) * 12}deg) scale(${Math.min(1, j / .7)})`;
      });
    });
    zones.sort((a, b) => a.ps - b.ps); if (V) for (const z of zones) V.pose(z.p.o, { x: z.x * d, y: (z.y - z.h / 2) * d, h: z.h * d, tour: z.p.plat ? 0 : vie * (Math.sin(t * .8 + z.p.k) * .07 + souris.sx * .10), penche: .02, roule: z.roule, clair: .94, lueur: .05, feu: [1, .85, .6], torche: [-.4 + souris.sx, .5, .9], l: toile.width, H: toile.height });
  });
  /* On touche un dessert : il passe devant. On glisse : le lot d'à côté arrive. */
  const main = $('.desserts__main'); main.addEventListener('pointerdown', e => { doigt = { x: e.clientX, t: e.timeStamp, dx: 0, bouge: false }; main.setPointerCapture(e.pointerId); });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { souris.x = e.clientX / innerWidth * 2 - 1; souris.y = e.clientY / innerHeight * 2 - 1; } if (!doigt) return; doigt.dx = (e.clientX - doigt.x) * .6; if (Math.abs(doigt.dx) > 5) doigt.bouge = true; }, { passive: true });
  const lache = e => {
    if (!doigt) return; const f = doigt, dx = e.clientX - f.x; doigt = null;
    if (f.bouge) { for (const p of G[ici].pots) p.x += dx * .6 / (zone.clientWidth * .5 + 1) * .8; if (e.type === 'pointerup' && (Math.abs(dx) > zone.clientWidth * .13 || (Math.abs(dx) > 26 && e.timeStamp - f.t < 320))) va(ici - Math.sign(dx), -Math.sign(dx)); return; }
    const b = main.getBoundingClientRect(), X = e.clientX - b.left, Y = b.bottom - e.clientY, z = [...zones].reverse().find(q => q.i === ici && Math.abs(X - q.x) < q.l / 2 && Math.abs(Y - q.y) < q.h / 2); if (z) va(ici, 1, z.p.k);
  };
  main.addEventListener('pointerup', lache); main.addEventListener('pointercancel', lache); dit();
  return { vers(img) { const i = lots.findIndex(g => g.plats.some(q => q.img === img)); va(i, i > ici ? 1 : -1, lots[i].plats.findIndex(q => q.img === img)); }, suivant: s => va(ici + s, s) };
};

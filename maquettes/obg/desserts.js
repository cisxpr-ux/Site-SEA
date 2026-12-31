/* Les desserts : ils flottent au milieu de l'écran et arrivent par lots ; un lot pousse l'autre, ses gourmandises sortent de derrière lui. Le geste vient des desserts de Hashtag (METHODE.md, § 23).
   Desserts(zone, lots, { change(plat, lot), couleur(lot), calme }) → { vers(img) } ; un lot : { plats: [{ img, taille, plat }], morceaux } ; plat : une part, elle reste de face. */
window.Desserts = (zone, lots, { change, couleur, calme }) => {
  /* chaque lot tourne en rond : celui qu'on choisit vient devant, les autres passent derrière lui, jamais au travers. x, y, taille : de face, puis ce que la profondeur (1 devant, -1 derrière) y change */
  const LARGE = { x: .83, y: [.033, -.033], t: [.84, .16] }, ETROIT = { x: .275, y: [.097, -.247], t: [.60, .16] }, TIERS = Math.PI * 2 / 3;
  /* autour : x, y (1 : le bord de la scène), taille, profondeur (1 : contre l'œil, déjà flou), angle, quel morceau */
  const PRES = { large: [[-.35, -.74, .13, .4, -18, 0], [.35, -.76, .12, .4, 22, 1], [.86, .56, .12, .35, 40, 0], [-.86, .52, .12, .35, 12, 1], [-1.05, -.16, .28, 1, 24, 0], [1.06, -.26, .26, .95, -14, 1]],
    etroit: [[-.60, -.62, .15, .4, -18, 0], [.62, -.58, .14, .4, 22, 1], [.74, .62, .12, .35, 40, 0], [-.74, .56, .12, .35, 12, 1], [-1.02, .06, .32, 1, 24, 0], [1.04, -.10, .30, .95, -14, 1]] };
  const $ = q => zone.querySelector(q), toile = $('.desserts__toile'), titre = $('.desserts__infos'), pied = $('.pied'), loin = $('.desserts__loin'), pres = $('.desserts__pres'), gl = toile.getContext('webgl2', { alpha: true, antialias: true }), V = gl && Volume(gl), RESSORT = [70, 13], JET = [60, 11];
  const ressort = (o, x, v, but, [k, f], dt) => { for (let i = 0; i < 4; i++) { o[v] += ((but - o[x]) * k - o[v] * f) * dt / 4; o[x] += o[v] * dt / 4; } }, N = lots.length, rang = k => ((k % N) + N) % N;
  const G = lots.map((g, i) => ({
    jet: 0, vj: 0, devant: 0, tour: 0, vt: 0, vers: 0,
    pots: g.plats.map((q, k) => { const p = { ...q, x: 1, vx: 0, attend: 0, but: 1, o: null, k }; return p; }),
    eclats: PRES.large.map(([, , , p, , q], k) => { const e = new Image(); e.dataset.n = `m-${g.morceaux[q % g.morceaux.length]}${p > .8 ? '-flou' : ''}`; e.alt = ''; e.draggable = false; e.style.display = 'none'; (p > .8 ? pres : loin).append(e); return { e, k, p }; })
  }));
  let ici = 0, vu = false, doigt = null, zones = []; const souris = { x: 0, y: 0, sx: 0, sy: 0 };
  const charge = async (i, souffle) => { for (const { e } of G[i].eclats) if (!e.src) e.src = Volume.adresse(e.dataset.n); for (const p of G[i].pots) { p.pret ??= Volume.image(p.img).then(im => { if (V) p.o = V.charger(im); }); if (souffle) { await p.pret; await souffle(); } } };
  /* par le plus court chemin : à trois, le rond se referme ; à deux, on revient */
  const tourne = (g, n) => { const N3 = g.pots.length; g.devant = n; if (N3 < 3) g.vers = n; else { const e = (((n - g.vers) % 3) + 3) % 3; g.vers += e > 1.5 ? e - 3 : e; } if (calme) g.tour = g.vers; };
  const dit = () => change(lots[ici].plats[G[ici].devant], ici);
  /* un lot entre du côté `sens`, un dessert après l'autre ; celui d'avant sort en face */
  function entre(i, sens, n = 0) {
    const g = G[i]; g.jet = g.vj = 0; g.pots.forEach((p, k) => { if (Math.abs(p.x) > .9) { p.x = sens; p.vx = 0; } p.but = 0; p.attend = .14 + ((k - n + g.pots.length) % g.pots.length) * .13; if (calme) p.x = 0; });
  }
  function va(i, sens, n = 0) {
    i = rang(i); const g = G[i]; if (i === ici && n === g.devant) return;   /* déjà devant : rien ne se rejoue */
    charge(i); if (i === ici) { tourne(g, n); return dit(); }
    G[ici].pots.forEach((p, k) => { p.but = -sens; p.attend = k * .05; if (calme) p.x = -sens; }); tourne(g, n); if (g.pots.every(p => Math.abs(p.x) > .9)) g.tour = g.vers; ici = i; entre(i, sens, n); couleur(i); dit();
  }
  let mesure = '', haut = 0, bas = 0;
  Volume.boucle(toile, (t, dt, l, H, d) => {
    if (!vu) { vu = true; entre(0, 1); }
    if (gl) { gl.viewport(0, 0, toile.width, toile.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
    souris.sx += (souris.x - souris.sx) * (1 - Math.exp(-dt * 5)); souris.sy += (souris.y - souris.sy) * (1 - Math.exp(-dt * 5));
    if (mesure !== l + 'x' + H) { mesure = l + 'x' + H; haut = titre.offsetTop + titre.offsetHeight + 24; bas = H - pied.offsetTop + 24; }
    const etroit = l < 900, h = H - haut - bas, L = Math.min(l, h * 2.5), vie = calme ? 0 : 1, U = etroit ? Math.min(h, l * 1.25) : Math.min(h, l * .40), D = l * .5 + U * .5; zones = [];
    G.forEach((g, i) => {
      const n = g.pots.length, pret = i === ici && g.pots.every(p => Math.abs(p.x) < .25); calme ? g.jet = +pret : ressort(g, 'jet', 'vj', pret ? 1 : 0, JET, dt);
      ressort(g, 'tour', 'vt', g.vers, [46, 12], dt); const F = etroit ? ETROIT : LARGE, ronde = g.pots.map(p => { const a = (p.k - g.tour) * TIERS; return { s: Math.sin(a), c: Math.cos(a) }; }), mx = ronde.reduce((v, q) => v + q.s, 0) / n * F.x;
      g.pots.forEach((p, k) => {
        if ((p.attend -= dt) < 0) ressort(p, 'x', 'vx', p.but, RESSORT, dt);
        if (!p.o || Math.abs(p.x) > .985 && p.but) return; const { s, c } = ronde[k], px = s * F.x - mx, py = F.y[0] + F.y[1] * c, ps = F.t[0] + F.t[1] * c, a = Math.min(1, Math.abs(p.x)), glisse = i === ici && doigt?.bouge ? doigt.dx : 0, f = vie * (1.2 - ps * .5), hp = U * ps * (p.taille || 1) * .92 / Math.max(1, p.o.ratio);
        zones.push({ p, i, rang: (i === ici ? 10 : 0) + c, x: l / 2 + p.x * D + px * U + glisse + souris.sx * 18 * f, y: bas + h / 2 - py * U + (Math.sin(t * (.9 + p.k * .13) + p.k * 2.1) * .018 * vie + Math.sin(Math.PI * a) * .06) * U - souris.sy * 10 * f, h: hp, l: hp * p.o.ratio, roule: -s * .15 - p.x * .5 + Math.sin(t * .7 + p.k * 1.7) * .03 * vie });
      });
      const hors = i !== ici && g.jet < .02; g.eclats.forEach(({ e, k, p }) => {
        if (hors) return void (e.style.display = 'none'); const q = PRES[etroit ? 'etroit' : 'large'][k], j = Math.max(0, Math.min(1.1, g.jet * 1.4 - k * .05)), f = vie * (.35 + p), X = q[0] * L / 2 * j + f * (Math.sin(t * .6 + k * 2) * 9 - souris.sx * 40), Y = q[1] * h / 2 * j + f * (Math.cos(t * .7 + k) * 10 - souris.sy * 28);
        e.style.display = ''; e.style.width = q[2] * U + 'px'; e.style.opacity = Math.max(0, Math.min(1, j * 3)); e.style.transform = `translate(${l / 2 + X}px,${haut + h / 2 + Y}px) translate(-50%,-50%) rotate(${q[4] + (1 - j) * 160 + vie * Math.sin(t * .35 + k) * 12}deg) scale(${Math.min(1, j / .7)})`;
      });
    });
    zones.sort((a, b) => a.rang - b.rang); if (V) for (const z of zones) V.pose(z.p.o, { x: z.x * d, y: (z.y - z.h / 2) * d, h: z.h * d, tour: z.p.plat ? 0 : vie * (Math.sin(t * .8 + z.p.k) * .07 + souris.sx * .10), penche: .02, roule: z.roule, clair: .94, lueur: .05, feu: [1, .85, .6], torche: [-.4 + souris.sx, .5, .9], l: toile.width, H: toile.height });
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
  return { charge, pret: () => V?.pret(), vers(img) { const i = lots.findIndex(g => g.plats.some(q => q.img === img)); va(i, i > ici ? 1 : -1, lots[i].plats.findIndex(q => q.img === img)); }, suivant: s => va(ici + s, s) };
};

/* Volume : une photo détourée devient un objet qui tourne, éclairé par le feu. WebGL seul, sans bibliothèque.
   Un burger, un gobelet, un pot sont ronds : chaque ligne de la photo donne un cercle, et la photo s'enroule dessus, devant puis derrière.
   const V = Volume(gl) ; const o = V.charger(image) ; V.pose(o, { x, y, h, tour, penche, roule, sx, sy, clair, feu, lueur, oeil, l, H }) : des pixels, y vers le haut depuis le bas. */
window.Volume = gl => {
  const N = 72, M = 56, VS = `#version 300 es
  in vec2 g;in vec4 f;uniform vec2 ecran,echelle;uniform vec3 place;uniform float tour,penche,roule,oeil,ratio;out vec2 uv;out vec3 nor;out float bord;
  void main(){float c=f.x,r=f.y,a=g.x;vec3 p=vec3((c-.5+sin(a)*r)*ratio,.5-g.y,cos(a)*r*ratio*.92);vec3 n=normalize(vec3(sin(a),f.z,cos(a)));
    uv=vec2(c+sin(a)*r*.965,g.y);bord=abs(sin(a));p.y-=-.5;p.xy*=echelle;
    float C=cos(tour),S=sin(tour);p.xz=vec2(p.x*C+p.z*S,-p.x*S+p.z*C);n.xz=vec2(n.x*C+n.z*S,-n.x*S+n.z*C);
    C=cos(penche);S=sin(penche);p.yz=vec2(p.y*C-p.z*S,p.y*S+p.z*C);n.yz=vec2(n.y*C-n.z*S,n.y*S+n.z*C);
    C=cos(roule);S=sin(roule);p.xy=vec2(p.x*C-p.y*S,p.x*S+p.y*C);n.xy=vec2(n.x*C-n.y*S,n.x*S+n.y*C);
    nor=n;p=p*place.z;float w=(oeil-p.z)/oeil;vec2 q=(place.xy-ecran*.5+p.xy)/(ecran*.5);gl_Position=vec4(q,-p.z/oeil*.5*w,w);}`,
  FS = `#version 300 es
  precision highp float;in vec2 uv;in vec3 nor;in float bord;uniform sampler2D photo;uniform float clair,lueur,alpha;uniform vec3 feu,torche;uniform vec2 pas;out vec4 s;
  float g(vec2 u){vec3 c=texture(photo,u).rgb;return dot(c,vec3(.3,.6,.1));}
  void main(){vec4 t=texture(photo,uv);if(t.a<.35)discard;vec3 c=t.rgb/t.a;
    vec3 n=normalize(nor);n.xy+=vec2(g(uv-vec2(pas.x,0.))-g(uv+vec2(pas.x,0.)),g(uv+vec2(0.,pas.y))-g(uv-vec2(0.,pas.y)))*1.1;n=normalize(n);
    float bas=max(0.,dot(n,normalize(vec3(0.,-.75,.62)))),cote=pow(1.-clamp(n.z,0.,1.),2.4),main=max(0.,dot(n,normalize(torche)));
    vec3 l=c*(clair+feu*bas*lueur*1.5+vec3(1.,.86,.66)*pow(main,2.)*.24)+feu*cote*lueur*(.5+.5*uv.y)*(.35+c);
    s=vec4(l,1.)*alpha*smoothstep(.35,.75,t.a);}`;
  const pr = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(pr, x); }
  gl.bindAttribLocation(pr, 0, 'g'); gl.bindAttribLocation(pr, 1, 'f'); gl.linkProgram(pr);
  let U = null; const adresses = () => Object.fromEntries(['ecran', 'echelle', 'place', 'tour', 'penche', 'roule', 'oeil', 'ratio', 'photo', 'clair', 'lueur', 'alpha', 'feu', 'torche', 'pas'].map(n => [n, gl.getUniformLocation(pr, n)]));
  const index = new Uint16Array(N * M * 6); for (let y = 0, k = 0; y < M; y++) for (let x = 0; x < N; x++) { const a = y * (N + 1) + x, b = a + N + 1; index.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  const I = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, I); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);

  /* droit : la photo reste de face, son contour ne sert pas. Le contour de la photo, ligne par ligne : le centre et le rayon de chaque cercle. */
  function contour(image) {
    const L = 96, H = 160, t = Object.assign(document.createElement('canvas'), { width: L, height: H }), c = t.getContext('2d', { willReadFrequently: true }); c.drawImage(image, 0, 0, L, H);
    const d = c.getImageData(0, 0, L, H).data, G = [], D = [];
    for (let y = 0; y < H; y++) { let g = -1, r = -1; for (let x = 0; x < L; x++) if (d[(y * L + x) * 4 + 3] > 110) { if (g < 0) g = x; r = x; } G.push(g); D.push(r); }
    for (let y = 1; y < H; y++) if (G[y] < 0) { G[y] = G[y - 1]; D[y] = D[y - 1]; } for (let y = H - 2; y >= 0; y--) if (G[y] < 0) { G[y] = G[y + 1]; D[y] = D[y + 1]; }
    const doux = l => l.map((_, y) => { let s = 0, n = 0; for (let k = -3; k <= 3; k++) { const q = l[Math.min(H - 1, Math.max(0, y + k))], p = 4 - Math.abs(k); s += q * p; n += p; } return s / n; });
    const g = doux(G), r = doux(D); return y => { const k = Math.min(H - 1, y * (H - 1)), i = k | 0, f = k - i, j = Math.min(H - 1, i + 1), a = g[i] + (g[j] - g[i]) * f, b = r[i] + (r[j] - r[i]) * f + 1; return [(a + b) / 2 / L, Math.max(.004, (b - a) / 2 / L)]; };
  }
  function charger(image, droit) {
    const l = image.naturalWidth || image.width, h = image.naturalHeight || image.height, ligne = droit ? () => [.5, .5] : contour(image), v = new Float32Array((N + 1) * (M + 1) * 6), ratio = l / h; let k = 0;
    for (let y = 0; y <= M; y++) { const q = y / M, [c, r] = ligne(q), a = ligne(Math.max(0, q - .02))[1], b = ligne(Math.min(1, q + .02))[1], pente = (b - a) * ratio / .04; for (let x = 0; x <= N; x++) v.set([(x / N - .5) * Math.PI, q, c, r, Math.max(-2, Math.min(2, pente)) * .6, 0], k++ * 6); }
    const o = { ratio, pas: [1.5 / l, 1.5 / h], va: gl.createVertexArray(), tex: gl.createTexture() }; gl.bindVertexArray(o.va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, I); gl.bindVertexArray(null);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return o;
  }
  /* La profondeur se vide à chaque objet : ils se peignent du plus loin au plus proche. */
  function pose(o, { x, y, h, tour = 0, penche = 0, roule = 0, sx = 1, sy = 1, clair = 1, lueur = 0, feu = [1, .42, .1], torche = [0, .3, 1], alpha = 1, l, H }) {
    gl.useProgram(pr); U ??= adresses(); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(o.va); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex);
    gl.uniform1i(U.photo, 0); gl.uniform2f(U.ecran, l, H); gl.uniform2f(U.echelle, sx, sy); gl.uniform3f(U.place, x, y, h); gl.uniform1f(U.oeil, H * 4.2); gl.uniform1f(U.ratio, o.ratio); gl.uniform1f(U.penche, penche); gl.uniform1f(U.roule, roule);
    gl.uniform1f(U.clair, clair); gl.uniform1f(U.lueur, lueur); gl.uniform1f(U.alpha, alpha); gl.uniform3fv(U.feu, feu); gl.uniform3fv(U.torche, torche); gl.uniform2fv(U.pas, o.pas);
    const devant = Math.cos(tour) > -.05, derriere = Math.abs(Math.sin(tour)) > .28 || !devant;
    if (derriere) { gl.uniform1f(U.tour, tour + Math.PI); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); }
    gl.uniform1f(U.tour, tour); gl.drawElements(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0); gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST);
  }
  return { charger, pose, pret: () => Volume.compile(gl, pr) };
};
/* L'image prête à devenir un volume, et la boucle d'une toile : elle ne tourne que quand on la voit. */
Volume.adresse = n => (window.IMAGES || {})[n] || `img/${n}.webp`;
/* la photo se décode hors de la page ; l'ancien chemin reste pour un navigateur qui ne sait pas */
Volume.image = async n => {
  try { return await createImageBitmap(await (await fetch(Volume.adresse(n))).blob(), { premultiplyAlpha: 'premultiply' }); }
  catch { const i = new Image(); i.src = Volume.adresse(n); await i.decode(); return i; }
};
/* attendre que la carte graphique ait fini de compiler, sans bloquer la page */
Volume.compile = async (gl, ...programmes) => {
  const x = gl.getExtension('KHR_parallel_shader_compile'); if (x) while (!programmes.every(p => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR))) await new Promise(ok => setTimeout(ok, 16));
  for (const p of programmes) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p), ...gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)));
};
/* La boucle ne tourne que quand on voit la toile ; à plus d'un écran et demi, la toile rend sa mémoire. La taille n'est lue que quand elle change. */
Volume.boucle = (toile, dessine, fin = 1.5) => {
  let vu = false, pres = false, id = 0, avant = 0, lent = 0, l = 0, H = 0, d = Math.min(devicePixelRatio || 1, fin);
  const taille = () => { if (pres && l && H) { const a = Math.round(l * d), b = Math.round(H * d); if (toile.width !== a || toile.height !== b) { toile.width = a; toile.height = b; toile.vierge = true; } } };   /* vierge : redimensionnée, donc effacée ; qui ne redessine pas à chaque image doit la repeindre */
  const une = t => { if (pres && l && H) dessine(t / 1000, 0, l, H, toile.width / l); };
  const pas = t => {
    id = vu ? requestAnimationFrame(pas) : 0; const dt = Math.min(.05, (t - avant) / 1000); avant = t; if (!l || !H) return;
    if (!navigator.webdriver) { lent = dt > .024 ? lent + 1 : Math.max(0, lent - .5); if (lent > 20 && d > .75) { d = Math.max(.75, d * .8); lent = 0; taille(); } } dessine(t / 1000, dt, l, H, toile.width / l);
  };
  new ResizeObserver(([e]) => { l = Math.round(e.contentRect.width); H = Math.round(e.contentRect.height); taille(); if (!id) requestAnimationFrame(une); }).observe(toile);
  new IntersectionObserver(([v]) => { pres = v.isIntersecting; if (pres) { taille(); if (!id) requestAnimationFrame(une); } else { toile.width = toile.height = 1; } }, { rootMargin: '150% 0px' }).observe(toile);
  new IntersectionObserver(([v]) => { vu = v.isIntersecting; if (vu && !id) { avant = performance.now(); id = requestAnimationFrame(pas); } }).observe(toile);
};

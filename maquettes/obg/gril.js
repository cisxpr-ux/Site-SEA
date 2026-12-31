/* Le gril : de vraies flammes, une grille en fonte, et le burger posé dessus. Tout se peint dans une toile ; la page garde ses textes et ses boutons.
   Gril(toile, { mot, burgers }) → { sert(n) : le burger n tombe sur le gril, tient(dx) : on le tourne au doigt, regarde(x, y) } */
window.Gril = async (toile, { mot, burgers, calme, entete }) => {
  const gl = toile.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance' }); if (!gl) return null;
  const V = Volume(gl), VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const BRUIT = `float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 q){float s=0.,m=.5;for(int i=0;i<5;i++){s+=m*n(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.7;m*=.5;}return s;}
  vec3 braise(float k){return clamp(vec3(k*2.6,k*k*1.75,k*k*k*k*1.35),0.,1.35);}`;
  /* Le feu, peint en petit : les flammes sont floues par nature, l'agrandir ne se voit pas. */
  const FEU = `#version 300 es
  precision highp float;uniform vec2 r;uniform float t,coup,sol,milieu;out vec4 s;${BRUIT}
  void main(){vec2 p=(gl_FragCoord.xy-vec2(r.x*.5,0.))/r.y;float y=p.y-sol;
    float large=abs(p.x)/(.5*r.x/r.y);vec2 q=vec2(p.x*2.6,y*1.5-t*.95);
    vec2 w=vec2(fbm(q+vec2(0.,-t*.35)),fbm(q*1.3+vec2(4.7,-t*.5)))-.47;float f=fbm(q*1.25+w*1.7),fin=fbm(vec2(p.x*7.5,y*3.2-t*2.1)+w*2.6);
    float haut=.62+coup*.40+.14*pow(large,1.4)+.16*n(vec2(p.x*3.+7.,t*.7));
    float k=f*1.42+fin*.42-.42-max(y,-.02)/haut*.86;k=smoothstep(0.,.86,k);k*=k*(1.30-.25*k);
    k*=mix(.62,1.,smoothstep(.10,.52,abs(p.x)));
    vec3 c=braise(k*1.05);float fumee=fbm(vec2(p.x*1.6-t*.04,y*1.1-t*.16)+w*.7);
    vec3 fond=mix(vec3(.16,.030,.020),vec3(.045,.018,.014),smoothstep(-.1,.75,y))+vec3(.20,.055,.02)*exp(-max(y,0.)*3.2)*(1.+coup);
    fond+=vec3(.085,.045,.035)*smoothstep(.42,.8,fumee)*smoothstep(.1,.7,y);
    s=vec4(min(fond+c,vec3(1.,.74,.34)),1.);}`;
  /* La page : le feu, le mot au fer rouge, puis la grille. */
  const TOUT = `#version 300 es
  precision highp float;uniform vec2 r;uniform float t,coup,sol,dpr;uniform vec4 boite;uniform sampler2D feu,mot,grille;uniform vec3 pied,vue;uniform vec2 bas;out vec4 s;${BRUIT}
  void main(){vec2 u=gl_FragCoord.xy/r,p=(gl_FragCoord.xy-vec2(r.x*.5,0.))/r.y;
    vec2 v=vec2(n(vec2(p.x*9.,p.y*7.-t*2.4)),n(vec2(p.x*9.+9.,p.y*7.-t*2.1)))-.5;float chaud=smoothstep(.95,.25,p.y);
    vec3 c=texture(feu,u+v*.006*chaud).rgb;
    vec2 m=(gl_FragCoord.xy-boite.xy)/boite.zw+v*vec2(.0022,.010)*(.35+coup);
    if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec2 a=texture(mot,vec2(m.x,1.-m.y)).rg;float nb=fbm(vec2(m.x*22.,m.y*5.-t*.5)),k=clamp((1.-m.y)*1.15-.18+(nb-.5)*.9+coup*.55,0.,1.);
      vec3 fer=mix(vec3(.98,.93,.84),vec3(1.,.62,.13),smoothstep(.10,.58,k));fer=mix(fer,vec3(.93,.21,.03),smoothstep(.55,1.,k)*.85);
      c+=vec3(1.,.30,.06)*a.g*(.30+.55*coup)*(1.-a.r);c=mix(c,fer,smoothstep(.35,.65,a.r));}
    /* la grille : une vraie photo, posée à la hauteur du sol ; ses braises respirent, le burger y pose son ombre */
    float y=sol-p.y;vec2 q=vec2(.5+(gl_FragCoord.x-r.x*.5)/vue.x,vue.z+y*r.y/vue.y);
    if(q.y>0.&&q.y<1.){vec3 f=texture(grille,q).rgb;float cl=max(f.r,max(f.g,f.b)),la=y>0.?1.:smoothstep(.05,.16,cl)*smoothstep(-.12,-.04,y);
      float rouge=smoothstep(.16,.55,f.r-f.b)*smoothstep(.35,.8,f.r);f*=1.28;f*=1.+rouge*.55+rouge*(.42*(fbm(vec2(p.x*7.,y*22.-t*.22))-.42)*2.+coup*.9);f+=vec3(1.,.34,.07)*coup*.10*la;
      vec2 k=(p-vec2(0.,pied.x));float ombre=exp(-pow(length(k/vec2(pied.y,pied.y*.17)),2.)*1.25)*pied.z;f*=1.-.93*ombre;f*=mix(1.,.10,smoothstep(bas.x,bas.y,y));
      c=mix(c,f,la);c+=vec3(1.,.36,.08)*exp(-abs(y)*60.)*(.10+.35*coup);}
    c*=1.-.42*pow(length((u-vec2(.5,.46))*vec2(1.05,.95))*1.28,3.);c+=(h(gl_FragCoord.xy+fract(t))-.5)/170.;s=vec4(c,1.);}`;
  const prog = fs => { const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(k); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const u = {}; return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) }; };
  const feu = prog(FEU), tout = prog(TOUT), plein = gl.createVertexArray(); gl.bindVertexArray(plein); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
  const texture = () => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
  const plaques = {}; for (const [k, n] of [['large', 'gril-large'], ['etroit', 'gril-etroit']]) Volume.image(n).then(im => { const x = texture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); plaques[k] = { x, l: im.naturalWidth, h: im.naturalHeight }; });
  const petit = { tex: texture(), l: 0, h: 0, fb: gl.createFramebuffer() }, lettres = texture();

  /* Le mot : les lettres dans le rouge, leur lueur dans le vert. */
  const BORD = { large: .100, etroit: .080 };   /* où est le bord arrière de la grille dans chaque photo */
  const volumes = burgers.map(() => null); let boite = [0, 0, 1, 1], ecrit = '', plafond = 0; const GARDE = .02, POSE = .125, avance = (l, H) => l < 900 ? 98 / H : POSE;   /* avance : de combien le burger est posé devant le bord arrière de la grille */
  /* la place du burger : au large, entre les deux mots ; au téléphone, sous le mot. Il ne touche jamais le titre (Clément, 31/12/2026, 2 h 52) */
  const sol = (l, H) => l < 900 ? Math.min(.5, 336 / H) : Math.max(.36, 270 / H), forme = () => (volumes[3] || { ratio: 1.04 }).ratio;
  const largeur = (l, H) => l < 900 ? Math.min(l * .84, (H * (1 - sol(l, H) + avance(l, H)) - plafond - 14) * forme()) : Math.min(l * .38, H * (.87 - sol(l, H) + avance(l, H)) * forme());
  function ecrire(l, H, d) {
    const cle = [l, H, d] + ''; if (cle === ecrit) return; ecrit = cle; const etroit = l < 900, deux = etroit && H >= 720, marge = parseFloat(getComputedStyle(toile.parentNode).paddingLeft), nom = deux ? 'Titan' : 'Passion', lignes = etroit && !deux ? [mot.join(' ')] : mot;
    const place = etroit ? l - marge * 2 : l / 2 - marge - largeur(l, H) / 2 - l * GARDE, c = document.createElement('canvas'), x = c.getContext('2d'); x.font = `400 100px ${nom}`; const t = Math.min(...lignes.map(m => place / x.measureText(m).width * 100), H * (etroit ? .14 : .42));
    const inter = deux ? t * 1.02 : 0, cap = deux ? .98 : 1.10, bas = t * (cap + .16), haut = inter + bas + t * .24; c.width = Math.round(l * d); c.height = Math.round(haut * d); x.scale(d, d); x.font = `400 ${t}px ${nom}`; x.fillStyle = '#000'; x.fillRect(0, 0, l, haut); x.globalCompositeOperation = 'lighter';
    const trace = () => lignes.forEach((m, i) => { x.textAlign = etroit ? 'center' : i ? 'right' : 'left'; x.fillText(m, etroit ? l / 2 : i ? l - marge : marge, inter * i + bas); }); x.fillStyle = '#0f0'; x.shadowColor = '#0f0'; x.shadowBlur = t * .18 * d; trace(); x.shadowBlur = 0; x.shadowColor = 'transparent'; x.fillStyle = '#f00'; trace();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lettres); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    const libre = entete(), debut = etroit ? libre - t * .16 : Math.max(libre - t * .16, H * .47 - haut * .5); plafond = debut + bas + inter; boite = [0, (H - debut - haut) * d, l * d, haut * d]; toile.parentNode.style.setProperty('--mot', debut + t * .16 + 'px'); }

  await Promise.all(['Titan', 'Passion'].map(p => document.fonts.load(`400 100px ${p}`, mot.join('')))); let ici = -1, suite = -1, vie = 9, coup = 0, tour = 0, elan = 0, tenu = false, secousse = 0; const oeil = { x: 0, y: 0, sx: 0, sy: 0 };
  const pret = burgers.map((b, i) => Volume.image(b.img).then(im => { volumes[i] = V.charger(im); if (i === 3) ecrit = ''; }));
  function image(t, dt, l, H, d) {
    ecrire(l, H, d); const etroit = l < 900, bas = sol(l, H); vie += dt; coup *= Math.exp(-dt * 2.2); secousse *= Math.exp(-dt * 7);
    oeil.sx += (oeil.x - oeil.sx) * (1 - Math.exp(-dt * 5)); oeil.sy += (oeil.y - oeil.sy) * (1 - Math.exp(-dt * 5));
    if (!tenu) { tour += elan * dt; elan *= Math.exp(-dt * 2.6); const but = Math.round(tour / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(elan) < 1.4) tour += (but - tour) * (1 - Math.exp(-dt * 3.2)); }
    /* le saut : il part, tourne, change en l'air, retombe et s'écrase */
    const SAUT = .30, CHUTE = .60; let y = 0, sx = 1, sy = 1, vire = 0;
    if (vie < CHUTE) { const k = vie / CHUTE; if (suite >= 0 && vie >= SAUT) { ici = suite; suite = -1; } y = ici < 0 ? 9 : (1 - (2 * k - 1) ** 2) * .24; vire = (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2) * Math.PI * 2; sy = 1.05; sx = .97; if (entree) { y = (1 - k * k) * 1.25; vire = -(1 - k) * 2.2; } }
    else { if (!pose) { pose = true; entree = false; coup = 1; secousse = 1; quand?.(); } const k = vie - CHUTE, e = Math.exp(-k * 7.5) * Math.cos(k * 21); sy = 1 - .20 * e; sx = 1 + .13 * e; }
    const f = Math.max(1, Math.round(toile.height / (l < 900 ? 420 : 400))), pl = Math.ceil(toile.width / f), ph = Math.ceil(toile.height / f); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(plein);
    if (petit.l !== pl || petit.h !== ph) { petit.l = pl; petit.h = ph; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, petit.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pl, ph, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, petit.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, petit.tex, 0); }
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, petit.fb); gl.viewport(0, 0, pl, ph); gl.useProgram(feu.p); gl.uniform2f(feu.u('r'), pl, ph); gl.uniform1f(feu.u('t'), t % 900); gl.uniform1f(feu.u('coup'), coup); gl.uniform1f(feu.u('sol'), bas); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); const s = secousse * Math.sin(t * 74) * 5 * d; gl.viewport(0, s, toile.width, toile.height); gl.useProgram(tout.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, petit.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, lettres);
    gl.uniform1i(tout.u('feu'), 0); gl.uniform1i(tout.u('mot'), 1); gl.uniform2f(tout.u('r'), toile.width, toile.height); gl.uniform1f(tout.u('t'), t % 900); gl.uniform1f(tout.u('coup'), coup); gl.uniform1f(tout.u('sol'), bas); gl.uniform1f(tout.u('dpr'), d); gl.uniform4fv(tout.u('boite'), boite);
    const pl2 = plaques[etroit ? 'etroit' : 'large'], ph2 = burgers[ici < 0 ? 3 : ici]; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, pl2 ? pl2.x : null); gl.uniform1i(tout.u('grille'), 2);
    { const b = etroit ? BORD.etroit : BORD.large, e = pl2 ? Math.max(toile.width / pl2.l * 1.02, toile.height * bas / (pl2.h * (1 - b)) * 1.01) : 1; gl.uniform3f(tout.u('vue'), pl2 ? pl2.l * e : 1, pl2 ? pl2.h * e : 1, b); }   /* la photo couvre la largeur, son bord arrière à la hauteur du sol */
    gl.uniform2f(tout.u('bas'), bas - (etroit ? 142 + l * .11 : 196) / H, bas - (etroit ? 78 + l * .06 : 122) / H); gl.uniform3f(tout.u('pied'), bas - avance(l, H) + .012, largeur(l, H) * ph2.taille * .47 / H, ici < 0 ? 0 : Math.max(0, 1 - y * 2.4)); gl.drawArrays(gl.TRIANGLES, 0, 3); const o = volumes[ici]; if (!o) return;
    const b = burgers[ici], large = largeur(l, H) * b.taille, vac = .5 + .22 * Math.sin(t * 9.1) + .16 * Math.sin(t * 23.7 + 1.) + .12 * Math.sin(t * 5.3);
    V.pose(o, { x: l / 2 * d, y: (H * (bas - avance(l, H)) + y * H) * d, h: large / o.ratio * d, tour: tour + vire + (calme ? 0 : Math.sin(t * .8) * .13) + oeil.sx * .30, penche: .035 + oeil.sy * .05, sx, sy, clair: .92, lueur: .42 + vac * .30 + coup * .32, torche: [oeil.sx * 1.3, .55 - oeil.sy * .6, .9], l: toile.width, H: toile.height });
  }
  let pose = true, entree = true, quand = null; Volume.boucle(toile, image);
  return {
    pret, async sert(n, premier, alors) { await pret[n]; quand = alors; pose = false; vie = 0; if (premier) { ici = n; entree = true; } else suite = n; elan = 0; tour = 0; },
    tient(dx) { tenu = true; tour += dx * .012; elan = 0; }, lache(v) { tenu = false; elan = v * 9; }, regarde(x, y) { oeil.x = x; oeil.y = y; }
  };
};

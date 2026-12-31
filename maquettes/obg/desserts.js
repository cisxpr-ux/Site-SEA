/* Les desserts : une plaque de fonte qui tourne, leurs pots posés dessus. Le geste vient des tiramisus de Gusto ; ici chaque pot a du volume et tourne avec la plaque.
   Desserts(toile, liste, { change(i) }) → { va(sens), vers(i) } ; un dessert : { img, taille, plat } ; plat : une part, pas un pot, elle ne fait pas le tour. */
window.Desserts = async (toile, liste, { change, calme }) => {
  const gl = toile.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!gl) return null;
  const V = Volume(gl), N = liste.length, CRAN = Math.PI * 2 / N, INCL = .40, rang = k => ((k % N) + N) % N;
  const FS = `#version 300 es
  precision highp float;uniform vec2 c;uniform float R,incl,tour,ep;uniform sampler2D plaque;out vec4 s;
  void main(){vec2 p=gl_FragCoord.xy-c;vec2 q=vec2(p.x,p.y/incl)/R,b=vec2(p.x,(p.y+ep)/incl)/R;float r=length(q),rb=length(b),w=fwidth(r),haut=smoothstep(1.+w,1.-w,r),corps=max(haut,smoothstep(1.+w,1.-w,rb));
    corps=max(corps,step(abs(p.x),R)*step(p.y,0.)*step(-ep,p.y)*smoothstep(R,R-1.5,abs(p.x)));if(corps<=0.)discard;
    float C=cos(tour),S=sin(tour);vec2 u=vec2(q.x*C-q.y*S,q.x*S+q.y*C);vec3 t=texture(plaque,vec2(u.x*.5+.5,.5-u.y*.5)).rgb;
    float a=atan(q.y,q.x),reflet=pow(abs(cos(a*1.+.9)),14.)*.22*smoothstep(.15,.9,r);t+=reflet;t+=vec3(1.,.42,.12)*.16*smoothstep(.2,1.,-q.y)*r;
    vec3 cote=vec3(.085,.070,.066)+vec3(.62,.30,.14)*pow(max(0.,1.-abs(p.x/R+.28)*1.7),2.)*.55;t=mix(cote,t,haut);t+=vec3(.9,.72,.55)*smoothstep(.012,.0,abs(r-.994))*.35*step(q.y,.35);s=vec4(t*corps,corps);}`;
  const p = gl.createProgram(); for (const [k, x] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, x); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  const U = n => gl.getUniformLocation(p, n), u = Object.fromEntries(['c', 'R', 'incl', 'tour', 'ep', 'plaque'].map(n => [n, U(n)])), plein = gl.createVertexArray(); gl.bindVertexArray(plein); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);

  /* La plaque : fonte brossée, et leur nom gravé au bord, qui montre qu'elle tourne. */
  await document.fonts.load('400 60px Titan'); const T = 1536, m = T / 2, t = Object.assign(document.createElement('canvas'), { width: T, height: T }), x = t.getContext('2d'), g = x.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, '#332b29'); g.addColorStop(.7, '#241d1c'); g.addColorStop(.74, '#191413'); g.addColorStop(1, '#2b2422'); x.fillStyle = g; x.fillRect(0, 0, T, T);
  x.lineWidth = 1.4; for (let r = 30; r < m; r += 5) { x.strokeStyle = `rgba(255,235,215,${.012 + .03 * Math.abs(Math.sin(r * 12.9))})`; x.beginPath(); x.arc(m, m, r, 0, 7); x.stroke(); } x.lineWidth = 5; for (const r of [.735, .955]) { x.strokeStyle = '#0e0a09'; x.beginPath(); x.arc(m, m, m * r, 0, 7); x.stroke(); x.strokeStyle = '#5b4d46'; x.lineWidth = 2; x.beginPath(); x.arc(m, m, m * r + 4, 0, 7); x.stroke(); x.lineWidth = 5; }
  x.font = '400 92px Titan'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#d9b48c'; const mots = 'ORIGINAL BURGER GRILL • ROUBAIX • '.repeat(2), largeurs = [...mots].map(l => x.measureText(l).width), somme = largeurs.reduce((a, b) => a + b), rayon = m * .845; let a = 0; [...mots].forEach((l, i) => { const w = largeurs[i] / somme * Math.PI * 2; a += w / 2; x.save(); x.translate(m, m); x.rotate(Math.PI - a); x.translate(0, rayon); x.fillText(l, 0, 0); x.restore(); a += w / 2; });
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const fin = gl.getExtension('EXT_texture_filter_anisotropic'); if (fin) gl.texParameterf(gl.TEXTURE_2D, fin.TEXTURE_MAX_ANISOTROPY_EXT, 8);

  const pots = liste.map(() => null); liste.forEach((l, i) => Volume.image(l.img).then(im => { pots[i] = V.charger(im); }));
  let index = 0, elan = 0, cible = 0, choisi = 0, doigt = null, R = 1, places = [];
  function image(temps, dt, l, H, d) {
    if (!doigt) { const e = index - cible, c = elan + 6.5 * e, k = Math.exp(-6.5 * dt); index = cible + (e + c * dt) * k; elan = (elan - 6.5 * c * dt) * k; }   /* un ressort sans rebond : le même chemin à 30 ou à 120 images par seconde */
    const n = Math.round(index); if (rang(n) !== choisi && Math.abs(index - n) < .4) change(choisi = rang(n));
    const etroit = l < 900; R = Math.min(l * (etroit ? .62 : .36), H * (etroit ? .40 : .47)); const cx = l / 2, cy = H * (etroit ? .49 : .415); gl.viewport(0, 0, toile.width, toile.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(p); gl.bindVertexArray(plein); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(u.plaque, 0); gl.uniform2f(u.c, cx * d, cy * d); gl.uniform1f(u.R, R * d); gl.uniform1f(u.incl, INCL); gl.uniform1f(u.tour, index * CRAN); gl.uniform1f(u.ep, R * .075 * d); gl.drawArrays(gl.TRIANGLES, 0, 3);
    places = liste.map((q, i) => { const b = i * CRAN - index * CRAN, pres = (Math.cos(b) + 1) / 2, k = .52 + .48 * pres ** 2.4, o = pots[i], s = R * .66 * k * (q.taille || 1); return { i, b: Math.atan2(Math.sin(b), Math.cos(b)), pres, o, x: cx + Math.sin(b) * R * .62, y: cy - Math.cos(b) * R * .62 * INCL - s * .12, h: o ? s / Math.sqrt(o.ratio) : 0 }; }).sort((a, b) => a.pres - b.pres);
    for (const q of places) if (q.o) V.pose(q.o, { x: q.x * d, y: q.y * d, h: q.h * d, tour: q.b * (liste[q.i].plat ? .22 : .36) + (calme ? 0 : Math.sin(temps * .7) * .10 * q.pres), penche: .02, clair: .58 + .32 * q.pres, lueur: .12 + .08 * q.pres, feu: [1, .5, .16], torche: [-.5, .7, .8], l: toile.width, H: toile.height });
  }
  Volume.boucle(toile, image);
  toile.addEventListener('pointerdown', e => { doigt = { x: e.clientX, i: index, v: 0, t: e.timeStamp, d: e.clientX }; toile.setPointerCapture(e.pointerId); });
  toile.addEventListener('pointermove', e => { if (!doigt) return; index = doigt.i - (e.clientX - doigt.x) / (R * .62); doigt.v = -(e.clientX - doigt.d) / Math.max(1, e.timeStamp - doigt.t) * 1000 / (R * .62); doigt.d = e.clientX; doigt.t = e.timeStamp; });
  const lache = e => { if (!doigt) return; const f = doigt; doigt = null; if (Math.abs(e.clientX - f.x) < 6) { const b = toile.getBoundingClientRect(), X = e.clientX - b.left, Y = b.bottom - e.clientY, q = [...places].reverse().find(q => q.o && Math.abs(X - q.x) < q.h * q.o.ratio * .5 && Y > q.y && Y < q.y + q.h); if (q) vers(q.i); return; } elan = f.v; const s = Math.abs(index - f.i) > .12 ? Math.sign(index - f.i) : 0; cible = s > 0 ? Math.max(Math.round(index + f.v * .22), Math.ceil(f.i + .01)) : s < 0 ? Math.min(Math.round(index + f.v * .22), Math.floor(f.i - .01)) : Math.round(index); };
  toile.addEventListener('pointerup', lache); toile.addEventListener('pointercancel', lache);
  const vers = i => { const e = rang(i - cible); cible += e > N / 2 ? e - N : e; };
  return { va: s => { cible += s; }, vers };
};

/* Les sauces : un pinceau de grill étale la sauce en grand, trois passages d'un seul geste, sur le noir. On change, il repasse avec la nouvelle, par-dessus l'ancienne ; on le promène, il remue.
   La matière est une vraie photo de sauce qui suit le coup de pinceau. Rien ne se dessine tant que rien ne bouge.
   Sauces(zone, liste, { change(sauce, i), calme }) → { va(i), suivant(), charge(i), pret() } ; une sauce : { img, teinte }. */
window.Sauces = (zone, liste, { change, calme }) => {
  const DUREE = 1.25, GX = 40, GY = 24, FOND = [23 / 255, 13 / 255, 10 / 255], $ = q => zone.querySelector(q), toile = $('.sauces__toile'), pinceau = $('.sauces__pinceau'), titre = $('.sauces__infos'), pied = $('.pied');
  const VS = `#version 300 es
  in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`, FS = `#version 300 es
  precision highp float;uniform sampler2D neuve,ancienne,remous;uniform vec2 ecran;uniform float d,front,w,ro,sens,bout,brillant;uniform vec4 boite;uniform vec3 y3,fond;uniform vec2 tilt;out vec4 s;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  /* un endroit du trait : x, le long ; y, en travers (-1 à 1) ; z, la distance au milieu, en largeurs */
  /* libre : sans bout ni limite, pour lire la pente jusqu'à la couture */
  vec3 droit(vec2 p,float y,float x0,float x1,float L,int bouts,bool libre){float k=sign(x1-x0),x=clamp(p.x,min(x0,x1),max(x0,x1)),u=(p.x-x)*k;if(!libre&&(u<0.&&bouts!=1||u>0.&&bouts!=2))return vec3(0,0,9);if(libre&&(u<0.&&bouts!=1||u>0.&&bouts!=2))x=p.x;return vec3(L+abs(x-x0)+(p.x-x)*k,(p.y-y)*k/w,length(p-vec2(x,y))/w);}
  vec3 virage(vec2 p,vec2 c,float k,float L,bool libre){vec2 q=p-c;if(!libre&&q.x*k<0.)return vec3(0,0,9);float a=atan(q.x*k,-q.y),r=length(q);if(a<-1.57)a+=6.28318;return vec3(L+a*ro,(ro-r)*k/w,abs(r-ro)/w);}
  /* l'épaisseur : le bord gonfle, des sillons courent le long du geste */
  float corps(vec3 t){return 1.-t.z+(mix(n(vec2(t.x/w*1.5,3.)),n(vec2(t.x/w*1.5,9.)),smoothstep(-.4,.4,t.y))-.5)*.26+(mix(n(vec2(t.x/w*5.,21.)),n(vec2(t.x/w*5.,27.)),smoothstep(-.4,.4,t.y))-.5)*.08;}
  float haut(vec3 t){float e=corps(t),v=t.y*(1.+.05*sin(t.x/w*.8));float b=1.-clamp(e/.36,0.,1.);return sqrt(1.-b*b)+(n(vec2(v*4.+4.,t.x/w*.22))-.5)*.30*smoothstep(.05,.4,e);}
  vec3 lit(vec2 p,int k,bool libre){float A=boite.x,B=boite.y,L1=B-boite.z,L2=L1+3.14159*ro,L3=L2+B-A,L4=L3+3.14159*ro;
    return k==0?droit(p,y3.x,boite.z,B,0.,1,libre):k==1?virage(p,vec2(B,(y3.x+y3.y)*.5),1.,L1,libre):k==2?droit(p,y3.y,B,A,L2,0,libre):k==3?virage(p,vec2(A,(y3.y+y3.z)*.5),-1.,L3,libre):droit(p,y3.z,A,boite.w,L4,2,libre);}
  vec3 teint(vec3 t,vec2 q,int k){
    float a=haut(t),px=1.6,ax=haut(lit(q+vec2(px,0),k,true)),ay=haut(lit(q+vec2(0,px),k,true));/* au cœur d'un virage les plis se pincent : la matière y devient lisse */ float coeur=min(length(q-vec2(boite.y,(y3.x+y3.y)*.5)),length(q-vec2(boite.x,(y3.y+y3.z)*.5)));coeur=1.-smoothstep(.05,.62,coeur/w);
    vec2 D=vec2(a-ax,a-ay)*w/px*.5*(1.-coeur);D*=min(1.,1.15/max(length(D),1e-4));vec3 N=normalize(vec3(D,1.));
    vec3 m=textureLod(neuve,vec2(t.x/(w*17.6),t.y*.42+.5),max(0.,log2(116./(w*d)))+coeur*7.).rgb,L=normalize(vec3(-.5,-.75,.75));float j=dot(N,L),r=max(0.,dot(reflect(-L,N),vec3(0,0,1)));
    return m*(.80+.36*max(0.,j))+vec3(1.,.96,.88)*(pow(r,26.)*.36+pow(r,7.)*.05)*brillant;}
  void main(){vec2 p=vec2(gl_FragCoord.x,ecran.y*d-gl_FragCoord.y)/d,g=vec2(p.x,ecran.y-p.y)/ecran;vec2 o=(texture(remous,g).rg-.5)*170.;p-=vec2(o.x,o.y);
    vec2 c=ecran*.5,q=p-c;q=vec2(q.x*tilt.x+q.y*tilt.y,-q.x*tilt.y+q.y*tilt.x)+c;
    int k=-1,k0=-1;vec3 t=vec3(0),t0=vec3(0);float nez=0.;
    for(int i=0;i<5;i++){vec3 r=lit(q,i,false);float x=sens>0.?r.x:bout-r.x,f=front-x+w*.75*sqrt(max(0.,1.-r.y*r.y))+(n(vec2(r.y*6.,front*.01))-.5)*w*.35;if(f>0.&&corps(r)>0.){k0=k;t0=t;k=i;t=r;nez=f;}}
    vec3 vieux=front>=bout+w*2.?fond:texture(ancienne,vec2(gl_FragCoord.xy)/(ecran*d)).rgb;
    if(k<0){s=vec4(vieux,1.);return;}
    /* le bord fond dans ce qu'il recouvre : l'autre passage de la même sauce, ou l'ancienne */
    float bord=smoothstep(0.,1.6,min(corps(t)*w,nez));vec3 col=teint(t,q,k),sous=bord<1.&&k0>=0?teint(t0,q,k0):vieux;s=vec4(mix(sous,col,bord),1.);}`;
  const gl = toile.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true }), tex = [], champ = new Float32Array(GX * GY * 2), autre = new Float32Array(GX * GY * 2), octets = new Uint8Array(GX * GY * 4).fill(127); let pr = null, U = null;
  if (gl) {
    pr = gl.createProgram(); for (const [t, x] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); gl.attachShader(pr, o); } gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const k of [1, 2]) { gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, q, v); }
  }
  const charge = i => tex[i] ??= (async () => { const im = await Volume.image('n-' + liste[i].img); if (!gl) return; const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    for (const [q, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, q, v); tex[i].t = t; sale = true; })();
  let ici = 0, sens = 1, passe = -1, commence = false, sale = true, remue = false, cle = '', G = null, attend = -1, vide = true; const T = { x: 0, y: 0, vx: 0, vy: 0, a: 0, la: false }, souris = { x: 0, y: 0, dedans: false, px: null, py: 0 };
  const PENTE = etroit => etroit ? -.02 : -.035;
  /* la place du trait : sous le titre, au-dessus du nom */
  function mesure(l, H) {
    const etroit = l < 900, monte = Math.abs(PENTE(etroit)) * l * .36, haut = titre.offsetTop + titre.offsetHeight + 14 + monte, bas = pied.offsetTop - 14 - monte, h = bas - haut, w = h / 5.05, ro = (h - 2 * w) / 4, B = Math.max(20, Math.min(l * .5 - ro - w - (etroit ? 6 : 40), h * 1.45)), y = [haut + w, haut + h / 2, bas - w], A = l / 2 - B, Z = l / 2 + B, x0 = -w * 1.4, x1 = Z - (etroit ? 0 : w * .4), a = PENTE(etroit);
    const L1 = Z - x0, L2 = L1 + Math.PI * ro, L3 = L2 + Z - A, L4 = L3 + Math.PI * ro; return { l, H, etroit, haut, w, ro, A, Z, y, x0, x1, bout: L4 + x1 - A, L1, L2, L3, L4, c: Math.cos(a), s: Math.sin(a) };
  }
  function point(x) {
    const g = G; if (sens < 0) x = g.bout - x; x = Math.max(0, Math.min(g.bout, x)); let X, Y;
    if (x < g.L1) [X, Y] = [g.x0 + x, g.y[0]]; else if (x < g.L2) { const a = (x - g.L1) / g.ro; [X, Y] = [g.Z + Math.sin(a) * g.ro, (g.y[0] + g.y[1]) / 2 - Math.cos(a) * g.ro]; } else if (x < g.L3) [X, Y] = [g.Z - (x - g.L2), g.y[1]]; else if (x < g.L4) { const a = (x - g.L3) / g.ro; [X, Y] = [g.A - Math.sin(a) * g.ro, (g.y[1] + g.y[2]) / 2 - Math.cos(a) * g.ro]; } else [X, Y] = [g.A + x - g.L4, g.y[2]];
    const q = X - g.l / 2, r = Y - g.H / 2; return [q * g.c - r * g.s + g.l / 2, q * g.s + r * g.c + g.H / 2];
  }
  /* au repos : au bout du dernier passage, à droite, il respire */
  const pose = t => { const q = G.x1 - G.w * .35 - G.l / 2, r = G.y[2] - G.H / 2; return [q * G.c - r * G.s + G.l / 2, q * G.s + r * G.c + G.H / 2 + (calme ? 0 : Math.sin(t * 1.1) * 3)]; };
  function onde(dt) {
    const f = Math.exp(-dt * 1.1), v = Math.min(.24, dt * 4); let plus = 0;
    for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) for (let c = 0; c < 2; c++) { const k = (y * GX + x) * 2 + c, m = champ[k], s = (x ? champ[k - 2] : 0) + (x < GX - 1 ? champ[k + 2] : 0) + (y ? champ[k - GX * 2] : 0) + (y < GY - 1 ? champ[k + GX * 2] : 0), q = autre[k] = (m + (s / 4 - m) * v) * f; plus = Math.max(plus, Math.abs(q)); octets[(y * GX + x) * 4 + c] = 127.5 + q / 85 * 127.5; }
    champ.set(autre); remue = plus > .5; if (!remue) champ.fill(0), octets.fill(127);
  }
  function pousse(x, y, dx, dy) {
    const px = x / G.l * GX - .5, py = (1 - y / G.H) * GY - .5, r = Math.max(1.1, G.w * .55 / G.l * GX), ry = Math.max(1.1, G.w * .55 / G.H * GY); if (Math.hypot(dx, dy) < .3) return;
    for (let j = Math.max(0, Math.floor(py - 3 * ry)); j < Math.min(GY, py + 3 * ry); j++) for (let i = Math.max(0, Math.floor(px - 3 * r)); i < Math.min(GX, px + 3 * r); i++) { const f = Math.exp(-(((i - px) / r) ** 2 + ((j - py) / ry) ** 2) / 1.4), k = (j * GX + i) * 2; champ[k] = Math.max(-80, Math.min(80, champ[k] + dx * f * .55)); champ[k + 1] = Math.max(-80, Math.min(80, champ[k + 1] + dy * f * .55)); } remue = true;
  }
  function peins(front) {
    gl.viewport(0, 0, toile.width, toile.height); if (vide && (!tex[ici]?.t || front <= 0)) { gl.clearColor(...FOND, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; } if (!tex[ici]?.t) return;   /* pas encore chargée : l'ancienne reste */ gl.useProgram(pr); U ??= Object.fromEntries(['neuve', 'ancienne', 'remous', 'ecran', 'd', 'front', 'w', 'ro', 'sens', 'bout', 'brillant', 'boite', 'y3', 'fond', 'tilt'].map(n => [n, gl.getUniformLocation(pr, n)]));
    gl.activeTexture(gl.TEXTURE2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, GX, GY, 0, gl.RGBA, gl.UNSIGNED_BYTE, octets); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[ici].t); gl.uniform1i(U.neuve, 0); gl.uniform1i(U.ancienne, 1); gl.uniform1i(U.remous, 2);
    gl.uniform2f(U.ecran, G.l, G.H); gl.uniform1f(U.d, toile.width / G.l); gl.uniform1f(U.front, front); gl.uniform1f(U.w, G.w); gl.uniform1f(U.ro, G.ro); gl.uniform1f(U.sens, sens); gl.uniform1f(U.bout, G.bout); gl.uniform1f(U.brillant, liste[ici].brillant ?? 1); gl.uniform4f(U.boite, G.A, G.Z, G.x0, G.x1); gl.uniform3f(U.y3, ...G.y); gl.uniform3f(U.fond, ...FOND); gl.uniform2f(U.tilt, G.c, G.s); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const doux = k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2, plein = () => G.bout + G.w * 2.5, trempe = () => pinceau.style.setProperty('--teinte', liste[ici].teinte);
  function va(i, seul) {
    i = ((i % liste.length) + liste.length) % liste.length; if (i === ici && !seul) return; charge(i); if (!commence) { ici = i; trempe(); return change(liste[i], i); }
    /* ce qu'on voit à cet instant devient l'ancienne : on peut changer en plein geste */
    if (gl && G) { const etait = passe >= 0 ? passe : 1; peins(vide ? 0 : doux(Math.min(1, etait)) * plein()); gl.activeTexture(gl.TEXTURE1); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, toile.width, toile.height, 0); vide = false; }
    champ.fill(0); octets.fill(127); if (!seul) sens = -sens; ici = i; passe = calme ? 1 : 0; sale = true; T.la = false; trempe(); change(liste[i], i);
  }
  Volume.boucle(toile, (t, dt, l, H) => {
    if (toile.vierge) { toile.vierge = false; sale = true; } const k = l + 'x' + H; if (k !== cle) { cle = k; G = mesure(l, H); sale = true; if (commence && passe >= 0) passe = 1; G.t = G.w * 3.3;   /* ses poils font la largeur du trait */ pinceau.style.height = G.t + 'px'; } if (!dt && !commence && !calme) { if (gl) peins(0); return; }
    if (!commence && tex[ici]?.t) { commence = true; va(ici, true); }
    let bouge = false; if (passe >= 0 && passe < 1 && tex[ici]?.t) { passe = Math.min(1, passe + dt / DUREE); bouge = true; }
    /* le pinceau : au bout du trait pendant qu'il peint, sous le doigt quand on remue, sinon il repose dans la sauce */
    const libre = passe >= 1 || passe < 0, main = libre && souris.dedans, [bx, by] = main ? [souris.x, souris.y] : libre && commence ? pose(t) : commence ? point(doux(Math.max(0, passe)) * (G.bout + G.w * .3) - G.w * .25) : [-200, H / 2], fin = main || !libre ? 1 - Math.exp(-dt * (main ? 16 : 60)) : 1 - Math.exp(-dt * 3.2);
    if (!T.la && commence) { T.la = true; if (passe < .02) [T.x, T.y] = [bx, by]; } const ox = T.x, oy = T.y; T.x += (bx - ox) * (calme ? 1 : fin); T.y += (by - oy) * (calme ? 1 : fin); if (libre && commence && !calme) pousse(T.x, T.y, T.x - ox, oy - T.y);
    /* il tire la sauce : le manche part devant, dans le sens du geste, et tourne avec le virage ; au repos il se redresse, un peu penché */
    const v = (T.x - ox) / Math.max(dt, .008), tire = !libre && commence, [ax, ay] = tire ? point(doux(Math.max(0, passe)) * G.bout + G.w * .3) : [0, 0], [cx, cy] = tire ? point(doux(Math.max(0, passe)) * G.bout - G.w * .3) : [0, 0];
    let but = tire && Math.hypot(ax - cx, ay - cy) > 1 ? Math.atan2(ay - cy, ax - cx) + Math.PI / 2 : tire ? T.a : Math.max(-.62, Math.min(.62, v * .00042)) + (main ? 0 : .42 + Math.sin(t * 1.3) * .035);
    /* en haut il se couche, pour ne jamais passer sur le titre */ if (!tire) but = Math.max(but, Math.acos(Math.max(-.4, Math.min(1, (T.y - G.haut) / G.t - .3))));
    if (libre && T.tirait && T.x < 0) T.a = but; T.tirait = tire;   /* sorti par la gauche : il se retourne hors de l'écran, jamais devant le titre */
    T.a += Math.atan2(Math.sin(but - T.a), Math.cos(but - T.a)) * (calme ? 1 : 1 - Math.exp(-dt * (tire ? 15 : 8))); const A = T.a;
    pinceau.style.opacity = commence ? 1 : 0; pinceau.style.transform = `translate(${T.x}px,${T.y}px) rotate(${A}rad) translate(-50%,-93%)`;
    if (!gl) return; if (remue) onde(dt); if (sale || bouge || remue) { peins(commence ? doux(Math.max(0, passe)) * plein() : 0); sale = remue; }
  }, 1.25);
  const main = $('.sauces__main'), suit = e => { const b = main.getBoundingClientRect(); souris.x = e.clientX - b.left; souris.y = Math.max(G ? G.y[0] - G.w * .4 : 0, Math.min(G ? G.y[2] + G.w * .4 : 9e3, e.clientY - b.top)); souris.dedans = true; }; let doigt = null;
  main.addEventListener('pointerdown', e => { doigt = [e.clientX, e.clientY]; suit(e); }); main.addEventListener('pointermove', suit); main.addEventListener('pointerleave', () => { souris.dedans = false; doigt = null; }); main.addEventListener('pointercancel', () => { souris.dedans = false; doigt = null; });
  main.addEventListener('pointerup', e => { if (doigt && Math.hypot(e.clientX - doigt[0], e.clientY - doigt[1]) < 8) va(ici + 1); doigt = null; if (e.pointerType !== 'mouse') souris.dedans = false; });
  trempe(); change(liste[0], 0); return { va, suivant: () => va(ici + 1), charge, pret: () => gl && Volume.compile(gl, pr) };
};

/* Le feu, tout ce qui brûle sur la page.
   Feu.brulure(canvas, {trame}) : un papier qui brûle et laisse voir le suivant. passe(de, a, {x, y, temps}) ; a = null : il laisse voir la page.
   Feu.braises(canvas) : les braises qui montent, comme sur leurs affiches. */
window.Feu = (() => {
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;uniform vec2 r,o;uniform float p,vide,trame,dpr;uniform vec3 a1,a2,b1,b2;
  float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
  float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 q){float s=0.,m=.5;for(int i=0;i<5;i++){s+=m*n(q);q=q*2.03+7.1;m*=.5;}return s;}
  vec3 papier(vec3 c,vec3 l,vec2 u,vec2 px){float d=distance(u,vec2(.5*r.x/r.y,.5));vec3 k=mix(l,c,smoothstep(.0,.62,d));
    vec2 g=mod(px/dpr,18.)-9.;float t=smoothstep(3.2,2.2,length(g));k*=1.-t*.10*trame*smoothstep(.1,.8,d);return k*(.965+.05*n(px*.35/dpr));}
  void main(){vec2 px=gl_FragCoord.xy,u=px/r.y;vec2 c=vec2(o.x*r.x/r.y,1.-o.y);
    float loin=max(max(distance(c,vec2(0)),distance(c,vec2(r.x/r.y,0))),max(distance(c,vec2(0,1)),distance(c,vec2(r.x/r.y,1))));
    float v=distance(u,c)/loin*.78+fbm(u*4.5)*.34+fbm(u*22.)*.07;float e=v-p*1.42+.16;
    vec3 A=papier(a1,a2,u,px),B=papier(b1,b2,u,px);
    float roussi=smoothstep(.16,.0,e);A=mix(A,A*vec3(.42,.24,.13),roussi*.95);A=mix(A,vec3(.045,.022,.014),smoothstep(.045,.012,e));
    float feu=smoothstep(.022,.004,e)*step(0.,e);A=mix(A,mix(vec3(.95,.24,.03),vec3(1.,.78,.3),smoothstep(.012,.0,e)),feu*(p>0.?1.:0.));
    float reste=smoothstep(-.0035,.0025,e);if(p<=0.)reste=1.;if(p>=1.)reste=0.;
    float al=mix(1.,reste,vide);gl_FragColor=vec4(mix(B,A,reste)*al,al);}`;
  const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function brulure(toile, { trame = 1 } = {}) {
    const gl = toile.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return { pose: ([c]) => { toile.style.background = c; }, passe: async (de, a) => { toile.style.background = a ? a[0] : 'none'; } };
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const n of ['r', 'o', 'p', 'vide', 'trame', 'dpr', 'a1', 'a2', 'b1', 'b2']) U[n] = gl.getUniformLocation(pr, n);
    let e = { de: ['#000000', '#000000'], a: null, p: 0, x: .5, y: .5 }, tour = 0;
    function dessine() {
      const d = Math.min(devicePixelRatio || 1, 1.5), l = Math.round(toile.clientWidth * d), h = Math.round(toile.clientHeight * d);
      if (!l || !h) return;
      if (toile.width !== l || toile.height !== h) { toile.width = l; toile.height = h; }
      gl.viewport(0, 0, l, h); const b = e.a || e.de;
      gl.uniform2f(U.r, l, h); gl.uniform2f(U.o, e.x, e.y); gl.uniform1f(U.p, e.p); gl.uniform1f(U.vide, e.a ? 0 : 1); gl.uniform1f(U.trame, trame); gl.uniform1f(U.dpr, d);
      gl.uniform3fv(U.a1, rvb(e.de[0])); gl.uniform3fv(U.a2, rvb(e.de[1])); gl.uniform3fv(U.b1, rvb(b[0])); gl.uniform3fv(U.b2, rvb(b[1]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    new ResizeObserver(dessine).observe(toile);
    return {
      pose(c) { e = { ...e, de: c, a: c, p: 0 }; dessine(); },
      couvre(c) { e = { ...e, de: c, a: null, p: 0 }; dessine(); },
      passe(de, a, { x = .5, y = .5, temps = 1100 } = {}) {
        const moi = ++tour; e = { de, a, p: 0, x, y };
        return new Promise(fini => {
          let t0; const pas = t => {
            if (moi !== tour) return fini(false); t0 ??= t; const k = calme ? 1 : Math.min(1, (t - t0) / temps); e.p = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
            if (k === 1 && a) e = { ...e, de: a, p: 0 }; dessine(); k < 1 ? requestAnimationFrame(pas) : fini(true);
          }; requestAnimationFrame(pas);
        });
      }
    };
  }

  function braises(toile) {
    const c = toile.getContext('2d'); let l, h, ok = false, avant = 0;
    const P = Array.from({ length: innerWidth < 800 ? 34 : 70 }, () => ({ z: Math.random() })); let coup = 0;
    const naitre = (b, partout) => Object.assign(b, { x: Math.random() * l, y: partout ? Math.random() * h : h + 10, v: 18 + 60 * b.z, a: Math.random() * 6.3, t: 1 + 3.4 * b.z * b.z, w: .6 + Math.random() * 1.8 });
    const taille = () => { const d = Math.min(devicePixelRatio || 1, 2); l = toile.clientWidth; h = toile.clientHeight; toile.width = l * d; toile.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); };
    function pas(t) {
      if (!ok) return; const dt = Math.min(.05, (t - avant) / 1000); avant = t; coup *= .97; c.clearRect(0, 0, l, h);
      for (const b of P) {
        b.y -= b.v * dt * (1 + coup * 7); b.a += b.w * dt; b.x += Math.sin(b.a) * 14 * dt; if (b.y < -10) naitre(b);
        const vie = Math.min(1, b.y / (h * .75)); c.globalAlpha = vie * (.55 + .45 * Math.sin(b.a * 3)); c.fillStyle = b.z > .6 ? '#ffb13c' : '#f2551a';
        c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillRect(-b.t / 2, -b.t, b.t, b.t * 1.7); c.restore();
      }
      requestAnimationFrame(pas);
    }
    taille(); P.forEach(b => naitre(b, true)); new ResizeObserver(taille).observe(toile);
    if (!calme) new IntersectionObserver(([v]) => { const etait = ok; ok = v.isIntersecting; if (ok && !etait) { avant = performance.now(); requestAnimationFrame(pas); } }).observe(toile);
    return { souffle: () => { coup = 1; } };
  }
  return { brulure, braises, calme };
})();

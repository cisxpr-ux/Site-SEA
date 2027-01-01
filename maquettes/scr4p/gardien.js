// Une page mise à jour se voit tout de suite : chaque fichier demande au serveur s'il a changé, et ne revient en entier que dans ce cas. Les polices, elles, ne bougent pas.
// Le gardien : chaque fichier du site est chiffré sur le serveur, sous un nom qui ne dit rien ; il le déchiffre ici, sur l'appareil, avec la clé que le lien a apportée. Sans clé, il laisse passer la page « Privé ».
const RACINE = new URL('./', self.location).href, TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2', glb: 'model/gltf-binary', txt: 'text/plain; charset=utf-8' };
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim())); self.addEventListener('message', () => { cles = null; });
let cles = null; const prendre = () => cles ??= new Promise((ok, non) => { const r = indexedDB.open('scr4p', 1); r.onupgradeneeded = () => r.result.createObjectStore('cles'); r.onerror = () => non(r.error); r.onsuccess = () => { const q = r.result.transaction('cles').objectStore('cles').get('site'); q.onsuccess = () => { r.result.close(); if (!q.result) cles = null; ok(q.result); }; q.onerror = () => non(q.error); }; });
const films = new Map();   // un film se lit par morceaux : les derniers déchiffrés restent là
async function ouvrir(chemin) {
  if (films.has(chemin)) return films.get(chemin); const c = await prendre(); if (!c) return null;
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', c.nommer, new TextEncoder().encode(chemin))), nom = [...s.slice(0, 16)].map(v => v.toString(16).padStart(2, '0')).join(''), r = await fetch(`${RACINE}f/${nom}`, { cache: chemin.startsWith('polices/') ? 'default' : 'no-cache' }); if (!r.ok) return undefined;
  const b = await r.arrayBuffer(), clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: new TextEncoder().encode(chemin) }, c.lire, b.slice(12));
  if (/\.(mp4|webm)$/.test(chemin)) { films.set(chemin, clair); if (films.size > 4) films.delete(films.keys().next().value); } return clair;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(RACINE)) return; let chemin = decodeURIComponent(u.href.slice(RACINE.length).split(/[?#]/)[0]); if (chemin === 'gardien.js' || chemin.startsWith('f/')) return;
  e.respondWith((async () => {
    if (chemin && !chemin.endsWith('/') && !/\.\w+$/.test(chemin)) return Response.redirect(`${RACINE}${chemin}/${u.search}`, 302); if (!chemin || chemin.endsWith('/')) chemin += 'index.html';
    let d; try { d = await ouvrir(chemin); } catch { d = null; } if (!d && e.request.mode === 'navigate' && chemin === 'index.html') return fetch(RACINE, { cache: 'no-store' });   // pas de clé, ou plus la bonne : la page privée, qui sait en prendre une neuve
    if (!d) return new Response('', { status: d === null ? 403 : 404 });
    const entetes = { 'Content-Type': TYPES[chemin.split('.').pop()] ?? 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }, m = e.request.headers.get('range')?.match(/bytes=(\d*)-(\d*)/);
    if (!m) return new Response(d, { headers: { ...entetes, 'Content-Length': d.byteLength } });
    const n = d.byteLength, a = m[1] ? +m[1] : n - +m[2], z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; if (a >= n) return new Response('', { status: 416, headers: { 'Content-Range': `bytes */${n}` } });
    return new Response(d.slice(a, z + 1), { status: 206, headers: { ...entetes, 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': z - a + 1 } });
  })());
});

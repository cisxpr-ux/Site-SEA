// Le gardien : chaque fichier du site est chiffré sur le serveur, sous un nom qui ne dit rien ; il le déchiffre ici, sur l'appareil, avec la clé que le lien a apportée. Sans clé, il laisse passer la page « Privé ».
// Il garde sur l'appareil une version entière du site. À l'ouverture, il demande s'il y en a une plus neuve ; il prend ce qui a changé, vérifie tout, puis bascule d'un coup.
// Jamais un mélange de deux versions, jamais une page blanche parce qu'un fichier s'est perdu : au pire, c'est la version d'avant qui s'ouvre.
const RACINE = new URL('./', self.location).href, COFFRE = 'scr4p-versions', TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp4: 'video/mp4', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim())); self.addEventListener('message', () => { cles = null; clairs.clear(); });

// ---- La clé ----
let cles = null; const prendre = () => cles ??= new Promise((ok, non) => { const r = indexedDB.open('scr4p', 1); r.onupgradeneeded = () => r.result.createObjectStore('cles'); r.onerror = () => non(r.error); r.onsuccess = () => { const q = r.result.transaction('cles').objectStore('cles').get('site'); q.onsuccess = () => { r.result.close(); if (!q.result) cles = null; ok(q.result); }; q.onerror = () => non(q.error); }; }).catch(e => { cles = null; throw e; });

// ---- Les versions ----
const attendre = ms => new Promise(f => setTimeout(f, ms)), empreinte = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].slice(0, 16).map(v => v.toString(16).padStart(2, '0')).join('');
const demander = (u, ms, options) => fetch(u, { ...options, signal: AbortSignal.timeout(ms) }), adresse = (nom, h) => `${RACINE}f/${nom}?v=${h}`;
let actuelle = null, recherche = null; const clairs = new Map();
const lireActuelle = async () => actuelle ??= await (await (await caches.open(COFFRE)).match(`${RACINE}version.json`))?.json() ?? null;

/** Un fichier, essayé jusqu'à sept fois, et gardé seulement si son empreinte est la bonne. */
async function recevoir(coffre, nom, h) {
  const u = adresse(nom, h); if (await coffre.match(u)) return;
  for (let essai = 0; essai < 7; essai++) {
    if (essai) await attendre(Math.min(2000, 120 * 2 ** essai));
    try { const r = await demander(u, 15000, { cache: essai ? 'reload' : 'default' }); if (!r.ok) continue; const b = await r.arrayBuffer(); if (await empreinte(b) === h) return coffre.put(u, new Response(b)); } catch { /* On réessaie. */ }
  }
  throw new Error(nom);
}
/** Cherche une version plus neuve et la prend en entier. Un échec ne casse rien : l'ancienne reste. */
const mettreAJour = () => recherche ??= (async () => {
  const coffre = await caches.open(COFFRE), r = await demander(`${RACINE}version.json`, 6000, { cache: 'no-store' }); if (!r.ok) throw new Error('version');
  const neuve = await r.json(), ancienne = await lireActuelle(); if (ancienne?.version === neuve.version) return;
  const apart = new Set(neuve.apart), file = Object.entries(neuve.fichiers).filter(([nom]) => !apart.has(nom));   // les films viennent à la demande (ouvrir)
  await Promise.all(Array.from({ length: 10 }, async () => { for (let x; (x = file.pop());) await recevoir(coffre, ...x); }));
  await coffre.put(`${RACINE}version.json`, new Response(JSON.stringify(neuve))); actuelle = neuve; clairs.clear();
  const utiles = new Set([`${RACINE}version.json`, ...Object.entries(neuve.fichiers).map(x => adresse(...x))]); for (const k of await coffre.keys()) if (!utiles.has(k.url)) await coffre.delete(k);
})().finally(() => { recherche = null; });

/** À l'ouverture : deux secondes pour savoir et prendre la nouvelle version ; au-delà, celle qu'on a s'ouvre, et la neuve sera là la fois d'après. La toute première fois, on attend. */
async function ouverture() { const m = mettreAJour().catch(() => {}); if (await lireActuelle()) await Promise.race([m, attendre(2000)]); else await m; return m; }

async function ouvrir(chemin) {
  const c = await prendre(); if (!c) return null; if (!await lireActuelle()) await mettreAJour();
  const s = new Uint8Array(await crypto.subtle.sign('HMAC', c.nommer, new TextEncoder().encode(chemin))), nom = [...s.slice(0, 16)].map(v => v.toString(16).padStart(2, '0')).join(''), h = actuelle.fichiers[nom]; if (!h) return undefined;
  const k = nom + h; if (clairs.has(k)) return clairs.get(k); const coffre = await caches.open(COFFRE); let r = await coffre.match(adresse(nom, h)); if (!r) { await recevoir(coffre, nom, h); r = await coffre.match(adresse(nom, h)); }   // l'appareil a fait de la place : on le reprend
  const b = await r.arrayBuffer(), clair = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: new TextEncoder().encode(chemin) }, c.lire, b.slice(12)); clairs.set(k, clair); return clair;
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(RACINE)) return; let chemin = decodeURIComponent(u.href.slice(RACINE.length).split(/[?#]/)[0]); if (chemin === 'gardien.js' || chemin === 'version.json' || chemin.startsWith('f/')) return;
  const page = e.request.mode === 'navigate'; let suite; if (page) { suite = ouverture(); e.waitUntil(suite); }
  e.respondWith((async () => {
    if (!chemin || chemin.endsWith('/')) chemin += 'index.html'; await suite;
    let d; try { d = await ouvrir(chemin); } catch { d = null; }
    if (!d && page && chemin === 'index.html') return fetch(RACINE, { cache: 'no-store' });   // pas de clé, ou plus la bonne : la page privée, qui sait en prendre une neuve
    // Un film se lit par morceaux : sans cette réponse-là, Safari ne le joue pas.
    const m = d && e.request.headers.get('range')?.match(/bytes=(\d+)-(\d*)/);
    if (m) { const de = +m[1], a = Math.min(m[2] ? +m[2] : Infinity, d.byteLength - 1); return new Response(d.slice(de, a + 1), { status: 206, headers: { 'Content-Type': TYPES[chemin.split('.').pop()] ?? 'application/octet-stream', 'Content-Range': `bytes ${de}-${a}/${d.byteLength}`, 'Accept-Ranges': 'bytes', 'Content-Length': a - de + 1 } }); }
    return d ? new Response(d, { headers: { 'Content-Type': TYPES[chemin.split('.').pop()] ?? 'application/octet-stream', 'Content-Length': d.byteLength, 'Cache-Control': 'no-store' } }) : new Response('', { status: d === null ? 503 : 404 });
  })());
});

// Les petits outils de la cuisine : échapper, écrire un prix, dire l'heure du restaurant.
export const $ = (s, d = document) => d.querySelector(s);
export const net = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const euros = c => `${(c / 100).toFixed(2).replace('.', ',')}\u00a0€`;
export const telephone = t => String(t ?? '').replace(/(\d\d)(?=\d)/g, '$1\u00a0');

let fuseau = 'Europe/Paris';
export const reglerFuseau = f => { if (f) fuseau = f; };
const partie = (t, o) => Object.fromEntries(new Intl.DateTimeFormat('fr-FR', { timeZone: fuseau, hourCycle: 'h23', ...o }).formatToParts(t).map(x => [x.type, x.value]));
const maj = m => m[0].toUpperCase() + m.slice(1);
export const heure = t => { const p = partie(t, { hour: '2-digit', minute: '2-digit' }); return `${+p.hour}\u00a0H\u00a0${p.minute}`; };
export const date = t => { const p = partie(t, { weekday: 'long', day: 'numeric', month: 'long' }); return `${maj(p.weekday)} ${p.day} ${maj(p.month)}`; };
export const memeJour = (a, b) => date(a) === date(b);

const trait = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICONES = {
  croix: trait('M6 6l12 12M18 6L6 18'),
  ticket: trait('M7 8V3.5h10V8M7 17H4.5v-6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2V17H17M8 14.5h8v6H8z'),
};

// L'écriture posée sur une couleur : celle des deux qui s'y lit le mieux.
const sonde = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
function clarte(couleur) {
  sonde.fillStyle = '#000'; sonde.fillStyle = couleur; sonde.fillRect(0, 0, 1, 1);
  const [r, v, b] = [...sonde.getImageData(0, 0, 1, 1).data].map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * v + .0722 * b;
}
const contraste = (a, b) => { const [x, y] = [clarte(a), clarte(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
export function poserCouleurs(couleurs = {}) {
  const r = document.documentElement;
  Object.entries(couleurs).forEach(([nom, c]) => r.style.setProperty(`--carte-${nom}`, c));
  const s = getComputedStyle(r), lue = (nom, defaut) => s.getPropertyValue(`--cc-${nom}`).trim() || couleurs[nom] || defaut;
  const fond = lue('fond', '#111111'), encre = lue('encre', '#ffffff');
  for (const nom of ['action', 'accent']) { const c = lue(nom, encre); r.style.setProperty(`--sur-${nom}`, contraste(c, encre) >= contraste(c, fond) ? encre : fond); }
  r.style.colorScheme = clarte(fond) < .2 ? 'dark' : 'light';
}

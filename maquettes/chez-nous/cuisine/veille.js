// Ce qui tient la cuisine éveillée : le son, l'écran qui ne s'éteint pas, le plein écran. Tout demande un premier toucher.
let audio = null, verrou = null;

// Deux notes de cloche, fabriquées ici.
export function sonner(notes = [880, 1318.5]) {
  if (!audio) return;
  audio.resume();
  notes.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .16;
    o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.6, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + .8);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .85);
  });
}
export const alerter = () => sonner([440, 330]);

async function garderAllume() {
  if (!audio || document.hidden || (verrou && !verrou.released)) return;
  try { verrou = await navigator.wakeLock.request('screen'); } catch { /* refusé ou inconnu : le réglage de la tablette prend le relais */ }
}
document.addEventListener('visibilitychange', garderAllume); // le système le retire quand l'écran est quitté

export function commencer() {
  try { audio ??= new AudioContext(); sonner(); } catch { /* sans son, l'écran marche quand même */ }
  garderAllume();
  document.documentElement.requestFullscreen?.().catch(() => { /* certains navigateurs refusent */ });
}

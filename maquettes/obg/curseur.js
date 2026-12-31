/* La main n'apparaît que pendant qu'on fait vraiment glisser quelque chose : la zone est attrapée et la souris a bougé. Un simple appui garde la flèche. */
window.Curseur = zones => {
  let x = null, y = 0; const main = oui => document.documentElement.classList.toggle('est-glisse', oui), lacher = () => { x = null; main(false); };
  addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button && e.composedPath().some(n => n.matches?.(zones))) [x, y] = [e.clientX, e.clientY]; }, { capture: true, passive: true });
  addEventListener('pointermove', e => { if (x !== null && Math.hypot(e.clientX - x, e.clientY - y) > 4) main(true); }, { capture: true, passive: true });
  for (const fin of ['pointerup', 'pointercancel', 'blur']) addEventListener(fin, lacher, { capture: true });
};

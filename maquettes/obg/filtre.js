/* Le filtre d'une fiche : un seul bouton, et dedans des interrupteurs. Tout y est en papier déchiré, comme les autres boutons. L'interrupteur : un vrai, dont le bouton est un steak grillé ; allumé, il brûle avec les flammes du héros (outils/flamme.mjs).
   Filtre(zone).poser(mot, lignes) : mot = ce qui est choisi, écrit sur le bouton ; ligne = { nom, plus, actif, change(actif) }. Sans ligne, le mot reste seul. */
window.Filtre = (zone, { dechire }) => {
  const TRAITS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h5.4M20.600 8h.4M3 16h.4M15.600 16H21"/><circle cx="14.500" cy="8" r="2.600"/><circle cx="9.500" cy="16" r="2.600"/></svg>';
  zone.innerHTML = `<button type="button" class="papier filtre" aria-expanded="false" aria-controls="reglages" style="--dechire:${dechire(91, 14)}">${TRAITS}<span></span></button><span class="filtre__mot"></span><div class="reglages" id="reglages" style="--dechire:${dechire(95, 34, 16, 3, 1.3)}" role="group" aria-label="Réglages de la fiche" hidden></div>`;
  const [bouton, seul, panneau] = zone.children, mot = bouton.lastChild; let lignes = [];
  const ouvrir = oui => { panneau.hidden = !oui; bouton.setAttribute('aria-expanded', oui); };
  bouton.onclick = () => ouvrir(panneau.hidden);
  /* un appui à côté le referme ; Échap ferme d'abord lui, puis la fiche */
  const fiche = zone.closest('dialog'); fiche.addEventListener('pointerdown', e => { if (!panneau.hidden && !zone.contains(e.target)) ouvrir(false); }); fiche.addEventListener('cancel', e => { if (!panneau.hidden) { e.preventDefault(); ouvrir(false); bouton.focus(); } }); fiche.addEventListener('close', () => ouvrir(false));
  const ligne = (l, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'switch'); b.innerHTML = `<b>${l.nom}</b>${l.plus ? `<em>${l.plus}</em>` : ''}<i class="bascule" aria-hidden="true" style="--dechire:${dechire(k + 100, 12)}"><i class="bascule__bouton"><i class="flamme"></i><img src="img/steak-rond.webp" alt="" draggable="false"><i class="flamme flamme--devant"></i></i></i>`; b.onclick = () => lignes[k].change(!lignes[k].actif); return b; };
  return { poser(dit, L) {
    /* les mêmes lignes restent en place : l'interrupteur glisse au lieu d'être refait */
    const memes = L.length === lignes.length && L.every((l, k) => l.nom === lignes[k].nom && l.plus === lignes[k].plus); lignes = L; if (!memes) panneau.replaceChildren(...L.map(ligne));
    L.forEach((l, k) => panneau.children[k].setAttribute('aria-checked', !!l.actif)); mot.textContent = seul.textContent = dit; bouton.hidden = !L.length; seul.hidden = !!L.length;
  } };
};

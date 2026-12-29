/**
 * WoKp — Module défilement : l'indicateur de défilement, comportements
 * (chargé en fin de page).
 *
 * Remplace la barre de défilement du navigateur. Pendant qu'on fait
 * défiler : l'indicateur apparaît en bas à droite ; son cercle se trace et
 * ses barres s'allument selon la progression dans la page (--kp-niveau).
 * Il s'efface peu après l'arrêt.
 */
(function () {
	'use strict';

	var indicateur = document.querySelector('.kp-defile');
	if (!indicateur) {
		return;
	}

	var DELAI_EFFACEMENT = 1200;   // ms après le dernier mouvement
	var minuteur  = null;
	var enAttente = false;

	function mettreAJour() {
		enAttente = false;
		var y       = window.scrollY;
		var hauteur = document.documentElement.scrollHeight - window.innerHeight;
		var niveau  = hauteur > 0 ? Math.min(1, Math.max(0, y / hauteur)) : 0;

		indicateur.style.setProperty('--kp-niveau', niveau.toFixed(3));
		indicateur.classList.add('is-visible');

		clearTimeout(minuteur);
		minuteur = setTimeout(function () {
			indicateur.classList.remove('is-visible');
		}, DELAI_EFFACEMENT);
	}

	window.addEventListener('scroll', function () {
		if (!enAttente) {
			enAttente = true;
			requestAnimationFrame(mettreAJour);
		}
	}, { passive: true });
})();

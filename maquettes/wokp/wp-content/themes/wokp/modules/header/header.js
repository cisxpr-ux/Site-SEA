/**
 * WoKp — Module header : comportements (chargé en fin de page).
 *
 * 1. Mesure la hauteur du header fixe (espace réservé dessous, mur MEG)
 *    et cale le header sous la barre du haut (WordPress ou barre de contrôle
 *    WoKp Core) quand elle est là.
 * 2. Gère le bouton menu (sous 1280px) : ouvrir, fermer (animation à l'envers),
 *    Échap, fermeture au clic sur un lien ou quand l'écran redevient large.
 * 3. Easter egg : la cordelette ZygZwag, la section Lost, et le logo qui
 *    les referme avec leur animation avant de changer de page.
 * 4. L'indice du rideau : au signal « kp:indice » (le post-it vert du module
 *    accueil), la jauge des vagues se remplit aux couleurs des collections
 *    et s'efface (classe kp-indice sur <html>, header.css).
 * 5. Le logo sur l'accueil, plus bas que le haut : la page remonte en douceur
 *    tout en haut au lieu de se recharger.
 */
(function () {
	'use strict';

	var header = document.querySelector('.kp-header');
	if (!header) {
		return;
	}

	/* --- 1. Hauteur du header --- */
	function mesurer() {
		document.documentElement.style.setProperty('--kp-header-h', header.offsetHeight + 'px');
	}

	mesurer();
	new ResizeObserver(mesurer).observe(header);

	// Pendant un redimensionnement (zoom, rotation), les transitions sont coupées
	// pour que rien ne glisse à l'écran (voir la fin de header.css)
	var finRedimension = null;
	window.addEventListener('resize', function () {
		document.documentElement.classList.add('kp-redimension');
		clearTimeout(finRedimension);
		finRedimension = setTimeout(function () {
			document.documentElement.classList.remove('kp-redimension');
		}, 250);
	});

	/*
	 * Barre du haut, visible seulement quand on est connecté : celle de
	 * WordPress (#wpadminbar, qui n'est plus fixée sous 600px) ou celle qui
	 * la remplace et le signale par data-kp-barre-haut (barre de contrôle du
	 * plugin WoKp Core, fixée en haut et sortie par Ctrl + I ; elle annonce
	 * chaque mouvement par l'évènement kp:barre-haut). Le header se cale
	 * toujours juste sous son bord visible, puis tout en haut une fois
	 * qu'elle est partie : jamais de vide au-dessus, jamais de recouvrement.
	 */
	var barreAdmin = document.querySelector('#wpadminbar, [data-kp-barre-haut]');
	var enAttente  = false;

	function placer() {
		enAttente = false;
		var bas = Math.max(0, barreAdmin.getBoundingClientRect().bottom);
		header.style.top = Math.round(bas) + 'px';
	}

	if (barreAdmin) {
		placer();
		window.addEventListener('scroll', function () {
			if (!enAttente) {
				enAttente = true;
				requestAnimationFrame(placer);       // une seule mise à jour par image
			}
		}, { passive: true });
		window.addEventListener('resize', placer);
		window.addEventListener('kp:barre-haut', placer);   // la barre de contrôle glisse : le header la suit
	}

	/* --- 2. Menu hamburger --- */
	var bouton = header.querySelector('.kp-burger');
	var menu   = header.querySelector('#kp-menu-principal');
	if (!bouton || !menu) {
		return;
	}

	var panneau        = menu.querySelector('.kp-panneau');
	var sansAnimation  = window.matchMedia('(prefers-reduced-motion: reduce)');
	var finFermeture   = null;

	/** Retire l'état « fermeture » : le panneau disparaît pour de bon. */
	function terminerFermeture() {
		clearTimeout(finFermeture);
		header.classList.remove('is-menu-fermeture');
	}

	/**
	 * Ouvre ou ferme le menu.
	 * À la fermeture, la feuille se roule en boule (animations de fermeture)
	 * (sauf si « immediat » ou si l'utilisateur a coupé les animations).
	 */
	function basculer(ouvrir, immediat) {
		var etaitOuvert = header.classList.contains('is-menu-ouvert');

		terminerFermeture();
		header.classList.toggle('is-menu-ouvert', ouvrir);
		bouton.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
		bouton.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');

		if (!ouvrir && etaitOuvert && !immediat && !sansAnimation.matches) {
			header.classList.add('is-menu-fermeture');
			finFermeture = setTimeout(terminerFermeture, 1600);   // sécurité si l'événement n'arrive pas
		}
	}

	// La feuille s'est roulée en boule : la fermeture est finie
	if (panneau) {
		panneau.addEventListener('animationend', function (e) {
			if (e.animationName === 'kp-replie' && header.classList.contains('is-menu-fermeture')) {
				terminerFermeture();
			}
		});
	}

	bouton.addEventListener('click', function () {
		basculer(!header.classList.contains('is-menu-ouvert'));
	});

	// Échap ferme le menu et rend le focus au bouton
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && header.classList.contains('is-menu-ouvert')) {
			basculer(false);
			bouton.focus();
		}
	});

	// Un clic sur un lien du menu le referme
	menu.addEventListener('click', function (e) {
		if (e.target.closest('a')) {
			basculer(false);
		}
	});

	// Écran redevenu large : le menu reprend sa place normale, fermé
	window.matchMedia('(min-width: 1280px)').addEventListener('change', function (e) {
		if (e.matches) {
			basculer(false, true);                    // sans animation : le menu reprend sa place
		}
	});
})();

/* --- 4. L'indice du rideau ---
 * Au signal « kp:indice » : la classe kp-indice sur <html> le temps de
 * l'animation (header.css : la jauge se remplit de gauche à droite aux
 * couleurs des collections, puis s'efface). Un nouveau signal la relance. */
(function () {
	'use strict';

	var racine = document.documentElement;
	var DUREE  = 3200;                                // ms : durée de l'animation (header.css)
	var fin    = null;
	document.addEventListener('kp:indice', function () {
		racine.classList.remove('kp-indice');
		void racine.offsetWidth;                      // relance l'animation si elle tournait déjà
		racine.classList.add('kp-indice');
		clearTimeout(fin);
		fin = setTimeout(function () {
			racine.classList.remove('kp-indice');
		}, DUREE);
	});
})();

/**
 * WoKp — Easter egg : la cordelette ZygZwag, la clé et la section Lost (la scène).
 *
 * - Au signal « kp:tirage-max » (meg.js : le mur MEG est ouvert au maximum),
 *   la cordelette descend en haut à droite et devient cliquable ; déjà
 *   sortie sur une page d'avant, elle est là, sans descendre (posée par le
 *   script immédiat qui suit le header, header.php).
 * - Au clic sur la cordelette, elle remonte ; une fois partie, la scène
 *   s'ouvre sous le rideau, le mur MEG se referme et la page ne défile plus.
 * - La scène s'ouvre toujours en haut de page : ouverte (clé) plus bas, la
 *   page remonte d'abord en douceur jusqu'en haut, puis elle s'ouvre.
 * - La clé descend en haut à gauche à la première ouverture de la scène,
 *   puis reste : elle l'ouvre et la referme, en tournant dans la serrure
 *   (elle ne part jamais, contrairement à la cordelette).
 *   La touche Échap referme la scène.
 *   Le défilement ne la ferme pas.
 *   La cordelette ne sert qu'une fois : une fois la clé sortie, elle ne
 *   redescend plus quand le mur MEG est ouvert au maximum (c'est la clé qui
 *   ouvre la scène).
 * - Clic sur un lien (le logo compris) avec le mur MEG ou la section Lost
 *   ouvert : ils se referment avec leur animation avant de suivre le lien.
 *   Vers une autre page que l'accueil, la clé et la cordelette sorties
 *   remontent d'abord, vite : elles n'existent que sur l'accueil.
 * - La cordelette et la clé sorties restent sorties d'une page à l'autre
 *   (mémoire de l'onglet : sessionStorage « kp-corde », « kp-cle »).
 * - Réservé à l'ordinateur au zoom 100 % (1500 px et plus), sur la page
 *   d'accueil (ailleurs, header.php ne pose ni cordelette, ni clé, ni scène).
 */
(function () {
	'use strict';

	var corde        = document.querySelector('.kp-corde');
	var scene        = document.getElementById('kp-scene');
	var racine       = document.documentElement;
	if (!corde || !scene) {
		return;
	}

	var PAUSE_OUVERTURE = 800;   // ms : l'élan du geste d'ouverture ne referme pas aussitôt
	var FERMETURE_MUR   = 450;   // ms : durée de la fermeture du mur MEG (meg.css, .45s) — la
	                              // section Lost attend que le mur soit remonté en entier avant de s'ouvrir
	var FERMETURE_SCENE = 400;   // ms : durée de la fermeture de la section Lost (header.css, .4s)
	var ouverteDepuis   = 0;

	// Mémoire de l'onglet : la cordelette et la clé sorties le restent d'une
	// page à l'autre (relue par le script qui suit le header, header.php)
	function retenir(nom, sortie) {
		try {
			if (sortie) {
				sessionStorage.setItem(nom, 'sortie');
			} else {
				sessionStorage.removeItem(nom);
			}
		} catch {
			// stockage bloqué : pas de mémoire, rien de cassé
		}
	}

	function montrerCorde() {
		corde.classList.add('is-visible');
		corde.removeAttribute('aria-hidden');
		corde.setAttribute('tabindex', '0');
		retenir('kp-corde', true);
	}

	function cacherCorde() {
		corde.classList.remove('is-visible', 'is-partie');
		corde.setAttribute('aria-hidden', 'true');
		corde.setAttribute('tabindex', '-1');
		retenir('kp-corde', false);
	}

	var cle = document.querySelector('.kp-cle');

	// État de la clé : tournée dans la serrure quand la scène est ouverte
	function majCle(ouverte) {
		if (!cle) {
			return;
		}
		cle.setAttribute('aria-expanded', String(ouverte));
		cle.setAttribute('aria-label', ouverte ? 'Fermer la section Lost' : 'Ouvrir la section Lost');
	}

	function montrerCle() {
		if (cle) {
			cle.classList.add('is-visible');
			cle.removeAttribute('aria-hidden');
			cle.setAttribute('tabindex', '0');
			retenir('kp-cle', true);
		}
	}

	function cacherCle() {
		if (cle) {
			cle.classList.remove('is-visible');
			cle.setAttribute('aria-hidden', 'true');
			cle.setAttribute('tabindex', '-1');
			retenir('kp-cle', false);
		}
	}

	function estOuverte() {
		return scene.classList.contains('is-ouverte');
	}

	// La page remonte en douceur tout en haut (d'un coup si les mouvements
	// réduits sont demandés), puis « fin » ; déjà en haut : tout de suite.
	// L'arrivée est guettée image par image (REMONTEE ms au plus).
	var REMONTEE = 1500;   // ms : au-delà, on ouvre quand même
	function remonter(fin) {
		if (window.scrollY <= 0) {
			fin();
			return;
		}
		var doux  = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		var debut = performance.now();
		window.scrollTo({ top: 0, behavior: doux ? 'smooth' : 'auto' });
		(function guetter() {
			if (window.scrollY <= 0 || performance.now() - debut > REMONTEE) {
				fin();
			} else {
				requestAnimationFrame(guetter);
			}
		})();
	}

	function ouvrirScene() {
		remonter(ouvrirEnHaut);
	}

	function ouvrirEnHaut() {
		document.dispatchEvent(new CustomEvent('kp:fermer-mur'));   // le mur MEG remonte (se referme) en premier
		setTimeout(function () {                      // la section Lost ne s'ouvre qu'une fois le mur bien remonté
			scene.classList.add('is-ouverte');
			scene.setAttribute('aria-hidden', 'false');
			racine.classList.add('kp-scene-ouverte');
			ouverteDepuis = Date.now();
			montrerCle();                             // la clé ne sort qu'avec la scène, puis reste
			majCle(true);
		}, FERMETURE_MUR);
	}

	function fermerScene() {
		scene.classList.remove('is-ouverte');
		scene.setAttribute('aria-hidden', 'true');
		racine.classList.remove('kp-scene-ouverte');
		cacherCorde();                                // rangée : la clé la remplace
		majCle(false);
	}

	// Refermer seulement si la scène est ouverte et que l'ouverture est finie
	function fermerSiPossible() {
		if (estOuverte() && Date.now() - ouverteDepuis > PAUSE_OUVERTURE) {
			fermerScene();
		}
	}

	// L'easter egg n'existe que sur ordinateur, zoom 100 % (1500 px de large et plus)
	var bureau = window.matchMedia('(min-width: 1500px)');

	document.addEventListener('kp:tirage-max', function () {
		if (!bureau.matches || (cle && cle.classList.contains('is-visible'))) {
			return;                                   // clé déjà sortie : plus besoin de la cordelette
		}
		if (!corde.classList.contains('is-visible') && !estOuverte()) {
			montrerCorde();
		}
	});

	// On zoome ou on rétrécit la fenêtre sous 1500px : tout se range
	bureau.addEventListener('change', function (e) {
		if (e.matches) {
			return;
		}
		cacherCorde();
		cacherCle();
		// Fermeture avec l'animation : on attend la fin du redimensionnement,
		// pendant lequel les transitions sont coupées (classe kp-redimension, 250 ms)
		setTimeout(function () {
			if (estOuverte() && !bureau.matches) {
				fermerScene();
			}
		}, 300);
	});

	corde.addEventListener('click', function () {
		corde.classList.add('is-partie');
		corde.setAttribute('aria-hidden', 'true');
		corde.setAttribute('tabindex', '-1');
		retenir('kp-corde', false);                   // partie : elle ne revient pas à la page suivante
	});

	// La cordelette a fini de remonter : la scène s'ouvre
	corde.addEventListener('transitionend', function (e) {
		if (e.propertyName === 'transform' && corde.classList.contains('is-partie')) {
			ouvrirScene();
		}
	});

	// La clé : tourne dans la serrure pour ouvrir ou fermer la scène
	if (cle) {
		cle.addEventListener('click', function () {
			if (estOuverte()) {
				fermerScene();
			} else {
				ouvrirScene();
			}
		});
	}

	// Un lien de la page (le logo compris), avant de la quitter : le mur MEG ou
	// la section Lost ouvert se referme d'abord avec son animation ; et si le
	// lien mène à une autre page que l'accueil, la clé et la cordelette sorties
	// remontent vite (classe kp-depart, DEPART ms), sans être oubliées : elles
	// reviennent au retour sur l'accueil. Puis on suit le lien. Nouvel onglet
	// (Ctrl, Maj, clic molette), autre site, ancre de la page : le lien part tel quel.
	var DEPART  = 450;   // ms : remontée rapide de la clé et de la cordelette (header.css, .45s)
	var accueil = new URL((document.querySelector('.kp-logo') || {}).href || '/', location.href).pathname;

	document.addEventListener('click', function (e) {
		var lien = e.target.closest && e.target.closest('a[href]');
		if (!lien || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
			(lien.target && lien.target !== '_self') || lien.hasAttribute('download')) {
			return;
		}
		var cibleUrl = new URL(lien.href, location.href);
		if (cibleUrl.origin !== location.origin || (cibleUrl.pathname === location.pathname && cibleUrl.hash)) {
			return;
		}
		var murOuvert = racine.classList.contains('kp-mur-actif');
		var sortis    = cibleUrl.pathname !== accueil &&
			((cle && cle.classList.contains('is-visible')) || corde.classList.contains('is-visible'));
		var duree     = Math.max(estOuverte() ? FERMETURE_SCENE : (murOuvert ? FERMETURE_MUR : 0), sortis ? DEPART : 0);
		if (!duree) {
			return;
		}
		e.preventDefault();
		if (estOuverte()) {
			fermerScene();
		} else if (murOuvert) {
			document.dispatchEvent(new CustomEvent('kp:fermer-mur'));   // le mur MEG remonte (meg.js)
		}
		if (sortis) {
			racine.classList.add('kp-depart');
			corde.classList.remove('is-visible');     // remontées seulement : leur mémoire reste
			if (cle) {
				cle.classList.remove('is-visible');
			}
		}
		setTimeout(function () {
			window.location.href = lien.href;
		}, duree);
	});

	// Retour sur la page par le bouton « Précédent » (page gardée en mémoire par
	// le navigateur) : la clé et la cordelette reviennent comme on les avait laissées
	window.addEventListener('pageshow', function (e) {
		if (!e.persisted || !racine.classList.contains('kp-depart')) {
			return;
		}
		racine.classList.remove('kp-depart');
		var sortie = function (nom) {
			try {
				return sessionStorage.getItem(nom) === 'sortie';
			} catch {
				return false;
			}
		};
		if (cle && sortie('kp-cle')) {
			cle.classList.add('is-visible');
		}
		if (sortie('kp-corde')) {
			corde.classList.add('is-visible');
		}
	});

	// Fermeture au clavier
	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') {
			fermerSiPossible();
		}
	});
})();

/**
 * WoKp — Le logo, déjà sur l'accueil.
 * Le logo mène à l'accueil (wokp.fr). Si on y est déjà mais plus bas que le
 * haut de la page, il ne recharge pas la page : elle remonte en douceur tout
 * en haut (d'un coup si les mouvements réduits sont demandés). Déjà en haut,
 * ou depuis une autre page, le lien part tel quel. Le mur MEG ou la section
 * Lost ouverts (on est alors en haut) : l'easter egg, plus haut, s'en charge.
 * Nouvel onglet (Ctrl, Maj, clic molette) : le lien part tel quel.
 */
(function () {
	'use strict';

	var logo = document.querySelector('.kp-logo');
	if (!logo) {
		return;
	}
	logo.addEventListener('click', function (e) {
		if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey ||
			new URL(logo.href, location.href).pathname !== location.pathname || window.scrollY <= 0) {
			return;
		}
		e.preventDefault();
		var doux = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: doux ? 'smooth' : 'auto' });
	});
})();

// Les annonces : une phrase toutes les six secondes, arrêtées quand on les lit.
(function () {
	var bande = document.querySelector('.kp-annonce');
	if (!bande || matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return;
	}
	var textes = bande.querySelectorAll('p');
	var rang = 0;
	setInterval(function () {
		if (bande.matches(':hover, :focus-within')) {
			return;
		}
		textes[rang].classList.remove('est-la');
		rang = (rang + 1) % textes.length;
		textes[rang].classList.add('est-la');
	}, 6000);
})();

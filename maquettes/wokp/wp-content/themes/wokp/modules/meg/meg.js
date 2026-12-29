/**
 * WoKp — Module MEG (Minis Easter Games) : comportements (chargé en fin de
 * page).
 * 1. Ouverture progressive du mur (tirer vers le haut en haut de page) ;
 *    au chargement, il démarre toujours fermé ; collection verrouillée, le
 *    rideau rebondit.
 * 2. La scène : les flèches pour passer d'un panneau à l'autre, s'il y en a
 *    plusieurs.
 */

/**
 * MEG — Ouverture progressive du mur.
 * En haut de page, tirer vers le haut ouvre le mur comme une déchirure qui
 * s'agrandit, et il reste ouvert où on s'arrête.
 * - Molette et pavé tactile : par paliers. Chaque geste vers le haut, même
 *   petit, ouvre un tiers en glissant en douceur : trois gestes ouvrent tout.
 *   Chaque geste vers le bas referme un tiers de la même façon (un sursaut
 *   de fin d'élan ne referme rien). Le geste qui fait remonter la page jusqu'en haut s'y arrête
 *   (élan et coups de doigt enchaînés compris) : il n'ouvre rien ; après
 *   une pause, le geste suivant ouvre le premier tiers. Vers le bas, la
 *   page ou le mur répondent tout de suite.
 * - Au doigt : le mur suit le doigt, sans paliers.
 * Sur téléphone (767px de large ou moins, comme le module accueil, qui n'y
 * pose pas de cadenas) : trop petit, le mur ne s'ouvre pas du tout, ni au
 * doigt ni à la molette ou au pavé, sans rebond : la page défile ; il n'est
 * pas rouvert au rechargement (wokp_meg_etat()), et s'il est ouvert quand
 * l'écran passe à cette largeur, il se referme.
 * Collection verrouillée par le cadenas du module accueil (classe
 * kp-cadenas-ferme sur <html>, posée dès l'arrivée) : tirer en haut de page
 * n'ouvre pas le mur, le rideau rebondit (il se soulève de 30px et retombe ;
 * vers le bas, la page défile librement), et le signal « kp:mur-refuse » part
 * (module accueil : le post-it vert se secoue ; le cadenas est posé la première fois, gigote ensuite). Sans le module accueil,
 * jamais verrouillé.
 * La première vraie ouverture du mur est retenue dans l'onglet
 * (sessionStorage « kp-mur-decouvert ») : la classe kp-mur-decouvert est
 * posée sur <html> (aussi par wokp_meg_etat(), dès le premier affichage des
 * pages suivantes) et le signal « kp:mur-decouvert » part une fois (la
 * récompense du module accueil, et son indice qui s'efface pour de bon).
 * Chaque fois que le mur se referme après avoir été vraiment ouvert, le
 * signal « kp:mur-referme » part (le cadenas du module accueil se referme).
 * Une jauge suit l'ouverture le long des vagues du rideau : blanche quand
 * le mur s'ouvre, rouge quand il se referme (classe kp-mur-fermeture). La
 * fermeture glisse avec le même ressort que l'ouverture, aussi douce,
 * jusqu'au dernier palier ; sous 0,5px de la fin, le mur se pose et la page
 * redevient libre. Au maximum
 * (classe kp-mur-max), la cordelette peut descendre et la caméra reçoit
 * les gestes horizontaux (flèches des panneaux).
 * Au chargement (arrivée, lien, actualisation), le mur est toujours fermé.
 * Défilement fluide : les écouteurs qui peuvent retenir la page (molette,
 * doigt) ne sont actifs que là où le mur peut bouger (page tout en haut, ou
 * mur ouvert, ou rideau qui rebondit ; pas le doigt sur téléphone) ; partout
 * ailleurs, ils écoutent sans retenir rien, et le navigateur fait défiler la
 * page sans les attendre (Safari, sinon, saccade).
 * Échap referme le mur ; la section Lost garde son verrou habituel.
 * La page ne défile pas tant que le mur est ouvert ou finit de se refermer ;
 * dès qu'il est posé, elle défile normalement, comme un site ordinaire.
 */
(function () {
	'use strict';

	if (!document.querySelector('.kp-meg')) {
		return;                                       // pas de collection sur cette page (accueil seulement)
	}

	var racine     = document.documentElement;
	var PALIER     = 1 / 3;  // part du maximum ouverte ou refermée par geste : trois gestes
	var RAIDEUR    = 256;    // ressort amorti : vitesse conservée entre deux gestes
	var AMORTI     = 32;
	var POSE_FIN   = .5;     // px : en fermeture, sous ce reste le mur est posé à 0
	var CALME      = 180;    // ms sans événement molette : le geste est fini
	var REPOS      = 250;    // ms minimum entre deux paliers d'un même élan (pavé)
	var DEMI_TOUR  = 30;     // px d'affilée en sens inverse : le geste change de sens
	var RELANCE_CREUX = .3;  // pavé : l'élan doit retomber sous cette part de son pic…
	var RELANCE_PIC   = .6;  // …puis remonter au-dessus de cette part : nouveau coup de doigt
	var DOIGT      = .5;     // au doigt, le mur suit à mi-vitesse
	var RETOUR     = 450;    // ms : durée de la fermeture d'un coup (voir meg.css)
	var REFUS       = 30;    // px : collection verrouillée, le rideau se soulève de ça et retombe (le rebond)
	var REFUS_HAUT  = 320;   // ms : moment où il retombe
	var REFUS_DUREE = 900;   // ms : durée du rebond
	var TELEPHONE   = window.matchMedia('(max-width: 767px)');   // écran de téléphone : le mur ne s'ouvre pas

	var ouverture  = 0;      // px de mur visible : fermé au chargement
	var cible      = ouverture;   // px visés par les paliers en cours
	var vitesse    = 0;
	var animation  = null;   // glissement en cours (requestAnimationFrame)
	var enGeste    = false;  // un geste de molette ou de pavé est en cours
	var finGeste   = null;
	var sens       = 0;      // 1 : vers le haut (ouvre), -1 : vers le bas (ferme)
	var pic        = 0;      // plus fort mouvement du geste en cours
	var defile     = false;  // le geste en cours a fait défiler la page
	var inverse    = 0;      // px d'affilée en sens inverse du geste en cours
	var creux      = 0;      // plus faible mouvement depuis le pic du geste en cours
	var dernierPas = 0;      // moment du dernier palier
	var maxAtteint = false;  // le signal « tirage max » n'est envoyé qu'une fois
	var doigtY     = null;
	var soulevement   = false;   // le rideau rebondit (refus)
	var murOuvert     = false;   // le mur a été vraiment ouvert depuis sa dernière fermeture
	var decouvert     = lireDecouvert();   // le mur a déjà été vraiment ouvert dans l'onglet

	function lireDecouvert() {
		try {
			return sessionStorage.getItem('kp-mur-decouvert') === '1';
		} catch {
			return false;                             // stockage bloqué : la découverte sera de nouveau annoncée, rien de cassé
		}
	}

	// Première vraie ouverture : retenue, et annoncée (récompense du module accueil)
	function decouvrir() {
		decouvert = true;
		racine.classList.add('kp-mur-decouvert');
		document.dispatchEvent(new CustomEvent('kp:mur-decouvert'));
		try {
			sessionStorage.setItem('kp-mur-decouvert', '1');
		} catch {
			// stockage bloqué : pas de mémoire, rien de cassé
		}
	}

	// Le rideau se soulève de « hauteur » px et retombe au bout de « haut » ms ;
	// le rebond dure « duree » ms
	function soulever(hauteur, haut, duree) {
		soulevement = true;
		stopper();
		cible = hauteur;
		glisser();
		setTimeout(function () {
			cible = 0;
			glisser();
		}, haut);
		setTimeout(function () {
			soulevement = false;
		}, duree);
	}

	// Collection verrouillée (classe kp-cadenas-ferme sur <html>, posée par le
	// cadenas du module accueil) : on ne peut pas ouvrir le mur
	function verrouille() {
		return racine.classList.contains('kp-cadenas-ferme');
	}

	// Refus : le rideau rebondit, et le signal « kp:mur-refuse » part (module
	// accueil : le post-it vert se secoue ; le cadenas est posé la première fois, gigote ensuite)
	function refuser() {
		soulever(REFUS, REFUS_HAUT, REFUS_DUREE);
		document.dispatchEvent(new CustomEvent('kp:mur-refuse'));
	}

	function maximum() {
		return parseFloat(getComputedStyle(racine).getPropertyValue('--kp-mur-max')) || 182;
	}

	function appliquer(valeur) {
		var max  = maximum();
		ouverture = Math.max(0, Math.min(max, valeur));   // position continue : pas de marches entre deux pixels
		racine.style.setProperty('--kp-mur-ouv', ouverture.toFixed(3) + 'px');
		racine.style.setProperty('--kp-mur-progres', (ouverture / max).toFixed(3));
		racine.classList.toggle('kp-mur-actif', ouverture > 0);
		racine.classList.toggle('kp-mur-verrou', ouverture > 0 && cible > 0 && !soulevement);   // page bloquée tant que
		                                                  // le mur est ouvert (pas pendant le rebond)
		racine.classList.toggle('kp-mur-fermeture', !soulevement && cible < ouverture);   // jauge de fermeture (header.css)
		racine.classList.toggle('kp-mur-max', ouverture >= max);
		if (molette !== null) {
			ajuster();                                // le mur bouge : les écouteurs peuvent retenir la page (ou plus)
		}
		if (!soulevement && ouverture > REFUS * 1.5) {
			murOuvert = true;                         // plus haut que le rebond : vraie ouverture
			if (!decouvert) {
				decouvrir();
			}
		} else if (ouverture === 0 && murOuvert) {
			murOuvert = false;
			document.dispatchEvent(new CustomEvent('kp:mur-referme'));   // le mur vient de se refermer
		}

		if (ouverture >= max && !maxAtteint) {
			maxAtteint = true;
			document.dispatchEvent(new CustomEvent('kp:tirage-max'));   // la cordelette peut descendre
		} else if (ouverture < max) {
			maxAtteint = false;
		}
	}

	// Section Lost ouverte : le mur ne bouge pas
	function bloque() {
		return racine.classList.contains('kp-scene-ouverte');
	}

	// Arrête le glissement en cours : le mur reste où il est
	function stopper() {
		cancelAnimationFrame(animation);
		animation = null;
		vitesse = 0;
		cible = ouverture;
	}

	// Une seule animation suit la cible, sans repartir à chaque geste.
	function glisser() {
		if (animation !== null) { return; }
		var dernier = performance.now();
		function image(maintenant) {
			var dt = Math.min(.032, Math.max(.001, (maintenant - dernier) / 1000));
			dernier = maintenant;
			var fin = cible === 0;                    // dernier palier de fermeture : posé sous POSE_FIN
			vitesse += ((cible - ouverture) * RAIDEUR - vitesse * AMORTI) * dt;   // même ressort dans les deux sens
			appliquer(ouverture + vitesse * dt);
			if ((Math.abs(cible - ouverture) < .03 && Math.abs(vitesse) < .5) || (fin && ouverture < POSE_FIN)) {
				appliquer(cible);
				vitesse = 0;
				animation = null;
			} else {
				animation = requestAnimationFrame(image);
			}
		}
		animation = requestAnimationFrame(image);
	}

	// Le geste dure tant que les événements se suivent : CALME ms sans
	// événement, il est fini
	function relancerCalme() {
		clearTimeout(finGeste);
		finGeste = setTimeout(function () {
			enGeste = false;
		}, CALME);
	}

	// Nouveau geste ? Oui si rien n'était en cours (après CALME ms de pause),
	// ou si le mouvement change vraiment de sens : DEMI_TOUR px d'affilée en
	// sens inverse (les sursauts de fin d'élan du pavé, qui alternent, ne
	// comptent pas). Dans le même sens, le pavé peut enchaîner les paliers
	// sans pause : un nouveau coup de doigt relance l'élan, seulement si
	// l'élan du coup précédent est vraiment retombé (sous RELANCE_CREUX de
	// son pic) et repart vraiment (au-dessus de RELANCE_PIC du pic). Les
	// variations de vitesse d'un même glissé de doigt restent ainsi un seul
	// geste : un glissé ouvre un seul tiers, comme un cran de molette. Si le
	// geste a fait défiler la page, il dure jusqu'à la pause ou au demi-tour.
	function nouveauGeste(force, s, maintenant) {
		if (!enGeste) {
			return true;
		}
		if (s !== sens) {
			inverse += force;
			return inverse >= DEMI_TOUR;
		}
		inverse = 0;
		return !defile && maintenant - dernierPas > REPOS &&
			creux < pic * RELANCE_CREUX && force > pic * RELANCE_PIC;
	}

	// Suit chaque événement molette ou pavé, que la page défile ou non : le
	// geste qui ramène la page en haut (élan et coups de doigt enchaînés
	// compris) reste le même geste en arrivant en haut, il n'ouvre donc pas
	// le mur. Renvoie true au début d'un nouveau geste.
	function suivreGeste(e) {
		relancerCalme();
		var force      = Math.abs(e.deltaY);
		var s          = e.deltaY < 0 ? 1 : -1;
		var maintenant = performance.now();
		var nouveau    = nouveauGeste(force, s, maintenant);
		if (!nouveau) {
			if (s === sens && force > pic) {
				pic   = force;                        // suite du même geste : déjà compté, l'élan monte
				creux = force;
			} else if (s === sens) {
				creux = Math.min(creux, force);       // l'élan retombe
			}
			return false;
		}
		enGeste    = true;
		defile     = false;
		inverse    = 0;
		sens       = s;
		pic        = force;
		creux      = force;
		dernierPas = maintenant;
		return true;
	}

	// Molette et pavé tactile : un palier par geste. Le pavé envoie une rafale
	// d'événements (inertie comprise) : seul le début de chaque coup de doigt
	// compte. Le geste se termine après CALME ms sans événement. Un grand
	// défilement vers le haut qui arrive en haut de page s'y arrête : il faut
	// une pause, puis un nouveau geste, pour ouvrir le mur.
	function surMolette(e) {
		if (bloque() || !e.deltaY) {
			return;
		}
		var nouveau = suivreGeste(e);
		var tire    = e.deltaY < 0 && window.scrollY <= 0;
		if (!tire && (soulevement || (cible === 0 && ouverture === 0))) {
			defile = true;
			return;                                   // mur posé ou qui rebondit, pas en train de tirer en haut : la page défile
		}
		if (!tire && cible === 0) {
			e.preventDefault();                       // le mur finit de se refermer : la page attend qu'il soit posé
			return;
		}
		if (TELEPHONE.matches && cible === 0 && !soulevement) {
			defile = true;
			return;                                   // téléphone : la page défile
		}
		e.preventDefault();                           // la page ne défile pas pendant que le mur est ouvert, ou rebondit

		if (!nouveau || soulevement) {
			return;                                   // suite du même geste, ou le rebond va jusqu'au bout
		}
		if (sens > 0 && ouverture === 0 && cible === 0 && verrouille()) {
			refuser();                                // collection verrouillée : le mur ne s'ouvre pas
			return;
		}
		// Palier suivant, compté en nombre de paliers entier : le mur refermé
		// tombe pile à 0 (pas un reste de calcul qui le garderait ouvert)
		var max = maximum();
		var pas = PALIER * max;
		cible = Math.max(0, Math.min(max, (Math.round(cible / pas) + sens) * pas));
		glisser();
	}

	// Écran tactile
	// Doigt posé sur le mur ouvert en entier : c'est la caméra qui le reçoit
	// (flèches des panneaux), le mur ne bouge pas. Sur téléphone, le doigt
	// est ignoré (doigtY reste vide) : la page défile normalement.
	window.addEventListener('touchstart', function (e) {
		var surCamera = e.target.closest && e.target.closest('.kp-meg-camera');
		doigtY = (TELEPHONE.matches || (surCamera && ouverture >= maximum())) ? null : e.touches[0].clientY;
	}, { passive: true });

	function surDoigt(e) {
		if (doigtY === null || bloque()) {
			return;
		}
		var y     = e.touches[0].clientY;
		var ecart = y - doigtY;                       // > 0 : le doigt descend (on tire)
		doigtY = y;
		if (soulevement) {
			if (ecart > 0 && window.scrollY <= 0) {
				e.preventDefault();                   // pendant le rebond, on ne tire pas plus ; la page défile librement
			}
			return;
		}
		if (ecart > 0 && window.scrollY <= 0 && ouverture === 0 && verrouille()) {
			e.preventDefault();
			doigtY = null;                            // la suite de ce geste est ignorée
			refuser();
			return;
		}
		if ((ecart > 0 && window.scrollY <= 0) || ouverture > 0) {
			e.preventDefault();
			stopper();
			appliquer(ouverture + ecart * DOIGT);
			cible = ouverture;
		}
	}

	window.addEventListener('touchend', function () {
		doigtY = null;
	});

	// Fermeture d'un coup, avec un petit rebond
	function fermer() {
		if (ouverture === 0 && cible === 0) {
			return;
		}
		stopper();
		racine.classList.add('kp-mur-ferme');
		appliquer(0);
		cible = 0;
		racine.classList.add('kp-mur-actif');         // garde le décalage le temps du retour animé
		setTimeout(function () {
			racine.classList.remove('kp-mur-ferme');
			if (ouverture === 0) {
				racine.classList.remove('kp-mur-actif');
			}
		}, RETOUR);
	}

	document.addEventListener('keydown', function (e) {
		if (e.key === 'Escape' && !bloque()) {
			fermer();
		}
	});
	document.addEventListener('kp:fermer-mur', fermer);
	// L'écran devient un écran de téléphone (fenêtre rétrécie, rotation) : le
	// mur, qui ne s'y ouvre pas, se referme
	TELEPHONE.addEventListener('change', function (e) {
		if (e.matches) {
			fermer();
		}
	});

	// Les écouteurs qui peuvent retenir la page (molette, doigt) : actifs
	// seulement là où le mur peut bouger ; ailleurs, ils écoutent sans
	// retenir, et la page défile sans attendre le script. Le geste reste
	// suivi dans les deux cas (même fonction), seul le droit de retenir
	// change. Réglé à chaque défilement (une fois par image), quand le mur
	// bouge et quand l'écran change de largeur.
	var molette   = null;    // true : actif (peut retenir), false : passif
	var doigt     = null;
	var enAttente = false;

	function brancher(type, rappel, actif, etat) {
		if (etat === actif) {
			return etat;
		}
		window.removeEventListener(type, rappel);
		window.addEventListener(type, rappel, { passive: !actif });
		return actif;
	}

	function ajuster() {
		enAttente = false;
		var libre = window.scrollY <= 0 || ouverture > 0 || cible > 0 || soulevement;
		molette = brancher('wheel', surMolette, libre, molette);
		doigt   = brancher('touchmove', surDoigt, libre && !TELEPHONE.matches, doigt);
	}

	window.addEventListener('scroll', function () {
		if (!enAttente) {
			enAttente = true;
			requestAnimationFrame(ajuster);
		}
	}, { passive: true });
	TELEPHONE.addEventListener('change', ajuster);
	ajuster();
})();

/**
 * MEG — La scène : les panneaux côte à côte, chacun de la largeur de la
 * bande ; on démarre au panneau 0. Panneaux posés par meg.php et placés par
 * meg.css : ils s'affichent avec la page, sans attendre ce script.
 * S'il y a plusieurs panneaux, deux flèches cachées sur les bords mènent au
 * panneau voisin (meg.php ne les affiche que dans ce cas ; sinon ce script
 * n'a rien à faire). Une flèche apparaît quand le pointeur approche de son
 * bord ; glisser (souris ou doigt) ou un geste horizontal du pavé font
 * apparaître les deux. Au bout (premier ou dernier panneau), la flèche de ce
 * côté ne vient pas. Le mur refermé, on revient au panneau 0.
 */
(function () {
	'use strict';

	var racine = document.documentElement;
	var camera = document.querySelector('.kp-meg-camera');
	var plan   = camera && camera.querySelector('.kp-meg-plan');
	var fleches = camera && { '-1': camera.querySelector('.kp-meg-fleche--gauche'), '1': camera.querySelector('.kp-meg-fleche--droite') };
	if (!plan || !fleches['-1'] || !fleches['1']) {
		return;
	}

	var DUREE_PANNEAU = 700;   // ms : passage d'un panneau à l'autre
	var BORD = .15;            // part de la largeur, de chaque côté, où la flèche apparaît
	var APRES_GLISSER = 2500;  // ms : les deux flèches restent visibles après un glisser

	var numeros = Array.prototype.map.call(plan.querySelectorAll('.kp-meg-panneau'), function (el) {
		return +el.dataset.panneau;
	});
	var PREMIER = Math.min.apply(null, numeros), DERNIER = Math.max.apply(null, numeros);

	var pp = 0, pCible = 0, pAnim = null, boucle = null;   // panneau affiché (décimal pendant le passage), panneau visé
	var survol = 0, finGlisser = 0, minuterie = null;     // bord survolé (-1, 0, 1), fin de l'affichage après un glisser

	function active() {
		return racine.classList.contains('kp-mur-max');
	}

	function doux(t) {
		return 1 - Math.pow(1 - t, 3);
	}

	// Une flèche est visible si son bord est survolé, ou juste après un
	// glisser, et s'il y a un panneau de ce côté
	function majFleches() {
		var glisse = performance.now() < finGlisser;
		[-1, 1].forEach(function (sens) {
			var possible = sens < 0 ? pCible > PREMIER : pCible < DERNIER;
			fleches[sens].classList.toggle('est-visible', active() && possible && (glisse || survol === sens));
		});
	}

	// Glisser : les deux flèches apparaissent un moment
	function montrerFleches() {
		finGlisser = performance.now() + APRES_GLISSER;
		clearTimeout(minuterie);
		minuterie = setTimeout(majFleches, APRES_GLISSER + 20);
		majFleches();
	}

	// Le panneau affiché, lu par meg.css (--kp-meg-pp)
	function rendre() {
		plan.style.setProperty('--kp-meg-pp', pp.toFixed(4));
	}

	function image(maintenant) {
		boucle = null;
		var t = Math.min(1, (maintenant - pAnim.debut) / DUREE_PANNEAU);
		pp = pAnim.de + (pCible - pAnim.de) * doux(t);
		if (t < 1) {
			boucle = requestAnimationFrame(image);
		} else {
			pp = pCible;
			pAnim = null;
		}
		rendre();
	}

	// Va au panneau voisin (sens -1 ou 1), en douceur
	function allerPanneau(sens) {
		var p = Math.max(PREMIER, Math.min(DERNIER, pCible + sens));
		if (p === pCible) { return; }
		pAnim = { de: pp, debut: performance.now() };
		pCible = p;
		majFleches();
		if (!boucle) { boucle = requestAnimationFrame(image); }
	}

	// Geste horizontal du pavé, mur ouvert en entier : comme un glisser
	camera.addEventListener('wheel', function (ev) {
		if (!active() || ev.ctrlKey || Math.abs(ev.deltaX) <= Math.abs(ev.deltaY)) { return; }
		ev.preventDefault();
		ev.stopPropagation();                         // le mur ne prend pas ce geste
		montrerFleches();
	}, { passive: false });

	camera.addEventListener('pointermove', function (ev) {
		var r = camera.getBoundingClientRect();
		var x = ev.clientX - r.left;
		survol = x < r.width * BORD ? -1 : (x > r.width * (1 - BORD) ? 1 : 0);
		if (ev.buttons && ev.pointerType === 'mouse') { montrerFleches(); }   // souris enfoncée qui glisse
		majFleches();
	});
	camera.addEventListener('pointerleave', function () {
		survol = 0;
		majFleches();
	});
	camera.addEventListener('pointerdown', function (ev) {
		if (active() && !ev.target.closest('.kp-meg-fleche')) { montrerFleches(); }   // doigt ou clic posé : les deux flèches
	});

	[-1, 1].forEach(function (sens) {
		fleches[sens].addEventListener('click', function () {
			allerPanneau(sens);
		});
	});

	document.addEventListener('kp:tirage-max', majFleches);

	// Mur refermé : retour au panneau 0
	new MutationObserver(function () {
		if (!racine.classList.contains('kp-mur-actif')) {
			cancelAnimationFrame(boucle);
			boucle = pAnim = null;
			pp = pCible = 0;
			survol = finGlisser = 0;
			rendre();
			majFleches();
		}
	}).observe(racine, { attributes: true, attributeFilter: ['class'] });
})();

/**
 * WoKp — Module accueil : comportements (chargé en fin de page).
 *
 * Dix choses : la récompense du post-it, le cadenas du post-it du rideau, le
 * surligneur, les carrousels, l'image à secret de l'ardoise, la descente
 * vers les ancres (menu, « Par ici »), l'indice du rideau, le bloc de
 * post-it, l'avion en papier, puis la trousse.
 *
 * Le bloc de post-it ([data-kp-bloc]) : ses feuilles ([data-kp-feuille]), du
 * dessus vers le dessous. Un clic dans la zone du coin déchiré
 * ([data-kp-zone], posée sur le bloc : elle ne bouge pas quand la feuille
 * se soulève), ou le doigt qui y glisse vers le haut (30px), arrache celle
 * du dessus (is-dessus ; is-arrachee : elle s'envole, accueil.css) ; celle
 * de dessous passe
 * dessus. Une feuille agrafée ([data-kp-agrafe], le jaune) perd d'abord ses
 * agrafes, une par clic n'importe où sur elle, coin compris (is-retiree :
 * elle saute et tombe ; retirées pour de bon, même à la visite suivante :
 * localStorage « kp-agrafes ») ; ensuite seulement, son coin l'arrache. La
 * dernière (le vert) est collée au mur : elle ne s'arrache pas, son coin
 * remet les autres. Après le premier arrachage, le geste dessiné à
 * côté du coin disparaît (kp-bloc-vu sur <html>, retenu dans l'onglet :
 * sessionStorage « kp-bloc »). Une feuille arrachée se plie en origami qui
 * vole d'elle jusqu'à la poutre et s'y pose ([data-kp-origami] ;
 * data-kp-dessus sur <html> les montre) :
 * un clic dessus la remet sur le bloc. Quand des feuilles reviennent, leurs
 * origamis filent au milieu du bloc, se froissent en une boulette à leurs
 * couleurs qui éclate, et elles retombent à leur place (is-revient).
 *
 * Les ancres du menu (header.php) mènent aux feuilles du bloc de post-it
 * (« Le Rideau » : #kp-feuille-rideau, « Les Wokps » : #kp-feuille-wokps,
 * « Ragots barjos » : #kp-feuille-ragots) : sur la page d'accueil, un clic
 * fait descendre la page en douceur jusqu'au bloc, puis la feuille passe
 * dessus (celles du dessus s'envolent vite l'une après l'autre, agrafes
 * comprises ; une feuille déjà arrachée retombe). Le « Par ici » de chaque
 * feuille descend de même jusqu'à sa section (#kp-wokps, #kp-actu), juste
 * sous le header (scroll-margin-top, accueil.css). Le rideau, sur lequel on
 * est déjà, a « Un indice ? » à la place ([data-kp-indice]) : la page
 * remonte tout en haut et le signal « kp:indice » part (header.js : la
 * jauge des vagues du rideau se remplit aux couleurs des collections ;
 * collection verrouillée, le cadenas est posé, ou gigote) ; une fois la collection
 * découverte, il s'efface pour de bon. L'adresse ne change pas ; d'une
 * autre page, le lien mène à l'accueil, directement à l'ancre. Collection
 * MEG ouverte : elle se referme d'abord. Mouvements réduits demandés par le
 * système : d'un coup.
 *
 * L'image à secret (sous l'ardoise, [data-kp-secret]) : un appui long
 * (doigt ou souris, 450 ms) la retourne, on voit son verso (le secret à la
 * craie) tant qu'on appuie ; au lâcher, elle revient. Au clavier : Entrée ou
 * Espace la retourne ou la remet (classe is-retourne, accueil.css).

 *
 * Le surligneur (souris et doigt), une fois choisi dans la trousse : sur le
 * texte des post-it et sur ceux des actualités, chaque lettre que touche la
 * pointe du curseur (ou le doigt qui glisse) se surligne de sa couleur ; « arc-en-ciel » : toutes
 * les couleurs de sa pointe, de gauche à droite. Avant, rien ne se
 * surligne. Le trait reste tant que la souris (ou le doigt) est sur le texte, puis
 * s'efface en fondu. Chaque caractère est mis dans un span .kp-surl (le
 * fond surligné est dans accueil.css).
 *
 * La trousse ([data-kp-trousse]) : le surligneur posé sur la plaque
 * ([data-kp-surligneur]) écrit « Unique et multiple » sur l'ardoise au
 * premier survol (ou focus) et l'y laisse ([data-kp-saisir], is-ecrit) ; un
 * clic sur l'un ou l'autre soulève son capuchon (is-entrouvert, image par
 * image), puis ouvre la trousse (is-ouvre). Un clic sur un surligneur de la
 * trousse (toutes ses couleurs) ou sur une pelote de laine (une seule couleur ;
 * tous des [data-kp-feutre]) le choisit : elle se referme (is-ferme,
 * l'ouverture à l'envers) pendant que celui de la plaque finit d'ôter son
 * capuchon, et il reste ouvert (is-ouvert ; un clic rouvre la trousse).
 * Les pointes prennent la couleur : celle du surligneur de la trousse au
 * survol d'une couleur, celle de la plaque une fois choisie (is-teinte,
 * --kp-acc-pointe ; toutes ses couleurs pour le surligneur noir).
 * Le choix est retenu dans l'onglet (sessionStorage « kp-surligneur »). Un
 * clic ailleurs que sur un bouton ou la carte, « Refermer » ou Échap la
 * referment sans choisir : le capuchon se remet. La carte qui explique,
 * rangée pliée dans la poche au départ, se déplie au clic, et se replie au
 * suivant ; le grand cygne en origami, à droite sur la poche, se déplie au
 * clic en une feuille rouge qui glisse dans la poche : le mot à STABILO.
 *
 * Les carrousels (pochons de « Rencontre les Wokps », actualités de l'ardoise
 * « K&D' ACTU ») : les flèches font avancer ou reculer la piste d'une page,
 * c'est-à-dire d'autant d'éléments qu'elle en montre en entier (quatre
 * pochons sur ordinateur, une actualité), jusqu'au rang exact : des clics
 * rapides comptent depuis le rang visé, jamais depuis une position à
 * mi-chemin. Une flèche de chaque côté : celle du bout de la piste est
 * désactivée. Ardoise : l'actualité affichée porte is-affichee ; sous
 * l'ardoise (téléphone), seule l'image de l'actualité affichée se voit
 * (classe is-active sur son [data-kp-photo]). Quand on change d'actualité
 * (pas au chargement : l'image reste immobile), la nouvelle porte aussi
 * is-arrivee et son image se pose sur le mur (accueil.css). Au doigt ou
 * au pavé, la piste défile toute seule (défilement horizontal natif, calé
 * sur les éléments par le CSS).
 *
 * De retour sur la page (actualisée, ou par un lien comme le logo), la
 * feuille du dessus du bloc et le rang de chaque carrousel
 * ([data-kp-carrousel]) reprennent d'un coup, avant de s'afficher (mémoire
 * de l'onglet ; reprise dans accueil.php).
 */
(function () {
	'use strict';

	// Mémoire de l'onglet (sessionStorage) : quand on revient sur la page
	// (actualisée, ou par un lien comme le logo), le bloc de post-it, le
	// cadenas et les carrousels reprennent où on en était, d'un coup, avant
	// de s'afficher (accueil.php : wokp_accueil_reprise_debut(), puis
	// wokp_accueil_reprise_bloc() et wokp_accueil_reprise_carrousel()) ; ce script les retient et repart de
	// l'état affiché.
	function retenir(cle, valeur) {
		try {
			sessionStorage.setItem(cle, String(valeur));
		} catch {
			// stockage bloqué : pas de mémoire, rien de cassé
		}
	}
	function relire(cle) {
		try {
			return sessionStorage.getItem(cle);
		} catch {
			return null;                              // stockage bloqué : on repart du début
		}
	}

	// La récompense : à la première découverte de la collection (signal de
	// meg.js), les coins du post-it sont croqués, animés (classe is-croque,
	// accueil.css ; le badge, lui, est là dès l'arrivée). Ensuite, ils restent
	// croqués sans animation (classe kp-mur-decouvert sur <html>).
	// La classe is-croque est retirée une fois les coins croqués : le post-it
	// reste croqué (kp-mur-decouvert). L'animation est sur le papier seul
	// (::before) : la feuille garde son état, arrachée ou soulevée (bloc de
	// post-it, plus bas).
	var postit = document.querySelector('.kp-acc-postit');
	if (postit) {
		document.addEventListener('kp:mur-decouvert', function () {
			postit.classList.add('is-croque');
		});
		postit.addEventListener('animationend', function (e) {
			if (e.animationName === 'kp-acc-croque') {
				postit.classList.remove('is-croque');
			}
		});
	}

	// Le cadenas, sur le post-it vert du rideau (accueil.php). La collection
	// est fermée dès l'arrivée (classe kp-cadenas-ferme sur <html> : meg.js
	// ne l'ouvre pas, le rideau rebondit et sa feuille se secoue), mais le
	// cadenas n'est posé qu'au premier refus, ou au premier « Un indice ? »
	// : un judas est percé en haut des feuilles au-dessus du vert (is-perce
	// sur le jaune et le violet, kp-acc-feuille--percee) et,
	// derrière, le cadenas se pose, sa vis pile dans le judas (is-pose ;
	// classe kp-cadenas-pose sur <html>, accueil.css). Ensuite, chaque refus
	// fait gigoter le cadenas et tourner sa vis d'un cran ; l'indice le fait
	// gigoter. Un clic l'ouvre ou le referme, seulement quand sa feuille est
	// dessus (son anse dépasse au-dessus des autres, sans réagir) ; chaque fois que la collection
	// se referme (signal de meg.js), il se referme. Retenus dans l'onglet
	// (sessionStorage « kp-cadenas », « kp-cadenas-pose », « kp-cadenas-vis ») :
	// il revient tel quel, sans animation (la pose est remise avant
	// l'affichage, wokp_accueil_reprise_debut()).
	var cadenas = document.querySelector('[data-kp-cadenas]');
	if (cadenas) {
		var racine = document.documentElement;

		var poser = function (ferme) {
			cadenas.classList.toggle('is-ouvert', !ferme);
			racine.classList.toggle('kp-cadenas-ferme', ferme);
			cadenas.setAttribute('aria-label', ferme ? cadenas.dataset.ouvrir : cadenas.dataset.fermer);
			try {
				sessionStorage.setItem('kp-cadenas', ferme ? 'ferme' : 'ouvert');
			} catch {
				// stockage bloqué : pas de mémoire, rien de cassé
			}
		};

		var memoire = null;
		try {
			memoire = sessionStorage.getItem('kp-cadenas');
		} catch {
			// stockage bloqué : fermé à chaque page, rien de cassé
		}
		poser(memoire !== 'ouvert');                  // fermé, sauf s'il a été ouvert dans l'onglet

		// La collection refermée : le cadenas se referme, image par image
		document.addEventListener('kp:mur-referme', function () {
			if (!racine.classList.contains('kp-cadenas-ferme')) {
				cadenas.classList.remove('is-refus');
				cadenas.classList.add('is-anime');
				poser(true);
			}
		});

		// Le cadenas gigote (relancé s'il gigotait déjà)
		var gigoter = function () {
			cadenas.classList.remove('is-refus');
			void cadenas.offsetWidth;
			cadenas.classList.add('is-refus');
		};

		// La pose : le judas se perce dans les feuilles du dessus, le cadenas
		// apparaît derrière et sa vis s'y visse
		var CRAN   = 15;                          // deg : la vis tourne de ça à chaque refus
		var percees = document.querySelectorAll('.kp-acc-feuille--percee');
		var tour   = parseFloat(relire('kp-cadenas-vis')) || 0;
		cadenas.style.setProperty('--kp-acc-vis-tour', tour + 'deg');
		var poserPremiereFois = function () {
			racine.classList.add('kp-cadenas-pose');
			retenir('kp-cadenas-pose', 1);
			cadenas.classList.remove('is-refus');
			cadenas.classList.add('is-pose');
			percees.forEach(function (f) {
				f.classList.add('is-perce');
			});
		};
		var pose = function () {
			return racine.classList.contains('kp-cadenas-pose');
		};

		// Refus : la feuille du cadenas secoue son coin (même cachée sous le
		// jaune : on voit que ça se passe derrière) ; la première fois, le
		// cadenas est posé ; ensuite, il gigote et sa vis tourne d'un cran
		var feuilleCadenas = cadenas.closest('[data-kp-feuille]');
		document.addEventListener('kp:mur-refuse', function () {
			if (feuilleCadenas && !feuilleCadenas.matches('.is-arrachee, .is-partie')) {   // partie : elle ne revient pas
				feuilleCadenas.classList.remove('is-refus');
				void feuilleCadenas.offsetWidth;
				feuilleCadenas.classList.add('is-refus');
			}
			if (!pose()) {
				poserPremiereFois();
				return;
			}
			gigoter();
			tour += CRAN;
			cadenas.style.setProperty('--kp-acc-vis-tour', tour + 'deg');
			retenir('kp-cadenas-vis', tour);
		});
		// L'indice : collection verrouillée, le cadenas est posé s'il ne l'est
		// pas encore, sinon il gigote (c'est lui la clé)
		document.addEventListener('kp:indice', function () {
			if (!racine.classList.contains('kp-cadenas-ferme')) {
				return;
			}
			if (pose()) {
				gigoter();
			} else {
				poserPremiereFois();
			}
		});
		percees.forEach(function (f) {
			f.addEventListener('animationend', function (e) {
				if (e.animationName === 'kp-acc-judas-perce') {
					f.classList.remove('is-perce');   // le judas est percé pour de bon
				}
			});
		});
		if (feuilleCadenas) {
			feuilleCadenas.addEventListener('animationend', function (e) {
				if (e.target === feuilleCadenas && e.animationName === 'kp-acc-feuille-refus') {
					feuilleCadenas.classList.remove('is-refus');
				}
			});
		}
		cadenas.addEventListener('animationend', function (e) {
			if (e.animationName === 'kp-acc-cadenas-refus') {   // le gigot fini
				cadenas.classList.remove('is-refus');
			} else if (e.animationName === 'kp-acc-cadenas-vis') {   // la vis vissée : la pose est finie
				cadenas.classList.remove('is-pose');
			} else if (/kp-acc-cadenas-(ouvre|ferme)/.test(e.animationName)) {
				cadenas.classList.remove('is-anime');  // ouvert ou fermé pour de bon : il peut de nouveau gigoter
			}
		});
		cadenas.addEventListener('click', function () {
			if (feuilleCadenas && !feuilleCadenas.classList.contains('is-dessus')) {
				return;                               // sa feuille n'est pas dessus : son anse dépasse, mais on n'y touche pas
			}
			cadenas.classList.remove('is-refus', 'is-pose');
			cadenas.classList.add('is-anime');
			poser(!racine.classList.contains('kp-cadenas-ferme'));
		});
	}

	// Le surligneur. Une zone et ses textes : chaque caractère devient un span
	// .kp-surl. Une ligne = les caractères à la même hauteur (offsetTop dans
	// la zone : juste même si elle est penchée). La lettre que touche la
	// pointe du curseur est surlignée (classe is-surl) de la couleur choisie ;
	// tous les points du geste comptent (getCoalescedEvents : même un geste
	// rapide ne saute aucune lettre), et si la souris a sauté des lettres sur
	// la même ligne, celles entre les deux le sont aussi : le trait reste
	// continu. Le trait est tracé comme à la main : une ligne droite, une
	// autre qui monte un peu, une autre plus bancale (TRAITS), et chaque
	// lettre bouge d'un rien. Sur le post-it jaune, le jaune ne se verrait
	// pas : il y est remplacé par l'orange.
	var ARC_EN_CIEL = [[255, 230, 40], [255, 160, 50], [255, 95, 162], [80, 200, 255], [110, 240, 80]];   // la pointe du surligneur noir : jaune, orange, rose, bleu, vert
	var SANS_JAUNE  = ARC_EN_CIEL.slice(1);                 // sur le post-it jaune
	var ORANGE      = '255, 150, 40';                       // le jaune, sur le post-it jaune
	// Le trait de chaque ligne, à tour de rôle : le haut et le bas (en % de la
	// lettre), et la pente (en points de %, du début à la fin de la ligne)
	var TRAITS = [
		{ haut: 34, bas: 90, pente: 0 },                    // droit
		{ haut: 38, bas: 92, pente: -6 },                   // monte un peu
		{ haut: 32, bas: 88, pente: 0 },                    // droit, un peu plus haut
		{ haut: 36, bas: 94, pente: 4 },                    // descend un peu, plus épais
		{ haut: 30, bas: 86, pente: -3 }                    // bancal
	];
	var choix        = null;   // la couleur du surligneur choisi (« r, g, b » ou « arc-en-ciel ») ; null : rien ne se surligne
	var choixVersion = 0;      // change à chaque choix : les zones recalculent leurs couleurs

	// L'arc-en-ciel (couleurs) à la position f (0 : à gauche de la zone, 1 : à
	// droite) : le mélange des deux couleurs voisines, « r, g, b »
	function couleurArc(couleurs, f) {
		var p = Math.min(.999, Math.max(0, f)) * (couleurs.length - 1);
		var i = Math.floor(p);
		return couleurs[i].map(function (c, k) {
			return Math.round(c + (couleurs[i + 1][k] - c) * (p - i));
		}).join(', ');
	}

	function decouper(texte) {
		var noeuds = [];
		texte.childNodes.forEach(function (n) {
			if (n.nodeType === 3) {
				noeuds.push(n);
			}
		});
		noeuds.forEach(function (n) {
			var fragment = document.createDocumentFragment();
			Array.from(n.textContent).forEach(function (c) {
				var lettre = document.createElement('span');
				lettre.className = 'kp-surl';
				lettre.textContent = c;
				fragment.appendChild(lettre);
			});
			n.replaceWith(fragment);
		});
	}

	// Position d'un élément dans la zone (cote : 'offsetTop' ou
	// 'offsetLeft'), en remontant ses offsetParent
	function positionDansZone(el, zone, cote) {
		var v = 0;
		while (el && el !== zone) {
			v += el[cote];
			el = el.offsetParent;
		}
		return Math.round(v);
	}

	function surligneur(zone, selecteur) {
		var textes = zone.querySelectorAll(selecteur);
		if (!textes.length) {
			return;
		}
		textes.forEach(decouper);
		var lettres = Array.prototype.slice.call(zone.querySelectorAll('.kp-surl'));
		var surJaune = !!zone.closest('.kp-acc-postit');   // le post-it jaune
		var mesure  = -1;                      // la version du choix mesurée (-1 : à mesurer)
		var avant   = null;                    // la dernière lettre touchée
		var minuteur = 0;

		// Les lignes et les couleurs des lettres, recalculées à chaque entrée
		// (la mise en page a pu changer) et à chaque nouveau choix
		function mesurer() {
			var largeur  = zone.offsetWidth || 1;
			var hauteurs = [];
			lettres.forEach(function (l, i) {
				l.kpRang = i;
				l.kpHaut = positionDansZone(l, zone, 'offsetTop');
				l.kpX    = positionDansZone(l, zone, 'offsetLeft') / largeur;
				if (hauteurs.indexOf(l.kpHaut) < 0) {
					hauteurs.push(l.kpHaut);
				}
			});
			hauteurs.sort(function (a, b) { return a - b; });
			lettres.forEach(function (l, i) {
				var couleur = choix;
				if (choix === 'arc-en-ciel') {
					couleur = couleurArc(surJaune ? SANS_JAUNE : ARC_EN_CIEL, l.kpX);
				} else if (surJaune && choix === ARC_EN_CIEL[0].join(', ')) {
					couleur = ORANGE;
				}
				var trait   = TRAITS[hauteurs.indexOf(l.kpHaut) % TRAITS.length];
				var tremble = (i * 37 % 7 - 3) * .5;   // de -1,5 à +1,5 point, d'une lettre à l'autre
				var penche  = trait.pente * l.kpX;
				l.style.setProperty('--kp-surl-c', couleur);
				l.style.setProperty('--kp-surl-h', (trait.haut + penche + tremble) + '%');
				l.style.setProperty('--kp-surl-b', (trait.bas + penche - tremble * .6) + '%');
			});
			mesure = choixVersion;
		}

		function effacer() {
			lettres.forEach(function (l) {
				l.classList.remove('is-surl');
			});
			zone.classList.remove('is-efface');
			mesure = -1;
			avant = null;
		}

		// Une lettre sous un point du curseur : surlignée, avec celles de la
		// même ligne entre elle et la précédente (un geste rapide n'en saute
		// aucune)
		function toucher(lettre) {
			var de = lettre.kpRang;
			var a  = lettre.kpRang;
			if (avant && avant.kpHaut === lettre.kpHaut) {
				de = Math.min(avant.kpRang, lettre.kpRang);
				a  = Math.max(avant.kpRang, lettre.kpRang);
			}
			for (var i = de; i <= a; i++) {
				lettres[i].classList.add('is-surl');
			}
			avant = lettre;
		}

		// Tous les points du geste depuis le dernier événement
		// (getCoalescedEvents), chacun avec la lettre sous lui
		// (elementFromPoint) : rien n'est perdu quand la souris (ou le doigt)
		// va vite. Au doigt, un appui sur une lettre la surligne aussi, et le
		// doigt qui glisse sur la ligne surligne (la zone, kp-surl-zone, ne
		// laisse au navigateur que le défilement vertical : accueil.css)
		zone.classList.add('kp-surl-zone');
		var suivre = function (e) {
			if (!choix) {
				return;
			}
			var points = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
			if (!points.length) {
				points = [e];
			}
			points.forEach(function (p) {
				var sous = document.elementFromPoint(p.clientX, p.clientY);
				if (!sous || !sous.classList.contains('kp-surl') || !zone.contains(sous)) {
					avant = null;              // hors des lettres : le trait suivant repart d'ici
					return;
				}
				clearTimeout(minuteur);
				if (zone.classList.contains('is-efface')) {
					effacer();
				}
				if (mesure !== choixVersion) {
					mesurer();
				}
				toucher(sous);
			});
		};
		zone.addEventListener('pointermove', suivre);
		zone.addEventListener('pointerdown', function (e) {
			if (e.pointerType !== 'mouse') {
				suivre(e);
			}
		});
		zone.addEventListener('pointerleave', function () {
			avant = null;
			if (mesure < 0) {
				return;
			}
			zone.classList.add('is-efface');   // fondu (accueil.css), puis on vide
			minuteur = setTimeout(effacer, 900);
		});
	}

	document.querySelectorAll('.kp-acc-feuille .kp-acc-texte').forEach(function (texte) {
		surligneur(texte, '.kp-acc-texte__morceau');
	});
	document.querySelectorAll('.kp-acc-actu__contenu').forEach(function (contenu) {
		surligneur(contenu, '.kp-acc-actu__titre, .kp-acc-actu__texte');
	});

	document.querySelectorAll('.kp-acc-carrousel').forEach(function (carrousel) {
		var piste   = carrousel.querySelector('.kp-acc-piste');
		var fleches = carrousel.querySelectorAll('.kp-acc-fleche');
		var photos  = carrousel.querySelectorAll('[data-kp-photo]');
		if (!piste || !fleches.length || !piste.firstElementChild) {
			return;
		}
		var enAttente = false;
		var cible     = null;                 // rang visé par le dernier clic, tant que la piste y glisse
		var cle       = 'kp-carrousel-' + carrousel.dataset.kpCarrousel;   // sa mémoire de l'onglet
		var retenu    = null;                 // le dernier rang retenu

		// Les mesures de la piste : la largeur d'un élément plus l'écart entre
		// deux, le nombre d'éléments vus en entier (sans ses marges
		// intérieures) et le dernier rang de départ possible
		function mesures() {
			var style   = getComputedStyle(piste);
			var ecart   = parseFloat(style.columnGap) || 0;
			var largeur = piste.firstElementChild.offsetWidth + ecart;
			var visible = piste.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0);
			var parPage = Math.max(1, Math.floor((visible + ecart) / largeur));
			return { largeur: largeur, parPage: parPage, dernier: Math.max(0, piste.children.length - parPage) };
		}

		// Le rang affiché : le premier élément vu, d'après la position de la piste
		function rangAffiche(m) {
			return Math.min(m.dernier, Math.round(piste.scrollLeft / m.largeur));
		}

		// État selon le rang : la flèche du bout atteint est désactivée ;
		// ardoise : l'actualité affichée est marquée (is-affichee) et, sous
		// l'ardoise (téléphone), seule son image se voit (is-active). Quand on
		// change d'actualité (pas au chargement de la page : l'image est déjà
		// posée, elle ne bouge pas), la nouvelle et son image portent aussi
		// is-arrivee : l'image se pose sur le mur (accueil.css).
		function majEtat() {
			enAttente = false;
			var m    = mesures();
			var rang = cible !== null ? cible : rangAffiche(m);
			if (cible !== null && Math.abs(piste.scrollLeft - cible * m.largeur) < 2) {
				cible = null;                     // arrivée : la position fait foi de nouveau (doigt, pavé)
			}
			var arrive = retenu !== null && rang !== retenu;   // une autre actualité que la précédente, après le chargement
			if (rang !== retenu) {
				retenu = rang;
				retenir(cle, rang);               // repris au retour sur la page
			}
			fleches.forEach(function (fleche) {
				fleche.disabled = +fleche.dataset.sens < 0 ? rang <= 0 : rang >= m.dernier;
			});
			photos.forEach(function (photo, i) {
				photo.classList.toggle('is-active', i === rang);
				if (arrive) {
					photo.classList.toggle('is-arrivee', i === rang);
				}
			});
			if (photos.length) {
				Array.prototype.forEach.call(piste.children, function (actu, i) {
					actu.classList.toggle('is-affichee', i === rang);
					if (arrive) {
						actu.classList.toggle('is-arrivee', i === rang);   // son image se pose sur le mur (accueil.css)
					}
				});
			}
		}

		// Un clic : une page plus loin ou plus près, à partir du rang visé (un
		// clic pendant le glissement compte depuis là où on va, jamais depuis
		// une position à mi-chemin), sans dépasser les bouts ; la piste glisse
		// jusqu'au rang exact (position absolue)
		fleches.forEach(function (fleche) {
			fleche.addEventListener('click', function () {
				var m    = mesures();
				var base = cible !== null ? cible : rangAffiche(m);
				cible = Math.max(0, Math.min(m.dernier, base + +fleche.dataset.sens * m.parPage));
				piste.scrollTo({ left: cible * m.largeur });
				majEtat();
			});
		});

		// Au doigt ou au pavé, on reprend la main : le rang visé est oublié
		piste.addEventListener('pointerdown', function () { cible = null; });
		piste.addEventListener('wheel', function () { cible = null; }, { passive: true });

		piste.addEventListener('scroll', function () {
			if (!enAttente) {
				enAttente = true;
				requestAnimationFrame(majEtat);      // une seule mise à jour par image
			}
		}, { passive: true });
		window.addEventListener('resize', function () {
			cible = null;
			majEtat();
		});
		majEtat();                                // le rang repris (accueil.php) est retenu tel quel
	});

	// Les zones de la page (data-kp-zone, accueil.php : postit, wokps, actus) :
	// une zone est dans l'écran quand l'un de ses morceaux passe par la bande
	// du milieu (2 % au centre). Les flèches d'un carrousel (data-kp-zone-fleches :
	// le nom de sa zone) n'apparaissent que là : classe is-dans-zone (accueil.css).
	// Sans IntersectionObserver (vieux navigateur), elles restent toujours là.
	(function () {
		var morceaux  = document.querySelectorAll('[data-kp-zone]');
		var carrousels = document.querySelectorAll('[data-kp-zone-fleches]');
		if (!('IntersectionObserver' in window)) {
			carrousels.forEach(function (c) { c.classList.add('is-dans-zone'); });
			return;
		}
		var dedans = new Map();   // morceau → passe par la bande du milieu
		var observateur = new IntersectionObserver(function (entrees) {
			entrees.forEach(function (e) {
				dedans.set(e.target, e.isIntersecting);
			});
			carrousels.forEach(function (c) {
				var actif = false;
				dedans.forEach(function (oui, morceau) {
					if (oui && morceau.dataset.kpZone === c.dataset.kpZoneFleches) {
						actif = true;
					}
				});
				c.classList.toggle('is-dans-zone', actif);
			});
		}, { rootMargin: '-49% 0px -49% 0px' });
		morceaux.forEach(function (m) { observateur.observe(m); });
	})();

	// L'image à secret : retournée après 450 ms d'appui, remise au lâcher
	var APPUI_LONG = 450;   // ms
	document.querySelectorAll('[data-kp-secret]').forEach(function (photo) {
		var minuteur = 0;

		function retourner(oui) {
			photo.classList.toggle('is-retourne', oui);
			photo.setAttribute('aria-pressed', String(oui));
		}
		function lacher() {
			clearTimeout(minuteur);
			retourner(false);
		}

		photo.addEventListener('pointerdown', function (e) {
			if (e.button > 0) {
				return;                              // clic droit ou molette : rien
			}
			clearTimeout(minuteur);
			minuteur = setTimeout(function () {
				retourner(true);
			}, APPUI_LONG);
		});
		photo.addEventListener('pointerup', lacher);
		photo.addEventListener('pointercancel', lacher);   // le doigt part faire défiler la page
		photo.addEventListener('pointerleave', lacher);
		photo.addEventListener('contextmenu', function (e) {
			e.preventDefault();                      // pas de menu pendant l'appui long
		});
		photo.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				retourner(!photo.classList.contains('is-retourne'));
			}
		});
	});

	// Les ancres (menu du header, « Par ici » des post-it) : descente en
	// douceur jusqu'à la section. Une ancre vers une feuille du bloc de
	// post-it : la page descend jusqu'au bloc, puis la feuille passe dessus
	// (montrerFeuille, plus bas).
	var doux          = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var FERMETURE_MUR = 450;   // ms : fermeture de la collection MEG (meg.css, .45s)
	var DESCENTE      = 600;   // ms : le temps que la page arrive au bloc, avant d'arracher
	var montrerFeuille = null; // le bloc de post-it (plus bas) : amène une feuille dessus
	document.addEventListener('click', function (e) {
		var lien = e.target.closest && e.target.closest('a[href*="#"]');
		if (!lien || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
			return;
		}
		var url   = new URL(lien.href, location.href);
		var cible = url.pathname === location.pathname && url.hash.length > 1 ? document.getElementById(url.hash.slice(1)) : null;
		if (!cible) {
			return;                                  // autre page, ou ancre absente : le lien part tel quel
		}
		e.preventDefault();
		var feuille = cible.matches('[data-kp-feuille]') && montrerFeuille ? cible : null;
		var descendre = function () {
			if (!feuille) {
				cible.scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'start' });
				return;
			}
			cible.closest('[data-kp-bloc]').scrollIntoView({ behavior: doux ? 'smooth' : 'auto', block: 'center' });
			setTimeout(function () {
				montrerFeuille(feuille);
			}, doux ? DESCENTE : 0);
		};
		if (document.documentElement.classList.contains('kp-mur-actif')) {
			document.dispatchEvent(new CustomEvent('kp:fermer-mur'));   // la collection MEG ouverte remonte d'abord (meg.js)
			setTimeout(descendre, FERMETURE_MUR);
		} else {
			descendre();
		}
	});

	// « Un indice ? » (le post-it du rideau) : la page remonte tout en haut,
	// puis le signal « kp:indice » part (header.js : la jauge des vagues du
	// rideau se remplit aux couleurs des collections ; plus haut : le cadenas
	// est posé, ou gigote). Une fois la collection découverte (signal « kp:mur-decouvert »
	// de meg.js), l'indice ne sert plus : il s'efface pour de bon, balayé de
	// gauche à droite (is-gomme) ; ensuite, la classe kp-mur-decouvert sur
	// <html> le garde effacé (accueil.css), au rechargement compris.
	document.querySelectorAll('[data-kp-indice]').forEach(function (bouton) {
		document.addEventListener('kp:mur-decouvert', function () {
			bouton.classList.add('is-gomme');
		});
		bouton.addEventListener('click', function () {
			var enHaut = window.scrollY <= 0;
			window.scrollTo({ top: 0, behavior: doux ? 'smooth' : 'auto' });
			setTimeout(function () {
				document.dispatchEvent(new CustomEvent('kp:indice'));
			}, enHaut || !doux ? 0 : DESCENTE);
		});
	});

	// Le bloc de post-it
	var bloc = document.querySelector('[data-kp-bloc]');
	if (bloc) {
		var feuilles = Array.prototype.slice.call(bloc.querySelectorAll('[data-kp-feuille]'));
		var dessus   = Math.max(0, feuilles.findIndex(function (f) {   // rang de la feuille du dessus
			return f.classList.contains('is-dessus');                 // (reprise : accueil.php)
		}));
		var SAUT     = 160;                     // ms entre deux feuilles arrachées d'affilée (montrerFeuille)

		// Le premier geste du visiteur : le dessin du geste n'a plus lieu d'être
		var vu = function () {
			document.documentElement.classList.add('kp-bloc-vu');
			try {
				sessionStorage.setItem('kp-bloc', 'vu');
			} catch {
				// stockage bloqué : pas de mémoire, rien de cassé
			}
		};

		// Les agrafes du jaune : une fois retirées, elles ne reviennent plus,
		// même d'une visite à l'autre (localStorage « kp-agrafes » : combien,
		// dans l'ordre de la page ; data-kp-agrafes sur <html>, remis avant
		// l'affichage par accueil.php, cache celles déjà retirées, accueil.css)
		var agrafes  = Array.prototype.slice.call(bloc.querySelectorAll('[data-kp-agrafe]'));
		var retirees = parseInt(document.documentElement.getAttribute('data-kp-agrafes'), 10) || 0;
		var garderAgrafes = function () {
			document.documentElement.setAttribute('data-kp-agrafes', retirees);
			try {
				localStorage.setItem('kp-agrafes', retirees);
			} catch {
				// stockage bloqué : elles reviendront à la prochaine visite, rien de cassé
			}
		};
		// Retire la prochaine agrafe de la feuille, s'il en reste une (elle
		// saute et tombe : is-retiree)
		var retirerAgrafe = function (feuille) {
			var agrafe = agrafes[retirees];
			if (!agrafe || !feuille.contains(agrafe)) {
				return false;
			}
			vu();
			agrafe.classList.add('is-retiree');
			retirees++;
			garderAgrafes();
			return true;
		};

		// Le nom de la zone du coin : sur la dernière feuille, elle remet le bloc.
		// Appelé à chaque nouvelle feuille du dessus : elle est retenue aussi
		// (reprise au retour sur la page : accueil.php).
		var zone = bloc.querySelector('[data-kp-zone]');
		var nommerZone = function () {
			if (zone) {
				zone.setAttribute('aria-label', dessus === feuilles.length - 1 ? zone.dataset.remettre : zone.dataset.arracher);
			}
			retenir('kp-bloc-dessus', dessus);
			bloc.classList.add('is-calme');         // la nouvelle feuille du dessus ne se soulève qu'au prochain mouvement sur le coin
			if (dessus > 0) {
				document.documentElement.setAttribute('data-kp-dessus', dessus);   // les origamis des feuilles parties (accueil.css)
			} else {
				document.documentElement.removeAttribute('data-kp-dessus');
			}
		};

		// Les origamis posés sur la poutre (accueil.php) : celui d'une feuille qui
		// vient d'être arrachée part de la feuille, se plie en tournant en l'air
		// et vient se poser à sa place sur la poutre (is-arrive ; le trajet,
		// --kp-acc-depart-x et -y : du milieu de la feuille au milieu de
		// l'origami) ; un clic sur l'un d'eux remet sa feuille sur le bloc
		// (montrerFeuille, plus bas).
		var origamis = document.querySelectorAll('[data-kp-origami]');
		var boulette = bloc.querySelector('[data-kp-boulette]');
		var plier = function (rang) {
			origamis.forEach(function (o) {
				if (+o.dataset.kpOrigami === rang) {
					o.classList.remove('is-arrive');
					var a = feuilles[rang].getBoundingClientRect();   // la feuille, encore à sa place sur le bloc
					var b = o.getBoundingClientRect();                // l'origami, à sa place sur la poutre
					o.style.setProperty('--kp-acc-depart-x', Math.round(a.left + a.width / 2 - (b.left + b.width / 2)) + 'px');
					o.style.setProperty('--kp-acc-depart-y', Math.round(a.top + a.height / 2 - (b.top + b.height / 2)) + 'px');
					void o.offsetWidth;                  // l'animation repart à chaque feuille arrachée
					o.classList.add('is-arrive');
				}
			});
		};

		// Les feuilles qui reviennent (rangs de..a-1) : leurs origamis posés
		// filent au milieu du bloc, gardent un instant leur forme, se froissent
		// ensemble en une boulette aux couleurs de chacun ([data-kp-boulette]),
		// qui éclate ; alors seulement les feuilles retombent à leur place.
		// Rend l'attente des feuilles, en secondes (0 : pas d'origami posé, ou
		// mouvements réduits demandés).
		var VOYAGE  = 900;                      // ms : jusqu'au milieu, la pause, le froissage
		var ECLAT   = 800;                      // ms : la boulette se forme, roule, éclate
		var rassembler = function (de, a) {
			var partants = Array.prototype.filter.call(origamis, function (o) {
				var r = +o.dataset.kpOrigami;
				return r >= de && r < a && getComputedStyle(o).display !== 'none';
			});
			if (!partants.length || !doux || !boulette) {
				return 0;
			}
			var cadre  = bloc.getBoundingClientRect();
			var milieu = { x: cadre.left + cadre.width / 2, y: cadre.top + cadre.height / 2 };
			var couleurs = [];
			partants.forEach(function (o, n) {
				var r  = o.getBoundingClientRect();
				var dx = milieu.x - (r.left + r.width / 2) + (n - (partants.length - 1) / 2) * r.width * .8;   // côte à côte
				var dy = milieu.y - (r.top + r.height / 2);
				couleurs.push(getComputedStyle(o).getPropertyValue('--kp-acc-origami-face'));
				o.classList.remove('is-arrive');
				o.classList.add('is-deplie');           // reste montré le temps du voyage (accueil.css)
				o.animate([
					{ transform: 'none', opacity: 1 },
					{ transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(1.4)', opacity: 1, offset: .5 },
					{ transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(1.4)', opacity: 1, offset: .72 },
					{ transform: 'translate(' + (dx - (n - (partants.length - 1) / 2) * r.width * .8) + 'px, ' + dy + 'px) scale(.3) rotate(220deg)', opacity: 0 }
				], { duration: VOYAGE, easing: 'cubic-bezier(.5, 0, .3, 1)' }).onfinish = function () {
					o.classList.remove('is-deplie');
				};
			});
			boulette.style.setProperty('--kp-acc-boulette-a', couleurs[0]);
			boulette.style.setProperty('--kp-acc-boulette-b', couleurs[couleurs.length - 1]);
			boulette.classList.add('is-active');
			boulette.animate([
				{ transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 1 },
				{ transform: 'translate(-50%, -50%) scale(1.1) rotate(200deg)', opacity: 1, offset: .35 },
				{ transform: 'translate(-50%, -50%) scale(.92) rotate(250deg)', opacity: 1, offset: .5 },
				{ transform: 'translate(-50%, -50%) scale(1) rotate(270deg)', opacity: 1, offset: .62 },
				{ transform: 'translate(-50%, -50%) scale(3.4) rotate(320deg)', opacity: 0 }
			], { duration: ECLAT, delay: VOYAGE * .72, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () {
				boulette.classList.remove('is-active');
			};
			return (VOYAGE * .72 + ECLAT * .62) / 1000;   // les feuilles retombent quand elle éclate
		};

		origamis.forEach(function (o) {
			o.addEventListener('animationend', function (e) {
				if (e.animationName === 'kp-acc-origami-arrive') {
					o.classList.remove('is-arrive');
				}
			});
			o.addEventListener('click', function () {
				var feuille = feuilles[+o.dataset.kpOrigami];
				if (feuille && montrerFeuille) {
					montrerFeuille(feuille);
				}
			});
		});

		var arracher = function () {
			var feuille = feuilles[dessus];
			if (!feuille || feuille.classList.contains('is-arrachee') || retirerAgrafe(feuille)) {
				return;                                // encore agrafée : on retire d'abord une agrafe
			}
			if (dessus === feuilles.length - 1) {
				// La dernière est collée au mur, elle ne s'arrache pas : son coin
				// remet les autres (leurs origamis se déplient, montrerFeuille)
				if (dessus > 0) {
					montrerFeuille(feuilles[0]);
				}
				return;
			}
			vu();
			feuille.classList.remove('is-dessus', 'is-revient');
			feuille.classList.add('is-arrachee');
			dessus++;
			feuilles[dessus].classList.add('is-dessus');
			nommerZone();
			plier(dessus - 1);                         // elle se plie en origami sur la poutre
		};

		if (zone) {
			var departY = null;
			var glisse  = false;                  // arrachée au doigt : le clic qui suit ne compte pas
			zone.addEventListener('click', function () {
				if (glisse) {
					glisse = false;
					return;
				}
				arracher();
			});
			zone.addEventListener('pointerdown', function (e) {
				glisse  = false;
				departY = e.pointerType === 'mouse' ? null : e.clientY;
			});
			zone.addEventListener('pointermove', function (e) {
				if (!bloc.querySelector('.is-revient')) {
					bloc.classList.remove('is-calme');    // le pointeur bouge sur le coin, les feuilles sont posées : il peut se soulever
				}
				if (departY !== null && departY - e.clientY > 30) {
					departY = null;
					glisse  = true;
					arracher();
				}
			});
			zone.addEventListener('pointerup', function () { departY = null; });
			zone.addEventListener('pointercancel', function () { departY = null; });
		}
		// Une feuille encore agrafée : un clic n'importe où dessus retire une
		// agrafe (sans viser le coin, qui le fait aussi ; ni le cadenas)
		feuilles.forEach(function (feuille) {
			feuille.addEventListener('click', function (e) {
				if (feuille.classList.contains('is-dessus') && !e.target.closest('button, a')) {
					retirerAgrafe(feuille);
				}
			});
		});

		// Amène une feuille dessus (lien du menu, origami) : si elle est
		// dessous, les feuilles au-dessus d'elle s'envolent vite l'une après
		// l'autre, agrafes comprises (retirées pour de bon) ; si elle a déjà été
		// arrachée, elle retombe avec celles qui la suivent
		montrerFeuille = function (feuille) {
			var rang = feuilles.indexOf(feuille);
			if (rang < 0 || rang === dessus || dessus >= feuilles.length) {
				return;                                // déjà dessus, ou le bloc est en train de revenir
			}
			vu();
			if (rang > dessus) {
				var suivante = function () {
					var f = feuilles[dessus];
					while (retirerAgrafe(f)) {
						// ses agrafes partent avec elle, une à une
					}
					f.classList.remove('is-dessus', 'is-revient');
					f.classList.add('is-arrachee');
					dessus++;
					feuilles[dessus].classList.add('is-dessus');
					nommerZone();
					plier(dessus - 1);
					if (dessus < rang) {
						setTimeout(suivante, SAUT);
					}
				};
				suivante();
				return;
			}
			feuilles[dessus].classList.remove('is-dessus');
			var attente = rassembler(rang, dessus) + 's';   // leurs origamis se froissent et éclatent d'abord
			for (var i = rang; i < dessus; i++) {
				feuilles[i].classList.remove('is-arrachee', 'is-partie');
				feuilles[i].style.setProperty('--kp-acc-ordre', dessus - 1 - i);   // celle du dessous d'abord
				feuilles[i].style.setProperty('--kp-acc-attente', attente);
				feuilles[i].classList.add('is-revient');
			}
			dessus = rang;
			feuilles[rang].classList.add('is-dessus');
			nommerZone();
		};

		bloc.addEventListener('animationend', function (e) {
			if (e.animationName === 'kp-acc-revient') {
				e.target.classList.remove('is-revient');
			}
		});
		nommerZone();                           // la zone du coin suit la feuille reprise
	}

	// L'avion en papier ([data-kp-avion], sur l'angle du cadre de l'ardoise) : au
	// clic, la feuille des matières ([data-kp-matieres]) se déplie par-dessus
	// la page (is-deplie, accueil.css) ; un clic à côté de la feuille, son
	// bouton « Replier » ou Échap la replient en avion, lancé vers le bas
	// (is-replie), puis elle se cache et l'avion revient sur son angle.
	// Dedans, des pages ([data-kp-page]), une à la fois, la première à chaque
	// dépliage : les deux flèches du pied ([data-kp-tourner], -1 ou 1), les
	// flèches du clavier ou un glissé du doigt les tournent ; chaque flèche
	// porte le nom court (data-kp-onglet) de la page où elle mène, et se cache
	// au bout. La page arrive en glissant du côté de la flèche (is-tournee,
	// --kp-acc-sens, accueil.css).
	var avion    = document.querySelector('[data-kp-avion]');
	var matieres = document.querySelector('[data-kp-matieres]');
	if (avion && matieres) {
		var REPLIAGE = 1100;                        // ms : repliage et lancer vers le bas (accueil.css)
		var GLISSE   = 40;                          // px : un glissé du doigt plus long tourne la page
		var pages    = matieres.querySelectorAll('[data-kp-page]');
		var tourners = matieres.querySelectorAll('[data-kp-tourner]');
		var page     = 0;
		var montrerPage = function (rang, sens) {
			pages[page].hidden = true;
			pages[page].classList.remove('is-tournee');
			page = rang;
			pages[page].hidden = false;
			if (sens) {
				pages[page].style.setProperty('--kp-acc-sens', sens);
				void pages[page].offsetWidth;       // l'animation repart à chaque page tournée
				pages[page].classList.add('is-tournee');
			}
			tourners.forEach(function (bouton) {
				var cible = pages[page + Number(bouton.dataset.kpTourner)];
				bouton.hidden = !cible;
				if (cible) {
					bouton.querySelector('[data-kp-onglet-cible]').textContent = cible.dataset.kpOnglet;
				}
			});
		};
		var tourner = function (sens) {
			if (pages[page + sens]) {
				montrerPage(page + sens, sens);
			}
		};
		tourners.forEach(function (bouton) {
			bouton.addEventListener('click', function () {
				tourner(Number(bouton.dataset.kpTourner));
			});
		});
		var departDoigt = null;
		matieres.addEventListener('touchstart', function (e) {
			departDoigt = e.touches.length === 1 ? e.touches[0].clientX : null;
		}, { passive: true });
		matieres.addEventListener('touchend', function (e) {
			if (departDoigt !== null) {
				var ecart = e.changedTouches[0].clientX - departDoigt;
				if (Math.abs(ecart) > GLISSE) {
					tourner(ecart < 0 ? 1 : -1);     // vers la gauche : la page d'après
				}
				departDoigt = null;
			}
		});
		montrerPage(0, 0);
		var deplier = function (e) {
			montrerPage(0, 0);                       // chaque dépliage repart de la première page
			matieres.hidden = false;
			matieres.classList.remove('is-replie');
			matieres.classList.add('is-deplie');
			avion.setAttribute('aria-expanded', 'true');
			if (e.detail === 0) {
				matieres.querySelector('[data-kp-replier]').focus({ preventScroll: true });   // ouvert au clavier : le focus suit
			}
		};
		var replier = function () {
			if (matieres.hidden || matieres.classList.contains('is-replie')) {
				return;
			}
			matieres.classList.remove('is-deplie');
			matieres.classList.add('is-replie');
			setTimeout(function () {
				var avaitFocus = matieres.contains(document.activeElement);
				matieres.hidden = true;
				matieres.classList.remove('is-replie');
				avion.setAttribute('aria-expanded', 'false');
				if (avaitFocus) {
					avion.focus({ preventScroll: true });   // le focus revient à l'avion
				}
			}, doux ? REPLIAGE : 0);
		};
		avion.addEventListener('click', deplier);
		matieres.querySelector('[data-kp-replier]').addEventListener('click', replier);
		matieres.addEventListener('click', function (e) {
			if (e.target === matieres) {
				replier();                           // clic sur le voile, à côté de la feuille
			}
		});
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				replier();
			} else if (!matieres.hidden && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
				tourner(e.key === 'ArrowRight' ? 1 : -1);
			}
		});
	}

	// La trousse ([data-kp-trousse]) et le surligneur de la plaque
	// ([data-kp-surligneur]) : voir le haut du fichier.
	var trousse      = document.querySelector('[data-kp-trousse]');
	var feutrePlaque = document.querySelector('[data-kp-surligneur]');   // le surligneur posé sur la plaque
	var saisir       = document.querySelector('[data-kp-saisir]');
	if (trousse && feutrePlaque) {
		var SOULEVEMENT = 250;   // ms : le capuchon se soulève, avant que la trousse s'ouvre (accueil.css)
		var FERMETURE   = 1400;  // ms : l'ouverture à l'envers, la trousse s'efface (accueil.css)
		var CLE         = 'kp-surligneur';

		var ecrire = function () {
			if (saisir) {
				saisir.classList.add('is-ecrit');   // « Unique et multiple » s'écrit, et reste
			}
		};

		// La pointe teintée (accueil.css) : celle du surligneur de la trousse
		// (el : la trousse) ou de la plaque, d'une couleur « r, g, b »
		// (--kp-acc-pointe, is-teinte) ; « arc-en-ciel » ou null : la pointe
		// d'origine, toutes ses couleurs
		var teinter = function (el, couleur) {
			if (couleur && couleur !== 'arc-en-ciel') {
				el.style.setProperty('--kp-acc-pointe', 'rgb(' + couleur + ')');
				el.classList.add('is-teinte');
			} else {
				el.classList.remove('is-teinte');
			}
		};
		// Le choix : la couleur des textes surlignés et des pointes, retenu dans
		// l'onglet
		var choisir = function (bouton) {
			choix = bouton.getAttribute('data-kp-couleur');
			choixVersion++;
			document.documentElement.classList.add('kp-surligneur-choisi');   // au doigt aussi, les textes se surlignent (accueil.css)
			teinter(trousse, choix);
			teinter(feutrePlaque, choix);
			trousse.querySelectorAll('[data-kp-feutre]').forEach(function (b) {
				b.setAttribute('aria-pressed', b === bouton ? 'true' : 'false');
			});
			try {
				sessionStorage.setItem(CLE, bouton.getAttribute('data-kp-feutre'));
			} catch {}
		};
		// Le surligneur de la plaque, ouvert pour de bon (capuchon ôté)
		var deboucher = function () {
			feutrePlaque.classList.remove('is-entrouvert');
			feutrePlaque.classList.add('is-ouvert');
			feutrePlaque.setAttribute('aria-label', feutrePlaque.getAttribute('data-kp-rouvrir'));
		};

		var montrer = function (auClavier) {
			trousse.hidden = false;
			trousse.classList.remove('is-ferme');
			trousse.classList.add('is-ouvre');
			feutrePlaque.setAttribute('aria-expanded', 'true');
			if (auClavier) {
				trousse.querySelector('[data-kp-feutre]').focus({ preventScroll: true });   // ouverte au clavier : le focus suit
			}
		};
		// Pas encore de surligneur choisi : le capuchon se soulève d'abord ;
		// déjà choisi (ouvert) : la trousse s'ouvre tout de suite
		var ouvrir = function (e) {
			ecrire();
			if (!trousse.hidden || feutrePlaque.classList.contains('is-entrouvert')) {
				return;                              // déjà en train de s'ouvrir
			}
			var auClavier = e.detail === 0;
			if (feutrePlaque.classList.contains('is-ouvert')) {
				montrer(auClavier);
				return;
			}
			feutrePlaque.classList.add('is-anime', 'is-entrouvert');
			setTimeout(function () {
				montrer(auClavier);
			}, doux ? SOULEVEMENT : 0);
		};
		// La trousse se referme (is-ferme), puis se cache. Pendant ce temps,
		// derrière : avec un choix, le surligneur de la plaque finit d'ôter son
		// capuchon ; sans, il le remet (s'il n'était pas déjà ouvert) ; la
		// trousse partie, on le voit déjà dans sa position finale
		var fermer = function (bouton) {
			if (trousse.hidden || !trousse.classList.contains('is-ouvre')) {
				return;                              // déjà en train de se fermer
			}
			if (bouton) {
				choisir(bouton);
				deboucher();
			} else {
				feutrePlaque.classList.remove('is-entrouvert');   // le capuchon se remet
			}
			// Les mêmes animations, à l'envers : celles de l'ouverture sont
			// d'abord retirées (un calcul de la page entre les deux), sinon le
			// navigateur les garderait, déjà finies, au lieu de les relancer
			trousse.classList.remove('is-ouvre');
			void trousse.offsetWidth;
			trousse.classList.add('is-ferme');
			setTimeout(function () {
				var avaitFocus = trousse.contains(document.activeElement);
				trousse.hidden = true;
				trousse.classList.remove('is-ferme');
				feutrePlaque.setAttribute('aria-expanded', 'false');
				if (avaitFocus) {
					feutrePlaque.focus({ preventScroll: true });   // le focus revient sur la plaque
				}
			}, doux ? FERMETURE : 0);
		};

		feutrePlaque.addEventListener('pointerenter', ecrire);
		feutrePlaque.addEventListener('focus', ecrire);
		feutrePlaque.addEventListener('click', ouvrir);
		if (saisir) {
			saisir.addEventListener('click', ouvrir);
		}
		// Au survol (ou au focus) d'une couleur, la pointe du surligneur de la
		// trousse la prend ; ensuite, elle reprend celle du choix
		var survoler = function () {
			teinter(trousse, this.getAttribute('data-kp-couleur'));
		};
		var quitter = function () {
			teinter(trousse, choix);
		};
		trousse.querySelectorAll('[data-kp-feutre]').forEach(function (bouton) {
			bouton.addEventListener('click', function () {
				fermer(bouton);
			});
			bouton.addEventListener('pointerenter', survoler);
			bouton.addEventListener('focus', survoler);
			bouton.addEventListener('pointerleave', quitter);
			bouton.addEventListener('blur', quitter);
		});
		trousse.querySelector('[data-kp-trousse-refermer]').addEventListener('click', function () {
			fermer(null);
		});
		// Un clic ailleurs que sur un bouton, la carte ou le mot déplié (le
		// voile, la toile, le cuir, la doublure) : la trousse se referme sans
		// choisir
		trousse.addEventListener('click', function (e) {
			if (!e.target.closest('button, [data-kp-carte], [data-kp-mot]')) {
				fermer(null);
			}
		});

		// Le cygne en origami ([data-kp-cygne]) : un clic le déplie en feuille
		// qui glisse dans la poche, où le mot à STABILO apparaît (is-ouvert ;
		// [data-kp-mot], is-deplie) ; un autre (sur la feuille, ou au clavier
		// sur le cygne) le replie (is-replie). L'animation précédente est
		// d'abord retirée, sinon le navigateur ne relancerait pas la même
		var cygne = trousse.querySelector('[data-kp-cygne]');
		var mot   = trousse.querySelector('[data-kp-mot]');
		if (cygne && mot) {
			// Le trajet de la feuille du cygne (son carré de départ, ::after :
			// 50 % de sa largeur, à 25 % du bord gauche et 10 % du haut) jusqu'au
			// milieu de la feuille du mot, et son grandissement jusqu'au carré
			// de la hauteur de celle-ci ; ce carré, en largeur, sur la feuille
			// du mot (accueil.css)
			var mesurerVol = function () {
				var cote = cygne.offsetWidth * .5;
				var x    = cygne.offsetLeft + cygne.offsetWidth * .5;
				var y    = cygne.offsetTop + cygne.offsetHeight * .1 + cote / 2;
				cygne.style.setProperty('--kp-acc-vol-x', (mot.offsetLeft + mot.offsetWidth / 2 - x).toFixed(1) + 'px');
				cygne.style.setProperty('--kp-acc-vol-y', (mot.offsetTop + mot.offsetHeight / 2 - y).toFixed(1) + 'px');
				cygne.style.setProperty('--kp-acc-vol-s', (mot.offsetHeight / cote).toFixed(3));
				mot.style.setProperty('--kp-acc-mot-carre', ((mot.offsetWidth - mot.offsetHeight) / 2 / mot.offsetWidth * 100).toFixed(2) + '%');
			};
			var deplierMot = function () {
				var ouvert = !mot.classList.contains('is-deplie');
				mesurerVol();
				cygne.classList.remove('is-ouvert', 'is-replie');
				void cygne.offsetWidth;
				cygne.classList.add(ouvert ? 'is-ouvert' : 'is-replie');
				mot.classList.toggle('is-deplie', ouvert);
				cygne.setAttribute('aria-expanded', String(ouvert));
			};
			cygne.addEventListener('click', deplierMot);
			mot.addEventListener('click', deplierMot);
		}

		// La carte ([data-kp-carte]) : rangée pliée au départ (is-pliee
		// is-posee, accueil.php) ; un clic (ou Entrée, Espace) la déplie
		// (is-depliee), un autre la replie en origami dans la poche (is-pliee) ;
		// l'animation précédente est d'abord retirée, sinon le navigateur ne
		// relancerait pas la même
		var carte = trousse.querySelector('[data-kp-carte]');
		if (carte) {
			var basculerCarte = function () {   // son propre nom : « plier » est celui des origamis de la poutre, dans la même fonction
				var pliee = carte.classList.contains('is-pliee');
				carte.classList.remove('is-pliee', 'is-depliee', 'is-posee');
				void carte.offsetWidth;
				carte.classList.add(pliee ? 'is-depliee' : 'is-pliee');
				carte.setAttribute('aria-expanded', pliee ? 'true' : 'false');
			};
			carte.addEventListener('click', basculerCarte);
			carte.addEventListener('keydown', function (e) {
				if (e.key === 'Enter' || e.key === ' ') {
					e.preventDefault();
					basculerCarte();
				}
			});
		}
		document.addEventListener('keydown', function (e) {
			if (e.key === 'Escape') {
				fermer(null);
			}
		});

		// Un surligneur déjà choisi dans l'onglet : repris tel quel, sans
		// animation (le texte déjà écrit, le surligneur de la plaque ouvert)
		var garde = null;
		try {
			garde = sessionStorage.getItem(CLE);
		} catch {}
		var repris = garde && /^[a-z-]+$/.test(garde) && trousse.querySelector('[data-kp-feutre="' + garde + '"]');
		if (repris) {
			choisir(repris);
			deboucher();
			if (saisir) {
				saisir.classList.add('is-ecrit', 'is-pose');
			}
		}
	}
})();

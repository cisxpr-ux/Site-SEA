/**
 * WoKp — Module page : comportements de toutes les pages (chargé en fin de
 * page).
 *
 * 1. Rien ne s'attrape à la souris (images, liens, texte) : pas de fantôme
 *    qui suit le curseur. Complète page.css, pour Firefox qui ignore
 *    -webkit-user-drag. Les champs où l'on écrit ne sont pas concernés.
 *
 * 2. Retour au même endroit. En actualisant (ou en revenant avec
 *    « Précédent »), on retrouve ce qu'on regardait. Le navigateur ne remet
 *    pas lui-même la position (history.scrollRestoration « manual ») : il la
 *    remettrait au pixel près avant que la page ait sa taille finale
 *    (polices, images), et le contenu sauterait. À la place :
 *    - en quittant la page, on retient le dernier repère (header, section,
 *      footer) passé au-dessus du haut de l'écran, et de combien il dépasse
 *      (sessionStorage « kp-defilement: » + l'adresse) ;
 *    - au retour, on le remet là, puis encore à chaque changement de taille
 *      de la page, au chargement complet et une fois les polices prêtes,
 *      pendant DUREE ms ou jusqu'à ce que le visiteur fasse défiler lui-même.
 *    Dans tous les cas, la page se montre ensuite (kp-reprise retirée, voir
 *    page.php).
 *
 * 3. Zoom du navigateur borné sur ordinateur, de 90 % à 150 % : au-delà,
 *    Ctrl (Cmd sur Mac) + molette et Ctrl + / - n'ont plus d'effet. Le zoom
 *    est estimé par outerWidth / innerWidth (inconnu : pas de borne).
 *    L'écouteur de la molette qui peut bloquer le zoom n'est branché que
 *    pendant que Ctrl (ou Cmd) est enfoncé : le reste du temps, aucun
 *    écouteur de la page ne retient la molette, et le navigateur fait
 *    défiler sans attendre le script (le défilement reste fluide au pavé
 *    tactile). Le pincement du pavé, sans touche enfoncée, et le zoom du
 *    menu du navigateur ne sont donc pas bornés.
 */
( function () {
	'use strict';

	var racine = document.documentElement;

	// 1. Rien ne s'attrape à la souris
	document.addEventListener( 'dragstart', function ( e ) {
		if ( ! e.target.closest || ! e.target.closest( 'input, textarea, [contenteditable]' ) ) {
			e.preventDefault();
		}
	} );

	// 2. Retour au même endroit
	var CLE     = 'kp-defilement:' + location.pathname;
	var DUREE   = 4000;                                    // ms : au-delà, la page a sa taille, on ne la touche plus
	var REPERES = 'header, section, footer';
	var GESTES  = [ 'wheel', 'touchstart', 'keydown', 'pointerdown' ];   // le visiteur reprend la main

	history.scrollRestoration = 'manual';

	window.addEventListener( 'pagehide', function () {
		var reperes = document.querySelectorAll( REPERES );
		var rang    = -1;
		for ( var i = 0; i < reperes.length; i++ ) {
			if ( reperes[ i ].getBoundingClientRect().top <= 0 ) {
				rang = i;
			}
		}
		try {
			if ( rang < 0 || window.scrollY <= 0 ) {
				sessionStorage.removeItem( CLE );
			} else {
				sessionStorage.setItem( CLE, JSON.stringify( {
					rang: rang,
					depasse: -reperes[ rang ].getBoundingClientRect().top
				} ) );
			}
		} catch {
			// stockage bloqué : la page repartira en haut
		}
	} );

	var retrouver = function () {
		var nav   = performance.getEntriesByType( 'navigation' )[ 0 ];
		var garde = null;
		try {
			garde = JSON.parse( sessionStorage.getItem( CLE ) );
		} catch {}
		if ( ! garde || ! nav || ( nav.type !== 'reload' && nav.type !== 'back_forward' ) ) {
			return;
		}

		var debut   = performance.now();
		var observe = null;
		var actif   = true;

		var remettre = function () {
			var repere = document.querySelectorAll( REPERES )[ garde.rang ];
			if ( actif && repere ) {
				window.scrollTo( { top: repere.getBoundingClientRect().top + window.scrollY + garde.depasse, behavior: 'instant' } );
			}
		};
		var lacher = function () {
			actif = false;
			if ( observe ) {
				observe.disconnect();
			}
			GESTES.forEach( function ( type ) {
				window.removeEventListener( type, lacher, true );
			} );
		};

		GESTES.forEach( function ( type ) {
			window.addEventListener( type, lacher, { capture: true, passive: true } );
		} );
		remettre();
		if ( window.ResizeObserver ) {
			observe = new ResizeObserver( function () {
				if ( performance.now() - debut > DUREE ) {
					lacher();
				} else {
					remettre();
				}
			} );
			observe.observe( document.body );
		}
		window.addEventListener( 'load', remettre );
		if ( document.fonts && document.fonts.ready ) {
			document.fonts.ready.then( remettre );
		}
		setTimeout( lacher, DUREE );
	};

	retrouver();
	racine.classList.remove( 'kp-reprise' );                // la page se montre, au bon endroit (ou en haut)

	// 3. Zoom borné
	var ZOOM_MIN = 0.95;                                     // estimé sous ce seuil : déjà à 90 %, on ne dézoome plus
	var ZOOM_MAX = 1.4;                                      // estimé au-dessus : déjà à 150 %, on ne zoome plus

	var bloque = function ( agrandit ) {
		if ( ! window.outerWidth || ! window.innerWidth ) {
			return false;                                    // taille de la fenêtre inconnue : pas de borne
		}
		var zoom = window.outerWidth / window.innerWidth;
		return agrandit ? zoom > ZOOM_MAX : zoom < ZOOM_MIN;
	};

	var zoomMolette = function ( e ) {
		if ( ( e.ctrlKey || e.metaKey ) && e.deltaY !== 0 && bloque( e.deltaY < 0 ) ) {
			e.preventDefault();                              // Ctrl (Cmd) + molette
		}
	};
	var lacherZoom = function () {
		window.removeEventListener( 'wheel', zoomMolette );
	};

	window.addEventListener( 'keyup', function ( e ) {
		if ( e.key === 'Control' || e.key === 'Meta' ) {
			lacherZoom();                                    // la touche relâchée : la molette redevient libre
		}
	} );
	window.addEventListener( 'blur', lacherZoom );          // la fenêtre perd la main touche enfoncée : son relâché n'arrivera pas

	window.addEventListener( 'keydown', function ( e ) {
		if ( ! e.ctrlKey && ! e.metaKey ) {
			return;
		}
		window.addEventListener( 'wheel', zoomMolette, { passive: false } );   // Ctrl (Cmd) enfoncé : la molette peut zoomer, on la borne (un seul branchement, même touche répétée)
		var agrandit = e.key === '+' || e.key === '=' || e.code === 'NumpadAdd';
		var reduit   = e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract';
		if ( ( agrandit || reduit ) && bloque( agrandit ) ) {
			e.preventDefault();
		}
	} );
}() );

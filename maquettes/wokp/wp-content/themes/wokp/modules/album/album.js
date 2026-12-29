/**
 * WoKp — Module album : tourner les planches, coller et décoller les
 * vignettes, compter. Ce qui est collé est gardé dans le navigateur
 * (localStorage, « wokp-album » : la liste des clés).
 */
( () => {
	'use strict';

	const album = document.querySelector( '.kp-album' );
	if ( ! album ) {
		return;
	}
	const livre = album.querySelector( '.kp-album__livre' );
	const planches = [ ...livre.querySelectorAll( '.kp-planche' ) ];
	const onglets = [ ...album.querySelectorAll( '[data-planche]' ) ];
	const places = [ ...livre.querySelectorAll( '[data-vignette]' ) ];

	/** Ce qui est collé ; vide si le navigateur ne garde rien. */
	const lire = () => {
		try {
			const liste = JSON.parse( localStorage.getItem( 'wokp-album' ) );
			return new Set( Array.isArray( liste ) ? liste : [] );
		} catch {
			return new Set();
		}
	};
	const collees = lire();

	const garder = () => {
		try {
			localStorage.setItem( 'wokp-album', JSON.stringify( [ ...collees ] ) );
		} catch {}                                                 // navigation privée ou mémoire pleine : l'album marche jusqu'à la fermeture
	};

	/** Les vignettes à leur place, et les comptes. */
	const poser = () => {
		places.forEach( ( p ) => p.setAttribute( 'aria-pressed', collees.has( p.dataset.vignette ) ) );
		planches.forEach( ( p ) => {
			const la = p.querySelectorAll( '[aria-pressed="true"]' ).length;
			p.querySelector( '[data-compte]' ).textContent = la;
			p.classList.toggle( 'est-pleine', la === p.querySelectorAll( '[data-vignette]' ).length );
		} );
		album.querySelector( '.kp-album__total [data-compte]' ).textContent = livre.querySelectorAll( '[aria-pressed="true"]' ).length;
	};

	/* Tourner : une ou deux planches à la fois, selon la place (--pages, album.css). */
	let rang = 0;
	let pages = 0;
	const parPage = () => Number( getComputedStyle( livre ).getPropertyValue( '--pages' ) );
	const ouvrir = ( cible, sens ) => {
		const debut = cible - cible % pages;
		rang = cible;
		planches.forEach( ( p, i ) => {
			const la = i >= debut && i < debut + pages;
			p.classList.toggle( 'est-la', la );
			p.classList.toggle( 'arrive-droite', la && sens > 0 && i === debut + pages - 1 );
			p.classList.toggle( 'arrive-gauche', la && sens < 0 && i === debut );
			onglets[ i ].toggleAttribute( 'aria-current', la );
			if ( la ) {
				onglets[ i ].setAttribute( 'aria-current', 'true' );
			}
		} );
	};
	const tourner = ( sens ) => ouvrir( ( rang - rang % pages + sens * pages + planches.length ) % planches.length, sens );

	album.addEventListener( 'click', ( e ) => {
		const fleche = e.target.closest( '[data-tourner]' );
		const onglet = e.target.closest( '[data-planche]' );
		const place = e.target.closest( '[data-vignette]' );
		if ( fleche ) {
			tourner( Number( fleche.dataset.tourner ) );
		} else if ( onglet ) {
			const cible = Number( onglet.dataset.planche );
			ouvrir( cible, planches[ cible ].classList.contains( 'est-la' ) ? 0 : cible - rang );
		} else if ( place ) {
			const cle = place.dataset.vignette;
			const colle = ! collees.has( cle );
			collees[ colle ? 'add' : 'delete' ]( cle );
			place.classList.toggle( 'vient-coller', colle );
			poser();
			garder();
		}
	} );

	/* Au doigt : un glissé tourne la page. */
	let x = 0;
	let y = 0;
	livre.addEventListener( 'touchstart', ( e ) => { ( { clientX: x, clientY: y } = e.touches[ 0 ] ); }, { passive: true } );
	livre.addEventListener( 'touchend', ( e ) => {
		const { clientX, clientY } = e.changedTouches[ 0 ];
		if ( Math.abs( clientX - x ) > 50 && Math.abs( clientX - x ) > 2 * Math.abs( clientY - y ) ) {
			tourner( clientX < x ? 1 : -1 );
		}
	} );

	new ResizeObserver( () => {
		if ( pages !== parPage() ) {
			pages = parPage();
			ouvrir( rang, 0 );
		}
	} ).observe( album );
	pages = parPage();
	ouvrir( 0, 0 );
	poser();
} )();

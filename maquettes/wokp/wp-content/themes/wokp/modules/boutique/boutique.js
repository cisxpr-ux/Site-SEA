/**
 * WoKp — Module boutique : le format et le tri sans recharger, quand tous
 * les produits sont sur la page (data-tout). L'adresse suit, pour garder le
 * réglage au retour. Sinon les plaques sont des liens ordinaires.
 * Sur un téléphone, chaque rangée s'ouvre sur sa plaque choisie.
 * Une croix reste tant qu'aucun produit n'a le format demandé.
 */
( () => {
	'use strict';

	document.querySelectorAll( '.kp-reglages__plaque[aria-current]' ).forEach( ( a ) => {
		a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 4;
	} );

	const boutique = document.querySelector( '.kp-boutique[data-tout="1"]' );
	if ( ! boutique ) {
		return;
	}
	const etal = boutique.querySelector( '.kp-boutique__cartes' );
	const aucun = boutique.querySelector( '.kp-boutique__aucun' );
	const produits = [ ...etal.querySelectorAll( '[data-formats]' ) ];      // l'ordre de la boutique
	const croix = [ ...etal.querySelectorAll( '.kp-carte--vide' ) ];
	const ordres = {
		date: ( a, b ) => b.dataset.date - a.dataset.date,
		price: ( a, b ) => a.dataset.prix - b.dataset.prix,
		'price-desc': ( a, b ) => b.dataset.prix - a.dataset.prix,
	};

	/** Marque la plaque choisie de sa rangée (aucune : null). */
	const choisir = ( rangee, plaque ) => rangee.querySelectorAll( 'a' ).forEach( ( a ) => {
		if ( a === plaque ) {
			a.setAttribute( 'aria-current', 'true' );
		} else {
			a.removeAttribute( 'aria-current' );
		}
	} );

	/** Écrit le réglage dans l'adresse de la page et dans le lien du stock. */
	const noter = ( cle, valeur ) => {
		const ecrire = ( adresse ) => {
			const u = new URL( adresse );
			u.searchParams.delete( cle );
			if ( valeur ) {
				u.searchParams.set( cle, valeur );
			}
			return u.href;
		};
		history.replaceState( history.state, '', ecrire( location.href ) );
		boutique.querySelectorAll( '[data-stock]' ).forEach( ( a ) => { a.href = ecrire( a.href ); } );
	};

	boutique.addEventListener( 'click', ( e ) => {
		const plaque = e.target.closest( '[data-format], [data-tri]' );
		if ( ! plaque || e.ctrlKey || e.metaKey || e.shiftKey ) {
			return;
		}
		e.preventDefault();
		const { format, tri } = plaque.dataset;
		if ( tri ) {
			choisir( plaque.parentNode, plaque );
			etal.prepend( ...( ordres[ tri ] ? [ ...produits ].sort( ordres[ tri ] ) : produits ) );
			noter( 'orderby', ordres[ tri ] ? tri : '' );
			return;
		}
		const voulu = plaque.hasAttribute( 'aria-current' ) ? '' : format;
		choisir( plaque.parentNode, voulu ? plaque : null );
		produits.forEach( ( c ) => { c.hidden = voulu !== '' && ! c.dataset.formats.split( ' ' ).includes( voulu ); } );
		const trouve = produits.some( ( c ) => ! c.hidden );
		croix.forEach( ( c ) => { c.hidden = voulu !== '' && trouve; } );
		aucun.hidden = voulu === '' || trouve;
		noter( 'filter_format', voulu );
	} );
} )();

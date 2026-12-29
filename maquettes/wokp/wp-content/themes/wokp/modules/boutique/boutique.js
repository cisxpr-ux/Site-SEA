/**
 * WoKp — Module boutique : les formats et le tri. Tous les produits sont sur
 * la page (data-tout) : on les cache et on les range ici. Sinon les liens et
 * le formulaire font leur travail auprès de WooCommerce.
 */
( () => {
	'use strict';

	const boutique = document.querySelector( '.kp-boutique' );
	const etal = boutique?.querySelector( '.kp-boutique__cartes' );
	if ( ! etal ) {
		return;
	}
	const tri = boutique.querySelector( '.kp-reglages__tri select' );
	if ( boutique.dataset.tout !== '1' ) {
		tri.addEventListener( 'change', () => tri.form.submit() );
		return;
	}

	const cartes = [ ...etal.children ];                          // l'ordre de la boutique
	const formats = boutique.querySelectorAll( '[data-format]' );
	const ordres = {
		date: ( a, b ) => b.dataset.date - a.dataset.date,
		price: ( a, b ) => a.dataset.prix - b.dataset.prix,
		'price-desc': ( a, b ) => b.dataset.prix - a.dataset.prix,
	};
	formats.forEach( ( f ) => f.addEventListener( 'click', ( e ) => {
		e.preventDefault();
		const mis = f.hasAttribute( 'aria-current' );
		formats.forEach( ( x ) => x.removeAttribute( 'aria-current' ) );
		if ( ! mis ) {
			f.setAttribute( 'aria-current', 'true' );
		}
		cartes.forEach( ( c ) => { c.hidden = ! mis && ! c.dataset.formats.split( ' ' ).includes( f.dataset.format ); } );
		boutique.querySelector( '.kp-boutique__aucun' ).hidden = cartes.some( ( c ) => ! c.hidden );
	} ) );
	tri.addEventListener( 'change', () => etal.append( ...( ordres[ tri.value ] ? [ ...cartes ].sort( ordres[ tri.value ] ) : cartes ) ) );
} )();

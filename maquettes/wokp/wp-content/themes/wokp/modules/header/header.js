/**
 * WoKp — Module header : les annonces, l'une après l'autre toutes les six
 * secondes, ou avec les flèches. Arrêtées pendant qu'on les lit.
 */
( () => {
	'use strict';

	const bande = document.querySelector( '.kp-annonce' );
	if ( ! bande ) {
		return;
	}
	const textes = [ ...bande.querySelectorAll( 'p' ) ];
	let rang = 0;
	const aller = ( pas ) => {
		textes[ rang ].classList.remove( 'est-la' );
		rang = ( rang + pas + textes.length ) % textes.length;
		textes[ rang ].classList.add( 'est-la' );
	};
	bande.addEventListener( 'click', ( e ) => {
		const fleche = e.target.closest( '[data-annonce]' );
		if ( fleche ) {
			aller( Number( fleche.dataset.annonce ) );
		}
	} );
	if ( ! matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
		setInterval( () => bande.matches( ':hover, :focus-within' ) || aller( 1 ), 6000 );
	}
} )();

/**
 * WoKp — Module outils : les annonces, une phrase toutes les six secondes,
 * arrêtées quand on les lit.
 */
( () => {
	const bande = document.querySelector( '.kp-annonce' );
	if ( ! bande || matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
		return;
	}
	const textes = bande.querySelectorAll( 'p' );
	let rang = 0;
	setInterval( () => {
		if ( bande.matches( ':hover, :focus-within' ) ) {
			return;
		}
		textes[ rang ].classList.remove( 'est-la' );
		rang = ( rang + 1 ) % textes.length;
		textes[ rang ].classList.add( 'est-la' );
	}, 6000 );
} )();

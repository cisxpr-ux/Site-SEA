/**
 * WoKp — Module tiroirs : ouvrir et fermer.
 * Signaux : « kp:ouvrir » { id } sur document ouvre un tiroir ; le tiroir
 * envoie « kp:ouvert » sur lui-même quand il vient de s'ouvrir.
 */
( () => {
	'use strict';

	const ouvrir = ( id ) => {
		const tiroir = document.getElementById( id );
		if ( ! tiroir || tiroir.open ) {
			return;
		}
		document.querySelectorAll( '.kp-tiroir[open]' ).forEach( ( t ) => t.close() );   // un seul à la fois
		tiroir.showModal();
		tiroir.dispatchEvent( new CustomEvent( 'kp:ouvert' ) );
	};

	document.addEventListener( 'click', ( e ) => {
		const bouton = e.target.closest( '[data-ouvre]' );
		if ( bouton ) {
			e.preventDefault();
			ouvrir( bouton.dataset.ouvre );
			return;
		}
		const tiroir = e.target.closest( '.kp-tiroir' );
		if ( tiroir && ( e.target === tiroir || e.target.closest( '[data-ferme]' ) || e.target.closest( 'a[href*="#"]' ) ) ) {
			tiroir.close();                                      // le voile, la croix, ou un lien vers un endroit de la page
		}
	} );
	document.addEventListener( 'kp:ouvrir', ( e ) => ouvrir( e.detail.id ) );
} )();

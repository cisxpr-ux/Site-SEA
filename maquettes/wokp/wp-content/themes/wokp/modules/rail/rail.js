/**
 * WoKp — Module rail : les flèches font glisser leur rangée d'un écran ; au
 * bout, la flèche s'éteint.
 */
( () => {
	'use strict';

	document.querySelectorAll( '[data-rail]' ).forEach( ( rail ) => {
		const fleches = document.querySelectorAll( `[data-rail-de="${ rail.dataset.rail }"]` );
		const regler = () => {
			const bout = rail.scrollWidth - rail.clientWidth;
			fleches.forEach( ( f ) => {
				f.disabled = f.dataset.sens < 0 ? rail.scrollLeft < 4 : rail.scrollLeft > bout - 4;
			} );
		};
		fleches.forEach( ( f ) => f.addEventListener( 'click', () => {
			rail.scrollBy( { left: f.dataset.sens * rail.clientWidth * 0.9, behavior: 'smooth' } );
		} ) );
		rail.addEventListener( 'scroll', regler, { passive: true } );
		new ResizeObserver( regler ).observe( rail );
		regler();
	} );
} )();

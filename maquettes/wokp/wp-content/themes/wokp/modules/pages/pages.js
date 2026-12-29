/**
 * WoKp — Module pages : poste la carte de la page Contact sans quitter la
 * page. La réponse s'écrit au bas de la carte ; un champ à corriger prend le
 * curseur.
 */
document.querySelector( '.kp-poste__carte' )?.addEventListener( 'submit', async ( e ) => {
	e.preventDefault();
	const f = e.target;
	const reponse = f.querySelector( '.kp-poste__reponse' );
	const bouton = f.querySelector( '[type="submit"]' );
	if ( bouton.getAttribute( 'aria-busy' ) === 'true' ) {
		return;
	}
	bouton.setAttribute( 'aria-busy', 'true' );
	f.querySelectorAll( '[aria-invalid]' ).forEach( ( c ) => c.removeAttribute( 'aria-invalid' ) );
	try {
		const r = await ( await fetch( f.getAttribute( 'action' ), { method: 'POST', body: new FormData( f ), credentials: 'same-origin' } ) ).json();
		const champ = r.success ? null : f.elements[ r.data.champ ];
		reponse.textContent = r.data.texte;
		f.classList.toggle( 'est-partie', r.success );
		if ( r.success ) {
			f.reset();
		} else if ( champ ) {
			champ.setAttribute( 'aria-invalid', 'true' );
			champ.focus();
		}
	} catch {
		reponse.textContent = f.dataset.erreur;
	}
	bouton.removeAttribute( 'aria-busy' );
} );

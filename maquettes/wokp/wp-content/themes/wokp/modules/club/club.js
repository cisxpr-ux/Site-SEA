/**
 * WoKp — Module club : envoie l'inscription sans quitter la page et écrit la
 * réponse sous le champ ; retire la plaquette du club quand le footer est à
 * l'écran.
 */
document.addEventListener( 'submit', async ( e ) => {
	if ( ! e.target.matches( '.kp-club__formulaire' ) ) {
		return;
	}
	e.preventDefault();
	const f = e.target;
	const reponse = f.querySelector( '.kp-club__reponse' );
	const bouton = f.querySelector( '[type="submit"]' );
	bouton.setAttribute( 'aria-busy', 'true' );
	try {
		const r = await ( await fetch( f.getAttribute( 'action' ), { method: 'POST', body: new FormData( f ), credentials: 'same-origin' } ) ).json();
		reponse.textContent = r.data;
		if ( r.success ) {
			f.reset();
		}
	} catch {
		reponse.textContent = f.dataset.erreur;
	}
	bouton.removeAttribute( 'aria-busy' );
} );

( () => {
	const plaquette = document.querySelector( '.kp-pilule' );
	const footer = document.querySelector( '.kp-footer' );
	if ( plaquette && footer ) {
		new IntersectionObserver( ( [ vue ] ) => plaquette.classList.toggle( 'est-rangee', vue.isIntersecting ) ).observe( footer );
	}
} )();

/**
 * WoKp — Module produit : l'achat, les images, l'aperçu. Tout écoute le
 * document : ce qui marche sur la page marche aussi dans la fenêtre.
 */
( () => {
	'use strict';

	const apercu = document.querySelector( '.kp-apercu' );
	const pages = new Map();                                     // une page déjà lue ne se redemande pas

	const lire = ( adresse ) => {
		if ( ! pages.has( adresse ) ) {
			pages.set( adresse, fetch( adresse, { credentials: 'same-origin' } ).then( ( r ) => {
				if ( ! r.ok ) {
					throw new Error( r.status );
				}
				return r.text();
			} ).then( ( html ) => new DOMParser().parseFromString( html, 'text/html' ) ) );
			pages.get( adresse ).catch( () => pages.delete( adresse ) );
		}
		return pages.get( adresse );
	};

	const montrer = async ( adresse ) => {
		apercu.nextElementSibling.href = adresse;
		apercu.replaceChildren();
		apercu.setAttribute( 'aria-busy', 'true' );
		document.dispatchEvent( new CustomEvent( 'kp:ouvrir', { detail: { id: 'kp-apercu' } } ) );
		try {
			const page = await lire( adresse );
			apercu.replaceChildren( ...[ '.kp-galerie', '.kp-produit__achat' ].map( ( s ) => document.importNode( page.querySelector( s ), true ) ) );
			apercu.removeAttribute( 'aria-busy' );
		} catch {
			location.href = adresse;                               // pas d'aperçu : la vraie page
		}
	};

	document.addEventListener( 'click', ( e ) => {
		const plus = e.target.closest( '[data-apercu]' );
		const vignette = e.target.closest( '.kp-galerie__vignettes button' );
		const pas = e.target.closest( '.kp-achat [data-pas]' );
		if ( plus ) {
			montrer( plus.dataset.apercu );
		} else if ( vignette ) {
			const rang = [ ...vignette.parentNode.children ].indexOf( vignette );
			[ ...vignette.parentNode.children ].forEach( ( v ) => v.toggleAttribute( 'aria-current', v === vignette ) );
			[ ...vignette.closest( '.kp-galerie' ).firstElementChild.children ].forEach( ( vue, i ) => {
				vue.hidden = i !== rang;
				const film = vue.querySelector( 'video' );
				if ( film ) {
					film[ i === rang ? 'play' : 'pause' ]();
				}
			} );
		} else if ( pas ) {
			const champ = pas.parentNode.querySelector( 'input' );
			champ[ pas.dataset.pas > 0 ? 'stepUp' : 'stepDown' ]();
		}
	} );

	document.addEventListener( 'change', ( e ) => {
		if ( e.target.matches( '.kp-achat [data-version]' ) ) {
			const f = e.target.form;
			f.elements.variation_id.value = e.target.dataset.version;
			f.querySelector( '.kp-achat__prix' ).innerHTML = e.target.parentNode.querySelector( 'template' ).innerHTML;
		}
	} );

	document.addEventListener( 'submit', async ( e ) => {
		if ( ! e.target.matches( '.kp-achat' ) ) {
			return;
		}
		e.preventDefault();
		const f = e.target;
		const bouton = f.querySelector( '[type="submit"]' );
		if ( bouton.getAttribute( 'aria-busy' ) ) {
			return;
		}
		bouton.setAttribute( 'aria-busy', 'true' );
		await window.wokpBoutique.ajouter( Number( f.elements.variation_id?.value || f.dataset.id ), Number( f.elements.quantity.value ) );
		bouton.removeAttribute( 'aria-busy' );
	} );
} )();

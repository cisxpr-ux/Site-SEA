/**
 * WoKp — Module recherche : cherche pendant qu'on écrit ; seule la dernière
 * demande compte.
 */
( () => {
	'use strict';

	const tiroir = document.getElementById( 'kp-recherche' );
	if ( ! tiroir || ! window.wokpBoutique ) {
		return;
	}
	const champ = tiroir.querySelector( 'input[type="search"]' );
	const idees = tiroir.querySelector( '.kp-recherche__idees' );
	const liste = tiroir.querySelector( '.kp-recherche__liste' );
	const rien = tiroir.querySelector( '.kp-recherche__rien' );
	let attente = 0;
	let demande = 0;

	const ligne = ( p ) => {
		const li = document.createElement( 'li' );
		const a = Object.assign( document.createElement( 'a' ), { href: p.permalink } );
		const img = Object.assign( new Image(), { src: p.images[ 0 ]?.thumbnail || '', alt: '' } );
		const nom = Object.assign( document.createElement( 'span' ), { textContent: wokpBoutique.texte( p.name ) } );
		const prix = Object.assign( document.createElement( 'span' ), { textContent: wokpBoutique.prix( p.prices.price, p.prices ) } );
		a.append( img, nom, prix );
		li.append( a );
		return li;
	};

	const chercher = async () => {
		const mots = champ.value.trim();
		const moi = ++demande;
		idees.hidden = mots.length > 0;
		if ( ! mots ) {
			liste.replaceChildren();
			rien.textContent = '';
			return;
		}
		const trouves = await wokpBoutique.lire( `products?per_page=8&search=${ encodeURIComponent( mots ) }` ).catch( () => [] );
		if ( moi === demande ) {
			liste.replaceChildren( ...trouves.map( ligne ) );
			rien.textContent = trouves.length ? '' : rien.dataset.rien;
		}
	};

	champ.addEventListener( 'input', () => {
		clearTimeout( attente );
		attente = setTimeout( chercher, 180 );
	} );
	champ.addEventListener( 'keydown', ( e ) => {
		if ( e.key === 'Escape' ) {
			tiroir.close();                                      // le navigateur, lui, viderait d'abord le champ
		}
	} );
	idees.addEventListener( 'click', ( e ) => {
		const idee = e.target.closest( '[data-idee]' );
		if ( idee ) {
			champ.value = idee.dataset.idee;
			chercher();
			champ.focus();
		}
	} );
	tiroir.addEventListener( 'kp:ouvert', () => champ.focus() );
} )();

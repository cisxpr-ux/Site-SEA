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
		const el = ( balise, classe, ...contenu ) => {
			const e = Object.assign( document.createElement( balise ), { className: classe } );
			e.append( ...contenu );
			return e;
		};
		const visuel = p.images[ 0 ] ? Object.assign( new Image(), { src: p.images[ 0 ].thumbnail, alt: '' } ) : rien.querySelector( 'svg' ).cloneNode( true );   // sans photo : la croix
		const a = el( 'a', '', el( 'span', 'kp-photo', visuel ), el( 'span', 'kp-recherche__nom kp-feutre', wokpBoutique.texte( p.name ) ), el( 'span', 'kp-tampon', wokpBoutique.prix( p.prices.price, p.prices ) ) );
		a.href = p.permalink;
		const li = el( 'li', 'kp-etiquette', a );
		return li;
	};

	const chercher = async () => {
		const mots = champ.value.trim();
		const moi = ++demande;
		idees.hidden = mots.length > 0;
		if ( ! mots ) {
			liste.replaceChildren();
			rien.hidden = true;
			return;
		}
		const trouves = await wokpBoutique.lire( `products?per_page=8&search=${ encodeURIComponent( mots ) }` ).catch( () => [] );
		if ( moi === demande ) {
			liste.replaceChildren( ...trouves.map( ligne ) );
			rien.hidden = trouves.length > 0;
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
	tiroir.addEventListener( 'kp:ouvert', () => champ.focus() );
} )();

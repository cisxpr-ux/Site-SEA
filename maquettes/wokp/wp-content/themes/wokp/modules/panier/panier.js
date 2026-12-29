/**
 * WoKp — Module panier : le panier vit chez WooCommerce ; ce script le lit,
 * le change et le dessine.
 *
 * window.wokpBoutique, pour les autres modules :
 *   lire( chemin )                 une lecture de l'API (produits, panier)
 *   ajouter( id, nombre )          ajoute, puis ouvre le tiroir
 *   prix( centimes, monnaie )      « 19,90 € »
 *   texte( html )                  un nom de l'API, en texte simple
 */
( () => {
	'use strict';

	const { api, textes } = window.WOKP_PANIER;
	let { jeton } = window.WOKP_PANIER;
	const tiroir = document.getElementById( 'kp-panier' );
	const lignes = tiroir.querySelector( '.kp-panier__lignes' );
	const vide = tiroir.querySelector( '.kp-panier__vide' );
	const total = tiroir.querySelector( '.kp-panier__total' );
	const pied = tiroir.querySelector( '.kp-panier__pied' );
	const erreur = tiroir.querySelector( '.kp-panier__erreur' );
	const lecteur = new DOMParser();

	const texte = ( html ) => lecteur.parseFromString( html, 'text/html' ).body.textContent;
	const prix = ( centimes, m ) => ( centimes / 10 ** m.currency_minor_unit ).toLocaleString( 'fr-FR', { style: 'currency', currency: m.currency_code } );

	const demander = async ( chemin, corps ) => {
		const adresse = new URL( api );
		const [ route, reste ] = chemin.split( '?' );
		if ( adresse.searchParams.has( 'rest_route' ) ) {      // permaliens simples : la route est dans l'adresse
			adresse.searchParams.set( 'rest_route', adresse.searchParams.get( 'rest_route' ) + route );
		} else {
			adresse.pathname += route;
		}
		new URLSearchParams( reste ).forEach( ( v, n ) => adresse.searchParams.set( n, v ) );
		const r = await fetch( adresse, {
			method: corps ? 'POST' : 'GET',
			credentials: 'same-origin',
			headers: { Nonce: jeton, ...( corps && { 'Content-Type': 'application/json' } ) },
			body: corps && JSON.stringify( corps ),
		} );
		jeton = r.headers.get( 'Nonce' ) || jeton;               // WooCommerce le renouvelle
		const donnees = await r.json();
		if ( ! r.ok ) {
			throw new Error( texte( donnees.message || textes.erreur ) );
		}
		return donnees;
	};

	const el = ( balise, classe, contenu ) => {
		const e = document.createElement( balise );
		e.className = classe;
		if ( contenu ) {
			e.append( contenu );
		}
		return e;
	};
	const bouton = ( classe, nom, traits, faire ) => {
		const b = el( 'button', classe );
		b.type = 'button';
		b.setAttribute( 'aria-label', nom );
		b.innerHTML = `<svg class="kp-icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true">${ traits }</svg>`;
		b.addEventListener( 'click', faire );
		return b;
	};

	const ligne = ( a ) => {
		const li = el( 'li', 'kp-panier__ligne' );
		const changer = ( route, corps ) => async () => {
			li.setAttribute( 'aria-busy', 'true' );
			await agir( () => demander( route, corps ) );
			li.removeAttribute( 'aria-busy' );
		};
		const nombre = el( 'div', 'kp-panier__nombre' );
		nombre.append(
			bouton( '', textes.moins, '<path d="M5 12h14"/>', a.quantity > 1 ? changer( 'cart/update-item', { key: a.key, quantity: a.quantity - 1 } ) : changer( 'cart/remove-item', { key: a.key } ) ),
			el( 'span', '', String( a.quantity ) ),
			bouton( '', textes.plus, '<path d="M12 5v14M5 12h14"/>', changer( 'cart/update-item', { key: a.key, quantity: a.quantity + 1 } ) )
		);
		const nom = el( 'a', 'kp-panier__nom', texte( a.name ) );
		nom.href = a.permalink;
		const photo = el( 'span', 'kp-panier__photo' );
		if ( a.images[ 0 ] ) {
			photo.append( Object.assign( new Image(), { src: a.images[ 0 ].thumbnail, alt: '' } ) );
		} else {
			photo.append( tiroir.querySelector( '.kp-panier__croix svg' ).cloneNode( true ) );   // pas encore de photo : la croix
		}
		li.append(
			photo,
			nom,
			bouton( 'kp-panier__retirer', textes.retirer, '<path d="M6 6l12 12M18 6L6 18"/>', changer( 'cart/remove-item', { key: a.key } ) ),
			el( 'span', 'kp-panier__format', texte( a.variation.map( ( v ) => v.value ).join( ', ' ) ) ),
			nombre,
			el( 'span', 'kp-panier__prix', prix( a.totals.line_total * 1 + a.totals.line_total_tax * 1, a.totals ) )
		);
		return li;
	};

	const dessiner = ( panier ) => {
		lignes.replaceChildren( ...panier.items.map( ligne ) );
		vide.hidden = panier.items.length > 0;
		total.hidden = pied.hidden = ! panier.items.length;
		tiroir.querySelector( '[data-panier-total]' ).textContent = prix( panier.totals.total_items * 1 + panier.totals.total_items_tax * 1, panier.totals );
		document.querySelectorAll( '[data-panier-nombre]' ).forEach( ( n ) => {
			n.textContent = panier.items_count;
			n.hidden = ! panier.items_count;
		} );
	};

	/** Fait une demande au panier et le redessine ; une erreur s'écrit dans le tiroir. */
	const agir = async ( demande ) => {
		erreur.textContent = '';
		try {
			dessiner( await demande() );
		} catch ( e ) {
			erreur.textContent = e.message || textes.erreur;
		}
	};

	window.wokpBoutique = {
		lire: ( chemin ) => demander( chemin ),
		prix,
		texte,
		ajouter: async ( id, nombre ) => {
			await agir( () => demander( 'cart/add-item', { id, quantity: nombre } ) );
			document.dispatchEvent( new CustomEvent( 'kp:ouvrir', { detail: { id: 'kp-panier' } } ) );
		},
	};
	agir( () => demander( 'cart' ) );
} )();

/**
 * WoKp — La maquette en ligne : le site sans serveur.
 * Tient dans le navigateur ce que WooCommerce tient d'habitude (panier, recherche), en répondant à sa place aux demandes du thème.
 * Rien n'est vendu, rien n'est envoyé.
 */
( () => {
	'use strict';

	const vraie = window.fetch.bind( window );
	const { racine } = window.WOKP_VITRINE;
	const produits = vraie( `${ racine }/donnees/produits.json` ).then( ( r ) => r.json() );
	const CLE = 'wokp-maquette-panier';
	let lignes = [];
	try {
		lignes = JSON.parse( localStorage.getItem( CLE ) ) || [];
	} catch {}                                                // stockage bloqué : le panier dure le temps de la page

	const EUROS = { currency_code: 'EUR', currency_minor_unit: 2 };
	const reponse = ( donnees, status = 200 ) => new Response( JSON.stringify( donnees ), { status, headers: { 'Content-Type': 'application/json' } } );
	const sansAccent = ( t ) => t.normalize( 'NFD' ).replace( /\p{M}/gu, '' ).toLowerCase();

	const panier = async () => {
		const tous = await produits;
		const items = lignes.flatMap( ( { id, quantity } ) => {
			const p = tous.find( ( x ) => x.id === id );
			return p ? [ { ...p, key: String( id ), quantity, totals: { ...p.prices, line_total: p.prices.price * quantity, line_total_tax: 0 } } ] : [];
		} );
		return { items, items_count: items.reduce( ( n, i ) => n + i.quantity, 0 ), totals: { ...EUROS, total_items: items.reduce( ( n, i ) => n + i.totals.line_total, 0 ), total_items_tax: 0 } };
	};

	window.fetch = async ( adresse, options = {} ) => {
		const u = new URL( adresse, location.href );
		if ( u.pathname.endsWith( '/admin-ajax.php' ) ) {
			return reponse( { success: true, data: 'Maquette : rien n’est enregistré.' } );
		}
		const route = u.pathname.split( '/wc/store/v1/' )[ 1 ];
		if ( ! route ) {
			return vraie( adresse, options );
		}
		if ( route === 'products' ) {
			const mots = sansAccent( u.searchParams.get( 'search' ) || '' );
			return reponse( ( await produits ).filter( ( p ) => ! p.parent && sansAccent( p.name ).includes( mots ) ) );
		}
		const corps = options.body ? JSON.parse( options.body ) : {};
		const id = Number( corps.key || corps.id );
		const ligne = lignes.find( ( l ) => l.id === id );
		if ( route === 'cart/add-item' ) {
			if ( ligne ) {
				ligne.quantity += corps.quantity;
			} else {
				lignes.push( { id, quantity: corps.quantity } );
			}
		} else if ( route === 'cart/update-item' && ligne ) {
			ligne.quantity = corps.quantity;
		} else if ( route === 'cart/remove-item' ) {
			lignes = lignes.filter( ( l ) => l !== ligne );
		}
		try {
			localStorage.setItem( CLE, JSON.stringify( lignes ) );
		} catch {}
		return reponse( await panier() );
	};
} )();

/**
 * WoKp — Module accueil : les grandes images, les films, les onglets,
 * l'éventail, la cellule.
 */
( () => {
	'use strict';

	const calme = matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	/** Un glissé du doigt vers la gauche ou la droite. */
	const glisser = ( zone, faire ) => {
		let x = null;
		zone.addEventListener( 'touchstart', ( e ) => { x = e.touches[ 0 ].clientX; }, { passive: true } );
		zone.addEventListener( 'touchend', ( e ) => {
			const ecart = e.changedTouches[ 0 ].clientX - x;
			if ( Math.abs( ecart ) > 44 ) {
				faire( ecart < 0 ? 1 : -1 );
			}
		} );
	};

	/* 1. Les grandes images : la suivante toutes les six secondes et demie, sauf quand on est dessus. */
	const heros = document.querySelector( '.kp-heros' );
	const vues = [ ...heros.querySelectorAll( '.kp-heros__vue' ) ];
	const rangs = heros.querySelectorAll( '.kp-heros__rang i' );
	let vue = 0;
	let minuteur;
	const montrer = ( pas ) => {
		vue = ( vue + pas + vues.length ) % vues.length;
		vues.forEach( ( v, i ) => {
			v.classList.toggle( 'est-la', i === vue );
			v.inert = i !== vue;
			rangs[ i ].classList.toggle( 'est-la', i === vue );
		} );
		attendre();
	};
	const attendre = () => {
		clearTimeout( minuteur );
		if ( ! calme ) {
			minuteur = setTimeout( () => ( heros.matches( ':hover, :focus-within' ) || document.hidden ? attendre() : montrer( 1 ) ), 6500 );
		}
	};
	heros.addEventListener( 'click', ( e ) => {
		const fleche = e.target.closest( '[data-heros]' );
		if ( fleche ) {
			montrer( Number( fleche.dataset.heros ) );
		}
	} );
	glisser( heros, montrer );
	attendre();

	/* 2. Les films : ils tournent quand on les voit, sauf celui qu'on a arrêté. */
	const oeil = new IntersectionObserver( ( entrees ) => entrees.forEach( ( { target, isIntersecting } ) => {
		if ( isIntersecting && ! calme && ! target.dataset.arrete ) {
			target.play().catch( () => {} );                     // lecture refusée par le navigateur : l'affiche reste
		} else {
			target.pause();
		}
	} ), { threshold: 0.35 } );
	document.querySelectorAll( '.kp-film' ).forEach( ( film ) => {
		const video = film.querySelector( 'video' );
		[ 'play', 'pause' ].forEach( ( quoi ) => video.addEventListener( quoi, () => film.classList.toggle( 'tourne', ! video.paused ) ) );
		film.querySelector( 'button' ).addEventListener( 'click', () => {
			if ( video.paused ) {
				delete video.dataset.arrete;
				video.play();
			} else {
				video.dataset.arrete = 'oui';
				video.pause();
			}
		} );
		oeil.observe( video );
	} );

	/* 7. Les onglets : au doigt, ou avec les flèches du clavier. */
	const onglets = [ ...document.querySelectorAll( '.kp-trouver [role="tab"]' ) ];
	const choisir = ( onglet ) => onglets.forEach( ( o ) => {
		const lui = o === onglet;
		o.setAttribute( 'aria-selected', lui );
		o.tabIndex = lui ? 0 : -1;
		document.getElementById( o.getAttribute( 'aria-controls' ) ).hidden = ! lui;
	} );
	onglets.forEach( ( o, i ) => {
		o.addEventListener( 'click', () => choisir( o ) );
		o.addEventListener( 'keydown', ( e ) => {
			const pas = { ArrowRight: 1, ArrowLeft: -1 }[ e.key ];
			if ( pas ) {
				const suivant = onglets[ ( i + pas + onglets.length ) % onglets.length ];
				choisir( suivant );
				suivant.focus();
			}
		} );
	} );

	/* 8. L'éventail : chacun sa distance au milieu ; toucher un Wokp l'amène devant. */
	const bande = document.querySelector( '.kp-bande' );
	const wokps = [ ...bande.querySelectorAll( '.kp-bande__wokp' ) ];
	const lien = bande.querySelector( '.kp-bande__lien' );
	let devant = 0;
	const tourner = ( pas ) => {
		const n = wokps.length;
		devant = ( devant + pas + n ) % n;
		wokps.forEach( ( w, i ) => {
			const d = ( ( i - devant + n + Math.floor( n / 2 ) ) % n ) - Math.floor( n / 2 );
			const loin = Math.abs( d );
			w.style.setProperty( '--d', d );
			w.style.setProperty( '--e', loin ? 0.62 - loin * 0.06 : 1 );
			w.style.setProperty( '--o', loin > 2 ? 0 : 1 - loin * 0.3 );
			w.style.zIndex = n - loin;
			w.inert = loin > 2;
		} );
		const { nom, numero, signe, lien: adresse } = wokps[ devant ].dataset;
		bande.querySelector( 'h3' ).textContent = `${ nom } ${ numero }`;
		bande.querySelector( '.kp-bande__signe' ).textContent = signe;
		lien.hidden = ! adresse;
		lien.href = adresse;
	};
	bande.addEventListener( 'click', ( e ) => {
		const fleche = e.target.closest( '[data-bande]' );
		const wokp = e.target.closest( '.kp-bande__wokp' );
		if ( fleche ) {
			tourner( Number( fleche.dataset.bande ) );
		} else if ( wokp ) {
			tourner( wokps.indexOf( wokp ) - devant );
		}
	} );
	glisser( bande.querySelector( '.kp-bande__scene' ), tourner );
	tourner( 0 );

	/* 9. La cellule : la clé lève les barreaux, puis les rebaisse. */
	const lost = document.querySelector( '.kp-lost' );
	const cle = lost?.querySelector( '.kp-lost__cle' );
	cle?.addEventListener( 'click', () => {
		const ouverte = lost.classList.toggle( 'est-ouverte' );
		cle.setAttribute( 'aria-pressed', ouverte );
		cle.querySelector( 'span' ).textContent = ouverte ? cle.dataset.fermer : cle.dataset.ouvrir;
		lost.querySelector( '.kp-lost__avant' ).hidden = ouverte;
		lost.querySelector( '.kp-lost__apres' ).hidden = ! ouverte;
	} );
} )();

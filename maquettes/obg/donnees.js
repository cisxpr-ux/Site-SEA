/* Tout ce qui se lit sur la page. Carte et prix : Uber Eats, 31 Décembre 2026 (à confirmer avec eux : ce sont les prix de la livraison).
   Horaires, téléphone, charte : leurs stories à la une. */
window.OBG = {
  tel: '03 61 97 12 26', adresse: '2 boulevard de Strasbourg, Roubaix',
  plan: 'https://www.google.com/maps/dir/?api=1&destination=Original+Burger+Grill+2+Boulevard+de+Strasbourg+59100+Roubaix',
  insta: 'https://www.instagram.com/original_burger_grill/',
  commande: 'https://www.ubereats.com/fr/store/original-burger-grill-roubaix/3vK9W1KJRf2MclBD8Ldzxg',
  /* du dimanche au samedi, en minutes ; une fermeture après minuit dépasse 1440 */
  heures: [[690, 1560], [690, 1560], [690, 1560], [690, 1560], [690, 1560], [795, 1680], [690, 1680]],
  mot: ['GOÛT', 'FUMÉ'],   /* au fer rouge, derrière le burger */
/* La famille Woopper, allumée en néon comme sur leur affiche ; les répliques viennent de leurs posts. */
  woopper: [
    { nom: 'Woopper', combien: 'Simple', dit: 'Les vrais savent…', prix: 10.5, img: 'woopper', taille: 1.077 },
    { nom: 'Double Woopper', combien: 'Double', dit: 'J\'vous avais dit quoi ?', prix: 11.5, img: 'double-woopper', taille: .98 },
    { nom: 'Triple Woopper', combien: 'Triple', dit: '3 fois plus de plaisir', prix: 12.5, img: 'triple-woopper', taille: 1.02 },
    { nom: 'Quadruple Woopper', combien: 'Quadruple', dit: 'Dur de le mettre KO', prix: 13.5, img: 'quadruple-woopper', taille: 1 }
  ],
  /* Un parfum : sa photo, le mot géant derrière, deux couleurs, et les morceaux qui sortent du gobelet (img/m-…). */
  milkshakes: [
    { nom: 'L\'Exotique', mot: 'Exotique', img: 'exotique', quoi: 'Mangue et passion', mention: 'Édition limitée', fond: '#d97f00', halo: '#ffbe32', morceaux: ['mangue', 'passion'] },
    { nom: 'Fraise', mot: 'Fraise', img: 'fraise', quoi: 'Coulis et chantilly', prix: 7, fond: '#b3122a', halo: '#ec4a5c', morceaux: ['fraise', 'demi-fraise'] },
    { nom: 'Pistache', mot: 'Pistache', img: 'pistache', quoi: 'Pistache et chantilly', prix: 7, fond: '#456f1d', halo: '#8fbd50', morceaux: ['pistaches', 'chantilly'] },
    { nom: 'Bueno', mot: 'Bueno', img: 'bueno', quoi: 'Chocolat et noisette', prix: 7, fond: '#6b3315', halo: '#bb7540', morceaux: ['barre', 'noisettes'] },
    { nom: 'Bueno White', mot: 'White', img: 'bueno-white', quoi: 'Chocolat blanc et noisette', prix: 7, fond: '#a9702f', halo: '#e3b46c', morceaux: ['barre-blanche', 'noisettes'] },
    { nom: 'Country', mot: 'Country', img: 'country', quoi: 'Chocolat et céréales', prix: 7, fond: '#8a2f12', halo: '#d9692c', morceaux: ['cereales', 'lait'] },
    { nom: 'Vanille', mot: 'Vanille', img: 'vanille', quoi: 'Caramel et spéculoos', prix: 7, fond: '#b8690c', halo: '#f0a83c', morceaux: ['speculoos', 'chantilly'] }
  ],
  /* Les boissons en 3D : leur nom dans ../../boissons, leur prix, la couleur des bandes. */
  canettes: 'pepsi:2.7:#1f6fd1, 7up-cherry:2.7:#c2247c, orangina:2.7:#e5670c, 7up:2.7:#17924a, oasis-tropical:2.7:#d99400, pepsi-max:2.7:#5a6673, perrier:2.7:#6fa52b, caprisun:1.5, cristaline:1.5:#2f8fc9',
  /* Les sauces, celles des menus et des wraps ; prix : ce qu'elle ajoute, rien si elle est comprise. Deux voisines n'ont pas la même couleur. teinte : la sauce sur le pinceau. */
  sauces: [
    { nom: 'Samouraï', img: 'samourai', teinte: '#eb6709' },
    { nom: 'Mayonnaise', img: 'mayonnaise', teinte: '#ecce8c' },
    { nom: 'Barbecue', img: 'barbecue', teinte: '#641109' },
    { nom: 'Algérienne', img: 'algerienne', teinte: '#e69009' },
    { nom: 'Ketchup', img: 'ketchup', teinte: '#a80c04' },
    { nom: 'Biggy Burger', img: 'biggy', teinte: '#e7ab78' },
    { nom: 'Andalouse', img: 'andalouse', teinte: '#ef7f17' },
    { nom: 'Pepper', img: 'pepper', teinte: '#ddb281' },
    { nom: 'Spicy', img: 'spicy', teinte: '#dd6e04' },
    { nom: 'Cheddar', img: 'cheddar', teinte: '#f7a507', prix: 2 },
    { nom: 'Cheddar Bacon', img: 'cheddar-bacon', teinte: '#f39d07', prix: 2.5 },
    { nom: 'Cheddar Bacon Oignons', img: 'cheddar-bacon-oignons', teinte: '#f7a007', prix: 2.5 },
    { nom: 'Cheddar Jalapeños', img: 'cheddar-jalapenos', teinte: '#f5a205', prix: 3 }
  ],
  /* Les desserts en pot arrivent par lots ; prix et noms viennent de la carte. fond, coin : les deux couleurs de la zone. La Tarte au Daim n'est pas en bocal : elle reste dans la carte. */
  desserts: [
    { fond: '#ef8c1f', coin: '#bf171d', morceaux: ['speculoos', 'chantilly'], plats: [{ nom: 'Tiramisu Nutella Spéculoos' }, { nom: 'Tiramisu Oreo' }, { nom: 'Tiramisu Caramel Spéculoos' }] },
    { fond: '#d8232b', coin: '#f09a1c', morceaux: ['fraise', 'chantilly'], plats: [{ nom: 'Fraisier' }, { nom: 'Framboisier' }] },
    { fond: '#d9731a', coin: '#5b1f10', morceaux: ['mangue', 'noisettes'], plats: [{ nom: 'Manguier' }, { nom: 'Paris-Brest' }] }
  ],
  /* Ce qu'on choisit avec un plat ; un nombre : ce qu'il ajoute au prix. `dit` : combien on en prend. */
  choix: {
    boisson: { nom: 'Boisson', dit: '1 comprise', liste: ['Pepsi', '7up Cherry', 'Pepsi Max', 'Orangina', '7up', 'Oasis Tropical', 'Perrier', ['Capri-Sun', 1.5], ['Eau', 1.5]] },
    aussi: { nom: 'Ajouter une boisson', liste: [['Pepsi', 2.7], ['7up Cherry', 2.7], ['Pepsi Max', 2.7], ['Orangina', 2.7], ['7up', 2.7], ['Oasis Tropical', 2.7], ['Perrier', 2.7], ['Capri-Sun', 1.5], ['Eau', 1.5]] },
    sauces: { nom: 'Sauce', dit: '1 au choix', liste: ['Mayonnaise', 'Ketchup', 'Samouraï', 'Barbecue', 'Biggy Burger', 'Andalouse', ['Cheddar', 2], ['Cheddar Bacon', 2.5], ['Cheddar Bacon Oignons', 2.5], ['Cheddar Jalapeños', 3]] },
    saucesCourtes: { nom: 'Sauce', dit: '1 au choix', liste: ['Mayonnaise', 'Ketchup', 'Samouraï', 'Algérienne', 'Biggy Burger', ['Cheddar', 2], ['Cheddar Bacon', 2.5]] },
    saucesPepper: { nom: 'Sauce', dit: '1 au choix', liste: ['Pepper', 'Spicy', 'Barbecue', 'Biggy Burger', 'Ketchup', 'Mayonnaise', 'Samouraï'] },
    supplements: { nom: 'Suppléments', dit: 'Jusqu\'à 5', liste: [['Steak', 2], ['Bacon', 1.5], ['Cheddar', 1.5], ['Pomme de terre', 1.5], ['Potatoes', 1]] },
    petit: { nom: 'Supplément', liste: [['Petit steak', 2]] },
    grand: { nom: 'Supplément', liste: [['Grand steak', 2]] },
    steaks: { nom: 'Suppléments', dit: '1 au choix', liste: [['2 steaks', 4], ['3 steaks', 6]] },
    taille: { nom: 'Taille', dit: '1 au choix', liste: ['Moyenne', ['Grande', 0.5]] },
    fromage: { nom: 'Supplément', dit: '1 au choix', liste: [['Sauce cheddar', 2], ['Sauce cheddar et bacon', 2.5]] },
    plat: { nom: 'Plat', dit: '1 au choix', liste: ['Hamburger', ['4 nuggets', 4]] },
    jouet: { nom: 'Jouet', dit: '1 au choix', liste: ['Fille', 'Garçon'] }
  },
  carte: [
    { nom: 'Burgers', plats: [
      { nom: 'Hamburger', prix: 3.5, quoi: 'Steak de bœuf, salade iceberg et sauce biggy burger.', img: 'hamburger', choix: ['petit', 'aussi'] },
      { nom: 'Cheeseburger', prix: 4.5, quoi: 'Steak de bœuf, salade iceberg, cheddar et sauce biggy burger.', img: 'cheeseburger', choix: ['petit', 'aussi'] },
      { nom: 'Grill Burger', prix: 7.9, quoi: 'Pain aux graines de sésame, 2 steaks de bœuf, salade iceberg, cornichons, cheddar et sauce biggy burger.', img: 'grill-burger', choix: ['petit', 'aussi'] },
      { nom: 'Woopper', prix: 10.5, quoi: 'Pain aux graines de sésame, 1 steak de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'woopper', choix: ['grand', 'aussi'] },
      { nom: 'Double Woopper', prix: 11.5, quoi: 'Pain aux graines de sésame, 2 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'double-woopper', choix: ['grand', 'aussi'] },
      { nom: 'Triple Woopper', prix: 12.5, quoi: 'Pain aux graines de sésame, 3 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'triple-woopper', choix: ['grand', 'aussi'] },
      { nom: 'Quadruple Woopper', prix: 13.5, quoi: 'Pain aux graines de sésame, 4 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'quadruple-woopper', choix: ['grand', 'aussi'] },
      { nom: 'Pepper Grill', prix: 10.5, quoi: 'Pain pavot sarrasin, steak de bœuf, salade, tomates, oignons rouges, cheddar et sauce pepper.', img: 'pepper', choix: ['steaks', 'aussi'] },
      { nom: 'Spécial', prix: 13.5, quoi: 'Pain fariné, steak de bœuf, bacon de dinde, blanc de poulet épicé, salade, tomates, double cheddar, sauce biggy burger et barbecue.', img: 'special', choix: ['grand', 'aussi'] },
      { nom: 'Bacon Toasty', prix: 9.9, quoi: 'Pain fariné, steak de bœuf, salade iceberg, tomates, bacon de dinde, cheddar et sauce biggy burger.', img: 'bacon-toasty', choix: ['grand', 'aussi'] },
      { nom: 'Chicken', prix: 8.9, quoi: 'Pain aux graines de sésame, escalopine de poulet, salade, tomates, cheddar et sauce mayonnaise.', img: 'chicken', choix: ['grand', 'aussi'] },
      { nom: 'Crunchy Beef', prix: 9.9, quoi: 'Pain fariné, steak de bœuf, galette de pommes de terre, salade iceberg, tomates, cheddar et sauce mayonnaise.', img: 'crunchy-beef', choix: ['grand', 'aussi'] },
      { nom: 'Crunchy Chicken', prix: 9.9, quoi: 'Pain fariné, escalopine de poulet, galette de pommes de terre, salade iceberg, tomates, cheddar et sauce mayonnaise.', img: 'crunchy-chicken', choix: ['grand', 'aussi'] },
      { nom: 'Tenders', prix: 10.9, quoi: 'Pain fariné, blanc de poulet épicé, salade, tomates, cheddar et sauce mayonnaise.', img: 'tenders-burger', choix: ['grand', 'aussi'] },
      { nom: 'Triple Cheese', prix: 8.5, quoi: 'Pain sans sésame, 3 steaks cuits sur le grill, cornichons, triple cheddar, sauce ketchup et moutarde.', img: 'triple-cheese', choix: ['grand', 'aussi'] },
      { nom: 'Jalapeños', prix: 12.9, quoi: 'Pain sésame, 2 steaks cuits sur le grill, salade, tomates, jalapeños, double cheddar et sauce chili thaï.', img: 'jalapenos', choix: ['grand', 'aussi'] },
      { nom: 'Suprême Grill', prix: 12.5, quoi: 'Pain aux graines de sésame, 4 steaks pur bœuf cuits sur le grill, salade, oignons, cornichons, 2 cheddars et sauce mythique.', img: 'supreme', choix: ['petit', 'aussi'] },
      { nom: 'Smash Grill', prix: 9.9, quoi: 'Pain brioché, sauce mythique, 1 steak smashé et grillé, cheddar, salade, tomate et oignons rouges.', img: 'smash', choix: ['petit', 'aussi'] },
      { nom: 'Double Smash Grill', prix: 10.5, quoi: 'Pain brioché, sauce mythique, 2 steaks smashés et grillés, cheddar, salade, tomate et oignons rouges.', img: 'smash', choix: ['petit', 'aussi'] },
    ] },
    { nom: 'Menus', plats: [
      { nom: 'Woopper', prix: 13.5, quoi: 'Pain aux graines de sésame, 1 steak de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue. Avec frites et boisson 33 cl.', img: 'woopper', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Double Woopper', prix: 14.5, quoi: 'Pain aux graines de sésame, 2 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue. Avec frites et boisson 33 cl.', img: 'double-woopper', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Triple Woopper', prix: 15.5, quoi: 'Pain aux graines de sésame, 3 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue. Avec frites et boisson 33 cl.', img: 'triple-woopper', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Quadruple Woopper', prix: 16.5, quoi: 'Pain aux graines de sésame, 4 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue. Avec frites et boisson 33 cl.', img: 'quadruple-woopper', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Grill Burger', prix: 11.5, quoi: 'Pain aux graines de sésame, 2 steaks de bœuf, salade iceberg, cornichons, cheddar et sauce biggy burger. Avec frites et boisson 33 cl.', img: 'grill-burger', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Pepper Grill', prix: 13.5, quoi: 'Pain pavot sarrasin, steak de bœuf, salade, tomates, oignons rouges, cheddar et sauce pepper. Avec frites et boisson 33 cl.', img: 'pepper', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Double Pepper Grill', prix: 14.5, quoi: 'Avec frites et boisson 33 cl.', img: 'pepper', menu: true, choix: ['boisson', 'saucesPepper', 'supplements'] },
      { nom: 'Spécial', prix: 15.9, quoi: 'Pain fariné, steak de bœuf, bacon de dinde, blanc de poulet épicé, salade, tomates, double cheddar, sauce biggy burger et barbecue. Avec frites et boisson 33 cl.', img: 'special', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Bacon Toasty', prix: 12.9, quoi: 'Pain fariné, steak de bœuf, salade iceberg, tomates, bacon de dinde, cheddar et sauce biggy burger. Avec frites et boisson 33 cl.', img: 'bacon-toasty', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Chicken', prix: 11.9, quoi: 'Pain aux graines de sésame, escalopine de poulet, salade, tomates, cheddar et sauce mayonnaise. Avec frites et boisson 33 cl.', img: 'chicken', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Crunchy Beef', prix: 12.9, quoi: 'Pain fariné, steak de bœuf, galette de pommes de terre, salade iceberg, tomates, cheddar et sauce mayonnaise. Avec frites et boisson 33 cl.', img: 'crunchy-beef', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Crunchy Chicken', prix: 12.9, quoi: 'Pain fariné, escalopine de poulet, galette de pommes de terre, salade iceberg, tomates, cheddar et sauce mayonnaise. Avec frites et boisson 33 cl.', img: 'crunchy-chicken', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Tenders', prix: 12.9, quoi: 'Pain fariné, blanc de poulet épicé, salade, tomates, cheddar et sauce mayonnaise. Avec frites et boisson 33 cl.', img: 'tenders-burger', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Triple Cheese', prix: 11.9, quoi: 'Pain sans sésame, 3 steaks cuits sur le grill, cornichons, triple cheddar, sauce ketchup et moutarde. Avec frites et boisson 33 cl.', img: 'triple-cheese', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Jalapeños', prix: 15.9, quoi: 'Pain sésame, 2 steaks cuits sur le grill, salade, tomates, jalapeños, double cheddar et sauce chili thaï. Avec frites et boisson 33 cl.', img: 'jalapenos', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Suprême Grill', prix: 14.5, quoi: 'Pain aux graines de sésame, 4 steaks pur bœuf cuits sur le grill, salade, oignons, cornichons, 2 cheddars et sauce mythique. Avec frites et boisson 33 cl.', img: 'supreme', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Double Cheeseburger', prix: 9.5, quoi: '2 steaks de bœuf de 45 g, salade iceberg, double cheddar et sauce biggy burger. Avec frites et boisson 33 cl.', img: 'double-cheese', menu: true, choix: ['boisson', 'petit', 'saucesCourtes'] },
      { nom: 'Smash Grill', prix: 11.9, quoi: 'Pain brioché, sauce mythique, 1 steak smashé et grillé, cheddar, salade, tomate et oignons rouges. Avec frites et boisson 33 cl.', img: 'smash', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Double Smash Grill', prix: 12.9, quoi: 'Pain brioché, sauce mythique, 2 steaks smashés et grillés, cheddar, salade, tomate et oignons rouges. Avec frites et boisson 33 cl.', img: 'smash', menu: true, choix: ['boisson', 'sauces', 'supplements'] },
      { nom: 'Crousty OBG', prix: 12.5, quoi: 'Le crousty et une boisson au choix.', img: 'crousty', choix: ['boisson'] },
      { nom: '5 Tenders', prix: 10.9, quoi: '5 pièces. Avec frites et boisson 33 cl.', img: 'tenders', menu: true, choix: ['boisson'] },
      { nom: 'Kids', prix: 7, quoi: 'Plat au choix, frites, Yop, boisson, dessert et surprise.', img: 'kids', choix: ['plat', 'boisson', 'jouet'] },
    ] },
    { nom: 'Wraps', plats: [
      { nom: 'Chick\'n Spicy', prix: 8.5, quoi: 'Galette, blanc de poulet épicé, salade, tomates, cheddar et sauce spicy.', img: 'wrap-spicy' },
      { nom: 'Chick\'n Pepper', prix: 8.5, quoi: 'Galette, blanc de poulet épicé, salade, tomates, cheddar et sauce pepper.', img: 'wrap-pepper' },
      { nom: 'Beef Pepper', prix: 8.5, quoi: 'Galette, 2 steaks, salade, tomates, cheddar et sauce au choix.', img: 'wrap-beef', choix: ['saucesPepper'] },
      { nom: 'Menu Chick\'n Spicy', prix: 12.9, quoi: 'Galette, blanc de poulet épicé, salade, tomates, cheddar et sauce spicy. Avec frites et boisson 33 cl.', img: 'wrap-spicy', menu: true, choix: ['boisson', 'saucesCourtes'] },
      { nom: 'Menu Chick\'n Pepper', prix: 12.9, quoi: 'Galette, blanc de poulet épicé, salade, tomates, cheddar et sauce pepper. Avec frites et boisson 33 cl.', img: 'wrap-pepper', menu: true, choix: ['boisson', 'saucesCourtes'] },
      { nom: 'Menu Beef Pepper', prix: 12.9, quoi: 'Galette, 2 steaks, salade, tomates, cheddar et sauce au choix. Avec frites et boisson 33 cl.', img: 'wrap-beef', menu: true, choix: ['boisson', 'saucesCourtes'] },
      { nom: 'Menu Beef Spicy', prix: 12.9, quoi: 'Galette, 2 steaks, salade, tomates, cheddar et sauce au choix. Avec frites et boisson 33 cl.', img: 'wrap-beef', menu: true, choix: ['boisson', 'saucesCourtes'] },
    ] },
    { nom: 'Salades', plats: [
      { nom: 'Grill Chicken', prix: 11.5, quoi: 'Avec une boisson 33 cl.', img: 'salade-chicken', choix: ['boisson'] },
      { nom: 'Grill Beef', prix: 11.5, quoi: 'Avec une boisson 33 cl.', img: 'salade-beef', choix: ['boisson'] },
    ] },
    { nom: 'Tex-Mex', plats: [
      { nom: 'Nuggets', prix: 4.5, quoi: '4 pièces.', img: 'nuggets' },
      { nom: 'Mozza Sticks', prix: 4.9, quoi: '4 pièces.', img: 'mozza' },
      { nom: 'Tenders', prix: 5.9, quoi: '4 pièces.', img: 'tenders' },
      { nom: 'Wings', prix: 5.9, quoi: '5 pièces.', img: 'wings' },
      { nom: 'Chili Cheese', prix: 5.5, quoi: '4 pièces.', img: 'chili' },
      { nom: 'Frites', prix: 3.5, img: 'frites', choix: ['taille', 'fromage'] },
      { nom: 'Potatoes', prix: 4, img: 'potatoes', choix: ['fromage'] },
    ] },
    { nom: 'Desserts', plats: [
      { nom: 'Tiramisu Caramel Spéculoos', prix: 4.9, img: 'tiramisu-speculoos' },
      { nom: 'Tiramisu Nutella Spéculoos', prix: 4.9, img: 'tiramisu-nutella' },
      { nom: 'Tiramisu Oreo', prix: 4.9, img: 'tiramisu-oreo' },
      { nom: 'Tarte au Daim', prix: 4, img: 'daim' },
      { nom: 'Fraisier', prix: 5.5, img: 'fraisier' },
      { nom: 'Manguier', prix: 5.5, img: 'manguier' },
      { nom: 'Framboisier', prix: 5.5, img: 'framboisier' },
      { nom: 'Paris-Brest', prix: 5.5, img: 'paris-brest' },
    ] },
    { nom: 'Milkshakes', plats: [
      { nom: 'Vanille', prix: 7, img: 'vanille' },
      { nom: 'Bueno', prix: 7, img: 'bueno' },
      { nom: 'Bueno White', prix: 7, img: 'bueno-white' },
      { nom: 'Country', prix: 7, img: 'country' },
      { nom: 'Fraise', prix: 7, img: 'fraise' },
      { nom: 'Pistache', prix: 7, img: 'pistache' },
    ] },
    { nom: 'Boissons', plats: [
      { nom: 'Pepsi', prix: 2.7, quoi: 'Canette 33 cl. Aux extraits végétaux.', img: 'pepsi' },
      { nom: '7up Cherry', prix: 2.7, quoi: 'Canette 33 cl. Aux extraits végétaux et arôme cerise.', img: '7up-cherry' },
      { nom: 'Pepsi Max', prix: 2.7, quoi: 'Canette 33 cl. Aux extraits végétaux, avec édulcorants. Contient une source de phénylalanine.', img: 'pepsi-max' },
      { nom: '7up', prix: 2.7, quoi: 'Canette 33 cl. Aux arômes naturels de citron et de citron vert.', img: '7up' },
      { nom: 'Oasis Tropical', prix: 2.7, quoi: 'Canette 33 cl.', img: 'oasis' },
      { nom: 'Orangina', prix: 2.7, quoi: 'Canette 33 cl. Au jus d\'orange, avec sucre et édulcorants.', img: 'orangina' },
      { nom: 'Perrier', prix: 2.7, quoi: 'Canette 33 cl.', img: 'perrier' },
      { nom: 'Capri-Sun', prix: 1.5, img: 'caprisun' },
      { nom: 'Eau', prix: 1.5, quoi: 'Bouteille 50 cl.', img: 'eau' },
    ] }
  ]
};

/* Tout ce qui se lit sur la page. Carte et prix : leurs écrans, photographiés dans le restaurant par Clément avec l'accord de Mustapha, 31 Décembre 2026. Sans prix : il n'est affiché nulle part sur place, la page dit « Au comptoir ».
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
    { nom: 'Woopper', combien: 'Simple', dit: 'Les vrais savent…', prix: 7.5, img: 'woopper', taille: 1.077 },
    { nom: 'Double Woopper', combien: 'Double', dit: 'J\'vous avais dit quoi ?', prix: 8.5, img: 'double-woopper', taille: .98 },
    { nom: 'Triple Woopper', combien: 'Triple', dit: '3 fois plus de plaisir', prix: 9.5, img: 'triple-woopper', taille: 1.02 },
    { nom: 'Quadruple Woopper', combien: 'Quadruple', dit: 'Dur de le mettre KO', prix: 10.5, img: 'quadruple-woopper', taille: 1 }
  ],
  /* Un parfum : sa photo, le mot géant derrière, deux couleurs, et les morceaux qui sortent du gobelet (img/m-…). */
  milkshakes: [
    { nom: 'L\'Exotique', mot: 'Exotique', img: 'exotique', quoi: 'Mangue et passion', mention: 'Édition limitée', fond: '#d97f00', halo: '#ffbe32', morceaux: ['mangue', 'passion'] },
    { nom: 'Fraise', mot: 'Fraise', img: 'fraise', quoi: 'Coulis et chantilly', prix: 5, fond: '#b3122a', halo: '#ec4a5c', morceaux: ['fraise', 'demi-fraise'] },
    { nom: 'Pistache', mot: 'Pistache', img: 'pistache', quoi: 'Pistache et chantilly', prix: 5, fond: '#456f1d', halo: '#8fbd50', morceaux: ['pistaches', 'chantilly'] },
    { nom: 'Bueno', mot: 'Bueno', img: 'bueno', quoi: 'Chocolat et noisette', prix: 5, fond: '#6b3315', halo: '#bb7540', morceaux: ['barre', 'noisettes'] },
    { nom: 'Bueno White', mot: 'White', img: 'bueno-white', quoi: 'Chocolat blanc et noisette', prix: 5, fond: '#a9702f', halo: '#e3b46c', morceaux: ['barre-blanche', 'noisettes'] },
    { nom: 'Country', mot: 'Country', img: 'country', quoi: 'Chocolat et céréales', prix: 5, fond: '#8a2f12', halo: '#d9692c', morceaux: ['cereales', 'lait'] },
    { nom: 'Vanille', mot: 'Vanille', img: 'vanille', quoi: 'Caramel et spéculoos', prix: 5, fond: '#b8690c', halo: '#f0a83c', morceaux: ['speculoos', 'chantilly'] }
  ],
  /* Les boissons en 3D : leur nom dans ../../boissons, leur prix, la couleur des bandes. */
  canettes: 'pepsi:1.9:#1f6fd1, pepsi-max:1.9:#5a6673, 7up:1.9:#17924a, 7up-mojito:1.9:#0f9c8a, 7up-cherry:1.9:#a3245f, lipton-peche:1.9:#e39a00, lipton-pasteque:1.9:#e0566f, oasis-tropical:1.9:#e5760c, oasis-cassis:1.9:#8c2585, orangina:1.9:#24509e, perrier:1.9:#3f9a3a, caprisun, cristaline::#2f8fc9',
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
    { nom: 'Cheddar', img: 'cheddar', teinte: '#f7a507', prix: 1 },
    { nom: 'Cheddar Bacon', img: 'cheddar-bacon', teinte: '#f39d07', prix: 2 },
    { nom: 'Cheddar Oignons', img: 'cheddar-oignons', teinte: '#f7a007', prix: 2 },
    { nom: 'Cheddar Jalapeños', img: 'cheddar-jalapenos', teinte: '#f5a205', prix: 2.5 }
  ],
  /* Les desserts en pot arrivent par lots ; prix et noms viennent de la carte. fond, coin : les deux couleurs de la zone. La Tarte au Daim n'est pas en bocal : elle reste dans la carte. */
  desserts: [
    { fond: '#ef8c1f', coin: '#bf171d', morceaux: ['speculoos', 'chantilly'], plats: [{ nom: 'Tiramisu Nutella Spéculoos' }, { nom: 'Tiramisu Oreo' }, { nom: 'Tiramisu Caramel Spéculoos' }] },
    { fond: '#d8232b', coin: '#f09a1c', morceaux: ['fraise', 'chantilly'], plats: [{ nom: 'Fraisier' }, { nom: 'Framboisier' }] },
    { fond: '#d9731a', coin: '#5b1f10', morceaux: ['mangue', 'noisettes'], plats: [{ nom: 'Manguier' }, { nom: 'Paris-Brest' }] }
  ],
  /* Ce qu'on choisit avec un plat ; un nombre : ce qu'il ajoute au prix. `dit` : combien on en prend. */
  choix: {
    boisson: { nom: 'Boisson', dit: '1 comprise', liste: ['Pepsi', 'Pepsi Zéro', '7up', '7up Mojito', '7up Cherry', 'Lipton Pêche', 'Lipton Pastèque Menthe', 'Oasis Tropical', 'Oasis Pomme Cassis Framboise', 'Orangina', 'Perrier', 'Capri-Sun', 'Eau'] },
    aussi: { nom: 'Boisson', liste: [['Pepsi', 1.9], ['Pepsi Zéro', 1.9], ['7up', 1.9], ['7up Mojito', 1.9], ['7up Cherry', 1.9], ['Lipton Pêche', 1.9], ['Lipton Pastèque Menthe', 1.9], ['Oasis Tropical', 1.9], ['Oasis Pomme Cassis Framboise', 1.9], ['Orangina', 1.9], ['Perrier', 1.9]] },
    sauces: { nom: 'Sauce', dit: 'Au choix', liste: ['Mayonnaise', 'Ketchup', 'Samouraï', 'Algérienne', 'Barbecue', 'Biggy Burger', 'Andalouse', 'Pepper', 'Spicy', ['Cheddar', 1], ['Cheddar Bacon', 2], ['Cheddar Oignons', 2], ['Cheddar Jalapeños', 2.5]] },
    saucesWrap: { nom: 'Sauce', dit: '1 au choix', liste: ['Pepper', 'Spicy'] },
    fromage: { nom: 'Supplément', dit: '1 au choix', liste: [['Cheddar', 1], ['Cheddar Bacon', 2], ['Cheddar Oignons', 2], ['Cheddar Jalapeños', 2.5]] },
    plat: { nom: 'Plat', dit: '1 au choix', liste: ['Hamburger', '4 nuggets'] }
  },
  carte: [
    { nom: 'Burgers', photo: 'woopper', plats: [
      { nom: 'Woopper', prix: 7.5, enMenu: 10, choix: ['aussi'], quoi: 'Pain aux graines de sésame, 1 steak de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'woopper' },
      { nom: 'Double Woopper', prix: 8.5, enMenu: 11, choix: ['aussi'], quoi: 'Pain aux graines de sésame, 2 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'double-woopper' },
      { nom: 'Triple Woopper', prix: 9.5, enMenu: 12, choix: ['aussi'], quoi: 'Pain aux graines de sésame, 3 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'triple-woopper' },
      { nom: 'Quadruple Woopper', prix: 10.5, enMenu: 13, choix: ['aussi'], quoi: 'Pain aux graines de sésame, 4 steaks de bœuf, salade, tomates, oignons rouges, cornichons, cheddar et sauce barbecue.', img: 'quadruple-woopper' },
      { nom: 'Spécial', prix: 9.5, enMenu: 12, choix: ['aussi'], quoi: 'Pain fariné, steak de bœuf, bacon de dinde, blanc de poulet épicé, salade, tomates, double cheddar, sauce biggy burger et barbecue.', img: 'special' },
      { nom: 'Pepper', prix: 6.9, enMenu: 9.4, choix: ['aussi'], quoi: 'Pain pavot sarrasin, steak de bœuf, salade, tomates, oignons rouges, cheddar et sauce pepper.', img: 'pepper' },
      { nom: 'Double Pepper', prix: 8.5, enMenu: 11, choix: ['aussi'], quoi: 'Pain pavot sarrasin, 2 steaks de bœuf, salade, tomates, oignons rouges, cheddar et sauce pepper.', img: 'pepper' },
      { nom: 'Triple Pepper', prix: 9.5, enMenu: 12, choix: ['aussi'], quoi: 'Pain pavot sarrasin, 3 steaks de bœuf, salade, tomates, oignons rouges, cheddar et sauce pepper.', img: 'triple-pepper' },
      { nom: 'Jalapeños Burger', prix: 9.5, enMenu: 12, choix: ['aussi'], quoi: 'Pain sésame, 2 steaks de bœuf, salade, tomates, jalapeños, double cheddar blanc et sauce chili thaï.', img: 'jalapenos' },
      { nom: 'Suprême Grill', prix: 8, enMenu: 10.5, choix: ['aussi'], quoi: 'Pain sésame, 4 steaks de bœuf, salade, cornichons, double fromage, oignons et sauce secrète.', img: 'supreme' },
      { nom: 'Chicken Cheese', choix: ['aussi'], quoi: 'Pain brioché, poulet croustillant façon zinger, cheddar, tomates et salade.', img: 'chicken-cheese' },
      { nom: 'Crunchy Chicken', prix: 7.5, enMenu: 10, choix: ['aussi'], quoi: 'Pain fariné, escalopine de poulet, galette de pommes de terre, salade, tomates, cheddar et sauce mayonnaise.', img: 'crunchy-chicken' },
      { nom: 'Crunchy Beef', prix: 7.5, enMenu: 10, choix: ['aussi'], quoi: 'Pain fariné, steak de bœuf, galette de pommes de terre, salade, tomates, cheddar et sauce mayonnaise.', img: 'crunchy-beef' },
      { nom: 'Tenders Burger', prix: 7.5, enMenu: 10, choix: ['aussi'], quoi: 'Pain fariné, double blanc de poulet épicé, salade, tomates, cheddar et sauce mayonnaise.', img: 'tenders-burger' },
      { nom: 'Bacon Toasty', prix: 7.5, enMenu: 10, choix: ['aussi'], quoi: 'Pain fariné, steak de bœuf, salade, tomates, bacon de dinde, cheddar et sauce biggy burger.', img: 'bacon-toasty' },
      { nom: 'Fish Grill', prix: 6.5, enMenu: 9, choix: ['aussi'], quoi: 'Pain fariné, poisson pané, salade, cheddar et sauce fish.', img: 'fish' },
      { nom: 'Burger Grill', prix: 6, enMenu: 8.5, choix: ['aussi'], quoi: 'Pain sésame, 2 steaks de bœuf, salade iceberg, cornichons, cheddar et sauce biggy burger.', img: 'grill-burger' },
      { nom: 'Chicken Burger', prix: 6, enMenu: 8.5, choix: ['aussi'], quoi: 'Pain fariné, escalopine de poulet, salade, tomates, cheddar et sauce mayonnaise.', img: 'chicken' },
      { nom: 'Triple Cheese', prix: 6, enMenu: 8.5, choix: ['aussi'], quoi: 'Pain rond, 3 steaks de bœuf, cornichons, triple cheddar, sauce ketchup et moutarde.', img: 'triple-cheese' },
      { nom: 'Smash Grill', choix: ['aussi'], quoi: 'Pain brioché, sauce mythique, 1 steak smashé et grillé, cheddar, salade, tomate et oignons rouges.', img: 'smash-simple' },
      { nom: 'Double Smash Grill', choix: ['aussi'], quoi: 'Pain brioché, sauce mythique, 2 steaks smashés et grillés, cheddar, salade, tomate et oignons rouges.', img: 'smash' },
    ] },
    { nom: 'Petites faims', photo: 'nuggets', plats: [
      { nom: 'Hamburger', prix: 2.5, choix: ['aussi'], quoi: 'Steak de bœuf, salade et sauce biggy burger.', img: 'hamburger' },
      { nom: 'Cheeseburger', prix: 3.5, choix: ['aussi'], quoi: 'Steak de bœuf, salade, cheddar et sauce biggy burger.', img: 'cheeseburger' },
      { nom: 'Double Cheese', prix: 4.5, choix: ['aussi'], quoi: '2 steaks de bœuf, salade, double cheddar et sauce biggy burger.', img: 'double-cheese' },
      { nom: 'Tenders', prix: 6, enMenu: 8.5, choix: ['sauces'], quoi: '5 pièces.', img: 'tenders' },
      { nom: 'Wings Chicken', prix: 5, enMenu: 7.5, choix: ['sauces'], quoi: '5 pièces.', img: 'wings' },
      { nom: 'Chili Cheese', prix: 4.5, quoi: '4 pièces.', img: 'chili' },
      { nom: 'Mozza Sticks', prix: 4, quoi: '4 pièces.', img: 'mozza' },
      { nom: 'Nuggets', prix: 3.5, choix: ['sauces'], quoi: '4 pièces.', img: 'nuggets' },
      { nom: 'Menu Kids Grill', prix: 6, choix: ['plat', 'boisson'], quoi: 'Hamburger ou 4 nuggets, frites, boisson, dessert et surprise.', img: 'kids' },
      { nom: 'Riz Crousty', choix: ['aussi'], quoi: 'Riz, poulet croustillant, sauce, oignons frits et ciboulette.', img: 'crousty' },
    ] },
    { nom: 'Wraps', photo: 'wrap-spicy', plats: [
      { nom: 'Wrap Beef', prix: 7.5, enMenu: 10, choix: ['saucesWrap'], quoi: 'Galette, 2 steaks, salade, tomates, cheddar et sauce au choix.', img: 'wrap-beef' },
      { nom: 'Wrap Tenders', prix: 7.5, enMenu: 10, choix: ['saucesWrap'], quoi: 'Galette, blanc de poulet épicé, salade, tomates, cheddar et sauce au choix.', img: 'wrap-spicy' },
    ] },
    { nom: 'Salades', photo: 'salade-chicken', plats: [
      { nom: 'Salade Grill poulet', prix: 8.5, choix: ['aussi'], quoi: 'Salade, tomates, oignons rouges, cornichons, bacon de dinde et blanc de poulet épicé.', img: 'salade-chicken' },
      { nom: 'Salade Grill bœuf', prix: 8.5, choix: ['aussi'], quoi: 'Salade, tomates, oignons rouges, cornichons, bacon de dinde et bœuf.', img: 'salade-beef' },
    ] },
    { nom: 'Frites', photo: 'frites', plats: [
      { nom: 'Petite frite', prix: 2.5, choix: ['fromage'], img: 'frites' },
      { nom: 'Grande frite', prix: 3, choix: ['fromage'], img: 'frites' },
      { nom: 'Potatoes', prix: 3, choix: ['fromage'], img: 'potatoes' },
      { nom: 'Frites Cheddar Bacon', prix: 4.5, quoi: 'Petite frite, sauce cheddar et bacon de dinde.', img: 'frites-bacon' },
      { nom: 'Frites Cheddar Jalapeños', prix: 5, quoi: 'Petite frite, sauce cheddar et jalapeños.', img: 'frites-jalapenos' },
    ] },
    { nom: 'Mojitos', photo: 'mojito-fraise', plats: [
      { nom: 'Menthe', prix: 5, quoi: 'Menthe fraîche et citron vert.', img: 'mojito-menthe' },
      { nom: 'Fraise', prix: 5, quoi: 'Fraise, menthe et citron vert.', img: 'mojito-fraise' },
      { nom: 'Framboise', prix: 5, quoi: 'Framboise, menthe et citron vert.', img: 'mojito-framboise' },
      { nom: 'Mangue', prix: 5, quoi: 'Mangue, menthe et citron vert.', img: 'mojito-mangue' },
      { nom: 'Fruit de la passion', prix: 5, quoi: 'Passion, menthe et citron vert.', img: 'mojito-passion' },
      { nom: 'Ananas', prix: 5, quoi: 'Ananas, menthe et citron vert.', img: 'mojito-ananas' },
      { nom: 'Violette', quoi: 'Violette, menthe et citron vert. Édition limitée.', img: 'mojito-violette' },
    ] },
    { nom: 'Desserts', photo: 'tiramisu-oreo', plats: [
      { nom: 'Tiramisu Caramel Spéculoos', img: 'tiramisu-speculoos' },
      { nom: 'Tiramisu Nutella Spéculoos', img: 'tiramisu-nutella' },
      { nom: 'Tiramisu Oreo', img: 'tiramisu-oreo' },
      { nom: 'Tarte au Daim', img: 'daim' },
      { nom: 'Fraisier', img: 'fraisier' },
      { nom: 'Manguier', img: 'manguier' },
      { nom: 'Framboisier', img: 'framboisier' },
      { nom: 'Paris-Brest', img: 'paris-brest' },
    ] },
    { nom: 'Milkshakes', photo: 'fraise', plats: [
      { nom: 'Vanille', prix: 5, img: 'vanille' },
      { nom: 'Bueno', prix: 5, img: 'bueno' },
      { nom: 'Bueno White', prix: 5, img: 'bueno-white' },
      { nom: 'Country', prix: 5, img: 'country' },
      { nom: 'Fraise', prix: 5, img: 'fraise' },
      { nom: 'Pistache', prix: 5, img: 'pistache' },
    ] },
    { nom: 'Boissons', photo: 'pepsi', plats: [
      { nom: 'Pepsi', prix: 1.9, quoi: 'Canette 33 cl.', img: 'pepsi' },
      { nom: 'Pepsi Zéro', prix: 1.9, quoi: 'Canette 33 cl.', img: 'pepsi-max' },
      { nom: '7up', prix: 1.9, quoi: 'Canette 33 cl.', img: '7up' },
      { nom: '7up Mojito', prix: 1.9, quoi: 'Canette 33 cl.', img: '7up-mojito' },
      { nom: '7up Cherry', prix: 1.9, quoi: 'Canette 33 cl.', img: '7up-cherry' },
      { nom: 'Lipton Pêche', prix: 1.9, quoi: 'Canette 33 cl.', img: 'lipton-peche' },
      { nom: 'Lipton Pastèque Menthe', prix: 1.9, quoi: 'Canette 33 cl.', img: 'lipton-pasteque' },
      { nom: 'Oasis Tropical', prix: 1.9, quoi: 'Canette 33 cl.', img: 'oasis' },
      { nom: 'Oasis Pomme Cassis Framboise', prix: 1.9, quoi: 'Canette 33 cl.', img: 'oasis-cassis' },
      { nom: 'Orangina', prix: 1.9, quoi: 'Canette 33 cl.', img: 'orangina' },
      { nom: 'Perrier', prix: 1.9, quoi: 'Canette 33 cl.', img: 'perrier' },
      { nom: 'Capri-Sun', quoi: 'Multivitamin.', img: 'caprisun' },
      { nom: 'Eau', quoi: 'Bouteille 50 cl.', img: 'eau' },
    ] }
  ]
};

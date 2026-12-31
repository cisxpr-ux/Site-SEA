/* Tout ce qui se lit sur la page. Carte et prix : Uber Eats, 31 Décembre 2026 (à confirmer avec eux : ce sont les prix de la livraison).
   Horaires, téléphone, charte : leurs stories à la une. */
window.OBG = {
  tel: '03 61 97 12 26', adresse: '2 boulevard de Strasbourg, Roubaix',
  plan: 'https://www.google.com/maps/dir/?api=1&destination=Original+Burger+Grill+2+Boulevard+de+Strasbourg+59100+Roubaix',
  insta: 'https://www.instagram.com/original_burger_grill/',
  commande: 'https://www.ubereats.com/fr/store/original-burger-grill-roubaix/3vK9W1KJRf2MclBD8Ldzxg',
  /* du dimanche au samedi, en minutes ; une fermeture après minuit dépasse 1440 */
  heures: [[690, 1560], [690, 1560], [690, 1560], [690, 1560], [690, 1560], [795, 1680], [690, 1680]],
  woopper: [
    { nom: 'Woopper', prix: 10.5, img: 'woopper', taille: .84 },
    { nom: 'Double Woopper', prix: 11.5, img: 'double-woopper', taille: .88 },
    { nom: 'Triple Woopper', prix: 12.5, img: 'triple-woopper', taille: .94 },
    { nom: 'Quadruple Woopper', prix: 13.5, img: 'quadruple-woopper', taille: 1 }
  ],
  milkshakes: [
    { nom: 'L\'Exotique', mot: 'Exotique', img: 'exotique', quoi: 'Mangue et passion', mention: 'Édition limitée', fond: '#e08a00', halo: '#ffc53d' },
    { nom: 'Fraise', mot: 'Fraise', img: 'fraise', quoi: 'Chantilly et coulis', prix: 7, fond: '#b3122a', halo: '#ea4a5a' },
    { nom: 'Pistache', mot: 'Pistache', img: 'pistache', quoi: 'Chantilly et pistache', prix: 7, fond: '#4d7a22', halo: '#93c257' },
    { nom: 'Bueno', mot: 'Bueno', img: 'bueno', quoi: 'Chantilly et chocolat', prix: 7, fond: '#6b3315', halo: '#b8713d' }
  ],
  carte: [
    { nom: 'Burgers', plats: [
      ['Suprême Grill', 12.5, '4 steaks, double cheddar, sauce mythique', 'supreme'],
      ['Spécial', 13.5, 'Steak, poulet épicé, bacon de dinde, double cheddar', 'special'],
      ['Jalapeños', 12.9, 'Double steak, jalapeños, double cheddar, chili thaï', 'jalapenos'],
      ['Pepper Grill', 10.5, 'Pain pavot, steak, oignons rouges, sauce pepper', 'pepper'],
      ['Tenders', 10.9, 'Poulet épicé, salade, tomates, cheddar, mayonnaise', 'tenders-burger'],
      ['Bacon Toasty', 9.9, 'Steak, bacon de dinde, cheddar, sauce biggy burger', 'bacon-toasty'],
      ['Double Smash', 10.5, 'Pain brioché, 2 steaks smashés, sauce mythique', 'smash'],
      ['Triple Cheese', 8.5, 'Triple steak, triple cheddar, cornichons', 'triple-cheese'],
      ['Grill Burger', 7.9, '2 steaks, salade, cornichons, sauce biggy burger', 'grill-burger'],
      ['Cheeseburger', 4.5, 'Steak, salade, cheddar, sauce biggy burger', 'cheeseburger'] ] },
    { nom: 'Menus', plats: [
      ['Double Woopper', 14.5, 'Avec frites et boisson', 'double-woopper'],
      ['Quadruple Woopper', 16.5, 'Avec frites et boisson', 'quadruple-woopper'],
      ['Spécial', 15.9, 'Avec frites et boisson', 'special'],
      ['Jalapeños', 15.9, 'Avec frites et boisson', 'jalapenos'],
      ['Tenders', 12.9, 'Avec frites et boisson', 'tenders-burger'],
      ['Double Smash', 12.9, 'Avec frites et boisson', 'smash'],
      ['Crousty OBG', 12.5, 'Crousty et boisson', 'crousty'],
      ['Kids', 7, 'Plat, frites, boisson, dessert, surprise', 'kids'] ] },
    { nom: 'À partager', plats: [
      ['Frites', 3.5, 'La taille au choix', 'frites'],
      ['Potatoes', 4, 'La portion', 'potatoes'],
      ['Tenders', 5.9, '4 pièces', 'tenders'], ['Wings', 5.9, '5 pièces', 'wings'], ['Chili cheese', 5.5, '4 pièces', 'chili'],
      ['Mozza sticks', 4.9, '4 pièces', 'mozza'], ['Nuggets', 4.5, '4 pièces', 'nuggets'] ] },
    { nom: 'Wraps', plats: [
      ['Chick\'n Spicy', 8.5, 'Poulet épicé, cheddar, sauce spicy', 'wrap-spicy'], ['Chick\'n Pepper', 8.5, 'Poulet épicé, cheddar, sauce pepper', 'wrap-pepper'],
      ['Beef Pepper', 8.5, '2 steaks, cheddar, sauce au choix', 'wrap-beef'] ] },
    { nom: 'Desserts', plats: [
      ['Tiramisu spéculoos', 4.9, 'Caramel', 'tiramisu-speculoos'], ['Tiramisu Nutella', 4.9, 'Spéculoos', 'tiramisu-nutella'], ['Tiramisu Oreo', 4.9, 'Le pot', 'tiramisu-oreo'],
      ['Fraisier', 5.5, 'Le pot', 'fraisier'], ['Paris-brest', 5.5, 'Le pot', 'paris-brest'], ['Tarte au Daim', 4, 'La part', 'daim'] ] }
  ]
};

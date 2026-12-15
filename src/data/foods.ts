export interface Food {
  id: string
  name: string
  provinceId: string
  kind: 'Dish' | 'Sweet' | 'Drink' | 'Delicacy'
  description: string
  fact: string
}

export const foods: Food[] = [
  // Cavite
  {
    id: 'tamales',
    name: 'Tamales',
    provinceId: 'cavite',
    kind: 'Dish',
    description:
      'A soft, savory rice-based tamal steamed in banana leaf, traditionally enriched with ground peanuts and meat.',
    fact: 'The Philippine tamal is thought to be related to the Mexican tamale, a food that likely traveled across the Pacific during the galleon trade.',
  },
  {
    id: 'bibingkoy',
    name: 'Bibingkoy',
    provinceId: 'cavite',
    kind: 'Sweet',
    description:
      'A sweet Cavite dessert of glutinous rice simmered in coconut milk and sugar.',
    fact: 'Rice-and-coconut sweets like this are a staple of merienda and fiesta tables across Southern Luzon.',
  },
  // Laguna
  {
    id: 'buko-pie',
    name: 'Buko Pie',
    provinceId: 'laguna',
    kind: 'Sweet',
    description:
      'Tender young coconut meat baked in a creamy custard filling under a flaky crust.',
    fact: 'Los Baños is the town most associated with buko pie, and it is a popular pasalubong for travelers.',
  },
  {
    id: 'espasol',
    name: 'Espasol',
    provinceId: 'laguna',
    kind: 'Sweet',
    description:
      'A cylindrical rice-flour cake cooked in coconut milk and dusted with toasted rice flour.',
    fact: 'The toasted rice flour coating gives each piece its dry, powdery finish.',
  },
  {
    id: 'kesong-puti',
    name: 'Kesong Puti',
    provinceId: 'laguna',
    kind: 'Delicacy',
    description:
      'A soft, mild white cheese traditionally made from carabao\u2019s milk.',
    fact: 'It is often eaten fresh with pan de sal or rice at breakfast.',
  },
  // Batangas
  {
    id: 'lomi',
    name: 'Lomi',
    provinceId: 'batangas',
    kind: 'Dish',
    description:
      'Thick egg noodles in a rich, starchy broth, topped with meat, liver, and vegetables.',
    fact: 'The lomi of Lipa City is among the most celebrated versions in the province.',
  },
  {
    id: 'kapeng-barako',
    name: 'Kapeng Barako',
    provinceId: 'batangas',
    kind: 'Drink',
    description:
      'Bold, aromatic coffee brewed from Liberica beans grown in Batangas.',
    fact: 'Liberica is much rarer than the Arabica and Robusta that dominate world coffee production.',
  },
  {
    id: 'bulalo',
    name: 'Bulalo',
    provinceId: 'batangas',
    kind: 'Dish',
    description:
      'A clear beef shank and bone-marrow soup simmered for hours with corn and greens.',
    fact: 'Bulalo is tied to Batangas and to the cool highlands of nearby Tagaytay, where it is a favorite on rainy days.',
  },
  // Rizal
  {
    id: 'suman',
    name: 'Suman',
    provinceId: 'rizal',
    kind: 'Delicacy',
    description:
      'Glutinous rice cooked in coconut milk and wrapped in leaves, eaten with sugar or ripe mango.',
    fact: 'In Antipolo, suman and cashew are the traditional pasalubong of pilgrims visiting the cathedral.',
  },
  {
    id: 'kasuy',
    name: 'Kasuy',
    provinceId: 'rizal',
    kind: 'Delicacy',
    description:
      'Cashew nuts, a signature product of Antipolo, sold roasted or sweetened.',
    fact: 'The cashew nut grows outside the fruit it hangs from, which is unusual among nuts.',
  },
  // Quezon
  {
    id: 'pancit-habhab',
    name: 'Pancit Habhab',
    provinceId: 'quezon',
    kind: 'Dish',
    description:
      'Stir-fried miki noodles with vegetables and meat, served on a banana leaf.',
    fact: 'It is traditionally eaten without utensils, lifting the noodles straight from the leaf to the mouth.',
  },
  {
    id: 'longganisang-lucban',
    name: 'Longganisang Lucban',
    provinceId: 'quezon',
    kind: 'Dish',
    description:
      'A garlicky, tangy pork sausage from Lucban, seasoned with vinegar and oregano.',
    fact: 'It is savory rather than sweet, unlike many longganisa found elsewhere in the country.',
  },
  {
    id: 'puto-bao',
    name: 'Puto Bao',
    provinceId: 'quezon',
    kind: 'Delicacy',
    description:
      'A soft steamed rice cake, a traditional treat associated with Quezon.',
    fact: 'Puto is made all over the Philippines, with each region keeping its own variety.',
  },
]

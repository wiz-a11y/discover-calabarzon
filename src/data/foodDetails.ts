// Ingredient hotspots for the food showcase. Every entry comes from the dish descriptions already on the province pages
// (which were checked against public sources); a note is only given where the description says something specific.
export type Ingredient = { name: string; note?: string }
export const foodDetails: Record<string, Ingredient[]> = {
  'Pancit Puso': [{ name: 'Noodles', note: 'Stir-fried; Cavite’s pancit traditions reflect its Chinese merchant community and the galleon-trade era.' }, { name: 'Banana blossom', note: 'Shredded puso ng saging, steeped in vinegar, tops the noodles.' }, { name: 'Vinegar', note: 'Used instead of calamansi for the sour note.' }],
  'Bibingkoy': [{ name: 'Sticky rice', note: 'A kakanin, found at only a few specialist eateries.' }, { name: 'Buchi', note: 'Features of buchi are blended in.' }, { name: 'Bibingka', note: 'Features of bibingka are blended in.' }, { name: 'Ginataan', note: 'Features of ginataan are blended in; writers liken the result to moche.' }],
  'Tamales': [{ name: 'Glutinous rice flour' }, { name: 'Peanuts' }, { name: 'Annatto' }, { name: 'Eggs' }, { name: 'Garbanzos' }, { name: 'Pork and chicken' }, { name: 'Banana leaf', note: 'The wrapping the tamales are steamed in.' }],
  'Buko Pie': [{ name: 'Young coconut', note: 'Soft young-coconut meat is the filling.' }, { name: 'Pie crust', note: 'Often compared to an apple pie in form.' }],
  'Espasol': [{ name: 'Glutinous rice flour' }, { name: 'Coconut milk' }, { name: 'Toasted rice flour', note: 'Dusted over the outside.' }],
  'Kesong Puti': [{ name: 'Carabao’s milk', note: 'Fresh white cheese; production centres on Santa Cruz, Pagsanjan and Lumban.' }],
  'Batangas Lomi': [{ name: 'Thick egg noodles', note: 'Soaked in lye water.' }, { name: 'Lye water' }, { name: 'Thick broth', note: 'Rich and thick, rooted in Hokkien Chinese influence.' }],
  'Kapeng Barako': [{ name: 'Native coffee beans', note: 'A strong native coffee tied to Lipa’s history as a coffee centre.' }],
  'Bulalo': [{ name: 'Beef shank' }, { name: 'Bone marrow' }, { name: 'Slow simmering', note: 'Considered the crown jewel of Batangas cuisine.' }],
  'Suman': [{ name: 'Glutinous rice' }, { name: 'Coconut milk', note: 'The rice is soaked in it before steaming.' }, { name: 'Young coconut leaves', note: 'Suman sa ibos is steamed in tubes of them.' }, { name: 'Cashew and mango', note: 'The usual companions.' }],
  'Sapin-Sapin': [{ name: 'Sticky rice' }, { name: 'Coconut' }, { name: 'Layers', note: 'The name refers to the stacked, coloured layers.' }],
  'Local Kakanin': [{ name: 'Rice cakes' }, { name: 'Cainta bibingka', note: 'One food feature billed Cainta the bibingka capital of the Philippines.' }, { name: 'Cassava cake and kutsinta' }],
  'Pancit Habhab': [{ name: 'Lucban miki noodles' }, { name: 'Banana leaf', note: 'Served on it and eaten without utensils.' }, { name: 'Cane vinegar', note: 'A splash on top.' }],
  'Lucban Longganisa': [{ name: 'Garlic' }, { name: 'Oregano' }, { name: 'Paprika' }, { name: 'Vinegar', note: 'Eaten with vinegar, often at breakfast with fried rice.' }],
  'Puto Bao': [{ name: 'Purple glutinous rice', note: 'From Unisan and Agdangan.' }, { name: 'Macapuno or coconut', note: 'The sweet filling.' }],
}

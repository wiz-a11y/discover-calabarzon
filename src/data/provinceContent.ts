// Content for the five province pages. Facts were checked against public sources (Wikipedia, NHCP/DOT-type tourism pages,
// PhilAtlas, Inquirer/Philstar/ABS-CBN features, Wikivoyage, provincial and municipal websites). Where a claim is a popular
// description rather than an official one, the wording says so ("often called", "widely described").
// Photos: /images/<slug>/<file>.jpg  (see public/images/PHOTO-CHECKLIST.txt). Missing photos fall back to a pastel placeholder.
export type Place = { name: string; loc: string; desc: string; img: string }
export type Food = { name: string; desc: string; img: string }
export type Heritage = { name: string; loc: string; desc: string; img: string }
export type Festival = { name: string; where: string; desc: string }
export type Era = { when: string; title: string; text: string; img?: string }
export type Content = {
  slug: string; name: string; capital: string; subtitle: string; heroPos: string
  about: { overview: string[]; identity: string; significance: string; facts: string[] }
  destinations: Place[]; foods: Food[]; heritage: Heritage[]; festivals: Festival[]; history: Era[]
  gallery: { img: string; caption: string }[]; closing: string
  theme: { a: string; b: string; c: string; dest: 'cinema' | 'mosaic' | 'rail'; food: 'rail' | 'grid' | 'list'; history: 'center' | 'left'; gallery: 'stage' | 'masonry' }
}
export const order = ['cavite', 'laguna', 'batangas', 'rizal', 'quezon'] as const

export const content: Record<string, Content> = {
  cavite: {
    slug: 'cavite', name: 'Cavite', capital: 'Imus', heroPos: '50% 55%',
    subtitle: 'The cradle of the Philippine Revolution, set between Manila Bay and the Tagaytay ridge.',
    about: {
      overview: [
        'Cavite lies on the southern shore of Manila Bay, just south of Metro Manila, and climbs to the cool Tagaytay ridge above Taal Lake. It became a province under Spanish rule in 1614.',
        'Its towns are best known as the stage of the Philippine Revolution: the Battle of Imus in 1896, the Tejeros Convention in 1897, the Battle of Alapan, and the proclamation of independence in Kawit in 1898.',
      ],
      identity: 'Cavite wears its history openly. Shrines, trial houses and heritage parks sit among busy modern towns, and in Cavite City a Spanish-based creole, Chavacano, is still part of local speech.',
      significance: 'The flag first flown in battle at Alapan and formally unfurled at Kawit makes Cavite a living classroom for Philippine nationhood. Every June 12, the national flag is raised at the Aguinaldo Shrine.',
      facts: [
        'Emilio Aguinaldo was born on March 22, 1869 in the Kawit house that is now the Aguinaldo Shrine; he donated it to the government in 1963.',
        'Imus calls itself the Flag Capital of the Philippines, after the Battle of Alapan on May 28, 1898.',
        'Corregidor, the fortress island at the mouth of Manila Bay, is part of Cavite.',
        'From the Tagaytay ridge, Taal Lake and Taal Volcano dominate the view.',
      ],
    },
    destinations: [
      { name: 'Aguinaldo Shrine', loc: 'Kawit', img: 'dest-1', desc: 'The Aguinaldo family house where independence was proclaimed on June 12, 1898. The declaration was read from the grand-hall window; today the house is a national shrine and museum.' },
      { name: 'Imus Heritage Park', loc: 'Imus', img: 'dest-2', desc: 'Commemorates the Battle of Alapan on May 28, 1898, where the Philippine flag was first flown in victory. It is the heart of Imus’s Flag Capital identity.' },
      { name: 'Corregidor Island', loc: 'Manila Bay, Cavite City', img: 'dest-3', desc: 'A fortress island at the mouth of Manila Bay, with barracks ruins and tunnel systems that recall the Second World War. Day trips run by ferry from Manila.' },
      { name: 'Tagaytay Ridge', loc: 'Tagaytay', img: 'dest-4', desc: 'Cool breezes and wide views over Taal Lake and Taal Volcano, with cafés and restaurants along the ridge.' },
    ],
    foods: [
      { name: 'Pancit Puso', img: 'food-1', desc: 'Stir-fried noodles topped with shredded banana blossom (puso ng saging) steeped in vinegar instead of calamansi. Cavite’s pancit traditions reflect its Chinese merchant community and the galleon-trade era.' },
      { name: 'Bibingkoy', img: 'food-2', desc: 'A sticky kakanin that combines features of buchi, bibingka and ginataan. Writers have likened it to moche, and it is found at only a few specialist eateries.' },
      { name: 'Tamales', img: 'food-3', desc: 'Glutinous rice flour with peanuts, annatto, eggs, garbanzos, pork and chicken, steamed in banana leaves. Cavite City’s tamales are a popular pasalubong.' },
    ],
    heritage: [
      { name: 'Bonifacio Trial House', loc: 'Maragondon', img: 'heritage-1', desc: 'A bahay na bato built by Teodorico Reyes in 1889 and declared a National Historical Landmark. Andrés Bonifacio and his brother Procopio were tried here by a military court in 1897.' },
      { name: 'Maragondon Church', loc: 'Maragondon', img: 'heritage-2', desc: 'An 18th-century church a few blocks from the trial house; it briefly served as headquarters of Aguinaldo’s government.' },
      { name: 'Imus Cathedral', loc: 'Imus', img: 'heritage-3', desc: 'The cathedral of Our Lady of the Pillar, standing in the old town centre of Imus, which is also tied to the Battle of Imus in 1896.' },
    ],
    festivals: [
      { name: 'Independence Day at Kawit', where: 'Aguinaldo Shrine, Kawit', desc: 'Each June 12, top officials raise the national flag at the shrine where independence was proclaimed.' },
      { name: 'Wagayway Festival', where: 'Imus', desc: 'The Flag-Waving Festival, first held on May 28, 2008, marks the first unfurling of the flag at the Battle of Alapan.' },
      { name: 'Paru-Paro Festival', where: 'Dasmariñas', desc: 'A colourful street festival of Dasmariñas; “paru-paro” is the Tagalog word for butterfly.' },
    ],
    history: [
      { when: '1614', title: 'A province under Spain', text: 'Cavite is established as a province in the Spanish colonial period, its harbour a key part of Manila’s defence.' },
      { when: 'Sept 3, 1896', title: 'Battle of Imus', text: 'Revolutionaries in Cavite fight one of the early battles of the Philippine Revolution in Imus.' },
      { when: 'Mar 22, 1897', title: 'Tejeros Convention', text: 'Revolutionary leaders meet at the Tejeros friar estate to choose a new government; Aguinaldo is elected president.' },
      { when: 'May 1897', title: 'Bonifacio tried in Maragondon', text: 'Andrés Bonifacio and his brother Procopio are tried by a military court in Maragondon. The Bonifacio Trial House still stands.' },
      { when: 'May 28, 1898', title: 'Battle of Alapan', text: 'In Imus, Filipino forces defeat the Spanish garrison and fly the Philippine flag in victory for the first time.' },
      { when: 'June 12, 1898', title: 'Independence proclaimed', text: 'At the Aguinaldo house in Kawit, the Act of Proclamation, authored by Ambrosio Rianzares Bautista, is read and the flag formally unfurled.' },
      { when: '2012', title: 'Imus becomes a city', text: 'Imus is proclaimed a city, keeping its Flag Capital identity alive through annual celebrations.' },
    ],
    gallery: [
      { img: 'hero', caption: 'Cavite' }, { img: 'dest-1', caption: 'Aguinaldo Shrine, Kawit' }, { img: 'dest-2', caption: 'Imus Heritage Park' },
      { img: 'dest-3', caption: 'Corregidor Island' }, { img: 'dest-4', caption: 'Tagaytay Ridge' }, { img: 'heritage-1', caption: 'Bonifacio Trial House, Maragondon' },
    ],
    closing: 'From a house in Kawit to a ridge above Taal, Cavite is where Philippine history is easiest to stand inside.',
    theme: { a: 'rgba(190,224,250,.8)', b: 'rgba(255,236,214,.9)', c: 'rgba(225,217,245,.7)', dest: 'cinema', food: 'list', history: 'center', gallery: 'stage' },
  },

  laguna: {
    slug: 'laguna', name: 'Laguna', capital: 'Santa Cruz', heroPos: '50% 50%',
    subtitle: 'Lakes, waterfalls, hot springs, and the hometown of José Rizal.',
    about: {
      overview: [
        'Laguna curves around Laguna de Bay, the largest lake in the Philippines, southeast of Metro Manila. Its southern towns climb the slopes of Mount Makiling and Mount Banahaw.',
        'The province is often called the Resort Capital of the Philippines for its hot-spring resorts, and it is just as known for crater lakes, waterfalls, heritage towns and craft traditions.',
      ],
      identity: 'Laguna’s character is lakeside and hands-on: woodcarvers in Paete, sandal makers in Liliw, cheesemakers in Santa Cruz, and scientists in Los Baños, which was declared a Special Science and Nature City in 2000.',
      significance: 'José Rizal was born in Calamba on June 19, 1861, and the province joined the Katipunan in large numbers in 1896. Laguna’s landmarks carry both stories.',
      facts: [
        'The provincial capital moved from Pagsanjan to Santa Cruz in 1858, where it remains.',
        'San Pablo is known as the City of Seven Lakes, all of them volcanic crater lakes.',
        'The Nagcarlan Underground Cemetery, built in 1845, is described as the only underground cemetery in the country.',
        'Mount Banahaw straddles the border between Laguna and Quezon.',
      ],
    },
    destinations: [
      { name: 'Pagsanjan Falls', loc: 'Pagsanjan and Cavinti', img: 'dest-1', desc: 'A three-drop waterfall reached by dugout canoe up the Pagsanjan gorge, the ride known as “shooting the rapids”. It can also be reached on foot from Cavinti, and is sometimes called Magdapio or Cavinti Falls.' },
      { name: 'Seven Lakes of San Pablo', loc: 'San Pablo City', img: 'dest-2', desc: 'Sampaloc, Bunot, Calibato, Pandin, Yambo, Palakpakin and Mohicap: seven volcanic crater lakes around San Pablo. Lake Pandin is popular for bamboo-raft rides.' },
      { name: 'Los Baños Hot Springs', loc: 'Los Baños and Calamba', img: 'dest-3', desc: 'Hot-spring resorts heated by the volcanic activity of Mount Makiling, alongside the Makiling forest trails and botanic gardens.' },
      { name: 'Hulugan Falls', loc: 'Luisiana', img: 'dest-4', desc: 'A waterfall in Luisiana, part of the cascade-rich southern towns of Laguna.' },
    ],
    foods: [
      { name: 'Buko Pie', img: 'food-1', desc: 'Often compared to an apple pie, but filled with soft young-coconut meat. Los Baños is the town most associated with it, and it is the classic Laguna pasalubong.' },
      { name: 'Espasol', img: 'food-2', desc: 'A rice-flour and coconut-milk sweet dusted with toasted rice flour. Pagsanjan is among the Laguna towns known for it.' },
      { name: 'Kesong Puti', img: 'food-3', desc: 'Fresh white cheese made from carabao’s milk. Laguna’s version is originally from Santa Cruz, with production centred on Santa Cruz, Pagsanjan and Lumban, and Santa Cruz holds an annual Kesong Puti Festival.' },
    ],
    heritage: [
      { name: 'Rizal Shrine', loc: 'Calamba', img: 'heritage-1', desc: 'A replica of the ancestral house where José Rizal was born, now a museum. Nearby is St. John the Baptist Church, where he was baptized in 1861.' },
      { name: 'Nagcarlan Underground Cemetery', loc: 'Nagcarlan', img: 'heritage-2', desc: 'Built in 1845 by the Franciscan friar Vicente Velloc and now a National Historical Landmark. Revolutionaries used it as a hideout in 1896, and guerrillas later in the Second World War.' },
      { name: 'Pila Historic Town', loc: 'Pila', img: 'heritage-3', desc: 'Spared by American bombers in the Second World War, Pila keeps its Spanish-era plaza layout and old houses. Nearby Paete is known for woodcarving and a church with colonial-era paintings.' },
    ],
    festivals: [
      { name: 'Anilag Festival', where: 'Santa Cruz', desc: 'Billed as the mother of harvest festivals, it showcases the province’s harvest, culture and talents.' },
      { name: 'Buhayani Festival', where: 'Calamba', desc: 'Held every June 19, Rizal’s birthday, in honour of the city’s most famous son.' },
      { name: 'Turumba', where: 'Pakil', desc: 'A long-running devotion in Pakil, one of the province’s best-known religious traditions.' },
    ],
    history: [
      { when: '1589', title: 'A name for the baths', text: 'By 1589 a Franciscan friar’s naming had made the hot-spring town known as Los Baños, “the baths”.' },
      { when: '1845', title: 'Nagcarlan Underground Cemetery', text: 'The Franciscan Vicente Velloc builds the crypt-cemetery that will later shelter revolutionaries.' },
      { when: '1858', title: 'A new capital', text: 'The provincial capital moves from Pagsanjan to Santa Cruz, where it stands today.' },
      { when: 'June 19, 1861', title: 'Rizal is born', text: 'José Rizal is born in Calamba to Francisco Mercado and Teodora Alonso.' },
      { when: '1896', title: 'Laguna joins the Katipunan', text: 'Thousands from Bay, Los Baños, Nagcarlan, Magdalena, Santa Cruz and Pagsanjan join the revolution. Rizal is executed on December 30.' },
      { when: '2000', title: 'Los Baños, Science and Nature City', text: 'Los Baños is declared a Special Science and Nature City of the Philippines on August 7.' },
    ],
    gallery: [
      { img: 'hero', caption: 'Laguna' }, { img: 'dest-1', caption: 'Pagsanjan Falls' }, { img: 'dest-2', caption: 'Seven Lakes of San Pablo' },
      { img: 'dest-3', caption: 'Los Baños hot springs' }, { img: 'heritage-2', caption: 'Nagcarlan Underground Cemetery' }, { img: 'dest-4', caption: 'Hulugan Falls' },
    ],
    closing: 'Water is Laguna’s thread: lake, falls, hot spring and crater. Follow it and you meet the whole province.',
    theme: { a: 'rgba(191,229,224,.85)', b: 'rgba(225,217,245,.75)', c: 'rgba(255,240,224,.9)', dest: 'mosaic', food: 'grid', history: 'left', gallery: 'masonry' },
  },

  batangas: {
    slug: 'batangas', name: 'Batangas', capital: 'Batangas City', heroPos: '50% 60%',
    subtitle: 'A volcano in a lake, world-class reefs, and a coffee-and-noodle culture all its own.',
    about: {
      overview: [
        'Batangas holds the southwestern coast of CALABARZON, facing the Verde Island Passage and the South China Sea, with Cavite and Laguna to the north and Quezon to the east. Spanish explorers reached the mouth of the Pansipit River in 1570.',
        'Inland, Taal Lake surrounds Taal Volcano Island; on the coast, beaches and dive sites stretch from Nasugbu to Mabini and San Juan.',
      ],
      identity: 'Batangueños have a long reputation for bravery, symbolised by the balisong, the fan-knife of Taal. The province is also known for strong Barako coffee, thick lomi, and its heritage town of Taal.',
      significance: 'Batangas gave the nation Apolinario Mabini, born in Tanauan, and Marcela Agoncillo of Taal, who sewed the first Philippine flag in Hong Kong in 1898.',
      facts: [
        'Taal Volcano is widely described as one of the world’s smallest active volcanoes. It erupted in January 2020 (VEI 4); visiting the volcano island has been restricted since, so check PHIVOLCS for current advisories.',
        'The Verde Island Passage was called the “center of the center” of marine shorefish biodiversity in a 2007 Smithsonian-cited study.',
        'Anilao in Mabini is regarded by many as the birthplace of scuba diving in the Philippines.',
        'Lipa is known as the Coffee Granary of the Philippines.',
      ],
    },
    destinations: [
      { name: 'Taal Volcano and Lake', loc: 'Talisay, Tagaytay view', img: 'dest-1', desc: 'A small volcanic island inside a lake that is itself a volcanic caldera. The classic view is from the Tagaytay ridge, and boats cross from the lakeshore towns.' },
      { name: 'Anilao', loc: 'Mabini', img: 'dest-2', desc: 'Reefs and macro-life that have drawn divers and underwater photographers for decades. Offshore, Sombrero Island is a popular island-hopping stop.' },
      { name: 'Laiya Beach', loc: 'San Juan', img: 'dest-3', desc: 'A long stretch of beach resorts on the southeast coast, popular for family trips from Manila.' },
      { name: 'Verde Island', loc: 'Batangas City', img: 'dest-4', desc: 'An island in the middle of the Verde Island Passage, a premier destination for snorkelling, scuba diving and freediving.' },
    ],
    foods: [
      { name: 'Batangas Lomi', img: 'food-1', desc: 'Thick egg noodles soaked in lye water, in a thick, rich broth. Rooted in Hokkien Chinese influence, it is served in Lipa, Batangas City and nearly every town; one account traces it to a Lipa eatery in 1968.' },
      { name: 'Kapeng Barako', img: 'food-2', desc: 'The province’s strong native coffee, tied to Lipa’s history as a coffee centre and often served in heritage cafés.' },
      { name: 'Bulalo', img: 'food-3', desc: 'A slow-simmered beef shank and bone-marrow soup, considered the crown jewel of Batangas cuisine and also popular on the Tagaytay ridge.' },
    ],
    heritage: [
      { name: 'Taal Heritage Town', loc: 'Taal', img: 'heritage-1', desc: 'Spanish-colonial houses and the Basilica of St. Martin de Tours, widely described as the largest Catholic church in Asia. The old town was destroyed by the mid-18th-century eruption and rebuilt on higher ground.' },
      { name: 'Mabini Shrine', loc: 'Tanauan', img: 'heritage-2', desc: 'Honours Apolinario Mabini, adviser of the First Philippine Republic, who was born in Tanauan.' },
      { name: 'Malabrigo Lighthouse', loc: 'Lobo', img: 'heritage-3', desc: 'A coastal lighthouse listed among the province’s cultural and heritage sites, overlooking the Verde Island Passage.' },
    ],
    festivals: [
      { name: 'Sublian Festival', where: 'Batangas City', desc: 'Celebrates the Subli, the province’s signature folk dance, with street dancing and parades, held around July 23.' },
      { name: 'Feast of St. Martin of Tours', where: 'Taal', desc: 'Held on November 11, with a procession that ends at the basilica.' },
      { name: 'Lomi Festival', where: 'Lipa', desc: 'Lipa’s annual celebration of the noodle soup that began in its eateries.' },
    ],
    history: [
      { when: '1570', title: 'Spanish explorers arrive', text: 'Martín de Goiti and Juan de Salcedo explore the coast and find a settlement at the mouth of the Pansipit River.' },
      { when: 'Mid-1750s', title: 'Taal erupts', text: 'A major eruption destroys the old lakeshore town of Taal; the town is later rebuilt on its present site.' },
      { when: '1864', title: 'Mabini is born', text: 'Apolinario Mabini, later a leading adviser of the First Philippine Republic, is born in Tanauan.' },
      { when: '1898', title: 'The flag from Taal', text: 'Marcela Agoncillo of Taal, with others, sews the Philippine flag in Hong Kong.' },
      { when: 'July 23, 1969', title: 'Batangas City', text: 'Batangas is chartered as a city, today home to one of the country’s busiest international seaports.' },
      { when: 'Jan 2020', title: 'Taal erupts again', text: 'A VEI 4 eruption forces mass evacuation around the lake; Taal Basilica and many beaches remain untouched.' },
    ],
    gallery: [
      { img: 'hero', caption: 'Batangas' }, { img: 'dest-1', caption: 'Taal Volcano and Lake' }, { img: 'dest-2', caption: 'Anilao reefs' },
      { img: 'dest-3', caption: 'Laiya Beach' }, { img: 'heritage-1', caption: 'Taal Heritage Town' }, { img: 'dest-4', caption: 'Verde Island' },
    ],
    closing: 'Fire below, reef beyond, and a kitchen in between: Batangas rewards the traveller who goes a little further south.',
    theme: { a: 'rgba(191,229,224,.9)', b: 'rgba(190,224,250,.75)', c: 'rgba(255,236,214,.85)', dest: 'cinema', food: 'rail', history: 'left', gallery: 'stage' },
  },

  rizal: {
    slug: 'rizal', name: 'Rizal', capital: 'Antipolo', heroPos: '50% 50%',
    subtitle: 'Limestone ridges, a pilgrimage city, and the art capital of the Philippines, all within reach of Metro Manila.',
    about: {
      overview: [
        'Rizal is a mountainous province on the western slopes of the southern Sierra Madre, east of Metro Manila and along the northern shore of Laguna de Bay. It was created on June 11, 1901 by Act No. 137 and named for José Rizal.',
        'Antipolo became the provincial capital in 2020, after a law moved it from Pasig.',
      ],
      identity: 'Rizal is where pilgrims, painters and hikers share the hills: Antipolo for devotion, Angono for art, and Baras and Tanay for rock, river and forest.',
      significance: 'The Angono petroglyphs are believed to be among the oldest known artworks in the Philippines, and the Antipolo shrine has drawn pilgrims for four centuries.',
      facts: [
        'The image of Our Lady of Peace and Good Voyage arrived in the Philippines in 1626; the 400th anniversary was marked in June 2026.',
        'The Angono-Binangonan Petroglyphs were reported in March 1965 by National Artist Carlos “Botong” Francisco.',
        'Baras is known for Sikaran, a local martial art.',
        'The windmills of Pililla are among the province’s modern landmarks.',
      ],
    },
    destinations: [
      { name: 'Masungi Georeserve', loc: 'Baras', img: 'dest-1', desc: 'Limestone karst formations and trails in the Sierra Madre foothills, managed as a conservation area and recognised with tourism awards.' },
      { name: 'Pinto Art Museum', loc: 'Antipolo', img: 'dest-2', desc: 'Galleries in mission-style buildings among gardens, exhibiting contemporary and native Filipino art. “Pintô” means “door” in Filipino.' },
      { name: 'Hinulugang Taktak National Park', loc: 'Antipolo', img: 'dest-3', desc: 'A waterfall proclaimed a National Historical Shrine in 1990 under Republic Act No. 6964.' },
      { name: 'Mount Daraitan', loc: 'Tanay', img: 'dest-4', desc: 'A favourite hike in the Sierra Madre foothills of Tanay, often paired with the Tinipak River and Daranak Falls.' },
    ],
    foods: [
      { name: 'Suman', img: 'food-1', desc: 'Antipolo’s best-known sweet. Suman sa ibos is glutinous rice soaked in coconut milk and steamed in tubes of young coconut leaves; roasted cashew (kasuy) and mangoes are the usual companions.' },
      { name: 'Sapin-Sapin', img: 'food-2', desc: 'A layered sticky-rice and coconut dessert, found among the native kakanin sold at Rizal’s pasalubong stops alongside cassava cake and kutsinta.' },
      { name: 'Local Kakanin', img: 'food-3', desc: 'Rice cakes of many kinds, including the bibingka of Cainta, which one food feature billed as the bibingka capital of the Philippines.' },
    ],
    heritage: [
      { name: 'Antipolo Cathedral', loc: 'Antipolo', img: 'heritage-1', desc: 'The National Shrine of Our Lady of Peace and Good Voyage, a destination for pilgrims and for travellers asking for a safe journey. José Rizal visited as a child with his mother.' },
      { name: 'Angono Petroglyphs', loc: 'Angono and Binangonan', img: 'heritage-2', desc: 'A rock shelter engraved with 127 figures, discovered in 1965 and estimated to be thousands of years old. It is managed by the National Museum.' },
      { name: 'Botong Francisco Museum', loc: 'Angono', img: 'heritage-3', desc: 'Angono is often called the art capital of the Philippines. The museum and street murals honour muralist Carlos “Botong” Francisco, near the Blanco Family Museum.' },
    ],
    festivals: [
      { name: 'Higantes Festival', where: 'Angono', desc: 'A parade of towering paper-mâché giants held on the Sunday before the town feast of St. Clement on November 23.' },
      { name: 'Antipolo Pilgrimage', where: 'Antipolo', desc: 'The Maytime pilgrimage, which fills the city through the month of May, earned it the title of pilgrimage capital of the Philippines.' },
      { name: 'Sikaran', where: 'Baras', desc: 'A traditional kicking martial art associated with Baras.' },
    ],
    history: [
      { when: 'c. 3000 BC', title: 'Art on the rock', text: 'The Angono petroglyphs are carved in a rock shelter; the Angono local government dates them to about 3000 BC.' },
      { when: '1626', title: 'The Virgin of Antipolo', text: 'The image of Our Lady of Peace and Good Voyage arrives in the Philippines and comes to rest in Antipolo.' },
      { when: '1853', title: 'Montes de San Mateo', text: 'Spanish authorities create a political-military district of the San Mateo mountains from towns formerly under Tondo and Laguna.' },
      { when: 'June 11, 1901', title: 'Rizal is created', text: 'The Philippine Commission enacts Act No. 137, creating the Province of Rizal.' },
      { when: 'Mar 1965', title: 'Petroglyphs reported', text: 'Carlos “Botong” Francisco reports a rock shelter of ancient engravings to the National Museum.' },
      { when: '2020', title: 'Antipolo becomes capital', text: 'A law signed on June 19, 2020 moves the capital from Pasig to Antipolo.' },
    ],
    gallery: [
      { img: 'hero', caption: 'Rizal' }, { img: 'dest-1', caption: 'Masungi Georeserve' }, { img: 'dest-2', caption: 'Pinto Art Museum' },
      { img: 'heritage-1', caption: 'Antipolo Cathedral' }, { img: 'heritage-2', caption: 'Angono Petroglyphs' }, { img: 'dest-4', caption: 'Mount Daraitan' },
    ],
    closing: 'Come for the pilgrimage, stay for the paintings, and climb until the city goes quiet below you.',
    theme: { a: 'rgba(207,231,201,.9)', b: 'rgba(255,230,211,.85)', c: 'rgba(225,217,245,.7)', dest: 'mosaic', food: 'list', history: 'center', gallery: 'masonry' },
  },

  quezon: {
    slug: 'quezon', name: 'Quezon', capital: 'Lucena', heroPos: '50% 55%',
    subtitle: 'The region’s largest province: harvest festivals, white-sand islands, and a coastline from Tayabas Bay to the Pacific.',
    about: {
      overview: [
        'Quezon stretches across Luzon from Tayabas Bay to the Pacific, rising to the Sierra Madre and reaching out to islands such as Alabat and Jomalig. It is the largest province in CALABARZON.',
        'It was known as Tayabas until 1946, when it was renamed for Manuel L. Quezon, who had served as its governor.',
      ],
      identity: 'Quezon lives by the harvest and the coconut. Its biggest celebrations, from the Pahiyas to the Niyogyugan, turn the province’s crops into art.',
      significance: 'Lucban’s Pahiyas, held every May 15 for San Isidro Labrador, is among the Philippines’ most colourful harvest festivals, and the old towns of Lucban, Sariaya and Tayabas keep Baroque churches and old homes.',
      facts: [
        'The capital moved to Tayabas in 1749, giving the province its old name, and was later transferred to Lucena.',
        'The Kamay ni Hesus shrine in Lucban features a 50-foot statue of Christ and a healing church.',
        'Mount Banahaw, revered by spiritual groups and hikers, straddles Quezon and Laguna.',
        'Coconut is the province’s main source of livelihood.',
      ],
    },
    destinations: [
      { name: 'Borawan Island', loc: 'Padre Burgos', img: 'dest-1', desc: 'Powdery white sand and rugged rock formations, reached by boat from Barangay Campo in Padre Burgos; the name hints at its comparison to Boracay.' },
      { name: 'Kamay ni Hesus Shrine', loc: 'Lucban', img: 'dest-2', desc: 'A pilgrimage site on about five hectares at the foot of Mount Banahaw, with a 50-foot statue of Christ and a healing church.' },
      { name: 'Quezon National Forest Park', loc: 'Atimonan and Pagbilao', img: 'dest-3', desc: 'Now the Quezon Protected Landscape, a 983-hectare park of forest with the zigzag “Eme” road along the Maharlika Highway.' },
      { name: 'Pagbilao Mangrove Forest', loc: 'Pagbilao', img: 'dest-4', desc: 'A 145-hectare mangrove forest in Barangay Ibabang Pagsalbangon, a calm coastal contrast to the hills.' },
    ],
    foods: [
      { name: 'Pancit Habhab', img: 'food-1', desc: 'Lucban’s noodles, made with local miki, served on a banana leaf and eaten without utensils, with a splash of cane vinegar. “Habhab” describes how it is eaten.' },
      { name: 'Lucban Longganisa', img: 'food-2', desc: 'A garlicky, savoury sausage seasoned with oregano and paprika and eaten with vinegar, often at breakfast with fried rice.' },
      { name: 'Puto Bao', img: 'food-3', desc: 'A purple glutinous-rice cake from Unisan and Agdangan, filled with sweet macapuno or coconut. It is easily mistaken for an ube dessert.' },
    ],
    heritage: [
      { name: 'The Pahiyas Festival', loc: 'Lucban', img: 'heritage-1', desc: 'Every May 15, houses are decked with kiping, leaf-shaped rice wafers dyed in bright colours, and with fruit, vegetables and handicrafts, to thank San Isidro Labrador, patron saint of farmers.' },
      { name: 'Old Towns of the Foothills', loc: 'Lucban, Sariaya, Tayabas', img: 'heritage-2', desc: 'Baroque churches and old homes line the heritage towns at the foot of Mount Banahaw. Sariaya is known for its historical houses.' },
      { name: 'Malagonlong Bridge', loc: 'Tayabas', img: 'heritage-3', desc: 'A Spanish-era stone bridge in Tayabas, one of the province’s well-known colonial landmarks.' },
    ],
    festivals: [
      { name: 'Pahiyas Festival', where: 'Lucban', desc: 'Held every May 15 for San Isidro Labrador, it is also observed in Sariaya, Tayabas and other Quezon towns.' },
      { name: 'Niyogyugan Festival', where: 'Quezon province', desc: 'A provincial celebration of the coconut; its name joins “niyog” (coconut) and “yugyog” (to shake).' },
      { name: 'Pasayahan sa Lucena', where: 'Lucena', desc: 'A month-long revelry in the provincial capital every May.' },
    ],
    history: [
      { when: '1749', title: 'Capital at Tayabas', text: 'The provincial capital moves to Tayabas, and the whole province takes its name.' },
      { when: '1878', title: 'A president is born', text: 'Manuel L. Quezon is born in Baler, then part of Tayabas province.' },
      { when: '1901', title: 'Lucena', text: 'The provincial capital is transferred to Lucena.' },
      { when: 'Sept 7, 1946', title: 'Tayabas becomes Quezon', text: 'Republic Act No. 14 renames the province in honour of President Manuel L. Quezon.' },
      { when: '1979', title: 'Aurora separates', text: 'Aurora is separated from Quezon to become a province of its own.' },
      { when: 'Today', title: 'Harvest and pilgrimage', text: 'Each May, Lucban’s Pahiyas turns the town into a living harvest display, while Kamay ni Hesus draws pilgrims year-round.' },
    ],
    gallery: [
      { img: 'hero', caption: 'Quezon' }, { img: 'dest-1', caption: 'Borawan Island' }, { img: 'heritage-1', caption: 'Pahiyas Festival, Lucban' },
      { img: 'dest-2', caption: 'Kamay ni Hesus' }, { img: 'dest-3', caption: 'Quezon National Forest Park' }, { img: 'dest-4', caption: 'Pagbilao Mangrove Forest' },
    ],
    closing: 'Quezon is the long way around Southern Luzon, and the most generous: festival streets, forest roads, and an endless coast.',
    theme: { a: 'rgba(255,223,200,.9)', b: 'rgba(225,217,245,.75)', c: 'rgba(191,229,224,.75)', dest: 'rail', food: 'grid', history: 'center', gallery: 'masonry' },
  },
}

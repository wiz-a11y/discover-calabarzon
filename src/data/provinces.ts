
export type Province = {
  slug: string
  id: string
  number: string
  name: string
  capital: string
  location: string
  tagline: string
  intro: string
  places: string[]
  destinations: string[]
  photo: string
  pos: string
  alt: string
  tint: string
  fallback: string
  geography?: string
  culture?: string
}

const provinceData = [
  {
    slug: 'cavite',
    name: 'Cavite',
    capital: 'Imus',
    tagline: 'Where the republic began.',
    intro: 'Independence was proclaimed in Kawit in 1898. Today the province pairs revolution-era shrines with cool Tagaytay air and a ridge that looks across to Taal.',
    places: ['Tagaytay', 'Aguinaldo Shrine', 'Corregidor Island'],
    photo: '/images/provinces/cavite.jpg',
    pos: '50% 50%',
    alt: 'Tagaytay ridge in Cavite',
    tint: 'rgba(190,224,250,.7)',
    fallback: 'linear-gradient(160deg,#cfe6f7,#ffe3cf)'
  },
  {
    slug: 'laguna',
    name: 'Laguna',
    capital: 'Santa Cruz',
    tagline: 'Lakes, falls, and the town of Rizal’s birth.',
    intro: 'Laguna de Bay shapes its towns. José Rizal was born in Calamba, craftspeople keep Pila’s heritage streets alive, and gorges and crater lakes sit a short drive inland.',
    places: ['Pagsanjan Falls', 'Pila Heritage Town', 'Seven Lakes of San Pablo'],
    photo: '/images/provinces/laguna.jpg',
    pos: '50% 50%',
    alt: 'Waterfalls and lakes of Laguna',
    tint: 'rgba(225,217,245,.8)',
    fallback: 'linear-gradient(160deg,#e3dcf6,#c9eae4)'
  },
  {
    slug: 'batangas',
    name: 'Batangas',
    capital: 'Batangas City',
    tagline: 'Volcano, coffee, and coast.',
    intro: 'Taal’s island volcano rises from its own lake, barako coffee is grown in the uplands, and the southern shoreline holds some of Luzon’s best reefs and white-sand coves.',
    places: ['Taal Volcano', 'Taal Heritage Town', 'Anilao', 'Laiya Beach'],
    photo: '/images/provinces/batangas.jpg',
    pos: '50% 50%',
    alt: 'Anilao and Laiya coastline in Batangas',
    tint: 'rgba(191,229,224,.8)',
    fallback: 'linear-gradient(160deg,#c3e7e2,#d3e9f8)'
  },
  {
    slug: 'rizal',
    name: 'Rizal',
    capital: 'Antipolo',
    tagline: 'Art and limestone above the city.',
    intro: 'Rizal sits closest to Manila yet feels far from it. Galleries and artists fill Angono and Antipolo, while limestone ridges, caves, and falls open up in the hills beyond.',
    places: ['Masungi Georeserve', 'Pinto Art Museum', 'Hinulugang Taktak'],
    photo: '/images/provinces/rizal.jpg',
    pos: '50% 50%',
    alt: 'Masungi Georeserve limestone ridge in Rizal',
    tint: 'rgba(207,231,201,.8)',
    fallback: 'linear-gradient(160deg,#d6ecd0,#ffe6d3)'
  },
  {
    slug: 'quezon',
    name: 'Quezon',
    capital: 'Lucena',
    tagline: 'The region’s widest coast and greenest hills.',
    intro: 'The largest province in CALABARZON runs along the Pacific and the Tayabas Bay. Lucban dresses its houses in rice-and-vegetable decor for the Pahiyas, and island sandbars lie offshore.',
    places: ['Borawan Island', 'Kamay ni Hesus', 'Quezon National Forest Park'],
    photo: '/images/provinces/quezon.jpg',
    pos: '50% 50%',
    alt: 'Borawan Island sandbar in Quezon',
    tint: 'rgba(255,223,200,.8)',
    fallback: 'linear-gradient(160deg,#ffe0c9,#e1d9f5)'
  }
]

export const provinces: Province[] = provinceData.map((p, index) => ({
  ...p,
  id: p.slug,
  number: String(index + 1).padStart(2, '0'),
  location: p.capital,
  destinations: p.places
}))

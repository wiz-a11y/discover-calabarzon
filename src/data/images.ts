export interface ImageSpec {
  src: string
  alt: string
  position?: string
}

const imageRoot = window.location.protocol === 'file:' ? './images/' : '/images/'

const photo = (path: string, alt: string, position = 'center'): ImageSpec => ({
  src: imageRoot + path, alt, position,
})

const provinces: Record<string, ImageSpec> = {
  cavite: photo('places/tagaytay-ridge.webp', 'Taal Lake beyond the forested Tagaytay ridge'),
  laguna: photo('places/pagsanjan-falls.webp', 'Pagsanjan Falls dropping into a forest pool'),
  batangas: photo('places/taal-volcano.webp', 'Volcano Island and the waters of Taal Lake'),
  rizal: photo('places/masungi-ridges.webp', 'Limestone formations and a rope trail at Masungi'),
  quezon: photo('places/borawan-coast.webp', 'Limestone cliffs on the shore of Borawan Beach'),
}

const scenes: Record<string, ImageSpec> = {
  places: provinces.batangas,
  food: photo('food/batangas-lomi.webp', 'A bowl of Batangas lomi with egg, scallions, and crisp pork', '65% center'),
  history: photo('history/aguinaldo-shrine.webp', 'The facade and tower of the Aguinaldo Shrine in Kawit'),
  heritage: photo('heritage/lucban-pahiyas.webp', 'Rice-wafer decorations hanging from a house during Pahiyas', '60% center'),
  about: provinces.quezon,
}

const festivals: Record<string, ImageSpec> = {
  pahiyas: scenes.heritage,
  anilag: photo('heritage/anilag.webp', 'Dancers in a harvest procession in Laguna'),
  'parada-lechon': photo('heritage/lechon.webp', 'A costumed lechon on a parade cart in Balayan'),
  higantes: photo('heritage/higantes.webp', 'Painted festival giants above the crowd in Angono'),
  regada: photo('heritage/regada.webp', 'Fiesta visitors under a shower of water in Cavite'),
}

export const images = {
  festivals,
  provinces, scenes,
  cover: photo('places/taal-dawn.webp', 'Illustrated dawn view across Taal Lake'),
  reef: photo('places/anilao-reef.webp', 'A diver above a coral reef in Anilao'),
  embroidery: photo('heritage/lumban-embroidery.webp', 'Hands embroidering flowers on fine cloth'),
}

export const foodImage = (id: string, name: string): ImageSpec =>
  id === 'lomi' ? scenes.food : photo(`food/${id}.webp`, name)

/** Generated cloud assets (procedural SVG). Replace the files, not the paths. */
export const clouds = {
  layer1: '/images/clouds/cloud-layer-1.svg',
  layer2: '/images/clouds/cloud-layer-2.svg',
  layer3: '/images/clouds/cloud-layer-3.svg',
  transition: '/images/clouds/cloud-transition.svg',
}


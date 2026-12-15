export interface Scene {
  id: string
  num: string
  title: string
  text: string
  cta: string
  path: string
}

export const scenes: Scene[] = [
  {
    id: 'places',
    num: '02',
    title: 'Places',
    text: 'From volcanic landscapes and mountain ridges to peaceful lakes and beautiful coastlines, explore the natural destinations of CALABARZON.',
    cta: 'Explore destinations',
    path: '/places',
  },
  {
    id: 'food',
    num: '03',
    title: 'Food',
    text: 'Discover the flavors of Southern Luzon, from traditional local dishes to beloved delicacies passed down through generations.',
    cta: 'Explore local food',
    path: '/food',
  },
  {
    id: 'history',
    num: '04',
    title: 'History',
    text: 'Travel through the stories of revolution, national heroes, and historical landmarks that shaped the region.',
    cta: 'Explore history',
    path: '/history',
  },
  {
    id: 'heritage',
    num: '05',
    title: 'Heritage',
    text: 'Experience the traditions, craftsmanship, festivals, and cultural identity passed down through generations.',
    cta: 'Explore heritage',
    path: '/heritage',
  },
  {
    id: 'about',
    num: '06',
    title: 'About Calabarzon',
    text: 'Five provinces connected by landscapes, stories, traditions, and a shared cultural identity.',
    cta: 'Learn more',
    path: '/about',
  },
]

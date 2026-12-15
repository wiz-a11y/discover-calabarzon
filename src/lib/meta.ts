import { content } from '../data/provinceContent'

export type Meta = { title: string; description: string }
const SITE = 'DISCOVER CALABARZON'
const PAGES: Record<string, Meta> = {
  '/': { title: `${SITE}: Southern Luzon, Philippines`, description: 'An interactive journey through Cavite, Laguna, Batangas, Rizal and Quezon: destinations, food, heritage and history.' },
  '/about': { title: `About CALABARZON | ${SITE}`, description: 'CALABARZON is Region IV-A in Southern Luzon: five provinces, one extraordinary region.' },
  '/places': { title: `Places | ${SITE}`, description: 'Destinations across Cavite, Laguna, Batangas, Rizal and Quezon, from waterfalls and volcanoes to heritage towns.' },
  '/food': { title: `Food | ${SITE}`, description: 'Traditional dishes and delicacies of CALABARZON, with the ingredients that go into them.' },
  '/heritage': { title: `Heritage and culture | ${SITE}`, description: 'Landmarks, churches, festivals and living traditions of Cavite, Laguna, Batangas, Rizal and Quezon.' },
  '/history': { title: `History | ${SITE}`, description: 'A timeline through the history of each CALABARZON province, from the Spanish era to today.' },
}

/** Title and description for a route. Province pages take theirs from the province content. */
export function metaFor(pathname: string): Meta {
  const m = pathname.match(/^\/province\/([a-z]+)\/?$/)
  if (m && content[m[1]]) { const c = content[m[1]]; return { title: `${c.name}: destinations, food, heritage and history | ${SITE}`, description: c.subtitle } }
  return PAGES[pathname.replace(/\/+$/, '') || '/'] ?? PAGES['/']
}

const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', value)
}
export function applyMeta(m: Meta) {
  document.title = m.title
  setMeta('name', 'description', m.description); setMeta('property', 'og:title', m.title); setMeta('property', 'og:description', m.description); setMeta('property', 'og:type', 'website')
}

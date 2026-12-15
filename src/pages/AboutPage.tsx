import PageHero from '../components/PageHero'
import AboutBody from '../components/AboutBody'
import { usePageTitle } from '../hooks/usePageTitle'

export default function AboutPage() {
  usePageTitle('About')
  return (
    <>
      <PageHero
        variant="about"
        eyebrow="06 / About"
        meta="Region IV-A"
        lines={['About', 'the project.']}
        lede="A guide to the natural beauty, historical landmarks, food, and cultural heritage of Southern Luzon."
      />
      <AboutBody />
    </>
  )
}

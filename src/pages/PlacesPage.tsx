import PageHero from '../components/PageHero'
import PlacesSection from '../components/PlacesSection'
import { usePageTitle } from '../hooks/usePageTitle'

export default function PlacesPage() {
  usePageTitle('Places')
  return (
    <>
      <PageHero
        variant="places"
        eyebrow="02 / Places"
        meta="Cavite · Laguna · Batangas · Rizal · Quezon"
        lines={['Five provinces,', 'five ways in.']}
        lede="From a restless volcano to a quiet lakeside shrine, each province of Southern Luzon opens onto a different landscape. Start anywhere."
      />
      <PlacesSection />
    </>
  )
}

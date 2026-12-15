import PageHero from '../components/PageHero'
import FestivalShowcase from '../components/FestivalShowcase'
import CultureGrid from '../components/CultureGrid'
import { festivals } from '../data/heritage'
import { usePageTitle } from '../hooks/usePageTitle'

export default function HeritagePage() {
  usePageTitle('Heritage & Festivals')
  return (
    <>
      <PageHero
        variant="heritage"
        eyebrow="05 / Heritage & Festivals"
        meta={`${festivals.length} festivals`}
        lines={['Living', 'traditions.']}
        lede="Giant papier-mâché figures, roasted pigs in costume, houses draped in rice wafers. The culture of Calabarzon is something you join, not just watch."
      />
      <FestivalShowcase />
      <CultureGrid />
    </>
  )
}

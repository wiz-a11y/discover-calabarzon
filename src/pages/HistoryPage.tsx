import PageHero from '../components/PageHero'
import HistorySection from '../components/HistorySection'
import { history } from '../data/history'
import { usePageTitle } from '../hooks/usePageTitle'

export default function HistoryPage() {
  usePageTitle('History')
  return (
    <>
      <PageHero
        variant="history"
        eyebrow="04 / History"
        meta={`${history.length} moments`}
        lines={['Layers of', 'time.']}
        lede="From an ancient inscription to a proclamation of independence, from a rebuilt town to rock carvings thousands of years old. Follow the line down."
      />
      <HistorySection />
    </>
  )
}

import PageHero from '../components/PageHero'
import FoodSection from '../components/FoodSection'
import { foods } from '../data/foods'
import { usePageTitle } from '../hooks/usePageTitle'

export default function FoodPage() {
  usePageTitle('Food')
  return (
    <>
      <PageHero
        variant="food"
        eyebrow="03 / Food"
        meta={`${foods.length} dishes, sweets and drinks`}
        lines={['Taste the', 'region.']}
        lede="Coconut pies from Laguna, noodles from Batangas, sausages from Lucban. Scroll sideways through the region one province at a time."
      />
      <FoodSection />
    </>
  )
}

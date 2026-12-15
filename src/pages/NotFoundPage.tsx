import PageHero from '../components/PageHero'
import TransitionLink from '../components/TransitionLink'
import { usePageTitle } from '../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <PageHero
      variant="notfound"
      eyebrow="404"
      lines={['Lost in', 'Luzon.']}
      lede="That page does not exist, but the rest of the region does."
    >
      <TransitionLink to="/" className="hero__cta">
        Return home
      </TransitionLink>
    </PageHero>
  )
}

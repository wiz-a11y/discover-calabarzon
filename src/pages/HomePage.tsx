import { useLayoutEffect, useRef, useState } from 'react'
import Hero from '../components/Hero'
import HomeIntro from '../components/HomeIntro'
import ProvinceDialog from '../components/ProvinceDialog'
import type { Province } from '../data/provinces'
import { usePageTitle } from '../hooks/usePageTitle'
import { animateHome } from '../animations/homeAnimations'
import '../styles/home.css'

export default function HomePage() {
  usePageTitle()
  const root = useRef<HTMLDivElement>(null)
  const [selected, setSelected] = useState<Province | null>(null)

  useLayoutEffect(() => {
    if (root.current) return animateHome(root.current)
  }, [])

  return (
    <div className="home" ref={root}>
      <Hero />
      <HomeIntro onSelect={setSelected} />
      <ProvinceDialog province={selected} onClose={() => setSelected(null)} />
    </div>
  )
}

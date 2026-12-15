import { Link } from 'react-router-dom'
import { content, order } from '../data/provinceContent'
import { credits } from '../data/credits'
import { useLenis } from '../lib/smoothScroll'
import './Footer.css'

const PAGES: [string, string][] = [['/', 'Home'], ['/about', 'About'], ['/places', 'Places'], ['/food', 'Food'], ['/heritage', 'Heritage'], ['/history', 'History']]

export default function Footer() {
  const lenis = useLenis()
  const top = () => (lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: 'smooth' }))
  return (
    <footer className="ft">
      <div className="ft-in">
        <div className="ft-brand">
          <strong>DISCOVER CALABARZON</strong>
          <p>Cavite, Laguna, Batangas, Rizal and Quezon: five provinces of Southern Luzon, Philippines.</p>
          <button className="ft-top" onClick={top}>Back to top ↑</button>
        </div>
        <nav aria-label="Pages"><h2>Explore</h2><ul>{PAGES.map(([to, label]) => <li key={to}><Link to={to}>{label}</Link></li>)}</ul></nav>
        <nav aria-label="Provinces"><h2>Provinces</h2><ul>{order.map(s => <li key={s}><Link to={`/province/${s}`}>{content[s].name}</Link></li>)}</ul></nav>
        <div className="ft-credits"><h2>Credits and references</h2><p>{credits.sources}</p>{credits.extra.map(c => <p key={c}>{c}</p>)}</div>
      </div>
      <p className="ft-fine">© {new Date().getFullYear()} DISCOVER CALABARZON. A cultural tourism project.</p>
    </footer>
  )
}

import type { CSSProperties } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { content, order } from '../data/provinceContent'
import { geo } from '../data/provinceGeo'
import { provinceIndex } from '../data/provinceIndex'
import { RETURN_KEY, openProvince } from '../lib/transition'
import { RegionShell } from '../components/region/Region'

const FRAG: [string, string][] = [['CA', 'cavite'], ['LA', 'laguna'], ['BA', 'batangas'], ['R', 'rizal'], ['ZON', 'quezon']]   // CA-LA-BA-R-ZON

export default function About() {
  const nav = useNavigate()
  return (
    <RegionShell kicker="About" title="A region of culture, nature, and history" sub="CALABARZON is Region IV-A in Southern Luzon, five provinces around the southern edge of Manila.">
      <ul className="ab-name" aria-label="The name CALABARZON, built from its provinces">
        {FRAG.map(([f, s]) => <li key={s}><button onClick={() => openProvince(s)} aria-label={`${content[s].name}: open the province`}><strong>{f}</strong><span>{content[s].name}</span></button></li>)}
      </ul>
      <p className="ab-lead">The name is built from Cavite, Laguna, Batangas, Rizal and Quezon. Each province has a character of its own, from the revolution’s first shrines to volcano and reef, lakes and craft towns, art and limestone, forest and coast.</p>
      <div className="ab-grid">
        {order.map(s => { const c = content[s], g = geo[s]; return (
          <button key={s} className="ab-card" onClick={() => openProvince(s)} style={{ background: `linear-gradient(150deg, ${c.theme.a}, ${c.theme.b})` } as CSSProperties}>
            <h2>{c.name}</h2>
            <p className="tag">{provinceIndex.find(p => p.slug === s)?.tagline}</p>
            <dl><dt>Capital</dt><dd>{c.capital}</dd><dt>Area</dt><dd>about {g.areaKm2.toLocaleString('en-PH')} km²</dd><dt>Population</dt><dd>{g.pop2020.toLocaleString('en-PH')} <small>(2020{g.note ? `, ${g.note.toLowerCase()}` : ''})</small></dd></dl>
            <em>Open the province →</em>
          </button>) })}
      </div>
      <div className="ab-links">
        <Link className="pv-btn glass" to="/places"><span>Browse all places</span></Link>
        <button className="pv-btn pv-btn-solid" onClick={() => { sessionStorage.setItem(RETURN_KEY, 'globe'); nav('/') }}><span>Return to the globe</span></button>
      </div>
    </RegionShell>
  )
}

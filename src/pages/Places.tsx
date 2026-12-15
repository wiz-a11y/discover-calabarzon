import { useMemo, useState } from 'react'
import { content, order } from '../data/provinceContent'
import { transition } from '../lib/transition'
import DestinationExplorer from '../components/explore/DestinationExplorer'
import type { Item } from '../components/explore/Viewer'
import '../components/explore/explore.css'
import './Places.css'

// All destinations of the five provinces in one draggable 3D rail, filterable by province.
export default function Places() {
  const [f, setF] = useState<string>('all')
  const all = useMemo<Item[]>(() => order.flatMap(s => content[s].destinations.map(d => ({ slug: s, ...d }))), [])
  const items = f === 'all' ? all : all.filter(x => x.slug === f)
  const open = (slug: string) => transition.start({ slug, x: window.innerWidth, y: window.innerHeight / 2, mode: 'slide' })
  return (
    <div className="pl">
      <header className="pl-head">
        <p className="ex-loc">Places</p>
        <h1>Places that take your breath away</h1>
        <p>{all.length} destinations across five provinces. Drag the rail, choose a place to step inside it, or open a whole province.</p>
        <div className="pl-filter" role="group" aria-label="Filter by province">
          <button className={f === 'all' ? 'on' : ''} onClick={() => setF('all')}>All</button>
          {order.map(s => <button key={s} className={f === s ? 'on' : ''} onClick={() => setF(s)}>{content[s].name}</button>)}
        </div>
      </header>
      <DestinationExplorer key={f} items={items} showProvince />
      <section className="pl-prov" aria-label="Provinces">
        {order.map(s => (
          <button key={s} className="pl-card glass" onClick={() => open(s)} style={{ ['--ta' as string]: content[s].theme.a, ['--tb' as string]: content[s].theme.b }}>
            <strong>{content[s].name}</strong><span>{content[s].destinations.length} destinations · {content[s].capital}</span><em>Open the province →</em>
          </button>))}
      </section>
    </div>
  )
}

import { useState } from 'react'
import type { Festival, Heritage } from '../../data/provinceContent'
import ProvPhoto from '../province/ProvPhoto'
import { facts } from './Viewer'
import { useZoom } from '../lightbox/Lightbox'

// A small digital museum: step through the exhibits (a dolly-in transition between rooms), pick a plaque point to read it,
// and flip the festival cards in the "living traditions" hall.
export default function HeritageMuseum({ slug, exhibits, festivals }: { slug: string; exhibits: Heritage[]; festivals: Festival[] }) {
  const [i, setI] = useState(0), [pt, setPt] = useState(0), [flip, setFlip] = useState<number | null>(null)
  const ex = exhibits[i], fs = facts(ex.desc)
  const zoom = useZoom()
  const zItems = exhibits.map(e => ({ srcs: [`/images/${slug}/${e.img}.jpg`], alt: `${e.name}, ${e.loc}`, caption: `${e.name}, ${e.loc}` }))
  const go = (n: number) => { setI((n + exhibits.length) % exhibits.length); setPt(0) }
  return (
    <div className="hm">
      <div className="hm-hall">
        <ol className="hm-rooms" aria-label="Exhibits">
          {exhibits.map((e, k) => <li key={e.name}><button className={k === i ? 'on' : ''} onClick={() => go(k)} aria-current={k === i}><i>{k + 1}</i><span>{e.name}</span></button></li>)}
        </ol>
        <div className="hm-wall">
          <div className="hm-spot" aria-hidden />
          <div className="hm-frame"><div className="hm-art" key={ex.name} {...zoom(zItems, i)}><ProvPhoto srcs={[`/images/${slug}/${ex.img}.jpg`]} alt={`${ex.name}, ${ex.loc}`} label={ex.name} eager /></div></div>
          <div className="hm-arrows"><button onClick={() => go(i - 1)} aria-label="Previous exhibit">←</button><button onClick={() => go(i + 1)} aria-label="Next exhibit">→</button></div>
        </div>
        <article className="hm-plaque glass" key={`p-${ex.name}`}>
          <p className="ex-loc">{ex.loc}</p>
          <h3>{ex.name}</h3>
          <div className="hm-pts" role="tablist" aria-label="Plaque points">{fs.map((_, k) => <button key={k} role="tab" aria-selected={k === pt} className={k === pt ? 'on' : ''} onClick={() => setPt(k)}>{k + 1}</button>)}</div>
          <p className="hm-text">{fs[pt]}</p>
        </article>
      </div>
      <h3 className="hm-sub">Living traditions</h3>
      <ul className="hm-fest">
        {festivals.map((f, k) => (
          <li key={f.name}>
            <button className={`hm-flip${flip === k ? ' on' : ''}`} onClick={() => setFlip(flip === k ? null : k)} aria-pressed={flip === k} aria-label={`${f.name}: tap to ${flip === k ? 'hide' : 'read'} the story`}>
              <span className="hm-face hm-front"><em>{f.where}</em><strong>{f.name}</strong><small>Tap to turn over</small></span>
              <span className="hm-face hm-back"><p>{f.desc}</p></span>
            </button>
          </li>))}
      </ul>
    </div>
  )
}

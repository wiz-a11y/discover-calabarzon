import { useRef, useState } from 'react'
import { reduced } from '../../lib/smoothScroll'
import { foodDetails } from '../../data/foodDetails'
import type { Food } from '../../data/provinceContent'
import ProvPhoto from '../province/ProvPhoto'
import { useZoom } from '../lightbox/Lightbox'

// One dish at a time on a floating "plate": tilt it with the mouse, tap the ingredient hotspots to learn what goes into it,
// and move between dishes with the tabs, arrows or keyboard.
export default function FoodShowcase({ slug, foods }: { slug: string; foods: Food[] }) {
  const [i, setI] = useState(0), [ing, setIng] = useState<number | null>(null)
  const stage = useRef<HTMLDivElement>(null), rm = reduced()
  const f = foods[i], list = foodDetails[f.name] ?? []
  const zoom = useZoom()
  const zItems = foods.map(d => ({ srcs: [`/images/${slug}/${d.img}.jpg`], alt: d.name, caption: d.name }))
  const pick = (n: number) => { setI((n + foods.length) % foods.length); setIng(null) }
  const tilt = (e: React.PointerEvent) => {
    if (rm || e.pointerType === 'touch' || !stage.current) return
    const r = stage.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
    stage.current.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`); stage.current.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`)
  }
  const reset = () => { stage.current?.style.removeProperty('--ry'); stage.current?.style.removeProperty('--rx') }
  const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowRight') pick(i + 1); if (e.key === 'ArrowLeft') pick(i - 1) }

  return (
    <div className="fs" onKeyDown={key}>
      <div className="fs-stage" ref={stage} onPointerMove={tilt} onPointerLeave={reset}>
        <div className="fs-plate">
          {foods.map((d, k) => <div className={`fs-slide${k === i ? ' on' : ''}`} key={d.name} aria-hidden={k !== i} {...(k === i ? zoom(zItems, k) : {})}><ProvPhoto srcs={[`/images/${slug}/${d.img}.jpg`]} alt={d.name} label={d.name} /></div>)}
        </div>
        <ul className="fs-spots" aria-label={`Ingredients of ${f.name}`}>
          {list.map((x, k) => {
            const a = (-90 + (k * 360) / list.length) * (Math.PI / 180)
            return (<li key={x.name} style={{ ['--x' as string]: `${50 + 47 * Math.cos(a)}%`, ['--y' as string]: `${50 + 45 * Math.sin(a)}%` }}>
              <button className={ing === k ? 'on' : ''} onClick={() => setIng(ing === k ? null : k)} aria-pressed={ing === k}><i aria-hidden />{x.name}</button></li>)
          })}
        </ul>
      </div>
      <div className="fs-info" key={f.name}>
        <p className="ex-loc">{i + 1} of {foods.length}</p>
        <h3>{f.name}</h3>
        <p className="fs-desc">{ing !== null && list[ing]?.note ? list[ing].note : f.desc}</p>
        {ing !== null && <p className="fs-ing"><b>{list[ing].name}</b>{list[ing].note ? '' : ' is one of the ingredients; tap another to learn more.'}</p>}
        {list.length > 0 && ing === null && <p className="fs-tip">Tap an ingredient around the dish.</p>}
        <div className="fs-tabs" role="tablist" aria-label="Dishes">
          {foods.map((d, k) => <button key={d.name} role="tab" aria-selected={k === i} className={k === i ? 'on' : ''} onClick={() => pick(k)}>{d.name}</button>)}
        </div>
        <div className="fs-arrows"><button onClick={() => pick(i - 1)} aria-label="Previous dish">←</button><button onClick={() => pick(i + 1)} aria-label="Next dish">→</button></div>
      </div>
    </div>
  )
}

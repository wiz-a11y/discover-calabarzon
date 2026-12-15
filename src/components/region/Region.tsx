import type { CSSProperties, ReactNode } from 'react'
import { content, order } from '../../data/provinceContent'
import { openProvince } from '../../lib/transition'
import '../explore/explore.css'
import './Region.css'

// Shared frame for the About / Food / Heritage / History pages: a title, a province switcher, and the interactive section for that province.
export function RegionShell({ kicker, title, sub, slug, children }: { kicker: string; title: string; sub: string; slug?: string; children: ReactNode }) {
  const t = content[slug ?? order[0]].theme
  return (
    <div className="rg" style={{ ['--ta' as string]: t.a, ['--tb' as string]: t.b, ['--tc' as string]: t.c } as CSSProperties}>
      <header className="rg-head"><p className="ex-loc">{kicker}</p><h1>{title}</h1><p>{sub}</p></header>
      {children}
    </div>
  )
}

export function ProvinceTabs({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  return (
    <div className="rg-tabs" role="tablist" aria-label="Choose a province">
      {order.map(s => <button key={s} role="tab" aria-selected={s === value} className={s === value ? 'on' : ''} onClick={() => onChange(s)}>{content[s].name}</button>)}
    </div>
  )
}

export function OpenProvince({ slug }: { slug: string }) {
  return <p className="rg-more"><button onClick={() => openProvince(slug)}>See everything about {content[slug].name} →</button></p>
}

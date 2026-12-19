import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { reduced } from '../../lib/smoothScroll'
import { groupByCoord, pointInPolys, type Boundary } from '../../lib/mapGeo'
import { destCoords } from '../../data/destinationCoords'
import ProvPhoto from '../province/ProvPhoto'
import ErrorBoundary from '../ErrorBoundary'
import { useZoom } from '../lightbox/Lightbox'
import { facts, type Item } from '../explore/Viewer'
import type { MapCtrl, MapMarker } from './ProvinceMap3D'
import './map.css'

const ProvinceMap3D = lazy(() => import('./ProvinceMap3D'))
const hasWebGL = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false } }

// The outline file is loaded once. A missing file (the dev server answers with the web page instead) means "no map": the section then
// stays hidden in production rather than drawing an inaccurate shape.
let cache: Promise<Boundary | null> | null = null
const loadBoundary = () => (cache ??= fetch('/data/calabarzon-provinces.json').then(async r => {
  if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null
  const j = (await r.json()) as Boundary; return j?.provinces ? j : null
}).catch(() => null).then(b => { if (!b) cache = null; return b }))

export default function MapSection({ slug, name, items, tint }: { slug: string; name: string; items: Item[]; tint: string }) {
  const [boundary, setBoundary] = useState<Boundary | null | undefined>(undefined)
  const [selected, setSelected] = useState<string | null>(null), [hover, setHover] = useState<string | null>(null)
  const [mount, setMount] = useState(false), [running, setRunning] = useState(false)
  const stage = useRef<HTMLDivElement>(null), tip = useRef<HTMLDivElement>(null), ctrl = useRef<MapCtrl | null>(null)
  const rm = useMemo(() => reduced(), []), gl = useMemo(() => hasWebGL(), [])
  const dev = !!(import.meta as any).env?.DEV
  const zoom = useZoom()
  const zItems = useMemo(() => items.map(x => ({ srcs: [`/images/${x.slug}/${x.img}.jpg`], alt: `${x.name}, ${x.loc}`, caption: `${x.name}, ${x.loc}` })), [items])

  useEffect(() => { let alive = true; loadBoundary().then(b => { if (alive) setBoundary(b) }); return () => { alive = false } }, [])
  useEffect(() => {
    const el = stage.current; if (!el) return
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) setMount(true) }, { rootMargin: '600px 0px' })
    const vis = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: '60px 0px' })
    near.observe(el); vis.observe(el); return () => { near.disconnect(); vis.disconnect() }
  }, [boundary])
  useEffect(() => { if (boundary) { const id = requestAnimationFrame(() => ScrollTrigger.refresh()); return () => cancelAnimationFrame(id) } }, [boundary])   // the section appears after loading: re-measure the page

  const { markers, coordOf } = useMemo(() => {
    const placed = items.map((it, i) => ({ i, c: destCoords[`${it.slug}/${it.img}`] })).filter((x): x is { i: number; c: NonNullable<typeof x.c> } => !!x.c)
    const groups = groupByCoord(placed.map(x => ({ lat: x.c.lat, lon: x.c.lon })))
    const ms: MapMarker[] = groups.map((g, k) => ({ key: `m${k}`, lat: g.lat, lon: g.lon, indices: g.indices.map(j => placed[j].i), names: g.indices.map(j => items[placed[j].i].name), precision: placed[g.indices[0]].c.precision }))
    return { markers: ms, coordOf: (i: number) => destCoords[`${items[i].slug}/${items[i].img}`] }
  }, [items])

  // development check: every town/site marker should fall inside its province outline (islands and offshore features may not)
  useEffect(() => {
    if (!dev || !boundary?.provinces[slug]) return
    console.table(items.map((it, i) => { const c = coordOf(i); return c ? { destination: it.name, precision: c.precision, inside_outline: pointInPolys(c.lon, c.lat, boundary.provinces[slug]) } : { destination: it.name, precision: 'no coordinates', inside_outline: '' } }))
  }, [dev, boundary, slug, items, coordOf])

  if (boundary === undefined) return null                       // still loading
  if (boundary === null) return dev ? <MissingNotice /> : null   // no file: never draw an inaccurate map
  const sel = markers.find(m => m.key === selected) ?? null, tipM = markers.find(m => m.key === (hover ?? selected)) ?? null

  return (
    <section className="pv-sec pv-map" aria-label={`${name} map`}>
      <div className="pv-wrap">
        <header className="pv-head"><h2 className="pv-title-mask"><span>Explore the map</span></h2><p>Turn {name} around, hover a marker to preview a place, then click it to fly there.</p></header>
        <div className="mp" ref={stage}>
          <div className="mp-canvas">
            {gl && boundary && mount && (
              <ErrorBoundary label="map" message="The 3D map could not start on this device. The destinations below are still available."><Suspense fallback={null}>
                <ProvinceMap3D slug={slug} boundary={boundary} markers={markers} tint={tint} selected={selected} hover={hover} onSelect={setSelected} onHover={setHover} tipEl={tip} ctrlRef={ctrl} reduced={rm} running={running} />
              </Suspense></ErrorBoundary>)}
            {!gl && <p className="mp-note">Your browser can’t display the 3D map. The destinations below are still available.</p>}
            {boundary === undefined && <p className="mp-note">Loading the map…</p>}
          </div>
          <div className="mp-tip glass" ref={tip} aria-hidden>
            {tipM && <><ProvPhoto srcs={[`/images/${items[tipM.indices[0]].slug}/${items[tipM.indices[0]].img}.jpg`]} alt="" label={tipM.names[0]} /><div><strong>{tipM.names.join(' · ')}</strong><span>{items[tipM.indices[0]].loc}</span></div></>}
          </div>
          <aside className="mp-ctl" aria-label="Map controls">
            <button className="glass" onClick={() => ctrl.current?.zoomBy(0.78)} aria-label="Zoom in">+</button>
            <button className="glass" onClick={() => ctrl.current?.zoomBy(1.28)} aria-label="Zoom out">−</button>
            <button className="glass" onClick={() => { setSelected(null); ctrl.current?.reset() }} aria-label="Reset the camera"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" /></svg></button>
          </aside>
          {sel && (
            <article className="mp-panel glass" aria-live="polite">
              <button className="mp-x" onClick={() => setSelected(null)} aria-label="Close"><i /><i /></button>
              {sel.indices.map(i => (
                <div className="mp-item" key={i}>
                  <div className="mp-img" {...zoom(zItems, i)}><ProvPhoto srcs={[`/images/${items[i].slug}/${items[i].img}.jpg`]} alt={items[i].name} label={items[i].name} /></div>
                  <div>
                    <p className="ex-loc">{items[i].loc}</p><h3>{items[i].name}</h3>
                    <p className="mp-desc">{facts(items[i].desc)[0]}</p>
                    <p className="mp-prec">{coordOf(i).precision === 'site' ? 'Marker at the place itself.' : coordOf(i).precision === 'town' ? 'Marker at the centre of the town: no published site coordinates were found.' : 'Approximate marker for this stretch of coast or offshore feature.'}</p>
                  </div>
                </div>))}
            </article>)}
          <p className="mp-hint">Drag to rotate · scroll or pinch to zoom</p>
        </div>
        <p className="mp-legend">Outline: {boundary?.meta?.source ?? 'official boundary data'}. Marker positions come from published coordinates. Dashed routes show a suggested visiting order, not roads.</p>
      </div>
    </section>
  )
}

function MissingNotice() {
  return (
    <section className="pv-sec pv-map"><div className="pv-wrap"><p className="mp-missing">
      <b>Map not available yet (development notice).</b> The province outlines file <code>public/data/calabarzon-provinces.json</code> is missing. Create it with <code>node scripts/prepare-map-data.mjs</code> (see <code>public/data/README.txt</code>). In production this section stays hidden until the file exists.
    </p></div></section>
  )
}

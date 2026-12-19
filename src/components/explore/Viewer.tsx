import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { reduced, useLenis } from '../../lib/smoothScroll'
import ProvPhoto from '../province/ProvPhoto'
import { useDialogFocus } from '../../lib/useDialogFocus'
import { lockScroll } from '../../lib/scrollLock'
import { useZoom } from '../lightbox/Lightbox'

export type Item = { slug: string; name: string; loc: string; desc: string; img: string }
export const facts = (d: string) => d.split(/(?<=[.!?])\s+/).filter(Boolean)

// Fullscreen destination experience: opens from the tile you clicked, mouse-parallax photo, highlights that move the camera,
// previous/next with a wipe, keyboard control (Esc, arrows). Scrolling the page is paused while it is open.
export default function Viewer({ items, index, onIndex, onClose, province }: {
  items: Item[]; index: number; onIndex: (i: number) => void; onClose: () => void; province?: string }) {
  const root = useRef<HTMLDivElement>(null), art = useRef<HTMLDivElement>(null)
  const lenis = useLenis(), rm = reduced()
  const [fi, setFi] = useState(0)
  const dir = useRef(1), closing = useRef(false), first = useRef(true)
  const it = items[index], fs = facts(it.desc)

  useEffect(() => lockScroll(lenis), [lenis])
  const zoom = useZoom()
  const zItems = items.map(x => ({ srcs: [`/images/${x.slug}/${x.img}.jpg`], alt: `${x.name}, ${x.loc}`, caption: `${x.name}, ${x.loc}` }))
  useDialogFocus(root)

  const close = () => {
    if (closing.current) return; closing.current = true
    if (rm || !root.current) return onClose()
    gsap.to(root.current, { opacity: 0, duration: 0.25, ease: 'power1.out', onComplete: onClose })
  }
  const go = (d: number) => { dir.current = d; setFi(0); onIndex((index + d + items.length) % items.length) }

  useLayoutEffect(() => {
    if (rm || !root.current) return
    if (first.current) {
      first.current = false
      gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power1.out' })
    } else if (art.current) {
      gsap.fromTo(art.current, { clipPath: dir.current > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)', duration: 0.9, ease: 'power4.inOut' })
    }
    gsap.fromTo('.vw-panel > *', { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'power3.out', delay: 0.3, clearProps: 'transform,opacity' })
  }, [index, rm])

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })

  const move = (e: React.PointerEvent) => {
    if (rm || e.pointerType === 'touch' || !root.current) return
    root.current.style.setProperty('--mx', String((e.clientX / window.innerWidth - 0.5).toFixed(3)))
    root.current.style.setProperty('--my', String((e.clientY / window.innerHeight - 0.5).toFixed(3)))
  }

  return (
    <div className="vw" ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={it.name} onPointerMove={move}>
      <div className="vw-art" ref={art}>
        <div className="vw-cam">
          <div className="vw-par" {...zoom(zItems, index)}><ProvPhoto srcs={[`/images/${it.slug}/${it.img}.jpg`]} alt={`${it.name}, ${it.loc}`} label={it.name} eager /></div>
        </div>
        <div className="vw-shade" />
      </div>
      <aside className="vw-panel glass">
        <p className="ex-loc">{province ? `${province} · ` : ''}{it.loc}</p>
        <h3>{it.name}</h3>
        <p className="vw-count">{index + 1} of {items.length}</p>
        <ul className="vw-facts" aria-label="Highlights">
          {fs.map((f, i) => (
            <li key={i}><button className={i === fi ? 'on' : ''} onClick={() => setFi(i)} aria-pressed={i === fi}><i>{i + 1}</i><span>{f}</span></button></li>))}
        </ul>
      </aside>
      <button className="vw-x glass" onClick={close} aria-label="Close">×</button>
      <div className="vw-nav"><button className="glass" onClick={() => go(-1)} aria-label="Previous destination">←</button><button className="glass" onClick={() => go(1)} aria-label="Next destination">→</button></div>
    </div>
  )
}

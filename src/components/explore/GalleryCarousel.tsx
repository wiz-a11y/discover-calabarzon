import { useCallback, useEffect, useRef, useState } from 'react'
import { reduced } from '../../lib/smoothScroll'
import ProvPhoto from '../province/ProvPhoto'
import { useLightbox } from '../lightbox/Lightbox'

type Pic = { srcs: string[]; caption: string }

// A 3D ring of photographs. Drag or swipe to turn it (with momentum), use the arrow keys, click the front photo for a fullscreen
// lightbox with zoom, pan and keyboard navigation.
export default function GalleryCarousel({ pics, name }: { pics: Pic[]; name: string }) {
  const n = pics.length, step = 360 / n
  const ring = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null)
  const st = useRef({ rot: 0, v: 0, drag: false, lastX: 0, moved: 0, raf: 0, target: null as number | null, R: 520 })
  const [front, setFront] = useState(0), [R, setR] = useState(520)
  const { open: openLb } = useLightbox()
  const rm = reduced()

  const apply = useCallback(() => {
    const s = st.current
    if (ring.current) ring.current.style.transform = `translateZ(${-s.R}px) rotateY(${s.rot}deg)`
    const f = ((Math.round(-s.rot / step) % n) + n) % n
    setFront(p => (p === f ? p : f))
  }, [n, step])

  const loop = useCallback(() => {
    const s = st.current
    if (!s.drag) {
      if (s.target !== null) { s.rot += (s.target - s.rot) * (rm ? 1 : 0.14); if (Math.abs(s.target - s.rot) < 0.05) { s.rot = s.target; s.target = null } }
      else if (Math.abs(s.v) > 0.02) { s.rot += s.v; s.v *= 0.94; if (Math.abs(s.v) <= 0.02) s.target = Math.round(s.rot / step) * step }
    }
    apply()
    if (s.drag || s.target !== null || Math.abs(s.v) > 0.02) s.raf = requestAnimationFrame(loop)
  }, [apply, step, rm])
  const kick = useCallback(() => { cancelAnimationFrame(st.current.raf); st.current.raf = requestAnimationFrame(loop) }, [loop])
  const base = () => Math.round(st.current.rot / step) * step
  const turn = useCallback((d: number) => { const s = st.current; s.v = 0; s.target = (s.target ?? base()) - d * step; kick() }, [kick, step])  // eslint-disable-line react-hooks/exhaustive-deps
  const turnTo = useCallback((k: number) => {    // shortest way round to bring photo k to the front
    const s = st.current, f = ((Math.round(-s.rot / step) % n) + n) % n
    let d = (k - f + n) % n; if (d > n / 2) d -= n
    s.v = 0; s.target = Math.round(s.rot / step) * step - d * step; kick()
  }, [kick, n, step])

  // ring radius follows the size of a photo (so neighbours never overlap) and is re-measured on resize
  useEffect(() => {
    const measure = () => { const w = ring.current?.offsetWidth ?? 280; const r = (w / 2) / Math.tan(Math.PI / n) * 1.12; st.current.R = r; setR(r); apply() }
    measure(); window.addEventListener('resize', measure)
    return () => { window.removeEventListener('resize', measure); cancelAnimationFrame(st.current.raf) }
  }, [apply, n])

  // drag with the mouse or a finger (native listeners, no pointer capture, so clicks on the photos still work)
  useEffect(() => {
    const el = wrap.current; if (!el) return
    const s = st.current
    const dn = (e: PointerEvent) => { s.drag = true; s.lastX = e.clientX; s.moved = 0; s.v = 0; s.target = null; kick() }
    const mv = (e: PointerEvent) => { if (!s.drag) return; const dx = e.clientX - s.lastX; s.lastX = e.clientX; s.moved += Math.abs(dx); s.rot += dx * 0.28; s.v = dx * 0.28 }
    const up = () => { if (!s.drag) return; s.drag = false; if (Math.abs(s.v) < 0.5) s.target = base(); kick() }
    el.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up) }
  }, [kick, step])  // eslint-disable-line react-hooks/exhaustive-deps

  // the front photo opens the shared lightbox; when it closes the ring turns to the photo that was last shown
  const enlarge = (k: number) => openLb(pics.map(x => ({ srcs: x.srcs, alt: x.caption, caption: x.caption })), k, { onClose: i => turnTo(i) })
  const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'Enter') enlarge(front) }

  return (
    <div className="gc" onKeyDown={key}>
      <div className="gc-wrap" ref={wrap} tabIndex={0} role="group" aria-label={`${name} photo carousel`}>
        <div className="gc-ring" ref={ring}>
          {pics.map((p, k) => (
            <button key={p.caption + k} className={`gc-item${k === front ? ' front' : ''}`} style={{ transform: `rotateY(${k * step}deg) translateZ(${R}px)` }}
              onClick={() => { if (st.current.moved > 6) return; if (k === front) enlarge(k); else turnTo(k) }} aria-label={k === front ? `Open ${p.caption} fullscreen` : `Bring ${p.caption} to the front`}>
              <ProvPhoto srcs={p.srcs} alt={p.caption} label={p.caption} />
            </button>))}
        </div>
      </div>
      <p className="gc-cap" aria-live="polite">{pics[front].caption}</p>
      <div className="gc-ctl"><button onClick={() => turn(-1)} aria-label="Previous photo">←</button><span>Drag or swipe to turn · click the front photo to enlarge it</span><button onClick={() => turn(1)} aria-label="Next photo">→</button></div>
    </div>
  )
}

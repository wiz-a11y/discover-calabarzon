import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { reduced, useLenis } from '../../lib/smoothScroll'
import ProvPhoto from '../province/ProvPhoto'
import { useDialogFocus } from '../../lib/useDialogFocus'

type Pic = { srcs: string[]; caption: string }

// A 3D ring of photographs. Drag or swipe to turn it (with momentum), use the arrow keys, click the front photo for a fullscreen
// lightbox with zoom, pan and keyboard navigation.
export default function GalleryCarousel({ pics, name }: { pics: Pic[]; name: string }) {
  const n = pics.length, step = 360 / n
  const ring = useRef<HTMLDivElement>(null), wrap = useRef<HTMLDivElement>(null)
  const st = useRef({ rot: 0, v: 0, drag: false, lastX: 0, moved: 0, raf: 0, target: null as number | null, R: 520 })
  const [front, setFront] = useState(0), [lb, setLb] = useState<number | null>(null), [R, setR] = useState(520)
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

  const key = (e: React.KeyboardEvent) => { if (e.key === 'ArrowRight') turn(1); if (e.key === 'ArrowLeft') turn(-1); if (e.key === 'Enter') setLb(front) }

  return (
    <div className="gc" onKeyDown={key}>
      <div className="gc-wrap" ref={wrap} tabIndex={0} role="group" aria-label={`${name} photo carousel`}>
        <div className="gc-ring" ref={ring}>
          {pics.map((p, k) => (
            <button key={p.caption + k} className={`gc-item${k === front ? ' front' : ''}`} style={{ transform: `rotateY(${k * step}deg) translateZ(${R}px)` }}
              onClick={() => { if (st.current.moved > 6) return; if (k === front) setLb(k); else turnTo(k) }} aria-label={k === front ? `Open ${p.caption} fullscreen` : `Bring ${p.caption} to the front`}>
              <ProvPhoto srcs={p.srcs} alt={p.caption} label={p.caption} />
            </button>))}
        </div>
      </div>
      <p className="gc-cap" aria-live="polite">{pics[front].caption}</p>
      <div className="gc-ctl"><button onClick={() => turn(-1)} aria-label="Previous photo">←</button><span>Drag or swipe to turn · click the front photo to enlarge</span><button onClick={() => turn(1)} aria-label="Next photo">→</button></div>
      {lb !== null && <Lightbox pics={pics} index={lb} onIndex={setLb} onClose={() => { turnTo(lb); setLb(null) }} rm={rm} />}
    </div>
  )
}

function Lightbox({ pics, index, onIndex, onClose, rm }: { pics: Pic[]; index: number; onIndex: (i: number) => void; onClose: () => void; rm: boolean }) {
  const lenis = useLenis(), box = useRef<HTMLDivElement>(null), img = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false), n = pics.length
  useDialogFocus(box)
  useEffect(() => { lenis?.stop(); return () => { lenis?.start() } }, [lenis])
  useEffect(() => { if (!rm && box.current) gsap.fromTo(box.current, { opacity: 0 }, { opacity: 1, duration: 0.5 }) }, [rm])
  useEffect(() => { setZoom(false); if (!rm && img.current) gsap.fromTo(img.current, { scale: 0.94, opacity: 0.2 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out' }) }, [index, rm])
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') onIndex((index + 1) % n); if (e.key === 'ArrowLeft') onIndex((index - 1 + n) % n) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  const pan = (e: React.PointerEvent) => {
    if (!zoom || !img.current) return
    const r = img.current.getBoundingClientRect()
    img.current.style.setProperty('--px', `${(-((e.clientX - r.left) / r.width - 0.5) * 60).toFixed(1)}%`)
    img.current.style.setProperty('--py', `${(-((e.clientY - r.top) / r.height - 0.5) * 60).toFixed(1)}%`)
  }
  return (
    <div className="lb" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={pics[index].caption}>
      <div className={`lb-img${zoom ? ' zoom' : ''}`} ref={img} onPointerMove={pan} onClick={() => setZoom(z => !z)} title={zoom ? 'Click to zoom out' : 'Click to zoom in'}>
        <ProvPhoto srcs={pics[index].srcs} alt={pics[index].caption} label={pics[index].caption} eager />
      </div>
      <p className="lb-cap">{pics[index].caption} <small>{index + 1} / {n} · click the photo to zoom</small></p>
      <button className="lb-x glass" onClick={onClose} aria-label="Close">×</button>
      <button className="lb-p glass" onClick={() => onIndex((index - 1 + n) % n)} aria-label="Previous">←</button>
      <button className="lb-n glass" onClick={() => onIndex((index + 1) % n)} aria-label="Next">→</button>
    </div>
  )
}

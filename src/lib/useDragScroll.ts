import { useEffect, useRef, type RefObject } from 'react'

// Mouse drag-to-scroll with momentum for a horizontally scrolling element. Touch devices keep their native swipe scrolling.
// A drag longer than 6 px swallows the click that follows it, so tiles inside never open by accident.
export function useDragScroll(ref: RefObject<HTMLElement | null>, onProgress?: (p: number) => void) {
  const cb = useRef(onProgress); cb.current = onProgress
  useEffect(() => {
    const el = ref.current; if (!el) return
    let down = false, sx = 0, sl = 0, last = 0, v = 0, moved = 0, raf = 0
    const prog = () => cb.current?.(el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 0)
    const coast = () => { if (Math.abs(v) < 0.4) return; el.scrollLeft -= v; v *= 0.94; raf = requestAnimationFrame(coast) }
    const dn = (e: PointerEvent) => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = 0; sx = last = e.clientX; sl = el.scrollLeft; v = 0; cancelAnimationFrame(raf); el.classList.add('is-dragging') }
    const mv = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); v = e.clientX - last; last = e.clientX; el.scrollLeft = sl - dx }
    const up = () => { if (!down) return; down = false; el.classList.remove('is-dragging'); coast() }
    const click = (e: MouseEvent) => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0 } }
    el.addEventListener('pointerdown', dn); window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up)
    el.addEventListener('click', click, true); el.addEventListener('scroll', prog, { passive: true }); window.addEventListener('resize', prog); prog()
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', dn); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up)
      el.removeEventListener('click', click, true); el.removeEventListener('scroll', prog); window.removeEventListener('resize', prog)
    }
  }, [ref])
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { useLenis } from '../../lib/smoothScroll'
import { lockScroll } from '../../lib/scrollLock'
import { useDialogFocus } from '../../lib/useDialogFocus'
import './Lightbox.css'

// ONE lightbox for the whole site. Any photo opens it with `useZoom()`; the photos passed together form one gallery (previous / next).
export type LightboxItem = { srcs: string[]; alt: string; caption?: string }
type Opts = { onClose?: (index: number) => void }
type Api = { open: (items: LightboxItem[], index?: number, opts?: Opts) => void }
const Ctx = createContext<Api>({ open: () => {} })
export const useLightbox = () => useContext(Ctx)

/** Props to spread on the element that wraps a photo: makes it a keyboard-accessible "enlarge" button and stops the click reaching the parent card. */
export function useZoom() {
  const { open } = useLightbox()
  return useCallback((items: LightboxItem[], index: number, opts?: Opts) => ({
    role: 'button' as const, tabIndex: 0, 'data-zoom': '', 'aria-label': `Enlarge photo: ${items[index]?.alt ?? ''}`,
    onClick: (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); open(items, index, opts) },
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); open(items, index, opts) } },
  }), [open])
}

type State = { items: LightboxItem[]; index: number; opts?: Opts }
export function LightboxProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<State | null>(null)
  const { pathname } = useLocation()
  const open = useCallback<Api['open']>((items, index = 0, opts) => { if (items.length) setSt({ items, index: Math.min(Math.max(index, 0), items.length - 1), opts }) }, [])
  useEffect(() => { setSt(null) }, [pathname])          // never keep a photo open across a page change
  const value = useMemo(() => ({ open }), [open])
  return (
    <Ctx.Provider value={value}>
      {children}
      {st && createPortal(<Overlay items={st.items} index={st.index} onIndex={i => setSt(s => s && { ...s, index: i })} onClose={() => { st.opts?.onClose?.(st.index); setSt(null) }} />, document.body)}
    </Ctx.Provider>
  )
}

function Overlay({ items, index, onIndex, onClose }: { items: LightboxItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null), swipe = useRef<number | null>(null)
  const lenis = useLenis()
  const [closing, setClosing] = useState(false), [si, setSi] = useState(0)
  const n = items.length, it = items[index], src = it.srcs[si]
  useEffect(() => lockScroll(lenis), [lenis])
  useDialogFocus(root)
  useEffect(() => { setSi(0) }, [index])
  const close = useCallback(() => setClosing(true), [])
  useEffect(() => { if (!closing) return; const id = window.setTimeout(onClose, 400); return () => window.clearTimeout(id) }, [closing, onClose])   // safety net if the animation event never fires
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex])

  // Esc and the arrows are handled in the capture phase and stopped, so a dialog underneath (the destination viewer) does not react to them too
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close() }
      else if (n > 1 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.stopImmediatePropagation(); e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1) }
    }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [close, go, n])

  return (
    <div className={`lb2${closing ? ' out' : ''}`} ref={root} tabIndex={-1} role="dialog" aria-modal="true" aria-label={it.alt}
      onClick={e => { if (!(e.target as HTMLElement).closest('[data-keep]')) close() }}
      onAnimationEnd={e => { if (closing && e.target === e.currentTarget) onClose() }}
      onPointerDown={e => { if (e.pointerType === 'touch') swipe.current = e.clientX }}
      onPointerUp={e => { if (e.pointerType === 'touch' && swipe.current !== null && n > 1) { const dx = e.clientX - swipe.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1) } swipe.current = null }}>
      {src
        ? <img key={`${index}-${si}`} className="lb2-img" data-keep src={src} alt={it.alt} decoding="async" draggable={false} onError={() => setSi(s => s + 1)} />
        : <div className="lb2-ph" data-keep role="img" aria-label={it.alt}><span>{it.alt}</span></div>}
      <p className="lb2-cap" data-keep>{it.caption ?? it.alt}{n > 1 && <small>{index + 1} / {n}</small>}</p>
      <button className="lb2-x" data-keep onClick={close} aria-label="Close">×</button>
      {n > 1 && <button className="lb2-p" data-keep onClick={() => go(-1)} aria-label="Previous photo">←</button>}
      {n > 1 && <button className="lb2-n" data-keep onClick={() => go(1)} aria-label="Next photo">→</button>}
    </div>
  )
}

import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'
// Dialog accessibility: focus moves into the dialog when it opens, Tab stays inside it, and focus returns to what opened it when it closes.
export function useDialogFocus(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current; if (!el) return
    const prev = document.activeElement as HTMLElement | null
    el.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const f = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(x => x.offsetParent !== null || x === document.activeElement)
      if (!f.length) { e.preventDefault(); return }
      const first = f[0], last = f[f.length - 1], on = document.activeElement
      if (e.shiftKey && (on === first || on === el)) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && on === last) { e.preventDefault(); first.focus() }
    }
    el.addEventListener('keydown', onKey)
    return () => { el.removeEventListener('keydown', onKey); prev?.focus?.({ preventScroll: true }) }
  }, [ref])
}

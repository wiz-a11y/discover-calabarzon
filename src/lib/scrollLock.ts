// Page scrolling is paused while any overlay is open. A counter keeps it paused until the LAST overlay closes
// (a lightbox opened from inside the destination viewer must not re-enable scrolling when it closes).
let count = 0
export function lockScroll(lenis: { stop: () => void; start: () => void } | null) {
  count++; if (count === 1) lenis?.stop()
  return () => { count = Math.max(0, count - 1); if (count === 0) lenis?.start() }
}

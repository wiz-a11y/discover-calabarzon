// Tiny pub/sub that lets the globe hand off to the province page: the globe says "start" (with the pin's screen position),
// TransitionLayer covers the screen and navigates, the province page says "ready", the layer fades away, and the page then plays its intro.
export type TransitionReq = { slug: string; x: number; y: number; mode?: 'circle' | 'slide' }   // circle: opens from a point (the globe pin); slide: landscape wipe between provinces
const starts = new Set<(r: TransitionReq) => void>(), readys = new Set<() => void>(), clears = new Set<() => void>()
let active = false
export const transition = {
  start: (r: TransitionReq) => starts.forEach(f => f(r)),
  onStart: (f: (r: TransitionReq) => void) => { starts.add(f); return () => { starts.delete(f) } },
  ready: () => readys.forEach(f => f()),
  onReady: (f: () => void) => { readys.add(f); return () => { readys.delete(f) } },
  setActive: (v: boolean) => { active = v; if (!v) clears.forEach(f => f()) },
  isActive: () => active,
  // run when no transition overlay is covering the screen (immediately for direct visits)
  whenClear: (f: () => void) => { if (!active) { f(); return () => {} } clears.add(f); return () => { clears.delete(f) } },
}
export const RETURN_KEY = 'cbz-return'
// open a province page with the landscape wipe (used by the Places, About, Food, Heritage and History pages)
export const openProvince = (slug: string) => transition.start({ slug, x: window.innerWidth, y: window.innerHeight / 2, mode: 'slide' })

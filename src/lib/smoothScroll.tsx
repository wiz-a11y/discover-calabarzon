import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)

const Ctx = createContext<Lenis | null>(null)
export const useLenis = () => useContext(Ctx)

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  useEffect(() => {
    if (reduced()) return
    const l = new Lenis({ lerp: 0.09, smoothWheel: true })
    l.on('scroll', ScrollTrigger.update)            // Lenis -> ScrollTrigger
    const tick = (t: number) => l.raf(t * 1000)     // GSAP ticker drives Lenis
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(l)
    return () => { gsap.ticker.remove(tick); l.destroy(); setLenis(null) }
  }, [])
  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>
}

import { useEffect, useState } from 'react'
import { buildVolcanoMask, type VolcanoMask } from '../lib/volcanoMask'

const BG = '/hero/hero-bg.jpg'
const FG = '/hero/hero-fg.png'
export const HERO_CREDIT = ''   // e.g. 'Photo: Name / Wikimedia Commons (CC BY-SA)'

function SvgFallback() {  // shown only until hero-bg.jpg exists
  const L = (cls: string, speed: number, kids: React.ReactNode) => (
    <svg className={`layer ${cls}`} data-speed={speed} viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden>{kids}</svg>)
  return (<>
    {L('l-far', 0.1, <path d="M0 560 L180 470 L320 540 L520 440 L700 530 L900 450 L1100 540 L1320 460 L1600 560 V900 H0Z" fill="#d6dff3" />)}
    {L('l-lake', 0.16, <><path d="M0 640 H1600 V900 H0Z" fill="#cdeae6" /><path d="M560 640 L700 520 Q760 490 820 520 L980 640Z" fill="#c2d0de" /></>)}
    {L('l-mid', 0.28, <path d="M0 720 Q220 600 460 690 T900 680 T1300 650 T1600 700 V900 H0Z" fill="#c9e5c4" />)}
    {L('l-near', 0.45, <path d="M0 800 Q300 730 640 790 T1240 770 T1600 790 V900 H0Z" fill="#b5dcae" />)}
  </>)
}

export default function HeroScene({ onMask }: { onMask?: (m: VolcanoMask | null) => void }) {
  const [photo, setPhoto] = useState(true)
  const [fg, setFg] = useState(true)
  const [mask, setMask] = useState<VolcanoMask | null>(null)

  // cut the volcano out of the hero photo so the title can sit between the sky and the mountain
  useEffect(() => {
    let alive = true, url = ''
    buildVolcanoMask(BG).then(m => { if (!alive) { if (m) URL.revokeObjectURL(m.url); return } if (m) url = m.url; setMask(m); onMask?.(m) })
    return () => { alive = false; if (url) URL.revokeObjectURL(url) }
  }, [onMask])

  return (
    <>
    <div className="scene">
      <div className="zoom">
        <div className="sky" />
        <div className="sun" data-speed="0.05" />
        {photo ? (<>
          <img className="ph ph-bg" data-zoom="1.04" src={BG} alt="" fetchPriority="high" decoding="async" onError={() => setPhoto(false)} />
          <div className="cloud c1" data-speed="0.05" /><div className="cloud c2" data-speed="0.09" />
          {/* same photo, masked to the lake/mountain band and the near shore: they scale at different rates = depth */}
          <img className="ph ph-mid" data-zoom="1.09" data-ty="2" src={BG} alt="" aria-hidden decoding="async" />
          <img className="ph ph-near" data-zoom="1.17" data-ty="5" src={BG} alt="" aria-hidden decoding="async" />
          <div className="cloud c3" data-speed="0.16" />
        </>) : (<>
          <SvgFallback />
          <div className="cloud c1" data-speed="0.08" /><div className="cloud c2" data-speed="0.12" />
        </>)}
        <div className="haze hz-far" />
        <div className="haze hz-mid" />
        {photo && fg && <img className="ph ph-fg" data-zoom="1.28" data-ty="6" src={FG} alt="" decoding="async" onError={() => setFg(false)} />}
        <div className="tint" />
        <div className="veil" />
      </div>
    </div>
    {/* foreground cutout: the volcano drawn again ABOVE the title. It shares the .scene/.zoom transforms and the tint, haze and veil
        with the background, so the two stay registered through the intro zoom and the scroll. */}
    {photo && mask && (
      <div className="scene scene-fg" aria-hidden>
        <div className="zoom">
          <div className="vol" data-zoom="1.065" style={{ backgroundImage: `url(${BG})`, WebkitMaskImage: `url(${mask.url})`, maskImage: `url(${mask.url})` }}>
            <div className="haze hz-mid" /><div className="tint" /><div className="veil" />
          </div>
        </div>
      </div>
    )}
    </>
  )
}

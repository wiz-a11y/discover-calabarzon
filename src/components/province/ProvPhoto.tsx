import { useState } from 'react'

// Photo frame with a pastel placeholder when the file is missing. Tries each source in order.
export default function ProvPhoto({ srcs, alt, label, className = '', pos = '50% 50%', eager = false }:
  { srcs: string[]; alt: string; label?: string; className?: string; pos?: string; eager?: boolean }) {
  const [i, setI] = useState(0)
  const src = srcs[i]
  return (
    <figure className={`pp-frame ${className}`}>
      <div className="pp-scale">
        {src
          ? <img className="pp-img" src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" style={{ objectPosition: pos }} onError={() => setI(n => n + 1)} />
          : <div className="pp-ph" role="img" aria-label={alt}><span>{label ?? alt}</span></div>}
      </div>
    </figure>
  )
}

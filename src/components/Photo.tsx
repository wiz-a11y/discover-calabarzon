import { useState } from 'react'
import type { ImageSpec } from '../data/images'

interface Props {
  spec: ImageSpec
  /** Text shown on the placeholder if the file is missing */
  label?: string
  className?: string
  eager?: boolean
  /** Adds the scroll-triggered clip reveal */
  reveal?: boolean
}

export default function Photo({
  spec,
  label,
  className = '',
  eager = false,
  reveal = false,
}: Props) {
  const [failed, setFailed] = useState(false)

  return (
    <div
      className={`photo ${className}`}
      data-reveal-photo={reveal ? '' : undefined}
    >
      <div className="photo__media">
        {failed ? (
          <div className="photo__fallback" role="img" aria-label={spec.alt}>
            <span className="label">{label ?? 'Photo coming soon'}</span>
          </div>
        ) : (
          <img
            className="photo__img"
            src={spec.src}
            alt={spec.alt}
            style={{ objectPosition: spec.position }}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setFailed(true)}
          />
        )}
      </div>
      <div className="photo__shade" aria-hidden="true" />
    </div>
  )
}

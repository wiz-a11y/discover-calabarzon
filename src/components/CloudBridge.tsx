import { clouds } from '../data/images'

interface Props {
  /** Mirrors the clouds so consecutive bridges do not look identical */
  flip?: boolean
}

/** Three stacked cloud layers (far, mid, near). Animated by destinationScenes(). */
export default function CloudBridge({ flip = false }: Props) {
  const layers = [
    ['1', clouds.layer2],
    ['2', clouds.layer3],
    ['3', clouds.transition],
  ] as const

  return (
    <div className={`bridge ${flip ? 'bridge--flip' : ''}`} aria-hidden="true">
      {layers.map(([n, src]) => (
        <div className={`bridge__layer bridge__layer--${n}`} key={n}>
          <img src={src} alt="" decoding="async" />
        </div>
      ))}
    </div>
  )
}

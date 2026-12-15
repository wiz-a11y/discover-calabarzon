import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import type { Province } from '../data/provinces'
import { images } from '../data/images'
import Photo from './Photo'

interface Props {
  province: Province | null
  onClose: () => void
}

/** Native <dialog>: Esc to close and focus trapping come built in. */
export default function ProvinceDialog({ province, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (province && !dialog.open) dialog.showModal()
    if (!province && dialog.open) dialog.close()
  }, [province])

  useEffect(() => {
    document.body.style.overflow = province ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [province])

  return (
    <dialog
      ref={ref}
      className="pdialog"
      onClose={onClose}
      aria-labelledby="pdialog-title"
    >
      {province && (
        <div className="pdialog__inner">
          <button
            className="pdialog__close"
            onClick={() => ref.current?.close()}
            aria-label="Close"
          >
            <X size={24} />
          </button>

          <Photo
            spec={images.provinces[province.id]}
            label={province.name}
            className="pdialog__photo"
            eager
          />

          <div className="pdialog__text">
            <span className="label">
              {province.number} / {province.tagline}
            </span>
            <h3 id="pdialog-title" className="pdialog__title">
              {province.name}
            </h3>
            <p className="pdialog__intro">{province.intro}</p>
            <dl className="pdialog__facts">
              <div>
                <dt className="label">Location</dt>
                <dd>{province.location}</dd>
              </div>
              <div>
                <dt className="label">Geography</dt>
                <dd>{province.geography}</dd>
              </div>
              <div>
                <dt className="label">Culture</dt>
                <dd>{province.culture}</dd>
              </div>
              <div>
                <dt className="label">Featured</dt>
                <dd>{province.destinations.join(' · ')}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </dialog>
  )
}

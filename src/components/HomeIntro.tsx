import { MapPin, Plus } from 'lucide-react'
import { provinces, type Province } from '../data/provinces'
import { images } from '../data/images'
import ChapterCarousel from './ChapterCarousel'
import Photo from './Photo'

export default function HomeIntro({ onSelect }: { onSelect: (p: Province) => void }) {
  return (
    <>
      <section id="region" tabIndex={-1} aria-labelledby="intro-title">
        <div className="opening">
          <div className="opening__copy">
            <span className="label chapter-label">01 / The region</span>
            <h2 className="opening__title" id="intro-title">Southern<br /><em>Luzon</em></h2>
            <p>
              <span>Southern Luzon holds a restless volcano, </span>
              <span>the largest lake in the country, </span>
              <span>the birthplace of a hero, </span>
              <span>and a table that never runs out of dishes.</span>
            </p>
          </div>
          <figure>
            <Photo spec={images.embroidery} />
            <figcaption className="label">Hand embroidery <i /> Lumban, Laguna</figcaption>
          </figure>
        </div>

        <ol className="panoramas" aria-label="The five provinces">
          {provinces.map((p) => (
            <li className="panorama" key={p.id}>
              <Photo spec={images.provinces[p.id]} label={p.name} />
              <div className="panorama__copy">
                <span className="label chapter-label">Province {p.number} / 05</span>
                <h3>{p.name}</h3>
                <p>{p.tagline}</p>
                <button className="label" aria-haspopup="dialog" aria-label={`View province, ${p.name}`} onClick={() => onSelect(p)}>
                  <Plus size={16} aria-hidden="true" /> View province
                </button>
              </div>
              <span className="label panorama__location">
                <MapPin size={14} aria-hidden="true" />
                {p.id === 'cavite' ? 'Tagaytay Ridge' : p.destinations[0]}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <ChapterCarousel />
    </>
  )
}

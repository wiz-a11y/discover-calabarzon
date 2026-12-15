import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../animations/register'
import { revealOnScroll } from '../animations/scrollAnimations'
import { provinces } from '../data/provinces'
import { foods } from '../data/foods'
import { history } from '../data/history'
import { festivals } from '../data/heritage'

const nameParts = [
  { pre: '', hit: 'CA', post: 'vite' },
  { pre: '', hit: 'LA', post: 'guna' },
  { pre: '', hit: 'BA', post: 'tangas' },
  { pre: '', hit: 'R', post: 'izal' },
  { pre: 'Que', hit: 'ZON', post: '' },
]

const stats = [
  { n: provinces.length, label: 'Provinces' },
  { n: foods.length, label: 'Foods featured' },
  { n: history.length, label: 'Moments in history' },
  { n: festivals.length, label: 'Festivals' },
]

export default function AboutBody() {
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    const ctx = gsap.context(() => revealOnScroll(el), root)
    return () => ctx.revert()
  }, [])

  return (
    <section className="about" ref={root} aria-label="About the project">
      <div className="about__row" data-reveal>
        <div className="about__side">
          <span className="label">The name</span>
          <h2 className="sec-title">
            Five provinces, <em>one word.</em>
          </h2>
        </div>
        <div className="about__copy">
          <p>
            CALABARZON takes its name from the first letters of its provinces. It is officially
            known as Region IV-A and lies south and east of Metro Manila. Calamba, Laguna serves
            as the regional center.
          </p>
          <ul className="name-split" aria-label="How the name is formed">
            {nameParts.map((n) => (
              <li key={n.hit}>
                {n.pre}
                <b>{n.hit}</b>
                {n.post}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="about__row" data-reveal>
        <div className="about__side">
          <span className="label">The project</span>
          <h2 className="sec-title">
            Why this site <em>exists.</em>
          </h2>
        </div>
        <div className="about__copy">
          <p>
            DISCOVER CALABARZON aims to promote tourism and introduce visitors to the natural
            beauty, historical landmarks, food, and cultural heritage of Region IV-A.
          </p>
          <p>
            Each page follows one thread through the region: where to go, what to eat, what
            happened here, and how people celebrate today.
          </p>
        </div>
      </div>

      <div className="about__row" data-reveal>
        <div className="about__side">
          <span className="label">Why it matters</span>
          <h2 className="sec-title">
            A region <em>within reach.</em>
          </h2>
        </div>
        <div className="about__copy">
          <p>
            <strong>Geography.</strong> The region wraps around Metro Manila, from the shores of
            Manila Bay and Laguna de Bay to the Pacific coast, which keeps mountains, lakes, and
            beaches within reach of the capital.
          </p>
          <p>
            <strong>Cultural diversity.</strong> Each province keeps its own foods, crafts, and
            fiestas, so a short drive can change the whole menu and the whole calendar.
          </p>
          <p>
            <strong>Tourism.</strong> Volcano views, waterfalls, dive sites, heritage towns, and
            pilgrimage sites make the region a popular choice for day trips and longer stays.
          </p>
        </div>
      </div>

      <ul className="stats" data-reveal>
        {stats.map((s) => (
          <li className="stat" key={s.label}>
            <span className="stat__n">{String(s.n).padStart(2, '0')}</span>
            <span className="label">{s.label}</span>
          </li>
        ))}
      </ul>

      <p className="about__final" data-reveal>
        CALABARZON is more than a destination. It is a collection of stories, traditions, and
        experiences.
      </p>
    </section>
  )
}

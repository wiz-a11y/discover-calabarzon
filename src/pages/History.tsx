import { useState } from 'react'
import { content, order } from '../data/provinceContent'
import { OpenProvince, ProvinceTabs, RegionShell } from '../components/region/Region'
import TimelineJourney from '../components/explore/TimelineJourney'

export default function History() {
  const [s, setS] = useState<string>(order[0])
  const c = content[s]
  return (
    <RegionShell kicker="History" title="Stories written through time" sub="Travel through the history of each province, one date at a time." slug={s}>
      <ProvinceTabs value={s} onChange={setS} />
      <TimelineJourney key={s} eras={c.history} backdrop={[`/images/${s}/hero.jpg`, `/images/provinces/${s}.jpg`]} name={c.name} />
      <OpenProvince slug={s} />
    </RegionShell>
  )
}

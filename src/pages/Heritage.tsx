import { useState } from 'react'
import { content, order } from '../data/provinceContent'
import { OpenProvince, ProvinceTabs, RegionShell } from '../components/region/Region'
import HeritageMuseum from '../components/explore/HeritageMuseum'

export default function Heritage() {
  const [s, setS] = useState<string>(order[0])
  const c = content[s]
  return (
    <RegionShell kicker="Heritage" title="The soul of CALABARZON" sub="Walk the exhibits of each province and turn the festival cards." slug={s}>
      <ProvinceTabs value={s} onChange={setS} />
      <HeritageMuseum key={s} slug={s} exhibits={c.heritage} festivals={c.festivals} />
      <OpenProvince slug={s} />
    </RegionShell>
  )
}

import { useState } from 'react'
import { content, order } from '../data/provinceContent'
import { OpenProvince, ProvinceTabs, RegionShell } from '../components/region/Region'
import FoodShowcase from '../components/explore/FoodShowcase'

export default function Food() {
  const [s, setS] = useState<string>(order[0])
  const c = content[s]
  return (
    <RegionShell kicker="Food" title="A taste of CALABARZON" sub="Pick a province, choose a dish, and explore what goes into it." slug={s}>
      <ProvinceTabs value={s} onChange={setS} />
      <FoodShowcase key={s} slug={s} foods={c.foods} />
      <OpenProvince slug={s} />
    </RegionShell>
  )
}

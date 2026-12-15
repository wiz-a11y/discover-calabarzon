// Usage (project root):  node scripts/verify-geo.mjs
// Checks the five province markers: lat/lon -> 3D projection (against three's SphereGeometry formula), round-trip accuracy,
// compass directions relative to Laguna, pairwise distances, marker height above the surface, and on-screen spacing.
import fs from 'node:fs'
const geoSrc = fs.readFileSync('src/data/provinceGeo.ts', 'utf8')
const sceneSrc = fs.readFileSync('src/components/globe/GlobeScene.tsx', 'utf8')
const P = {}; for (const m of geoSrc.matchAll(/(\w+):\s*\{\s*lat:\s*([\d.]+),\s*lon:\s*([\d.]+)/g)) P[m[1]] = { lat: +m[2], lon: +m[3] }
const names = Object.keys(P); const d2r = Math.PI / 180, R = 6371
console.log('Markers:', names.map(n => `${n} ${P[n].lat}N ${P[n].lon}E`).join(' | '), '\n')

// 1. projection: the app's formula vs three.js SphereGeometry vertex maths for the same (u,v) on an equirectangular texture
const app = (lat, lon) => [Math.cos(lat * d2r) * Math.cos(lon * d2r), Math.sin(lat * d2r), -Math.cos(lat * d2r) * Math.sin(lon * d2r)]
const sphere = (lat, lon) => { const u = (lon + 180) / 360, v = (90 - lat) / 180, phi = u * 2 * Math.PI, th = v * Math.PI
  return [-Math.cos(phi) * Math.sin(th), Math.cos(th), Math.sin(phi) * Math.sin(th)] }
let worst = 0, worstRT = 0
for (const n of names) {
  const a = app(P[n].lat, P[n].lon), b = sphere(P[n].lat, P[n].lon)
  worst = Math.max(worst, ...a.map((x, i) => Math.abs(x - b[i])))
  const lat = Math.asin(a[1]) / d2r, lon = Math.atan2(-a[2], a[0]) / d2r
  worstRT = Math.max(worstRT, Math.abs(lat - P[n].lat), Math.abs(lon - P[n].lon))
}
console.log(`1. Projection vs SphereGeometry: max difference ${worst.toExponential(1)} (should be ~0)`)
console.log(`   Round trip lat/lon -> xyz -> lat/lon: max error ${worstRT.toExponential(1)} degrees\n`)

// 2. directions relative to Laguna
const km = (a, b) => ({ e: (b.lon - a.lon) * 111.32 * Math.cos((a.lat + b.lat) / 2 * d2r), n: (b.lat - a.lat) * 110.57 })
const compass = ({ e, n }) => { const ang = (Math.atan2(e, n) / d2r + 360) % 360; return ['N','NE','E','SE','S','SW','W','NW'][Math.round(ang / 45) % 8] }
console.log('2. Direction of each marker from Laguna:')
for (const n of names.filter(x => x !== 'laguna')) { const d = km(P.laguna, P[n]); console.log(`   ${n.padEnd(9)} ${compass(d).padEnd(3)}  (${d.e >= 0 ? '+' : ''}${d.e.toFixed(0)} km east, ${d.n >= 0 ? '+' : ''}${d.n.toFixed(0)} km north)`) }

// 3. distances
const hav = (a, b) => { const dl = (b.lat - a.lat) * d2r, dn = (b.lon - a.lon) * d2r, x = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * d2r) * Math.cos(b.lat * d2r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)) }
let min = [1e9, '']; console.log('\n3. Distances between markers (km):')
for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const d = hav(P[names[i]], P[names[j]]); if (d < min[0]) min = [d, `${names[i]}-${names[j]}`]; console.log(`   ${names[i]}-${names[j]}: ${d.toFixed(0)}`) }
console.log(`   closest pair: ${min[1]} at ${min[0].toFixed(0)} km`)

// 4. height above the surface
const pr = +(sceneSrc.match(/PIN_RADIUS\s*=\s*([\d.]+)/) || [])[1]
console.log(`\n4. Marker radius ${pr} -> ${((pr - 1) * R).toFixed(0)} km above the surface (clouds at ${(sceneSrc.match(/CLOUD_RADIUS\s*=\s*([\d.]+)/) || [])[1]})`)

// 5. on-screen spacing of the closest pair (fov 35 deg, 800 px canvas height)
console.log('\n5. Screen spacing of the closest pair:')
for (const [label, d] of [['zoomed out (3.6)', 3.6], ['mid zoom (2.0)', 2.0], ['province focus (1.24)', 1.24], ['cinematic enter (1.17)', 1.17]]) {
  const pxPerUnit = 800 / (2 * (d - 1) * Math.tan(35 / 2 * d2r)); console.log(`   ${label.padEnd(24)} ${(min[0] / R * pxPerUnit).toFixed(0)} px apart`)
}
const ok = worst < 1e-9 && worstRT < 1e-9 && min[0] > 40
console.log(ok ? '\nRESULT: projection exact, markers separated.' : '\nRESULT: CHECK FAILED')
process.exit(ok ? 0 : 1)

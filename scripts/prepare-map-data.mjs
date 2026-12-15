// Builds public/data/calabarzon-provinces.json (the outlines used by the 3D province map) from official-source boundary data.
//
//   node scripts/prepare-map-data.mjs                 # downloads the CALABARZON low-resolution boundaries (faeldon/philippines-json-maps, MIT; PSGC/PSA data)
//   node scripts/prepare-map-data.mjs path/to/file    # or use your own GeoJSON / TopoJSON (e.g. GADM, PSA, OpenStreetMap exports)
//   options:  --tol=0.0012  simplification tolerance in degrees (default ~130 m)
//
// It then checks the result against numbers already in the project: each province's area against provinceGeo.ts, and every destination
// coordinate against its province outline. Read the report before trusting the map.
import fs from 'node:fs'
const args = process.argv.slice(2), file = args.find(a => !a.startsWith('--'))
const tol = +(args.find(a => a.startsWith('--tol='))?.slice(6) ?? 0.0012)
const OUT = 'public/data/calabarzon-provinces.json'
const CANDIDATES = ['latest', '2023'].flatMap(v => ['040000000', '0400000000'].flatMap(c => [
  `https://raw.githubusercontent.com/faeldon/philippines-json-maps/master/${v}/topojson/regions/lowres/provdists-region-${c}.topo.0.001.json`,
  `https://raw.githubusercontent.com/faeldon/philippines-json-maps/master/${v}/geojson/regions/lowres/provdists-region-${c}.0.001.json`]))
const SLUGS = { cavite: /cavite/i, laguna: /laguna/i, batangas: /batangas/i, rizal: /rizal/i, quezon: /quezon|lucena/i }

// ---- TopoJSON -> features
function decodeTopology(t) {
  const tr = t.transform
  const arcs = t.arcs.map(a => { let x = 0, y = 0; return a.map(([dx, dy]) => tr ? (x += dx, y += dy, [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]]) : [dx, dy]) })
  const arc = i => (i >= 0 ? arcs[i].slice() : arcs[~i].slice().reverse())
  const ring = idx => { const p = []; idx.forEach((i, k) => p.push(...(k ? arc(i).slice(1) : arc(i)))); return p }
  const feats = []
  const geom = g => {
    if (g.type === 'GeometryCollection') return g.geometries.forEach(geom)
    if (g.type === 'Polygon') feats.push({ properties: g.properties ?? {}, polys: [g.arcs.map(ring)] })
    else if (g.type === 'MultiPolygon') feats.push({ properties: g.properties ?? {}, polys: g.arcs.map(p => p.map(ring)) })
  }
  Object.values(t.objects).forEach(geom)
  return feats
}
function fromGeoJSON(j) {
  const list = j.type === 'FeatureCollection' ? j.features : j.type === 'Feature' ? [j] : []
  return list.flatMap(f => f.geometry?.type === 'Polygon' ? [{ properties: f.properties ?? {}, polys: [f.geometry.coordinates] }]
    : f.geometry?.type === 'MultiPolygon' ? [{ properties: f.properties ?? {}, polys: f.geometry.coordinates }] : [])
}

// ---- geometry helpers
const KM = lat => [111.32 * Math.cos(lat * Math.PI / 180), 110.57]
const ringKm2 = r => { let s = 0; const [kx, ky] = KM(r[0][1]); for (let i = 0; i < r.length - 1; i++) s += (r[i][0] * kx) * (r[i + 1][1] * ky) - (r[i + 1][0] * kx) * (r[i][1] * ky); return Math.abs(s) / 2 }
const polyKm2 = p => ringKm2(p[0]) - p.slice(1).reduce((a, h) => a + ringKm2(h), 0)
function dp(pts, eps) {                              // Douglas-Peucker on an open polyline
  if (pts.length < 3) return pts
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1
  const st = [[0, pts.length - 1]]
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1
    const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L; if (d > md) { md = d; mi = i } }
    if (md > eps && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]) }
  }
  return pts.filter((_, i) => keep[i])
}
const simplifyRing = r => { const open = r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1] ? r.slice(0, -1) : r; const s = dp(open, tol); if (s.length < 3) return null; return [...s, s[0]].map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]) }
const inRing = (x, y, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c }
const inPolys = (x, y, polys) => polys.some(p => inRing(x, y, p[0]) && !p.slice(1).some(h => inRing(x, y, h)))

// ---- run
async function load() {
  if (file) { console.log('Reading', file); return JSON.parse(fs.readFileSync(file, 'utf8')) }
  for (const u of CANDIDATES) { try { const r = await fetch(u); if (r.ok) { console.log('Downloaded', u); return await r.json() } } catch { /* try next */ } }
  throw new Error('Could not download the boundary file. Download CALABARZON (Region IV-A) province boundaries yourself and run: node scripts/prepare-map-data.mjs <file>')
}
const data = await load()
const feats = data.type === 'Topology' ? decodeTopology(data) : fromGeoJSON(data)
console.log(`${feats.length} features found`)
const result = {}
for (const f of feats) {
  const names = Object.values(f.properties).filter(v => typeof v === 'string')
  if (names.some(n => /quezon city/i.test(n))) continue
  const slug = Object.keys(SLUGS).find(s => names.some(n => SLUGS[s].test(n)))
  if (!slug) continue
  const polys = f.polys.map(p => p.map(simplifyRing).filter(Boolean)).filter(p => p.length && polyKm2(p) > 0.3)
  ;(result[slug] ??= []).push(...polys)
}
const missing = Object.keys(SLUGS).filter(s => !result[s])
if (missing.length) { console.error('Provinces not found in this file:', missing.join(', '), '\nProperty values seen on the first feature:', JSON.stringify(feats[0]?.properties)); process.exit(1) }

// ---- verification against the project's own numbers
const geoTxt = fs.existsSync('src/data/provinceGeo.ts') ? fs.readFileSync('src/data/provinceGeo.ts', 'utf8') : ''
console.log('\nArea check (outline vs published area):')
let warn = 0
for (const s of Object.keys(SLUGS)) {
  const km2 = result[s].reduce((a, p) => a + polyKm2(p), 0), pts = result[s].reduce((a, p) => a + p.reduce((b, r) => b + r.length, 0), 0)
  const pub = +(geoTxt.match(new RegExp(`${s}:\\s*\\{[^}]*areaKm2:\\s*(\\d+)`)) || [])[1]
  const ratio = pub ? km2 / pub : NaN, flag = pub && Math.abs(ratio - 1) > 0.25 ? '  <-- CHECK (differs by more than 25%)' : ''
  if (flag) warn++
  console.log(`  ${s.padEnd(9)} ${result[s].length} polygons, ${pts} points, outline ${km2.toFixed(0)} km2${pub ? `, published ${pub} km2 (${(ratio * 100).toFixed(0)}%)` : ''}${flag}`)
}
const ctxt = fs.existsSync('src/data/destinationCoords.ts') ? fs.readFileSync('src/data/destinationCoords.ts', 'utf8') : ''
console.log('\nDestination check (is each coordinate inside its province outline?):')
for (const m of ctxt.matchAll(/'(\w+)\/(dest-\d)':\s*\{\s*lat:\s*([\d.]+),\s*lon:\s*([\d.]+),\s*precision:\s*'(\w+)'/g)) {
  const inside = inPolys(+m[4], +m[3], result[m[1]] ?? [])
  const note = !inside ? (m[5] === 'site' || m[5] === 'area' ? '  (offshore or coastal feature: expected for islands)' : '  <-- CHECK: a town centre should be inside') : ''
  if (!inside && m[5] === 'town') warn++
  console.log(`  ${m[1]}/${m[2]}  ${m[5].padEnd(5)} ${inside ? 'inside' : 'OUTSIDE'}${note}`)
}
fs.mkdirSync('public/data', { recursive: true })
fs.writeFileSync(OUT, JSON.stringify({ meta: { source: 'PSA PSGC boundaries via faeldon/philippines-json-maps (MIT), simplified', generated: new Date().toISOString().slice(0, 10), toleranceDeg: tol }, provinces: result }))
console.log(`\nWrote ${OUT} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB). ${warn ? `${warn} item(s) to check above.` : 'All checks passed.'}`)

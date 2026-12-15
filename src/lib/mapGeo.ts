// Pure geographic helpers for the 3D province map (no three.js here, so they can be tested on their own).
export type Ring = [number, number][]          // [lon, lat]
export type Poly = Ring[]                      // first ring = outer boundary, the rest = holes
export type Boundary = { meta?: { source?: string; generated?: string }; provinces: Record<string, Poly[]> }

const D2R = Math.PI / 180
export const KM_PER_DEG_LAT = 110.57
export const kmPerDegLon = (lat: number) => 111.32 * Math.cos(lat * D2R)

/** Local equirectangular projection around (lat0, lon0): returns [east, north] in scene units (km * scale). */
export const makeProjector = (lat0: number, lon0: number, scale: number) => (lon: number, lat: number): [number, number] =>
  [(lon - lon0) * kmPerDegLon(lat0) * scale, (lat - lat0) * KM_PER_DEG_LAT * scale]

export function bboxOf(polys: Poly[]) {
  let w = 180, e = -180, s = 90, n = -90
  for (const p of polys) for (const [lo, la] of p[0]) { w = Math.min(w, lo); e = Math.max(e, lo); s = Math.min(s, la); n = Math.max(n, la) }
  return { w, e, s, n, lon: (w + e) / 2, lat: (s + n) / 2, widthKm: (e - w) * kmPerDegLon((s + n) / 2), heightKm: (n - s) * KM_PER_DEG_LAT }
}

const inRing = (x: number, y: number, r: Ring) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++)
    if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c
  return c
}
export const pointInPolys = (lon: number, lat: number, polys: Poly[]) => polys.some(p => inRing(lon, lat, p[0]) && !p.slice(1).some(h => inRing(lon, lat, h)))

/** Quadratic arc between two 3D points, lifted in the middle: used for the animated route lines. */
export function arcPoints(a: [number, number, number], b: [number, number, number], lift: number, n = 28): [number, number, number][] {
  const m: [number, number, number] = [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + lift, (a[2] + b[2]) / 2]
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t
    return [u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], u * u * a[1] + 2 * u * t * m[1] + t * t * b[1], u * u * a[2] + 2 * u * t * m[2] + t * t * b[2]] as [number, number, number] })
}

/** Destinations that share (almost) the same coordinates become ONE marker, so nothing is moved off its true position. */
export function groupByCoord<T extends { lat: number; lon: number }>(items: T[], eps = 0.0005) {
  const groups: { lat: number; lon: number; indices: number[] }[] = []
  items.forEach((it, i) => {
    const g = groups.find(x => Math.abs(x.lat - it.lat) < eps && Math.abs(x.lon - it.lon) < eps)
    if (g) g.indices.push(i); else groups.push({ lat: it.lat, lon: it.lon, indices: [i] })
  })
  return groups
}

import * as THREE from 'three'

export const TEX = { day: '/textures/earth-day.jpg', clouds: '/textures/earth-clouds.jpg' }

export function loadTexture(url: string, aniso: number, srgb: boolean): Promise<THREE.Texture | null> {
  return new Promise(res => {
    new THREE.TextureLoader().load(url, t => {
      if (srgb) t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = aniso; res(t)
    }, undefined, () => res(null))
  })
}

// Used only until /textures/earth-day.jpg exists: a pale graticule globe with a soft glow over Luzon.
export function buildFallbackEarth(aniso: number): THREE.CanvasTexture {
  const w = 2048, h = 1024, c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!
  const grd = g.createLinearGradient(0, 0, 0, h)
  grd.addColorStop(0, '#e6f2fb'); grd.addColorStop(0.5, '#b7dbf2'); grd.addColorStop(1, '#e6f2fb')
  g.fillStyle = grd; g.fillRect(0, 0, w, h)
  g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1.5
  for (let lon = -180; lon <= 180; lon += 15) { const x = ((lon + 180) / 360) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke() }
  for (let lat = -75; lat <= 75; lat += 15) { const y = ((90 - lat) / 180) * h; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() }
  const lx = ((121.24 + 180) / 360) * w, ly = ((90 - 14.2) / 180) * h
  const r = g.createRadialGradient(lx, ly, 0, lx, ly, 70)
  r.addColorStop(0, 'rgba(255,214,184,.95)'); r.addColorStop(1, 'rgba(255,214,184,0)')
  g.fillStyle = r; g.fillRect(lx - 80, ly - 80, 160, 160)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso
  return t
}

// Cloud mask: the grayscale jpg is converted to a white RGBA texture whose alpha comes from brightness
// (white = cloud, black = transparent). This works for any jpg channel layout, lets us soften faint grays
// so the layer stays subtle, and auto-inverts a black-on-white image.
export async function loadCloudMask(url: string, aniso: number): Promise<THREE.CanvasTexture | null> {
  const img = await new Promise<HTMLImageElement | null>(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url })
  if (!img || !img.naturalWidth) return null
  const w = Math.min(img.naturalWidth, 2048), h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth))
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(img, 0, 0, w, h)
  const data = g.getImageData(0, 0, w, h), px = data.data, n = px.length / 4
  let sum = 0
  for (let i = 0; i < px.length; i += 4) sum += px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722
  const mean = sum / n / 255, invert = mean > 0.62
  for (let i = 0; i < px.length; i += 4) {
    let l = (px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722) / 255
    if (invert) l = 1 - l
    const a = Math.pow(Math.min(1, Math.max(0, (l - 0.1) / 0.9)), 1.15)
    px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = Math.round(a * 255)
  }
  g.putImageData(data, 0, 0)
  if ((import.meta as any).env?.DEV) console.info(`[globe] clouds loaded ${img.naturalWidth}x${img.naturalHeight} -> ${w}x${h}, mean brightness ${mean.toFixed(2)}${invert ? ' (inverted automatically)' : ''}`)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = Math.min(4, aniso)
  return t
}

// Soft procedural clouds (white on transparent), used only if earth-clouds.jpg cannot be loaded.
export function buildFallbackClouds(): THREE.CanvasTexture {
  const w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d')!
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 280; i++) {
    const x = rnd() * w, y = (0.12 + 0.76 * rnd()) * h, rx = 26 + rnd() * 90, ry = 7 + rnd() * 20, a = 0.1 + rnd() * 0.28
    for (const dx of [-w, 0, w]) {
      g.save(); g.translate(x + dx, y); g.scale(rx, ry)
      const rg = g.createRadialGradient(0, 0, 0, 0, 0, 1)
      rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = rg; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill(); g.restore()
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping
  return t
}

// ---- App-wide texture cache --------------------------------------------------------------------------------------------
// Textures are loaded ONCE per page load and shared by every globe mount; nothing disposes them while the app is running.
// If a texture file could not be loaded, the fallback is used for now and the next request tries the network again.
export type EarthMaps = { day: THREE.Texture; clouds: THREE.Texture; fallbackDay: boolean; fallbackClouds: boolean }
let cache: Promise<EarthMaps> | null = null
export function getEarthMaps(aniso: number): Promise<EarthMaps> {
  if (cache) return cache
  const p = Promise.all([loadTexture(TEX.day, aniso, true), loadCloudMask(TEX.clouds, aniso)]).then(([d, c]) => {
    const maps: EarthMaps = { day: d ?? buildFallbackEarth(aniso), clouds: c ?? buildFallbackClouds(), fallbackDay: !d, fallbackClouds: !c }
    if (maps.fallbackDay || maps.fallbackClouds) { cache = null; console.warn(`[globe] ${maps.fallbackDay ? 'earth-day.jpg ' : ''}${maps.fallbackClouds ? 'earth-clouds.jpg ' : ''}could not be loaded from /textures; using the fallback and retrying later`) }
    else console.info('[globe] Earth and cloud textures loaded (cached for the whole session)')
    return maps
  })
  cache = p
  return p
}

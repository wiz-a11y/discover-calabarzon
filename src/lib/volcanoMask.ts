// Builds an alpha mask of the volcano (everything darker than the sky) from the hero photo itself, in the browser.
// The mask has the same aspect ratio as the photo, so it can sit on a copy of the photo with the same `cover` sizing,
// and it fades out below the peak so the copy blends into the identical photo underneath.
export type VolcanoMask = { url: string; peakNy: number; iw: number; ih: number }

// Tuning: luminance (0-255) below SKY_LO is mountain, above SKY_HI is sky/cloud. Sample values from the live hero:
// volcano slopes ~110-120, sky 180-240.
export const SKY_LO = 140
export const SKY_HI = 178
export const FADE_START = 0.2, FADE_END = 0.38   // fraction of image height below the peak where the cutout fades out

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

export async function buildVolcanoMask(src: string): Promise<VolcanoMask | null> {
  const img = await new Promise<HTMLImageElement | null>(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src })
  if (!img || !img.naturalWidth) return null
  const w = Math.min(960, img.naturalWidth), h = Math.max(1, Math.round((w * img.naturalHeight) / img.naturalWidth))
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return null
  g.drawImage(img, 0, 0, w, h)
  const src4 = g.getImageData(0, 0, w, h).data
  const a = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const L = src4[i * 4] * 0.2126 + src4[i * 4 + 1] * 0.7152 + src4[i * 4 + 2] * 0.0722
    a[i] = 1 - smooth(SKY_LO, SKY_HI, L)
  }
  // peak = first row from the top where the central part of the image turns to mountain
  let peakRow = -1
  const x0 = Math.floor(w * 0.25), x1 = Math.floor(w * 0.75), need = Math.max(5, Math.round(w * 0.004))
  for (let y = 0; y < h && peakRow < 0; y++) {
    let n = 0
    for (let x = x0; x < x1; x++) if (a[y * w + x] > 0.7) n++
    if (n >= need) peakRow = y
  }
  if (peakRow < 0) return null
  // soften the edge slightly (3x3 average) and fade the cutout out below the peak
  const out = g.createImageData(w, h)
  const fadeA = peakRow + FADE_START * h, fadeB = peakRow + FADE_END * h
  for (let y = 0; y < h; y++) {
    const vf = 1 - smooth(fadeA, fadeB, y)
    for (let x = 0; x < w; x++) {
      let s = 0, n = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) { s += a[yy * w + xx]; n++ }
      }
      const o = (y * w + x) * 4
      out.data[o] = out.data[o + 1] = out.data[o + 2] = 255
      out.data[o + 3] = Math.round((s / n) * vf * 255)
    }
  }
  g.putImageData(out, 0, 0)
  const blob = await new Promise<Blob | null>(res => c.toBlob(res, 'image/png'))
  if (!blob) return null
  if ((import.meta as any).env?.DEV) console.info(`[hero] volcano mask ${w}x${h}, peak at ${(peakRow / h * 100).toFixed(1)}% of image height`)
  return { url: URL.createObjectURL(blob), peakNy: peakRow / h, iw: img.naturalWidth, ih: img.naturalHeight }
}

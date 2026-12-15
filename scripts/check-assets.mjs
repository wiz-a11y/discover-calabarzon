// Usage (project root):  node scripts/check-assets.mjs
// Verifies the globe/hero image files: exists, real image type (not HTML), dimensions, size, and 2:1 shape for the Earth maps.
import fs from 'node:fs'; import path from 'node:path'
const dims = b => {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { type: 'PNG', w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
  if (b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i < b.length - 9) { if (b[i] !== 0xff) { i++; continue } const m = b[i + 1]
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { type: 'JPEG', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }
      i += 2 + b.readUInt16BE(i + 2) } return { type: 'JPEG', w: 0, h: 0 } }
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return { type: 'WEBP', w: 0, h: 0 }
  if (b.toString('utf8', 0, 200).trim().toLowerCase().startsWith('<!doctype') || b.toString('utf8', 0, 200).includes('<html')) return { type: 'HTML (not an image!)', w: 0, h: 0 }
  return { type: 'unknown', w: 0, h: 0 }
}
const wanted = [
  ['public/textures/earth-day.jpg', 'Earth colour map (required for the real Earth)', true],
  ['public/textures/earth-clouds.jpg', 'Cloud map (white clouds on black)', true],
  ['public/hero/hero-bg.jpg', 'Homepage hero photo', false],
]
let bad = 0
for (const [file, label, wide] of wanted) {
  if (!fs.existsSync(file)) { console.log(`MISSING  ${file}  - ${label}`); bad++; continue }
  const b = fs.readFileSync(file), d = dims(b), kb = (b.length / 1024).toFixed(0)
  const issues = []
  if (d.type.startsWith('HTML') || d.type === 'unknown') issues.push('not a valid image file')
  if (b.length > 6 * 1024 * 1024) issues.push('larger than 6 MB (slow to load, heavy on GPU memory)')
  if (wide && d.w && Math.abs(d.w / d.h - 2) > 0.05) issues.push(`shape ${d.w}x${d.h} is not 2:1 (equirectangular maps must be 2:1)`)
  if (d.w > 4096) issues.push('wider than 4096 px (some GPUs cannot use it)')
  const ext = path.extname(file).slice(1).toUpperCase().replace('JPG', 'JPEG'); if (d.type !== ext && !d.type.startsWith('unknown') && !d.type.startsWith('HTML')) issues.push(`content is ${d.type} but the name ends in .${ext.toLowerCase()} (works in browsers, but rename it for clarity)`)
  console.log(`${issues.length ? 'CHECK   ' : 'OK      '} ${file}  ${d.type} ${d.w ? `${d.w}x${d.h}` : ''} ${kb} KB${issues.length ? '  <- ' + issues.join('; ') : ''}`)
  if (issues.some(i => /not a valid|2:1/.test(i))) bad++
}
if (fs.existsSync('public/textures')) { const others = fs.readdirSync('public/textures').filter(f => !wanted.some(([w]) => w.endsWith(f)) && !/README/i.test(f)); if (others.length) console.log(`\nOther files in public/textures: ${others.join(', ')}  (the globe also tries: earth-day.png/webp, earth.jpg, bluemarble-2048.png, 2048x1024-clouds.jpg, clouds.jpg)`) }
console.log(bad ? '\nFix the items above, restart the dev server, then hard-refresh (Ctrl+Shift+R).' : '\nAssets look fine.')
process.exit(bad ? 1 : 0)

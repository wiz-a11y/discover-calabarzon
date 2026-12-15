// Usage (project root):  node scripts/preflight.mjs            quick checks (seconds)
//                        node scripts/preflight.mjs --build    also runs TypeScript and a production build
// Runs the project's checks in order and prints a summary: imports, image assets, marker geography, map data, then optionally tsc + vite build.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'
const build = process.argv.includes('--build')
const steps = [
  ['Imports resolve', 'node', ['scripts/check-imports.mjs']],
  ['Image assets (Earth, clouds, hero)', 'node', ['scripts/check-assets.mjs']],
  ['Marker geography', 'node', ['scripts/verify-geo.mjs']],
]
if (build) steps.push(['TypeScript', 'npx', ['tsc', '--noEmit']], ['Production build', 'npx', ['vite', 'build']])
const results = []
for (const [name, cmd, args] of steps) {
  process.stdout.write(`\n=== ${name} ===\n`)
  try { execFileSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' }); results.push([name, 'PASS']) } catch { results.push([name, 'FAIL']) }
}
const mapOk = fs.existsSync('public/data/calabarzon-provinces.json')
results.push(['Map outline file (public/data/calabarzon-provinces.json)', mapOk ? 'PASS' : 'MISSING (run: node scripts/prepare-map-data.mjs)'])
console.log('\n=== Summary ===')
for (const [n, r] of results) console.log(`${r.startsWith('PASS') ? 'PASS   ' : 'ATTN   '} ${n}${r === 'PASS' ? '' : '  -> ' + r}`)
console.log('\nStill to check by hand: the click-through in QA-CHECKLIST.txt (animations, touch, transitions cannot be tested by scripts).')
process.exit(results.some(([, r]) => r === 'FAIL') ? 1 : 0)

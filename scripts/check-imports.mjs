// Usage (from the project root):  node scripts/check-imports.mjs
// Lists every relative import in src/ that does not resolve to a real file, and every page/component without a default export.
import fs from 'node:fs'; import path from 'node:path'
const root = process.cwd(), src = path.join(root, 'src')
const exts = ['', '.tsx', '.ts', '.jsx', '.js', '.css', '.json', '/index.tsx', '/index.ts', '/index.jsx', '/index.js']
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)])
const files = walk(src).filter(f => /\.(tsx?|jsx?)$/.test(f))
const re = /(?:import|export)\s[^'"`]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g
let bad = 0
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8'); let m
  while ((m = re.exec(text))) {
    const spec = m[1] || m[2] || m[3], base = path.resolve(path.dirname(f), spec)
    const hit = exts.map(e => base + e).find(p => fs.existsSync(p) && fs.statSync(p).isFile())
    if (!hit) { bad++; console.log(`MISSING  ${path.relative(root, f)}  ->  ${spec}`) }
    else if (path.basename(hit) !== path.basename(base + (exts.find(e => base + e === hit) ?? '')))  console.log(`CASE?    ${path.relative(root, f)}  ->  ${spec}`)
  }
}
for (const f of files.filter(f => /[\\/](pages|components)[\\/]/.test(f) && f.endsWith('.tsx'))) {
  const t = fs.readFileSync(f, 'utf8')
  if (!/export\s+default/.test(t) && !/\.d\.tsx$/.test(f)) console.log(`NO DEFAULT EXPORT (fine for helper-only files)  ${path.relative(root, f)}`)
}
console.log(bad ? `\n${bad} unresolved import(s).` : '\nAll relative imports resolve.')
process.exit(bad ? 1 : 0)

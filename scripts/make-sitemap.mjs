// Usage:  node scripts/make-sitemap.mjs --site=https://your-domain.example
// Writes public/sitemap.xml (every page and province) and public/robots.txt pointing to it.
import fs from 'node:fs'
const site = (process.argv.find(a => a.startsWith('--site='))?.slice(7) ?? '').replace(/\/+$/, '')
if (!/^https?:\/\//.test(site)) { console.error('Give your site address, e.g.  node scripts/make-sitemap.mjs --site=https://example.com'); process.exit(1) }
const routes = ['/', '/about', '/places', '/food', '/heritage', '/history', ...['cavite', 'laguna', 'batangas', 'rizal', 'quezon'].map(s => `/province/${s}`)]
const day = new Date().toISOString().slice(0, 10)
fs.mkdirSync('public', { recursive: true })
fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map(r => `  <url><loc>${site}${r}</loc><lastmod>${day}</lastmod><priority>${r === '/' ? '1.0' : r.startsWith('/province') ? '0.9' : '0.7'}</priority></url>`).join('\n')}\n</urlset>\n`)
fs.writeFileSync('public/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
console.log(`Wrote public/sitemap.xml (${routes.length} pages) and public/robots.txt for ${site}`)

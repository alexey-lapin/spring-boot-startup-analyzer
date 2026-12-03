// Verifies the GitHub Pages build (npm run build:pages): every route is a real document with
// its own metadata and content, and the discovery files are in place.
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const site = 'https://alexey-lapin.github.io/spring-boot-startup-analyzer/'
const read = (file) => readFileSync(new URL(`../dist-pages/${file}`, import.meta.url), 'utf8')
const count = (html, pattern) => html.match(new RegExp(pattern, 'g'))?.length ?? 0

const pages = { 'index.html': '', 'usage/index.html': 'usage/' }
const titles = new Set()

for (const [file, path] of Object.entries(pages)) {
  const html = read(file)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title, `${file}: title`)
  titles.add(title)
  assert.equal(count(html, '<link rel="canonical"'), 1, `${file}: one canonical`)
  assert.ok(html.includes(`<link rel="canonical" href="${site}${path}">`), `${file}: canonical URL`)
  assert.equal(count(html, '<meta name="description"'), 1, `${file}: one description`)
  assert.ok(
    html.includes(`<meta property="og:image" content="${site}og-image.png">`),
    `${file}: og`,
  )
  assert.equal(count(html, '<h1'), 1, `${file}: one h1 in the prerendered body`)
  assert.ok(!html.includes('__PUBLIC_PATH_REPLACE__'), `${file}: no Docker placeholder`)
}
assert.equal(titles.size, Object.keys(pages).length, 'distinct titles')
assert.ok(read('index.html').includes('"@type":"WebApplication"'), 'index.html: JSON-LD')

const sitemap = read('sitemap.xml')
for (const path of Object.values(pages)) assert.ok(sitemap.includes(`<loc>${site}${path}</loc>`))
assert.ok(read('llms.txt').startsWith('# Spring Boot Startup Analyzer'))
assert.ok(existsSync(new URL('../dist-pages/og-image.png', import.meta.url)), 'og-image.png')

console.log(`GitHub Pages build OK: ${Object.keys(pages).join(', ')}, sitemap.xml, llms.txt`)

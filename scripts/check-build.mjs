// Verifies a production build. Both builds prerender every route to a real document with its own
// title, description and content. Only the GitHub Pages build (npm run build:pages) carries the
// public-site metadata and discovery files; the Docker build (npm run build) has none of them.
// Usage: node scripts/check-build.mjs pages|docker
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const build = process.argv[2]
assert.ok(['pages', 'docker'].includes(build), 'usage: check-build.mjs pages|docker')
const pagesBuild = build === 'pages'
const dir = new URL(pagesBuild ? '../dist-pages/' : '../dist/', import.meta.url)
const site = 'https://alexey-lapin.github.io/spring-boot-startup-analyzer/'
const read = (file) => readFileSync(new URL(file, dir), 'utf8')
const count = (html, pattern) => html.match(new RegExp(pattern, 'g'))?.length ?? 0

const pages = { 'index.html': '', 'usage/index.html': 'usage/' }
const titles = new Set()

for (const [file, path] of Object.entries(pages)) {
  const html = read(file)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert.ok(title, `${file}: title`)
  titles.add(title)
  assert.equal(count(html, '<meta name="description"'), 1, `${file}: one description`)
  assert.equal(count(html, '<h1'), 1, `${file}: one h1 in the prerendered body`)
  if (pagesBuild) {
    assert.equal(count(html, '<link rel="canonical"'), 1, `${file}: one canonical`)
    assert.ok(html.includes(`<link rel="canonical" href="${site}${path}">`), `${file}: canonical`)
    assert.ok(
      html.includes(`<meta property="og:image" content="${site}og-image.png">`),
      `${file}: og`,
    )
    assert.ok(!html.includes('__PUBLIC_PATH_REPLACE__'), `${file}: no Docker placeholder`)
  } else {
    for (const tag of [
      'rel="canonical"',
      'property="og:',
      'name="twitter:',
      'application/ld+json',
    ]) {
      assert.ok(!html.includes(tag), `${file}: no public-site ${tag}`)
    }
  }
}
assert.equal(titles.size, Object.keys(pages).length, 'distinct titles')
assert.ok(!existsSync(new URL('.vite', dir)), 'no build-internal .vite folder')

const extras = ['sitemap.xml', 'llms.txt', 'og-image.png']
if (pagesBuild) {
  assert.ok(read('index.html').includes('"@type":"WebApplication"'), 'index.html: JSON-LD')
  const sitemap = read('sitemap.xml')
  for (const path of Object.values(pages)) assert.ok(sitemap.includes(`<loc>${site}${path}</loc>`))
  assert.ok(read('llms.txt').startsWith('# Spring Boot Startup Analyzer'))
  assert.ok(existsSync(new URL('og-image.png', dir)), 'og-image.png')
} else {
  for (const file of extras) assert.ok(!existsSync(new URL(file, dir)), `no ${file}`)
}

console.log(
  `${build} build OK: ${Object.keys(pages).join(', ')}${pagesBuild ? `, ${extras.join(', ')}` : ''}`,
)

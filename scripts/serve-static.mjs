// Serves a build like a static host: under a path prefix, directory index files, a 301 for a
// missing trailing slash and a real 404 otherwise (no single-page-app fallback). Test use only:
// it listens on loopback and never serves files outside the build folder.
// Usage: node scripts/serve-static.mjs <build folder> <path prefix> <port>
import { extname, join, resolve, sep } from 'node:path'
import { readFile, stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

const [folder = 'dist', prefix = '/', port = '4317'] = process.argv.slice(2)
const root = fileURLToPath(new URL(`../${folder}`, import.meta.url))
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
}

const isDir = (file) =>
  stat(file).then(
    (s) => s.isDirectory(),
    () => false,
  )

const handle = async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  if (!pathname.startsWith(prefix)) return res.writeHead(404).end()
  let file = resolve(root, `.${decodeURIComponent(pathname.slice(prefix.length - 1))}`)
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(404).end()
  if (!pathname.endsWith('/') && (await isDir(file))) {
    return res.writeHead(301, { location: `${pathname}/` }).end()
  }
  if (pathname.endsWith('/')) file = join(file, 'index.html')
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404).end('Not found')
  }
}

createServer((req, res) =>
  handle(req, res).catch(() => res.headersSent || res.writeHead(400).end('Bad request')),
).listen(Number(port), '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${prefix}`))

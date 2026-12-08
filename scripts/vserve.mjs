// A small static server that applies vercel.json's redirects, rewrites,
// headers and 404 handling to a built dist/, so browser tests see the routing
// production has (vite preview falls back to the home shell for ?tab= and for
// unknown routes).
//
// Not Vercel: no edge cache, no Brotli, and no /api functions -- /api/* answers
// 404 here, so tests mock the endpoints they need with page.route.
// Strict-Transport-Security is dropped, because this is plain http on loopback.
//
// Usage: node scripts/vserve.mjs [distDir] [vercel.json] [port]
// Defaults are relative to the repository root, not the working directory.
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs'
import { join, extname, normalize, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createGzip } from 'node:zlib'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const [distArg, cfgArg, portArg] = process.argv.slice(2)
const dist = resolve(ROOT, distArg ?? 'dist')
const cfgPath = resolve(ROOT, cfgArg ?? 'vercel.json')
const port = Number(portArg ?? process.env.E2E_PORT ?? 4399)

if (!existsSync(join(dist, 'index.html'))) {
  console.error(`vserve: ${join(dist, 'index.html')} not found. Run "npm run build" first.`)
  process.exit(1)
}
const cfg = JSON.parse(readFileSync(cfgPath, 'utf8'))

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.webp': 'image/webp', '.gif': 'image/gif',
  '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.pdf': 'application/pdf',
  '.txt': 'text/plain', '.xml': 'application/xml', '.ico': 'image/x-icon', '.vtt': 'text/vtt; charset=utf-8',
}
const toRe = (src) =>
  new RegExp('^' + src.replace(/[.+?^${}|[\]\\]/g, (c) => (c === '(' || c === ')' ? c : '\\' + c)).replace(/\(\.\*\)/g, '(.*)') + '$')
const hasOk = (rule, q) => !rule.has || rule.has.every((h) => h.type === 'query' && q.get(h.key) === h.value)

createServer((req, res) => {
  const u = new URL(req.url, 'http://x')
  let path
  try { path = decodeURIComponent(u.pathname) } catch { res.writeHead(400); return res.end() }
  for (const r of cfg.redirects || []) {
    if (toRe(r.source).test(path) && hasOk(r, u.searchParams)) {
      res.writeHead(r.permanent ? 308 : 307, { Location: r.destination })
      return res.end()
    }
  }
  let target = path
  for (const r of cfg.rewrites || []) {
    const m = path.match(toRe(r.source))
    if (m && hasOk(r, u.searchParams)) { target = r.destination.replace('$1', m[1] ?? ''); break }
  }
  const headers = {}
  for (const h of cfg.headers || []) {
    if (toRe(h.source).test(path) || toRe(h.source).test(u.pathname)) for (const { key, value } of h.headers) headers[key] = value
  }
  delete headers['Strict-Transport-Security']
  let file = normalize(join(dist, target))
  if (!file.startsWith(normalize(dist))) { res.writeHead(400); return res.end() }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html')
  if (target === '/') file = join(dist, 'index.html')
  let status = 200
  if (!existsSync(file) || target.startsWith('/api/')) { status = 404; file = join(dist, '404.html') }
  const type = TYPES[extname(file).toLowerCase()] || 'application/octet-stream'
  const size = statSync(file).size
  // Range support, so <video> seeks behave as on a real host.
  const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
  if (range && status === 200) {
    const start = range[1] ? +range[1] : 0
    const end = range[2] ? Math.min(+range[2], size - 1) : size - 1
    res.writeHead(206, { ...headers, 'Content-Type': type, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1 })
    if (req.method === 'HEAD') return res.end()
    return createReadStream(file, { start, end }).pipe(res)
  }
  const gz = /gzip/.test(req.headers['accept-encoding'] || '') && /text|javascript|json|svg|xml/.test(type)
  res.writeHead(status, { ...headers, 'Content-Type': type, 'Accept-Ranges': 'bytes', ...(gz ? { 'Content-Encoding': 'gzip' } : { 'Content-Length': size }) })
  if (req.method === 'HEAD') return res.end()
  const s = createReadStream(file)
  gz ? s.pipe(createGzip()).pipe(res) : s.pipe(res)
}).listen(port, '127.0.0.1', () => console.log(`vserve ${dist} on http://127.0.0.1:${port}`))

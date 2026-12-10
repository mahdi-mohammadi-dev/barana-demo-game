const { createReadStream, statSync } = require('node:fs')
const { createServer } = require('node:http')
const { extname, join, normalize } = require('node:path')

const host = '127.0.0.1'
const port = 5173
const mimeTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
}


createServer((request, response) => {
  const urlPath = decodeURIComponent(request.url.split('?')[0])
  const relativePath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '')
  const normalizedPath = normalize(relativePath)
  if (normalizedPath.startsWith('..') || !['index.html', 'assets', 'webfonts'].some(root => normalizedPath === root || normalizedPath.startsWith(`${root}\\`))) {
    response.writeHead(404).end()
    return
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  const filePath = join(__dirname, normalizedPath)
  try {
    if (!statSync(filePath).isFile()) throw new Error('Not a file')
  } catch {
    response.writeHead(404).end()
    return
  }

  response.setHeader('Content-Type', mimeTypes[extname(filePath)] || 'application/octet-stream')
  response.setHeader('Cache-Control', normalizedPath === 'index.html' ? 'no-cache' : 'public, max-age=31536000, immutable')
  if (request.method === 'HEAD') {
    response.end()
    return
  }

  const page = createReadStream(filePath)
  page.on('error', () => response.writeHead(500).end('Could not read index.html'))
  page.pipe(response)
}).listen(port, host, () => {
  console.log(`Local: http://${host}:${port}/`)
})

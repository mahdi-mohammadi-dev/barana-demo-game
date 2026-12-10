const { createReadStream } = require('node:fs')
const { createServer } = require('node:http')
const { join } = require('node:path')

const host = '127.0.0.1'
const port = 5173
const entry = join(__dirname, 'index.html')


createServer((request, response) => {
  const path = request.url.split('?')[0]
  if (path !== '/' && path !== '/index.html') {
    response.writeHead(404).end()
    return
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }

  response.setHeader('Content-Type', 'text/html; charset=utf-8')
  response.setHeader('Cache-Control', 'no-store')
  if (request.method === 'HEAD') {
    response.end()
    return
  }

  const page = createReadStream(entry)
  page.on('error', () => response.writeHead(500).end('Could not read index.html'))
  page.pipe(response)
}).listen(port, host, () => {
  console.log(`Local: http://${host}:${port}/`)
})

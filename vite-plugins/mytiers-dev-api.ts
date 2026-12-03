import type { Connect, Plugin } from 'vite'
import { createMyTiersClient } from '../server/mytiers.js'

const client = createMyTiersClient({ username: process.env.MYTIERS_USERNAME || undefined })

const handler: Connect.NextHandleFunction = async (req, res, next) => {
  const url = new URL(req.url ?? '/', 'http://localhost')
  // Подключено на /api/mytiers, поэтому здесь путь — просто /<kind>
  const kind = url.pathname.replace(/^\/+/, '')
  if (!kind || kind.includes('/')) return next()
  const { status, body, contentType, stale } = await client.handle(kind, url.searchParams.get('username'))
  res.statusCode = status
  res.setHeader('content-type', contentType)
  if (stale) res.setHeader('x-cache', 'stale')
  res.end(body)
}

// В dev и preview /api/mytiers/* отвечает сам Vite (кеш только в памяти) — запускать server/ не нужно
export const mytiersDevApiPlugin = (): Plugin => ({
  name: 'link-profile:mytiers-dev-api',
  configureServer(server) {
    server.middlewares.use('/api/mytiers', handler)
  },
  configurePreviewServer(server) {
    server.middlewares.use('/api/mytiers', handler)
  },
})

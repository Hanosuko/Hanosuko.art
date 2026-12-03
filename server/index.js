import express from 'express'
import Database from 'better-sqlite3'
import { createHash } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createCistiersClient } from './cistiers.js'
import { createServerStatusClient } from './minecraft.js'
import { createDiscordClient } from './discord.js'
import { createMyTiersClient } from './mytiers.js'

const PORT = Number(process.env.PORT ?? 3000)
const HOST = process.env.HOST ?? '127.0.0.1'
const DB_PATH = process.env.DB_PATH ?? './data/views.sqlite'
const IP_SALT = process.env.IP_SALT

if (!IP_SALT) {
  throw new Error('IP_SALT must be set before starting the API server')
}

mkdirSync(dirname(DB_PATH), { recursive: true })

const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')
db.exec(`
  CREATE TABLE IF NOT EXISTS views (
    ip_hash TEXT NOT NULL,
    day TEXT NOT NULL,
    PRIMARY KEY (ip_hash, day)
  );
  CREATE TABLE IF NOT EXISTS upstream_cache (
    key TEXT PRIMARY KEY,
    body BLOB NOT NULL,
    content_type TEXT NOT NULL,
    fetched_at INTEGER NOT NULL
  );
`)

const insertView = db.prepare('INSERT OR IGNORE INTO views (ip_hash, day) VALUES (?, ?)')
const countViews = db.prepare('SELECT COUNT(*) AS total FROM views')

const getTotal = () => Number(countViews.get().total)

// Прокси (nginx, traefik) дописывает адрес посетителя в конец X-Forwarded-For. Начало списка присылает
// сам посетитель: бери мы первый адрес — накрутить счётчик можно было бы выдуманными IP
const getClientIp = (req) => {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',').at(-1).trim()
  }
  return req.socket.remoteAddress ?? '0.0.0.0'
}

const hashIp = (ip) => createHash('sha256').update(`${IP_SALT}:${ip}`).digest('hex')

const today = () => new Date().toISOString().slice(0, 10)

const cistiers = createCistiersClient({ userAgent: process.env.CISTIERS_USER_AGENT || undefined })

const serverStatus = createServerStatusClient({ address: process.env.MC_SERVER_ADDRESS || undefined })
const discord = createDiscordClient({ userId: process.env.DISCORD_USER_ID || undefined })

// Последние удачные ответы внешних сервисов: переживают и падение сервиса, и перезапуск контейнера
const readCache = db.prepare('SELECT body, content_type, fetched_at FROM upstream_cache WHERE key = ?')
const writeCache = db.prepare(
  'INSERT INTO upstream_cache (key, body, content_type, fetched_at) VALUES (?, ?, ?, ?) ' +
    'ON CONFLICT(key) DO UPDATE SET body = excluded.body, content_type = excluded.content_type, fetched_at = excluded.fetched_at',
)
const cacheStore = {
  get: (key) => {
    const row = readCache.get(key)
    return row ? { body: row.body, contentType: row.content_type, fetchedAt: Number(row.fetched_at) } : null
  },
  set: (key, entry) => writeCache.run(key, entry.body, entry.contentType, entry.fetchedAt),
}
const mytiers = createMyTiersClient({ username: process.env.MYTIERS_USERNAME || undefined, store: cacheStore })

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 'loopback')
app.use(express.json({ limit: '4kb' }))

app.get('/api/views', (_req, res) => {
  res.set('cache-control', 'no-store')
  res.json({ total: getTotal() })
})

app.post('/api/views', (req, res) => {
  const ip = getClientIp(req)
  insertView.run(hashIp(ip), today())
  res.set('cache-control', 'no-store')
  res.json({ total: getTotal() })
})

app.get('/api/cistiers', async (req, res) => {
  const { status, body } = await cistiers.handle(req.query.username)
  res
    .status(status)
    .set('cache-control', status === 200 ? 'public, max-age=300' : 'no-store')
    .json(body)
})

app.get('/api/server', async (req, res) => {
  const fresh = req.query.fresh === '1'
  res.set('cache-control', fresh ? 'no-store' : 'public, max-age=30').json(await serverStatus.get({ fresh }))
})

for (const [kind, maxAge] of [['user', 300], ['presence', 10]]) {
  app.get(`/api/discord/${kind}`, async (req, res) => {
    const { status, body } = await discord.handle(kind, req.query.id)
    res
      .status(status)
      .set('cache-control', status === 200 ? `public, max-age=${maxAge}` : 'no-store')
      .json(body)
  })
}

const MYTIERS_MAX_AGE = { player: 60, guilds: 300, avatar: 3600 }
app.get('/api/mytiers/:kind', async (req, res) => {
  const { status, body, contentType, stale } = await mytiers.handle(req.params.kind, req.query.username)
  res
    .status(status)
    .set('content-type', contentType)
    .set('cache-control', status === 200 ? `public, max-age=${MYTIERS_MAX_AGE[req.params.kind]}` : 'no-store')
  if (stale) res.set('x-cache', 'stale')
  res.send(body)
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

const httpServer = app.listen(PORT, HOST, () => {
  console.log(`[link-profile-api] listening on ${HOST}:${PORT}`)
  void cistiers.warmUp()
  void mytiers.warmUp()
})

// В контейнере node — процесс № 1, и без обработчика SIGTERM просто игнорируется:
// Docker ждал 10 секунд и убивал процесс при каждом деплое
const shutdown = () => {
  httpServer.close(() => {
    db.close()
    process.exit(0)
  })
  httpServer.closeIdleConnections()
  // Долгий запрос не должен задерживать остановку
  setTimeout(() => process.exit(0), 3_000).unref()
}
process.once('SIGTERM', shutdown)
process.once('SIGINT', shutdown)

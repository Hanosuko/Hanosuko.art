// MyTiers (mytiers.ru) через наш сервер: игрок, список китов и скин для шапки карточки.
// Последний удачный ответ хранится в store (на сервере — SQLite), поэтому, когда mytiers.ru лежит,
// карточка показывает последние известные тиры, а не ошибку.
// Модуль общий: его использует server/index.js и dev-плагин Vite (vite-plugins/mytiers-dev-api.ts).

const SITE = 'https://mytiers.ru'
const TIMEOUT_MS = 6_000
const TTL_MS = { player: 5 * 60 * 1000, guilds: 60 * 60 * 1000, avatar: 60 * 60 * 1000 }

// Тот же ник, что profile.mytiers.username; другой — через переменную MYTIERS_USERNAME.
// Чужие ники не проксируем, чтобы сервер не стал открытым прокси
export const DEFAULT_USERNAME = 'Hanosuko'

const urlFor = (kind, username) => {
  const name = encodeURIComponent(username)
  if (kind === 'player') return `${SITE}/api/players/${name}`
  if (kind === 'guilds') return `${SITE}/api/guilds`
  return `${SITE}/api/avatar/${name}?s=256`
}

// Хранилище в памяти — для dev и как запасной вариант
export const memoryStore = () => {
  const map = new Map()
  return { get: (key) => map.get(key) ?? null, set: (key, entry) => map.set(key, entry) }
}

export const createMyTiersClient = ({ username = DEFAULT_USERNAME, store = memoryStore() } = {}) => {
  const pending = new Map()

  const fetchFresh = (kind) => {
    if (!pending.has(kind)) {
      const job = (async () => {
        const response = await fetch(urlFor(kind, username), {
          headers: { accept: kind === 'avatar' ? 'image/*' : 'application/json' },
          signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        if (!response.ok) throw new Error(`mytiers ${kind} responded ${response.status}`)
        const body = Buffer.from(await response.arrayBuffer())
        // Битый JSON в кеш не кладём: иначе он переживёт и падение, и восстановление сайта
        if (kind !== 'avatar') JSON.parse(body.toString('utf8'))
        const entry = { body, contentType: response.headers.get('content-type') ?? 'application/octet-stream', fetchedAt: Date.now() }
        store.set(`mytiers:${kind}`, entry)
        return entry
      })()
        .catch((error) => {
          console.warn('[mytiers]', error instanceof Error ? error.message : error)
          throw error
        })
        .finally(() => pending.delete(kind))
      pending.set(kind, job)
    }
    return pending.get(kind)
  }

  // Ответ для GET /api/mytiers/<kind>?username=...
  const handle = async (kind, rawUsername) => {
    if (!(kind in TTL_MS)) return { status: 404, body: Buffer.from('{"error":"unknown"}'), contentType: 'application/json' }
    if (String(rawUsername ?? '').toLowerCase() !== username.toLowerCase()) {
      return { status: 404, body: Buffer.from('{"error":"unknown user"}'), contentType: 'application/json' }
    }

    const cached = store.get(`mytiers:${kind}`)
    if (cached && Date.now() - cached.fetchedAt < TTL_MS[kind]) return { status: 200, ...cached, stale: false }
    // Устаревший ответ отдаём сразу, свежий подтягиваем в фоне: посетитель не ждёт mytiers.ru
    if (cached) {
      fetchFresh(kind).catch(() => {})
      return { status: 200, ...cached, stale: true }
    }
    try {
      return { status: 200, ...(await fetchFresh(kind)), stale: false }
    } catch {
      return { status: 502, body: Buffer.from('{"error":"upstream unavailable"}'), contentType: 'application/json' }
    }
  }

  // Заполнить кеш при старте, чтобы первый посетитель не ждал mytiers.ru
  const warmUp = () => Promise.allSettled(Object.keys(TTL_MS).map((kind) => fetchFresh(kind)))

  return { handle, warmUp }
}

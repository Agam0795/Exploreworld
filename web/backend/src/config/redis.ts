/**
 * Redis client with in-memory Map fallback for dev environments
 * that don't have Redis installed.
 */
import Redis from 'ioredis'

// ─── In-memory fallback ────────────────────────────────────────────────────────
class MemoryStore {
  private store = new Map<string, { value: string; expiresAt?: number }>()

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key)
    if (!entry) return null
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key)
      return null
    }
    return entry.value
  }

  async set(key: string, value: string, exMode?: string, ttl?: number): Promise<string> {
    const expiresAt = exMode === 'EX' && ttl ? Date.now() + ttl * 1000 : undefined
    this.store.set(key, { value, expiresAt })
    return 'OK'
  }

  async del(key: string): Promise<number> {
    return this.store.delete(key) ? 1 : 0
  }

  async keys(pattern: string): Promise<string[]> {
    const regex = new RegExp('^' + pattern.replace(/\*/g, '.*') + '$')
    return [...this.store.keys()].filter(k => regex.test(k))
  }

  async mget(...keys: string[]): Promise<(string | null)[]> {
    return Promise.all(keys.map(k => this.get(k)))
  }

  async incrby(key: string, amount: number): Promise<number> {
    const val = parseInt((await this.get(key)) || '0', 10)
    const next = val + amount
    await this.set(key, String(next))
    return next
  }

  async lpush(key: string, ...values: string[]): Promise<number> {
    const existing = JSON.parse((await this.get(key)) || '[]') as string[]
    const updated = [...values.reverse(), ...existing]
    await this.set(key, JSON.stringify(updated))
    return updated.length
  }

  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    const arr = JSON.parse((await this.get(key)) || '[]') as string[]
    return stop === -1 ? arr.slice(start) : arr.slice(start, stop + 1)
  }

  async ltrim(key: string, start: number, stop: number): Promise<string> {
    const arr = JSON.parse((await this.get(key)) || '[]') as string[]
    await this.set(key, JSON.stringify(arr.slice(start, stop === -1 ? undefined : stop + 1)))
    return 'OK'
  }

  async expire(key: string, seconds: number): Promise<number> {
    const entry = this.store.get(key)
    if (!entry) return 0
    entry.expiresAt = Date.now() + seconds * 1000
    return 1
  }

  async exists(key: string): Promise<number> {
    return (await this.get(key)) !== null ? 1 : 0
  }

  async sadd(key: string, ...members: string[]): Promise<number> {
    const set = new Set(JSON.parse((await this.get(key)) || '[]') as string[])
    let added = 0
    for (const m of members) { if (!set.has(m)) { set.add(m); added++ } }
    await this.set(key, JSON.stringify([...set]))
    return added
  }

  async sismember(key: string, member: string): Promise<number> {
    const set = new Set(JSON.parse((await this.get(key)) || '[]') as string[])
    return set.has(member) ? 1 : 0
  }
}

// ─── Export singleton ──────────────────────────────────────────────────────────
let redisClient: Redis | MemoryStore

const REDIS_URL = process.env.REDIS_URL

if (REDIS_URL) {
  const client = new Redis(REDIS_URL, { maxRetriesPerRequest: 3, enableReadyCheck: false, lazyConnect: true })
  client.on('connect', () => console.log('✅ Redis connected'))
  client.on('error', (err) => console.warn('⚠️  Redis error (falling back to memory):', err.message))
  redisClient = client
} else {
  console.log('📦 Redis not configured — using in-memory store (dev mode)')
  redisClient = new MemoryStore()
}

export { redisClient }
export type RedisClient = Redis | MemoryStore

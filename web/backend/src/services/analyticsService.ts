import { AnalyticsEvent } from '../models/AnalyticsEvent'
import { redisClient } from '../config/redis'
import { logger } from '../utils/logger'

const QUEUE_KEY = 'analytics:event_queue'
const QUEUE_MAX = 10000

export interface AnalyticsEventPayload {
  userId?: string
  sessionId?: string
  event: string
  properties?: Record<string, unknown>
  platform: 'web' | 'mobile' | 'admin'
  userAgent?: string
  ip?: string
  timestamp?: Date
}

/**
 * Push an analytics event into the Redis queue (or in-memory fallback).
 * The flush job processes this every 5 minutes.
 */
export async function trackEvent(payload: AnalyticsEventPayload): Promise<void> {
  try {
    const entry = JSON.stringify({ ...payload, timestamp: payload.timestamp || new Date() })
    await redisClient.lpush(QUEUE_KEY, entry)
    // Cap queue size to prevent unbounded growth
    await redisClient.ltrim(QUEUE_KEY, 0, QUEUE_MAX - 1)
  } catch (err) {
    logger.error('analyticsService.trackEvent error:', err)
    // Don't throw — analytics should never break main request flow
  }
}

/**
 * Flush the Redis queue to MongoDB.
 * Called by the cron job every 5 minutes.
 */
export async function flushAnalyticsQueue(): Promise<number> {
  try {
    const items = await redisClient.lrange(QUEUE_KEY, 0, -1)
    if (!items.length) return 0

    const docs = items.map(raw => {
      try { return JSON.parse(raw) } catch { return null }
    }).filter(Boolean)

    if (docs.length) {
      await AnalyticsEvent.insertMany(docs, { ordered: false })
      await redisClient.del(QUEUE_KEY)
      logger.debug(`Analytics: flushed ${docs.length} events to MongoDB`)
    }
    return docs.length
  } catch (err) {
    logger.error('analyticsService.flushAnalyticsQueue error:', err)
    return 0
  }
}

/**
 * Get aggregated overview stats for a given period.
 */
export async function getOverviewStats(periodDays = 7): Promise<object> {
  const since = new Date(Date.now() - periodDays * 24 * 60 * 60 * 1000)
  const [total, byPlatform, byEvent] = await Promise.all([
    AnalyticsEvent.countDocuments({ timestamp: { $gte: since } }),
    AnalyticsEvent.aggregate([
      { $match: { timestamp: { $gte: since } } },
      { $group: { _id: '$platform', count: { $sum: 1 } } },
    ]),
    AnalyticsEvent.aggregate([
      { $match: { timestamp: { $gte: since } } },
      { $group: { _id: '$event', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 },
    ]),
  ])

  return { total, byPlatform, topEvents: byEvent, periodDays }
}

/**
 * Increment a real-time counter in Redis (e.g. today's visitor count).
 */
export async function incrementCounter(key: string, amount = 1): Promise<void> {
  try {
    await redisClient.incrby(`analytics:counter:${key}`, amount)
    await redisClient.expire(`analytics:counter:${key}`, 86400) // 24h TTL
  } catch { /* silent */ }
}

export async function getCounter(key: string): Promise<number> {
  try {
    const val = await redisClient.get(`analytics:counter:${key}`)
    return parseInt(val || '0', 10)
  } catch { return 0 }
}

import { Router, Request, Response } from 'express'
import mongoose from 'mongoose'
import { authenticate } from '../middleware/authenticate'
import { requireMinRole } from '../middleware/role'

const router = Router()

/**
 * GET /api/v1/system/health
 * Returns system health metrics for the admin dashboard.
 */
router.get('/health', authenticate, requireMinRole('analyst'), async (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState
  const dbStatus = dbState === 1 ? 'healthy' : dbState === 2 ? 'connecting' : 'unhealthy'

  let activeSockets = 0
  let trackingKeys: string[] = []
  try {
    const { getIO } = await import('../sockets') as typeof import('../sockets')
    const io = getIO()
    activeSockets = io ? ((io.engine as any)?.clientsCount ?? 0) : 0
    const { redisClient } = await import('../config/redis')
    trackingKeys = await redisClient.keys('tracking:user:*')
  } catch { /* ignore */ }

  res.json({
    success: true,
    data: {
      apiUptime: Number((process.uptime() / 3600 * 100).toFixed(2)),   // fake % — real uptime monitor needed in prod
      uptime: process.uptime(),
      dbStatus,
      database: dbStatus,
      storageUsed: 0,
      storageTotal: 100,
      cacheHitRate: 0,
      activeSockets,
      liveTourists: trackingKeys.length,
      memoryUsedMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
      nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    },
  })
})

export default router

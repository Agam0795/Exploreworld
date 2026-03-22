import { Request, Response, NextFunction } from 'express'
import { TrackingLog } from '../models/TrackingLog'
import { AuthRequest } from '../middleware/authenticate'
import { ok, paginated } from '../utils/apiResponse'
import { redisClient } from '../config/redis'

/**
 * GET /api/v1/tracking/live  — all currently active tourists from Redis cache
 */
export async function getLiveTourists(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const keys = await redisClient.keys('tracking:user:*')
    const records = await redisClient.mget(...(keys.length ? keys : ['__none__']))
    const tourists = records
      .filter(Boolean)
      .map(r => { try { return JSON.parse(r!) } catch { return null } })
      .filter(Boolean)
    ok(res, tourists, `${tourists.length} active tourists`)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/tracking/heatmap  — aggregated lat/lng points for heatmap rendering
 */
export async function getHeatmap(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const hours = parseInt(String(req.query.hours || '24'))
    const since = new Date(Date.now() - hours * 60 * 60 * 1000)

    const points = await TrackingLog.aggregate([
      { $match: { timestamp: { $gte: since } } },
      { $group: { _id: { lat: { $round: ['$latitude', 3] }, lng: { $round: ['$longitude', 3] } }, count: { $sum: 1 } } },
      { $project: { _id: 0, lat: '$_id.lat', lng: '$_id.lng', count: 1 } },
      { $limit: 5000 },
    ])
    ok(res, points, `${points.length} heatmap points for last ${hours}h`)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/tracking/history/:userId  — location history for a specific user (admin)
 */
export async function getUserHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(200, parseInt(String(req.query.limit || '50')))
    const skip = (page - 1) * limit
    const hours = parseInt(String(req.query.hours || '24'))
    const since = new Date(Date.now() - hours * 60 * 60 * 1000)

    const [logs, total] = await Promise.all([
      TrackingLog.find({ userId: req.params.userId, timestamp: { $gte: since } })
        .sort({ timestamp: -1 }).skip(skip).limit(limit),
      TrackingLog.countDocuments({ userId: req.params.userId, timestamp: { $gte: since } }),
    ])
    paginated(res, logs, total, page, limit)
  } catch (err) { next(err) }
}

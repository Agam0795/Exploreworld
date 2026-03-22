import { Request, Response, NextFunction } from 'express'
import { AuthRequest } from '../middleware/authenticate'
import { ok, badRequest } from '../utils/apiResponse'
import { trackEvent, getOverviewStats, getCounter } from '../services/analyticsService'
import { Booking } from '../models/Booking'
import { User } from '../models/User'
import { Monument } from '../models/Monument'
import { AnalyticsEvent } from '../models/AnalyticsEvent'
import { TrackingLog } from '../models/TrackingLog'
import mongoose from 'mongoose'

/**
 * POST /api/v1/analytics/event  — track a client event
 */
export async function postEvent(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { event, properties, sessionId, platform } = req.body
    if (!event || !platform) { badRequest(res, 'event and platform are required'); return }
    await trackEvent({
      userId: req.user?.userId,
      sessionId,
      event,
      properties: properties || {},
      platform,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    })
    res.status(204).end()
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/overview?period=7
 */
export async function getOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = parseInt(String(req.query.period || '7'))
    const stats = await getOverviewStats(period)
    ok(res, stats)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/tourists/live-count
 */
export async function getLiveCount(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { redisClient } = await import('../config/redis')
    const keys = await redisClient.keys('tracking:user:*')
    const todayCount = await getCounter('active_tourists')
    ok(res, { liveNow: keys.length, todayTotal: todayCount })
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/monuments/popular
 */
export async function getPopularMonuments(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    const popular = await AnalyticsEvent.aggregate([
      { $match: { event: 'monument_viewed', timestamp: { $gte: since } } },
      { $group: { _id: '$properties.monumentId', views: { $sum: 1 } } },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ])
    ok(res, popular)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/revenue?period=30
 */
export async function getRevenue(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = parseInt(String(req.query.period || '30'))
    const since = new Date(Date.now() - period * 24 * 60 * 60 * 1000)
    const revenue = await Booking.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$totalPrice' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ])
    const totalRevenue = revenue.reduce((sum, d) => sum + d.total, 0)
    ok(res, { revenue, totalRevenue, period })
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/bookings?period=30&type=hotel
 */
export async function getBookingAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = parseInt(String(req.query.period || '30'))
    const since = new Date(Date.now() - period * 24 * 60 * 60 * 1000)
    const filter: Record<string, unknown> = { createdAt: { $gte: since } }
    if (req.query.type) filter.type = req.query.type

    const [byDay, byStatus, byType] = await Promise.all([
      Booking.aggregate([
        { $match: filter },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Booking.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Booking.aggregate([
        { $match: filter },
        { $group: { _id: '$type', count: { $sum: 1 } } },
      ]),
    ])
    ok(res, { byDay, byStatus, byType })
  } catch (err) { next(err) }
}
/**
 * GET /api/v1/analytics/activity?limit=20
 * Returns a merged activity feed of recent bookings, reviews, registrations etc.
 */
export async function getActivity(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Math.min(parseInt(String(req.query.limit || '20')), 50)
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [recentBookings, recentUsers, recentEvents] = await Promise.all([
      Booking.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('userId', 'name avatar')
        .lean(),
      User.find({ createdAt: { $gte: since } })
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('name email avatar role createdAt')
        .lean(),
      AnalyticsEvent.find({ timestamp: { $gte: since }, event: { $in: ['booking_created', 'review_posted', 'sos_triggered', 'user_registered'] } })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean(),
    ])

    // Merge into a unified feed
    const feed: object[] = [
      ...recentBookings.map((b: any) => ({
        id: String(b._id),
        type: 'booking',
        userName: b.userId?.name ?? 'User',
        description: `made a ${b.type ?? 'booking'} (${b.status})`,
        createdAt: b.createdAt,
        timestamp: b.createdAt,
        meta: { bookingId: b._id, status: b.status, amount: b.totalPrice },
      })),
      ...recentUsers.map((u: any) => ({
        id: `reg-${u._id}`,
        type: 'registration',
        userName: u.name,
        description: `registered as ${u.role}`,
        createdAt: u.createdAt,
        timestamp: u.createdAt,
        meta: { userId: u._id, role: u.role },
      })),
      ...recentEvents.map((e: any) => ({
        id: String(e._id),
        type: e.event,
        userName: 'User',
        description: e.event.replace(/_/g, ' '),
        createdAt: e.timestamp,
        timestamp: e.timestamp,
        meta: e.properties,
      })),
    ]
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit)

    ok(res, feed)
  } catch (err) { next(err) }
}

/**
 * GET /api/v1/analytics/dashboard?period=30
 * Comprehensive admin dashboard overview with all KPI metrics.
 */
export async function getDashboardOverview(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const period = parseInt(String(req.query.period || '30'))
    const since = new Date(Date.now() - period * 24 * 60 * 60 * 1000)
    const prevSince = new Date(Date.now() - period * 2 * 24 * 60 * 60 * 1000)

    const [totalBookings, prevBookings, totalRevenue, prevRevenue,
      activeUsers, prevUsers, bookingsByStatus, topDestinations,
      liveTouristKeys] = await Promise.all([
      Booking.countDocuments({ createdAt: { $gte: since } }),
      Booking.countDocuments({ createdAt: { $gte: prevSince, $lt: since } }),
      Booking.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: since } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      Booking.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: prevSince, $lt: since } } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
      User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
      User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }),
      Booking.aggregate([{ $match: { createdAt: { $gte: since } } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Booking.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$destinationId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 7 },
        { $lookup: { from: 'destinations', localField: '_id', foreignField: '_id', as: 'dest' } },
        { $unwind: { path: '$dest', preserveNullAndEmptyArrays: true } },
      ]),
      (async () => { try { const { redisClient } = await import('../config/redis'); return redisClient.keys('tracking:user:*') } catch { return [] } })(),
    ])

    const rev = (totalRevenue[0]?.total ?? 0) as number
    const prevRev = (prevRevenue[0]?.total ?? 0) as number
    const avgBookingValue = totalBookings > 0 ? rev / totalBookings : 0

    const pctChange = (curr: number, prev: number) =>
      prev === 0 ? (curr > 0 ? 100 : 0) : Math.round(((curr - prev) / prev) * 100)

    ok(res, {
      totalBookings,
      bookingGrowth: pctChange(totalBookings, prevBookings),
      totalRevenue: rev,
      revenueGrowth: pctChange(rev, prevRev),
      activeUsers,
      userGrowth: pctChange(activeUsers, prevUsers),
      avgBookingValue,
      avgValueGrowth: 0,
      bookingsByStatus: bookingsByStatus.map((b: any) => ({ status: b._id, count: b.count })),
      liveTourists: (liveTouristKeys as string[]).length,
      period,
    })
  } catch (err) { next(err) }
}

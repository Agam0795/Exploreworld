import { Namespace, Socket } from 'socket.io'
import { logger } from '../utils/logger'

export function initAdminSocket(ns: Namespace): void {
  ns.on('connection', (socket: Socket) => {
    logger.debug(`[/admin] connected: ${socket.id}`)

    // Admins join the main admin room
    socket.join('admin:main')

    // Send periodic stats update every 60s
    const statsInterval = setInterval(async () => {
      try {
        const { Booking } = await import('../models/Booking')
        const { User } = await import('../models/User')
        const { redisClient } = await import('../config/redis')

        const now = new Date()
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())

        const [newBookingsToday, activeUsers] = await Promise.all([
          Booking.countDocuments({ createdAt: { $gte: startOfDay } }),
          User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 5 * 60 * 1000) } }),
        ])

        const trackingKeys = await redisClient.keys('tracking:user:*')

        socket.emit('stats:update', {
          newBookings: newBookingsToday,
          activeTourists: trackingKeys.length,
          activeUsers,
          timestamp: new Date().toISOString(),
        })
      } catch (err) {
        logger.error('[/admin] stats:update error:', err)
      }
    }, 60_000)

    socket.on('disconnect', () => {
      clearInterval(statsInterval)
      logger.debug(`[/admin] disconnected: ${socket.id}`)
    })

    // Admin can push a capacity notice to tourists near a monument
    socket.on('capacity:notice', async (data: { monumentId: string; message: string }) => {
      const trackingNs = socket.nsp.server.of('/tracking')
      trackingNs.emit('monument:capacity_notice', {
        monumentId: data.monumentId,
        message: data.message || 'This monument is currently crowded. Please plan accordingly.',
        timestamp: new Date().toISOString(),
      })
    })
  })
}

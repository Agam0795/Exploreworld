import { Namespace, Socket } from 'socket.io'
import { TrackingLog } from '../models/TrackingLog'
import { Monument } from '../models/Monument'
import { redisClient } from '../config/redis'
import { findNearbyMonuments } from '../utils/geoUtils'
import { logger } from '../utils/logger'
import { incrementCounter } from '../services/analyticsService'

interface LocationUpdate {
  userId: string
  latitude: number
  longitude: number
  accuracy?: number
  altitude?: number
  speed?: number
  heading?: number
  timestamp?: string
  currentDestination?: string
  batteryLevel?: number
  isOnline?: boolean
  sessionId?: string
}

export function initTrackingSocket(ns: Namespace): void {
  ns.on('connection', (socket: Socket) => {
    const userId = (socket.handshake.auth as { userId?: string }).userId || socket.data.userId
    logger.debug(`[/tracking] connected: ${socket.id} userId=${userId}`)

    // Track active user count
    incrementCounter('active_tourists').catch(() => {})

    socket.on('location:update', async (data: LocationUpdate) => {
      try {
        const { latitude, longitude, accuracy, altitude, speed, heading,
          currentDestination, batteryLevel, isOnline, sessionId } = data

        if (!latitude || !longitude) return

        const uid = userId || data.userId

        // 1. Save to MongoDB TrackingLog
        const log = new TrackingLog({
          userId: uid,
          sessionId: sessionId || socket.id,
          latitude, longitude, accuracy, altitude, speed, heading,
          currentDestination, batteryLevel, isOnline,
          platform: 'mobile',
          timestamp: data.timestamp ? new Date(data.timestamp) : new Date(),
        })

        // 2. Check nearby monuments
        const allMonuments = await Monument.find({ isActive: true })
          .select('name location capacity')
          .lean()

        const nearby = findNearbyMonuments(latitude, longitude, allMonuments as Parameters<typeof findNearbyMonuments>[2], 0.5)
        log.monumentsNearby = nearby.map(m => m._id)
        await log.save()

        // 3. Update Redis position cache (TTL: 5 min)
        const posKey = `tracking:user:${uid}`
        await redisClient.set(posKey, JSON.stringify({
          userId: uid, latitude, longitude, accuracy, speed, heading,
          batteryLevel, isOnline, currentDestination, timestamp: new Date().toISOString(),
          socketId: socket.id,
        }), 'EX', 300)

        // 4. Broadcast to /admin namespace
        const adminNs = socket.nsp.server.of('/admin')
        adminNs.emit('tourist:location', {
          userId: uid, latitude, longitude, speed, heading,
          batteryLevel, isOnline, currentDestination, timestamp: new Date().toISOString(),
        })

        // 5. Emit nearby monuments back to tourist
        if (nearby.length > 0) {
          socket.emit('monument:nearby', nearby.map(m => ({
            id: m._id, name: m.name, distanceKm: m.distanceKm,
            latitude: m.latitude, longitude: m.longitude,
          })))
        }

        // 6. Check capacity alerts
        for (const monument of nearby) {
          const cap = monument.capacity
          if (cap && cap.current >= cap.alertThreshold) {
            adminNs.emit('crowd:alert', {
              monumentId: monument._id, monumentName: monument.name,
              current: cap.current, max: cap.max, threshold: cap.alertThreshold,
              timestamp: new Date().toISOString(),
            })
          }
        }
      } catch (err) {
        logger.error('[/tracking] location:update error:', err)
      }
    })

    socket.on('sos', (data: { message?: string; latitude?: number; longitude?: number }) => {
      const uid = userId || (socket.handshake.auth as { userId?: string }).userId
      logger.warn(`[/tracking] SOS received from userId=${uid}`)
      socket.nsp.server.of('/admin').emit('tourist:sos', {
        userId: uid, socketId: socket.id, ...data, timestamp: new Date().toISOString(),
      })
    })

    socket.on('disconnect', () => {
      logger.debug(`[/tracking] disconnected: ${socket.id}`)
      // Update Redis to mark offline
      if (userId) {
        redisClient.del(`tracking:user:${userId}`).catch(() => {})
      }
    })
  })
}

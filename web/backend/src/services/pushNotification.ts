import { User } from '../models/User'
import { Notification } from '../models/Notification'
import { sendFCMNotification, sendFCMMulticast } from '../config/firebase'
import { logger } from '../utils/logger'
import { getIO } from '../sockets'

interface PushPayload {
  title: string
  body: string
  imageUrl?: string
  data?: Record<string, string>
  type: string
}

/**
 * Send a push notification to a single user.
 * Tries FCM first (for mobile/web push), then falls back to socket in-app notification.
 */
export async function sendToUser(userId: string, payload: PushPayload): Promise<void> {
  try {
    const user = await User.findById(userId).select('+fcmToken socketId')
    if (!user) return

    // Store in DB
    await Notification.create({
      userId,
      title: payload.title,
      body: payload.body,
      type: payload.type,
      data: payload.data || {},
      channels: ['inApp', user.fcmToken ? 'push' : undefined].filter(Boolean),
      status: 'sent',
      sentAt: new Date(),
    })

    // Socket in-app (if connected)
    const io = getIO()
    if (io && user.socketId) {
      io.to(user.socketId).emit('notification', {
        title: payload.title,
        body: payload.body,
        data: payload.data,
        type: payload.type,
        timestamp: new Date().toISOString(),
      })
    }

    // FCM push
    if (user.fcmToken) {
      await sendFCMNotification(user.fcmToken, { title: payload.title, body: payload.body }, payload.data)
    }
  } catch (err) {
    logger.error('pushNotification.sendToUser error:', err)
  }
}

/**
 * Broadcast a push notification to all users with a given role (or all users).
 */
export async function broadcastToRole(role: string | 'all', payload: PushPayload): Promise<{ sent: number; failed: number }> {
  try {
    const query = role === 'all' ? { isActive: true } : { role, isActive: true }
    const users = await User.find(query).select('+fcmToken socketId').lean()

    const tokens = users.map(u => u.fcmToken).filter(Boolean) as string[]
    let sent = 0; let failed = 0

    // FCM multicast (up to 500 tokens per batch)
    if (tokens.length) {
      for (let i = 0; i < tokens.length; i += 500) {
        const batch = tokens.slice(i, i + 500)
        const result = await sendFCMMulticast(batch, { title: payload.title, body: payload.body }, payload.data)
        sent += result.successCount
        failed += result.failureCount
      }
    }

    // Socket broadcast to in-app users
    const io = getIO()
    if (io) {
      io.emit('notification', {
        title: payload.title,
        body: payload.body,
        data: payload.data,
        type: payload.type,
        timestamp: new Date().toISOString(),
      })
    }

    // Store broadcast notification
    await Notification.create({
      title: payload.title,
      body: payload.body,
      type: 'broadcast',
      data: payload.data || {},
      channels: ['push', 'inApp'],
      status: 'sent',
      sentAt: new Date(),
    })

    return { sent, failed }
  } catch (err) {
    logger.error('pushNotification.broadcastToRole error:', err)
    return { sent: 0, failed: 0 }
  }
}

import { Response, NextFunction } from 'express'
import { Notification } from '../models/Notification'
import { User } from '../models/User'
import { AuthRequest } from '../middleware/authenticate'
import { ok, created, paginated, badRequest } from '../utils/apiResponse'
import { sendToUser, broadcastToRole } from '../services/pushNotification'
import { getIO } from '../sockets'

export async function getNotifications(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const page = Math.max(1, parseInt(String(req.query.page || '1')))
    const limit = Math.min(50, parseInt(String(req.query.limit || '20')))
    const skip = (page - 1) * limit

    const filter = { userId: req.user!.userId, expiresAt: { $not: { $lt: new Date() } } }
    const [notifications, total] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Notification.countDocuments(filter),
    ])
    paginated(res, notifications, total, page, limit)
  } catch (err) { next(err) }
}

export async function markRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!.userId },
      { status: 'read', readAt: new Date() }
    )
    ok(res, null, 'Marked as read')
  } catch (err) { next(err) }
}

export async function markAllRead(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await Notification.updateMany(
      { userId: req.user!.userId, status: { $ne: 'read' } },
      { status: 'read', readAt: new Date() }
    )
    ok(res, null, 'All marked as read')
  } catch (err) { next(err) }
}

/**
 * POST /api/v1/notifications/send  — send to a specific user (admin)
 */
export async function sendNotification(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { userId, title, body, type = 'system', data } = req.body
    if (!userId || !title || !body) { badRequest(res, 'userId, title and body are required'); return }
    await sendToUser(userId, { title, body, type, data })
    ok(res, null, 'Notification sent')
  } catch (err) { next(err) }
}

/**
 * POST /api/v1/notifications/broadcast  — send to all users or a role (admin)
 */
export async function broadcastNotification(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { title, body, type = 'broadcast', role = 'all', data } = req.body
    if (!title || !body) { badRequest(res, 'title and body are required'); return }

    const result = await broadcastToRole(role, { title, body, type, data })

    // Also broadcast via socket to all connected clients
    const io = getIO()
    io?.emit('notification', { title, body, type, data, timestamp: new Date().toISOString() })

    created(res, result, `Broadcast sent: ${result.sent} FCM, ${result.failed} failed`)
  } catch (err) { next(err) }
}

/**
 * PUT /api/v1/users/:id/fcm-token  — update FCM token (called on login/app open)
 */
export async function updateFcmToken(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { token } = req.body
    if (!token) { badRequest(res, 'token is required'); return }
    await User.findByIdAndUpdate(req.user!.userId, { fcmToken: token })
    ok(res, null, 'FCM token updated')
  } catch (err) { next(err) }
}

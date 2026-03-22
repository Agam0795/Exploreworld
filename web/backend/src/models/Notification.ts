import mongoose, { Document, Schema } from 'mongoose'

export type NotificationChannel = 'push' | 'email' | 'sms' | 'inApp'
export type NotificationStatus = 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
export type NotificationType =
  | 'booking_confirmed' | 'booking_cancelled' | 'booking_completed'
  | 'payment_success' | 'payment_failed'
  | 'monument_nearby' | 'crowd_alert' | 'sos'
  | 'new_message' | 'review_reminder' | 'offer'
  | 'system' | 'broadcast'

export interface INotification extends Document {
  userId?: mongoose.Types.ObjectId  // undefined = broadcast
  title: string
  body: string
  type: NotificationType
  imageUrl?: string
  data: Record<string, string>
  channels: NotificationChannel[]
  status: NotificationStatus
  sentAt?: Date
  readAt?: Date
  expiresAt?: Date
  createdAt: Date
}

const notificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  title: { type: String, required: true, maxlength: 200 },
  body: { type: String, required: true, maxlength: 1000 },
  type: {
    type: String,
    enum: ['booking_confirmed', 'booking_cancelled', 'booking_completed',
      'payment_success', 'payment_failed', 'monument_nearby', 'crowd_alert',
      'sos', 'new_message', 'review_reminder', 'offer', 'system', 'broadcast'],
    required: true,
  },
  imageUrl: { type: String },
  data: { type: Map, of: String, default: {} },
  channels: [{ type: String, enum: ['push', 'email', 'sms', 'inApp'] }],
  status: { type: String, enum: ['pending', 'sent', 'delivered', 'read', 'failed'], default: 'pending' },
  sentAt: { type: Date },
  readAt: { type: Date },
  expiresAt: { type: Date },
}, { timestamps: true })

notificationSchema.index({ userId: 1, createdAt: -1 })
notificationSchema.index({ status: 1, createdAt: 1 })

export const Notification = mongoose.model<INotification>('Notification', notificationSchema)

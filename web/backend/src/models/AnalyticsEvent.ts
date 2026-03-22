import mongoose, { Document, Schema } from 'mongoose'

export type AnalyticsPlatform = 'web' | 'mobile' | 'admin'

export interface IAnalyticsEvent extends Document {
  userId?: mongoose.Types.ObjectId
  sessionId?: string
  event: string
  properties: Record<string, unknown>
  platform: AnalyticsPlatform
  userAgent?: string
  ip?: string
  timestamp: Date
}

const analyticsEventSchema = new Schema<IAnalyticsEvent>({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  sessionId: { type: String },
  event: { type: String, required: true, index: true },
  properties: { type: Schema.Types.Mixed, default: {} },
  platform: { type: String, enum: ['web', 'mobile', 'admin'], required: true },
  userAgent: { type: String },
  ip: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
}, { timestamps: false })

analyticsEventSchema.index({ userId: 1, timestamp: -1 })
analyticsEventSchema.index({ event: 1, timestamp: -1 })
analyticsEventSchema.index({ platform: 1, timestamp: -1 })

export const AnalyticsEvent = mongoose.model<IAnalyticsEvent>('AnalyticsEvent', analyticsEventSchema)

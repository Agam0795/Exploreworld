import mongoose, { Document, Schema } from 'mongoose'

export interface ITrackingLog extends Document {
  userId: mongoose.Types.ObjectId
  sessionId: string
  latitude: number
  longitude: number
  accuracy?: number
  altitude?: number
  speed?: number
  heading?: number
  timestamp: Date
  currentDestination?: string
  monumentsNearby: string[]
  batteryLevel?: number
  isOnline?: boolean
  appVersion?: string
  platform?: 'ios' | 'android' | 'web'
}

const trackingLogSchema = new Schema<ITrackingLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sessionId: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  accuracy: { type: Number },
  altitude: { type: Number },
  speed: { type: Number },
  heading: { type: Number },
  timestamp: { type: Date, default: Date.now, index: true },
  currentDestination: { type: String },
  monumentsNearby: [{ type: String }],
  batteryLevel: { type: Number, min: 0, max: 100 },
  isOnline: { type: Boolean },
  appVersion: { type: String },
  platform: { type: String, enum: ['ios', 'android', 'web'] },
}, { timestamps: false })

// 2dsphere index for geo queries
trackingLogSchema.index({ latitude: 1, longitude: 1 })
trackingLogSchema.index({ userId: 1, timestamp: -1 })

export const TrackingLog = mongoose.model<ITrackingLog>('TrackingLog', trackingLogSchema)

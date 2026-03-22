import mongoose, { Document, Schema } from 'mongoose'

export type TransportType = 'flight' | 'train' | 'bus' | 'cab' | 'ferry'

export interface ITransport extends Document {
  type: TransportType
  name: string
  operator: string
  from: { city: string; code?: string; terminal?: string; lat?: number; lng?: number }
  to: { city: string; code?: string; terminal?: string; lat?: number; lng?: number }
  departure: Date
  arrival: Date
  durationMinutes: number
  pricing: { economy: number; business?: number; firstClass?: number; currency: string }
  seatsAvailable: number
  totalSeats: number
  amenities: string[]
  isActive: boolean
  createdAt: Date
}

const transportSchema = new Schema<ITransport>({
  type: { type: String, enum: ['flight', 'train', 'bus', 'cab', 'ferry'], required: true },
  name: { type: String, required: true },
  operator: { type: String, required: true },
  from: {
    city: { type: String, required: true },
    code: { type: String },
    terminal: { type: String },
    lat: { type: Number },
    lng: { type: Number },
  },
  to: {
    city: { type: String, required: true },
    code: { type: String },
    terminal: { type: String },
    lat: { type: Number },
    lng: { type: Number },
  },
  departure: { type: Date, required: true },
  arrival: { type: Date, required: true },
  durationMinutes: { type: Number, required: true },
  pricing: {
    economy: { type: Number, required: true, min: 0 },
    business: { type: Number },
    firstClass: { type: Number },
    currency: { type: String, default: 'INR' },
  },
  seatsAvailable: { type: Number, default: 0 },
  totalSeats: { type: Number, default: 0 },
  amenities: [{ type: String }],
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

transportSchema.index({ 'from.city': 1, 'to.city': 1, departure: 1 })
transportSchema.index({ type: 1, departure: 1 })

export const Transport = mongoose.model<ITransport>('Transport', transportSchema)

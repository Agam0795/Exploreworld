import mongoose, { Document, Schema } from 'mongoose'

export interface IMonument extends Document {
  name: string
  slug: string
  description: string
  history?: string
  location: {
    lat: number
    lng: number
    city: string
    state: string
    country: string
    address: string
  }
  category: string
  images: string[]
  audioGuide?: string
  timing: {
    open: string
    close: string
    daysOpen: string[]
    holidayClosed: boolean
  }
  pricing: {
    indian: number
    foreigner: number
    child: number
    student: number
    currency: string
  }
  capacity: {
    max: number
    current: number
    alertThreshold: number
  }
  rating: { avg: number; count: number }
  nearbyAttractions: Array<{ monumentId: string; distance: number }>
  accessibility: boolean
  parking: boolean
  dressCode?: string
  photography: boolean
  isActive: boolean
  isFeatured: boolean
  isUNESCO: boolean
  createdAt: Date
  updatedAt: Date
}

const monumentSchema = new Schema<IMonument>({
  name: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  history: { type: String },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, default: 'India' },
    address: { type: String, required: true },
  },
  category: { type: String, required: true },
  images: [{ type: String }],
  audioGuide: { type: String },
  timing: {
    open: { type: String, default: '09:00' },
    close: { type: String, default: '18:00' },
    daysOpen: [{ type: String }],
    holidayClosed: { type: Boolean, default: false },
  },
  pricing: {
    indian: { type: Number, default: 0 },
    foreigner: { type: Number, default: 0 },
    child: { type: Number, default: 0 },
    student: { type: Number, default: 0 },
    currency: { type: String, default: 'INR' },
  },
  capacity: {
    max: { type: Number, default: 500 },
    current: { type: Number, default: 0 },
    alertThreshold: { type: Number, default: 400 },
  },
  rating: {
    avg: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  nearbyAttractions: [{ monumentId: String, distance: Number }],
  accessibility: { type: Boolean, default: false },
  parking: { type: Boolean, default: false },
  dressCode: { type: String },
  photography: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isUNESCO: { type: Boolean, default: false },
}, { timestamps: true })

monumentSchema.index({ 'location.lat': 1, 'location.lng': 1 })
monumentSchema.index({ 'location.city': 1 })
monumentSchema.index({ isActive: 1, isFeatured: -1 })

export const Monument = mongoose.model<IMonument>('Monument', monumentSchema)

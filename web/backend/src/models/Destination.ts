import mongoose, { Document, Schema } from 'mongoose'

export interface IDestination extends Document {
  name: string
  slug: string
  description: string
  shortDescription: string
  country: string
  state: string
  city: string
  location: { lat: number; lng: number }
  images: string[]
  coverImage: string
  category: string
  mood: string[]
  season: string[]
  budgetTier: 'budget' | 'mid-range' | 'luxury'
  rating: { avg: number; count: number }
  highlights: string[]
  bestTimeToVisit: string
  language: string[]
  currency: string
  timezone: string
  isActive: boolean
  isFeatured: boolean
  isTrending: boolean
  visitCount: number
  createdAt: Date
  updatedAt: Date
}

const destinationSchema = new Schema<IDestination>({
  name: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  shortDescription: { type: String, maxlength: 500 },
  country: { type: String, required: true },
  state: { type: String },
  city: { type: String },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  images: [{ type: String }],
  coverImage: { type: String },
  category: { type: String },
  mood: [{ type: String }],
  season: [{ type: String }],
  budgetTier: { type: String, enum: ['budget', 'mid-range', 'luxury'], default: 'mid-range' },
  rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
  highlights: [{ type: String }],
  bestTimeToVisit: { type: String },
  language: [{ type: String }],
  currency: { type: String, default: 'INR' },
  timezone: { type: String, default: 'Asia/Kolkata' },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  visitCount: { type: Number, default: 0 },
}, { timestamps: true })

destinationSchema.index({ country: 1, city: 1 })
destinationSchema.index({ isActive: 1, isFeatured: -1, rating: -1 })
destinationSchema.index({ name: 'text', description: 'text', city: 'text', country: 'text' })

export const Destination = mongoose.model<IDestination>('Destination', destinationSchema)

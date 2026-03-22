import mongoose, { Document, Schema } from 'mongoose'

export interface IGuide extends Document {
  userId: mongoose.Types.ObjectId
  name: string
  photo?: string
  bio: string
  languages: string[]
  specialties: string[]
  city: string
  state: string
  country: string
  pricePerDay: number
  pricePerHour: number
  currency: string
  certifications: string[]
  experience: number
  rating: { avg: number; count: number }
  availability: boolean
  backgroundCheck: boolean
  isActive: boolean
  isFeatured: boolean
  phone?: string
  email?: string
  createdAt: Date
  updatedAt: Date
}

const guideSchema = new Schema<IGuide>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true },
  photo: { type: String },
  bio: { type: String, maxlength: 1000 },
  languages: [{ type: String }],
  specialties: [{ type: String }],
  city: { type: String, required: true },
  state: { type: String },
  country: { type: String, default: 'India' },
  pricePerDay: { type: Number, min: 0 },
  pricePerHour: { type: Number, min: 0 },
  currency: { type: String, default: 'INR' },
  certifications: [{ type: String }],
  experience: { type: Number, default: 0 },
  rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
  availability: { type: Boolean, default: true },
  backgroundCheck: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  phone: { type: String },
  email: { type: String },
}, { timestamps: true })

guideSchema.index({ city: 1, availability: 1 })
guideSchema.index({ 'rating.avg': -1 })
guideSchema.index({ name: 'text', bio: 'text', city: 'text' })

export const Guide = mongoose.model<IGuide>('Guide', guideSchema)

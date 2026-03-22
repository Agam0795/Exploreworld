import mongoose, { Document, Schema } from 'mongoose'

export interface IHotel extends Document {
  name: string
  slug: string
  description: string
  location: { lat: number; lng: number; city: string; state: string; country: string; address: string }
  images: string[]
  stars: number
  amenities: string[]
  rooms: Array<{ type: string; price: number; maxGuests: number; available: number; images: string[] }>
  checkIn: string
  checkOut: string
  policies: { cancellation: string; pets: boolean; smoking: boolean }
  rating: { avg: number; count: number }
  contactPhone: string
  contactEmail: string
  isActive: boolean
  isFeatured: boolean
  partnerId?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const hotelSchema = new Schema<IHotel>({
  name: { type: String, required: true, index: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    city: { type: String, required: true },
    state: { type: String },
    country: { type: String, default: 'India' },
    address: { type: String },
  },
  images: [{ type: String }],
  stars: { type: Number, min: 1, max: 5, default: 3 },
  amenities: [{ type: String }],
  rooms: [{
    type: { type: String },
    price: { type: Number, min: 0 },
    maxGuests: { type: Number, min: 1 },
    available: { type: Number, min: 0 },
    images: [{ type: String }],
  }],
  checkIn: { type: String, default: '14:00' },
  checkOut: { type: String, default: '11:00' },
  policies: {
    cancellation: { type: String, default: 'Free cancellation 24h before check-in' },
    pets: { type: Boolean, default: false },
    smoking: { type: Boolean, default: false },
  },
  rating: { avg: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
  contactPhone: { type: String },
  contactEmail: { type: String },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  partnerId: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true })

hotelSchema.index({ 'location.city': 1 })
hotelSchema.index({ stars: 1, 'rating.avg': -1 })
hotelSchema.index({ name: 'text', description: 'text', 'location.city': 'text' })

export const Hotel = mongoose.model<IHotel>('Hotel', hotelSchema)

import mongoose, { Document, Schema } from 'mongoose'

export interface IBooking extends Document {
  user: mongoose.Types.ObjectId
  type: 'hotel' | 'flight' | 'train' | 'bus' | 'guide' | 'package' | 'cab'
  itemId: string
  itemName: string
  bookingRef: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  checkIn?: Date
  checkOut?: Date
  guests: number
  nights?: number
  totalPrice: number
  currency: string
  paymentStatus: 'pending' | 'paid' | 'refunded'
  specialRequests?: string
  createdAt: Date
}

const bookingSchema = new Schema<IBooking>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['hotel', 'flight', 'train', 'bus', 'guide', 'package', 'cab'], required: true },
  itemId: { type: String, required: true },
  itemName: { type: String, required: true },
  bookingRef: { type: String, unique: true, required: true },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'confirmed' },
  checkIn: { type: Date },
  checkOut: { type: Date },
  guests: { type: Number, default: 1, min: 1, max: 20 },
  nights: { type: Number },
  totalPrice: { type: Number, required: true, min: 0 },
  currency: { type: String, default: 'USD' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded'], default: 'paid' },
  specialRequests: { type: String, maxlength: 500 },
}, { timestamps: true })

bookingSchema.index({ user: 1, createdAt: -1 })
// Note: bookingRef uniqueness is already enforced via `unique: true` in the schema field definition

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema)

import mongoose, { Document, Schema } from 'mongoose'

export interface IReview extends Document {
  user: mongoose.Types.ObjectId
  userName: string
  itemId: string
  itemType: 'destination' | 'hotel' | 'guide' | 'package' | 'monument'
  itemName: string
  rating: number
  title: string
  content: string
  images: string[]
  helpful: number
  isVerified: boolean
  createdAt: Date
}

const reviewSchema = new Schema<IReview>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true },
  itemId: { type: String, required: true },
  itemType: { type: String, enum: ['destination', 'hotel', 'guide', 'package', 'monument'], required: true },
  itemName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, required: true, maxlength: 2000 },
  images: [{ type: String }],
  helpful: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true })

reviewSchema.index({ itemId: 1, itemType: 1 })
reviewSchema.index({ user: 1, createdAt: -1 })

export const Review = mongoose.model<IReview>('Review', reviewSchema)

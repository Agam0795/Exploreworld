import mongoose, { Document, Schema } from 'mongoose'

export interface IItinerary extends Document {
  user: mongoose.Types.ObjectId
  title: string
  destination: string
  startDate: Date
  endDate: Date
  duration: number
  travelers: number
  mood: string
  budget: 'budget' | 'mid-range' | 'luxury'
  pace: 'relaxed' | 'moderate' | 'intensive'
  days: Array<{
    day: number
    date: Date
    title: string
    activities: Array<{ time: string; name: string; description: string; duration: string; cost: number; category: string }>
    accommodation: string
    budget: { accommodation: number; food: number; activities: number; transport: number }
  }>
  totalBudget: { accommodation: number; food: number; activities: number; transport: number; total: number }
  isAIGenerated: boolean
  isPublic: boolean
  createdAt: Date
}

const itinerarySchema = new Schema<IItinerary>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, maxlength: 200 },
  destination: { type: String, required: true },
  startDate: { type: Date },
  endDate: { type: Date },
  duration: { type: Number, required: true, min: 1 },
  travelers: { type: Number, default: 1 },
  mood: { type: String },
  budget: { type: String, enum: ['budget', 'mid-range', 'luxury'], default: 'mid-range' },
  pace: { type: String, enum: ['relaxed', 'moderate', 'intensive'], default: 'moderate' },
  days: [{
    day: Number,
    date: Date,
    title: String,
    activities: [{ time: String, name: String, description: String, duration: String, cost: Number, category: String }],
    accommodation: String,
    budget: { accommodation: Number, food: Number, activities: Number, transport: Number },
  }],
  totalBudget: { accommodation: Number, food: Number, activities: Number, transport: Number, total: Number },
  isAIGenerated: { type: Boolean, default: false },
  isPublic: { type: Boolean, default: false },
}, { timestamps: true })

itinerarySchema.index({ user: 1, createdAt: -1 })

export const Itinerary = mongoose.model<IItinerary>('Itinerary', itinerarySchema)

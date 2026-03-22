import mongoose, { Document, Schema } from 'mongoose'
import bcrypt from 'bcryptjs'

export type UserRole =
  | 'tourist' | 'premium' | 'guide' | 'hotel_partner'
  | 'moderator' | 'analyst' | 'admin' | 'super_admin'
  | 'user'  // legacy alias for tourist

export interface IUser extends Document {
  name: string
  email: string
  password: string
  avatar?: string
  role: UserRole
  phone?: string
  bio?: string
  nationality?: string
  preferredLanguage: string
  preferredCurrency: string
  isVerified: boolean
  isActive: boolean
  wishlist: string[]
  fcmToken?: string
  socketId?: string
  firebaseUid?: string
  twoFactorEnabled: boolean
  preferences: {
    notifications: boolean
    travelMood: string
  }
  location?: { city: string; country: string }
  stats: {
    bookings: number
    monumentsVisited: number
    reviewsWritten: number
    kmTraveled: number
  }
  loyaltyPoints: number
  lastActive?: Date
  deletedAt?: Date
  createdAt: Date
  comparePassword(plain: string): Promise<boolean>
}

const userSchema = new Schema<IUser>({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar: { type: String },
  role: {
    type: String,
    enum: ['tourist', 'premium', 'guide', 'hotel_partner', 'moderator', 'analyst', 'admin', 'super_admin', 'user'],
    default: 'tourist',
  },
  phone: { type: String },
  bio: { type: String, maxlength: 500 },
  nationality: { type: String },
  preferredLanguage: { type: String, default: 'en' },
  preferredCurrency: { type: String, default: 'INR' },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  wishlist: [{ type: String }],
  fcmToken: { type: String, select: false },
  socketId: { type: String },
  firebaseUid: { type: String, sparse: true, index: true },
  twoFactorEnabled: { type: Boolean, default: false },
  preferences: {
    notifications: { type: Boolean, default: true },
    travelMood: { type: String, default: 'adventure' },
  },
  location: {
    city: { type: String },
    country: { type: String },
  },
  stats: {
    bookings: { type: Number, default: 0 },
    monumentsVisited: { type: Number, default: 0 },
    reviewsWritten: { type: Number, default: 0 },
    kmTraveled: { type: Number, default: 0 },
  },
  loyaltyPoints: { type: Number, default: 0 },
  lastActive: { type: Date },
  deletedAt: { type: Date },
}, { timestamps: true })

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

userSchema.methods.comparePassword = async function (plain: string): Promise<boolean> {
  return bcrypt.compare(plain, this.password)
}

export const User = mongoose.model<IUser>('User', userSchema)

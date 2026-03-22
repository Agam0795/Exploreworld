// ===========================
// CORE ENTITY TYPES
// ===========================

export interface User {
  _id: string
  name: string
  email: string
  avatar?: string
  role: 'user' | 'admin' | 'guide'
  phone?: string
  country?: string
  language: string
  currency: string
  loyaltyPoints: number
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
  travelerStats: TravelerStats
  createdAt: string
}

export interface TravelerStats {
  countriesVisited: number
  monumentsSeen: number
  totalTrips: number
  reviewsWritten: number
}

export interface Destination {
  _id: string
  name: string
  slug: string
  country: string
  state: string
  city: string
  coords: { lat: number; lng: number }
  images: string[]
  coverImage: string
  tagline: string
  description: string
  rating: number
  reviewCount: number
  bestSeason: Season[]
  category: DestinationCategory[]
  budgetTier: BudgetTier
  activities: string[]
  climate: string
  currency: string
  language: string
  timezone: string
  popularWith: string[]
  distance?: number // from user (calculated)
  // Optional extended fields used by pages
  id?: string
  shortDescription?: string
  budget?: { min: number; max: number; currency?: string }
  tags?: string[]
  isHiddenGem?: boolean
  isTrending?: boolean
  bestTimeToVisit?: string
  tips?: string[]
}

export interface Monument {
  _id: string
  name: string
  destinationId: string
  destinationName: string
  city: string
  country: string
  coords: { lat: number; lng: number }
  images: string[]
  coverImage: string
  category: string
  description: string
  history: string
  builtYear?: number | string
  timings: OpeningHours[]
  entryFees: EntryFee[]
  dressCode?: string
  tips: string[]
  accessibility: string[]
  parking: string
  bestTimeToVisit: string
  nearbyAttractions: NearbyAttraction[]
  rating: number
  reviewCount: number
  duration: string // "2-3 hours"
  closedOn?: string[]
  distance?: number
  // Optional extended fields used by pages
  id?: string
  location?: { city: string; country: string; coordinates: { lat: number; lng: number } }
  architecture?: string
  visitDuration?: string
  shortDescription?: string
}

export interface Hotel {
  _id: string
  name: string
  city: string
  country: string
  address: string
  coords: { lat: number; lng: number }
  images: string[]
  coverImage: string
  starRating: 1 | 2 | 3 | 4 | 5
  pricePerNight: number
  currency: string
  rating: number
  reviewCount: number
  amenities: string[]
  roomTypes: RoomType[]
  checkInTime: string
  checkOutTime: string
  policies: string[]
  description: string
  distanceFromCenter?: number
  // Optional extended fields used by pages
  id?: string
  coordinates?: { lat: number; lng: number }
  isFeatured?: boolean
  shortDescription?: string
}

export interface Transport {
  _id: string
  type: TransportType
  operator: string
  operatorLogo?: string
  from: string
  fromCode?: string
  to: string
  toCode?: string
  departureTime: string
  arrivalTime: string
  duration: string
  price: number
  currency: string
  seatsAvailable: number
  totalSeats?: number
  stops: number
  stopDetails?: string[]
  amenities?: string[]
  rating?: number
  class?: string
  id?: string
  image?: string
}

export interface Guide {
  _id: string
  name: string
  photo: string
  city: string
  country: string
  languages: string[]
  specialty: string[]
  rating: number
  reviewCount: number
  pricePerDay: number
  currency: string
  bio: string
  experience: number // years
  tours: TourOffered[]
  verified: boolean
  available: boolean
  badges: string[]
  // Optional extended fields used by pages
  id?: string
  avatar?: string
  isVerified?: boolean
  location?: string
}

export interface Itinerary {
  _id?: string
  userId?: string
  title: string
  destination: string
  duration: number
  budget: number | string
  budgetCurrency: string
  interests: string[]
  groupType: GroupType
  days: ItineraryDay[]
  totalCost: number
  createdAt?: string
  isPublic?: boolean
  shareToken?: string
  // AI planner extended fields
  startDate?: string
  endDate?: string
  travelers?: number
  mood?: string
  pace?: string
  totalBudget?: { accommodation: number; food: number; activities: number; transport: number; total: number }
  isAIGenerated?: boolean
  highlights?: string[]
  tips?: string[]
  packingList?: string[]
  emergencyContacts?: { police?: string; medical?: string; tourist?: string }
}

export interface ItineraryDay {
  day: number
  date?: string
  title: string
  morning?: Activity
  lunch?: Activity
  afternoon?: Activity
  evening?: Activity
  night?: Activity
  totalCost: number
  activities?: Activity[]
  description?: string
  accommodation?: string
  meals?: string[]
  transport?: string
  notes?: string
  budget?: { accommodation: number; food: number; activities: number; transport: number }
}

export interface Activity {
  name: string
  type?: 'monument' | 'restaurant' | 'activity' | 'transport' | 'hotel' | 'shopping' | 'entertainment'
  category?: string
  description?: string
  location?: string
  time?: string
  duration?: string
  cost: number
  currency?: string
  notes?: string
  icon?: string
  rating?: number
  tips?: string
}

export interface Booking {
  _id: string
  userId: string
  type: 'hotel' | 'flight' | 'train' | 'bus' | 'guide' | 'cab' | 'rental' | 'package'
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'upcoming'
  details: BookingDetails
  totalPrice: number
  currency: string
  bookingRef: string
  createdAt: string
  travelDate: string
  passengers?: PassengerDetail[]
}

export interface BookingDetails {
  itemName: string
  itemImage?: string
  from?: string
  to?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  rooms?: number
  seats?: string[]
  class?: string
  duration?: string
  guideId?: string
  transportId?: string
  hotelId?: string
  roomType?: string
  city?: string
  departureTime?: string
  arrivalTime?: string
  days?: number
  nights?: number
  starRating?: number
  guideName?: string
  tourName?: string
  [key: string]: unknown
}

export interface Review {
  _id: string
  userId: string
  userName: string
  userAvatar?: string
  itemId: string
  itemType: 'destination' | 'monument' | 'hotel' | 'guide' | 'transport'
  rating: number
  title?: string
  comment: string
  photos?: string[]
  helpful: number
  verified: boolean
  createdAt: string
}

export interface TravelPackage {
  _id: string
  title: string
  destination: string
  country: string
  coverImage: string
  duration: string
  price: number
  currency: string
  oldPrice?: number
  includes: string[]
  rating: number
  reviewCount: number
  tag?: 'Bestseller' | 'New' | 'Limited' | 'Budget'
  maxGroupSize?: number
  departureCity: string
  // Optional extended fields used by pages
  id?: string
  name?: string
  images?: string[]
  isBestseller?: boolean
  discount?: number
  type?: string
  shortDescription?: string
  originalPrice?: number
  highlights?: string[]
  itinerary?: Array<{ day: number; title: string; description: string }>
  inclusions?: string[]
  exclusions?: string[]
  description?: string
  destinations?: string[]
  accommodation?: { type?: string }
  difficulty?: string
  durationDays?: number
  durationNights?: number
}

export interface WeatherData {
  city: string
  country: string
  temp: number
  feelsLike: number
  condition: string
  icon: string
  humidity: number
  windSpeed: number
  forecast: WeatherForecast[]
}

export interface WeatherForecast {
  day: string
  icon: string
  high: number
  low: number
  condition: string
}

export interface JournalEntry {
  _id: string
  userId: string
  tripTitle: string
  destination: string
  dates: string
  content: string
  photos?: string[]
  mood?: 'Amazing' | 'Good' | 'Okay' | 'Tough'
  tags?: string[]
  createdAt: string
}

export interface Notification {
  _id: string
  type: 'booking' | 'review' | 'promo' | 'alert' | 'system'
  title: string
  message: string
  read: boolean
  createdAt: string
  link?: string
}

// ===========================
// SUB-TYPES
// ===========================

export interface OpeningHours {
  day: string
  open: string
  close: string
}

export interface EntryFee {
  category: string
  price: number
  currency: string
}

export interface NearbyAttraction {
  name: string
  type: string
  distance: number // in km
  coords: { lat: number; lng: number }
  image?: string
  rating?: number
}

export interface RoomType {
  name: string
  bedType: string
  size: string
  price: number
  maxGuests: number
  images: string[]
  amenities: string[]
  available: boolean
}

export interface TourOffered {
  name: string
  duration: string
  maxGroupSize: number
  price: number
  currency: string
  includes: string[]
  description: string
  rating?: number
}

export interface PassengerDetail {
  name: string
  age?: number
  email?: string
  phone?: string
}

export interface ChatMessage {
  id: string
  from: 'user' | 'guide'
  text: string
  time: string
}

// ===========================
// FILTER TYPES
// ===========================

export interface DestinationFilters {
  country?: string
  state?: string
  city?: string
  budgetTier?: BudgetTier
  season?: Season
  rating?: number
  category?: DestinationCategory
  mood?: string[]
  budget?: string
  search?: string
  page?: number
  limit?: number
}

export interface HotelFilters {
  city?: string
  checkIn?: string
  checkOut?: string
  guests?: number
  rooms?: number
  minPrice?: number
  maxPrice?: number
  starRating?: number[]
  amenities?: string[]
  search?: string
}

export interface TransportFilters {
  type?: TransportType
  from?: string
  to?: string
  date?: string
  passengers?: number
  sortBy?: 'price' | 'duration' | 'rating'
}

export interface GuideFilters {
  city?: string
  languages?: string[]
  specialty?: string[]
  minPrice?: number
  maxPrice?: number
  minRating?: number
}

// ===========================
// ENUM-LIKE TYPES
// ===========================

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'Year-round' | 'Monsoon'
export type BudgetTier = 'Budget' | 'Mid-range' | 'Luxury' | 'Ultra-luxury'
export type DestinationCategory = 'Beach' | 'Mountain' | 'City' | 'Heritage' | 'Nature' | 'Desert' | 'Island' | 'Spiritual' | 'Adventure'
export type Mood = 'Adventure' | 'Relaxation' | 'Culture' | 'Food' | 'Budget'
export type TransportType = 'flight' | 'train' | 'bus' | 'cab' | 'rental'
export type GroupType = 'Solo' | 'Couple' | 'Family' | 'Friends'

// ===========================
// API RESPONSE TYPES
// ===========================

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  total?: number
  page?: number
  totalPages?: number
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  name: string
  email: string
  password: string
  confirmPassword: string
}

// ===========================
// REDUX STATE TYPES
// ===========================

export interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  loading: boolean
  error: string | null
}

export interface UIState {
  theme: 'light' | 'dark'
  language: string
  currency: string
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  notifications: Notification[]
  unreadCount: number
}

export interface WishlistItem {
  id: string
  type: 'destination' | 'hotel' | 'monument'
  item: Destination | Hotel | Monument
  addedAt: string
}

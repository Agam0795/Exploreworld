// ============================================================
// Auth & RBAC Types
// ============================================================

export type AdminRole =
  | 'super_admin'
  | 'admin'
  | 'moderator'
  | 'analyst';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  avatar?: string;
  twoFactorEnabled: boolean;
  lastLogin?: string;
  ipWhitelist?: string[];
  status: 'active' | 'suspended';
}

export interface AuthState {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isTwoFactorPending: boolean;
}

// ============================================================
// Destination Types
// ============================================================

export type DestinationStatus = 'active' | 'draft' | 'hidden';
export type DestinationCategory =
  | 'beach'
  | 'mountain'
  | 'city'
  | 'heritage'
  | 'wildlife'
  | 'adventure'
  | 'spiritual'
  | 'island';

export interface Destination {
  id: string;
  name: string;
  country: string;
  state: string;
  city: string;
  coordinates: { lat: number; lng: number };
  description: string;
  images: string[];
  bestSeason: string;
  categories: DestinationCategory[];
  status: DestinationStatus;
  rating: number;
  reviewCount: number;
  bookingCount: number;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// Monument Types
// ============================================================

export type MonumentType =
  | 'temple'
  | 'fort'
  | 'museum'
  | 'palace'
  | 'church'
  | 'mosque'
  | 'ruins'
  | 'natural'
  | 'park'
  | 'other';

export interface EntryFee {
  category: 'adult' | 'child' | 'foreigner' | 'student';
  price: number;
  currency: string;
}

export interface OpeningHours {
  day: string;
  open: string;
  close: string;
  isClosed: boolean;
}

export interface Monument {
  id: string;
  name: string;
  destinationId: string;
  destinationName: string;
  type: MonumentType;
  coordinates: { lat: number; lng: number };
  history: string;
  openingHours: OpeningHours[];
  entryFees: EntryFee[];
  images: string[];
  audioGuideUrl?: string;
  threeDModelUrl?: string;
  isUNESCO: boolean;
  accessibilityInfo: string;
  nearbyAttractions: string[];
  maxCapacityPerDay: number;
  currentVisitorCount: number;
  alertThreshold: number;
  status: 'active' | 'closed' | 'under_renovation';
  createdAt: string;
}

// ============================================================
// Hotel Types
// ============================================================

export type HotelStatus = 'active' | 'pending' | 'suspended';

export interface RoomType {
  id: string;
  name: string;
  pricePerNight: number;
  maxOccupancy: number;
  amenities: string[];
  totalRooms: number;
  availableRooms: number;
}

export interface Hotel {
  id: string;
  name: string;
  destinationId: string;
  destinationName: string;
  address: string;
  coordinates: { lat: number; lng: number };
  starRating: number;
  status: HotelStatus;
  ownerName: string;
  ownerEmail: string;
  phone: string;
  amenities: string[];
  images: string[];
  roomTypes: RoomType[];
  commissionRate: number;
  totalRevenue: number;
  occupancyRate: number;
  rating: number;
  reviewCount: number;
  payoutStatus: 'pending' | 'paid' | 'on_hold';
  createdAt: string;
}

// ============================================================
// Transport Types
// ============================================================

export type TransportType = 'airline' | 'train' | 'bus' | 'cab' | 'ferry';

export interface TransportRoute {
  id: string;
  providerId: string;
  source: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  currency: string;
  totalSeats: number;
  availableSeats: number;
  status: 'active' | 'cancelled' | 'delayed';
}

export interface TransportProvider {
  id: string;
  name: string;
  type: TransportType;
  logo?: string;
  contactEmail: string;
  contactPhone: string;
  routes: TransportRoute[];
  status: 'active' | 'suspended';
  commissionRate: number;
  cancellationPolicy: string;
  createdAt: string;
}

// ============================================================
// Tour Guide Types
// ============================================================

export type GuideStatus = 'pending' | 'approved' | 'suspended' | 'rejected';

export interface Guide {
  id: string;
  name: string;
  email: string;
  phone: string;
  photo?: string;
  bio: string;
  languages: string[];
  certifications: string[];
  backgroundCheckStatus: 'pending' | 'cleared' | 'failed';
  idVerified: boolean;
  certifiedGuide: boolean;
  firstAidCertified: boolean;
  assignedTo: string[]; // destination/monument IDs
  totalBookings: number;
  rating: number;
  totalIncome: number;
  commissionRate: number;
  status: GuideStatus;
  joinedAt: string;
}

// ============================================================
// Booking Types
// ============================================================

export type BookingType = 'hotel' | 'transport' | 'guide';
export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export interface BookingPayment {
  method: 'card' | 'upi' | 'netbanking' | 'wallet' | 'cash';
  amount: number;
  currency: string;
  transactionId: string;
  paidAt: string;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
}

export interface Booking {
  id: string;
  type: BookingType;
  userId: string;
  userName: string;
  userEmail: string;
  referenceId: string; // hotel/guide/route ID
  referenceName: string;
  destinationName: string;
  checkIn: string;
  checkOut?: string;
  guests: number;
  status: BookingStatus;
  payment: BookingPayment;
  refundReason?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================
// User Types
// ============================================================

export type UserRole = 'tourist' | 'premium' | 'guide' | 'hotel_partner' | 'admin' | 'super_admin';
export type UserStatus = 'active' | 'suspended' | 'banned';

export interface SessionLog {
  id: string;
  device: string;
  ip: string;
  location: string;
  startedAt: string;
  lastActiveAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  kycStatus: 'pending' | 'verified' | 'rejected' | 'not_submitted';
  loyaltyPoints: number;
  totalBookings: number;
  totalSpent: number;
  joinedAt: string;
  lastActiveAt: string;
  sessionLogs: SessionLog[];
}

// ============================================================
// Review Types
// ============================================================

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'flagged';
export type ReviewTarget = 'destination' | 'monument' | 'hotel' | 'guide';

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  targetType: ReviewTarget;
  targetId: string;
  targetName: string;
  rating: number;
  title: string;
  content: string;
  images?: string[];
  status: ReviewStatus;
  spamScore: number;
  flagReason?: string;
  moderatedBy?: string;
  createdAt: string;
}

// ============================================================
// Shared / Utility Types
// ============================================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface KpiMetric {
  label: string;
  value: string | number;
  change: number; // percent change vs previous period
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple';
}

export interface ActivityEvent {
  id: string;
  type: 'booking' | 'review' | 'registration' | 'cancellation' | 'refund' | 'flag';
  description: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface TouristMarker {
  id: string;
  lat: number;
  lng: number;
  userId: string;
  city: string;
  country: string;
  appVersion: string;
  userType: 'tourist' | 'premium' | 'guide';
  journeyPath: [number, number][];
  currentMonument?: string;
}

export interface SystemHealth {
  apiUptime: number;
  dbStatus: 'healthy' | 'degraded' | 'down';
  storageUsed: number;
  storageTotal: number;
  cacheHitRate: number;
}

export interface AuditLog {
  id: string;
  actor: string;
  actorRole: AdminRole;
  action: string;
  target: string;
  targetId: string;
  details: string;
  ip: string;
  timestamp: string;
}

export interface FeatureFlag {
  id: string;
  key: string;
  label: string;
  description: string;
  enabled: boolean;
  category: 'core' | 'experimental' | 'beta';
}

export interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  body: string;
  audience: 'all' | 'premium' | 'tourist' | 'guide' | 'hotel_partner';
  scheduledAt?: string;
  sentAt?: string;
  openRate?: number;
  status: 'draft' | 'scheduled' | 'sent';
}

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  ctaText: string;
  ctaLink: string;
  isActive: boolean;
  expiresAt?: string;
  order: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string;
  author: string;
  tags: string[];
  status: 'draft' | 'published';
  publishedAt?: string;
  createdAt: string;
}

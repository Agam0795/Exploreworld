import { randomBetween, pickRandom, generateId } from '@/lib/utils';
import type {
  Destination, Monument, Hotel, Guide, Booking, User, Review,
  DestinationCategory, MonumentType, BookingType, BookingStatus,
  TransportProvider, ActivityEvent, KpiMetric
} from '@/types';

// ── Helpers ───────────────────────────────────────────────────────────────────

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}
function hoursAgo(n: number) {
  const d = new Date();
  d.setHours(d.getHours() - n);
  return d.toISOString();
}

const COUNTRIES = ['France', 'Italy', 'USA', 'Japan', 'India', 'Australia', 'Spain', 'Thailand', 'UAE', 'UK', 'Greece', 'Egypt', 'Brazil', 'Mexico', 'Turkey'];
const CITIES = ['Paris', 'Rome', 'New York', 'Tokyo', 'Mumbai', 'Sydney', 'Barcelona', 'Bangkok', 'Dubai', 'London', 'Athens', 'Cairo', 'Rio de Janeiro', 'Cancún', 'Istanbul'];
const FIRST_NAMES = ['Amara', 'Liang', 'Marco', 'Yuki', 'Priya', 'Carlos', 'Sofia', 'Hassan', 'Emma', 'Ravi', 'Olivia', 'Kwame', 'Isabella', 'Arjun', 'Mei'];
const LAST_NAMES = ['Chen', 'Silva', 'Patel', 'Müller', 'Nakamura', 'Williams', 'Dubois', 'Santos', 'Kim', 'Ahmed', 'Johnson', 'González', 'Ito', 'Martins', 'Smith'];
const DEST_IMAGES = [
  'https://images.unsplash.com/photo-1499856871958-5b9357976b82?w=800',
  'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
  'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
  'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
  'https://images.unsplash.com/photo-1595433707802-6b2626ef1c91?w=800',
];

// ── Destinations (50) ─────────────────────────────────────────────────────────

const DEST_NAMES = [
  'Eiffel Tower Area', 'Colosseum District', 'Times Square Zone', 'Shibuya Crossing',
  'Gateway of India', 'Sydney Opera House', 'Sagrada Familia', 'Grand Palace Bangkok',
  'Burj Khalifa', 'Tower of London', 'Acropolis', 'Pyramids of Giza',
  'Christ the Redeemer', 'Chichen Itza', 'Hagia Sophia', 'Machu Picchu',
  'Taj Mahal', 'Angkor Wat', 'Petra', 'Mount Fuji', 'Santorini', 'Amalfi Coast',
  'Bali Rice Terraces', 'Niagara Falls', 'Grand Canyon', 'Amazon Rainforest',
  'Serengeti Plains', 'Ha Long Bay', 'Cappadocia', 'Maldives Atolls',
  'Swiss Alps', 'Cinque Terre', 'Dubrovnik Old Town', 'Prague Castle District',
  'Kyoto Temples', 'Bagan Temples', 'Salar de Uyuni', 'Aurora Borealis Zone',
  'Banff National Park', 'Great Barrier Reef', 'Sahara Desert', 'Patagonia',
  'Galápagos Islands', 'Yellowstone', 'Fiordland', 'Zhangjiajie', 'Socotra Island',
  'Okavango Delta', 'Lake Titicaca', 'Trolltunga'
];
const CATEGORIES: DestinationCategory[] = ['beach', 'mountain', 'city', 'heritage', 'wildlife', 'adventure', 'spiritual', 'island'];

export const destinations: Destination[] = DEST_NAMES.map((name, i) => ({
  id: `dest-${i + 1}`,
  name,
  country: COUNTRIES[i % COUNTRIES.length],
  state: `State ${(i % 8) + 1}`,
  city: CITIES[i % CITIES.length],
  coordinates: { lat: -60 + (i * 4.3) % 120, lng: -170 + (i * 7.1) % 340 },
  description: `${name} is a world-renowned destination offering breathtaking scenery, rich history, and unforgettable experiences.`,
  images: DEST_IMAGES.slice(0, randomBetween(1, 3)),
  bestSeason: pickRandom(['Spring', 'Summer', 'Autumn', 'Winter', 'Year-round']),
  categories: [CATEGORIES[i % CATEGORIES.length], CATEGORIES[(i + 2) % CATEGORIES.length]],
  status: pickRandom(['active', 'active', 'active', 'draft', 'hidden']),
  rating: Number((3.5 + Math.random() * 1.5).toFixed(1)),
  reviewCount: randomBetween(50, 5000),
  bookingCount: randomBetween(200, 50000),
  seo: {
    metaTitle: `${name} - Travel Guide`,
    metaDescription: `Discover everything about ${name}. Best time to visit, travel tips, hotels, and more.`,
    keywords: [name.toLowerCase(), 'travel', 'tourism', COUNTRIES[i % COUNTRIES.length].toLowerCase()],
  },
  createdAt: daysAgo(randomBetween(30, 730)),
  updatedAt: daysAgo(randomBetween(1, 30)),
}));

// ── Monuments (30) ────────────────────────────────────────────────────────────

const MON_NAMES = [
  'Eiffel Tower', 'Colosseum', 'Statue of Liberty', 'Big Ben', 'Sagrada Familia',
  'Taj Mahal', 'Parthenon', 'Great Wall Segment', 'Machu Picchu Citadel', 'Chichen Itza Pyramid',
  'Petra Treasury', 'Angkor Wat Temple', 'Hagia Sophia Mosque', 'St Peter\'s Basilica', 'Notre-Dame Cathedral',
  'Stonehenge', 'Leaning Tower of Pisa', 'Alhambra Palace', 'Burj Khalifa Observation', 'Sydney Opera House',
  'Louvre Museum', 'Vatican Museums', 'British Museum', 'Smithsonian Natural History', 'Rijksmuseum',
  'Mayan Ruins Tulum', 'Borobudur Temple', 'Mount Rushmore', 'Easter Island Moai', 'Neuschwanstein Castle'
];
const MON_TYPES: MonumentType[] = ['temple', 'fort', 'museum', 'palace', 'church', 'mosque', 'ruins', 'natural', 'park', 'other'];

export const monuments: Monument[] = MON_NAMES.map((name, i) => ({
  id: `mon-${i + 1}`,
  name,
  destinationId: destinations[i % destinations.length].id,
  destinationName: destinations[i % destinations.length].name,
  type: MON_TYPES[i % MON_TYPES.length],
  coordinates: { lat: -50 + (i * 3.5) % 100, lng: -150 + (i * 6.3) % 300 },
  history: `${name} stands as a testament to human ingenuity, built centuries ago and now recognized as one of the world's greatest cultural landmarks.`,
  openingHours: [
    { day: 'Monday', open: '09:00', close: '18:00', isClosed: false },
    { day: 'Tuesday', open: '09:00', close: '18:00', isClosed: false },
    { day: 'Wednesday', open: '09:00', close: '18:00', isClosed: false },
    { day: 'Thursday', open: '09:00', close: '20:00', isClosed: false },
    { day: 'Friday', open: '09:00', close: '20:00', isClosed: false },
    { day: 'Saturday', open: '08:00', close: '21:00', isClosed: false },
    { day: 'Sunday', open: '10:00', close: '17:00', isClosed: i % 5 === 0 },
  ],
  entryFees: [
    { category: 'adult', price: randomBetween(10, 60), currency: 'USD' },
    { category: 'child', price: randomBetween(5, 25), currency: 'USD' },
    { category: 'foreigner', price: randomBetween(20, 80), currency: 'USD' },
    { category: 'student', price: randomBetween(5, 20), currency: 'USD' },
  ],
  images: DEST_IMAGES.slice(0, 2),
  audioGuideUrl: i % 3 === 0 ? 'https://example.com/audio-guide.mp3' : undefined,
  isUNESCO: i % 4 === 0,
  accessibilityInfo: i % 3 === 0 ? 'Wheelchair accessible. Audio guides available.' : 'Limited accessibility. Stairs present.',
  nearbyAttractions: [`${MON_NAMES[(i + 1) % MON_NAMES.length]}`, `${MON_NAMES[(i + 2) % MON_NAMES.length]}`],
  maxCapacityPerDay: randomBetween(500, 5000),
  currentVisitorCount: randomBetween(0, 4500),
  alertThreshold: 80,
  status: pickRandom(['active', 'active', 'active', 'under_renovation']),
  createdAt: daysAgo(randomBetween(30, 500)),
}));

// ── Hotels (20) ───────────────────────────────────────────────────────────────

const HOTEL_NAMES = [
  'Grand Majestic Palace', 'Azure Blue Resort', 'The Heritage Inn', 'Skyline Luxury Suites',
  'Coral Reef Bungalows', 'Mountain Peak Lodge', 'Old Town Boutique', 'Infinity Rooftop Hotel',
  'Garden Oasis Spa', 'Harbour View Residences', 'Desert Dunes Camp', 'Northern Lights Inn',
  'Tropical Paradise Resort', 'City Center Suites', 'Riverside Manor', 'Clifftop Villas',
  'The Urban Nomad', 'Pearl of the East Hotel', 'Lakeside Retreat', 'Summit Crown Hotel'
];

export const hotels: Hotel[] = HOTEL_NAMES.map((name, i) => ({
  id: `hotel-${i + 1}`,
  name,
  destinationId: destinations[i % destinations.length].id,
  destinationName: destinations[i % destinations.length].name,
  address: `${randomBetween(1, 999)} ${pickRandom(['Main St', 'Park Ave', 'Ocean Blvd', 'Heritage Rd', 'Palace Walk'])}`,
  coordinates: { lat: -50 + (i * 4.1) % 100, lng: -150 + (i * 7.8) % 300 },
  starRating: randomBetween(3, 5),
  status: pickRandom(['active', 'active', 'active', 'pending', 'suspended']),
  ownerName: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[i % LAST_NAMES.length]}`,
  ownerEmail: `hotel${i + 1}@partner.com`,
  phone: `+1-${randomBetween(200, 999)}-${randomBetween(100, 999)}-${randomBetween(1000, 9999)}`,
  amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Bar', 'Concierge'].slice(0, randomBetween(3, 7)),
  images: DEST_IMAGES.slice(0, 2),
  roomTypes: [
    { id: `rt-${i}-1`, name: 'Standard Room', pricePerNight: randomBetween(80, 150), maxOccupancy: 2, amenities: ['WiFi', 'AC', 'TV'], totalRooms: randomBetween(20, 60), availableRooms: randomBetween(5, 20) },
    { id: `rt-${i}-2`, name: 'Deluxe Suite', pricePerNight: randomBetween(200, 500), maxOccupancy: 3, amenities: ['WiFi', 'AC', 'TV', 'Balcony', 'Jacuzzi'], totalRooms: randomBetween(5, 20), availableRooms: randomBetween(1, 8) },
    { id: `rt-${i}-3`, name: 'Presidential Suite', pricePerNight: randomBetween(800, 2000), maxOccupancy: 4, amenities: ['WiFi', 'AC', 'TV', 'Private Pool', 'Butler'], totalRooms: randomBetween(1, 5), availableRooms: randomBetween(0, 2) },
  ],
  commissionRate: randomBetween(10, 25),
  totalRevenue: randomBetween(50000, 5000000),
  occupancyRate: randomBetween(40, 95),
  rating: Number((3.5 + Math.random() * 1.5).toFixed(1)),
  reviewCount: randomBetween(30, 2000),
  payoutStatus: pickRandom(['paid', 'paid', 'pending', 'on_hold']),
  createdAt: daysAgo(randomBetween(90, 720)),
}));

// ── Guides (50) ───────────────────────────────────────────────────────────────

const LANGUAGES = [['English', 'French'], ['English', 'Spanish'], ['English', 'Japanese'], ['English', 'Arabic'], ['English', 'Hindi', 'Tamil']];
const CERTS = ['UNESCO Guide', 'Wilderness First Aid', 'Cultural Heritage', 'Diving Instructor', 'Mountain Guide'];

export const guides: Guide[] = Array.from({ length: 50 }, (_, i) => ({
  id: `guide-${i + 1}`,
  name: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i + 3) % LAST_NAMES.length]}`,
  email: `guide${i + 1}@exploreworld.com`,
  phone: `+${randomBetween(1, 99)}-${randomBetween(1000000000, 9999999999)}`,
  photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=guide${i}`,
  bio: 'Passionate traveler and certified tour guide with 10+ years of experience bringing history to life.',
  languages: LANGUAGES[i % LANGUAGES.length],
  certifications: CERTS.slice(0, randomBetween(1, 3)),
  backgroundCheckStatus: pickRandom(['cleared', 'cleared', 'cleared', 'pending', 'failed']),
  idVerified: Math.random() > 0.2,
  certifiedGuide: Math.random() > 0.3,
  firstAidCertified: Math.random() > 0.5,
  assignedTo: [monuments[i % monuments.length].id],
  totalBookings: randomBetween(5, 500),
  rating: Number((3.5 + Math.random() * 1.5).toFixed(1)),
  totalIncome: randomBetween(5000, 80000),
  commissionRate: randomBetween(15, 30),
  status: pickRandom(['approved', 'approved', 'approved', 'pending', 'suspended', 'rejected']),
  joinedAt: daysAgo(randomBetween(30, 1000)),
}));

// ── Users (100) ───────────────────────────────────────────────────────────────

const USER_ROLES = ['tourist', 'tourist', 'tourist', 'premium', 'premium', 'guide', 'hotel_partner'];

export const users: User[] = Array.from({ length: 100 }, (_, i) => ({
  id: `user-${i + 1}`,
  name: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${LAST_NAMES[(i + 1) % LAST_NAMES.length]}`,
  email: `user${i + 1}@example.com`,
  phone: `+${randomBetween(1, 99)}-${randomBetween(100, 999)}-${randomBetween(1000000, 9999999)}`,
  country: COUNTRIES[i % COUNTRIES.length],
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=user${i}`,
  role: pickRandom(USER_ROLES) as User['role'],
  status: pickRandom(['active', 'active', 'active', 'active', 'suspended', 'banned']),
  kycStatus: pickRandom(['verified', 'verified', 'pending', 'not_submitted', 'rejected']),
  loyaltyPoints: randomBetween(0, 15000),
  totalBookings: randomBetween(0, 50),
  totalSpent: randomBetween(0, 25000),
  joinedAt: daysAgo(randomBetween(10, 1800)),
  lastActiveAt: hoursAgo(randomBetween(1, 240)),
  sessionLogs: Array.from({ length: randomBetween(1, 5) }, (_, j) => ({
    id: `ses-${i}-${j}`,
    device: pickRandom(['iPhone 15', 'Samsung Galaxy S24', 'Chrome/Windows', 'Safari/Mac', 'iPad Pro']),
    ip: `${randomBetween(1, 255)}.${randomBetween(0, 255)}.${randomBetween(0, 255)}.${randomBetween(0, 255)}`,
    location: `${CITIES[j % CITIES.length]}, ${COUNTRIES[j % COUNTRIES.length]}`,
    startedAt: hoursAgo(randomBetween(24, 720)),
    lastActiveAt: hoursAgo(randomBetween(1, 24)),
  })),
}));

// ── Bookings (200) ────────────────────────────────────────────────────────────

const BOOKING_TYPES: BookingType[] = ['hotel', 'transport', 'guide'];
const BOOKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed', 'cancelled', 'refunded'];
const PAY_METHODS = ['card', 'upi', 'netbanking', 'wallet'];

export const bookings: Booking[] = Array.from({ length: 200 }, (_, i) => {
  const user = users[i % users.length];
  const type = BOOKING_TYPES[i % BOOKING_TYPES.length];
  const status: BookingStatus = pickRandom(BOOKING_STATUSES);
  const checkIn = daysAgo(randomBetween(-30, 90));
  const amount = randomBetween(50, 5000);
  return {
    id: `bkg-${i + 1}`,
    type,
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    referenceId: type === 'hotel' ? hotels[i % hotels.length].id : type === 'guide' ? guides[i % guides.length].id : `route-${randomBetween(1, 20)}`,
    referenceName: type === 'hotel' ? hotels[i % hotels.length].name : type === 'guide' ? guides[i % guides.length].name : `Route ${randomBetween(1, 20)}`,
    destinationName: destinations[i % destinations.length].name,
    checkIn,
    checkOut: daysAgo(randomBetween(-30, 60)),
    guests: randomBetween(1, 6),
    status,
    payment: {
      method: pickRandom(PAY_METHODS) as Booking['payment']['method'],
      amount,
      currency: 'USD',
      transactionId: `txn-${generateId()}`,
      paidAt: checkIn,
      status: status === 'refunded' ? 'refunded' : status === 'cancelled' ? 'failed' : 'paid',
    },
    refundReason: status === 'refunded' ? pickRandom(['Change of plans', 'Medical emergency', 'Duplicate booking', 'Service issue']) : undefined,
    createdAt: daysAgo(randomBetween(1, 180)),
    updatedAt: daysAgo(randomBetween(0, 10)),
  };
});

// ── Reviews (150) ─────────────────────────────────────────────────────────────

const REVIEW_TITLES = [
  'Absolutely stunning!', 'A must-visit destination', 'Worth every penny',
  'Disappointing experience', 'Life-changing journey', 'Good but overcrowded',
  'Exceeded all expectations', 'Hidden gem', 'Average at best', 'Unforgettable memories'
];
const REVIEW_CONTENT = [
  'The experience was beyond words. Every corner tells a story and the views are simply breathtaking.',
  'We visited with our family and everyone had a fantastic time. Very well maintained and organized.',
  'Slightly overcrowded during peak hours but the sight itself is magnificent. Arrive early!',
  'The staff were incredibly helpful and knowledgeable. Audio guide was excellent.',
  'Prices are a bit high but worth it for the historical significance.',
];

export const reviews: Review[] = Array.from({ length: 150 }, (_, i) => {
  const user = users[i % users.length];
  return {
    id: `rev-${i + 1}`,
    userId: user.id,
    userName: user.name,
    userAvatar: user.avatar,
    targetType: pickRandom(['destination', 'monument', 'hotel', 'guide']),
    targetId: destinations[i % destinations.length].id,
    targetName: destinations[i % destinations.length].name,
    rating: randomBetween(1, 5),
    title: REVIEW_TITLES[i % REVIEW_TITLES.length],
    content: REVIEW_CONTENT[i % REVIEW_CONTENT.length],
    images: i % 3 === 0 ? [DEST_IMAGES[0]] : undefined,
    status: pickRandom(['pending', 'approved', 'approved', 'approved', 'flagged', 'rejected']),
    spamScore: Number((Math.random() * 100).toFixed(0)),
    flagReason: i % 8 === 0 ? 'Possible spam content' : undefined,
    createdAt: daysAgo(randomBetween(1, 180)),
  };
});

// ── Transport Providers (10) ──────────────────────────────────────────────────

const PROVIDER_NAMES = [
  'SkyWings Airlines', 'RailConnect', 'ComfortBus', 'QuickCabs', 'OceanFerry',
  'AlpineExpress', 'MetroShuttle', 'IslandHopper', 'DesertCruiser', 'PeakAirways'
];

export const transportProviders: TransportProvider[] = PROVIDER_NAMES.map((name, i) => ({
  id: `tp-${i + 1}`,
  name,
  type: (['airline', 'train', 'bus', 'cab', 'ferry'] as const)[i % 5],
  contactEmail: `contact@${name.toLowerCase().replace(/\s+/g, '')}.com`,
  contactPhone: `+1-${randomBetween(200, 999)}-${randomBetween(1000000, 9999999)}`,
  routes: Array.from({ length: randomBetween(3, 8) }, (_, j) => ({
    id: `route-${i}-${j}`,
    providerId: `tp-${i + 1}`,
    source: CITIES[j % CITIES.length],
    destination: CITIES[(j + 3) % CITIES.length],
    departureTime: `${String(randomBetween(5, 22)).padStart(2, '0')}:${pickRandom(['00', '15', '30', '45'])}`,
    arrivalTime: `${String(randomBetween(6, 23)).padStart(2, '0')}:${pickRandom(['00', '15', '30', '45'])}`,
    price: randomBetween(20, 800),
    currency: 'USD',
    totalSeats: randomBetween(20, 200),
    availableSeats: randomBetween(0, 50),
    status: pickRandom(['active', 'active', 'active', 'cancelled', 'delayed']),
  })),
  status: pickRandom(['active', 'active', 'active', 'suspended']),
  commissionRate: randomBetween(8, 18),
  cancellationPolicy: 'Free cancellation up to 24 hours before departure. 50% refund within 24 hours. No refund for no-shows.',
  createdAt: daysAgo(randomBetween(90, 500)),
}));

// ── Dashboard KPIs ─────────────────────────────────────────────────────────────

export const kpiMetrics: KpiMetric[] = [
  { label: 'Total Users', value: '124,831', change: 12.4, trend: 'up', icon: 'Users', color: 'blue' },
  { label: 'Active Bookings', value: '3,421', change: 8.7, trend: 'up', icon: 'Calendar', color: 'green' },
  { label: 'Revenue Today', value: '$48,290', change: -3.2, trend: 'down', icon: 'DollarSign', color: 'amber' },
  { label: 'New Reviews', value: '287', change: 22.1, trend: 'up', icon: 'Star', color: 'purple' },
];

// ── Activity Feed ─────────────────────────────────────────────────────────────

export const activityFeed: ActivityEvent[] = Array.from({ length: 30 }, (_, i) => {
  const user = users[i % users.length];
  const types: ActivityEvent['type'][] = ['booking', 'review', 'registration', 'cancellation', 'refund', 'flag'];
  const type = types[i % types.length];
  const descriptions: Record<ActivityEvent['type'], string> = {
    booking: `booked ${destinations[i % destinations.length].name}`,
    review: `left a ${randomBetween(1, 5)}-star review for ${monuments[i % monuments.length].name}`,
    registration: `signed up as a new ${pickRandom(['tourist', 'premium'])} member`,
    cancellation: `cancelled booking #${randomBetween(1000, 9999)}`,
    refund: `requested refund for $${randomBetween(50, 500)}`,
    flag: `flagged a review as inappropriate`,
  };
  return {
    id: `act-${i + 1}`,
    type,
    description: descriptions[type],
    userId: user.id,
    userName: user.name,
    createdAt: hoursAgo(randomBetween(0, 48)),
  };
});

// ── Booking trend data (sparklines) ──────────────────────────────────────────

export function generateTrendData(days = 30) {
  return Array.from({ length: days }, (_, i) => ({
    date: new Date(Date.now() - (days - i) * 86400_000).toISOString().slice(0, 10),
    bookings: randomBetween(80, 350),
    revenue: randomBetween(4000, 18000),
  }));
}

export const dailyTrend = generateTrendData(30);
export const weeklyTrend = Array.from({ length: 12 }, (_, i) => ({
  week: `W${i + 1}`,
  bookings: randomBetween(400, 2000),
  revenue: randomBetween(25000, 120000),
}));
export const monthlyTrend = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][i],
  bookings: randomBetween(2000, 12000),
  revenue: randomBetween(100000, 600000),
}));

export const bookingTypeDistribution = [
  { name: 'Hotel', value: 52, color: '#3B82F6' },
  { name: 'Transport', value: 31, color: '#10B981' },
  { name: 'Guide', value: 17, color: '#F59E0B' },
];

export const topDestinations = destinations
  .sort((a, b) => b.bookingCount - a.bookingCount)
  .slice(0, 10);

export const systemHealth = {
  apiUptime: 99.92,
  dbStatus: 'healthy' as const,
  storageUsed: 328,
  storageTotal: 500,
  cacheHitRate: 94.3,
};

// ── Monument heatmap points ───────────────────────────────────────────────────
export const heatmapPoints: [number, number, number][] = monuments.map(m => [
  m.coordinates.lat,
  m.coordinates.lng,
  m.currentVisitorCount / m.maxCapacityPerDay,
]);

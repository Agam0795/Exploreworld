// ─────────────────────────────────────────────────────────────────────────────
// Rich mock data powering every screen until real APIs are connected.
// ─────────────────────────────────────────────────────────────────────────────

export type Category = 'monument' | 'hotel' | 'restaurant' | 'activity' | 'transport';
export type TravelPreference = 'adventure' | 'beach' | 'history' | 'food' | 'budget';
export type Season = 'Winter' | 'Spring' | 'Summer' | 'Monsoon' | 'Autumn';

// ── Destination ───────────────────────────────────────────────────────────────
export interface Destination {
  id: string;
  name: string;
  city: string;
  country: string;
  tagline: string;
  description: string;
  category: Category;
  imageUrl: string;
  images: string[];
  rating: number;
  reviewCount: number;
  latitude: number;
  longitude: number;
  distanceKm?: number;
  bestSeason: Season;
  tags: string[];
  facts: MonumentFact[];
  audioGuideUrl?: string;
  isUNESCO: boolean;
  openingHours: string;
  entryFee: string;
  website?: string;
  preferences: TravelPreference[];
  isFeatured: boolean;
  isTrending: boolean;
  highlights?: string[];
  tips?: string[];
}

export interface MonumentFact {
  label: string;
  value: string;
}

export const destinations: Destination[] = [
  {
    id: 'taj-mahal',
    name: 'Taj Mahal',
    city: 'Agra',
    country: 'India',
    tagline: 'Symbol of eternal love',
    description:
      'A UNESCO World Heritage Site and one of the Seven Wonders of the World, the Taj Mahal is an ivory-white marble mausoleum on the right bank of the Yamuna river in Agra. Built by Mughal emperor Shah Jahan in memory of his wife Mumtaz Mahal.',
    category: 'monument',
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
    images: [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=800',
      'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800',
    ],
    rating: 4.8,
    reviewCount: 128456,
    latitude: 27.1751,
    longitude: 78.0421,
    bestSeason: 'Winter',
    tags: ['UNESCO', 'Mughal', 'Architecture', 'Romance'],
    facts: [
      { label: 'Built', value: '1632–1653 CE' },
      { label: 'Architect', value: 'Ustad Ahmad Lahauri' },
      { label: 'Height', value: '73 metres' },
      { label: 'Material', value: 'White Makrana marble' },
      { label: 'UNESCO', value: 'Since 1983' },
      { label: 'Visitors/year', value: '7–8 million' },
    ],
    isUNESCO: true,
    openingHours: 'Sunrise to Sunset (Closed Friday)',
    entryFee: '₹250 (Indians) / $15 (Foreigners)',
    website: 'https://www.tajmahal.gov.in',
    preferences: ['history'],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'hawa-mahal',
    name: 'Hawa Mahal',
    city: 'Jaipur',
    country: 'India',
    tagline: 'Palace of Winds',
    description:
      'Built in 1799 by Maharaja Sawai Pratap Singh, the Hawa Mahal is a five-storey palace built of pink and red sandstone. Its distinctive honeycomb façade features 953 small windows called "jharokas".',
    category: 'monument',
    imageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed6979e?w=800',
    images: [
      'https://images.unsplash.com/photo-1477587458883-47145ed6979e?w=800',
      'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=800',
    ],
    rating: 4.5,
    reviewCount: 42310,
    latitude: 26.9239,
    longitude: 75.8267,
    bestSeason: 'Winter',
    tags: ['Rajput', 'Pink City', 'Architecture'],
    facts: [
      { label: 'Built', value: '1799 CE' },
      { label: 'Architect', value: 'Lal Chand Ustad' },
      { label: 'Floors', value: '5' },
      { label: 'Windows', value: '953 jharokas' },
      { label: 'Material', value: 'Red & Pink Sandstone' },
    ],
    isUNESCO: false,
    openingHours: '9:00 AM – 4:30 PM',
    entryFee: '₹50 (Indians) / ₹200 (Foreigners)',
    preferences: ['history'],
    isFeatured: false,
    isTrending: true,
  },
  {
    id: 'goa-beach',
    name: 'Calangute Beach',
    city: 'Goa',
    country: 'India',
    tagline: 'Queen of Beaches',
    description:
      'Calangute is the largest beach in North Goa and is known as the "Queen of Beaches". Stretching 8 km, it offers golden sands, water sports, beach shacks, and vibrant nightlife.',
    category: 'activity',
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
    images: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    ],
    rating: 4.3,
    reviewCount: 89234,
    latitude: 15.5488,
    longitude: 73.7544,
    bestSeason: 'Winter',
    tags: ['Beach', 'Water Sports', 'Nightlife', 'Seafood'],
    facts: [
      { label: 'Length', value: '8 km' },
      { label: 'Type', value: 'Sandy beach' },
      { label: 'Best for', value: 'Swimming, parasailing, jet-ski' },
      { label: 'Nearest town', value: 'Calangute village' },
    ],
    isUNESCO: false,
    openingHours: 'Open 24 hours',
    entryFee: 'Free',
    preferences: ['beach', 'adventure'],
    isFeatured: true,
    isTrending: false,
  },
  {
    id: 'kerala-backwaters',
    name: 'Kerala Backwaters',
    city: 'Alleppey',
    country: 'India',
    tagline: 'God\'s Own Country',
    description:
      'A network of interconnected canals, rivers, lakes and inlets formed by more than 900 km of waterways. House boats glide through lush paddy fields and coconut groves in this unique ecosystem.',
    category: 'activity',
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
    images: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
      'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800',
    ],
    rating: 4.7,
    reviewCount: 56700,
    latitude: 9.4981,
    longitude: 76.3388,
    bestSeason: 'Winter',
    tags: ['Houseboat', 'Nature', 'Ayurveda', 'Wildlife'],
    facts: [
      { label: 'Waterways', value: '900+ km' },
      { label: 'Houseboat length', value: '70–80 ft' },
      { label: 'Best for', value: 'Houseboat stay, bird watching' },
      { label: 'UNESCO', value: 'Biosphere Reserve parts' },
    ],
    isUNESCO: false,
    openingHours: 'Year round',
    entryFee: 'Houseboat from ₹6,000/night',
    preferences: ['adventure', 'food'],
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'mysore-palace',
    name: 'Mysore Palace',
    city: 'Mysuru',
    country: 'India',
    tagline: 'Grandeur of the Wadiyars',
    description:
      'The official residence and seat of the Wadiyar dynasty and the royal family of Mysore. One of the most visited monuments in India, the palace is a blend of Hindu, Muslim, Rajput, and Gothic styles.',
    category: 'monument',
    imageUrl: 'https://images.unsplash.com/photo-1580483271830-b0c9bb8cdbed?w=800',
    images: [
      'https://images.unsplash.com/photo-1580483271830-b0c9bb8cdbed?w=800',
      'https://images.unsplash.com/photo-1628595351029-c2bf17511435?w=800',
    ],
    rating: 4.6,
    reviewCount: 71230,
    latitude: 12.3052,
    longitude: 76.6552,
    bestSeason: 'Autumn',
    tags: ['Palace', 'Royal', 'Heritage', 'Illumination'],
    facts: [
      { label: 'Built', value: '1912 CE' },
      { label: 'Architect', value: 'Henry Irwin' },
      { label: 'Area', value: '72,000 sq ft' },
      { label: 'Rooms', value: '145' },
      { label: 'Illumination', value: '97,000 bulbs on Sundays' },
    ],
    isUNESCO: false,
    openingHours: '10:00 AM – 5:30 PM',
    entryFee: '₹100 (Indians) / ₹200 (Foreigners)',
    preferences: ['history'],
    isFeatured: false,
    isTrending: false,
  },
  {
    id: 'darjeeling-tea',
    name: 'Darjeeling Tea Gardens',
    city: 'Darjeeling',
    country: 'India',
    tagline: 'Queen of the Hills',
    description:
      'Set against the backdrop of the Himalayas, Darjeeling\'s lush tea gardens produce the finest teas in the world. Ride the UNESCO World Heritage Toy Train and watch the sunrise over Kanchenjunga.',
    category: 'activity',
    imageUrl: 'https://images.unsplash.com/photo-1544461772-722f0cde44e6?w=800',
    images: [
      'https://images.unsplash.com/photo-1544461772-722f0cde44e6?w=800',
      'https://images.unsplash.com/photo-1467803738586-46b7eb7b16a1?w=800',
    ],
    rating: 4.4,
    reviewCount: 31560,
    latitude: 27.0410,
    longitude: 88.2663,
    bestSeason: 'Spring',
    tags: ['Tea', 'Himalayas', 'Toy Train', 'UNESCO', 'Sunrise'],
    facts: [
      { label: 'Altitude', value: '2,042 m' },
      { label: 'Tea estates', value: '87 gardens' },
      { label: 'Toy Train', value: 'UNESCO since 1999' },
      { label: 'Sunrise', value: 'Tiger Hill viewpoint' },
    ],
    isUNESCO: true,
    openingHours: 'Garden tours: 8 AM – 4 PM',
    entryFee: '₹50–500 (tour dependent)',
    preferences: ['adventure', 'history'],
    isFeatured: false,
    isTrending: true,
  },
];

// ── Hotels ────────────────────────────────────────────────────────────────────
export interface Hotel {
  id: string;
  name: string;
  city: string;
  address: string;
  imageUrl: string;
  images: string[];
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  originalPrice: number;
  currency: string;
  stars: number;
  amenities: string[];
  latitude: number;
  longitude: number;
  distanceKm?: number;
  description: string;
  rooms: RoomType[];
  isFeatured: boolean;
  starRating?: number;
}

export interface RoomType {
  id: string;
  name: string;
  pricePerNight: number;
  maxGuests: number;
  amenities: string[];
  imageUrl: string;
  bedType?: string;
  maxOccupancy?: number;
  size?: number;
}

export const hotels: Hotel[] = [
  {
    id: 'hotel-oberoi-agra',
    name: 'The Oberoi Amarvilas',
    city: 'Agra',
    address: 'Taj East Gate Rd, Agra, UP 282001',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
    ],
    rating: 4.9,
    reviewCount: 8432,
    pricePerNight: 45000,
    originalPrice: 60000,
    currency: 'INR',
    stars: 5,
    amenities: ['Pool', 'Spa', 'Restaurant', 'Bar', 'Gym', 'Concierge', 'Room Service', 'Wi-Fi', 'Valet'],
    latitude: 27.1709,
    longitude: 78.0479,
    description:
      'Every room and suite at Oberoi Amarvilas offers an unobstructed view of the Taj Mahal. The hotel is 600 metres from the monument and is consistently rated one of the best hotels in the world.',
    rooms: [
      {
        id: 'premier-room',
        name: 'Premier Room',
        pricePerNight: 45000,
        maxGuests: 2,
        amenities: ['Taj View', 'King bed', 'Marble bath', 'Butler service'],
        imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      },
      {
        id: 'luxury-suite',
        name: 'Luxury Suite',
        pricePerNight: 85000,
        maxGuests: 3,
        amenities: ['Taj View', 'Living room', 'Private terrace', 'Jacuzzi', 'Butler'],
        imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      },
    ],
    isFeatured: true,
  },
  {
    id: 'hotel-rambagh',
    name: 'Rambagh Palace',
    city: 'Jaipur',
    address: 'Bhawani Singh Rd, Rambagh, Jaipur 302005',
    imageUrl: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800',
    images: [
      'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800',
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800',
    ],
    rating: 4.8,
    reviewCount: 5210,
    pricePerNight: 38000,
    originalPrice: 55000,
    currency: 'INR',
    stars: 5,
    amenities: ['Palace', 'Pool', 'Spa', 'Multiple Restaurants', 'Tennis', 'Croquet', 'Wi-Fi'],
    latitude: 26.8933,
    longitude: 75.8047,
    description:
      'Once the official residence of the Maharaja of Jaipur, Rambagh Palace is a magnificent luxury hotel in 47 acres of manicured gardens.',
    rooms: [
      {
        id: 'courtyard-room',
        name: 'Courtyard Room',
        pricePerNight: 38000,
        maxGuests: 2,
        amenities: ['Garden view', 'Heritage décor', 'Marble bath'],
        imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      },
      {
        id: 'royal-suite',
        name: 'Royal Suite',
        pricePerNight: 120000,
        maxGuests: 4,
        amenities: ['Palace view', 'Private butler', 'Dining room', 'Antique furnishings'],
        imageUrl: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      },
    ],
    isFeatured: true,
  },
  {
    id: 'hotel-goa-beach',
    name: 'W Goa',
    city: 'Goa',
    address: 'Vagator Beach, North Goa 403509',
    imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    ],
    rating: 4.6,
    reviewCount: 4320,
    pricePerNight: 18000,
    originalPrice: 25000,
    currency: 'INR',
    stars: 5,
    amenities: ['Beachfront', 'Pool', 'Beach Bar', 'Spa', 'Water Sports', 'Wi-Fi'],
    latitude: 15.5942,
    longitude: 73.7369,
    description:
      'W Goa is a bold beachfront resort on Vagator Beach with dramatic cliffs, an iconic infinity pool, and world-class dining.',
    rooms: [
      {
        id: 'wonderful-room',
        name: 'Wonderful Room',
        pricePerNight: 18000,
        maxGuests: 2,
        amenities: ['Sea view', 'Modern décor', 'Rain shower'],
        imageUrl: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      },
    ],
    isFeatured: false,
  },
];

// ── Travel deals ──────────────────────────────────────────────────────────────
export interface TravelDeal {
  id: string;
  title: string;
  destination: string;
  imageUrl: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercent: number;
  currency: string;
  validTill: string;
  includes: string[];
  nights: number;
}

export const deals: TravelDeal[] = [
  {
    id: 'deal-rajasthan-3n',
    title: 'Rajasthan Heritage Trail',
    destination: 'Jaipur + Jodhpur',
    imageUrl: 'https://images.unsplash.com/photo-1477587458883-47145ed6979e?w=800',
    originalPrice: 45000,
    discountedPrice: 29999,
    discountPercent: 33,
    currency: 'INR',
    validTill: '2026-04-15',
    includes: ['3 Nights Hotel', 'Daily Breakfast', 'Guided Tours', 'Airport Transfer'],
    nights: 3,
  },
  {
    id: 'deal-goa-weekend',
    title: 'Goa Long Weekend',
    destination: 'North Goa',
    imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
    originalPrice: 25000,
    discountedPrice: 14999,
    discountPercent: 40,
    currency: 'INR',
    validTill: '2026-03-31',
    includes: ['2 Nights Beach Hotel', 'Breakfast', 'Water Sports Session'],
    nights: 2,
  },
  {
    id: 'deal-kerala-4n',
    title: 'Kerala Backwater Escape',
    destination: 'Alleppey + Munnar',
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
    originalPrice: 60000,
    discountedPrice: 38500,
    discountPercent: 36,
    currency: 'INR',
    validTill: '2026-05-01',
    includes: ['1 Night Houseboat', '3 Nights Resort', 'Ayurveda Massage', 'All Meals'],
    nights: 4,
  },
];

// ── Local Experiences ─────────────────────────────────────────────────────────
export interface Experience {
  id: string;
  title: string;
  type: 'food' | 'event' | 'photo' | 'sunrise' | 'culture';
  city: string;
  imageUrl: string;
  description: string;
  rating: number;
  duration: string;
  price: string;
  date?: string;
  sunriseTime?: string;
  sunsetTime?: string;
}

export const experiences: Experience[] = [
  {
    id: 'exp-chandni-chowk',
    title: 'Chandni Chowk Food Trail',
    type: 'food',
    city: 'Delhi',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    description: 'Taste 10+ iconic street foods — parathas, jalebi, chole bhature, dahi puri — in the oldest market of Delhi.',
    rating: 4.8,
    duration: '3 hours',
    price: '₹999 per person',
  },
  {
    id: 'exp-jaipur-teej',
    title: 'Teej Festival, Jaipur',
    type: 'event',
    city: 'Jaipur',
    imageUrl: 'https://images.unsplash.com/photo-1613387275674-cb92af1c29d1?w=800',
    description: 'Celebrate the traditional Teej festival with elephant processions, folk music, and traditional Rajasthani attire.',
    rating: 4.7,
    duration: 'Full day',
    price: 'Free entry',
    date: '2026-08-02',
  },
  {
    id: 'exp-taj-sunrise',
    title: 'Taj Mahal Sunrise Shot',
    type: 'photo',
    city: 'Agra',
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
    description: 'Capture the golden sunrise reflecting off the Taj Mahal\'s marble facade from the Eastern Gate viewpoint.',
    rating: 5.0,
    duration: '2 hours',
    price: 'Entry fee applies',
    sunriseTime: '06:42',
  },
  {
    id: 'exp-dar-sunrise',
    title: 'Darjeeling Golden Hour',
    type: 'sunrise',
    city: 'Darjeeling',
    imageUrl: 'https://images.unsplash.com/photo-1544461772-722f0cde44e6?w=800',
    description: 'Witness the first rays touching Kanchenjunga peak from Tiger Hill. One of India\'s most iconic sunrise views.',
    rating: 4.9,
    duration: '3 hours',
    price: '₹100 entry',
    sunriseTime: '05:55',
    sunsetTime: '18:25',
  },
];

// ── User ──────────────────────────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  bio: string;
  preferences: TravelPreference[];
  stats: UserStats;
  badges: Badge[];
  wishlist: string[];
  followersCount: number;
  followingCount: number;
}

export interface UserStats {
  countries: number;
  cities: number;
  monuments: number;
  kmTraveled: number;
  trips: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export const mockUser: UserProfile = {
  id: 'user-001',
  name: 'Arjun Sharma',
  username: 'arjun_explores',
  email: 'arjun@example.com',
  avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
  bio: 'Chasing sunrises and street food across India 🌄🍜 | 14 states down, 14 to go!',
  preferences: ['history', 'food', 'adventure'],
  stats: {
    countries: 4,
    cities: 38,
    monuments: 91,
    kmTraveled: 24680,
    trips: 18,
  },
  badges: [
    { id: 'first-trip', title: 'First Journey', description: 'Completed your first trip', icon: '✈️', isUnlocked: true, unlockedAt: '2024-01-15' },
    { id: '10-monuments', title: 'History Buff', description: 'Visited 10 monuments', icon: '🏛️', isUnlocked: true, unlockedAt: '2024-03-20' },
    { id: 'budget-explorer', title: 'Budget Explorer', description: 'Completed a trip under ₹5,000', icon: '💰', isUnlocked: true, unlockedAt: '2024-06-10' },
    { id: '50-monuments', title: 'Heritage Guardian', description: 'Visited 50 monuments', icon: '🗿', isUnlocked: true, unlockedAt: '2025-02-28' },
    { id: 'globe-trotter', title: 'Globe Trotter', description: 'Visited 5+ countries', icon: '🌍', isUnlocked: false },
    { id: 'solo-warrior', title: 'Solo Warrior', description: 'Completed a solo international trip', icon: '🧳', isUnlocked: false },
    { id: 'foodie', title: 'Food Cartographer', description: 'Tried 50+ local dishes', icon: '🍛', isUnlocked: false },
  ],
  wishlist: ['taj-mahal', 'kerala-backwaters', 'darjeeling-tea'],
  followersCount: 1243,
  followingCount: 387,
};

// ── Journal Entries ───────────────────────────────────────────────────────────
export interface JournalEntry {
  id: string;
  tripId: string;
  tripName: string;
  date: string;
  location: string;
  title: string;
  content: string;
  photos: string[];
  mood: string;
  weather: string;
  tags?: string[];
  createdAt?: string;
}

export const journalEntries: JournalEntry[] = [
  {
    id: 'journal-001',
    tripId: 'trip-rajasthan',
    tripName: 'Rajasthan Odyssey',
    date: '2026-01-14',
    location: 'Jaipur, Rajasthan',
    title: 'Lost in the Pink City',
    content:
      'Woke up at 5am to catch the sunrise at Hawa Mahal. The light was magical — that warm golden hour glow on the sandstone facade. Spent the afternoon exploring the bazaars of Johari Bazaar, picking up blue pottery and block prints. The Daal Baati at Chokhi Dhani was absolutely worth every rupee.',
    photos: [
      'https://images.unsplash.com/photo-1477587458883-47145ed6979e?w=600',
      'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600',
    ],
    mood: '😍',
    weather: '18°C, Sunny',
  },
  {
    id: 'journal-002',
    tripId: 'trip-goa',
    tripName: 'Goa Winter Escape',
    date: '2025-12-28',
    location: 'Calangute, Goa',
    title: 'Sun, Surf & Seafood',
    content:
      'Rented a scooter and explored the entire northern coastline. Vagator, Anjuna, Baga — each beach has its own personality. The sunset at Aguada Fort was breathtaking. Ended the day with fresh lobster and cold Kingfisher at a beach shack.',
    photos: [
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600',
    ],
    mood: '🌊',
    weather: '28°C, Partly Cloudy',
  },
];

// ── Itinerary ─────────────────────────────────────────────────────────────────
export interface ItineraryActivity {
  id: string;
  title: string;
  location: string;
  timeBlock: 'morning' | 'afternoon' | 'evening';
  startTime: string;
  duration: string;
  type: Category;
  cost: string;
  notes?: string;
  imageUrl: string;
}

export interface ItineraryDay {
  id: string;
  dayNumber: number;
  date: string;
  activities: ItineraryActivity[];
}

export interface Itinerary {
  id: string;
  tripName: string;
  destination: string;
  startDate: string;
  endDate: string;
  days: ItineraryDay[];
  totalBudget: number;
  currency: string;
}

export const sampleItinerary: Itinerary = {
  id: 'itin-agra-2day',
  tripName: 'Agra in 2 Days',
  destination: 'Agra, India',
  startDate: '2026-04-10',
  endDate: '2026-04-11',
  totalBudget: 3000,
  currency: 'INR',
  days: [
    {
      id: 'day-1',
      dayNumber: 1,
      date: '2026-04-10',
      activities: [
        {
          id: 'act-taj-morning',
          title: 'Taj Mahal Sunrise',
          location: 'Taj Mahal, Eastern Gate',
          timeBlock: 'morning',
          startTime: '06:00',
          duration: '2.5 hrs',
          type: 'monument',
          cost: '₹250',
          imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400',
        },
        {
          id: 'act-agra-fort',
          title: 'Agra Fort',
          location: 'Agra Fort, Rakabganj',
          timeBlock: 'afternoon',
          startTime: '11:00',
          duration: '2 hrs',
          type: 'monument',
          cost: '₹35',
          imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=400',
        },
        {
          id: 'act-mehtab',
          title: 'Mehtab Bagh (Sunset Taj View)',
          location: 'Mehtab Bagh, Agra',
          timeBlock: 'evening',
          startTime: '17:30',
          duration: '1.5 hrs',
          type: 'activity',
          cost: '₹30',
          imageUrl: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=400',
        },
      ],
    },
    {
      id: 'day-2',
      dayNumber: 2,
      date: '2026-04-11',
      activities: [
        {
          id: 'act-fatehpur',
          title: 'Fatehpur Sikri',
          location: 'Fatehpur Sikri, Agra Dist.',
          timeBlock: 'morning',
          startTime: '08:00',
          duration: '3 hrs',
          type: 'monument',
          cost: '₹40',
          imageUrl: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=400',
        },
        {
          id: 'act-local-food',
          title: 'Petha & Chaat Tour',
          location: 'Sadar Bazaar, Agra',
          timeBlock: 'afternoon',
          startTime: '13:00',
          duration: '1 hr',
          type: 'restaurant',
          cost: '₹150',
          imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400',
        },
      ],
    },
  ],
};

// ── Transport ──────────────────────────────────────────────────────────────────
export interface TransportOption {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'cab' | 'bike';
  operator: string;
  from: string;
  to: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  price: number;
  currency: string;
  seatsAvailable: number;
  rating?: number;
  class?: string;
}

export const transportOptions: TransportOption[] = [
  {
    id: 'flight-del-goa',
    type: 'flight',
    operator: 'IndiGo 6E-441',
    from: 'Delhi (DEL)',
    to: 'Goa (GOI)',
    departureTime: '08:00',
    arrivalTime: '10:25',
    duration: '2h 25m',
    price: 4299,
    currency: 'INR',
    seatsAvailable: 12,
    class: 'Economy',
  },
  {
    id: 'train-del-agra',
    type: 'train',
    operator: 'Gatimaan Express 12049',
    from: 'New Delhi (NDLS)',
    to: 'Agra Cantt (AGC)',
    departureTime: '08:10',
    arrivalTime: '09:50',
    duration: '1h 40m',
    price: 755,
    currency: 'INR',
    seatsAvailable: 4,
    class: 'CC Chair Car',
  },
  {
    id: 'bus-jaipur-delhi',
    type: 'bus',
    operator: 'RSRTC Volvo',
    from: 'Jaipur (Sindhi Camp)',
    to: 'Delhi (Kashmere Gate)',
    departureTime: '21:00',
    arrivalTime: '04:30',
    duration: '7h 30m',
    price: 780,
    currency: 'INR',
    seatsAvailable: 18,
    class: 'AC Sleeper',
  },
];

/**
 * seed.js — Populate MongoDB Atlas with catalog data from the frontend static files.
 * Run from web/backend directory: node seed.js
 * Uses raw MongoDB native collections to bypass Mongoose schema/text-index quirks.
 */
require('dotenv').config()
const mongoose = require('mongoose')

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) { console.error('MONGODB_URI not set in .env'); process.exit(1) }

// ─── Catalog data ─────────────────────────────────────────────────────────────
const destinations = [
  { name: 'Rajasthan', slug: 'rajasthan', country: 'India', state: 'Rajasthan', city: 'Jaipur', location: { lat: 26.9124, lng: 75.7873 }, coverImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800', images: ['https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800', 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800', 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800'], description: 'A kaleidoscope of colours, culture, and royal heritage. Rajasthan offers majestic forts, vibrant bazaars, and endless golden dunes.', shortDescription: 'Land of Kings & Desert Splendour', category: 'Heritage', mood: ['Cultural', 'Adventure'], season: ['Autumn', 'Winter'], budgetTier: 'mid-range', rating: { avg: 4.8, count: 3240 }, highlights: ['Amber Fort', 'Hawa Mahal', 'Thar Desert'], bestTimeToVisit: 'October to March', currency: 'INR', timezone: 'IST', isFeatured: true, isTrending: true },
  { name: 'Bali', slug: 'bali', country: 'Indonesia', state: 'Bali', city: 'Ubud', location: { lat: -8.3405, lng: 115.0920 }, coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', images: ['https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', 'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=800'], description: 'Terraced rice paddies, ancient temples, lush jungles, and world-class surf. Bali is a spiritual and sensory paradise.', shortDescription: 'Island of the Gods', category: 'Beach', mood: ['Wellness', 'Spiritual', 'Beach'], season: ['Spring', 'Summer'], budgetTier: 'mid-range', rating: { avg: 4.9, count: 8450 }, highlights: ['Tanah Lot', 'Ubud Monkey Forest', 'Seminyak Beach'], bestTimeToVisit: 'April to October', currency: 'IDR', timezone: 'WITA', isFeatured: true, isTrending: true },
  { name: 'Santorini', slug: 'santorini', country: 'Greece', state: 'Cyclades', city: 'Oia', location: { lat: 36.4618, lng: 25.3753 }, coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', images: ['https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800'], description: 'Iconic white-washed buildings perched above the Aegean, stunning sunsets, and volcanic wine trails.', shortDescription: 'Aegean Jewel', category: 'Beach', mood: ['Romantic', 'Beach'], season: ['Spring', 'Summer'], budgetTier: 'luxury', rating: { avg: 4.8, count: 6120 }, highlights: ['Oia sunset', 'Caldera views', 'Wine tasting'], bestTimeToVisit: 'April to November', currency: 'EUR', timezone: 'EET', isFeatured: true, isTrending: false },
  { name: 'Kyoto', slug: 'kyoto', country: 'Japan', state: 'Kyoto Prefecture', city: 'Kyoto', location: { lat: 35.0116, lng: 135.7681 }, coverImage: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800', images: ['https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800', 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800'], description: 'Ancient temples, serene bamboo groves, tea ceremonies, and geisha districts. Kyoto is Japan\'s cultural soul.', shortDescription: 'Japan\'s Ancient Capital', category: 'Heritage', mood: ['Cultural', 'Spiritual'], season: ['Spring', 'Autumn'], budgetTier: 'mid-range', rating: { avg: 4.9, count: 9800 }, highlights: ['Fushimi Inari', 'Arashiyama Bamboo Grove', 'Gion district'], bestTimeToVisit: 'March to May, October to November', currency: 'JPY', timezone: 'JST', isFeatured: true, isTrending: false },
  { name: 'Maldives', slug: 'maldives', country: 'Maldives', state: 'South Male', city: 'Male', location: { lat: 3.2028, lng: 73.2207 }, coverImage: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', images: ['https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800'], description: 'Crystal lagoons, overwater bungalows, coral reefs teeming with life. The Maldives is the ultimate tropical escape.', shortDescription: 'Paradise on the Indian Ocean', category: 'Beach', mood: ['Romantic', 'Beach', 'Wellness'], season: ['Winter', 'Spring'], budgetTier: 'luxury', rating: { avg: 4.9, count: 5430 }, highlights: ['Overwater villas', 'Snorkeling', 'Bioluminescent beaches'], bestTimeToVisit: 'November to April', currency: 'MVR', timezone: 'MVT', isFeatured: true, isTrending: true },
  { name: 'Kerala', slug: 'kerala', country: 'India', state: 'Kerala', city: 'Kochi', location: { lat: 10.8505, lng: 76.2711 }, coverImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800', images: ['https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800', 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800'], description: 'Backwaters, spice plantations, Ayurvedic retreats, and elephant festivals. God\'s Own Country.', shortDescription: 'God\'s Own Country', category: 'Nature', mood: ['Wellness', 'Cultural', 'Beach'], season: ['Winter', 'Autumn'], budgetTier: 'mid-range', rating: { avg: 4.7, count: 4200 }, highlights: ['Alleppey backwaters', 'Munnar tea estates', 'Ayurvedic spas'], bestTimeToVisit: 'September to March', currency: 'INR', timezone: 'IST', isFeatured: false, isTrending: true },
]

const hotels = [
  { name: 'The Oberoi Rajvilas', slug: 'oberoi-rajvilas-jaipur', description: 'Set amid 32 acres of gardens in the pink city, Rajvilas is an award-winning luxury resort that blends Rajput romance with contemporary elegance.', location: { lat: 26.8948, lng: 75.8503, city: 'Jaipur', state: 'Rajasthan', country: 'India', address: 'Goner Road, Jaipur, Rajasthan 302031' }, images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'], coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', stars: 5, amenities: ['Free WiFi', 'Infinity Pool', 'Spa', 'Restaurant', 'Bar', 'Gym', 'Concierge', 'Room Service'], rooms: [{ type: 'Premier Room', price: 45000, maxGuests: 2, available: 10, images: [] }, { type: 'Luxury Tent', price: 68000, maxGuests: 2, available: 5, images: [] }, { type: 'Royal Villa', price: 145000, maxGuests: 4, available: 2, images: [] }], checkIn: '14:00', checkOut: '12:00', policies: { cancellation: 'Free cancellation up to 72 hours', pets: false, smoking: false }, rating: { avg: 4.9, count: 1240 }, isActive: true, isFeatured: true },
  { name: 'Four Seasons Bali at Sayan', slug: 'four-seasons-bali-sayan', description: 'Perched above the Ayung River gorge in Ubud, this iconic resort combines Balinese architecture with world-class luxury.', location: { lat: -8.5105, lng: 115.2569, city: 'Ubud', state: 'Bali', country: 'Indonesia', address: 'Sayan, Ubud, Bali 80571' }, images: ['https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800'], coverImage: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800', stars: 5, amenities: ['Free WiFi', 'Infinity Pool', 'Spa', 'Restaurant', 'Yoga', 'Cooking class', 'Concierge'], rooms: [{ type: 'River Suite', price: 85000, maxGuests: 2, available: 8, images: [] }, { type: 'Villa', price: 200000, maxGuests: 4, available: 3, images: [] }], checkIn: '14:00', checkOut: '12:00', policies: { cancellation: 'Free cancellation 72 hours in advance', pets: false, smoking: false }, rating: { avg: 4.8, count: 890 }, isActive: true, isFeatured: true },
  { name: 'Park Hyatt Kyoto', slug: 'park-hyatt-kyoto', description: 'Nestled in the historic Higashiyama district, offering panoramic views of the Kyoto skyline with traditional Japanese aesthetics.', location: { lat: 34.9995, lng: 135.7806, city: 'Kyoto', state: 'Kyoto Prefecture', country: 'Japan', address: '644-2 Sanjusangendo-mawari, Higashiyama-ku, Kyoto' }, images: ['https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'], coverImage: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800', stars: 5, amenities: ['Free WiFi', 'Pool', 'Spa', 'Restaurant', 'Bar', 'Fitness centre', 'Tea ceremony'], rooms: [{ type: 'Deluxe King', price: 65000, maxGuests: 2, available: 15, images: [] }, { type: 'Park Suite', price: 150000, maxGuests: 2, available: 4, images: [] }], checkIn: '15:00', checkOut: '12:00', policies: { cancellation: 'Free cancellation 48 hours before arrival', pets: false, smoking: false }, rating: { avg: 4.9, count: 720 }, isActive: true, isFeatured: true },
  { name: 'Soneva Jani', slug: 'soneva-jani-maldives', description: 'An overwater paradise in the Noonu Atoll featuring retractable roofs for star-gazing, private water slides, and pristine house reef.', location: { lat: 5.9275, lng: 73.2895, city: 'Noonu Atoll', state: 'Noonu', country: 'Maldives', address: 'Medhufaru Island, Noonu Atoll' }, images: ['https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800', 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800'], coverImage: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800', stars: 5, amenities: ['Overwater Villa', 'Private Pool', 'Water Slide', 'Spa', 'House Reef Snorkeling', 'Cinema', 'Observatory'], rooms: [{ type: 'Water Retreat', price: 250000, maxGuests: 2, available: 6, images: [] }, { type: 'Water Reserve', price: 450000, maxGuests: 4, available: 3, images: [] }], checkIn: '14:00', checkOut: '12:00', policies: { cancellation: 'Free cancellation 30 days in advance', pets: false, smoking: false }, rating: { avg: 5.0, count: 320 }, isActive: true, isFeatured: true },
]

// ─── Seed function ────────────────────────────────────────────────────────────
async function seed() {
  console.log('Connecting to MongoDB Atlas...')
  await mongoose.connect(MONGODB_URI)
  const db = mongoose.connection.db
  console.log('Connected ✓')

  const now = new Date()

  // Destinations — use native collection to avoid text-index `language` conflict
  const destCol = db.collection('destinations')
  let destCreated = 0, destSkipped = 0
  for (const d of destinations) {
    try {
      const doc = { ...d, createdAt: now, updatedAt: now }
      const res = await destCol.updateOne({ slug: d.slug }, { $setOnInsert: doc }, { upsert: true })
      if (res.upsertedCount > 0) destCreated++; else destSkipped++
    } catch (e) { console.error('  Dest error:', d.slug, e.message); destSkipped++ }
  }
  console.log(`Destinations: ${destCreated} inserted, ${destSkipped} already existed`)

  // Hotels
  const hotelCol = db.collection('hotels')
  let hotelCreated = 0, hotelSkipped = 0
  for (const h of hotels) {
    try {
      const doc = { ...h, createdAt: now, updatedAt: now }
      const res = await hotelCol.updateOne({ slug: h.slug }, { $setOnInsert: doc }, { upsert: true })
      if (res.upsertedCount > 0) hotelCreated++; else hotelSkipped++
    } catch (e) { console.error('  Hotel error:', h.slug, e.message); hotelSkipped++ }
  }
  console.log(`Hotels: ${hotelCreated} inserted, ${hotelSkipped} already existed`)

  console.log('\n✅ Seed complete! MongoDB Atlas now has initial catalog data.')
  console.log('   Guides can be added via the Admin panel (they require a linked user account).')
  await mongoose.disconnect()
}

seed().catch(err => { console.error('Seed failed:', err.message); process.exit(1) })

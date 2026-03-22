import type { Hotel } from '../types'

export const hotels: Hotel[] = [
  {
    _id: 'h1', name: 'The Oberoi Rajvilas', city: 'Jaipur', country: 'India',
    address: 'Goner Road, Jaipur, Rajasthan 302031',
    coords: { lat: 26.8948, lng: 75.8503 },
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      'https://images.unsplash.com/photo-1455587734955-081b22074882?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
    starRating: 5, pricePerNight: 45000, currency: 'INR', rating: 4.9, reviewCount: 1240,
    amenities: ['Free WiFi', 'Infinity Pool', 'Spa', 'Restaurant', 'Bar', 'Gym', 'Concierge', 'Room Service', 'Valet Parking'],
    roomTypes: [
      { name: 'Premier Room', bedType: 'King', size: '40 sqm', price: 45000, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['AC', 'Mini bar', 'Rain shower'], available: true },
      { name: 'Luxury Tent', bedType: 'King', size: '55 sqm', price: 68000, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['AC', 'Plunge pool', 'Butler service'], available: true },
      { name: 'Royal Villa', bedType: 'King + Twin', size: '120 sqm', price: 145000, maxGuests: 4, images: ['https://images.unsplash.com/photo-1631049421450-348ccd7f8949?w=400'], amenities: ['Private pool', 'Butler', 'Living room'], available: false }
    ],
    checkInTime: '2:00 PM', checkOutTime: '12:00 PM',
    policies: ['Free cancellation up to 72 hours before check-in', 'Breakfast included in all rates', 'Pets not allowed', 'No smoking in rooms'],
    description: 'Set amid 32 acres of gardens in the pink city, Rajvilas is an award-winning luxury resort that blends Rajput romance with contemporary elegance.',
    distanceFromCenter: 8
  },
  {
    _id: 'h2', name: 'Four Seasons Bali at Sayan', city: 'Ubud', country: 'Indonesia',
    address: 'Sayan, Ubud, Bali 80571',
    coords: { lat: -8.5105, lng: 115.2569 },
    images: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
    starRating: 5, pricePerNight: 12000, currency: 'USD', rating: 4.9, reviewCount: 890,
    amenities: ['Free WiFi', 'River Pool', 'Spa', 'Restaurant', 'Yoga Pavilion', 'Cooking Classes', 'Temple Tours', 'Concierge'],
    roomTypes: [
      { name: 'River Suite', bedType: 'King', size: '90 sqm', price: 1200, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Garden view', 'Outdoor shower', 'Plunge pool'], available: true },
      { name: 'Villa', bedType: 'King', size: '230 sqm', price: 3200, maxGuests: 4, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['Private pool', 'Jungle view', 'Butler'], available: true }
    ],
    checkInTime: '3:00 PM', checkOutTime: '12:00 PM',
    policies: ['72-hour cancellation policy', 'Breakfast included', 'Adults only', 'No smoking policy'],
    description: 'Nestled in a verdant valley above the Ayung River, this Ubud resort is an architectural masterpiece merged with Balinese spirituality.',
    distanceFromCenter: 4
  },
  {
    _id: 'h3', name: 'Canaves Oia Epitome', city: 'Oia', country: 'Greece',
    address: 'Oia 847 02, Santorini',
    coords: { lat: 36.4622, lng: 25.3764 },
    images: [
      'https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=800',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1602343168117-bb8ffe3e2e9f?w=800',
    starRating: 5, pricePerNight: 1800, currency: 'EUR', rating: 4.9, reviewCount: 560,
    amenities: ['Free WiFi', 'Infinity Pool', 'Caldera View', 'Restaurant', 'Bar', 'Spa', 'Butler Service', 'Airport Transfer'],
    roomTypes: [
      { name: 'Cave Suite', bedType: 'King', size: '55 sqm', price: 1800, maxGuests: 2, images: ['https://images.unsplash.com/photo-1632633173522-47456de71b76?w=400'], amenities: ['Caldera view', 'Jacuzzi', 'Private terrace'], available: true },
      { name: 'Infinity Suite', bedType: 'King', size: '90 sqm', price: 3400, maxGuests: 2, images: ['https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400'], amenities: ['Private infinity pool', 'Panoramic caldera view', 'Butler'], available: true }
    ],
    checkInTime: '3:00 PM', checkOutTime: '11:00 AM',
    policies: ['Non-refundable from 7 days before check-in', 'Breakfast included', 'Adults only (16+)', 'No pets'],
    description: 'Ancient cave dwellings transformed into exquisite suites carved into the caldera cliff with the most spectacular sunset views on earth.',
    distanceFromCenter: 0.2
  },
  {
    _id: 'h4', name: 'Amanemu', city: 'Ise-Shima', country: 'Japan',
    address: 'Higashi Hazu, Shima, Mie 517-0293',
    coords: { lat: 34.3210, lng: 136.8523 },
    images: [
      'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800',
      'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      'https://images.unsplash.com/photo-1455587734955-081b22074882?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=800',
    starRating: 5, pricePerNight: 280000, currency: 'JPY', rating: 4.8, reviewCount: 320,
    amenities: ['Free WiFi', 'Onsen Hot Springs', 'Spa', 'Restaurant', 'Indoor/Outdoor Pool', 'Meditation', 'Cultural Tours'],
    roomTypes: [
      { name: 'Suite', bedType: 'King', size: '138 sqm', price: 280000, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Onsen bathtub', 'Garden view', 'Tatami room'], available: true }
    ],
    checkInTime: '3:00 PM', checkOutTime: '12:00 PM',
    policies: ['72-hour cancellation', 'All meals included', 'No children under 12', 'Nature immersion principles apply'],
    description: 'Japan\'s finest onsen resort — an Aman property immersed in nature with curative thermal waters, ancient Shinto traditions, and architectural poetry.',
    distanceFromCenter: 35
  },
  {
    _id: 'h5', name: 'Le Bristol Paris', city: 'Paris', country: 'France',
    address: '112 Rue du Faubourg Saint-Honoré, 75008 Paris',
    coords: { lat: 48.8742, lng: 2.3128 },
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      'https://images.unsplash.com/photo-1444201983204-c43cbd584d93?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
    starRating: 5, pricePerNight: 1650, currency: 'EUR', rating: 4.8, reviewCount: 2150,
    amenities: ['Free WiFi', 'Pool', '3-Michelin Star Restaurant', 'Spa', 'Bar', 'Concierge', 'Valet', 'Fitness Centre'],
    roomTypes: [
      { name: 'Classic Room', bedType: 'King', size: '40 sqm', price: 1650, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Courtyard view', 'Marble bathroom', 'Minibar'], available: true },
      { name: 'Royal Suite', bedType: 'King', size: '220 sqm', price: 18000, maxGuests: 4, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['Eiffel view', 'Grand piano', 'Personal chef'], available: false }
    ],
    checkInTime: '2:00 PM', checkOutTime: '12:00 PM',
    policies: ['48-hour cancellation', 'Breakfast €65/person', 'Pets welcome (small)', 'No smoking'],
    description: 'Paris\'s most elegant palace hotel on the exclusive Faubourg Saint-Honoré, home to Epicure — one of the world\'s greatest restaurants.',
    distanceFromCenter: 1.8
  },
  {
    _id: 'h6', name: 'Taj Lake Palace', city: 'Udaipur', country: 'India',
    address: 'Pichola Lake, Udaipur, Rajasthan 313001',
    coords: { lat: 24.5721, lng: 73.6820 },
    images: [
      'https://images.unsplash.com/photo-1606046604972-77cc76aab725?w=800',
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=800',
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1606046604972-77cc76aab725?w=800',
    starRating: 5, pricePerNight: 38000, currency: 'INR', rating: 4.8, reviewCount: 1890,
    amenities: ['Free WiFi', 'Lake Pool', 'Spa', 'Multiple Restaurants', 'Bar', 'Boat Transfer', 'Cultural Performances'],
    roomTypes: [
      { name: 'Royal Lake View Room', bedType: 'King', size: '35 sqm', price: 38000, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Lake view', 'Antique furnishings', 'Butler service'], available: true },
      { name: 'Grand Royal Suite', bedType: 'King', size: '95 sqm', price: 145000, maxGuests: 4, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['Lake panorama', 'Jacuzzi', '24h butler'], available: true }
    ],
    checkInTime: '2:00 PM', checkOutTime: '12:00 PM',
    policies: ['Free cancellation 72 hours before', 'Breakfast included', 'Child-friendly', 'No pets'],
    description: 'A dazzling white marble palace floating on Lake Pichola — often called the most romantic hotel in the world and once a royal summer residence.',
    distanceFromCenter: 0.5
  },
  {
    _id: 'h7', name: 'Goa Marriott Resort & Spa', city: 'Panaji', country: 'India',
    address: 'Miramar Beach, Panaji, Goa 403001',
    coords: { lat: 15.4878, lng: 73.8102 },
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
      'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?w=800',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800',
    starRating: 5, pricePerNight: 18000, currency: 'INR', rating: 4.5, reviewCount: 3200,
    amenities: ['Free WiFi', 'Beachfront Pool', 'Spa', 'Restaurant', 'Bar', 'Watersports', 'Gym', 'Kids Club'],
    roomTypes: [
      { name: 'Deluxe Room', bedType: 'King/Twin', size: '36 sqm', price: 18000, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Pool view', 'AC', 'Balcony'], available: true },
      { name: 'Ocean Front Suite', bedType: 'King', size: '68 sqm', price: 36000, maxGuests: 3, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['Ocean view', 'Jacuzzi', 'Personal butler'], available: true }
    ],
    checkInTime: '3:00 PM', checkOutTime: '12:00 PM',
    policies: ['24-hour cancellation', 'Breakfast and dinner included', 'Pets not allowed', 'Complimentary airport shuttle'],
    description: 'A vibrant beachfront resort on Miramar Beach, Goa\'s most lively stretch, with panoramic Arabian Sea views and world-class amenities.',
    distanceFromCenter: 3
  },
  {
    _id: 'h8', name: 'Belmond Hotel Cipriani', city: 'Venice', country: 'Italy',
    address: 'Giudecca 10, 30133 Venice',
    coords: { lat: 45.4267, lng: 12.3399 },
    images: [
      'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800',
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800',
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1568084680786-a84f91d1153c?w=800',
    starRating: 5, pricePerNight: 1800, currency: 'EUR', rating: 4.9, reviewCount: 780,
    amenities: ['Free WiFi', 'Olympic Pool', 'Spa', 'Michelin Restaurant', 'Bar', 'Private Boat Transfer', 'Cooking School', 'Wine Cellar'],
    roomTypes: [
      { name: 'Deluxe Room', bedType: 'King/Twin', size: '30 sqm', price: 1800, maxGuests: 2, images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400'], amenities: ['Lagoon view', 'A/C', 'Italian marble bath'], available: true },
      { name: 'Garden Suite', bedType: 'King', size: '85 sqm', price: 5400, maxGuests: 3, images: ['https://images.unsplash.com/photo-1631049552057-403cdb8f0658?w=400'], amenities: ['Private garden', 'Butler', 'Jacuzzi'], available: true }
    ],
    checkInTime: '3:00 PM', checkOutTime: '12:00 PM',
    policies: ['Non-refundable 14 days before arrival', 'Breakfast included', 'Adult oriented (16+)', 'Boat transfer to St. Mark\'s Square 5 minutes'],
    description: 'On the tranquil island of Giudecca, Venice\'s most storied palace hotel offers one of the only pools in Venice with views across the lagoon.',
    distanceFromCenter: 0.5
  }
]

export const getHotelById = (id: string) => hotels.find(h => h._id === id)
export const getHotelsByCity = (city: string) => hotels.filter(h => h.city.toLowerCase().includes(city.toLowerCase()))
export const getFeaturedHotels = () => hotels.slice(0, 6)

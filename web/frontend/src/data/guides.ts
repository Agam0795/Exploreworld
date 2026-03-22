import type { Guide } from '../types'

export const guides: Guide[] = [
  {
    _id: 'g1', name: 'Arjun Sharma', photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300',
    city: 'Jaipur', country: 'India', languages: ['English', 'Hindi', 'French'],
    specialty: ['Heritage', 'Photography', 'Food'], rating: 4.9, reviewCount: 287,
    pricePerDay: 4500, currency: 'INR', experience: 12, verified: true, available: true,
    bio: 'Born and raised in Jaipur, I\'ve spent 12 years guiding travellers through Rajasthan\'s royal history. My speciality is behind-the-scenes access to artisan workshops, hidden palace rooms, and authentic food experiences the tourist brochures never mention.',
    badges: ['Top Guide 2024', 'Photography Expert', 'Certified Heritage Guide'],
    tours: [
      { name: 'Jaipur Royal Heritage Walk', duration: '4 hours', maxGroupSize: 8, price: 3500, currency: 'INR', includes: ['Entry fees', 'Traditional chai', 'Photo stops', 'Transport'], description: 'A deep dive into palaces, bazaars, and temples', rating: 4.9 },
      { name: 'Rajasthani Food Trail', duration: '3 hours', maxGroupSize: 6, price: 2800, currency: 'INR', includes: ['5 food tastings', 'Recipe cards', 'Market tour'], description: 'Taste dal baati churma, pyaaz kachori, and more with local families', rating: 4.8 },
      { name: 'Sunrise Amer Fort Private Tour', duration: '3 hours', maxGroupSize: 4, price: 5500, currency: 'INR', includes: ['Transport', 'Entry fees', 'Breakfast', 'Photography direction'], description: 'Exclusive sunrise access and photography guidance', rating: 5.0 }
    ]
  },
  {
    _id: 'g2', name: 'Ketut Wijaya', photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300',
    city: 'Ubud', country: 'Indonesia', languages: ['English', 'Bahasa Indonesia', 'German'],
    specialty: ['Culture', 'Spiritual', 'Nature'], rating: 4.8, reviewCount: 412,
    pricePerDay: 900, currency: 'IDR', experience: 15, verified: true, available: true,
    bio: 'My family has served as ceremonial guides in Ubud for three generations. I can share the soul of Bali — its Hindu-Balinese ceremonies, rice farming traditions, and healing practices — that most visitors never access.',
    badges: ['Cultural Expert', 'Certified Healer Guide', 'Top Rated 2023-24'],
    tours: [
      { name: 'Temple Blessings & Ceremony Tour', duration: '6 hours', maxGroupSize: 6, price: 750000, currency: 'IDR', includes: ['Temple offerings', 'Sarong', 'Purification ceremony', 'Transport'], description: 'Witness and participate in authentic Balinese Hindu rituals', rating: 4.9 },
      { name: 'Tegallalang Rice Terrace Trek', duration: '4 hours', maxGroupSize: 8, price: 550000, currency: 'IDR', includes: ['Rice farming demo', 'Organic lunch', 'Waterfall', 'Transport'], description: 'Walk through the UNESCO-listed rice terraces with a farming family', rating: 4.8 }
    ]
  },
  {
    _id: 'g3', name: 'Sofia Papadopoulos', photo: 'https://images.unsplash.com/photo-1494790108755-2616b9e77c43?w=300',
    city: 'Athens', country: 'Greece', languages: ['English', 'Greek', 'Italian', 'Spanish'],
    specialty: ['Heritage', 'Food', 'Adventure'], rating: 4.9, reviewCount: 189,
    pricePerDay: 280, currency: 'EUR', experience: 9, verified: true, available: true,
    bio: 'Archaeologist-turned-guide with a PhD in Ancient Greek History. I make the Acropolis and ruins come alive with the stories that textbooks skip. My food tours have been featured in The Guardian and Condé Nast Traveler.',
    badges: ['Archaeologist Guide', 'Foodie Expert', 'Featured in Condé Nast'],
    tours: [
      { name: 'Acropolis at Dawn Private Tour', duration: '3 hours', maxGroupSize: 4, price: 350, currency: 'EUR', includes: ['Priority entry', 'Expert commentary', 'Coffee', 'Photo guidance'], description: 'Beat the crowds to Athens\' most iconic hill', rating: 4.9 },
      { name: 'Athens Food & Market Tour', duration: '4 hours', maxGroupSize: 8, price: 120, currency: 'EUR', includes: ['10+ tastings', 'Central Market visit', 'Cooking tips'], description: 'Feta, baklava, souvlaki, and the best mezedes in the Monastiraki district', rating: 4.8 }
    ]
  },
  {
    _id: 'g4', name: 'Yuki Tanaka', photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300',
    city: 'Kyoto', country: 'Japan', languages: ['English', 'Japanese', 'Mandarin'],
    specialty: ['Culture', 'Tea Ceremony', 'Zen Buddhism'], rating: 4.8, reviewCount: 356,
    pricePerDay: 42000, currency: 'JPY', experience: 18, verified: true, available: true,
    bio: 'A licensed National Government Travel Guide and tea ceremony instructor. I grew up in Gion and know every hidden temple garden, secret machiya (townhouse) restaurant, and geisha district story in Kyoto.',
    badges: ['National Licensed Guide', 'Tea Ceremony Master', 'Hidden Kyoto Expert'],
    tours: [
      { name: 'Hidden Gardens & Temples Walk', duration: '5 hours', maxGroupSize: 6, price: 45000, currency: 'JPY', includes: ['3 private gardens', 'Entry fees', 'Tea ceremony', 'Lunch'], description: 'Discover Kyoto\'s secret gardens and moss-covered temples that most tourists overlook', rating: 4.9 },
      { name: 'Gion Evening Walk', duration: '3 hours', maxGroupSize: 8, price: 28000, currency: 'JPY', includes: ['Gion guide', 'Sake tasting', 'Kaiseki snacks'], description: 'The best chance to spot geiko and maiko going to appointments', rating: 4.7 }
    ]
  },
  {
    _id: 'g5', name: 'María Torres', photo: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=300',
    city: 'Cusco', country: 'Peru', languages: ['English', 'Spanish', 'Quechua'],
    specialty: ['Adventure', 'Heritage', 'Indigenous Culture'], rating: 4.9, reviewCount: 231,
    pricePerDay: 180, currency: 'USD', experience: 11, verified: true, available: true,
    bio: 'Certified mountain guide with 11 years on the Inca Trail. I speak Quechua and have deep relationships with local indigenous communities, giving my guests rare cultural access. Also a trained wilderness first responder.',
    badges: ['Certified Mountain Guide', 'Inca Trail Expert', 'Wilderness First Responder'],
    tours: [
      { name: 'Classic Inca Trail 4D/3N', duration: '4 days', maxGroupSize: 16, price: 650, currency: 'USD', includes: ['Camping equipment', 'All meals', 'Porters', 'Entry fees', 'Train back'], description: 'The legendary 4-day trek via Sun Gate to Machu Picchu', rating: 4.9 },
      { name: 'Sacred Valley Day Tour', duration: '8 hours', maxGroupSize: 10, price: 95, currency: 'USD', includes: ['Transport', 'Lunch', 'Entry fees', 'Local artisan visit'], description: 'Pisac market, Ollantaytambo fortress, and a weaving cooperative', rating: 4.8 }
    ]
  },
  {
    _id: 'g6', name: 'Ahmed Al-Rashid', photo: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=300',
    city: 'Marrakech', country: 'Morocco', languages: ['English', 'Arabic', 'French', 'Berber'],
    specialty: ['Culture', 'Food', 'Desert'], rating: 4.7, reviewCount: 468,
    pricePerDay: 1800, currency: 'MAD', experience: 14, verified: true, available: true,
    bio: 'Born in the medina, I\'ve grown up navigating 900 years of winding streets. From spice merchants to master artisans, hammam rituals to desert camps — I curate Morocco as a living, breathing cultural experience.',
    badges: ['Medina Maze Master', 'Desert Expedition Leader', 'Culinary Heritage Guide'],
    tours: [
      { name: 'Medina Deep Dive', duration: '4 hours', maxGroupSize: 8, price: 1500, currency: 'MAD', includes: ['Souk navigation', 'Tannery visit', 'Spice tasting', 'Mint tea ceremony'], description: 'Navigate the labyrinthine alleys with a local as your compass', rating: 4.8 },
      { name: 'Sahara Desert 2D/1N', duration: '2 days', maxGroupSize: 12, price: 4800, currency: 'MAD', includes: ['Transport', 'Camel ride', 'Desert camp', 'Dinner', 'Sunrise experience'], description: 'Camp under 10 billion stars in the Erg Chebbi dunes', rating: 4.9 }
    ]
  }
]

export const getGuideById = (id: string) => guides.find(g => g._id === id)
export const getGuidesByCity = (city: string) => guides.filter(g => g.city.toLowerCase().includes(city.toLowerCase()))
export const getFeaturedGuides = () => guides.slice(0, 4)

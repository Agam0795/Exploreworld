import type { Monument } from '../types'

export const monuments: Monument[] = [
  {
    _id: 'm1', name: 'Hawa Mahal', destinationId: 'd1', destinationName: 'Rajasthan', city: 'Jaipur', country: 'India',
    coords: { lat: 26.9239, lng: 75.8267 },
    images: [
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
      'https://images.unsplash.com/photo-1586785977428-3c69ea40ff3e?w=800',
      'https://images.unsplash.com/photo-1609687043069-e40f9a55f8fc?w=800',
    ],
    coverImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
    category: 'Palace',
    description: 'The Palace of Winds is a stunning five-storeyed sandstone palace built in 1799 by Maharaja Sawai Pratap Singh.',
    history: 'Built in 1799 by Maharaja Sawai Pratap Singh, Hawa Mahal was designed by Lal Chand Ustad in the form of the crown of Lord Krishna. The palace was originally built to allow royal ladies to observe street festivals while maintaining purdah (seclusion). Its 953 small casement windows (jharokhas) adorned with intricate latticework allow the cool breeze to flow through, keeping the interior cool — giving it the name Palace of Winds.',
    builtYear: 1799,
    timings: [
      { day: 'Monday - Sunday', open: '9:00 AM', close: '5:00 PM' }
    ],
    entryFees: [
      { category: 'Indian Adults', price: 50, currency: 'INR' },
      { category: 'Foreign Nationals', price: 200, currency: 'INR' },
      { category: 'Children (under 12)', price: 0, currency: 'INR' }
    ],
    dressCode: 'Modest clothing recommended. No sleeveless or shorts.',
    tips: [
      'Visit early morning for the best photographs with golden hour light',
      'The best exterior view is from the street opposite — Johri Bazaar',
      'Combine with a walk through Johari Bazaar for gems and jewellery',
      'Avoid midday in summer months (April–June) due to extreme heat'
    ],
    accessibility: ['Wheelchair-accessible ground floor', 'Ramps at main entrance', 'Accessible restrooms'],
    parking: 'Paid parking available 200m away at Johari Bazaar parking lot.',
    bestTimeToVisit: 'October to March. Sunrise to 10 AM for photography.',
    nearbyAttractions: [
      { name: 'City Palace', type: 'Palace', distance: 0.9, coords: { lat: 26.9258, lng: 75.8237 }, rating: 4.7 },
      { name: 'Jantar Mantar', type: 'Observatory', distance: 1.1, coords: { lat: 26.9246, lng: 75.8240 }, rating: 4.5 },
      { name: 'Govind Dev Ji Temple', type: 'Temple', distance: 1.0, coords: { lat: 26.9268, lng: 75.8244 }, rating: 4.4 }
    ],
    rating: 4.6, reviewCount: 8420, duration: '1-2 hours', closedOn: []
  },
  {
    _id: 'm2', name: 'Taj Mahal', destinationId: 'd1', destinationName: 'Agra', city: 'Agra', country: 'India',
    coords: { lat: 27.1751, lng: 78.0421 },
    images: [
      'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=800',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800',
    ],
    coverImage: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=800',
    category: 'Mausoleum',
    description: 'The Taj Mahal is an ivory-white marble mausoleum and UNESCO World Heritage Site, one of the New Seven Wonders of the World.',
    history: 'Commissioned in 1632 by Mughal emperor Shah Jahan as a mausoleum for his beloved wife Mumtaz Mahal, who died giving birth to their 14th child. Construction took 20,000 artisans over 20 years to complete. The complex spans 17 hectares and includes a mosque, guest house, and formal gardens. It is regarded as the finest example of Mughal architecture, which blends Iranian, Ottoman, Indian, and European styles.',
    builtYear: 1653,
    timings: [
      { day: 'Saturday - Thursday', open: '6:00 AM', close: '6:30 PM' }
    ],
    entryFees: [
      { category: 'Indian Adults', price: 50, currency: 'INR' },
      { category: 'Foreign Nationals', price: 1100, currency: 'INR' },
      { category: 'SAARC/BIMSTEC Citizens', price: 540, currency: 'INR' }
    ],
    dressCode: 'Modest clothing. Shoe covers provided at entry (mandatory). Head covering optional.',
    tips: [
      'Book tickets online at asi.payumoney.com to skip queues',
      'Visit at sunrise for the most serene experience with fewest visitors',
      'Full moon nights offer special evening viewing (pre-booking required)',
      'Photography of main mausoleum interior is prohibited',
      'Guides available at the gate — negotiate price beforehand'
    ],
    accessibility: ['Wheelchair available on request', 'Battery-operated vehicles for mobility assistance', 'Accessible pathways throughout gardens'],
    parking: 'No vehicles beyond 500m. Eco-friendly buses from the parking lot (Shilpgram) — ₹10 per person.',
    bestTimeToVisit: 'October to March. Sunrise (6-8 AM) or late afternoon (3-5 PM) for best light.',
    nearbyAttractions: [
      { name: 'Agra Fort', type: 'Fort', distance: 2.3, coords: { lat: 27.1795, lng: 78.0211 }, rating: 4.6 },
      { name: 'Itmad-ud-Daulah', type: 'Mausoleum', distance: 4.8, coords: { lat: 27.1939, lng: 78.0414 }, rating: 4.3 },
      { name: 'Mehtab Bagh', type: 'Garden', distance: 0.8, coords: { lat: 27.1823, lng: 78.0358 }, rating: 4.4 }
    ],
    rating: 4.9, reviewCount: 45200, duration: '2-3 hours', closedOn: ['Friday']
  },
  {
    _id: 'm3', name: 'Fushimi Inari Taisha', destinationId: 'd4', destinationName: 'Kyoto', city: 'Fushimi', country: 'Japan',
    coords: { lat: 34.9671, lng: 135.7727 },
    images: [
      'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800',
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
      'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=800',
    ],
    coverImage: 'https://images.unsplash.com/photo-1478436127897-769e1b3f0f36?w=800',
    category: 'Shrine',
    description: 'The most important of the Inari shrines, famous for thousands of vermilion torii gates winding up sacred Mount Inari.',
    history: 'Founded in 711 AD, Fushimi Inari is dedicated to Inari, the Shinto god of foxes, rice, and sake. Merchants and artisans donate the iconic torii gates as offerings, each bearing the donor\'s name. The mountain trail passes over 10,000 gates and 4 smaller shrines on the 4km loop.',
    builtYear: 711,
    timings: [{ day: 'Daily', open: '24 hours', close: '24 hours' }],
    entryFees: [{ category: 'All visitors', price: 0, currency: 'JPY' }],
    tips: [
      'Visit before 8 AM or after 8 PM to avoid crowds',
      'The full hike to the summit takes 2-3 hours',
      'Fox (kitsune) statues are the messengers of Inari — don\'t touch offerings',
      'Wear comfortable shoes — the path has steps throughout'
    ],
    accessibility: ['Partially accessible — lower gates section is flat, upper sections have stairs'],
    parking: 'Limited parking near shrine. JR Inari Station is 5 minutes walk.',
    bestTimeToVisit: 'Early morning year-round. Cherry blossom season (March-April) is magical.',
    nearbyAttractions: [
      { name: 'Tofuku-ji Temple', type: 'Temple', distance: 0.8, coords: { lat: 34.9735, lng: 135.7719 }, rating: 4.5 },
      { name: 'Gekkeikan Okura Sake Museum', type: 'Museum', distance: 2.1, coords: { lat: 34.9453, lng: 135.7731 }, rating: 4.2 }
    ],
    rating: 4.8, reviewCount: 23100, duration: '1-3 hours', closedOn: []
  },
  {
    _id: 'm4', name: 'Eiffel Tower', destinationId: 'd7', destinationName: 'Paris', city: 'Paris', country: 'France',
    coords: { lat: 48.8584, lng: 2.2945 },
    images: [
      'https://images.unsplash.com/photo-1549144511-f099e773c147?w=800',
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
      'https://images.unsplash.com/photo-1471244040656-6f5cf1e7dcd3?w=800',
    ],
    coverImage: 'https://images.unsplash.com/photo-1549144511-f099e773c147?w=800',
    category: 'Landmark',
    description: 'The iconic iron lattice tower at Champ de Mars — the most visited paid monument in the world and global symbol of France.',
    history: 'Designed by Gustave Eiffel and erected between 1887-1889 as the entrance arch for the 1889 World Fair. Initially criticised by Parisian artists as an eyesore, it was meant to be demolished after 20 years, but was saved because of its value as a radio transmission tower.',
    builtYear: 1889,
    timings: [{ day: 'Daily', open: '9:30 AM', close: '11:45 PM' }],
    entryFees: [
      { category: 'Adults (Stairs to 2nd floor)', price: 14, currency: 'EUR' },
      { category: 'Adults (Lift to 2nd floor)', price: 19, currency: 'EUR' },
      { category: 'Adults (Lift to Summit)', price: 29, currency: 'EUR' },
      { category: 'Children (4-11 years)', price: 7.5, currency: 'EUR' }
    ],
    tips: [
      'Book online at least 2-3 weeks in advance to avoid queues',
      'Visit at dusk to experience both daylight views and the light show',
      'The tower sparkles for 5 minutes every hour after dark — a must-see',
      'Trocadéro gardens offer the best panoramic photo spots'
    ],
    accessibility: ['Lift access to all floors', 'Accessible toilets on 1st floor', 'Priority queues for mobility-impaired visitors'],
    parking: 'No parking nearby. Metro Line 6 (Bir-Hakeim) or RER C (Champ de Mars).',
    bestTimeToVisit: 'Weekdays, first hour after opening. Golden hour for photography.',
    nearbyAttractions: [
      { name: 'Les Invalides', type: 'Museum', distance: 1.1, coords: { lat: 48.8553, lng: 2.3121 }, rating: 4.7 },
      { name: 'Champ de Mars', type: 'Park', distance: 0.1, coords: { lat: 48.8556, lng: 2.2986 }, rating: 4.5 },
      { name: 'Trocadéro', type: 'Landmark', distance: 0.6, coords: { lat: 48.8627, lng: 2.2883 }, rating: 4.4 }
    ],
    rating: 4.7, reviewCount: 89400, duration: '2-3 hours', closedOn: []
  },
  {
    _id: 'm5', name: 'Colosseum', destinationId: 'd14', destinationName: 'Rome', city: 'Rome', country: 'Italy',
    coords: { lat: 41.8902, lng: 12.4922 },
    images: [
      'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
      'https://images.unsplash.com/photo-1541427468627-a89a96e5ca1d?w=800',
      'https://images.unsplash.com/photo-1519449556851-5720b33024e7?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800',
    category: 'Amphitheatre',
    description: 'The largest ancient amphitheatre ever built — a marvel of Roman engineering where gladiatorial contests once played out before 80,000 spectators.',
    history: 'Commissioned by Emperor Vespasian around 70 AD and completed by his successor Titus in 80 AD. The Colosseum hosted gladiatorial games, mock sea battles, animal hunts, executions, and dramas. It could hold 50,000–80,000 spectators. It fell into disuse after the fall of the Western Roman Empire.',
    builtYear: 80,
    timings: [{ day: 'Daily', open: '9:00 AM', close: '7:00 PM' }],
    entryFees: [
      { category: 'Adults (includes Roman Forum)', price: 16, currency: 'EUR' },
      { category: 'Youth (18-25 EU citizens)', price: 2, currency: 'EUR' },
      { category: 'Under 18', price: 0, currency: 'EUR' }
    ],
    tips: [
      'Book the underground/arena level guided tours for the best experience',
      'Combined ticket includes Roman Forum and Palatine Hill',
      'Arrive at opening time or book a time-slot online',
      'Sunset light on the exterior facade is spectacular for photography'
    ],
    accessibility: ['Lift to upper levels', 'Accessible pathways throughout', 'Special assistance available'],
    parking: 'No parking nearby. Metro B (Colosseo) is directly outside.',
    bestTimeToVisit: 'Weekday mornings. Late afternoon for beautiful light.',
    nearbyAttractions: [
      { name: 'Roman Forum', type: 'Ruins', distance: 0.3, coords: { lat: 41.8925, lng: 12.4853 }, rating: 4.6 },
      { name: 'Palatine Hill', type: 'Archaeological Site', distance: 0.4, coords: { lat: 41.8890, lng: 12.4878 }, rating: 4.5 },
      { name: 'Arch of Constantine', type: 'Monument', distance: 0.1, coords: { lat: 41.8893, lng: 12.4892 }, rating: 4.4 }
    ],
    rating: 4.8, reviewCount: 65700, duration: '2-4 hours', closedOn: []
  },
  {
    _id: 'm6', name: 'Machu Picchu Citadel', destinationId: 'd5', destinationName: 'Machu Picchu', city: 'Aguas Calientes', country: 'Peru',
    coords: { lat: 13.1631, lng: -72.5450 },
    images: [
      'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
      'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800',
      'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
    category: 'Archaeological Site',
    description: 'A 15th-century Inca citadel hidden in the clouds above the Sacred Valley, rediscovered in 1911 by Hiram Bingham.',
    history: 'Built in the 15th century at the height of the Inca Empire\'s power, Machu Picchu was abandoned during the Spanish Conquest and forgotten to the outside world for centuries. Rediscovered in 1911 by American historian Hiram Bingham, it became a UNESCO World Heritage Site in 1983.',
    builtYear: 1450,
    timings: [{ day: 'Daily', open: '6:00 AM', close: '5:30 PM' }],
    entryFees: [
      { category: 'Adults', price: 152, currency: 'PEN' },
      { category: 'Students', price: 77, currency: 'PEN' },
      { category: 'Children (8-17)', price: 77, currency: 'PEN' }
    ],
    closedOn: [],
    tips: [
      'Entry is timed and limited to 2,244 visitors per day — book well in advance',
      'Bring layers — weather can change rapidly at altitude',
      'Altitude sickness is common — acclimatize in Cusco for 2 days first',
      'Llamas roam freely — a wonderful photo opportunity'
    ],
    accessibility: ['Partially accessible — some sections have steep steps', 'Wheelchair circuit available for lower terraces'],
    parking: 'No vehicles. Access by Inca Rail or Peru Rail train to Aguas Calientes + bus to site.',
    bestTimeToVisit: 'April to October (dry season). First slot at 6 AM for sunrise views.',
    nearbyAttractions: [
      { name: 'Sun Gate (Inti Punku)', type: 'Viewpoint', distance: 2.0, coords: { lat: -13.1714, lng: -72.5417 }, rating: 4.7 },
      { name: 'Huayna Picchu', type: 'Mountain', distance: 0.4, coords: { lat: -13.1572, lng: -72.5445 }, rating: 4.8 }
    ],
    rating: 4.9, reviewCount: 41200, duration: '3-5 hours'
  }
]

export const getMonumentById = (id: string) => monuments.find(m => m._id === id)
export const getTopMonuments = () => monuments.slice(0, 4)
export const getMonumentsByDestination = (destinationId: string) => monuments.filter(m => m.destinationId === destinationId)

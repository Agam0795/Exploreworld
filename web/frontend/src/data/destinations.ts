import type { Destination } from '../types'

export const destinations: Destination[] = [
  {
    _id: 'd1', name: 'Rajasthan', slug: 'rajasthan', country: 'India', state: 'Rajasthan', city: 'Jaipur',
    coords: { lat: 26.9124, lng: 75.7873 },
    images: [
      'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
      'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
    tagline: 'Land of Kings & Desert Splendour',
    description: 'A kaleidoscope of colours, culture, and royal heritage. Rajasthan offers majestic forts, vibrant bazaars, and endless golden dunes.',
    rating: 4.8, reviewCount: 3240,
    bestSeason: ['Autumn', 'Winter'],
    category: ['Heritage', 'Desert', 'City'],
    budgetTier: 'Mid-range',
    activities: ['Fort tours', 'Camel safari', 'Desert camping', 'Puppet shows', 'Blue City walk'],
    climate: 'Semi-arid', currency: 'INR', language: 'Hindi', timezone: 'IST',
    popularWith: ['History lovers', 'Photographers', 'Couples']
  },
  {
    _id: 'd2', name: 'Bali', slug: 'bali', country: 'Indonesia', state: 'Bali', city: 'Ubud',
    coords: { lat: -8.3405, lng: 115.0920 },
    images: [
      'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
      'https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b?w=800',
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    tagline: 'Island of the Gods',
    description: 'Terraced rice paddies, ancient temples, lush jungles, and world-class surf. Bali is a spiritual and sensory paradise.',
    rating: 4.9, reviewCount: 8450,
    bestSeason: ['Spring', 'Summer'],
    category: ['Beach', 'Nature', 'Spiritual'],
    budgetTier: 'Mid-range',
    activities: ['Temple visits', 'Rice terrace trekking', 'Surfing', 'Cooking class', 'Yoga retreat'],
    climate: 'Tropical', currency: 'IDR', language: 'Balinese', timezone: 'WITA',
    popularWith: ['Couples', 'Solo travellers', 'Wellness seekers']
  },
  {
    _id: 'd3', name: 'Santorini', slug: 'santorini', country: 'Greece', state: 'Cyclades', city: 'Oia',
    coords: { lat: 36.4618, lng: 25.3753 },
    images: [
      'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=800',
      'https://images.unsplash.com/photo-1548545673-cb1986fd5b4d?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
    tagline: 'Sunsets That Stop Time',
    description: 'Whitewashed buildings cascading down volcanic cliffs into the azure Aegean. Santorini is synonymous with romance and luxury.',
    rating: 4.9, reviewCount: 6120,
    bestSeason: ['Spring', 'Summer', 'Autumn'],
    category: ['Island', 'Beach', 'City'],
    budgetTier: 'Luxury',
    activities: ['Sunset at Oia', 'Wine tasting', 'Boat tours', 'Volcano hike', 'Beach clubs'],
    climate: 'Mediterranean', currency: 'EUR', language: 'Greek', timezone: 'EET',
    popularWith: ['Couples', 'Honeymooners', 'Foodies']
  },
  {
    _id: 'd4', name: 'Kyoto', slug: 'kyoto', country: 'Japan', state: 'Kyoto Prefecture', city: 'Kyoto',
    coords: { lat: 35.0116, lng: 135.7681 },
    images: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=800',
      'https://images.unsplash.com/photo-1524413840807-0c3cb6fa808d?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    tagline: 'Where Ancient Japan Lives On',
    description: 'Thousands of bamboo groves, Zen rock gardens, golden pavilions, and geisha districts — Kyoto is Japan\'s cultural soul.',
    rating: 4.8, reviewCount: 7890,
    bestSeason: ['Spring', 'Autumn'],
    category: ['Heritage', 'City', 'Spiritual'],
    budgetTier: 'Mid-range',
    activities: ['Arashiyama bamboo', 'Tea ceremony', 'Fushimi Inari hike', 'Gion evening walk', 'Philosopher\'s Path'],
    climate: 'Humid subtropical', currency: 'JPY', language: 'Japanese', timezone: 'JST',
    popularWith: ['Culture lovers', 'Photographers', 'Solo travellers']
  },
  {
    _id: 'd5', name: 'Machu Picchu', slug: 'machu-picchu', country: 'Peru', state: 'Cusco', city: 'Aguas Calientes',
    coords: { lat: -13.1631, lng: -72.5450 },
    images: [
      'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
      'https://images.unsplash.com/photo-1580619305218-8423a7ef79b4?w=800',
      'https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
    tagline: 'The Lost City of the Incas',
    description: 'Perched 2,430m above sea level, Machu Picchu is an Incan citadel wrapped in clouds and mystery.',
    rating: 4.9, reviewCount: 5430,
    bestSeason: ['Spring', 'Summer', 'Winter'],
    category: ['Heritage', 'Mountain', 'Adventure'],
    budgetTier: 'Mid-range',
    activities: ['Inca Trail trek', 'Sunrise viewpoint', 'Huayna Picchu climb', 'Llama spotting', 'Guided tours'],
    climate: 'Subtropical highland', currency: 'PEN', language: 'Spanish', timezone: 'PET',
    popularWith: ['Adventure seekers', 'History lovers', 'Photographers']
  },
  {
    _id: 'd6', name: 'Maldives', slug: 'maldives', country: 'Maldives', state: 'North Malé Atoll', city: 'Malé',
    coords: { lat: 3.2028, lng: 73.2207 },
    images: [
      'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800',
      'https://images.unsplash.com/photo-1540202404-a2f29016b523?w=800',
      'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800',
    tagline: 'Paradise Beneath & Above the Sea',
    description: 'Turquoise lagoons, overwater villas, and kaleidoscopic coral reefs. The Maldives is pure luxury.',
    rating: 4.9, reviewCount: 4250,
    bestSeason: ['Winter', 'Spring', 'Autumn'],
    category: ['Island', 'Beach', 'Nature'],
    budgetTier: 'Ultra-luxury',
    activities: ['Snorkelling', 'Scuba diving', 'Dolphin cruise', 'Sandbank picnic', 'Spa retreat'],
    climate: 'Tropical monsoon', currency: 'MVR', language: 'Dhivehi', timezone: 'MVT',
    popularWith: ['Honeymoons', 'Luxury travellers', 'Divers']
  },
  {
    _id: 'd7', name: 'Paris', slug: 'paris', country: 'France', state: 'Île-de-France', city: 'Paris',
    coords: { lat: 48.8566, lng: 2.3522 },
    images: [
      'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=800',
      'https://images.unsplash.com/photo-1431274172761-fcdab704d10e?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    tagline: 'The City of Light & Love',
    description: 'Iconic art, haute cuisine, romantic boulevards, and the world\'s most recognised skyline.',
    rating: 4.7, reviewCount: 12800,
    bestSeason: ['Spring', 'Autumn'],
    category: ['City', 'Heritage', 'Beach'],
    budgetTier: 'Luxury',
    activities: ['Eiffel Tower', 'Louvre Museum', 'Montmartre walk', 'Seine cruise', 'Versailles day trip'],
    climate: 'Oceanic', currency: 'EUR', language: 'French', timezone: 'CET',
    popularWith: ['Couples', 'Foodies', 'Art lovers']
  },
  {
    _id: 'd8', name: 'Safari Kenya', slug: 'safari-kenya', country: 'Kenya', state: 'Rift Valley', city: 'Nairobi',
    coords: { lat: -1.2921, lng: 36.8219 },
    images: [
      'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=800',
      'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800',
      'https://images.unsplash.com/photo-1547471080-7cc2caa01a7e?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=800',
    tagline: 'The Great Wildebeest Migration',
    description: 'Witness one of nature\'s greatest spectacles across the Masai Mara — the endless savannah dotted with lions, elephants, and cheetahs.',
    rating: 4.9, reviewCount: 2890,
    bestSeason: ['Summer', 'Autumn'],
    category: ['Nature', 'Adventure'],
    budgetTier: 'Luxury',
    activities: ['Game drives', 'Hot air balloon safari', 'Masai village visit', 'Bird watching', 'Bush walks'],
    climate: 'Semi-arid tropical', currency: 'KES', language: 'Swahili', timezone: 'EAT',
    popularWith: ['Wildlife lovers', 'Photographers', 'Adventure seekers']
  },
  {
    _id: 'd9', name: 'Goa', slug: 'goa', country: 'India', state: 'Goa', city: 'Panaji',
    coords: { lat: 15.2993, lng: 74.1240 },
    images: [
      'https://images.unsplash.com/photo-1588416499018-d8c621da4e3b?w=800',
      'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1588416499018-d8c621da4e3b?w=800',
    tagline: 'Sun, Sand & Spice',
    description: 'India\'s favourite beach escape — where Portuguese cathedrals meet beach shacks, and the sunsets are legendary.',
    rating: 4.5, reviewCount: 9100,
    bestSeason: ['Winter', 'Autumn'],
    category: ['Beach', 'City', 'Heritage'],
    budgetTier: 'Budget',
    activities: ['Beach hopping', 'Water sports', 'Spice plantation tour', 'Old Goa churches', 'Night market'],
    climate: 'Tropical monsoon', currency: 'INR', language: 'Konkani', timezone: 'IST',
    popularWith: ['Beach lovers', 'Backpackers', 'Families']
  },
  {
    _id: 'd10', name: 'New York City', slug: 'new-york-city', country: 'USA', state: 'New York', city: 'New York',
    coords: { lat: 40.7128, lng: -74.0060 },
    images: [
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?w=800',
      'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800',
    tagline: 'The City That Never Sleeps',
    description: 'An electrifying megalopolis of skyscrapers, Broadway shows, world-class museums, and every cuisine on earth.',
    rating: 4.7, reviewCount: 18500,
    bestSeason: ['Spring', 'Autumn'],
    category: ['City', 'Heritage'],
    budgetTier: 'Luxury',
    activities: ['Central Park', 'Times Square', 'Met Museum', 'Broadway show', 'Brooklyn Bridge walk'],
    climate: 'Humid subtropical', currency: 'USD', language: 'English', timezone: 'EST',
    popularWith: ['City lovers', 'Foodies', 'Art lovers']
  },
  {
    _id: 'd11', name: 'Kerala Backwaters', slug: 'kerala-backwaters', country: 'India', state: 'Kerala', city: 'Alleppey',
    coords: { lat: 9.4981, lng: 76.3388 },
    images: [
      'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800',
      'https://images.unsplash.com/photo-1594322436404-5a0526db4d13?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
    tagline: 'God\'s Own Country',
    description: 'Float through a labyrinth of emerald waterways on a houseboat, surrounded by coconut palms and rice paddies.',
    rating: 4.7, reviewCount: 4300,
    bestSeason: ['Winter', 'Autumn'],
    category: ['Nature', 'Spiritual', 'Beach'],
    budgetTier: 'Mid-range',
    activities: ['Houseboat cruise', 'Ayurvedic spa', 'Tea plantation tour', 'Kathakali dance', 'Elephant sanctuary'],
    climate: 'Tropical monsoon', currency: 'INR', language: 'Malayalam', timezone: 'IST',
    popularWith: ['Wellness seekers', 'Couples', 'Nature lovers']
  },
  {
    _id: 'd12', name: 'Patagonia', slug: 'patagonia', country: 'Argentina', state: 'Santa Cruz', city: 'El Calafate',
    coords: { lat: -50.3402, lng: -72.2648 },
    images: [
      'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800',
      'https://images.unsplash.com/photo-1548448289-b0d91b7e9f9a?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800',
    tagline: 'End of the World Adventures',
    description: 'Glaciers, jagged peaks, and boundless wilderness at the southern tip of South America.',
    rating: 4.8, reviewCount: 1820,
    bestSeason: ['Spring', 'Summer'],
    category: ['Mountain', 'Adventure', 'Nature'],
    budgetTier: 'Luxury',
    activities: ['Perito Moreno glacier walk', 'Torres del Paine trek', 'Kayaking', 'Horseback riding', 'Wildlife spotting'],
    climate: 'Cold desert & tundra', currency: 'ARS', language: 'Spanish', timezone: 'ART',
    popularWith: ['Adventure seekers', 'Trekkers', 'Photographers']
  },
  {
    _id: 'd13', name: 'Morocco', slug: 'morocco', country: 'Morocco', state: 'Fès-Meknès', city: 'Fez',
    coords: { lat: 34.0209, lng: -5.0000 },
    images: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
      'https://images.unsplash.com/photo-1548013146-72479768bada?w=800',
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?w=800',
    tagline: 'A Sensory Souk Adventure',
    description: 'Labyrinthine medinas, blue cities, Saharan dunes, and the intoxicating aroma of spices.',
    rating: 4.6, reviewCount: 5670,
    bestSeason: ['Spring', 'Autumn'],
    category: ['Heritage', 'Desert', 'City'],
    budgetTier: 'Budget',
    activities: ['Fez medina walk', 'Sahara camel trek', 'Hammam visit', 'Cooking class', 'Argan oil co-op'],
    climate: 'Mediterranean & semi-arid', currency: 'MAD', language: 'Arabic', timezone: 'WET',
    popularWith: ['Culture lovers', 'Backpackers', 'Foodies']
  },
  {
    _id: 'd14', name: 'Amalfi Coast', slug: 'amalfi-coast', country: 'Italy', state: 'Campania', city: 'Positano',
    coords: { lat: 40.6280, lng: 14.4853 },
    images: [
      'https://images.unsplash.com/photo-1583418007992-a8e33a92e7ed?w=800',
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=800',
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1583418007992-a8e33a92e7ed?w=800',
    tagline: 'Cliffs, Limoncello & La Dolce Vita',
    description: 'Colourful cliffside villages tumbling into the sea, glistening lemon groves, and the finest seafood in Italy.',
    rating: 4.8, reviewCount: 3450,
    bestSeason: ['Spring', 'Summer', 'Autumn'],
    category: ['Beach', 'Heritage', 'City'],
    budgetTier: 'Luxury',
    activities: ['Boat tours', 'Path of the Gods hike', 'Limoncello tasting', 'Pompeii day trip', 'Cooking class'],
    climate: 'Mediterranean', currency: 'EUR', language: 'Italian', timezone: 'CET',
    popularWith: ['Couples', 'Foodies', 'Luxury travellers']
  },
  {
    _id: 'd15', name: 'Iceland', slug: 'iceland', country: 'Iceland', state: 'Capital Region', city: 'Reykjavik',
    coords: { lat: 64.1355, lng: -21.8954 },
    images: [
      'https://images.unsplash.com/photo-1504233529578-6d46baba6d34?w=800',
      'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800',
      'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1504233529578-6d46baba6d34?w=800',
    tagline: 'Land of Fire & Ice',
    description: 'Northern lights dancing over black sand beaches, geysers, waterfalls, and volcanic landscapes.',
    rating: 4.8, reviewCount: 4120,
    bestSeason: ['Winter', 'Summer'],
    category: ['Nature', 'Adventure', 'Mountain'],
    budgetTier: 'Luxury',
    activities: ['Northern Lights tour', 'Golden Circle', 'Blue Lagoon', 'Glacier hike', 'Whale watching'],
    climate: 'Subarctic', currency: 'ISK', language: 'Icelandic', timezone: 'GMT',
    popularWith: ['Adventure seekers', 'Photographers', 'Nature lovers']
  },
  {
    _id: 'd16', name: 'Himachal Pradesh', slug: 'himachal-pradesh', country: 'India', state: 'Himachal Pradesh', city: 'Manali',
    coords: { lat: 32.2396, lng: 77.1887 },
    images: [
      'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800',
      'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=800',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800',
    tagline: 'Snow Peaks & Mountain Magic',
    description: 'Apple orchids, snow-capped Himalayas, ancient monasteries, and adrenaline-fuelled adventures.',
    rating: 4.6, reviewCount: 6800,
    bestSeason: ['Spring', 'Summer', 'Autumn'],
    category: ['Mountain', 'Adventure', 'Spiritual'],
    budgetTier: 'Budget',
    activities: ['Rohtang Pass', 'Solang Valley', 'Paragliding', 'River rafting', 'Hadimba Temple'],
    climate: 'Alpine & temperate', currency: 'INR', language: 'Hindi', timezone: 'IST',
    popularWith: ['Adventure seekers', 'Budget travellers', 'Families']
  },
  {
    _id: 'd17', name: 'Tuscany', slug: 'tuscany', country: 'Italy', state: 'Tuscany', city: 'Florence',
    coords: { lat: 43.7696, lng: 11.2558 },
    images: [
      'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800',
      'https://images.unsplash.com/photo-1534445867742-43195f401b6c?w=800',
      'https://images.unsplash.com/photo-1498307833015-e7b400441eb8?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800',
    tagline: 'Rolling Hills & Renaissance Splendour',
    description: 'Vine-clad hills, medieval hilltop towns, world-class Renaissance art, and the finest wine in Italy.',
    rating: 4.7, reviewCount: 5200,
    bestSeason: ['Spring', 'Summer', 'Autumn'],
    category: ['Heritage', 'City', 'Nature'],
    budgetTier: 'Mid-range',
    activities: ['Uffizi Gallery', 'Chianti wine tasting', 'Siena explore', 'Tuscan cooking class', 'Vespa tour'],
    climate: 'Mediterranean', currency: 'EUR', language: 'Italian', timezone: 'CET',
    popularWith: ['Art lovers', 'Foodies', 'Couples']
  },
  {
    _id: 'd18', name: 'Petra', slug: 'petra', country: 'Jordan', state: 'Maʿan', city: 'Wadi Musa',
    coords: { lat: 30.3285, lng: 35.4444 },
    images: [
      'https://images.unsplash.com/photo-1579606032821-4945b2f1b7f7?w=800',
      'https://images.unsplash.com/photo-1548787057-36e32f35c2fc?w=800',
      'https://images.unsplash.com/photo-1537535206891-c9a36e1add9c?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1579606032821-4945b2f1b7f7?w=800',
    tagline: 'The Rose-Red City Half as Old as Time',
    description: 'A UNESCO World Heritage rock-carved city of the Nabataeans, hidden in a gorge of rose-red sandstone.',
    rating: 4.9, reviewCount: 4780,
    bestSeason: ['Spring', 'Autumn'],
    category: ['Heritage', 'Desert', 'Adventure'],
    budgetTier: 'Mid-range',
    activities: ['Siq walk', 'Treasury visit', 'Monastery hike', 'By Night tour', 'Wadi Rum day trip'],
    climate: 'Desert', currency: 'JOD', language: 'Arabic', timezone: 'AST',
    popularWith: ['History lovers', 'Photographers', 'Adventure seekers']
  },
  {
    _id: 'd19', name: 'Queenstown', slug: 'queenstown', country: 'New Zealand', state: 'Otago', city: 'Queenstown',
    coords: { lat: -45.0312, lng: 168.6626 },
    images: [
      'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
      'https://images.unsplash.com/photo-1507041957456-9c397ce39c97?w=800',
      'https://images.unsplash.com/photo-1559628233-100c798642d5?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=800',
    tagline: 'The Adventure Capital of the World',
    description: 'Bungy jumping, skydiving, jet-boating, skiing — all set against the impossibly beautiful backdrop of Lake Wakatipu.',
    rating: 4.8, reviewCount: 3900,
    bestSeason: ['Spring', 'Summer', 'Winter'],
    category: ['Mountain', 'Adventure', 'Nature'],
    budgetTier: 'Luxury',
    activities: ['Bungy jump', 'Skydiving', 'Jet boat', 'Milford Sound cruise', 'Skyline gondola'],
    climate: 'Oceanic', currency: 'NZD', language: 'English', timezone: 'NZST',
    popularWith: ['Adventure seekers', 'Ski lovers', 'Young travellers']
  },
  {
    _id: 'd20', name: 'Varanasi', slug: 'varanasi', country: 'India', state: 'Uttar Pradesh', city: 'Varanasi',
    coords: { lat: 25.3176, lng: 82.9739 },
    images: [
      'https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=800',
      'https://images.unsplash.com/photo-1591134479695-c9c65cf0c9e5?w=800',
      'https://images.unsplash.com/photo-1583248369069-9d91f1640fe6?w=800'
    ],
    coverImage: 'https://images.unsplash.com/photo-1561361058-c24cecae35ca?w=800',
    tagline: 'The Eternal City on the Ganges',
    description: 'One of the world\'s oldest living cities. Where ancient rituals, ghats, and the sacred Ganges meet in a spectacle of life and death.',
    rating: 4.6, reviewCount: 5200,
    bestSeason: ['Winter', 'Autumn'],
    category: ['Spiritual', 'Heritage', 'City'],
    budgetTier: 'Budget',
    activities: ['Ganga Aarti', 'Ghats boat ride', 'Sunrise yoga', 'Old city walk', 'Sarnath day trip'],
    climate: 'Semi-arid', currency: 'INR', language: 'Hindi', timezone: 'IST',
    popularWith: ['Spiritual seekers', 'Photographers', 'Backpackers']
  }
]

export const getDestinationById = (id: string) => destinations.find(d => d._id === id)
export const getDestinationBySlug = (slug: string) => destinations.find(d => d.slug === slug)
export const getFeaturedDestinations = () => destinations.slice(0, 8)
export const getHiddenGems = () => destinations.filter(d => d.reviewCount < 3000 && d.rating >= 4.7)

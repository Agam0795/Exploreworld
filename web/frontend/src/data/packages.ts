import type { TravelPackage, WeatherData } from '../types'

export const packages: TravelPackage[] = [
  {
    _id: 'p1', title: 'Royal Rajasthan Circuit', destination: 'Rajasthan', country: 'India',
    coverImage: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800',
    duration: '7 Days / 6 Nights', price: 45000, currency: 'INR', oldPrice: 58000,
    includes: ['5-star hotels', 'All meals', 'Private transport', 'Expert guide', 'Fort entry fees'],
    rating: 4.8, reviewCount: 342, tag: 'Bestseller', maxGroupSize: 12, departureCity: 'Delhi'
  },
  {
    _id: 'p2', title: 'Bali Bliss Escape', destination: 'Bali', country: 'Indonesia',
    coverImage: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800',
    duration: '5 Days / 4 Nights', price: 85000, currency: 'INR', oldPrice: 105000,
    includes: ['Vila accommodation', 'Daily breakfast', 'Temple tours', 'Cooking class', 'Airport transfer'],
    rating: 4.9, reviewCount: 218, tag: 'Bestseller', maxGroupSize: 8, departureCity: 'Mumbai'
  },
  {
    _id: 'p3', title: 'Santorini Sunsets & Cyclades', destination: 'Santorini', country: 'Greece',
    coverImage: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800',
    duration: '6 Days / 5 Nights', price: 185000, currency: 'INR',
    includes: ['Cave hotel (cave suite)', 'Daily breakfast', 'Catamaran cruise', 'Wine tasting', 'Private transfers'],
    rating: 4.8, reviewCount: 156, tag: 'Limited', maxGroupSize: 6, departureCity: 'Delhi'
  },
  {
    _id: 'p4', title: 'Japan Cherry Blossom Trail', destination: 'Kyoto & Tokyo', country: 'Japan',
    coverImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800',
    duration: '10 Days / 9 Nights', price: 220000, currency: 'INR',
    includes: ['4-star ryokan & hotels', 'JR Pass', 'Breakfast daily', 'Tea ceremony', 'Expert guide'],
    rating: 4.9, reviewCount: 287, tag: 'New', maxGroupSize: 10, departureCity: 'Delhi'
  },
  {
    _id: 'p5', title: 'Maldives Overwater Luxury', destination: 'Maldives', country: 'Maldives',
    coverImage: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800',
    duration: '4 Days / 3 Nights', price: 250000, currency: 'INR',
    includes: ['Overwater villa', 'All meals (full board)', 'Snorkelling trip', 'Dolphin cruise', 'Seaplane transfer'],
    rating: 4.9, reviewCount: 198, tag: 'Limited', maxGroupSize: 4, departureCity: 'Mumbai'
  },
  {
    _id: 'p6', title: 'Kerala Houseboat & Ayurveda', destination: 'Kerala', country: 'India',
    coverImage: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=800',
    duration: '5 Days / 4 Nights', price: 32000, currency: 'INR', oldPrice: 42000,
    includes: ['Houseboat (2 nights)', 'Ayurvedic resort (2 nights)', 'All meals', 'Kathakali show', 'Ayurvedic massage'],
    rating: 4.7, reviewCount: 423, tag: 'Bestseller', maxGroupSize: 14, departureCity: 'Bangalore'
  },
  {
    _id: 'p7', title: 'Paris & Amalfi Luxury Escape', destination: 'Paris + Amalfi', country: 'France/Italy',
    coverImage: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800',
    duration: '9 Days / 8 Nights', price: 380000, currency: 'INR',
    includes: ['5-star hotels', 'Business class flights', 'All breakfasts & 3 dinners', 'Private yacht day', 'Michelin restaurant dinner'],
    rating: 4.9, reviewCount: 89, tag: 'New', maxGroupSize: 6, departureCity: 'Delhi'
  },
  {
    _id: 'p8', title: 'Machu Picchu & Amazon', destination: 'Peru', country: 'Peru',
    coverImage: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=800',
    duration: '8 Days / 7 Nights', price: 168000, currency: 'INR',
    includes: ['4-star hotels', 'Inca Trail permit', 'All guided tours', 'Amazon jungle lodge', 'International flights'],
    rating: 4.8, reviewCount: 134, tag: 'Budget', maxGroupSize: 12, departureCity: 'Delhi'
  },
  {
    _id: 'p9', title: 'Iceland Northern Lights Hunt', destination: 'Iceland', country: 'Iceland',
    coverImage: 'https://images.unsplash.com/photo-1504233529578-6d46baba6d34?w=800',
    duration: '5 Days / 4 Nights', price: 145000, currency: 'INR',
    includes: ['Aurora hotel', 'Northern Lights tour', 'Golden Circle', 'Blue Lagoon', 'Breakfasts'],
    rating: 4.7, reviewCount: 201, tag: 'Limited', maxGroupSize: 8, departureCity: 'Delhi'
  },
  {
    _id: 'p10', title: 'Goa Beach & Heritage Short Break', destination: 'Goa', country: 'India',
    coverImage: 'https://images.unsplash.com/photo-1588416499018-d8c621da4e3b?w=800',
    duration: '3 Days / 2 Nights', price: 12000, currency: 'INR', oldPrice: 15000,
    includes: ['3-star beach resort', 'Daily breakfast', 'Water sports session', 'Old Goa heritage tour'],
    rating: 4.5, reviewCount: 712, tag: 'Budget', maxGroupSize: 20, departureCity: 'Mumbai'
  }
]

// Mock weather data
export const weatherData: Record<string, WeatherData> = {
  'Jaipur': { city: 'Jaipur', country: 'India', temp: 28, feelsLike: 30, condition: 'Sunny', icon: '☀️', humidity: 32, windSpeed: 14, forecast: [{ day: 'Tomorrow', icon: '⛅', high: 30, low: 18, condition: 'Partly Cloudy' }, { day: 'Thu', icon: '☀️', high: 32, low: 20, condition: 'Sunny' }, { day: 'Fri', icon: '🌥️', high: 27, low: 17, condition: 'Cloudy' }] },
  'Bali': { city: 'Bali', country: 'Indonesia', temp: 29, feelsLike: 34, condition: 'Tropical', icon: '🌤️', humidity: 78, windSpeed: 12, forecast: [{ day: 'Tomorrow', icon: '🌦️', high: 30, low: 23, condition: 'Light Rain' }, { day: 'Thu', icon: '🌤️', high: 31, low: 24, condition: 'Partly Cloudy' }, { day: 'Fri', icon: '☀️', high: 32, low: 24, condition: 'Sunny' }] },
  'Paris': { city: 'Paris', country: 'France', temp: 12, feelsLike: 10, condition: 'Cloudy', icon: '🌥️', humidity: 68, windSpeed: 18, forecast: [{ day: 'Tomorrow', icon: '🌧️', high: 11, low: 6, condition: 'Rainy' }, { day: 'Thu', icon: '🌤️', high: 14, low: 7, condition: 'Partly Sunny' }, { day: 'Fri', icon: '☀️', high: 16, low: 8, condition: 'Sunny' }] },
  'Kyoto': { city: 'Kyoto', country: 'Japan', temp: 18, feelsLike: 17, condition: 'Pleasant', icon: '🌸', humidity: 55, windSpeed: 8, forecast: [{ day: 'Tomorrow', icon: '🌸', high: 20, low: 11, condition: 'Spring Blooms' }, { day: 'Thu', icon: '🌤️', high: 22, low: 12, condition: 'Partly Cloudy' }, { day: 'Fri', icon: '🌧️', high: 17, low: 10, condition: 'Light Rain' }] },
  'Maldives': { city: 'Malé', country: 'Maldives', temp: 31, feelsLike: 36, condition: 'Hot & Sunny', icon: '☀️', humidity: 82, windSpeed: 15, forecast: [{ day: 'Tomorrow', icon: '☀️', high: 32, low: 27, condition: 'Sunny' }, { day: 'Thu', icon: '🌤️', high: 31, low: 27, condition: 'Partly Cloudy' }, { day: 'Fri', icon: '⛈️', high: 29, low: 26, condition: 'Thunderstorm' }] },
  'Goa': { city: 'Panaji', country: 'India', temp: 32, feelsLike: 36, condition: 'Hot & Humid', icon: '🌞', humidity: 72, windSpeed: 20, forecast: [{ day: 'Tomorrow', icon: '🌤️', high: 33, low: 24, condition: 'Mostly Sunny' }, { day: 'Thu', icon: '⛅', high: 31, low: 23, condition: 'Partly Cloudy' }, { day: 'Fri', icon: '🌦️', high: 29, low: 22, condition: 'Brief Shower' }] },
  'London': { city: 'London', country: 'UK', temp: 8, feelsLike: 5, condition: 'Drizzle', icon: '🌧️', humidity: 80, windSpeed: 22, forecast: [{ day: 'Tomorrow', icon: '🌥️', high: 10, low: 4, condition: 'Overcast' }, { day: 'Thu', icon: '🌤️', high: 12, low: 5, condition: 'Partly Sunny' }, { day: 'Fri', icon: '🌧️', high: 9, low: 3, condition: 'Rainy' }] },
  'New York': { city: 'New York', country: 'USA', temp: 15, feelsLike: 13, condition: 'Breezy', icon: '🌬️', humidity: 58, windSpeed: 28, forecast: [{ day: 'Tomorrow', icon: '☀️', high: 18, low: 9, condition: 'Sunny' }, { day: 'Thu', icon: '⛅', high: 16, low: 8, condition: 'Partly Cloudy' }, { day: 'Fri', icon: '🌧️', high: 12, low: 7, condition: 'Rain' }] }
}

// Mock currency exchange rates (base: USD)
export const exchangeRates: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, JPY: 149.5,
  AUD: 1.52, CAD: 1.36, CHF: 0.89, SGD: 1.34, AED: 3.67,
  THB: 35.5, MYR: 4.72, IDR: 15650, MAD: 10.1, KES: 129.5
}

export const cities = ['Jaipur', 'Bali', 'Paris', 'Kyoto', 'Maldives', 'Goa', 'London', 'New York', 'Tokyo', 'Dubai', 'Singapore', 'Bangkok']

export const emergencyContacts: Record<string, { police: string; ambulance: string; fire: string; touristHelpline?: string }> = {
  India: { police: '112', ambulance: '108', fire: '101', touristHelpline: '1800-11-1363' },
  France: { police: '17', ambulance: '15', fire: '18', touristHelpline: '+33-8-92-68-30-00' },
  Japan: { police: '110', ambulance: '119', fire: '119' },
  Indonesia: { police: '110', ambulance: '118', fire: '113', touristHelpline: '+62-21-526-4090' },
  Greece: { police: '100', ambulance: '166', fire: '199', touristHelpline: '1571' },
  USA: { police: '911', ambulance: '911', fire: '911' },
  UK: { police: '999', ambulance: '999', fire: '999' },
  Italy: { police: '113', ambulance: '118', fire: '115' },
  UAE: { police: '999', ambulance: '998', fire: '997', touristHelpline: '800-4 (Department of Tourism)' },
  Australia: { police: '000', ambulance: '000', fire: '000' },
  Maldives: { police: '119', ambulance: '102', fire: '118' },
  Morocco: { police: '19', ambulance: '15', fire: '15' },
  Jordan: { police: '191', ambulance: '911', fire: '193' },
  Peru: { police: '105', ambulance: '117', fire: '116' },
  Kenya: { police: '999', ambulance: '999', fire: '999' }
}

export const visaRequirements: Record<string, Record<string, { type: string; requirements: string[]; processingTime: string; fee: string }>> = {
  India: {
    USA: { type: 'e-Visa', requirements: ['Valid US passport (6+ months)', 'Return ticket', 'Proof of accommodation', 'USD 25 fee'], processingTime: '3-5 business days', fee: 'USD 25' },
    UK: { type: 'e-Visa', requirements: ['Valid UK passport', 'Return ticket', 'Bank statement', 'USD 25 fee'], processingTime: '3-5 business days', fee: 'USD 25' },
    EU: { type: 'e-Visa', requirements: ['Valid EU passport', 'Return ticket', 'Accommodation proof'], processingTime: '3-5 business days', fee: 'EUR 22' },
    Japan: { type: 'Visa on Arrival / e-Visa', requirements: ['Japanese passport', 'Return ticket'], processingTime: 'On arrival', fee: 'Free' },
    Australia: { type: 'e-Visa', requirements: ['Australian passport', 'Return ticket', 'Sufficient funds', 'AUD 20'], processingTime: '3-5 business days', fee: 'AUD 20' }
  },
  France: {
    USA: { type: 'Visa-free (Schengen)', requirements: ['Valid US passport (3+ months beyond stay)', 'Proof of accommodation', 'Return ticket', 'Travel insurance'], processingTime: 'Instant (passport control)', fee: 'Free' },
    India: { type: 'Schengen Visa', requirements: ['Indian passport', 'Bank statements (3 months)', 'Employment proof', 'Travel insurance (€30k cover)', 'EUR 80 fee'], processingTime: '15 business days', fee: 'EUR 80' }
  },
  Japan: {
    India: { type: 'Tourist Visa', requirements: ['Indian passport', 'Bank statements', 'Employment letter', 'Itinerary', 'Free'], processingTime: '5-7 business days', fee: 'Free' },
    USA: { type: 'Visa-free', requirements: ['Valid US passport'], processingTime: 'Instant', fee: 'Free' }
  }
}

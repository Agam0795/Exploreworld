import type { Transport } from '../types'

export const transports: Transport[] = [
  {
    _id: 't1', type: 'flight', operator: 'IndiGo', operatorLogo: '✈️',
    from: 'Delhi (DEL)', fromCode: 'DEL', to: 'Jaipur (JAI)', toCode: 'JAI',
    departureTime: '06:30', arrivalTime: '07:35', duration: '1h 5m',
    price: 3200, currency: 'INR', seatsAvailable: 48, stops: 0, class: 'Economy'
  },
  {
    _id: 't2', type: 'flight', operator: 'Air India', operatorLogo: '✈️',
    from: 'Mumbai (BOM)', fromCode: 'BOM', to: 'Bali (DPS)', toCode: 'DPS',
    departureTime: '23:55', arrivalTime: '09:30+1', duration: '9h 35m',
    price: 28500, currency: 'INR', seatsAvailable: 12, stops: 1, stopDetails: ['Singapore (1h 30m)'], class: 'Economy'
  },
  {
    _id: 't3', type: 'flight', operator: 'Emirates', operatorLogo: '✈️',
    from: 'Delhi (DEL)', fromCode: 'DEL', to: 'Paris (CDG)', toCode: 'CDG',
    departureTime: '03:10', arrivalTime: '08:25', duration: '9h 15m',
    price: 68000, currency: 'INR', seatsAvailable: 24, stops: 0,
    amenities: ['Inflight meals', 'USB charging', 'Entertainment system'], class: 'Economy'
  },
  {
    _id: 't4', type: 'train', operator: 'Indian Railways – Shatabdi Express',
    from: 'Delhi Cantt', to: 'Jaipur Junction',
    departureTime: '06:10', arrivalTime: '10:45', duration: '4h 35m',
    price: 755, currency: 'INR', seatsAvailable: 120, totalSeats: 240, stops: 2,
    stopDetails: ['Gurgaon', 'Alwar'], amenities: ['Pantry car', 'AC Chair Car', 'WiFi'], class: 'CC'
  },
  {
    _id: 't5', type: 'train', operator: 'Indian Railways – Vande Bharat',
    from: 'Mumbai CST', to: 'Pune',
    departureTime: '08:00', arrivalTime: '11:00', duration: '3h 0m',
    price: 960, currency: 'INR', seatsAvailable: 80, totalSeats: 200, stops: 1,
    stopDetails: ['Lonavala'], amenities: ['AC', 'WiFi', 'Meals included', 'Charging points'], class: 'Chair Car'
  },
  {
    _id: 't6', type: 'bus', operator: 'RedBus – Volvo AC Sleeper',
    from: 'Bangalore', to: 'Goa',
    departureTime: '21:00', arrivalTime: '09:30', duration: '12h 30m',
    price: 1450, currency: 'INR', seatsAvailable: 16, totalSeats: 36, stops: 2,
    stopDetails: ['Hubli', 'Dharwad'], amenities: ['Blanket & pillow', 'USB charging', 'GPS tracking'], class: 'Sleeper'
  },
  {
    _id: 't7', type: 'bus', operator: 'MSRTC – Shivshahi',
    from: 'Pune', to: 'Mumbai',
    departureTime: '07:30', arrivalTime: '11:00', duration: '3h 30m',
    price: 250, currency: 'INR', seatsAvailable: 35, totalSeats: 52, stops: 0,
    amenities: ['AC', 'Comfortable seats'], class: 'AC'
  },
  {
    _id: 't8', type: 'cab', operator: 'Ola Prime SUV',
    from: 'Jaipur Airport', to: 'Hawa Mahal',
    departureTime: 'On demand', arrivalTime: '~35 min', duration: '35 min',
    price: 680, currency: 'INR', seatsAvailable: 4, stops: 0,
    amenities: ['AC', 'GPS tracked', 'Rated driver'], class: 'SUV'
  },
  {
    _id: 't9', type: 'rental', operator: 'Zoomcar – Toyota Innova',
    from: 'Manali', to: 'Leh (self drive)',
    departureTime: 'Flexible', arrivalTime: 'Flexible', duration: '2-3 days',
    price: 8500, currency: 'INR', seatsAvailable: 7, stops: 0,
    amenities: ['Insurance included', 'GPS', 'Unlimited km', '24/7 support'], class: 'SUV MUV',
    rating: 4.4
  },
  {
    _id: 't10', type: 'flight', operator: 'SpiceJet',
    from: 'Delhi (DEL)', fromCode: 'DEL', to: 'Goa (GOI)', toCode: 'GOI',
    departureTime: '10:05', arrivalTime: '12:25', duration: '2h 20m',
    price: 5600, currency: 'INR', seatsAvailable: 32, stops: 0, class: 'Economy'
  },
  {
    _id: 't11', type: 'flight', operator: 'Qatar Airways', operatorLogo: '✈️',
    from: 'London (LHR)', fromCode: 'LHR', to: 'Bali (DPS)', toCode: 'DPS',
    departureTime: '21:30', arrivalTime: '22:15+1', duration: '16h 45m',
    price: 850, currency: 'GBP', seatsAvailable: 8, stops: 1, stopDetails: ['Doha (2h 0m)'],
    amenities: ['Award-winning service', 'Entertainment', 'Meals', 'Lounge access'], class: 'Economy',
    rating: 4.7
  },
  {
    _id: 't12', type: 'train', operator: 'Eurostar',
    from: 'London St Pancras', to: 'Paris Gare du Nord',
    departureTime: '09:31', arrivalTime: '13:05', duration: '2h 34m',
    price: 195, currency: 'GBP', seatsAvailable: 50, stops: 0,
    amenities: ['WiFi', 'Restaurant car', 'Standard Premier service available'], class: 'Standard'
  }
]

export const getTransportById = (id: string) => transports.find(t => t._id === id)
export const searchTransport = (from: string, to: string, type?: string) =>
  transports.filter(t =>
    t.from.toLowerCase().includes(from.toLowerCase()) &&
    t.to.toLowerCase().includes(to.toLowerCase()) &&
    (!type || t.type === type)
  )

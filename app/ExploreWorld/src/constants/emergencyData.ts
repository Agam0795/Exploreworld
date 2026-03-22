// Offline emergency data — available without internet connection.

export interface EmergencyContact {
  country: string;
  countryCode: string;
  police: string;
  ambulance: string;
  fireBrigade: string;
  coastGuard?: string;
  touristHelpline?: string;
}

export interface Embassy {
  country: string;   // user's home country
  inCountry: string; // destination country
  address: string;
  phone: string;
  emergencyPhone: string;
  email: string;
  website: string;
}

export const emergencyContacts: EmergencyContact[] = [
  {
    country: 'India',
    countryCode: 'IN',
    police: '100',
    ambulance: '102',
    fireBrigade: '101',
    coastGuard: '1554',
    touristHelpline: '1363',
  },
  {
    country: 'Thailand',
    countryCode: 'TH',
    police: '191',
    ambulance: '1669',
    fireBrigade: '199',
    touristHelpline: '1155',
  },
  {
    country: 'France',
    countryCode: 'FR',
    police: '17',
    ambulance: '15',
    fireBrigade: '18',
    touristHelpline: '3975',
  },
  {
    country: 'United States',
    countryCode: 'US',
    police: '911',
    ambulance: '911',
    fireBrigade: '911',
  },
  {
    country: 'United Kingdom',
    countryCode: 'GB',
    police: '999',
    ambulance: '999',
    fireBrigade: '999',
    touristHelpline: '101',
  },
  {
    country: 'Japan',
    countryCode: 'JP',
    police: '110',
    ambulance: '119',
    fireBrigade: '119',
    touristHelpline: '+81-3-3501-0110',
  },
  {
    country: 'Australia',
    countryCode: 'AU',
    police: '000',
    ambulance: '000',
    fireBrigade: '000',
    touristHelpline: '131 444',
  },
];

export const embassies: Embassy[] = [
  {
    country: 'India',
    inCountry: 'Thailand',
    address: '46 Prasarnmit, Sukhumvit 23, Bangkok 10110',
    phone: '+66-2-258-0300',
    emergencyPhone: '+66-81-846-4400',
    email: 'hoc.bangkok@mea.gov.in',
    website: 'https://www.indembassybangkok.gov.in',
  },
  {
    country: 'India',
    inCountry: 'France',
    address: '15 rue Alfred Dehodencq, 75016 Paris',
    phone: '+33-1-4050-7070',
    emergencyPhone: '+33-6-25-69-40-14',
    email: 'amb.paris@mea.gov.in',
    website: 'https://www.indemb-france.org',
  },
  {
    country: 'India',
    inCountry: 'United States',
    address: '2107 Massachusetts Ave NW, Washington DC 20008',
    phone: '+1-202-939-7000',
    emergencyPhone: '+1-202-939-9899',
    email: 'cons1.washington@mea.gov.in',
    website: 'https://www.indianembassyusa.gov.in',
  },
  {
    country: 'India',
    inCountry: 'United Kingdom',
    address: 'India House, Aldwych, London WC2B 4NA',
    phone: '+44-207-836-8484',
    emergencyPhone: '+44-207-836-8484',
    email: 'phc.london@mea.gov.in',
    website: 'https://www.hcilondon.gov.in',
  },
];

export const nearbyHospitals = [
  { id: 'hosp-1', name: 'Apollo Hospital', city: 'Agra', phone: '+91-0562-2600-100', latitude: 27.1895, longitude: 78.0070 },
  { id: 'hosp-2', name: 'Fortis Hospital', city: 'Jaipur', phone: '+91-0141-254-0000', latitude: 26.9180, longitude: 75.7850 },
  { id: 'hosp-3', name: 'Manipal Hospital', city: 'Goa', phone: '+91-0832-249-8800', latitude: 15.4990, longitude: 73.8278 },
];

export interface Hospital {
  id: string;
  name: string;
  address: string;
  distance?: string;
  phone?: string;
}

export const hospitals: Hospital[] = [
  { id: 'hosp-1', name: 'Apollo Hospital Agra', address: 'Sanjay Place, MG Road, Agra', distance: '2.1', phone: '+91-0562-2600-100' },
  { id: 'hosp-2', name: 'S.N. Medical College Hospital', address: 'Agra Road, Agra', distance: '3.5', phone: '+91-562-246-0105' },
  { id: 'hosp-3', name: 'Pushpanjali Crosslay Hospital', address: '63 Sector 2, Mathura Road, Agra', distance: '4.8', phone: '+91-562-2527-700' },
];

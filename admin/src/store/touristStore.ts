import { create } from 'zustand';
import type { TouristMarker } from '@/types';
import { randomBetween } from '@/lib/utils';
import { connectSocket, disconnectSocket } from '@/lib/socket';

// -- Seed 50 initial tourist markers scattered worldwide ---------------------

function seedMarkers(): TouristMarker[] {
  const cities = [
    { city: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522 },
    { city: 'New York', country: 'USA', lat: 40.7128, lng: -74.006 },
    { city: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503 },
    { city: 'Rome', country: 'Italy', lat: 41.9028, lng: 12.4964 },
    { city: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708 },
    { city: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093 },
    { city: 'London', country: 'UK', lat: 51.5074, lng: -0.1278 },
    { city: 'Mumbai', country: 'India', lat: 19.076, lng: 72.8777 },
    { city: 'Barcelona', country: 'Spain', lat: 41.3851, lng: 2.1734 },
    { city: 'Bangkok', country: 'Thailand', lat: 13.7563, lng: 100.5018 },
  ];
  const versions = ['3.1.0', '3.0.8', '2.9.5', '3.1.1'];
  const userTypes: TouristMarker['userType'][] = ['tourist', 'premium', 'guide'];

  return Array.from({ length: 50 }, (_, i) => {
    const base = cities[i % cities.length];
    const latOffset = (Math.random() - 0.5) * 1.5;
    const lngOffset = (Math.random() - 0.5) * 1.5;
    const lat = base.lat + latOffset;
    const lng = base.lng + lngOffset;
    const steps = randomBetween(2, 8);
    const journeyPath: [number, number][] = Array.from({ length: steps }, (_, s) => [
      lat - (steps - s) * 0.02 + (Math.random() - 0.5) * 0.01,
      lng - (steps - s) * 0.02 + (Math.random() - 0.5) * 0.01,
    ]);
    journeyPath.push([lat, lng]);
    return {
      id: `tourist-${i + 1}`,
      lat,
      lng,
      userId: `user-${i + 100}`,
      city: base.city,
      country: base.country,
      appVersion: versions[i % versions.length],
      userType: userTypes[i % userTypes.length],
      journeyPath,
    };
  });
}

interface TouristStore {
  markers: TouristMarker[];
  selectedMarkerId: string | null;
  showHeatmap: boolean;
  filterCity: string;
  filterCountry: string;
  filterVersion: string;
  filterUserType: string;
  isLive: boolean;
  sosAlerts: { userId: string; lat: number; lng: number; message?: string; timestamp: string }[];

  setSelectedMarker: (id: string | null) => void;
  toggleHeatmap: () => void;
  setFilter: (key: string, value: string) => void;
  tickMovement: () => void;
  connectLive: () => void;
  disconnectLive: () => void;
  updateMarkerFromSocket: (data: { userId: string; latitude: number; longitude: number; speed?: number; platform?: string }) => void;
  addSosAlert: (alert: { userId: string; lat: number; lng: number; message?: string }) => void;
}

export const useTouristStore = create<TouristStore>((set, get) => ({
  markers: seedMarkers(),
  selectedMarkerId: null,
  showHeatmap: false,
  filterCity: '',
  filterCountry: '',
  filterVersion: '',
  filterUserType: '',
  isLive: false,
  sosAlerts: [],

  setSelectedMarker: (id) => set({ selectedMarkerId: id }),
  toggleHeatmap: () => set(s => ({ showHeatmap: !s.showHeatmap })),
  setFilter: (key, value) => set({ [key]: value } as Partial<TouristStore>),

  tickMovement: () => {
    if (get().isLive) return;
    set(s => ({
      markers: s.markers.map(m => {
        const drift = 0.005;
        const newLat = m.lat + (Math.random() - 0.5) * drift;
        const newLng = m.lng + (Math.random() - 0.5) * drift;
        return {
          ...m,
          lat: newLat,
          lng: newLng,
          journeyPath: [...m.journeyPath.slice(-10), [newLat, newLng]],
        };
      }),
    }));
  },

  connectLive: () => {
    const socket = connectSocket('/tracking');
    set({ isLive: true });

    socket.on('tourist:location', (data: { userId: string; latitude: number; longitude: number; speed?: number; platform?: string }) => {
      get().updateMarkerFromSocket(data);
    });

    socket.on('sos', (data: { userId: string; lat: number; lng: number; message?: string }) => {
      get().addSosAlert(data);
    });

    socket.on('crowd:alert', (data: { monumentId: string; currentCapacity: number; maxCapacity: number }) => {
      console.warn('[tracking] crowd:alert', data);
    });
  },

  disconnectLive: () => {
    disconnectSocket('/tracking');
    set({ isLive: false });
  },

  updateMarkerFromSocket: ({ userId, latitude, longitude, platform }) => {
    set(s => {
      const existing = s.markers.find(m => m.userId === userId);
      if (existing) {
        return {
          markers: s.markers.map(m =>
            m.userId === userId
              ? { ...m, lat: latitude, lng: longitude, journeyPath: [...m.journeyPath.slice(-20), [latitude, longitude]] }
              : m
          ),
        };
      }
      const newMarker: TouristMarker = {
        id: `live-${userId}`,
        lat: latitude,
        lng: longitude,
        userId,
        city: '',
        country: '',
        appVersion: '',
        userType: (platform as TouristMarker['userType']) || 'tourist',
        journeyPath: [[latitude, longitude]],
      };
      return { markers: [...s.markers, newMarker] };
    });
  },

  addSosAlert: (alert) => {
    set(s => ({
      sosAlerts: [{ ...alert, timestamp: new Date().toISOString() }, ...s.sosAlerts.slice(0, 49)],
    }));
  },
}));

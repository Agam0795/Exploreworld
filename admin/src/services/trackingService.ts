import api from '@/lib/axios';

export interface LiveTourist {
  userId: string;
  lat: number;
  lng: number;
  speed?: number;
  heading?: number;
  accuracy?: number;
  platform?: string;
  batteryLevel?: number;
  updatedAt?: string;
}

export interface HeatmapPoint {
  _id: { lat: number; lng: number };
  count: number;
  avgSpeed: number;
}

export interface TrackingHistory {
  _id: string;
  userId: string;
  lat: number;
  lng: number;
  timestamp: string;
  accuracy?: number;
  speed?: number;
  monumentsNearby?: string[];
}

export const trackingService = {
  getLive: () =>
    api.get<{ success: boolean; data: LiveTourist[] }>('/tracking/live'),

  getHeatmap: (params?: { startDate?: string; endDate?: string; userId?: string }) =>
    api.get<{ success: boolean; data: HeatmapPoint[] }>('/tracking/heatmap', { params }),

  getUserHistory: (userId: string, params?: { limit?: number; startDate?: string }) =>
    api.get<{ success: boolean; data: TrackingHistory[] }>(`/tracking/history/${userId}`, { params }),
};

import api from '@/lib/axios';

export interface AnalyticsOverview {
  period: number;
  totalBookings: number;
  totalRevenue: number;
  newUsers: number;
  activeUsers: number;
  avgBookingValue: number;
  topMonuments: { name: string; visits: number }[];
  bookingsByStatus: { status: string; count: number }[];
  revenueByDay: { date: string; revenue: number }[];
}

export interface PopularMonument {
  _id: string;
  name: string;
  visits: number;
  avgRating: number;
}

export interface RevenueData {
  period: number;
  total: number;
  byDay: { date: string; revenue: number; bookings: number }[];
  byType: { type: string; revenue: number }[];
}

export interface BookingAnalytics {
  total: number;
  byStatus: { status: string; count: number }[];
  byType: { type: string; count: number }[];
  avgValue: number;
}

export const analyticsService = {
  getOverview: (period = 30) =>
    api.get<{ success: boolean; data: AnalyticsOverview }>('/analytics/overview', { params: { period } }),

  getLiveCount: () =>
    api.get<{ success: boolean; data: { count: number; updatedAt: string } }>('/analytics/tourists/live-count'),

  getPopularMonuments: (params?: { period?: number; limit?: number }) =>
    api.get<{ success: boolean; data: PopularMonument[] }>('/analytics/monuments/popular', { params }),

  getRevenue: (params?: { period?: number; groupBy?: 'day' | 'week' | 'month' }) =>
    api.get<{ success: boolean; data: RevenueData }>('/analytics/revenue', { params }),

  getBookingAnalytics: (params?: { period?: number }) =>
    api.get<{ success: boolean; data: BookingAnalytics }>('/analytics/bookings', { params }),

  trackEvent: (event: string, properties?: Record<string, unknown>) =>
    api.post('/analytics/event', { event, properties }),
};

import api from '@/lib/axios';

export interface Booking {
  _id: string;
  bookingRef: string;
  userId: string;
  user?: { name: string; email: string };
  type: 'hotel' | 'transport' | 'monument' | 'guide' | 'package';
  itemId: string;
  itemName: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded';
  totalPrice: number;
  currency: string;
  checkIn?: string;
  checkOut?: string;
  guests: number;
  createdAt: string;
  updatedAt: string;
}

export interface BookingsParams {
  page?: number;
  limit?: number;
  status?: string;
  type?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
}

export const bookingsService = {
  list: (params?: BookingsParams) =>
    api.get<{ success: boolean; data: Booking[]; meta: { total: number; page: number; totalPages: number } }>(
      '/bookings',
      { params }
    ),

  get: (id: string) =>
    api.get<{ success: boolean; data: Booking }>(`/bookings/${id}`),

  updateStatus: (id: string, status: string) =>
    api.patch<{ success: boolean; data: Booking }>(`/bookings/${id}/status`, { status }),
};

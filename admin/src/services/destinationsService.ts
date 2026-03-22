import api from '@/lib/axios';

export interface Destination {
  id?: string;
  _id?: string;
  name: string;
  city: string;
  country: string;
  state?: string;
  description?: string;
  images?: string[];
  rating?: number;
  reviewCount?: number;
  bookingCount?: number;
  status?: 'active' | 'draft' | 'hidden';
  categories?: string[];
  coordinates?: { lat: number; lng: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface DestinationsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  sort?: string;
  category?: string;
}

export const destinationsService = {
  list: (params?: DestinationsParams) =>
    api.get<{ success: boolean; data: Destination[]; meta?: { total: number; page: number; totalPages: number } }>(
      '/destinations',
      { params }
    ),

  get: (id: string) =>
    api.get<{ success: boolean; data: Destination }>(`/destinations/${id}`),

  create: (data: Partial<Destination>) =>
    api.post<{ success: boolean; data: Destination }>('/destinations', data),

  update: (id: string, data: Partial<Destination>) =>
    api.put<{ success: boolean; data: Destination }>(`/destinations/${id}`, data),

  delete: (id: string) =>
    api.delete(`/destinations/${id}`),
};

import api from '@/lib/axios';

export interface Monument {
  id?: string;
  _id?: string;
  name: string;
  destinationId?: string;
  destinationName?: string;
  type?: string;
  coordinates?: { lat: number; lng: number };
  history?: string;
  currentVisitorCount: number;
  maxCapacityPerDay: number;
  alertThreshold?: number;
  status?: 'active' | 'closed' | 'under_renovation';
  images?: string[];
  isUNESCO?: boolean;
  rating?: number;
  createdAt?: string;
}

export interface MonumentsParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  status?: string;
  destinationId?: string;
}

export const monumentsService = {
  list: (params?: MonumentsParams) =>
    api.get<{ success: boolean; data: Monument[]; meta?: { total: number; page: number; totalPages: number } }>(
      '/monuments',
      { params }
    ),

  get: (id: string) =>
    api.get<{ success: boolean; data: Monument }>(`/monuments/${id}`),

  create: (data: Partial<Monument>) =>
    api.post<{ success: boolean; data: Monument }>('/monuments', data),

  update: (id: string, data: Partial<Monument>) =>
    api.put<{ success: boolean; data: Monument }>(`/monuments/${id}`, data),

  delete: (id: string) =>
    api.delete(`/monuments/${id}`),
};

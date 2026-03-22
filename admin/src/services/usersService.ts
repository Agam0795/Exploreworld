import api from '@/lib/axios';
import type { AdminUser } from '@/types';

export interface UsersParams {
  page?: number;
  limit?: number;
  role?: string;
  search?: string;
  status?: string;
}

export const usersService = {
  list: (params?: UsersParams) =>
    api.get<{ success: boolean; data: AdminUser[]; meta: { total: number; page: number; totalPages: number } }>(
      '/users',
      { params }
    ),

  get: (id: string) =>
    api.get<{ success: boolean; data: AdminUser }>(`/users/${id}`),

  update: (id: string, data: Partial<AdminUser>) =>
    api.put<{ success: boolean; data: AdminUser }>(`/users/${id}`, data),

  delete: (id: string) =>
    api.delete(`/users/${id}`),
};

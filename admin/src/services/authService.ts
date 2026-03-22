import api from '@/lib/axios';
import type { AdminUser } from '@/types';

export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: AdminUser;
}

export const authService = {
  login: (email: string, password: string) =>
    api.post<{ success: boolean; data: LoginResponse }>('/auth/login', { email, password }),

  refresh: (refreshToken: string) =>
    api.post<{ success: boolean; data: { token: string } }>('/auth/refresh', { refreshToken }),

  me: () =>
    api.get<{ success: boolean; data: AdminUser }>('/auth/me'),

  logout: () =>
    api.post('/auth/logout'),
};

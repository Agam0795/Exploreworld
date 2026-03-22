import api from '@/lib/axios';

export interface NotificationPayload {
  userId?: string;
  role?: string;
  title: string;
  body: string;
  type: string;
  data?: Record<string, string>;
}

export const notificationsService = {
  getMyNotifications: (params?: { page?: number; limit?: number; unread?: boolean }) =>
    api.get('/notifications', { params }),

  markRead: (id: string) =>
    api.patch(`/notifications/${id}/read`),

  markAllRead: () =>
    api.patch('/notifications/read-all'),

  send: (payload: NotificationPayload) =>
    api.post('/notifications/send', payload),

  broadcast: (payload: { role: string; title: string; body: string; type: string }) =>
    api.post('/notifications/broadcast', payload),

  updateFcmToken: (fcmToken: string) =>
    api.put('/notifications/fcm-token', { fcmToken }),
};

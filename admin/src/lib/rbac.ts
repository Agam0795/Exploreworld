import type { AdminRole } from '@/types';

// Each role's allowed route paths (prefix match)
const ROLE_ROUTES: Record<AdminRole, string[]> = {
  super_admin: ['*'],
  admin: [
    '/dashboard',
    '/tracking',
    '/destinations',
    '/monuments',
    '/hotels',
    '/transport',
    '/guides',
    '/bookings',
    '/users',
    '/reviews',
    '/analytics',
    '/cms',
    '/notifications',
    '/settings',
    '/ai-suggestions',
  ],
  moderator: [
    '/dashboard',
    '/reviews',
    '/users',
    '/bookings',
    '/notifications',
    '/destinations',
    '/monuments',
  ],
  analyst: [
    '/dashboard',
    '/analytics',
    '/bookings',
    '/users',
    '/reviews',
    '/tracking',
  ],
};

// Per-role allowed actions  (action keys used throughout the app)
const ROLE_ACTIONS: Record<AdminRole, string[]> = {
  super_admin: ['*'],
  admin: [
    'create', 'read', 'update', 'delete',
    'export', 'approve', 'reject', 'suspend',
    'assign', 'send_notification', 'manage_commission',
    'manage_payout', 'process_refund', 'bulk_update',
  ],
  moderator: [
    'read', 'update', 'approve', 'reject', 'suspend',
    'send_notification', 'process_refund',
  ],
  analyst: ['read', 'export'],
};

export function canAccessRoute(role: AdminRole, path: string): boolean {
  const allowed = ROLE_ROUTES[role];
  if (allowed.includes('*')) return true;
  return allowed.some(r => path.startsWith(r));
}

export function canPerformAction(role: AdminRole, action: string): boolean {
  const allowed = ROLE_ACTIONS[role];
  if (allowed.includes('*')) return true;
  return allowed.includes(action);
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  moderator: 'Moderator',
  analyst: 'Analyst',
};

export const ROLE_COLORS: Record<AdminRole, string> = {
  super_admin: 'badge-red',
  admin: 'badge-blue',
  moderator: 'badge-purple',
  analyst: 'badge-green',
};

export const USER_ROLE_LABELS: Record<string, string> = {
  tourist: 'Tourist',
  premium: 'Premium',
  guide: 'Guide',
  hotel_partner: 'Hotel Partner',
  admin: 'Admin',
  super_admin: 'Super Admin',
};

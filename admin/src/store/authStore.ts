import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AdminUser, AdminRole } from '@/types';
import { authService } from '@/services/authService';
import { connectSocket, disconnectAll } from '@/lib/socket';

const USE_DEMO_AUTH = import.meta.env.DEV && import.meta.env.VITE_USE_MOCKS !== 'false';

// ── Simulated JWT payload (kept for offline/demo fallback) ───────────────────

function createFakeToken(user: AdminUser): string {
  const payload = btoa(JSON.stringify({ ...user, exp: Date.now() + 8 * 3600_000 }));
  return `ew.${payload}.fakesig`;
}

function decodeFakeToken(token: string): AdminUser | null {
  try {
    // Real JWTs have 3 segments; our fake ones start with 'ew.'
    if (!token.startsWith('ew.')) return null;
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload)) as AdminUser;
  } catch {
    return null;
  }
}

// ── Demo admin accounts (offline / no-backend fallback) ──────────────────────

export const DEMO_ACCOUNTS: Record<string, { password: string; user: AdminUser }> = {
  'admin@exploreworld.com': {
    password: 'Admin@123',
    user: {
      id: 'usr-001',
      name: 'Agam Singh',
      email: 'admin@exploreworld.com',
      role: 'super_admin',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Agam',
      twoFactorEnabled: true,
      lastLogin: new Date().toISOString(),
      status: 'active',
    },
  },
  'moderator@exploreworld.com': {
    password: 'Mod@123',
    user: {
      id: 'usr-002',
      name: 'Sam Chen',
      email: 'moderator@exploreworld.com',
      role: 'moderator',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sam',
      twoFactorEnabled: false,
      lastLogin: new Date().toISOString(),
      status: 'active',
    },
  },
  'analyst@exploreworld.com': {
    password: 'Analyst@123',
    user: {
      id: 'usr-003',
      name: 'Jordan Lee',
      email: 'analyst@exploreworld.com',
      role: 'analyst',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
      twoFactorEnabled: false,
      lastLogin: new Date().toISOString(),
      status: 'active',
    },
  },
};

// ── Store ─────────────────────────────────────────────────────────────────────

interface AuthStore {
  user: AdminUser | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  twoFactorPending: boolean;
  pendingEmail: string | null;

  login: (email: string, password: string) => Promise<{ requires2FA: boolean } | { error: string }>;
  verify2FA: (code: string) => Promise<{ error?: string }>;
  logout: () => void;
  updateUser: (updates: Partial<AdminUser>) => void;
  hasRole: (roles: AdminRole[]) => boolean;
  can: (action: string) => boolean;
}

const ADMIN_PERMISSIONS: Record<AdminRole, string[]> = {
  super_admin: ['*'],
  admin: ['create', 'read', 'update', 'delete', 'export', 'approve', 'reject', 'suspend', 'assign', 'send_notification', 'manage_commission', 'process_refund', 'bulk_update'],
  moderator: ['read', 'update', 'approve', 'reject', 'suspend', 'send_notification', 'process_refund'],
  analyst: ['read', 'export'],
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      twoFactorPending: false,
      pendingEmail: null,

      login: async (email, password) => {
        // ── Try real backend first ──────────────────────────────────────────
        let backendError = 'Unable to reach authentication service.';
        let backendUnreachable = false;
        try {
          const { data } = await authService.login(email, password);
          if (data.success) {
            const { token, refreshToken, user } = data.data;
            set({ user, token, refreshToken, isAuthenticated: true });
            // Connect real-time admin socket
            connectSocket('/admin');
            return { requires2FA: false };
          }
          backendError = 'Login failed. Please check your credentials.';
        } catch (error: unknown) {
          const axiosError = error as { response?: { data?: { message?: string }; status?: number }; code?: string };
          const message = axiosError?.response?.data?.message;
          if (message) {
            backendError = message;
          } else if (!axiosError?.response || axiosError?.code === 'ERR_NETWORK' || (axiosError?.response?.status ?? 0) >= 500) {
            // Backend is completely unreachable or crashed — allow demo fallback for devs
            backendUnreachable = true;
          }
        }

        // Use demo auth if explicitly enabled OR if the backend is not reachable
        if (!USE_DEMO_AUTH && !backendUnreachable) {
          return { error: backendError };
        }

        // ── Offline / demo fallback ────────────────────────────────────────
        const account = DEMO_ACCOUNTS[email];
        if (!account || account.password !== password) {
          return { error: backendUnreachable ? `Backend unreachable. Demo login: ${backendError}` : 'Invalid email or password.' };
        }
        if (account.user.twoFactorEnabled) {
          set({ twoFactorPending: true, pendingEmail: email });
          return { requires2FA: true };
        }
        const token = createFakeToken(account.user);
        set({ user: account.user, token, refreshToken: null, isAuthenticated: true });
        // Connect real-time admin socket
        connectSocket('/admin');
        return { requires2FA: false };
      },

      verify2FA: async (code) => {
        if (!/^\d{6}$/.test(code)) {
          return { error: 'Invalid code. Enter a 6-digit code.' };
        }
        const { pendingEmail } = get();
        if (!pendingEmail) return { error: 'Session expired.' };
        const account = DEMO_ACCOUNTS[pendingEmail];
        const token = createFakeToken(account.user);
        set({ user: account.user, token, refreshToken: null, isAuthenticated: true, twoFactorPending: false, pendingEmail: null });
        // Connect real-time admin socket
        connectSocket('/admin');
        return {};
      },

      logout: () => {
        authService.logout().catch(() => {/* ignore */});
        disconnectAll();
        set({ user: null, token: null, refreshToken: null, isAuthenticated: false, twoFactorPending: false, pendingEmail: null });
      },

      updateUser: (updates) => {
        const user = get().user;
        if (!user) return;
        set({ user: { ...user, ...updates } });
      },

      hasRole: (roles) => {
        const user = get().user;
        if (!user) return false;
        return roles.includes(user.role);
      },

      can: (action) => {
        const user = get().user;
        if (!user) return false;
        const perms = ADMIN_PERMISSIONS[user.role];
        return perms.includes('*') || perms.includes(action);
      },
    }),
    {
      name: 'ew-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Validate token on app boot
export function bootstrapAuth() {
  const { token, logout, updateUser } = useAuthStore.getState();
  if (!token) return;

  // If mock mode is disabled, fake/demo tokens are invalid for API routes.
  if (!USE_DEMO_AUTH && token.startsWith('ew.')) {
    logout();
    return;
  }

  // Real JWT: verify via backend
  if (!token.startsWith('ew.')) {
    authService.me()
      .then(({ data }) => {
        if (data.success) {
          updateUser(data.data);
          connectSocket('/admin'); // reconnect real-time on page refresh
        }
      })
      .catch(() => logout());
    return;
  }

  // Fake/demo token
  const decoded = decodeFakeToken(token);
  if (!decoded) { logout(); return; }
  updateUser({ lastLogin: new Date().toISOString() });
  connectSocket('/admin'); // reconnect real-time on page refresh
}

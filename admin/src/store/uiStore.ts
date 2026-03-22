import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIStore {
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;

  globalSearchOpen: boolean;
  setGlobalSearchOpen: (v: boolean) => void;

  notificationsPanelOpen: boolean;
  setNotificationsPanelOpen: (v: boolean) => void;

  unreadNotifications: number;
  setUnreadNotifications: (n: number) => void;
  decrementUnread: () => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set(s => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

      globalSearchOpen: false,
      setGlobalSearchOpen: (v) => set({ globalSearchOpen: v }),

      notificationsPanelOpen: false,
      setNotificationsPanelOpen: (v) => set({ notificationsPanelOpen: v }),

      unreadNotifications: 7,
      setUnreadNotifications: (n) => set({ unreadNotifications: n }),
      decrementUnread: () => set(s => ({ unreadNotifications: Math.max(0, s.unreadNotifications - 1) })),
    }),
    { name: 'ew-ui', partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed }) }
  )
);

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, MapPin, Compass, Landmark, Hotel, Bus, UserCheck,
  CalendarCheck, Users, Star, BarChart3, Sparkles, FileEdit, Bell,
  Settings, Globe, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard',       icon: LayoutDashboard, label: 'Dashboard',         roles: ['super_admin', 'admin', 'moderator', 'analyst'] },
  { to: '/tracking',        icon: MapPin,           label: 'Tourist Tracking',  roles: ['super_admin', 'admin', 'analyst'] },
  { group: 'Content' },
  { to: '/destinations',    icon: Compass,          label: 'Destinations',      roles: ['super_admin', 'admin', 'moderator'] },
  { to: '/monuments',       icon: Landmark,         label: 'Monuments',         roles: ['super_admin', 'admin', 'moderator'] },
  { to: '/hotels',          icon: Hotel,            label: 'Hotels',            roles: ['super_admin', 'admin'] },
  { to: '/transport',       icon: Bus,              label: 'Transport',         roles: ['super_admin', 'admin'] },
  { to: '/guides',          icon: UserCheck,        label: 'Tour Guides',       roles: ['super_admin', 'admin'] },
  { group: 'Operations' },
  { to: '/bookings',        icon: CalendarCheck,    label: 'Bookings',          roles: ['super_admin', 'admin', 'moderator', 'analyst'] },
  { to: '/users',           icon: Users,            label: 'Users',             roles: ['super_admin', 'admin', 'moderator', 'analyst'] },
  { to: '/reviews',         icon: Star,             label: 'Reviews',           roles: ['super_admin', 'admin', 'moderator'] },
  { group: 'Intelligence' },
  { to: '/analytics',       icon: BarChart3,        label: 'Analytics',         roles: ['super_admin', 'admin', 'analyst'] },
  { to: '/ai-suggestions',  icon: Sparkles,         label: 'AI Suggestions',    roles: ['super_admin', 'admin'] },
  { group: 'Platform' },
  { to: '/cms',             icon: FileEdit,         label: 'Content CMS',       roles: ['super_admin', 'admin'] },
  { to: '/notifications',   icon: Bell,             label: 'Notifications',     roles: ['super_admin', 'admin'] },
  { to: '/settings',        icon: Settings,         label: 'Settings',          roles: ['super_admin', 'admin'] },
] as Array<
  | { to: string; icon: React.ComponentType<{ size?: number; className?: string }>; label: string; roles: string[] }
  | { group: string }
>;

export default function Sidebar() {
  const collapsed = useUIStore(s => s.sidebarCollapsed);
  const toggleSidebar = useUIStore(s => s.toggleSidebar);
  const user = useAuthStore(s => s.user);
  const { pathname } = useLocation();

  return (
    <aside style={{
      position: 'fixed',
      top: 0, left: 0, bottom: 0,
      width: collapsed ? 64 : 240,
      background: 'var(--color-bg-secondary)',
      borderRight: '1px solid var(--color-border)',
      display: 'flex', flexDirection: 'column',
      transition: 'width 0.25s ease',
      zIndex: 40,
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: collapsed ? '18px 16px' : '18px 20px',
        borderBottom: '1px solid var(--color-border)',
        minHeight: 64, flexShrink: 0,
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: 'var(--color-brand-muted)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Globe size={18} color="var(--color-brand)" />
        </div>
        {!collapsed && (
          <div>
            <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--color-text-primary)', lineHeight: 1.2 }}>
              ExploreWorld
            </div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', marginTop: 1 }}>
              CMS Admin Panel
            </div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '8px 0', display: 'flex', flexDirection: 'column' }}>
        {NAV_ITEMS.map((item, idx) => {
          if ('group' in item) {
            if (collapsed) {
              return (
                <div key={idx} style={{ height: 1, background: 'var(--color-border)', margin: '6px 12px' }} />
              );
            }
            return (
              <div key={idx} style={{
                fontSize: '0.6875rem', fontWeight: 600, letterSpacing: '0.06em',
                textTransform: 'uppercase', color: 'var(--color-text-muted)',
                padding: '12px 20px 4px',
              }}>
                {item.group}
              </div>
            );
          }

          if (!user || !item.roles.includes(user.role)) return null;

          const isActive = pathname === item.to || pathname.startsWith(item.to + '/');
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              data-tooltip={collapsed ? item.label : undefined}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: collapsed ? '9px 16px' : '9px 16px 9px 16px',
                margin: '1px 8px',
                borderRadius: 6,
                color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                background: isActive ? 'rgba(59,130,246,0.1)' : 'transparent',
                borderLeft: isActive ? '2px solid var(--color-brand)' : '2px solid transparent',
                fontSize: '0.875rem',
                fontWeight: isActive ? 500 : 400,
                textDecoration: 'none',
                transition: 'all 0.12s ease',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
              className={cn('sidebar-link', isActive && 'active')}
              onMouseEnter={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'var(--color-bg-elevated)';
                  (e.currentTarget as HTMLElement).style.color = 'var(--color-text-primary)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = 'transparent';
                  (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)';
                }
              }}
            >
              <Icon size={17} />
              {!collapsed && <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Collapse button */}
      <div style={{
        borderTop: '1px solid var(--color-border)',
        padding: '12px 8px',
        display: 'flex',
        justifyContent: collapsed ? 'center' : 'flex-end',
      }}>
        <button
          onClick={toggleSidebar}
          className="btn btn-ghost btn-icon btn-sm"
          data-tooltip={collapsed ? 'Expand sidebar' : undefined}
          style={{ borderRadius: 6 }}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>
    </aside>
  );
}

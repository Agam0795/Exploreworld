import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, LogOut, User, ChevronDown, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

const QUICK_LINKS = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Bookings', path: '/bookings' },
  { label: 'Users', path: '/users' },
  { label: 'Destinations', path: '/destinations' },
  { label: 'Monuments', path: '/monuments' },
  { label: 'Hotels', path: '/hotels' },
  { label: 'Reviews', path: '/reviews' },
  { label: 'Analytics', path: '/analytics' },
  { label: 'Settings', path: '/settings' },
];

export default function TopBar() {
  const user = useAuthStore(s => s.user);
  const logout = useAuthStore(s => s.logout);
  const unread = useUIStore(s => s.unreadNotifications);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  // ⌘K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const filtered = QUICK_LINKS.filter(l =>
    l.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <>
      <header style={{
        height: 64, display: 'flex', alignItems: 'center', gap: 12,
        padding: '0 24px',
        background: 'var(--color-bg-secondary)',
        borderBottom: '1px solid var(--color-border)',
        flexShrink: 0,
        position: 'relative', zIndex: 30,
      }}>
        {/* Search bar */}
        <div
          onClick={() => setSearchOpen(true)}
          style={{
            flex: 1, maxWidth: 420, height: 36,
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'var(--color-bg-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 8, padding: '0 12px',
            cursor: 'pointer', color: 'var(--color-text-muted)',
            fontSize: '0.8125rem',
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--color-border-strong)')}
          onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--color-border)')}
        >
          <Search size={14} />
          <span>Search pages, users, bookings…</span>
          <span style={{ marginLeft: 'auto', fontSize: '0.75rem', opacity: 0.6 }}>⌘K</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          {/* Notifications */}
          <button
            className="btn btn-ghost btn-icon"
            style={{ position: 'relative' }}
            onClick={() => navigate('/notifications')}
          >
            <Bell size={18} />
            {unread > 0 && (
              <span style={{
                position: 'absolute', top: 4, right: 4,
                width: 16, height: 16, borderRadius: '50%',
                background: 'var(--color-danger)',
                fontSize: '0.625rem', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff',
                border: '2px solid var(--color-bg-secondary)',
              }}>
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>

          {/* Divider */}
          <div style={{ width: 1, height: 20, background: 'var(--color-border)' }} />

          {/* Profile dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setProfileOpen(o => !o)}
              style={{ gap: 8, padding: '6px 8px' }}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--color-brand)', color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 700,
                }}>
                  {getInitials(user?.name ?? 'A')}
                </div>
              )}
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>{user?.name}</div>
                <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>{user?.role.replace('_', ' ')}</div>
              </div>
              <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
            </button>

            {profileOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 49 }} onClick={() => setProfileOpen(false)} />
                <div className="dropdown-menu" style={{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, zIndex: 50 }}>
                  <div style={{ padding: '10px 14px 8px', borderBottom: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{user?.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{user?.email}</div>
                  </div>
                  <button className="dropdown-item" onClick={() => { navigate('/settings'); setProfileOpen(false); }}>
                    <User size={14} /> Profile & Settings
                  </button>
                  <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0' }} />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Modal */}
      {searchOpen && (
        <div className="modal-overlay" style={{ alignItems: 'flex-start', paddingTop: '15vh' }} onClick={() => setSearchOpen(false)}>
          <div
            style={{
              background: 'var(--color-bg-secondary)',
              border: '1px solid var(--color-border)',
              borderRadius: 12,
              width: '100%', maxWidth: 520,
              overflow: 'hidden',
              boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: '1px solid var(--color-border)' }}>
              <Search size={16} color="var(--color-brand)" />
              <input
                autoFocus
                className="input"
                placeholder="Search pages, commands…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                style={{ flex: 1, background: 'transparent', border: 'none', padding: 0, fontSize: '0.9375rem' }}
              />
              <button className="btn btn-ghost btn-icon btn-sm" title="Close search" onClick={() => setSearchOpen(false)}>
                <X size={14} />
              </button>
            </div>
            <div style={{ maxHeight: 340, overflowY: 'auto' }}>
              {filtered.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  No results found
                </div>
              ) : (
                filtered.map(link => (
                  <button
                    key={link.path}
                    className="dropdown-item"
                    style={{ width: '100%', padding: '10px 16px' }}
                    onClick={() => { navigate(link.path); setSearchOpen(false); setSearchQuery(''); }}
                  >
                    <Search size={14} />
                    {link.label}
                  </button>
                ))
              )}
            </div>
            <div style={{ padding: '8px 16px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 16, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span>Esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

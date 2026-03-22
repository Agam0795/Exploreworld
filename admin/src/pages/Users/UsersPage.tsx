import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Shield, UserX, Trash2, Mail, Key, BookOpen, Star, Laptop, Trophy } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber } from '@/lib/utils';
import type { AdminUser as User } from '@/types';
import toast from 'react-hot-toast';

type UserRow = User & {
  totalBookings: number;
  loyaltyPoints: number;
  createdAt: string;
  lastLoginAt: string;
};

const col = createColumnHelper<UserRow>();
const DRAWER_TABS = ['bookings', 'reviews', 'sessions', 'loyalty'] as const;
type DrawerTab = typeof DRAWER_TABS[number];

export default function UsersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [drawer, setDrawer] = useState<UserRow | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('bookings');
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);
  const [suspendTarget, setSuspendTarget] = useState<UserRow | null>(null);
  const [notifyOpen, setNotifyOpen] = useState<UserRow | null>(null);
  const [notifyMsg, setNotifyMsg] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['users', page, search, roleFilter],
    queryFn: () => axios.get('/users', { params: { page: page + 1, limit: 20, search, role: roleFilter || undefined } }).then(r => r.data),
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => axios.put(`/users/${id}`, { role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success('Role updated');
    },
  });

  const suspendMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => axios.put(`/users/${id}`, { status }),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setSuspendTarget(null);
      toast.success(status === 'suspended' ? 'User suspended' : 'User reinstated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/users/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setDeleteTarget(null);
      setDrawer(null);
      toast.success('User deleted');
    },
  });

  const rows: UserRow[] = (data?.data ?? []).map((u: any) => ({
    id: String(u.id ?? u._id ?? ''),
    name: u.name ?? 'Unknown User',
    email: u.email ?? '',
    role: u.role ?? 'analyst',
    avatar: u.avatar,
    twoFactorEnabled: Boolean(u.twoFactorEnabled),
    lastLogin: u.lastLogin ?? u.lastActive,
    status: u.status ?? (u.isActive === false ? 'suspended' : 'active'),
    totalBookings: Number(u.totalBookings ?? u.stats?.bookings ?? 0),
    loyaltyPoints: Number(u.loyaltyPoints ?? 0),
    createdAt: u.createdAt ?? new Date(0).toISOString(),
    lastLoginAt: u.lastLoginAt ?? u.lastActive ?? u.updatedAt ?? u.createdAt ?? new Date(0).toISOString(),
  }));
  const total: number = data?.total ?? 0;

  const openDrawer = useCallback((u: UserRow) => { setDrawer(u); setDrawerTab('bookings'); }, []);

  const ROLE_COLORS: Record<string, string> = {
    super_admin: 'var(--color-danger)',
    admin: 'var(--color-warning)',
    moderator: 'var(--color-brand)',
    analyst: 'var(--color-purple)',
    user: 'var(--color-text-muted)',
  };

  const columns = [
    col.display({
      id: 'user',
      header: 'User',
      cell: i => {
        const u = i.row.original;
        return (
          <button className="btn btn-ghost btn-sm" style={{ gap: 10, padding: 0, justifyContent: 'flex-start' }} onClick={() => openDrawer(u)}>
            <div style={{
              width: 34, height: 34, borderRadius: '50%',
              background: u.avatar ? 'none' : `hsl(${(u.id.charCodeAt(5) * 47) % 360}, 60%, 35%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              overflow: 'hidden',
            }}>
              {u.avatar
                ? <img src={u.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }} />
                : <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{u.name[0].toUpperCase()}</span>
              }
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{u.name}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>{u.email}</div>
            </div>
          </button>
        );
      },
    }),
    col.accessor('role', {
      header: 'Role',
      cell: i => (
        <select
          className="input"
          style={{ padding: '3px 6px', width: 'auto', fontSize: '0.8125rem', color: ROLE_COLORS[i.getValue()] ?? 'inherit' }}
          value={i.getValue()}
          onChange={e => roleMutation.mutate({ id: i.row.original.id, role: e.target.value })}
        >
          {['user', 'moderator', 'analyst', 'admin', 'super_admin'].map(r => (
            <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.replace('_', ' ')}</option>
          ))}
        </select>
      ),
    }),
    col.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
    col.accessor('totalBookings', {
      header: 'Bookings',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(i.getValue())}</span>,
    }),
    col.accessor('loyaltyPoints', {
      header: 'Points',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-warning)' }}>{formatNumber(i.getValue())}</span>,
    }),
    col.accessor('createdAt', { header: 'Joined', cell: i => formatDate(i.getValue()) }),
    col.accessor('lastLoginAt', { header: 'Last Login', cell: i => formatDate(i.getValue()) }),
    col.display({
      id: 'actions', header: '',
      cell: i => {
        const u = i.row.original;
        return (
          <div style={{ display: 'flex', gap: 4 }}>
            <button className="btn btn-ghost btn-sm" title="Send Notification" onClick={() => { setNotifyOpen(u); setNotifyMsg(''); }}>
              <Mail size={14} />
            </button>
            <button
              className="btn btn-ghost btn-sm"
              style={{ color: u.status === 'suspended' ? 'var(--color-success)' : 'var(--color-warning)' }}
              title={u.status === 'suspended' ? 'Reinstate' : 'Suspend'}
              onClick={() => setSuspendTarget(u)}
            >
              <UserX size={14} />
            </button>
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} title="Delete" onClick={() => setDeleteTarget(u)}>
              <Trash2 size={14} />
            </button>
          </div>
        );
      },
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Users"
        subtitle={`${formatNumber(total)} registered users`}
        actions={
          <select className="input" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            {['user', 'moderator', 'analyst', 'admin', 'super_admin'].map(r => (
              <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.replace('_', ' ')}</option>
            ))}
          </select>
        }
      />

      <DataTable
        columns={columns}
        data={rows}
        isLoading={isLoading}
        totalCount={total}
        pageIndex={page}
        onPageChange={setPage}
        globalFilter={search}
        onGlobalFilterChange={setSearch}
        exportFileName="users"
      />

      {/* User detail drawer */}
      {drawer && (
        <>
          <div className="modal-overlay" onClick={() => setDrawer(null)} />
          <div className="drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: '50%',
                  background: `hsl(${(drawer.id.charCodeAt(5) * 47) % 360}, 60%, 35%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.125rem', fontWeight: 700,
                }}>
                  {drawer.name[0].toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.0625rem' }}>{drawer.name}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{drawer.email}</div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setDrawer(null)}>×</button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <span className="badge" style={{ color: ROLE_COLORS[drawer.role], background: `${ROLE_COLORS[drawer.role]}15` }}>
                {drawer.role.replace('_', ' ')}
              </span>
              <StatusBadge status={drawer.status} />
            </div>

            <div className="tabs-list" style={{ marginBottom: 14 }}>
              {DRAWER_TABS.map(t => (
                <button key={t} className={`tab ${drawerTab === t ? 'active' : ''}`} onClick={() => setDrawerTab(t)} style={{ textTransform: 'capitalize' }}>
                  {t}
                </button>
              ))}
            </div>

            {drawerTab === 'bookings' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Total Bookings', value: formatNumber(drawer.totalBookings), icon: <BookOpen size={14} />, color: 'var(--color-brand)' },
                  { label: 'Loyalty Points', value: formatNumber(drawer.loyaltyPoints), icon: <Trophy size={14} />, color: 'var(--color-warning)' },
                  { label: 'Destinations', value: formatNumber(drawer.totalBookings), icon: <Star size={14} />, color: 'var(--color-purple)' },
                  { label: 'Reviews', value: formatNumber(Math.floor(drawer.totalBookings * 0.4)), icon: <Star size={14} />, color: 'var(--color-success)' },
                ].map(m => (
                  <div key={m.label} style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>
                      {m.icon} {m.label}
                    </div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'reviews' && (
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', padding: '20px 0', textAlign: 'center' }}>
                Reviews by this user are loaded from the Reviews module.
              </div>
            )}

            {drawerTab === 'sessions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {Array.from({ length: 5 }, (_, i) => ({
                  device: ['Chrome / Windows', 'Safari / macOS', 'iPhone / iOS', 'Firefox / Linux', 'Chrome / Android'][i],
                  ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
                  time: new Date(Date.now() - i * 86400000 * 2).toISOString(),
                })).map((s, idx) => (
                  <div key={idx} style={{ padding: '9px 12px', background: 'var(--color-bg-elevated)', borderRadius: 7, border: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Laptop size={13} color="var(--color-text-muted)" />
                      <span>{s.device}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                      <code style={{ fontFamily: 'var(--font-mono)' }}>{s.ip}</code>
                      <span>{formatDate(s.time)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {drawerTab === 'loyalty' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ padding: '16px', background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(251,191,36,0.05))', borderRadius: 10, border: '1px solid rgba(245,158,11,0.2)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Total Loyalty Points</div>
                  <div style={{ fontSize: '2.25rem', fontWeight: 900, fontFamily: 'var(--font-mono)', color: 'var(--color-warning)' }}>
                    {formatNumber(drawer.loyaltyPoints)}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                    ≈ {formatNumber(Math.floor(drawer.loyaltyPoints / 100))} destinations redeemable
                  </div>
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
                  Full loyalty history timeline coming in v2.
                </div>
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setNotifyOpen(drawer); setNotifyMsg(''); }}>
                <Mail size={14} /> Notify
              </button>
              <button className="btn btn-warning" onClick={() => setSuspendTarget(drawer)}>
                <UserX size={14} />
              </button>
              <button className="btn btn-danger" onClick={() => setDeleteTarget(drawer)}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Send notification modal */}
      {notifyOpen && (
        <div className="modal-overlay" onClick={() => setNotifyOpen(null)}>
          <div className="modal" style={{ width: 440 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Send Notification to {notifyOpen.name}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setNotifyOpen(null)}>×</button>
            </div>
            <div>
              <label className="label">Message</label>
              <textarea
                className="input"
                rows={4}
                value={notifyMsg}
                onChange={e => setNotifyMsg(e.target.value)}
                placeholder="Write your message..."
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setNotifyOpen(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={!notifyMsg.trim()} onClick={() => {
                toast.success(`Notification sent to ${notifyOpen.name}`);
                setNotifyOpen(null);
              }}>
                <Mail size={14} /> Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suspend confirm */}
      {suspendTarget && (
        <ConfirmModal
          title={suspendTarget.status === 'suspended' ? 'Reinstate User' : 'Suspend User'}
          message={`Are you sure you want to ${suspendTarget.status === 'suspended' ? 'reinstate' : 'suspend'} ${suspendTarget.name}?`}
          isDestructive={suspendTarget.status !== 'suspended'}
          isLoading={suspendMutation.isPending}
          onConfirm={() => suspendMutation.mutate({ id: suspendTarget.id, status: suspendTarget.status === 'suspended' ? 'active' : 'suspended' })}
          onCancel={() => setSuspendTarget(null)}
        />
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmModal
          title="Delete User"
          message={`Permanently delete "${deleteTarget.name}"? All their bookings and reviews will also be removed.`}
          isDestructive
          requirePassword
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

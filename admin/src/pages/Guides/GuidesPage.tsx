import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Star, CheckCircle, Clock, Pencil, Trash2, Shield, BarChart2, UserCheck } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber, formatCurrency } from '@/lib/utils';
import type { Guide } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Guide>();
const BLANK: Partial<Guide> = {
  firstName: '', lastName: '', email: '', phone: '', country: '', city: '',
  languages: [], specializations: [], yearsExperience: 1, pricePerDay: 100,
  isVerified: false, status: 'pending', rating: 0, reviewCount: 0, totalTours: 0,
};

const DRAWER_TABS = ['profile', 'requests', 'reviews', 'metrics'] as const;
type DrawerTab = typeof DRAWER_TABS[number];

export default function GuidesPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [drawer, setDrawer] = useState<Guide | null>(null);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>('profile');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Guide | null>(null);
  const [form, setForm] = useState<Partial<Guide>>(BLANK);
  const [editing, setEditing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['guides', page, search, statusFilter],
    queryFn: () => axios.get('/guides', { params: { page: page + 1, limit: 20, search, status: statusFilter || undefined } }).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d: Partial<Guide>) =>
      d.id ? axios.put(`/guides/${d.id}`, d) : axios.post('/guides', d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['guides'] });
      setModalOpen(false);
      toast.success(editing ? 'Guide updated' : 'Guide created');
    },
    onError: () => toast.error('Failed to save guide'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/guides/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['guides'] });
      setDeleteTarget(null);
      toast.success('Guide removed');
    },
  });

  const verifyMutation = useMutation({
    mutationFn: ({ id, isVerified, status }: { id: string; isVerified: boolean; status: string }) =>
      axios.put(`/guides/${id}`, { isVerified, status }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['guides'] });
      if (drawer) setDrawer(d => d ? { ...d, isVerified: vars.isVerified, status: vars.status as Guide['status'] } : null);
      toast.success(vars.isVerified ? 'Guide verified and approved' : 'Verification revoked');
    },
  });

  const openCreate = useCallback(() => { setForm(BLANK); setEditing(false); setModalOpen(true); }, []);
  const openEdit = useCallback((g: Guide) => { setForm(g); setEditing(true); setModalOpen(true); }, []);
  const field = (k: keyof Guide) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const rows: Guide[] = data?.data ?? [];
  const total: number = data?.total ?? 0;
  const pendingCount = rows.filter(r => r.status === 'pending').length;

  const columns = [
    col.display({
      id: 'guide',
      header: 'Guide',
      cell: i => {
        const g = i.row.original;
        return (
          <button
            className="btn btn-ghost btn-sm"
            style={{ justifyContent: 'flex-start', gap: 10, padding: 0 }}
            onClick={() => { setDrawer(g); setDrawerTab('profile'); }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-brand), var(--color-purple))',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 700, flexShrink: 0,
            }}>
              {g.firstName[0]}{g.lastName[0]}
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 500, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                {g.firstName} {g.lastName}
                {g.isVerified && <Shield size={11} fill="var(--color-brand)" color="var(--color-brand)" title="Verified" />}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{g.city}, {g.country}</div>
            </div>
          </button>
        );
      },
    }),
    col.accessor('languages', {
      header: 'Languages',
      cell: i => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {i.getValue().slice(0, 3).map(l => <span key={l} className="badge badge-purple" style={{ fontSize: '0.65rem' }}>{l}</span>)}
          {i.getValue().length > 3 && <span className="badge" style={{ fontSize: '0.65rem' }}>+{i.getValue().length - 3}</span>}
        </div>
      ),
    }),
    col.accessor('rating', {
      header: 'Rating',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Star size={12} fill="var(--color-warning)" color="var(--color-warning)" />
          <span style={{ fontFamily: 'var(--font-mono)' }}>{Number(i.getValue()).toFixed(1)}</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>({formatNumber(i.row.original.reviewCount)})</span>
        </div>
      ),
    }),
    col.accessor('pricePerDay', {
      header: 'Rate/Day',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>{formatCurrency(i.getValue())}</span>,
    }),
    col.accessor('totalTours', {
      header: 'Tours',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(i.getValue())}</span>,
    }),
    col.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
    col.display({
      id: 'actions', header: '',
      cell: i => {
        const g = i.row.original;
        return (
          <div style={{ display: 'flex', gap: 4 }}>
            {!g.isVerified && g.status === 'pending' && (
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--color-success)' }}
                title="Approve"
                onClick={() => verifyMutation.mutate({ id: g.id, isVerified: true, status: 'active' })}
              >
                <CheckCircle size={14} />
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => openEdit(g)}><Pencil size={14} /></button>
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => setDeleteTarget(g)}><Trash2 size={14} /></button>
          </div>
        );
      },
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Tour Guides"
        subtitle={`${formatNumber(total)} registered guides`}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {pendingCount > 0 && (
              <div style={{ padding: '5px 10px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--color-warning)' }}>
                <Clock size={13} /> {pendingCount} pending approval
              </div>
            )}
            <select className="input" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              <Plus size={14} /> Add Guide
            </button>
          </div>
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
        exportFileName="guides"
      />

      {/* Guide detail drawer */}
      {drawer && (
        <>
          <div className="modal-overlay" onClick={() => setDrawer(null)} />
          <div className="drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg, var(--color-brand), var(--color-purple))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.125rem', fontWeight: 700, flexShrink: 0,
                }}>
                  {drawer.firstName[0]}{drawer.lastName[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    {drawer.firstName} {drawer.lastName}
                    {drawer.isVerified && <Shield size={13} fill="var(--color-brand)" color="var(--color-brand)" />}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>{drawer.city}, {drawer.country}</div>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={() => setDrawer(null)}>×</button>
            </div>

            <div className="tabs-list" style={{ marginBottom: 16 }}>
              {DRAWER_TABS.map(t => (
                <button key={t} className={`tab ${drawerTab === t ? 'active' : ''}`} onClick={() => setDrawerTab(t)} style={{ textTransform: 'capitalize' }}>
                  {t}
                </button>
              ))}
            </div>

            {drawerTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { label: 'Rating', value: Number(drawer.rating).toFixed(1), color: 'var(--color-warning)' },
                    { label: 'Reviews', value: formatNumber(drawer.reviewCount), color: 'var(--color-text-primary)' },
                    { label: 'Total Tours', value: formatNumber(drawer.totalTours), color: 'var(--color-brand)' },
                    { label: 'Rate/Day', value: formatCurrency(drawer.pricePerDay), color: 'var(--color-success)' },
                  ].map(m => (
                    <div key={m.label} style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>{m.label}</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: m.color }}>{m.value}</div>
                    </div>
                  ))}
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Languages</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {drawer.languages.map(l => <span key={l} className="badge badge-purple">{l}</span>)}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>Specializations</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {drawer.specializations.map(s => <span key={s} className="badge badge-blue">{s}</span>)}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.875rem' }}>
                    <UserCheck size={15} color={drawer.isVerified ? 'var(--color-success)' : 'var(--color-text-muted)'} />
                    {drawer.isVerified ? 'Verified guide' : 'Not yet verified'}
                  </div>
                  <button
                    className={`btn btn-sm ${drawer.isVerified ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => verifyMutation.mutate({ id: drawer.id, isVerified: !drawer.isVerified, status: !drawer.isVerified ? 'active' : 'pending' })}
                    disabled={verifyMutation.isPending}
                  >
                    {drawer.isVerified ? 'Revoke' : 'Verify'}
                  </button>
                </div>
              </div>
            )}
            {drawerTab === 'requests' && (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', padding: '20px 0', textAlign: 'center' }}>
                Booking requests feature coming soon
              </div>
            )}
            {drawerTab === 'reviews' && (
              <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', padding: '20px 0', textAlign: 'center' }}>
                Guide reviews loaded from reviews module
              </div>
            )}
            {drawerTab === 'metrics' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  { label: 'Completion Rate', value: '94%', bar: 94, color: 'var(--color-success)' },
                  { label: 'Response Rate', value: '88%', bar: 88, color: 'var(--color-brand)' },
                  { label: 'On-time Rate', value: '97%', bar: 97, color: 'var(--color-purple)' },
                  { label: 'Rebook Rate', value: '62%', bar: 62, color: 'var(--color-warning)' },
                ].map(m => (
                  <div key={m.label} style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>{m.label}</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: m.color, marginBottom: 6 }}>{m.value}</div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${m.bar}%`, background: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { openEdit(drawer); setDrawer(null); }}>
                <Pencil size={14} /> Edit
              </button>
              <button className="btn btn-danger" onClick={() => { setDeleteTarget(drawer); setDrawer(null); }}>
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" style={{ width: 560, maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Guide' : 'Register Guide'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">First Name *</label>
                  <input className="input" value={form.firstName ?? ''} onChange={field('firstName')} />
                </div>
                <div>
                  <label className="label">Last Name *</label>
                  <input className="input" value={form.lastName ?? ''} onChange={field('lastName')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Email *</label>
                  <input className="input" type="email" value={form.email ?? ''} onChange={field('email')} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone ?? ''} onChange={field('phone')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Country</label>
                  <input className="input" value={form.country ?? ''} onChange={field('country')} />
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input" value={form.city ?? ''} onChange={field('city')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Years Experience</label>
                  <input className="input" type="number" min={0} max={50} value={form.yearsExperience ?? 1} onChange={e => setForm(f => ({ ...f, yearsExperience: parseInt(e.target.value) || 1 }))} />
                </div>
                <div>
                  <label className="label">Price per Day ($)</label>
                  <input className="input" type="number" min={0} value={form.pricePerDay ?? 100} onChange={e => setForm(f => ({ ...f, pricePerDay: parseFloat(e.target.value) || 100 }))} />
                </div>
              </div>
              <div>
                <label className="label">Languages (comma-separated)</label>
                <input className="input" value={(form.languages ?? []).join(', ')} onChange={e => setForm(f => ({ ...f, languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="English, French, Arabic..." />
              </div>
              <div>
                <label className="label">Specializations (comma-separated)</label>
                <input className="input" value={(form.specializations ?? []).join(', ')} onChange={e => setForm(f => ({ ...f, specializations: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="History, Adventure, Culture..." />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status ?? 'pending'} onChange={field('status')}>
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending || !form.firstName || !form.email}>
                {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Register'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Remove Guide"
          message={`Remove "${deleteTarget.firstName} ${deleteTarget.lastName}" from the platform?`}
          isDestructive
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

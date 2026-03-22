import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Star, Building2, Pencil, Trash2, CheckCircle, XCircle, DollarSign } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber, formatCurrency } from '@/lib/utils';
import type { Hotel } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Hotel>();
const BLANK: Partial<Hotel> = {
  name: '', country: '', city: '', address: '', phone: '', email: '',
  starRating: 3, amenities: [], roomTypes: [], status: 'active',
  commissionRate: 10, latitude: 0, longitude: 0, images: [],
};

export default function HotelsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [drawer, setDrawer] = useState<Hotel | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Hotel | null>(null);
  const [form, setForm] = useState<Partial<Hotel>>(BLANK);
  const [editing, setEditing] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('table');

  const { data, isLoading } = useQuery({
    queryKey: ['hotels', page, search],
    queryFn: () => axios.get('/hotels', { params: { page: page + 1, limit: 20, search } }).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d: Partial<Hotel>) =>
      d.id ? axios.put(`/hotels/${d.id}`, d) : axios.post('/hotels', d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hotels'] });
      setModalOpen(false);
      toast.success(editing ? 'Hotel updated' : 'Hotel created');
    },
    onError: () => toast.error('Failed to save hotel'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/hotels/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['hotels'] });
      setDeleteTarget(null);
      toast.success('Hotel removed');
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => axios.put(`/hotels/${id}`, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['hotels'] }); toast.success('Status updated'); },
  });

  const openCreate = useCallback(() => { setForm(BLANK); setEditing(false); setModalOpen(true); }, []);
  const openEdit = useCallback((h: Hotel) => { setForm(h); setEditing(true); setModalOpen(true); }, []);
  const field = (k: keyof Hotel) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const rows: Hotel[] = data?.data ?? [];
  const total: number = data?.total ?? 0;

  const columns = [
    col.accessor('name', {
      header: 'Hotel',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 7, background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Building2 size={15} color="var(--color-brand)" />
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{i.getValue()}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{i.row.original.city}, {i.row.original.country}</div>
          </div>
        </div>
      ),
    }),
    col.accessor('starRating', {
      header: 'Stars',
      cell: i => (
        <div style={{ display: 'flex', gap: 2 }}>
          {Array.from({ length: i.getValue() }, (_, idx) => (
            <Star key={idx} size={12} fill="var(--color-warning)" color="var(--color-warning)" />
          ))}
        </div>
      ),
    }),
    col.accessor('roomTypes', {
      header: 'Rooms',
      cell: i => {
        const types = i.getValue() || [];
        const total = types.reduce((s, r) => s + r.totalRooms, 0);
        const avail = types.reduce((s, r) => s + r.availableRooms, 0);
        const pct = total ? Math.round((avail / total) * 100) : 0;
        return (
          <div style={{ minWidth: 100 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 3 }}>
              <span>{avail}/{total}</span>
              <span style={{ color: pct > 30 ? 'var(--color-success)' : pct > 10 ? 'var(--color-warning)' : 'var(--color-danger)' }}>{pct}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${pct}%`, background: pct > 30 ? 'var(--color-success)' : pct > 10 ? 'var(--color-warning)' : 'var(--color-danger)' }} />
            </div>
          </div>
        );
      },
    }),
    col.accessor('commissionRate', {
      header: 'Commission',
      cell: i => <span className="badge badge-green" style={{ fontFamily: 'var(--font-mono)' }}>{i.getValue()}%</span>,
    }),
    col.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
    col.accessor('updatedAt', { header: 'Updated', cell: i => formatDate(i.getValue()) }),
    col.display({
      id: 'actions', header: '',
      cell: i => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setDrawer(i.row.original)} title="View details">
            <DollarSign size={14} />
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(i.row.original)}><Pencil size={14} /></button>
          {i.row.original.status === 'active'
            ? <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-warning)' }} title="Suspend" onClick={() => statusMutation.mutate({ id: i.row.original.id, status: 'suspended' })}><XCircle size={14} /></button>
            : <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-success)' }} title="Approve" onClick={() => statusMutation.mutate({ id: i.row.original.id, status: 'active' })}><CheckCircle size={14} /></button>
          }
          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => setDeleteTarget(i.row.original)}><Trash2 size={14} /></button>
        </div>
      ),
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Hotels"
        subtitle={`${formatNumber(total)} registered hotels`}
        actions={
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={14} /> Add Hotel
          </button>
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
        exportFileName="hotels"
      />

      {/* Hotel detail drawer */}
      {drawer && (
        <>
          <div className="modal-overlay" onClick={() => setDrawer(null)} />
          <div className="drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.125rem' }}>{drawer.name}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setDrawer(null)}>×</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {Array.from({ length: drawer.starRating }, (_, i) => (
                <Star key={i} size={14} fill="var(--color-warning)" color="var(--color-warning)" />
              ))}
              <StatusBadge status={drawer.status} />
            </div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>
              {drawer.address}, {drawer.city}, {drawer.country}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {[
                { label: 'Commission', value: `${drawer.commissionRate}%`, color: 'var(--color-success)' },
                { label: 'Total Rooms', value: formatNumber((drawer.roomTypes || []).reduce((s, r) => s + r.totalRooms, 0)), color: 'var(--color-brand)' },
                { label: 'Available', value: formatNumber((drawer.roomTypes || []).reduce((s, r) => s + r.availableRooms, 0)), color: 'var(--color-text-primary)' },
                { label: 'Room Types', value: (drawer.roomTypes || []).length, color: 'var(--color-purple)' },
              ].map(m => (
                <div key={m.label} style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{m.label}</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: m.color, marginTop: 2 }}>{m.value}</div>
                </div>
              ))}
            </div>

            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 10 }}>Room Types</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              {(drawer.roomTypes || []).map(rt => (
                <div key={rt.id} style={{ padding: '10px 12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{rt.name}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>{formatCurrency(rt.pricePerNight)}/night</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    Max occ: {rt.maxOccupancy} · {rt.availableRooms}/{rt.totalRooms} available
                  </div>
                </div>
              ))}
            </div>

            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>Amenities</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
              {(drawer.amenities || []).map(a => (
                <span key={a} className="badge badge-purple">{a}</span>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Commission</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <input
                    type="number" min={0} max={100}
                    defaultValue={drawer.commissionRate}
                    style={{ width: 60, textAlign: 'right', padding: '2px 6px', borderRadius: 4, background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
                  />
                  <span>%</span>
                </div>
              </div>
            </div>

            <div style={{ marginTop: 20, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => { openEdit(drawer); setDrawer(null); }}>
                <Pencil size={14} /> Edit Hotel
              </button>
              <button
                className="btn btn-danger"
                onClick={() => { setDeleteTarget(drawer); setDrawer(null); }}
              >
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
              <h3 className="modal-title">{editing ? 'Edit Hotel' : 'Add Hotel'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Hotel Name *</label>
                <input className="input" value={form.name ?? ''} onChange={field('name')} />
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
              <div>
                <label className="label">Address</label>
                <input className="input" value={form.address ?? ''} onChange={field('address')} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone ?? ''} onChange={field('phone')} />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email ?? ''} onChange={field('email')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Star Rating</label>
                  <select className="input" value={form.starRating ?? 3} onChange={e => setForm(f => ({ ...f, starRating: parseInt(e.target.value) }))}>
                    {[1, 2, 3, 4, 5].map(s => <option key={s} value={s}>{s} Star{s > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Commission Rate (%)</label>
                  <input className="input" type="number" min={0} max={100} value={form.commissionRate ?? 10} onChange={e => setForm(f => ({ ...f, commissionRate: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>
              <div>
                <label className="label">Amenities (comma-separated)</label>
                <input className="input" value={(form.amenities ?? []).join(', ')} onChange={e => setForm(f => ({ ...f, amenities: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="WiFi, Pool, Spa..." />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status ?? 'active'} onChange={field('status')}>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending || !form.name}>
                {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Remove Hotel"
          message={`Remove "${deleteTarget.name}" from the platform? This will cancel all future bookings.`}
          isDestructive
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

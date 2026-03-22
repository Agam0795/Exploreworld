import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Landmark, Users, AlertTriangle, Pencil, Trash2 } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Monument } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Monument>();

const BLANK: Partial<Monument> = {
  name: '', country: '', city: '', description: '', latitude: 0, longitude: 0,
  isUnescoSite: false, entryFee: [], openingHours: { weekday: '', weekend: '' },
  maxCapacityPerDay: 1000, currentVisitorCount: 0, status: 'active',
  accessibilityFeatures: [], images: [],
};

export default function MonumentsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Monument | null>(null);
  const [form, setForm] = useState<Partial<Monument>>(BLANK);
  const [editing, setEditing] = useState(false);
  const [capacityThreshold, setCapacityThreshold] = useState(80);

  const { data, isLoading } = useQuery({
    queryKey: ['monuments', page, search],
    queryFn: () => axios.get('/monuments', { params: { page: page + 1, limit: 20, search } }).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d: Partial<Monument>) =>
      d.id ? axios.put(`/monuments/${d.id}`, d) : axios.post('/monuments', d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['monuments'] });
      setModalOpen(false);
      toast.success(editing ? 'Monument updated' : 'Monument created');
    },
    onError: () => toast.error('Failed to save monument'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/monuments/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['monuments'] });
      setDeleteTarget(null);
      toast.success('Monument deleted');
    },
  });

  const openCreate = useCallback(() => { setForm(BLANK); setEditing(false); setModalOpen(true); }, []);
  const openEdit = useCallback((m: Monument) => { setForm(m); setEditing(true); setModalOpen(true); }, []);
  const field = (k: keyof Monument) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const rows: Monument[] = data?.data ?? [];
  const total: number = data?.total ?? 0;
  const alertCount = rows.filter(r => (r.currentVisitorCount / r.maxCapacityPerDay) * 100 >= capacityThreshold).length;

  const columns = [
    col.accessor('name', {
      header: 'Monument',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 7, background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Landmark size={14} color="var(--color-purple)" />
          </div>
          <div>
            <div style={{ fontWeight: 500, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 6 }}>
              {i.getValue()}
              {i.row.original.isUnescoSite && (
                <span className="badge" style={{ background: 'rgba(139,92,246,0.15)', color: 'var(--color-purple)', fontSize: '0.65rem' }}>UNESCO</span>
              )}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{i.row.original.city}, {i.row.original.country}</div>
          </div>
        </div>
      ),
    }),
    col.accessor('currentVisitorCount', {
      header: 'Occupancy',
      cell: i => {
        const pct = Math.round((i.getValue() / i.row.original.maxCapacityPerDay) * 100);
        return (
          <div style={{ minWidth: 120 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(i.getValue())}</span>
              <span style={{ color: pct >= 90 ? 'var(--color-danger)' : pct >= 80 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                {pct}%
              </span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{
                width: `${pct}%`,
                background: pct >= 90 ? 'var(--color-danger)' : pct >= 80 ? 'var(--color-warning)' : 'var(--color-success)',
              }} />
            </div>
          </div>
        );
      },
    }),
    col.accessor('maxCapacityPerDay', {
      header: 'Max Capacity',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(i.getValue())}</span>,
    }),
    col.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
    col.accessor('updatedAt', { header: 'Updated', cell: i => formatDate(i.getValue()) }),
    col.display({
      id: 'actions', header: '',
      cell: i => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(i.row.original)}><Pencil size={14} /></button>
          <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => setDeleteTarget(i.row.original)}><Trash2 size={14} /></button>
        </div>
      ),
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Monuments"
        subtitle={`${formatNumber(total)} total monuments`}
        actions={
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={14} /> New Monument
          </button>
        }
      />

      {/* Capacity threshold + alert banner */}
      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16 }}>
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 10 }}>
            <Users size={14} style={{ display: 'inline', marginRight: 6 }} />
            Alert Threshold
          </div>
          <input
            type="range" min={50} max={100} value={capacityThreshold}
            onChange={e => setCapacityThreshold(Number(e.target.value))}
            style={{ width: '100%', accentColor: 'var(--color-brand)' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
            <span>50%</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--color-text-primary)' }}>{capacityThreshold}%</span>
            <span>100%</span>
          </div>
        </div>

        {alertCount > 0 ? (
          <div style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} color="var(--color-warning)" />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-warning)' }}>
                {alertCount} monument{alertCount !== 1 ? 's' : ''} exceeding {capacityThreshold}% capacity
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                Consider redirecting tourists or activating queue management systems.
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '12px 16px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-success)' }} />
            <span style={{ fontSize: '0.875rem', color: 'var(--color-success)' }}>All monuments within capacity limits</span>
          </div>
        )}
      </div>

      <DataTable
        columns={columns}
        data={rows}
        isLoading={isLoading}
        totalCount={total}
        pageIndex={page}
        onPageChange={setPage}
        globalFilter={search}
        onGlobalFilterChange={setSearch}
        exportFileName="monuments"
      />

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" style={{ width: 600, maxHeight: '82vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Monument' : 'New Monument'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Name *</label>
                  <input className="input" value={form.name ?? ''} onChange={field('name')} placeholder="Monument name" />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status ?? 'active'} onChange={field('status')}>
                    <option value="active">Active</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Country *</label>
                  <input className="input" value={form.country ?? ''} onChange={field('country')} placeholder="Country" />
                </div>
                <div>
                  <label className="label">City *</label>
                  <input className="input" value={form.city ?? ''} onChange={field('city')} placeholder="City" />
                </div>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea className="input" rows={3} value={form.description ?? ''} onChange={field('description')} style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Latitude</label>
                  <input className="input" type="number" step="0.0001" value={form.latitude ?? 0} onChange={e => setForm(f => ({ ...f, latitude: parseFloat(e.target.value) || 0 }))} />
                </div>
                <div>
                  <label className="label">Longitude</label>
                  <input className="input" type="number" step="0.0001" value={form.longitude ?? 0} onChange={e => setForm(f => ({ ...f, longitude: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Max Capacity/Day</label>
                  <input className="input" type="number" min={1} value={form.maxCapacityPerDay ?? 1000} onChange={e => setForm(f => ({ ...f, maxCapacityPerDay: parseInt(e.target.value) || 1000 }))} />
                </div>
                <div>
                  <label className="label">Weekday Hours</label>
                  <input className="input" value={form.openingHours?.weekday ?? ''} onChange={e => setForm(f => ({ ...f, openingHours: { ...f.openingHours, weekday: e.target.value, weekend: f.openingHours?.weekend ?? '' } }))} placeholder="09:00 - 18:00" />
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" id="unesco" checked={form.isUnescoSite ?? false} onChange={e => setForm(f => ({ ...f, isUnescoSite: e.target.checked }))} />
                <label htmlFor="unesco" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>UNESCO World Heritage Site</label>
              </div>
              <div>
                <label className="label">Accessibility Features (comma-separated)</label>
                <input className="input" value={(form.accessibilityFeatures ?? []).join(', ')} onChange={e => setForm(f => ({ ...f, accessibilityFeatures: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="Wheelchair ramp, Audio guide..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => saveMutation.mutate(form)}
                disabled={saveMutation.isPending || !form.name || !form.country}
              >
                {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Monument"
          message={`Delete "${deleteTarget.name}"? This cannot be undone.`}
          isDestructive
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

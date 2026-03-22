import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Star, MapPin, Eye, EyeOff, Pencil, Trash2, Upload } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Destination } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Destination>();

const CATEGORIES = ['Beach', 'Mountain', 'Heritage', 'City', 'Wildlife', 'Adventure', 'Pilgrimage', 'Wellness'];
const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter', 'Year-round'];

const BLANK: Partial<Destination> = {
  name: '', country: '', city: '', category: 'City', status: 'draft',
  latitude: 0, longitude: 0, bestSeason: [], tags: [], seoTitle: '', seoDescription: '',
  description: '', images: [], rating: 0, reviewCount: 0, bookingCount: 0,
};

export default function DestinationsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Destination | null>(null);
  const [form, setForm] = useState<Partial<Destination>>(BLANK);
  const [editing, setEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'location' | 'seo'>('basic');

  const { data, isLoading } = useQuery({
    queryKey: ['destinations', page, search],
    queryFn: () => axios.get('/destinations', { params: { page: page + 1, limit: 20, search } }).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d: Partial<Destination>) =>
      d.id ? axios.put(`/destinations/${d.id}`, d) : axios.post('/destinations', d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['destinations'] });
      setModalOpen(false);
      toast.success(editing ? 'Destination updated' : 'Destination created');
    },
    onError: () => toast.error('Failed to save destination'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/destinations/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['destinations'] });
      setDeleteTarget(null);
      toast.success('Destination deleted');
    },
    onError: () => toast.error('Failed to delete destination'),
  });

  const openCreate = useCallback(() => {
    setForm(BLANK);
    setEditing(false);
    setActiveTab('basic');
    setModalOpen(true);
  }, []);

  const openEdit = useCallback((d: Destination) => {
    setForm(d);
    setEditing(true);
    setActiveTab('basic');
    setModalOpen(true);
  }, []);

  const field = (k: keyof Destination) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const columns = [
    col.accessor('name', {
      header: 'Destination',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {i.row.original.images?.[0]
            ? <img src={i.row.original.images[0]} alt="" style={{ width: 36, height: 36, borderRadius: 7, objectFit: 'cover', background: '#1e2029' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            : <div style={{ width: 36, height: 36, borderRadius: 7, background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MapPin size={14} /></div>
          }
          <div>
            <div style={{ fontWeight: 500, fontSize: '0.875rem' }}>{i.getValue()}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{i.row.original.city}, {i.row.original.country}</div>
          </div>
        </div>
      ),
    }),
    col.accessor('category', { header: 'Category', cell: i => <span className="badge badge-purple">{i.getValue()}</span> }),
    col.accessor('rating', {
      header: 'Rating',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <Star size={13} fill="var(--color-warning)" color="var(--color-warning)" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.875rem' }}>{Number(i.getValue()).toFixed(1)}</span>
        </div>
      ),
    }),
    col.accessor('bookingCount', {
      header: 'Bookings',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(i.getValue())}</span>,
    }),
    col.accessor('status', {
      header: 'Status',
      cell: i => <StatusBadge status={i.getValue()} />,
    }),
    col.accessor('updatedAt', { header: 'Updated', cell: i => formatDate(i.getValue()) }),
    col.display({
      id: 'actions',
      header: '',
      cell: i => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(i.row.original)} title="Edit"><Pencil size={14} /></button>
          <button
            className="btn btn-ghost btn-sm"
            style={{ color: 'var(--color-danger)' }}
            onClick={() => setDeleteTarget(i.row.original)}
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    }),
  ];

  const rows: Destination[] = data?.data ?? [];
  const total: number = data?.total ?? 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Destinations"
        subtitle={`${formatNumber(total)} total destinations`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm">
              <Upload size={14} /> Bulk Import
            </button>
            <button className="btn btn-primary btn-sm" onClick={openCreate}>
              <Plus size={14} /> New Destination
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
        exportFileName="destinations"
      />

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" style={{ width: 640, maxHeight: '80vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Destination' : 'New Destination'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setModalOpen(false)}>×</button>
            </div>

            {/* Tabs */}
            <div className="tabs-list" style={{ margin: '0 0 20px' }}>
              {(['basic', 'location', 'seo'] as const).map(t => (
                <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            {activeTab === 'basic' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="label">Name *</label>
                    <input className="input" value={form.name ?? ''} onChange={field('name')} placeholder="Destination name" />
                  </div>
                  <div>
                    <label className="label">Category</label>
                    <select className="input" value={form.category ?? 'City'} onChange={field('category')}>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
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
                  <textarea className="input" rows={4} value={form.description ?? ''} onChange={field('description')} placeholder="Write a description..." style={{ resize: 'vertical' }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="label">Best Season</label>
                    <select className="input" value={form.bestSeason?.[0] ?? ''} onChange={e => setForm(f => ({ ...f, bestSeason: [e.target.value] }))}>
                      <option value="">Select season</option>
                      {SEASONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Status</label>
                    <select className="input" value={form.status ?? 'draft'} onChange={field('status')}>
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'location' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
                <div>
                  <label className="label">Tags (comma-separated)</label>
                  <input className="input" value={(form.tags ?? []).join(', ')} onChange={e => setForm(f => ({ ...f, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))} placeholder="beaches, snorkeling, family-friendly" />
                </div>
                <div>
                  <label className="label">Image URLs (one per line)</label>
                  <textarea className="input" rows={3} value={(form.images ?? []).join('\n')} onChange={e => setForm(f => ({ ...f, images: e.target.value.split('\n').map(s => s.trim()).filter(Boolean) }))} placeholder="https://..." style={{ resize: 'vertical' }} />
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label className="label">SEO Title</label>
                  <input className="input" value={form.seoTitle ?? ''} onChange={field('seoTitle')} placeholder="SEO title (60 chars max)" maxLength={60} />
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 4 }}>{(form.seoTitle?.length ?? 0)}/60</div>
                </div>
                <div>
                  <label className="label">SEO Description</label>
                  <textarea className="input" rows={3} value={form.seoDescription ?? ''} onChange={field('seoDescription')} placeholder="Meta description (160 chars max)" maxLength={160} style={{ resize: 'vertical' }} />
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: 4 }}>{(form.seoDescription?.length ?? 0)}/160</div>
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => saveMutation.mutate(form)}
                disabled={saveMutation.isPending || !form.name || !form.country || !form.city}
              >
                {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmModal
          title="Delete Destination"
          message={`Are you sure you want to delete "${deleteTarget.name}"? All associated data will be permanently removed.`}
          isDestructive
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

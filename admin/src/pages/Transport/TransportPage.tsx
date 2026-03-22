import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Pencil, Trash2, Route } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatNumber } from '@/lib/utils';
import type { TransportProvider, TransportRoute } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<TransportProvider>();
const routeCol = createColumnHelper<TransportRoute>();

const BLANK_PROVIDER: Partial<TransportProvider> = {
  name: '', type: 'bus', country: '', city: '', email: '', phone: '',
  status: 'active', routes: [], cancellationPolicy: '',
};

const BLANK_ROUTE: Partial<TransportRoute> = {
  fromCity: '', toCity: '', fromCountry: '', toCountry: '',
  distanceKm: 0, durationMinutes: 0, priceAdult: 0, priceChild: 0,
  departureTime: '', arrivalTime: '', frequency: 'daily', status: 'active',
};

const TRANSPORT_TYPES = ['bus', 'train', 'ferry', 'flight', 'taxi', 'cable-car'];

export default function TransportPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [selectedProvider, setSelectedProvider] = useState<TransportProvider | null>(null);
  const [providerModal, setProviderModal] = useState(false);
  const [routeModal, setRouteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TransportProvider | null>(null);
  const [form, setForm] = useState<Partial<TransportProvider>>(BLANK_PROVIDER);
  const [routeForm, setRouteForm] = useState<Partial<TransportRoute>>(BLANK_ROUTE);
  const [editing, setEditing] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['transport', page, search],
    queryFn: () => axios.get('/transport', { params: { page: page + 1, limit: 20, search } }).then(r => r.data),
  });

  const saveMutation = useMutation({
    mutationFn: (d: Partial<TransportProvider>) =>
      d.id ? axios.put(`/transport/${d.id}`, d) : axios.post('/transport', d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transport'] });
      setProviderModal(false);
      toast.success(editing ? 'Provider updated' : 'Provider created');
    },
    onError: () => toast.error('Failed to save provider'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/transport/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transport'] });
      setDeleteTarget(null);
      toast.success('Provider deleted');
    },
  });

  const openCreate = useCallback(() => { setForm(BLANK_PROVIDER); setEditing(false); setProviderModal(true); }, []);
  const openEdit = useCallback((p: TransportProvider) => { setForm(p); setEditing(true); setProviderModal(true); }, []);
  const field = (k: keyof TransportProvider) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));
  const routeField = (k: keyof TransportRoute) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setRouteForm(f => ({ ...f, [k]: e.target.value }));

  const rows: TransportProvider[] = data?.data ?? [];
  const total: number = data?.total ?? 0;

  const TYPE_ICON_MAP: Record<string, string> = {
    bus: '🚌', train: '🚂', ferry: '⛴️', flight: '✈️', taxi: '🚕', 'cable-car': '🚡',
  };

  const columns = [
    col.accessor('name', {
      header: 'Provider',
      cell: i => (
        <button
          className="btn btn-ghost btn-sm"
          style={{ justifyContent: 'flex-start', gap: 8, padding: 0, fontWeight: 500 }}
          onClick={() => setSelectedProvider(i.row.original)}
        >
          <span style={{ fontSize: '1.125rem' }}>{TYPE_ICON_MAP[i.row.original.type] ?? '🚗'}</span>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.875rem' }}>{i.getValue()}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{i.row.original.city}, {i.row.original.country}</div>
          </div>
        </button>
      ),
    }),
    col.accessor('type', {
      header: 'Type',
      cell: i => <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>{i.getValue()}</span>,
    }),
    col.accessor('routes', {
      header: 'Routes',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)' }}>{i.getValue().length}</span>,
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

  const routeColumns = [
    routeCol.display({
      id: 'route',
      header: 'Route',
      cell: i => (
        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>
          {i.row.original.fromCity} → {i.row.original.toCity}
        </span>
      ),
    }),
    routeCol.accessor('distanceKm', { header: 'Distance', cell: i => `${i.getValue()} km` }),
    routeCol.accessor('durationMinutes', { header: 'Duration', cell: i => `${Math.floor(i.getValue() / 60)}h ${i.getValue() % 60}m` }),
    routeCol.accessor('priceAdult', { header: 'Adult Price', cell: i => `$${i.getValue()}` }),
    routeCol.accessor('frequency', {
      header: 'Frequency',
      cell: i => <span className="badge badge-green" style={{ textTransform: 'capitalize' }}>{i.getValue()}</span>,
    }),
    routeCol.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Transport Providers"
        subtitle={`${formatNumber(total)} providers registered`}
        actions={
          <button className="btn btn-primary btn-sm" onClick={openCreate}>
            <Plus size={14} /> Add Provider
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
        exportFileName="transport-providers"
      />

      {/* Provider routes panel */}
      {selectedProvider && (
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                {TYPE_ICON_MAP[selectedProvider.type]} {selectedProvider.name} — Routes
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                {selectedProvider.routes.length} route{selectedProvider.routes.length !== 1 ? 's' : ''}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary btn-sm" onClick={() => { setRouteForm(BLANK_ROUTE); setRouteModal(true); }}>
                <Route size={14} /> Add Route
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedProvider(null)}>✕</button>
            </div>
          </div>
          <DataTable
            columns={routeColumns}
            data={selectedProvider.routes}
            isLoading={false}
            totalCount={selectedProvider.routes.length}
            exportFileName={`routes-${selectedProvider.id}`}
          />
          {selectedProvider.cancellationPolicy && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Cancellation Policy</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{selectedProvider.cancellationPolicy}</div>
            </div>
          )}
        </div>
      )}

      {/* Provider Modal */}
      {providerModal && (
        <div className="modal-overlay" onClick={() => setProviderModal(false)}>
          <div className="modal" style={{ width: 520 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editing ? 'Edit Provider' : 'Add Provider'}</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setProviderModal(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Company Name *</label>
                  <input className="input" value={form.name ?? ''} onChange={field('name')} />
                </div>
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={form.type ?? 'bus'} onChange={field('type')}>
                    {TRANSPORT_TYPES.map(t => <option key={t} value={t} style={{ textTransform: 'capitalize' }}>{t}</option>)}
                  </select>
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
                  <label className="label">Email</label>
                  <input className="input" type="email" value={form.email ?? ''} onChange={field('email')} />
                </div>
                <div>
                  <label className="label">Phone</label>
                  <input className="input" value={form.phone ?? ''} onChange={field('phone')} />
                </div>
              </div>
              <div>
                <label className="label">Cancellation Policy</label>
                <textarea className="input" rows={3} value={form.cancellationPolicy ?? ''} onChange={field('cancellationPolicy')} style={{ resize: 'vertical' }} placeholder="Describe cancellation terms..." />
              </div>
              <div>
                <label className="label">Status</label>
                <select className="input" value={form.status ?? 'active'} onChange={field('status')}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setProviderModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => saveMutation.mutate(form)} disabled={saveMutation.isPending || !form.name}>
                {saveMutation.isPending ? 'Saving…' : editing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Route Modal */}
      {routeModal && (
        <div className="modal-overlay" onClick={() => setRouteModal(false)}>
          <div className="modal" style={{ width: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Route</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setRouteModal(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">From City</label>
                  <input className="input" value={routeForm.fromCity ?? ''} onChange={routeField('fromCity')} />
                </div>
                <div>
                  <label className="label">To City</label>
                  <input className="input" value={routeForm.toCity ?? ''} onChange={routeField('toCity')} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Distance (km)</label>
                  <input className="input" type="number" min={0} value={routeForm.distanceKm ?? 0} onChange={e => setRouteForm(f => ({ ...f, distanceKm: parseFloat(e.target.value) || 0 }))} />
                </div>
                <div>
                  <label className="label">Duration (min)</label>
                  <input className="input" type="number" min={0} value={routeForm.durationMinutes ?? 0} onChange={e => setRouteForm(f => ({ ...f, durationMinutes: parseInt(e.target.value) || 0 }))} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Adult Price ($)</label>
                  <input className="input" type="number" min={0} value={routeForm.priceAdult ?? 0} onChange={e => setRouteForm(f => ({ ...f, priceAdult: parseFloat(e.target.value) || 0 }))} />
                </div>
                <div>
                  <label className="label">Child Price ($)</label>
                  <input className="input" type="number" min={0} value={routeForm.priceChild ?? 0} onChange={e => setRouteForm(f => ({ ...f, priceChild: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Departure Time</label>
                  <input className="input" type="time" value={routeForm.departureTime ?? ''} onChange={routeField('departureTime')} />
                </div>
                <div>
                  <label className="label">Frequency</label>
                  <select className="input" value={routeForm.frequency ?? 'daily'} onChange={routeField('frequency')}>
                    {['daily', 'weekly', 'twice-daily', 'thrice-weekly', 'on-demand'].map(f => (
                      <option key={f} value={f} style={{ textTransform: 'capitalize' }}>{f}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setRouteModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => {
                if (selectedProvider) {
                  const newRoute: TransportRoute = { id: `rt-${Date.now()}`, ...routeForm, providerId: selectedProvider.id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as TransportRoute;
                  saveMutation.mutate({ ...selectedProvider, routes: [...selectedProvider.routes, newRoute] });
                  setRouteModal(false);
                }
              }}>
                Add Route
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Provider"
          message={`Delete "${deleteTarget.name}"? All associated routes will also be removed.`}
          isDestructive
          isLoading={deleteMutation.isPending}
          onConfirm={() => deleteMutation.mutate(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

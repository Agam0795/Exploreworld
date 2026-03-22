import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Calendar, CreditCard, RefreshCw, Download, X, CheckCircle } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import ConfirmModal from '@/components/common/ConfirmModal';
import { formatDate, formatCurrency } from '@/lib/utils';
import { exportToExcel, exportToPDF } from '@/lib/export';
import type { Booking } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Booking>();

const STATUS_FLOW: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
  refunded: [],
};

const TYPE_LABELS: Record<string, string> = {
  destination: 'Destination',
  hotel: 'Hotel',
  guide: 'Guide',
};

const TYPE_COLORS: Record<string, string> = {
  destination: 'var(--color-brand)',
  hotel: 'var(--color-success)',
  guide: 'var(--color-purple)',
};

export default function BookingsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [detailDrawer, setDetailDrawer] = useState<Booking | null>(null);
  const [refundTarget, setRefundTarget] = useState<Booking | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newBooking, setNewBooking] = useState({ bookingType: 'destination', userId: '', amount: '', notes: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['bookings', page, search, statusFilter, typeFilter, dateFrom, dateTo],
    queryFn: () => axios.get('/bookings', {
      params: { page: page + 1, limit: 20, search, status: statusFilter || undefined, type: typeFilter || undefined, from: dateFrom || undefined, to: dateTo || undefined },
    }).then(r => r.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => axios.put(`/bookings/${id}`, { status }),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      toast.success(`Booking ${status}`);
    },
    onError: () => toast.error('Failed to update status'),
  });

  const refundMutation = useMutation({
    mutationFn: (id: string) => axios.post(`/bookings/${id}/refund`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      setRefundTarget(null);
      setDetailDrawer(null);
      toast.success('Refund initiated');
    },
    onError: () => toast.error('Refund failed'),
  });

  const createMutation = useMutation({
    mutationFn: (b: typeof newBooking) => axios.post('/bookings', b),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['bookings'] });
      setCreateOpen(false);
      toast.success('Booking created');
    },
    onError: () => toast.error('Failed to create booking'),
  });

  const rows: Booking[] = data?.data ?? [];
  const total: number = data?.total ?? 0;

  const handleExportExcel = useCallback(() => exportToExcel(rows.map(b => ({
    id: b.id, type: b.bookingType, user: b.userId, amount: b.totalAmount,
    status: b.status, date: b.startDate,
  })), 'bookings'), [rows]);

  const handleExportPDF = useCallback(() => exportToPDF(
    rows.map(b => [b.id, b.bookingType, b.status, formatCurrency(b.totalAmount), formatDate(b.startDate)]),
    ['ID', 'Type', 'Status', 'Amount', 'Date'],
    'Bookings Report',
  ), [rows]);

  const columns = [
    col.accessor('id', {
      header: 'Booking ID',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>{i.getValue().slice(0, 12)}…</span>,
    }),
    col.accessor('bookingType', {
      header: 'Type',
      cell: i => (
        <span className="badge" style={{
          background: `${TYPE_COLORS[i.getValue()]}20`,
          color: TYPE_COLORS[i.getValue()],
          border: `1px solid ${TYPE_COLORS[i.getValue()]}30`,
        }}>
          {TYPE_LABELS[i.getValue()] ?? i.getValue()}
        </span>
      ),
    }),
    col.accessor('totalAmount', {
      header: 'Amount',
      cell: i => <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{formatCurrency(i.getValue())}</span>,
    }),
    col.accessor('status', {
      header: 'Status',
      cell: i => {
        const next = STATUS_FLOW[i.getValue()] ?? [];
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <StatusBadge status={i.getValue()} />
            {next.length > 0 && (
              <select
                className="input"
                style={{ padding: '2px 6px', width: 'auto', fontSize: '0.72rem' }}
                defaultValue=""
                onChange={e => {
                  if (e.target.value) {
                    statusMutation.mutate({ id: i.row.original.id, status: e.target.value });
                    e.target.value = '';
                  }
                }}
              >
                <option value="">Change →</option>
                {next.map(s => <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>)}
              </select>
            )}
          </div>
        );
      },
    }),
    col.accessor('startDate', { header: 'Start Date', cell: i => formatDate(i.getValue()) }),
    col.accessor('endDate', { header: 'End Date', cell: i => formatDate(i.getValue()) }),
    col.accessor('payment', {
      header: 'Paid',
      cell: i => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {i.getValue().isPaid
            ? <CheckCircle size={13} color="var(--color-success)" />
            : <X size={13} color="var(--color-danger)" />
          }
          <span style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>{i.getValue().method}</span>
        </div>
      ),
    }),
    col.display({
      id: 'actions', header: '',
      cell: i => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="btn btn-ghost btn-sm" title="View" onClick={() => setDetailDrawer(i.row.original)}>
            <CreditCard size={14} />
          </button>
          {['completed', 'confirmed'].includes(i.row.original.status) && (
            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-warning)' }} title="Refund" onClick={() => setRefundTarget(i.row.original)}>
              <RefreshCw size={14} />
            </button>
          )}
        </div>
      ),
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Bookings"
        subtitle={`${total} total bookings`}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-secondary btn-sm" onClick={handleExportExcel}><Download size={14} /> Excel</button>
            <button className="btn btn-secondary btn-sm" onClick={handleExportPDF}><Download size={14} /> PDF</button>
            <button className="btn btn-primary btn-sm" onClick={() => setCreateOpen(true)}><Plus size={14} /> New Booking</button>
          </div>
        }
      />

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <select className="input" style={{ width: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {['pending', 'confirmed', 'completed', 'cancelled', 'refunded'].map(s => (
            <option key={s} value={s} style={{ textTransform: 'capitalize' }}>{s}</option>
          ))}
        </select>
        <select className="input" style={{ width: 140 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">All Types</option>
          <option value="destination">Destination</option>
          <option value="hotel">Hotel</option>
          <option value="guide">Guide</option>
        </select>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Calendar size={14} color="var(--color-text-muted)" />
          <input className="input" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} style={{ width: 145 }} />
          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>to</span>
          <input className="input" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} style={{ width: 145 }} />
        </div>
        {(statusFilter || typeFilter || dateFrom || dateTo) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setStatusFilter(''); setTypeFilter(''); setDateFrom(''); setDateTo(''); }}>
            <X size={13} /> Clear filters
          </button>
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
        exportFileName="bookings"
      />

      {/* Booking detail drawer */}
      {detailDrawer && (
        <>
          <div className="modal-overlay" onClick={() => setDetailDrawer(null)} />
          <div className="drawer">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, fontSize: '1.0625rem' }}>Booking Details</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setDetailDrawer(null)}>×</button>
            </div>

            {/* Type + Status */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <span className="badge" style={{ background: `${TYPE_COLORS[detailDrawer.bookingType]}20`, color: TYPE_COLORS[detailDrawer.bookingType] }}>
                {TYPE_LABELS[detailDrawer.bookingType]}
              </span>
              <StatusBadge status={detailDrawer.status} />
            </div>

            {/* Timeline */}
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>
                Booking Timeline
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Created', date: detailDrawer.createdAt },
                  { label: 'Check-in', date: detailDrawer.startDate },
                  { label: 'Check-out', date: detailDrawer.endDate },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                    <span style={{ color: 'var(--color-text-muted)' }}>{item.label}</span>
                    <span>{formatDate(item.date)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment summary */}
            <div style={{ padding: '14px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)', marginBottom: 16 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                Payment Summary
              </div>
              {[
                { label: 'Base Amount', value: formatCurrency(detailDrawer.totalAmount * 0.85) },
                { label: 'Platform Fee', value: formatCurrency(detailDrawer.totalAmount * 0.1) },
                { label: 'Tax', value: formatCurrency(detailDrawer.totalAmount * 0.05) },
                { label: 'Total', value: formatCurrency(detailDrawer.totalAmount), bold: true },
              ].map(row => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: 6 }}>
                  <span style={{ color: 'var(--color-text-muted)' }}>{row.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: row.bold ? 700 : 400, color: row.bold ? 'var(--color-success)' : 'inherit' }}>{row.value}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid var(--color-border)', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Payment Method</span>
                <span style={{ textTransform: 'capitalize', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <CreditCard size={12} />
                  {detailDrawer.payment.method}
                </span>
              </div>
            </div>

            {detailDrawer.notes && (
              <div style={{ marginBottom: 16, padding: '12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Notes</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{detailDrawer.notes}</div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8 }}>
              {['completed', 'confirmed'].includes(detailDrawer.status) && (
                <button className="btn btn-warning" style={{ flex: 1 }} onClick={() => setRefundTarget(detailDrawer)}>
                  <RefreshCw size={14} /> Refund
                </button>
              )}
              {STATUS_FLOW[detailDrawer.status]?.includes('cancelled') && (
                <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => statusMutation.mutate({ id: detailDrawer.id, status: 'cancelled' })}>
                  <X size={14} /> Cancel
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Create booking modal */}
      {createOpen && (
        <div className="modal-overlay" onClick={() => setCreateOpen(false)}>
          <div className="modal" style={{ width: 460 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Manual Booking</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setCreateOpen(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Booking Type</label>
                <select className="input" value={newBooking.bookingType} onChange={e => setNewBooking(b => ({ ...b, bookingType: e.target.value }))}>
                  <option value="destination">Destination</option>
                  <option value="hotel">Hotel</option>
                  <option value="guide">Guide</option>
                </select>
              </div>
              <div>
                <label className="label">User ID</label>
                <input className="input" value={newBooking.userId} onChange={e => setNewBooking(b => ({ ...b, userId: e.target.value }))} placeholder="user-xxx" />
              </div>
              <div>
                <label className="label">Amount ($)</label>
                <input className="input" type="number" min={0} value={newBooking.amount} onChange={e => setNewBooking(b => ({ ...b, amount: e.target.value }))} />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea className="input" rows={3} value={newBooking.notes} onChange={e => setNewBooking(b => ({ ...b, notes: e.target.value }))} style={{ resize: 'vertical' }} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={() => createMutation.mutate(newBooking)} disabled={createMutation.isPending || !newBooking.userId}>
                {createMutation.isPending ? 'Creating…' : 'Create Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund confirm */}
      {refundTarget && (
        <ConfirmModal
          title="Process Refund"
          message={`Issue a full refund of ${formatCurrency(refundTarget.totalAmount)} for booking ${refundTarget.id.slice(0, 12)}? This action cannot be reversed.`}
          isDestructive
          isLoading={refundMutation.isPending}
          onConfirm={() => refundMutation.mutate(refundTarget.id)}
          onCancel={() => setRefundTarget(null)}
        />
      )}
    </div>
  );
}

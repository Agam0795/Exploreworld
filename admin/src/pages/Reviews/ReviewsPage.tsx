import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { Flag, CheckCircle, XCircle, Pencil, Star, Filter, Image } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import DataTable from '@/components/common/DataTable';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDate, formatNumber } from '@/lib/utils';
import type { Review } from '@/types';
import toast from 'react-hot-toast';

const col = createColumnHelper<Review>();

const SPAM_KEYWORDS = ['fake', 'scam', 'fraud', 'cheat', 'spam'];

function SpamScore({ text }: { text: string }) {
  const lower = text.toLowerCase();
  const score = SPAM_KEYWORDS.filter(k => lower.includes(k)).length;
  const pct = Math.min(score * 25, 100);
  return (
    <div style={{ minWidth: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 3 }}>
        <span style={{ color: pct > 50 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>{pct}%</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: pct > 50 ? 'var(--color-danger)' : pct > 25 ? 'var(--color-warning)' : 'var(--color-success)' }} />
      </div>
    </div>
  );
}

export default function ReviewsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'flagged' | 'rejected'>('pending');
  const [editTarget, setEditTarget] = useState<Review | null>(null);
  const [editContent, setEditContent] = useState('');
  const [selectedImages, setSelectedImages] = useState<Review | null>(null);
  const [keywordCfg, setKeywordCfg] = useState(SPAM_KEYWORDS.join(', '));
  const [showKeywordEditor, setShowKeywordEditor] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['reviews', page, search, activeTab],
    queryFn: () => axios.get('/reviews', { params: { page: page + 1, limit: 20, search, status: activeTab } }).then(r => r.data),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => axios.put(`/reviews/${id}`, { status }),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      toast.success(`Review ${status}`);
    },
  });

  const editMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) => axios.put(`/reviews/${id}`, { comment }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['reviews'] });
      setEditTarget(null);
      toast.success('Review updated');
    },
  });

  const rows: Review[] = data?.data ?? [];
  const total: number = data?.total ?? 0;

  const columns = [
    col.display({
      id: 'user',
      header: 'Reviewer',
      cell: i => {
        const r = i.row.original;
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: `hsl(${(r.userId.charCodeAt(3) * 53) % 360}, 55%, 35%)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8125rem', fontWeight: 700, flexShrink: 0,
            }}>
              {r.userId.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{r.userId.slice(0, 12)}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>{r.bookingType}</div>
            </div>
          </div>
        );
      },
    }),
    col.accessor('rating', {
      header: 'Rating',
      cell: i => (
        <div style={{ display: 'flex', gap: 2 }}>
          {Array.from({ length: 5 }, (_, idx) => (
            <Star key={idx} size={11} fill={idx < i.getValue() ? 'var(--color-warning)' : 'transparent'} color={idx < i.getValue() ? 'var(--color-warning)' : 'var(--color-border)'} />
          ))}
        </div>
      ),
    }),
    col.accessor('comment', {
      header: 'Review',
      cell: i => (
        <div style={{ maxWidth: 300 }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', margin: 0 }}>
            {i.getValue()}
          </p>
          {i.row.original.images?.length > 0 && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 4, padding: '2px 6px', fontSize: '0.72rem' }} onClick={() => setSelectedImages(i.row.original)}>
              <Image size={11} /> {i.row.original.images.length} photo{i.row.original.images.length !== 1 ? 's' : ''}
            </button>
          )}
        </div>
      ),
    }),
    col.accessor('comment', {
      id: 'spam',
      header: 'Spam Score',
      cell: i => <SpamScore text={i.getValue()} />,
    }),
    col.accessor('status', { header: 'Status', cell: i => <StatusBadge status={i.getValue()} /> }),
    col.accessor('createdAt', { header: 'Date', cell: i => formatDate(i.getValue()) }),
    col.display({
      id: 'actions',
      header: 'Actions',
      cell: i => {
        const r = i.row.original;
        return (
          <div style={{ display: 'flex', gap: 4 }}>
            {r.status !== 'approved' && (
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--color-success)' }}
                title="Approve"
                onClick={() => statusMutation.mutate({ id: r.id, status: 'approved' })}
              >
                <CheckCircle size={14} />
              </button>
            )}
            {r.status !== 'rejected' && (
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--color-danger)' }}
                title="Reject"
                onClick={() => statusMutation.mutate({ id: r.id, status: 'rejected' })}
              >
                <XCircle size={14} />
              </button>
            )}
            {r.status !== 'flagged' && (
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--color-warning)' }}
                title="Flag"
                onClick={() => statusMutation.mutate({ id: r.id, status: 'flagged' })}
              >
                <Flag size={14} />
              </button>
            )}
            <button
              className="btn btn-ghost btn-sm"
              title="Edit"
              onClick={() => { setEditTarget(r); setEditContent(r.comment); }}
            >
              <Pencil size={14} />
            </button>
          </div>
        );
      },
    }),
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Reviews & Moderation"
        subtitle={`${formatNumber(total)} reviews in this queue`}
        actions={
          <button className="btn btn-secondary btn-sm" onClick={() => setShowKeywordEditor(v => !v)}>
            <Filter size={14} /> Spam Keywords
          </button>
        }
      />

      {/* Keyword editor dropdown */}
      {showKeywordEditor && (
        <div className="card" style={{ padding: 16 }}>
          <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 8 }}>Spam Detection Keywords</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              value={keywordCfg}
              onChange={e => setKeywordCfg(e.target.value)}
              placeholder="Comma-separated keywords..."
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary btn-sm" onClick={() => { toast.success('Keywords updated'); setShowKeywordEditor(false); }}>Save</button>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 6 }}>
            Reviews containing these words get a higher spam score.
          </div>
        </div>
      )}

      {/* Queue tabs */}
      <div className="tabs-list">
        {(['pending', 'approved', 'flagged', 'rejected'] as const).map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => { setActiveTab(t); setPage(0); }} style={{ textTransform: 'capitalize' }}>
            {t}
          </button>
        ))}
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
        exportFileName="reviews"
      />

      {/* Photo gallery modal */}
      {selectedImages && (
        <div className="modal-overlay" onClick={() => setSelectedImages(null)}>
          <div className="modal" style={{ width: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">UGC Photos</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectedImages(null)}>×</button>
            </div>
            {selectedImages.images?.length > 0 ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {selectedImages.images.map((img, i) => (
                  <img
                    key={i} src={img} alt={`Review photo ${i + 1}`}
                    style={{ width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 8, background: 'var(--color-bg-elevated)' }}
                    onError={e => { (e.target as HTMLImageElement).style.background = 'var(--color-bg-elevated)'; }}
                  />
                ))}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--color-text-muted)' }}>No photos attached</div>
            )}
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setSelectedImages(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit review modal */}
      {editTarget && (
        <div className="modal-overlay" onClick={() => setEditTarget(null)}>
          <div className="modal" style={{ width: 480 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Review</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditTarget(null)}>×</button>
            </div>
            <div>
              <label className="label">Review Text</label>
              <textarea
                className="input"
                rows={5}
                value={editContent}
                onChange={e => setEditContent(e.target.value)}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setEditTarget(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => editMutation.mutate({ id: editTarget.id, comment: editContent })}
                disabled={editMutation.isPending || !editContent.trim()}
              >
                {editMutation.isPending ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

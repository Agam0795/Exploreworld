import { useState } from 'react';
import { Bell, Mail, MessageSquare, Users, UserCheck, Send, Clock, CheckCircle2, BarChart2, Plus, Trash2, Edit3 } from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDate, generateId } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Types ────────────────────────────────────────────────────────────────────

type NotifType = 'push' | 'email' | 'sms';
type NotifTarget = 'all' | 'segment' | 'individual';

interface NotifDraft {
  title: string;
  message: string;
  type: NotifType;
  target: NotifTarget;
  userId: string;
  scheduled: string;
}

interface NotifTemplate {
  id: string;
  name: string;
  type: NotifType;
  subject: string;
  body: string;
  lastUsed: string;
  active: boolean;
}

interface NotifHistory {
  id: string;
  title: string;
  type: NotifType;
  recipients: number;
  sentAt: string;
  openRate: number;
  ctr: number;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const INIT_TEMPLATES: NotifTemplate[] = [
  { id: 't1', name: 'Welcome Email', type: 'email', subject: 'Welcome to ExploreWorld! 🌍', body: 'Hi {{name}}, welcome aboard! Start discovering amazing destinations today.', lastUsed: '2025-02-12T00:00:00Z', active: true },
  { id: 't2', name: 'Booking Confirmation', type: 'push', subject: 'Booking Confirmed', body: 'Your trip to {{destination}} on {{date}} is confirmed!', lastUsed: '2025-02-20T00:00:00Z', active: true },
  { id: 't3', name: 'Guide Approved SMS', type: 'sms', subject: '', body: 'Hi {{name}}, your guide profile is verified. You can now receive booking requests!', lastUsed: '2025-02-08T00:00:00Z', active: true },
  { id: 't4', name: 'Review Reminder Push', type: 'push', subject: 'How was your trip?', body: 'Share your experience at {{destination}} and earn 50 loyalty points.', lastUsed: '2025-01-30T00:00:00Z', active: false },
];

const INIT_HISTORY: NotifHistory[] = [
  { id: 'h1', title: 'Winter Sale 2025', type: 'push', recipients: 8420, sentAt: '2025-02-15T10:30:00Z', openRate: 42, ctr: 18 },
  { id: 'h2', title: 'New Destinations: Patagonia', type: 'email', recipients: 6300, sentAt: '2025-02-10T09:00:00Z', openRate: 55, ctr: 22 },
  { id: 'h3', title: 'App Update Announcement', type: 'sms', recipients: 3100, sentAt: '2025-02-05T14:00:00Z', openRate: 71, ctr: 34 },
  { id: 'h4', title: 'Valentine Day Offers', type: 'push', recipients: 9800, sentAt: '2025-02-14T08:00:00Z', openRate: 38, ctr: 21 },
];

const SEGMENTS = ['All tourists', 'New users (7 days)', 'Inactive 30+ days', 'High-value bookers', 'Guide applicants'];

const TYPE_ICONS: Record<NotifType, React.ReactNode> = {
  push: <Bell size={14} />,
  email: <Mail size={14} />,
  sms: <MessageSquare size={14} />,
};

const TARGET_ICONS: Record<NotifTarget, React.ReactNode> = {
  all: <Users size={14} />,
  segment: <UserCheck size={14} />,
  individual: <Bell size={14} />,
};

const BANNER_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

function typeColor(type: NotifType) {
  return type === 'push' ? 'badge-blue' : type === 'email' ? 'badge-purple' : 'badge-green';
}

// ─── Content ──────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<'send' | 'templates' | 'history' | 'banner'>('send');
  const [templates, setTemplates] = useState<NotifTemplate[]>(INIT_TEMPLATES);
  const [history] = useState<NotifHistory[]>(INIT_HISTORY);
  const [editTmpl, setEditTmpl] = useState<NotifTemplate | null>(null);
  const [bannerText, setBannerText] = useState('🎉 New destinations added for Summer 2025! Explore now.');
  const [bannerColor, setBannerColor] = useState(BANNER_COLORS[0]);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [draft, setDraft] = useState<NotifDraft>({
    title: '', message: '', type: 'push', target: 'all', userId: '', scheduled: '',
  });
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!draft.title || !draft.message) { toast.error('Title and message are required'); return; }
    setSending(true);
    await new Promise(r => setTimeout(r, 1200));
    setSending(false);
    toast.success(draft.scheduled ? 'Notification scheduled' : 'Notification sent!');
    setDraft({ title: '', message: '', type: 'push', target: 'all', userId: '', scheduled: '' });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader title="Notifications & Alerts" subtitle="Send push notifications, emails, SMS and manage in-app banners" />

      <div className="tabs-list">
        {(['send', 'templates', 'history', 'banner'] as const).map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)} style={{ textTransform: 'capitalize' }}>
            {t === 'send' ? 'Send Notification' : t === 'banner' ? 'In-App Banner' : t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* ── SEND ───────────────────────────────────────────────────────── */}
      {activeTab === 'send' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
          {/* Form */}
          <div className="card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 20 }}>Compose Notification</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Type */}
              <div>
                <label className="label">Channel</label>
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  {(['push', 'email', 'sms'] as NotifType[]).map(t => (
                    <button key={t}
                      className={`btn btn-sm ${draft.type === t ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setDraft(d => ({ ...d, type: t }))}
                    >
                      {TYPE_ICONS[t]} &nbsp;{t.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audience */}
              <div>
                <label className="label">Audience</label>
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  {(['all', 'segment', 'individual'] as NotifTarget[]).map(t => (
                    <button key={t}
                      className={`btn btn-sm ${draft.target === t ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => setDraft(d => ({ ...d, target: t }))}
                    >
                      {TARGET_ICONS[t]} &nbsp;{t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {draft.target === 'segment' && (
                <div>
                  <label className="label">Segment</label>
                  <select className="input">
                    {SEGMENTS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
              )}

              {draft.target === 'individual' && (
                <div>
                  <label className="label">User ID or Email</label>
                  <input className="input" placeholder="user@example.com or USR-123" value={draft.userId} onChange={e => setDraft(d => ({ ...d, userId: e.target.value }))} />
                </div>
              )}

              {/* Title */}
              <div>
                <label className="label">Title / Subject</label>
                <input className="input" value={draft.title} onChange={e => setDraft(d => ({ ...d, title: e.target.value }))} placeholder="Notification title" />
              </div>

              {/* Message */}
              <div>
                <label className="label">Message</label>
                <textarea className="input" rows={5} value={draft.message} onChange={e => setDraft(d => ({ ...d, message: e.target.value }))} placeholder="Use {{name}}, {{destination}} as variables…" style={{ resize: 'vertical' }} />
              </div>

              {/* Schedule */}
              <div>
                <label className="label">Schedule (optional)</label>
                <input className="input" type="datetime-local" value={draft.scheduled} onChange={e => setDraft(d => ({ ...d, scheduled: e.target.value }))} />
              </div>

              <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} onClick={handleSend} disabled={sending}>
                {sending ? <span className="loader" /> : <><Send size={14} /> &nbsp;{draft.scheduled ? 'Schedule' : 'Send Now'}</>}
              </button>
            </div>
          </div>

          {/* Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Preview</div>
              {draft.type === 'push' && (
                <div style={{ background: '#1c1f26', borderRadius: 14, padding: 14, border: '1px solid var(--color-border)' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--color-brand)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Bell size={14} color="#fff" />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem' }}>{draft.title || 'Notification Title'}</div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 3 }}>{draft.message || 'Your message will appear here.'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 6 }}>Just now · ExploreWorld</div>
                    </div>
                  </div>
                </div>
              )}
              {draft.type === 'email' && (
                <div style={{ background: '#fff', color: '#111', borderRadius: 10, padding: 16, fontSize: '0.875rem' }}>
                  <div style={{ marginBottom: 10, fontWeight: 700, color: '#111' }}>Subject: {draft.title || '(no subject)'}</div>
                  <hr style={{ border: 'none', borderTop: '1px solid #ddd', marginBottom: 10 }} />
                  <div style={{ color: '#333', whiteSpace: 'pre-wrap' }}>{draft.message || 'Your email body will appear here.'}</div>
                </div>
              )}
              {draft.type === 'sms' && (
                <div style={{ background: 'var(--color-bg-elevated)', borderRadius: 16, padding: 12, fontSize: '0.875rem', maxWidth: 220, wordBreak: 'break-word' }}>
                  {draft.message || 'Your SMS text will appear here.'}
                </div>
              )}
            </div>

            {/* Quick stats */}
            <div className="card" style={{ padding: 16 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Quick Stats</div>
              {[
                { label: 'Total Sent', value: '28,420', icon: <Send size={13} /> },
                { label: 'Avg. Open Rate', value: '46%', icon: <BarChart2 size={13} /> },
                { label: 'Scheduled', value: '3', icon: <Clock size={13} /> },
                { label: 'Delivered', value: '97.2%', icon: <CheckCircle2 size={13} /> },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <span style={{ display: 'flex', gap: 6, alignItems: 'center', color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>{s.icon}{s.label}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── TEMPLATES ──────────────────────────────────────────────────── */}
      {activeTab === 'templates' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={() => setEditTmpl({ id: generateId(), name: '', type: 'push', subject: '', body: '', lastUsed: '', active: true })}>
              <Plus size={14} /> New Template
            </button>
          </div>

          {templates.map(tmpl => (
            <div key={tmpl.id} className="card" style={{ padding: '14px 18px', display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {TYPE_ICONS[tmpl.type]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{tmpl.name}</div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{tmpl.body.slice(0, 80)}…</div>
              </div>
              <span className={`badge ${typeColor(tmpl.type)}`}>{tmpl.type.toUpperCase()}</span>
              <StatusBadge status={tmpl.active ? 'active' : 'inactive'} />
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{tmpl.lastUsed ? formatDate(tmpl.lastUsed) : '—'}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditTmpl({ ...tmpl })}><Edit3 size={14} /></button>
              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => { setTemplates(ts => ts.filter(t => t.id !== tmpl.id)); toast.success('Template deleted'); }}>
                <Trash2 size={14} />
              </button>
            </div>
          ))}

          {/* Edit modal */}
          {editTmpl && (
            <div className="modal-overlay" onClick={() => setEditTmpl(null)}>
              <div className="modal" style={{ width: 520 }} onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3 className="modal-title">{editTmpl.id && templates.find(t => t.id === editTmpl.id) ? 'Edit Template' : 'New Template'}</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditTmpl(null)}>×</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div>
                    <label className="label">Template Name</label>
                    <input className="input" value={editTmpl.name} onChange={e => setEditTmpl(t => t ? { ...t, name: e.target.value } : null)} />
                  </div>
                  <div>
                    <label className="label">Channel</label>
                    <select className="input" value={editTmpl.type} onChange={e => setEditTmpl(t => t ? { ...t, type: e.target.value as NotifType } : null)}>
                      <option value="push">Push</option>
                      <option value="email">Email</option>
                      <option value="sms">SMS</option>
                    </select>
                  </div>
                  {editTmpl.type === 'email' && (
                    <div>
                      <label className="label">Subject</label>
                      <input className="input" value={editTmpl.subject} onChange={e => setEditTmpl(t => t ? { ...t, subject: e.target.value } : null)} />
                    </div>
                  )}
                  <div>
                    <label className="label">Body</label>
                    <textarea className="input" rows={5} value={editTmpl.body} onChange={e => setEditTmpl(t => t ? { ...t, body: e.target.value } : null)} style={{ resize: 'vertical' }} />
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 4 }}>Variables: {'{{name}}'}, {'{{destination}}'}, {'{{date}}'}, {'{{discount}}'}</div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-ghost" onClick={() => setEditTmpl(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => {
                    if (!editTmpl.name) { toast.error('Name required'); return; }
                    setTemplates(ts => ts.some(t => t.id === editTmpl.id) ? ts.map(t => t.id === editTmpl.id ? editTmpl : t) : [...ts, { ...editTmpl, lastUsed: '' }]);
                    setEditTmpl(null);
                    toast.success('Template saved');
                  }}>Save</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── HISTORY ────────────────────────────────────────────────────── */}
      {activeTab === 'history' && (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Channel</th>
                <th>Recipients</th>
                <th>Sent</th>
                <th style={{ width: 140 }}>Open Rate</th>
                <th style={{ width: 140 }}>CTR</th>
              </tr>
            </thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td style={{ fontWeight: 500 }}>{h.title}</td>
                  <td><span className={`badge ${typeColor(h.type)}`}>{h.type.toUpperCase()}</span></td>
                  <td>{h.recipients.toLocaleString()}</td>
                  <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem' }}>{formatDate(h.sentAt)}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${h.openRate}%`, background: '#10b981' }} />
                      </div>
                      <span style={{ fontSize: '0.8125rem', minWidth: 32, textAlign: 'right' }}>{h.openRate}%</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${h.ctr}%`, background: 'var(--color-brand)' }} />
                      </div>
                      <span style={{ fontSize: '0.8125rem', minWidth: 32, textAlign: 'right' }}>{h.ctr}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── IN-APP BANNER ──────────────────────────────────────────────── */}
      {activeTab === 'banner' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
            <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>Banner Creator</h3>

            <div>
              <label className="label">Banner Text</label>
              <input className="input" value={bannerText} onChange={e => setBannerText(e.target.value)} />
            </div>

            <div>
              <label className="label">Accent Color</label>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                {BANNER_COLORS.map(c => (
                  <button key={c} onClick={() => setBannerColor(c)} style={{ width: 32, height: 32, borderRadius: 8, background: c, border: bannerColor === c ? '3px solid white' : '2px solid transparent', cursor: 'pointer', outline: bannerColor === c ? `2px solid ${c}` : 'none' }} />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <label className="label" style={{ margin: 0 }}>Visible</label>
              <button className={`toggle ${bannerVisible ? 'active' : ''}`} onClick={() => setBannerVisible(v => !v)} />
            </div>

            <div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Live Preview</div>
              <div style={{
                borderRadius: 10,
                padding: '12px 20px',
                background: `${bannerColor}22`,
                borderLeft: `4px solid ${bannerColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                opacity: bannerVisible ? 1 : 0.35,
              }}>
                <span style={{ fontSize: '0.9375rem', fontWeight: 500, color: 'var(--color-text-primary)' }}>{bannerText}</span>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-text-muted)' }}>×</button>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" onClick={() => toast.success('Banner settings saved')}>
                <Send size={14} /> &nbsp;Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Zap, ToggleLeft, ToggleRight, TrendingUp, Pin, Calendar, Plus, Trash2 } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import { formatNumber } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Static config data (admin-configurable, no backend endpoint yet) ──────────
// TODO: persist to /ai/rules and /ai/campaigns endpoints when backend adds CRUD
const INITIAL_AI_RULES = [
  {
    id: 'r1', title: 'Trending by Season', description: 'Boost destinations matching current hemisphere season.',
    active: true, abTest: false, ctr: 8.4, impressions: 142000,
  },
  {
    id: 'r2', title: 'User History Affinity', description: 'Recommend based on previously visited destination categories.',
    active: true, abTest: true, ctr: 12.1, impressions: 89300,
  },
  {
    id: 'r3', title: 'Budget Range Match', description: "Show destinations within ±20% of user's average spend.",
    active: false, abTest: false, ctr: 6.7, impressions: 34200,
  },
  {
    id: 'r4', title: 'Review Score Boost', description: 'Prioritize destinations with rating ≥4.5 in last 30 days.',
    active: true, abTest: false, ctr: 9.8, impressions: 210500,
  },
];

const INITIAL_AB_TESTS = [
  { id: 'ab1', name: 'Hero Banner v1 vs v2',  status: 'running',   variantA: 3.2, variantB: 4.8, confidence: 76 },
  { id: 'ab2', name: 'Guide Card Layout',      status: 'running',   variantA: 7.1, variantB: 6.4, confidence: 51 },
  { id: 'ab3', name: 'Price Display Style',    status: 'concluded', variantA: 5.0, variantB: 7.9, confidence: 95 },
];

const INITIAL_CAMPAIGNS = [
  { id: 'c1', name: 'Summer 2025',   startDate: '2025-06-01', endDate: '2025-08-31', status: 'active', destinations: 12 },
  { id: 'c2', name: 'Winter Getaway', startDate: '2025-12-01', endDate: '2026-01-15', status: 'draft',  destinations: 7 },
];

const CTR_DATA = Array.from({ length: 14 }, (_, i) => ({
  day: `Day ${i + 1}`, ctr: (5 + ((i * 1.37) % 8)).toFixed(1),
}));

export default function AISuggestionsPage() {
  const [rules, setRules]       = useState(INITIAL_AI_RULES);
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [newCampaign, setNewCampaign] = useState({ name: '', startDate: '', endDate: '' });
  const [campaignOpen, setCampaignOpen] = useState(false);

  // ── Real API: fetch top destinations for boost/pin list ────────────────────
  const { data: destinationsData, isLoading: destLoading } = useQuery({
    queryKey: ['destinations-boosted'],
    queryFn: () =>
      axios.get('/destinations', { params: { limit: 8, sort: 'bookingCount', order: 'desc', status: 'active' } }).then(r => r.data),
    staleTime: 300_000,
  });

  const rawDestinations: any[] = destinationsData?.data ?? [];

  // Local boost/pin state seeded from real destination data
  const [boosted, setBoosted] = useState<any[]>([]);

  // Sync boosted state whenever fresh destinations arrive
  const [lastDestLength, setLastDestLength] = useState(0);
  if (rawDestinations.length > 0 && rawDestinations.length !== lastDestLength) {
    setLastDestLength(rawDestinations.length);
    setBoosted(
      rawDestinations.map(d => ({
        id:          d._id ?? d.id,
        name:        d.name,
        city:        d.city      ?? d.state ?? '',
        country:     d.country   ?? '',
        boostWeight: 110 + Math.floor(((d.bookingCount ?? 0) % 90)),
        pinned:      (d.rating ?? 0) >= 4.8,
      }))
    );
  }

  const toggleRule = (id: string) => {
    setRules(rs => rs.map(r => r.id === id ? { ...r, active: !r.active } : r));
    toast.success('Rule updated');
  };

  const togglePin     = (id: string) => setBoosted(bs => bs.map(b => b.id === id ? { ...b, pinned: !b.pinned } : b));
  const updateBoost   = (id: string, weight: number) => setBoosted(bs => bs.map(b => b.id === id ? { ...b, boostWeight: weight } : b));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="AI Suggestions"
        subtitle="Configure recommendation engine rules, A/B tests, and seasonal campaigns"
        actions={
          <button className="btn btn-primary btn-sm" onClick={() => setCampaignOpen(true)}>
            <Plus size={14} /> New Campaign
          </button>
        }
      />

      {/* Rule config cards */}
      <div>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>Recommendation Rules</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
          {rules.map(rule => (
            <div key={rule.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Zap size={14} color={rule.active ? 'var(--color-warning)' : 'var(--color-text-muted)'} />
                    {rule.title}
                    {rule.abTest && <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>A/B</span>}
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 3 }}>{rule.description}</div>
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: rule.active ? 'var(--color-success)' : 'var(--color-text-muted)', padding: 4 }}
                  onClick={() => toggleRule(rule.id)}
                  title={rule.active ? 'Disable' : 'Enable'}
                >
                  {rule.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                </button>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: '0.8125rem' }}>
                <div>
                  <span style={{ color: 'var(--color-text-muted)' }}>CTR: </span>
                  <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)', fontWeight: 600 }}>{rule.ctr}%</span>
                </div>
                <div>
                  <span style={{ color: 'var(--color-text-muted)' }}>Impressions: </span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{formatNumber(rule.impressions)}</span>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${rule.ctr * 8}%`, background: rule.active ? 'var(--color-success)' : 'var(--color-border)' }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTR chart */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ fontWeight: 700, marginBottom: 4 }}>Click-through Rate (14 Days)</div>
        <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>Average recommendation CTR</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={CTR_DATA} barSize={16}>
            <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} unit="%" />
            <Tooltip
              contentStyle={{ background: '#1C1F28', border: '1px solid #2A2D38', borderRadius: 8, fontSize: '0.8125rem' }}
              formatter={(v: number) => [`${v}%`, 'CTR']}
            />
            <Bar dataKey="ctr" fill="#8B5CF6" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* A/B Tests */}
      <div>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>A/B Tests</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {INITIAL_AB_TESTS.map(test => (
            <div key={test.id} className="card" style={{ padding: '14px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{test.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    Confidence: <span style={{ fontFamily: 'var(--font-mono)', color: test.confidence >= 95 ? 'var(--color-success)' : test.confidence >= 80 ? 'var(--color-warning)' : 'var(--color-text-primary)' }}>{test.confidence}%</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`badge ${test.status === 'running' ? 'badge-green' : 'badge-purple'}`} style={{ textTransform: 'capitalize' }}>{test.status}</span>
                  {test.status === 'running' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => toast.success('Test concluded')}>Stop</button>
                  )}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {(['A', 'B'] as const).map((variant, vi) => {
                  const ctr = vi === 0 ? test.variantA : test.variantB;
                  const isWinner = test.status === 'concluded' && ctr > (vi === 0 ? test.variantB : test.variantA);
                  return (
                    <div key={variant} style={{ padding: '10px 12px', background: isWinner ? 'rgba(16,185,129,0.07)' : 'var(--color-bg-elevated)', borderRadius: 7, border: `1px solid ${isWinner ? 'rgba(16,185,129,0.2)' : 'var(--color-border)'}` }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>Variant {variant} {isWinner && '🏆'}</span>
                        <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-success)', fontWeight: 700 }}>{ctr}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill" style={{ width: `${ctr * 10}%`, background: isWinner ? 'var(--color-success)' : 'var(--color-brand)' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Boost/pin destinations (seeded from real API) */}
      <div>
        <div style={{ fontWeight: 700, marginBottom: 12 }}>Destination Boost &amp; Pin</div>
        {destLoading ? (
          Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 8 }} />)
        ) : boosted.length === 0 ? (
          <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px 0' }}>No destinations found</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {boosted.map(dest => (
              <div key={dest.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 14px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: `1px solid ${dest.pinned ? 'rgba(59,130,246,0.25)' : 'var(--color-border)'}` }}>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ color: dest.pinned ? 'var(--color-brand)' : 'var(--color-text-muted)', padding: 4 }}
                  onClick={() => togglePin(dest.id)}
                  title={dest.pinned ? 'Unpin' : 'Pin to top'}
                >
                  <Pin size={14} />
                </button>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{dest.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)' }}>{dest.city}{dest.city && dest.country ? ', ' : ''}{dest.country}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Boost:</span>
                  <input
                    type="number" min={100} max={300}
                    value={dest.boostWeight}
                    onChange={e => updateBoost(dest.id, parseInt(e.target.value) || 100)}
                    style={{ width: 60, textAlign: 'center', padding: '3px 6px', borderRadius: 5, background: 'var(--color-bg-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)', fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>%</span>
                </div>
                <div style={{ minWidth: 70, textAlign: 'right' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginBottom: 2 }}>Weight</div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${Math.min(((dest.boostWeight - 100) / 200) * 100, 100)}%`, background: 'var(--color-warning)' }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Seasonal campaigns */}
      <div>
        <div style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={16} /> Seasonal Campaigns
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {campaigns.map(camp => (
            <div key={camp.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{camp.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                  {camp.startDate} → {camp.endDate} · {camp.destinations} destinations
                </div>
              </div>
              <span className={`badge ${camp.status === 'active' ? 'badge-green' : 'badge-purple'}`} style={{ textTransform: 'capitalize' }}>{camp.status}</span>
              <button
                className="btn btn-ghost btn-sm"
                style={{ color: 'var(--color-danger)' }}
                onClick={() => { setCampaigns(cs => cs.filter(c => c.id !== camp.id)); toast.success('Campaign deleted'); }}
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Create campaign modal */}
      {campaignOpen && (
        <div className="modal-overlay" onClick={() => setCampaignOpen(false)}>
          <div className="modal" style={{ width: 440 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">New Seasonal Campaign</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setCampaignOpen(false)}>×</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label">Campaign Name</label>
                <input className="input" value={newCampaign.name} onChange={e => setNewCampaign(c => ({ ...c, name: e.target.value }))} placeholder="e.g. Spring Break 2025" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Start Date</label>
                  <input className="input" type="date" value={newCampaign.startDate} onChange={e => setNewCampaign(c => ({ ...c, startDate: e.target.value }))} />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input className="input" type="date" value={newCampaign.endDate} onChange={e => setNewCampaign(c => ({ ...c, endDate: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setCampaignOpen(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                disabled={!newCampaign.name || !newCampaign.startDate || !newCampaign.endDate}
                onClick={() => {
                  setCampaigns(cs => [...cs, { id: `c${cs.length + 1}`, status: 'draft', destinations: 0, ...newCampaign }]);
                  setCampaignOpen(false);
                  toast.success('Campaign created');
                }}
              >
                <TrendingUp size={14} /> Launch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart, Legend
} from 'recharts';
import { Activity, TrendingUp, Clock, CheckCircle, AlertCircle, Users, DollarSign, Star, MapPin } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import KpiCard from '@/components/common/KpiCard';
import StatusBadge from '@/components/common/StatusBadge';
import { timeAgo, formatCurrency, formatNumber, cn } from '@/lib/utils';
import type { KpiMetric } from '@/types';
import MinimapWidget from './MinimapWidget';

type TrendTab = 'daily' | 'weekly' | 'monthly';

const ACTIVITY_ICONS: Record<string, React.ReactNode> = {
  booking:      <CheckCircle size={14} color="var(--color-success)" />,
  review:       <Activity size={14} color="var(--color-brand)" />,
  registration: <TrendingUp size={14} color="var(--color-purple)" />,
  cancellation: <AlertCircle size={14} color="var(--color-warning)" />,
  refund:       <AlertCircle size={14} color="var(--color-danger)" />,
  flag:         <AlertCircle size={14} color="var(--color-warning)" />,
};

const PIE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

function buildKpiMetrics(overview: any): KpiMetric[] {
  return [
    {
      label: 'Total Bookings',
      value: formatNumber(overview?.totalBookings ?? 0),
      change: overview?.bookingGrowth ?? 0,
      trend: (overview?.bookingGrowth ?? 0) >= 0 ? 'up' : 'down',
      icon: 'booking',
      color: 'blue',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(overview?.totalRevenue ?? 0),
      change: overview?.revenueGrowth ?? 0,
      trend: (overview?.revenueGrowth ?? 0) >= 0 ? 'up' : 'down',
      icon: 'revenue',
      color: 'green',
    },
    {
      label: 'Active Users',
      value: formatNumber(overview?.activeUsers ?? 0),
      change: overview?.userGrowth ?? 0,
      trend: (overview?.userGrowth ?? 0) >= 0 ? 'up' : 'down',
      icon: 'users',
      color: 'purple',
    },
    {
      label: 'Avg Booking Value',
      value: formatCurrency(overview?.avgBookingValue ?? 0),
      change: overview?.avgValueGrowth ?? 0,
      trend: (overview?.avgValueGrowth ?? 0) >= 0 ? 'up' : 'down',
      icon: 'star',
      color: 'amber',
    },
  ];
}

export default function DashboardPage() {
  const [tab, setTab] = useState<TrendTab>('daily');

  // ── Real API calls ──────────────────────────────────────────────────────────

  const { data: overviewData, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-dashboard'],
    queryFn: () => axios.get('/analytics/dashboard').then(r => r.data),
    refetchInterval: 60_000,
  });

  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['analytics-revenue', tab],
    queryFn: () =>
      axios.get('/analytics/revenue', { params: { groupBy: tab } }).then(r => r.data),
    refetchInterval: 60_000,
  });

  const { data: activityData, isLoading: activityLoading } = useQuery({
    queryKey: ['analytics-activity'],
    queryFn: () => axios.get('/analytics/activity').then(r => r.data),
    refetchInterval: 30_000,
  });

  const { data: destinationsData, isLoading: destLoading } = useQuery({
    queryKey: ['destinations-top'],
    queryFn: () =>
      axios.get('/destinations', { params: { sort: 'bookings', limit: 7, status: 'active' } }).then(r => r.data),
    refetchInterval: 120_000,
  });

  const { data: healthData, isLoading: healthLoading } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => axios.get('/system/health').then(r => r.data),
    refetchInterval: 30_000,
  });

  // ── Derived state ───────────────────────────────────────────────────────────

  const loading = overviewLoading;
  const overview = overviewData?.data ?? overviewData;
  const metrics = buildKpiMetrics(overview);

  // Revenue / booking trend — normalize to a common shape
  // /analytics/revenue returns { data: { revenue: [...], totalRevenue, period } }
  const _trendRaw = revenueData?.data?.revenue ?? revenueData?.data?.byDay ?? revenueData?.data;
  const rawTrend: any[] = Array.isArray(_trendRaw) ? _trendRaw : [];
  const trendData = rawTrend.map((item: any) => ({
    date:     item.date ?? item._id ?? item.day ?? '',
    week:     item.week ?? item._id ?? item.date ?? '',
    month:    item.month ?? item._id ?? item.date ?? '',
    bookings: item.bookings ?? item.count ?? 0,
    revenue:  item.revenue ?? item.total ?? 0,
  }));
  const xKey = tab === 'daily' ? 'date' : tab === 'weekly' ? 'week' : 'month';

  // Activity feed
  const activityFeed: any[] = activityData?.data ?? [];

  // Top destinations
  const topDestinations: any[] = (destinationsData?.data ?? []).slice(0, 7);

  // Booking type distribution from overview
  const rawByType: { type?: string; status?: string; count: number }[] =
    overview?.bookingsByStatus ?? overview?.bookingsByType ?? [];
  const bookingTypeDistribution = rawByType.map((item: any, i: number) => ({
    name: item.type ?? item.status ?? `Type ${i + 1}`,
    value: item.count ?? 0,
    color: PIE_COLORS[i % PIE_COLORS.length],
  }));

  // System health
  const health = healthData?.data ?? healthData;
  const apiUptime   = health?.apiUptime   ?? health?.uptime   ?? 99.9;
  const dbStatus    = health?.dbStatus    ?? health?.database ?? 'healthy';
  const storageUsed = health?.storageUsed ?? health?.diskUsed ?? 0;
  const storageTotal= health?.storageTotal?? health?.diskTotal?? 100;
  const cacheHitRate= health?.cacheHitRate?? health?.cacheHit ?? 0;
  const storagePercent = storageTotal > 0 ? Math.round((storageUsed / storageTotal) * 100) : 0;

  // Revenue funnel from overview
  const funnelVisits   = overview?.totalVisits    ?? overview?.visits    ?? 0;
  const funnelSearches = overview?.totalSearches  ?? overview?.searches  ?? 0;
  const funnelBookings = overview?.totalBookings  ?? 0;
  const funnelPaid     = overview?.paidBookings   ?? Math.round((overview?.totalBookings ?? 0) * 0.85);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of your tourist platform"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="badge badge-green">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-success)', display: 'inline-block' }} className="animate-ping-dot" />
              Live
            </span>
          </div>
        }
      />

      {/* KPI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <KpiCard key={i} metric={metrics[0] ?? { label: '', value: '', change: 0, trend: 'neutral', icon: '', color: 'blue' }} loading />)
          : metrics.map(m => <KpiCard key={m.label} metric={m} />)
        }
      </div>

      {/* Main charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        {/* Booking trend */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 2 }}>Booking Trend</div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>Bookings and revenue over time</div>
            </div>
            <div className="tabs-list">
              {(['daily', 'weekly', 'monthly'] as TrendTab[]).map(t => (
                <button key={t} className={cn('tab-trigger', tab === t && 'active')} onClick={() => setTab(t)}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
          </div>
          {revenueLoading ? (
            <div className="skeleton" style={{ height: 220 }} />
          ) : trendData.length === 0 ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              No trend data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="booking-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: '0.8125rem' }}
                  labelStyle={{ color: 'var(--color-text-secondary)' }}
                />
                <Area type="monotone" dataKey="bookings" stroke="#3B82F6" strokeWidth={2} fill="url(#booking-grad)" name="Bookings" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Booking type pie */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Booking Types</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>Distribution by category</div>
          {loading ? (
            <div className="skeleton" style={{ height: 180 }} />
          ) : bookingTypeDistribution.length === 0 ? (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
              No data available
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={bookingTypeDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {bookingTypeDistribution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 8, fontSize: '0.8125rem' }} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {bookingTypeDistribution.map(d => (
                  <div key={d.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: d.color }} />
                      <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-secondary)', textTransform: 'capitalize' }}>{d.name}</span>
                    </div>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{formatNumber(d.value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Second row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
        {/* Top destinations */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Top Destinations</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>By bookings this week</div>
          {destLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 14, marginBottom: 10, width: `${75 + (i * 5) % 25}%` }} />
            ))
          ) : topDestinations.length === 0 ? (
            <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px 0' }}>No destinations found</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {topDestinations.map((d: any, i) => (
                <div key={d._id ?? d.id} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '7px 0', borderBottom: i < topDestinations.length - 1 ? '1px solid var(--color-border)' : 'none',
                }}>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-text-muted)', width: 18, textAlign: 'right' }}>
                    #{i + 1}
                  </span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{d.country}</div>
                  </div>
                  <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: 'var(--color-success)', fontWeight: 600 }}>
                    {d.bookingCount >= 1000 ? `${(d.bookingCount / 1000).toFixed(1)}K` : formatNumber(d.bookingCount ?? 0)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Activity feed */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>Recent Activity</div>
          <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 16 }}>Latest platform events</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 320, overflowY: 'auto' }}>
            {activityLoading
              ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 42 }} />)
              : activityFeed.length === 0
                ? <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px 0' }}>No recent activity</div>
                : activityFeed.slice(0, 12).map((event: any) => (
                  <div key={event._id ?? event.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                      background: 'var(--color-bg-elevated)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {ACTIVITY_ICONS[event.type] ?? <Activity size={14} />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8125rem' }}>
                        <span style={{ fontWeight: 500 }}>{event.userName ?? event.user?.name ?? 'User'}</span>
                        {' '}
                        <span style={{ color: 'var(--color-text-muted)' }}>{event.description ?? event.message ?? event.type}</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 1 }}>
                        <Clock size={10} style={{ display: 'inline', marginRight: 3 }} />
                        {timeAgo(event.createdAt ?? event.timestamp)}
                      </div>
                    </div>
                  </div>
                ))
            }
          </div>
        </div>

        {/* System health + revenue funnel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* System health */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 600, marginBottom: 16 }}>System Health</div>
            {healthLoading ? (
              Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 44, marginBottom: 10 }} />)
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>API Uptime</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Last 30 days</div>
                  </div>
                  <span style={{ fontSize: '1rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>
                    {typeof apiUptime === 'number' ? `${apiUptime.toFixed(2)}%` : apiUptime}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Database</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Primary cluster</div>
                  </div>
                  <StatusBadge status={dbStatus} label={typeof dbStatus === 'string' ? dbStatus.charAt(0).toUpperCase() + dbStatus.slice(1) : 'Healthy'} />
                </div>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Storage</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        {health ? `${storageUsed}GB / ${storageTotal}GB` : '—'}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.875rem', fontFamily: 'var(--font-mono)', color: storagePercent > 80 ? 'var(--color-warning)' : 'var(--color-text-secondary)' }}>
                      {health ? `${storagePercent}%` : '—'}
                    </span>
                  </div>
                  {health && (
                    <div className="progress-bar">
                      <div className="progress-fill" style={{
                        width: `${storagePercent}%`,
                        background: storagePercent > 80 ? 'var(--color-warning)' : 'var(--color-brand)',
                      }} />
                    </div>
                  )}
                </div>
                {cacheHitRate > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 500 }}>Cache Hit Rate</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Redis</div>
                    </div>
                    <span style={{ fontSize: '1rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>
                      {cacheHitRate}%
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Revenue funnel */}
          <div className="card" style={{ padding: 20 }}>
            <div style={{ fontWeight: 600, marginBottom: 16 }}>Revenue Funnel</div>
            {overviewLoading ? (
              <div className="skeleton" style={{ height: 120 }} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Visits',    value: funnelVisits,    pct: 100,  color: 'var(--color-brand)' },
                  { label: 'Searches',  value: funnelSearches,  pct: funnelVisits > 0 ? Math.round((funnelSearches / funnelVisits) * 100) : 0, color: 'var(--color-purple)' },
                  { label: 'Bookings',  value: funnelBookings,  pct: funnelVisits > 0 ? Math.round((funnelBookings / funnelVisits) * 100) : 0, color: 'var(--color-success)' },
                  { label: 'Paid',      value: funnelPaid,      pct: funnelVisits > 0 ? Math.round((funnelPaid    / funnelVisits) * 100) : 0, color: 'var(--color-warning)' },
                ].map(step => (
                  <div key={step.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: '0.8125rem' }}>
                      <span style={{ color: 'var(--color-text-secondary)' }}>{step.label}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-text-primary)' }}>
                        {formatNumber(step.value)}
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${step.pct}%`, background: step.color }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Minimap row */}
      <MinimapWidget />
    </div>
  );
}

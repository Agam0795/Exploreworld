import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';
import type { KpiMetric } from '@/types';

interface KpiCardProps {
  metric: KpiMetric;
  loading?: boolean;
}

const COLOR_MAP = {
  blue:   { bg: 'var(--color-brand-muted)',   icon: 'var(--color-brand)',   border: 'rgba(59,130,246,0.15)' },
  green:  { bg: 'var(--color-success-muted)', icon: 'var(--color-success)', border: 'rgba(16,185,129,0.15)' },
  amber:  { bg: 'var(--color-warning-muted)', icon: 'var(--color-warning)', border: 'rgba(245,158,11,0.15)' },
  red:    { bg: 'var(--color-danger-muted)',  icon: 'var(--color-danger)',  border: 'rgba(239,68,68,0.15)' },
  purple: { bg: 'var(--color-purple-muted)',  icon: 'var(--color-purple)',  border: 'rgba(139,92,246,0.15)' },
};

export function KpiCard({ metric, loading }: KpiCardProps) {
  const colors = COLOR_MAP[metric.color];

  if (loading) {
    return (
      <div className="card" style={{ padding: '20px 24px' }}>
        <div className="skeleton" style={{ height: 14, width: '60%', marginBottom: 16 }} />
        <div className="skeleton" style={{ height: 32, width: '80%', marginBottom: 12 }} />
        <div className="skeleton" style={{ height: 12, width: '40%' }} />
      </div>
    );
  }

  return (
    <div
      className="card animate-fade-in"
      style={{
        padding: '20px 24px',
        borderColor: colors.border,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        cursor: 'default',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
        (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(0,0,0,0.25)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
        (e.currentTarget as HTMLElement).style.boxShadow = 'none';
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>{metric.label}</span>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: colors.bg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: colors.icon }} />
        </div>
      </div>

      <div style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--color-text-primary)', fontFamily: 'var(--font-mono)', marginBottom: 10 }}>
        {metric.value}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {metric.trend === 'up' && <TrendingUp size={14} color="var(--color-success)" />}
        {metric.trend === 'down' && <TrendingDown size={14} color="var(--color-danger)" />}
        {metric.trend === 'neutral' && <Minus size={14} color="var(--color-text-muted)" />}
        <span style={{
          fontSize: '0.8125rem', fontWeight: 600,
          color: metric.trend === 'up' ? 'var(--color-success)' : metric.trend === 'down' ? 'var(--color-danger)' : 'var(--color-text-muted)',
          fontFamily: 'var(--font-mono)',
        }}>
          {metric.change > 0 ? '+' : ''}{metric.change}%
        </span>
        <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>vs last period</span>
      </div>
    </div>
  );
}

export default KpiCard;

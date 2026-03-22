import { cn, capitalize, statusColor } from '@/lib/utils';

interface StatusBadgeProps {
  status?: string | null;
  label?: string;
  dot?: boolean;
}

const DOT_COLORS: Record<string, string> = {
  green:  '#10b981',
  blue:   '#3b82f6',
  amber:  '#f59e0b',
  red:    '#ef4444',
  purple: '#8b5cf6',
  gray:   '#64748b',
};

export default function StatusBadge({ status, label, dot = true }: StatusBadgeProps) {
  const color = statusColor(status);

  return (
    <span className={cn('badge', `badge-${color}`)}>
      {dot && (
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: DOT_COLORS[color] ?? DOT_COLORS.gray,
          display: 'inline-block', flexShrink: 0,
          boxShadow: `0 0 4px ${DOT_COLORS[color]}80`,
        }} />
      )}
      {label ?? capitalize(status)}
    </span>
  );
}

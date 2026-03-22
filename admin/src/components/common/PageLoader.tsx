import { Globe } from 'lucide-react';

export default function PageLoader() {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      height: '100vh', gap: '16px',
      background: 'var(--color-bg-primary)',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        background: 'var(--color-brand-muted)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Globe size={24} color="var(--color-brand)" className="animate-pulse-slow" />
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'var(--color-brand)',
            animation: `pulse-slow 1.2s ease-in-out ${i * 0.2}s infinite`,
          }} className="animate-pulse-slow" />
        ))}
      </div>
    </div>
  );
}

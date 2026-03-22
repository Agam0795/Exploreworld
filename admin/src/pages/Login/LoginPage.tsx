import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Eye, EyeOff, Shield, AlertCircle } from 'lucide-react';
import { useAuthStore, DEMO_ACCOUNTS } from '@/store/authStore';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [step, setStep] = useState<'credentials' | '2fa'>('credentials');
  const [email, setEmail] = useState('admin@exploreworld.com');
  const [password, setPassword] = useState('Admin@123');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const login = useAuthStore(s => s.login);
  const verify2FA = useAuthStore(s => s.verify2FA);
  const navigate = useNavigate();

  const handleCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 600)); // simulate latency
    const result = await login(email, password);
    setLoading(false);
    if ('error' in result) {
      setError(result.error);
    } else if (result.requires2FA) {
      setStep('2fa');
    } else {
      toast.success('Welcome back!');
      navigate('/dashboard');
    }
  };

  const handle2FA = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 500));
    const result = await verify2FA(code);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else {
      toast.success('Welcome back!');
      navigate('/dashboard');
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'var(--color-bg-primary)',
    }}>
      {/* Left panel */}
      <div style={{
        flex: 1, display: 'none',
        background: 'linear-gradient(135deg, #1a1d24 0%, #111318 60%, #0d1117 100%)',
        borderRight: '1px solid var(--color-border)',
        padding: '60px 48px',
        flexDirection: 'column',
        position: 'relative', overflow: 'hidden',
      }} className="login-left">
        {/* Background pattern */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(59,130,246,0.06) 0%, transparent 60%), radial-gradient(circle at 75% 75%, rgba(16,185,129,0.04) 0%, transparent 60%)`,
        }} />
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, marginBottom: 'auto',
          position: 'relative',
        }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--color-brand-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Globe size={20} color="var(--color-brand)" />
          </div>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>ExploreWorld</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>CMS Admin Panel</div>
          </div>
        </div>

        <div style={{ position: 'relative', marginTop: 'auto' }}>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1.2, marginBottom: 16 }}>
            Manage your entire<br />
            <span style={{ color: 'var(--color-brand)' }}>tourist platform</span><br />
            from one place.
          </div>
          <div style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem', lineHeight: 1.6, maxWidth: 320 }}>
            Real-time tracking, booking management, content moderation, and deep analytics — all in one powerful dashboard.
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px',
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Logo (mobile) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 40 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--color-brand-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Globe size={20} color="var(--color-brand)" />
            </div>
            <div style={{ fontSize: '1.125rem', fontWeight: 700 }}>ExploreWorld CMS</div>
          </div>

          {step === 'credentials' ? (
            <>
              <div style={{ marginBottom: 28 }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>Sign in to admin</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Access the operations dashboard</p>
              </div>

              <form onSubmit={handleCredentials} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email" required className="input"
                    value={email} onChange={e => setEmail(e.target.value)}
                    placeholder="admin@exploreworld.com"
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPassword ? 'text' : 'password'} required className="input"
                      value={password} onChange={e => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      style={{ paddingRight: 40 }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(v => !v)}
                      style={{
                        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)',
                        padding: 4, display: 'flex', alignItems: 'center',
                      }}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 12px',
                    background: 'var(--color-danger-muted)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 8, fontSize: '0.8125rem', color: 'var(--color-danger)',
                  }}>
                    <AlertCircle size={15} />
                    {error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ marginTop: 4 }}>
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>
              </form>

              {/* Demo credentials */}
              <div style={{
                marginTop: 28, padding: '14px 16px',
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: 10,
              }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Demo Accounts
                </div>
                {Object.entries(DEMO_ACCOUNTS).map(([em, acc]) => (
                  <button
                    key={em}
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%', justifyContent: 'flex-start', marginBottom: 4, fontSize: '0.8125rem' }}
                    onClick={() => { setEmail(em); setPassword(acc.password); }}
                  >
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-brand)' }}>
                      {acc.user.role.replace('_', ' ')}
                    </span>
                    <span style={{ color: 'var(--color-text-muted)', marginLeft: 'auto' }}>{em}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 28 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: 'var(--color-brand-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 16,
                }}>
                  <Shield size={24} color="var(--color-brand)" />
                </div>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 6 }}>Two-factor auth</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                  Enter any 6-digit code to continue (demo mode).
                </p>
              </div>

              <form onSubmit={handle2FA} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label className="label">Authentication code</label>
                  <input
                    type="text" pattern="\d{6}" maxLength={6} required className="input"
                    value={code} onChange={e => setCode(e.target.value)}
                    placeholder="000000"
                    style={{ letterSpacing: '0.2em', fontSize: '1.25rem', textAlign: 'center', fontFamily: 'var(--font-mono)' }}
                    autoFocus
                  />
                </div>

                {error && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'var(--color-danger-muted)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, fontSize: '0.8125rem', color: 'var(--color-danger)' }}>
                    <AlertCircle size={15} />{error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? 'Verifying…' : 'Verify'}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setStep('credentials')}>
                  ← Back to login
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

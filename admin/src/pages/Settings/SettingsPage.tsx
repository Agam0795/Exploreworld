import { useState } from 'react';
import {
  Globe, DollarSign, CreditCard, Mail, Flag, Wrench,
  Shield, ClipboardList, Save, Eye, EyeOff, CheckSquare, Square,
  AlertTriangle,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

// ─── Types ────────────────────────────────────────────────────────────────────

const SETTINGS_TABS = [
  { key: 'general', label: 'General', icon: <Globe size={14} /> },
  { key: 'pricing', label: 'Pricing', icon: <DollarSign size={14} /> },
  { key: 'payments', label: 'Payment Gateways', icon: <CreditCard size={14} /> },
  { key: 'email', label: 'Email / SMS', icon: <Mail size={14} /> },
  { key: 'flags', label: 'Feature Flags', icon: <Flag size={14} /> },
  { key: 'maintenance', label: 'Maintenance', icon: <Wrench size={14} /> },
  { key: 'rbac', label: 'RBAC', icon: <Shield size={14} /> },
  { key: 'audit', label: 'Audit Logs', icon: <ClipboardList size={14} /> },
] as const;
type SettingsTab = typeof SETTINGS_TABS[number]['key'];

// ─── Mock data ────────────────────────────────────────────────────────────────

const AUDIT_LOGS = [
  { id: 'a1', actor: 'admin@exploreworld.com', action: 'UPDATE', resource: 'booking/BKG-001', ts: '2025-02-23T14:32:00Z', ip: '203.0.113.45' },
  { id: 'a2', actor: 'manager@exploreworld.com', action: 'CREATE', resource: 'destination/D-099', ts: '2025-02-23T13:10:00Z', ip: '198.51.100.22' },
  { id: 'a3', actor: 'admin@exploreworld.com', action: 'DELETE', resource: 'review/R-045', ts: '2025-02-23T11:05:00Z', ip: '203.0.113.45' },
  { id: 'a4', actor: 'system', action: 'CRON', resource: 'analytics/daily-rollup', ts: '2025-02-23T00:00:00Z', ip: 'internal' },
  { id: 'a5', actor: 'support@exploreworld.com', action: 'READ', resource: 'user/USR-042', ts: '2025-02-22T17:55:00Z', ip: '192.168.1.5' },
  { id: 'a6', actor: 'admin@exploreworld.com', action: 'UPDATE', resource: 'settings/platform-fee', ts: '2025-02-21T09:20:00Z', ip: '203.0.113.45' },
];

const ACTION_COLORS: Record<string, string> = {
  CREATE: '#10b981',
  UPDATE: '#3b82f6',
  DELETE: '#ef4444',
  READ: '#6b7280',
  CRON: '#a855f7',
};

const ROLES = ['Admin', 'Manager', 'Support', 'Guide', 'Tourist'];
const PERMISSIONS = ['view:dashboard', 'manage:bookings', 'manage:users', 'manage:guides', 'manage:destinations', 'manage:content', 'view:analytics', 'manage:settings'];

const DEFAULT_ROLE_PERMS: Record<string, string[]> = {
  Admin: PERMISSIONS,
  Manager: ['view:dashboard', 'manage:bookings', 'manage:guides', 'manage:destinations', 'view:analytics'],
  Support: ['view:dashboard', 'manage:bookings', 'manage:users'],
  Guide: [],
  Tourist: [],
};

const FEATURE_FLAGS_DEFAULT = [
  { key: 'online_booking', label: 'Online Booking', description: 'Allow users to create new bookings online', enabled: true },
  { key: 'guide_chat', label: 'Guide Chat', description: 'Enable in-app messaging between tourists and guides', enabled: true },
  { key: 'reviews', label: 'Reviews & Ratings', description: 'Let users publish reviews after trips', enabled: true },
  { key: 'ai_recommendations', label: 'AI Recommendations', description: 'Personalised destination suggestions via ML model', enabled: false },
  { key: 'maintenance_mode', label: 'Maintenance Mode', description: 'Redirect frontend users to a maintenance notice', enabled: false },
  { key: 'loyalty_points', label: 'Loyalty Points', description: 'Award and redeem loyalty points on bookings', enabled: true },
];

// ─── Reusable ─────────────────────────────────────────────────────────────────

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', alignItems: 'center', gap: 20, padding: '12px 0', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text-secondary)' }}>{label}</div>
      <div>{children}</div>
    </div>
  );
}

function MaskedInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: 'relative' }}>
      <input className="input" type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ paddingRight: 36 }} />
      <button type="button" onClick={() => setShow(s => !s)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
        {show ? <EyeOff size={14} /> : <Eye size={14} />}
      </button>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');

  // -- General
  const [siteName, setSiteName] = useState('ExploreWorld');
  const [timezone, setTimezone] = useState('UTC+00:00');
  const [currency, setCurrency] = useState('USD');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');

  // -- Pricing
  const [platformFee, setPlatformFee] = useState('8');
  const [surcharge, setSurcharge] = useState('3');
  const [minBooking, setMinBooking] = useState('25');

  // -- Payments
  const [stripeKey, setStripeKey] = useState('sk_live_xxxxxxxxxxxxxxxx');
  const [stripeEnabled, setStripeEnabled] = useState(true);
  const [paypalKey, setPaypalKey] = useState('');
  const [paypalEnabled, setPaypalEnabled] = useState(false);
  const [razorpayKey, setRazorpayKey] = useState('');
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);

  // -- Email
  const [smtpHost, setSmtpHost] = useState('smtp.mailgun.org');
  const [smtpPort, setSmtpPort] = useState('587');
  const [smtpUser, setSmtpUser] = useState('');
  const [smtpPass, setSmtpPass] = useState('');
  const [twilioSid, setTwilioSid] = useState('');
  const [twilioToken, setTwilioToken] = useState('');

  // -- Feature flags
  const [flags, setFlags] = useState(FEATURE_FLAGS_DEFAULT);

  // -- Maintenance
  const [maintenanceOn, setMaintenanceOn] = useState(false);
  const [maintenanceMsg, setMaintenanceMsg] = useState('We\'re down for scheduled maintenance. Back in ~30 minutes. Sorry for the inconvenience!');

  // -- RBAC
  const [rolePerms, setRolePerms] = useState(DEFAULT_ROLE_PERMS);

  const togglePerm = (role: string, perm: string) => {
    setRolePerms(rp => {
      const curr = rp[role] ?? [];
      return { ...rp, [role]: curr.includes(perm) ? curr.filter(p => p !== perm) : [...curr, perm] };
    });
  };

  const toggleFlag = (key: string) => setFlags(fs => fs.map(f => f.key === key ? { ...f, enabled: !f.enabled } : f));

  const save = () => toast.success('Settings saved');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader title="Settings" subtitle="Configure platform, integrations, roles, and system options" />

      <div style={{ display: 'grid', gridTemplateColumns: '210px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Sidebar nav */}
        <div className="card" style={{ padding: '10px 0', position: 'sticky', top: 24 }}>
          {SETTINGS_TABS.map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 16px',
                background: activeTab === t.key ? 'rgba(59,130,246,0.12)' : 'none',
                border: 'none', cursor: 'pointer', borderLeft: activeTab === t.key ? '3px solid var(--color-brand)' : '3px solid transparent',
                color: activeTab === t.key ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                fontSize: '0.875rem', fontWeight: activeTab === t.key ? 600 : 400,
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div className="card" style={{ padding: 28 }}>

          {/* GENERAL */}
          {activeTab === 'general' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>General Settings</h3>
              <FormRow label="Site Name">
                <input className="input" value={siteName} onChange={e => setSiteName(e.target.value)} />
              </FormRow>
              <FormRow label="Default Timezone">
                <select className="input" value={timezone} onChange={e => setTimezone(e.target.value)}>
                  {['UTC+00:00', 'UTC+05:30', 'UTC-05:00', 'UTC-08:00', 'UTC+09:00', 'UTC+08:00'].map(t => <option key={t}>{t}</option>)}
                </select>
              </FormRow>
              <FormRow label="Currency">
                <select className="input" value={currency} onChange={e => setCurrency(e.target.value)}>
                  {['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD'].map(c => <option key={c}>{c}</option>)}
                </select>
              </FormRow>
              <FormRow label="Date Format">
                <select className="input" value={dateFormat} onChange={e => setDateFormat(e.target.value)}>
                  {['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'].map(d => <option key={d}>{d}</option>)}
                </select>
              </FormRow>
              <FormRow label="Site Logo">
                <button className="btn btn-ghost btn-sm">Upload Logo (stub)</button>
              </FormRow>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* PRICING */}
          {activeTab === 'pricing' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Pricing Configuration</h3>
              <FormRow label="Platform Fee (%)">
                <input className="input" type="number" min="0" max="100" value={platformFee} onChange={e => setPlatformFee(e.target.value)} style={{ maxWidth: 120 }} />
              </FormRow>
              <FormRow label="Booking Surcharge (%)">
                <input className="input" type="number" min="0" max="100" value={surcharge} onChange={e => setSurcharge(e.target.value)} style={{ maxWidth: 120 }} />
              </FormRow>
              <FormRow label="Minimum Booking Amount ($)">
                <input className="input" type="number" min="0" value={minBooking} onChange={e => setMinBooking(e.target.value)} style={{ maxWidth: 140 }} />
              </FormRow>
              <div style={{ marginTop: 20, padding: '14px 16px', background: 'rgba(59,130,246,0.06)', borderRadius: 10, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                A booking of <strong style={{ color: 'var(--color-text-primary)' }}>$200</strong> will incur a platform fee of <strong style={{ color: 'var(--color-text-primary)' }}>${(200 * parseFloat(platformFee || '0') / 100).toFixed(2)}</strong> + surcharge of <strong style={{ color: 'var(--color-text-primary)' }}>${(200 * parseFloat(surcharge || '0') / 100).toFixed(2)}</strong>.
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* PAYMENTS */}
          {activeTab === 'payments' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Payment Gateways</h3>
              {[
                { name: 'Stripe', key: stripeKey, setKey: setStripeKey, enabled: stripeEnabled, setEnabled: setStripeEnabled, placeholder: 'sk_live_…' },
                { name: 'PayPal', key: paypalKey, setKey: setPaypalKey, enabled: paypalEnabled, setEnabled: setPaypalEnabled, placeholder: 'PayPal Client Secret' },
                { name: 'Razorpay', key: razorpayKey, setKey: setRazorpayKey, enabled: razorpayEnabled, setEnabled: setRazorpayEnabled, placeholder: 'rzp_live_…' },
              ].map(gw => (
                <div key={gw.name} style={{ marginBottom: 20, padding: 16, border: '1px solid var(--color-border)', borderRadius: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontWeight: 600 }}>{gw.name}</span>
                    <button className={`toggle ${gw.enabled ? 'active' : ''}`} onClick={() => gw.setEnabled(v => !v)} />
                  </div>
                  <MaskedInput value={gw.key} onChange={gw.setKey} placeholder={gw.placeholder} />
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* EMAIL/SMS */}
          {activeTab === 'email' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Email & SMS Configuration</h3>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text-muted)', marginBottom: 12 }}>SMTP</div>
              <FormRow label="SMTP Host"><input className="input" value={smtpHost} onChange={e => setSmtpHost(e.target.value)} /></FormRow>
              <FormRow label="SMTP Port"><input className="input" style={{ maxWidth: 100 }} value={smtpPort} onChange={e => setSmtpPort(e.target.value)} /></FormRow>
              <FormRow label="SMTP Username"><input className="input" value={smtpUser} onChange={e => setSmtpUser(e.target.value)} placeholder="noreply@domain.com" /></FormRow>
              <FormRow label="SMTP Password"><MaskedInput value={smtpPass} onChange={setSmtpPass} placeholder="Password" /></FormRow>
              <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-text-muted)', margin: '20px 0 12px' }}>Twilio SMS</div>
              <FormRow label="Account SID"><input className="input" value={twilioSid} onChange={e => setTwilioSid(e.target.value)} placeholder="ACxxxxxxxx" /></FormRow>
              <FormRow label="Auth Token"><MaskedInput value={twilioToken} onChange={setTwilioToken} placeholder="Auth token" /></FormRow>
              <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn btn-ghost" onClick={() => toast('Test email sent (stub)')}>Send Test Email</button>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* FEATURE FLAGS */}
          {activeTab === 'flags' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Feature Flags</h3>
              {flags.map(f => (
                <div key={f.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{f.label}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{f.description}</div>
                  </div>
                  <button className={`toggle ${f.enabled ? 'active' : ''}`} onClick={() => toggleFlag(f.key)} />
                </div>
              ))}
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* MAINTENANCE */}
          {activeTab === 'maintenance' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Maintenance Mode</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', borderRadius: 12, background: maintenanceOn ? 'rgba(239,68,68,0.07)' : 'var(--color-bg-elevated)', border: `1px solid ${maintenanceOn ? '#ef444466' : 'var(--color-border)'}`, marginBottom: 20 }}>
                {maintenanceOn ? <AlertTriangle size={20} color="#ef4444" /> : <Wrench size={20} color="var(--color-text-muted)" />}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>Maintenance Mode is {maintenanceOn ? 'ON' : 'OFF'}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{maintenanceOn ? 'The frontend is showing the maintenance page to all non-admin users.' : 'Site is live and accessible to all users.'}</div>
                </div>
                <button className={`toggle ${maintenanceOn ? 'active' : ''}`} onClick={() => { setMaintenanceOn(v => !v); toast(maintenanceOn ? 'Maintenance mode disabled' : '⚠️ Maintenance mode enabled'); }} />
              </div>
              <FormRow label="Maintenance Message">
                <textarea className="input" rows={4} value={maintenanceMsg} onChange={e => setMaintenanceMsg(e.target.value)} style={{ resize: 'vertical' }} />
              </FormRow>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save</button>
              </div>
            </>
          )}

          {/* RBAC */}
          {activeTab === 'rbac' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Role Permission Matrix</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8125rem' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '10px 12px', textAlign: 'left', color: 'var(--color-text-muted)', fontWeight: 600, borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-elevated)' }}>Permission</th>
                      {ROLES.map(r => (
                        <th key={r} style={{ padding: '10px 12px', textAlign: 'center', color: 'var(--color-text-muted)', fontWeight: 600, borderBottom: '1px solid var(--color-border)', background: 'var(--color-bg-elevated)', minWidth: 100 }}>{r}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {PERMISSIONS.map(perm => (
                      <tr key={perm}>
                        <td style={{ padding: '9px 12px', borderBottom: '1px solid var(--color-border)', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{perm}</td>
                        {ROLES.map(role => {
                          const checked = rolePerms[role]?.includes(perm) ?? false;
                          const isAdmin = role === 'Admin';
                          return (
                            <td key={role} style={{ padding: '9px 12px', textAlign: 'center', borderBottom: '1px solid var(--color-border)' }}>
                              <button onClick={() => !isAdmin && togglePerm(role, perm)} style={{ background: 'none', border: 'none', cursor: isAdmin ? 'default' : 'pointer', color: checked ? 'var(--color-brand)' : 'var(--color-text-muted)', opacity: isAdmin ? 0.5 : 1 }} title={isAdmin ? 'Admin always has all permissions' : undefined}>
                                {checked ? <CheckSquare size={16} /> : <Square size={16} />}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" onClick={save}><Save size={14} /> &nbsp;Save Roles</button>
              </div>
            </>
          )}

          {/* AUDIT LOGS */}
          {activeTab === 'audit' && (
            <>
              <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Audit Log</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Actor</th>
                      <th>Action</th>
                      <th>Resource</th>
                      <th>Timestamp</th>
                      <th>IP Address</th>
                    </tr>
                  </thead>
                  <tbody>
                    {AUDIT_LOGS.map(log => (
                      <tr key={log.id}>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>{log.actor}</td>
                        <td>
                          <span style={{ padding: '2px 8px', borderRadius: 5, fontSize: '0.7rem', fontWeight: 700, background: `${ACTION_COLORS[log.action]}22`, color: ACTION_COLORS[log.action] }}>
                            {log.action}
                          </span>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{log.resource}</td>
                        <td style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>{formatDate(log.ts)}</td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{log.ip}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

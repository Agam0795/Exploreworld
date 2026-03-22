import { useEffect, useState, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Circle, Polyline, Popup, useMap } from 'react-leaflet';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import L from 'leaflet';
import 'leaflet.heat';
import { Filter, Download, AlertTriangle, Users, MapPin, Activity, Radio } from 'lucide-react';
import axios from '@/lib/axios';
import PageHeader from '@/components/common/PageHeader';
import StatusBadge from '@/components/common/StatusBadge';
import { useTouristStore } from '@/store/touristStore';
import { exportToCSV } from '@/lib/export';

// ─── Heatmap layer component ───────────────────────────────────────────────────

function HeatmapLayer({ points }: { points: [number, number, number][] }) {
  const map = useMap();
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const heat = (L as any).heatLayer(points, { radius: 35, blur: 25, maxZoom: 10, gradient: { 0.4: '#3B82F6', 0.65: '#F59E0B', 1: '#EF4444' } }).addTo(map);
    return () => { map.removeLayer(heat); };
  }, [map, points]);
  return null;
}

const TYPE_COLORS: Record<string, string> = { tourist: '#3B82F6', premium: '#F59E0B', guide: '#10B981' };

// ─── Main Component ────────────────────────────────────────────────────────────

export default function TouristTrackingPage() {
  const markers           = useTouristStore(s => s.markers);
  const selectedMarkerId  = useTouristStore(s => s.selectedMarkerId);
  const showHeatmap       = useTouristStore(s => s.showHeatmap);
  const filterCity        = useTouristStore(s => s.filterCity);
  const filterCountry     = useTouristStore(s => s.filterCountry);
  const filterVersion     = useTouristStore(s => s.filterVersion);
  const filterUserType    = useTouristStore(s => s.filterUserType);
  const isLive            = useTouristStore(s => s.isLive);
  const sosAlerts         = useTouristStore(s => s.sosAlerts);
  const setSelectedMarker = useTouristStore(s => s.setSelectedMarker);
  const toggleHeatmap     = useTouristStore(s => s.toggleHeatmap);
  const setFilter         = useTouristStore(s => s.setFilter);
  const tickMovement      = useTouristStore(s => s.tickMovement);
  const connectLive       = useTouristStore(s => s.connectLive);
  const disconnectLive    = useTouristStore(s => s.disconnectLive);

  const selectedMarker = markers.find(m => m.id === selectedMarkerId);

  // ── Real API calls ──────────────────────────────────────────────────────────

  // Monuments for crowd density alerts
  const { data: monumentsData } = useQuery({
    queryKey: ['monuments-crowd'],
    queryFn: () =>
      axios.get('/monuments', { params: { limit: 20, status: 'active' } }).then(r => r.data),
    refetchInterval: 60_000,
  });

  // Real heatmap data
  const { data: heatmapData } = useQuery({
    queryKey: ['tracking-heatmap'],
    queryFn: () => axios.get('/tracking/heatmap').then(r => r.data),
    refetchInterval: 60_000,
    staleTime: 30_000,
  });

  // Peak hours analytics
  const { data: peakHoursData } = useQuery({
    queryKey: ['analytics-peak-hours'],
    queryFn: () => axios.get('/analytics/peak-hours').then(r => r.data),
    staleTime: 300_000,
  });

  // Daily visitor trend
  const { data: dailyVisitors } = useQuery({
    queryKey: ['analytics-daily-visitors'],
    queryFn: () =>
      axios.get('/analytics/revenue', { params: { groupBy: 'day', period: 30 } }).then(r => r.data),
    staleTime: 300_000,
  });

  // ── Derived data ────────────────────────────────────────────────────────────

  // Crowd alerts from real monuments
  const rawMonuments: any[] = monumentsData?.data ?? [];
  const crowdAlerts = rawMonuments
    .filter(m => m.maxCapacityPerDay > 0 && (m.currentVisitorCount / m.maxCapacityPerDay) > 0.6)
    .slice(0, 6)
    .map(m => ({
      ...m,
      id: m._id ?? m.id,
      pct: Math.round((m.currentVisitorCount / m.maxCapacityPerDay) * 100),
    }));

  // Heatmap points from real tracking data
  const rawHeatmap: any[] = heatmapData?.data ?? [];
  const heatmapPoints: [number, number, number][] = rawHeatmap.map((pt: any) => [
    pt._id?.lat ?? pt.lat ?? 0,
    pt._id?.lng ?? pt.lng ?? 0,
    Math.min((pt.count ?? 1) / 50, 1),
  ]).filter(([lat, lng]) => lat !== 0 || lng !== 0);

  // Peak hours chart
  const rawPeakHours: any[] = peakHoursData?.data ?? [];
  const peakHoursChart = rawPeakHours.length > 0
    ? rawPeakHours.map((item: any) => ({
        hour:     item.hour ?? item._id ?? '00:00',
        visitors: item.count ?? item.visitors ?? 0,
      }))
    : Array.from({ length: 12 }, (_, i) => ({
        hour:     `${(i * 2).toString().padStart(2, '0')}:00`,
        visitors: 0,
      }));

  // Daily visitor trend chart
  const rawDailyVisitors: any[] = dailyVisitors?.data?.byDay ?? dailyVisitors?.data ?? [];
  const dailyVisitorChart = rawDailyVisitors.length > 0
    ? rawDailyVisitors.slice(-30).map((item: any, i: number) => ({
        day:      item.date ?? `Day ${i + 1}`,
        visitors: item.bookings ?? item.visitors ?? item.count ?? 0,
      }))
    : Array.from({ length: 30 }, (_, i) => ({ day: `Day ${i + 1}`, visitors: 0 }));

  // Live tourist movement simulation (used when not fully connected)
  useEffect(() => {
    const interval = setInterval(tickMovement, 2500);
    return () => clearInterval(interval);
  }, [tickMovement]);

  // Auto-connect to live socket
  useEffect(() => {
    connectLive();
    return () => { disconnectLive(); };
  }, [connectLive, disconnectLive]);

  const filteredMarkers = useMemo(() => markers.filter(m => {
    if (filterCity     && m.city     !== filterCity)     return false;
    if (filterCountry  && m.country  !== filterCountry)  return false;
    if (filterVersion  && m.appVersion !== filterVersion) return false;
    if (filterUserType && m.userType !== filterUserType) return false;
    return true;
  }), [markers, filterCity, filterCountry, filterVersion, filterUserType]);

  const uniqueCities    = [...new Set(markers.map(m => m.city))].sort();
  const uniqueCountries = [...new Set(markers.map(m => m.country))].sort();
  const uniqueVersions  = [...new Set(markers.map(m => m.appVersion))].sort();

  const handleExport = () => {
    exportToCSV(filteredMarkers.map(m => ({
      id: m.id, userId: m.userId, lat: m.lat, lng: m.lng,
      city: m.city, country: m.country, userType: m.userType, appVersion: m.appVersion,
    })), 'tourist-tracking-data');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Tourist Tracking"
        subtitle={`${filteredMarkers.length} active tourists on map`}
        actions={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {isLive && (
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'var(--color-success)', fontWeight: 600 }}>
                <Radio size={13} style={{ animation: 'pulse 1.5s infinite' }} /> LIVE
              </span>
            )}
            <label className="toggle">
              <input type="checkbox" checked={showHeatmap} onChange={toggleHeatmap} />
              <div className="toggle-track"><div className="toggle-thumb" /></div>
              <span style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>Heatmap</span>
            </label>
            <button className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: 'Active Tourists', value: filteredMarkers.length,                               icon: <Users size={16} color="var(--color-brand)" /> },
          { label: 'Countries',       value: uniqueCountries.length,                               icon: <MapPin size={16} color="var(--color-success)" /> },
          { label: 'Cities',          value: uniqueCities.length,                                  icon: <Activity size={16} color="var(--color-purple)" /> },
          { label: 'Crowd Alerts',    value: crowdAlerts.filter(a => a.pct >= 80).length + sosAlerts.length, icon: <AlertTriangle size={16} color="var(--color-warning)" /> },
        ].map(stat => (
          <div key={stat.label} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {stat.icon}
            </div>
            <div>
              <div style={{ fontSize: '1.375rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{stat.value}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr 280px', gap: 16 }}>
        {/* Filters */}
        <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.875rem' }}>
            <Filter size={15} /> Filters
          </div>
          {[
            { label: 'City',       key: 'filterCity',     options: uniqueCities,   value: filterCity },
            { label: 'Country',    key: 'filterCountry',  options: uniqueCountries, value: filterCountry },
            { label: 'App Version',key: 'filterVersion',  options: uniqueVersions,  value: filterVersion },
            { label: 'User Type',  key: 'filterUserType', options: ['tourist', 'premium', 'guide'], value: filterUserType },
          ].map(f => (
            <div key={f.key}>
              <label className="label">{f.label}</label>
              <select className="input" value={f.value} onChange={e => setFilter(f.key, e.target.value)}>
                <option value="">All</option>
                {f.options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          ))}

          {selectedMarker && (
            <div style={{ marginTop: 8, padding: '12px', background: 'var(--color-bg-elevated)', borderRadius: 8, border: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Selected Tourist
              </div>
              <div style={{ fontSize: '0.8125rem', fontWeight: 500, marginBottom: 4 }}>
                {selectedMarker.city}, {selectedMarker.country}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                v{selectedMarker.appVersion} · {selectedMarker.userType}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                Journey: {selectedMarker.journeyPath.length} checkpoints
              </div>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 8, width: '100%' }} onClick={() => setSelectedMarker(null)}>
                Clear selection
              </button>
            </div>
          )}
        </div>

        {/* Map */}
        <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid var(--color-border)', minHeight: 480 }}>
          <MapContainer
            center={[20, 10]}
            zoom={2}
            style={{ height: '100%', width: '100%', minHeight: 480 }}
            attributionControl={false}
          >
            <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
            {showHeatmap && heatmapPoints.length > 0 && <HeatmapLayer points={heatmapPoints} />}
            {filteredMarkers.map(m => (
              <React.Fragment key={m.id}>
                <Circle
                  center={[m.lat, m.lng]}
                  radius={60000}
                  pathOptions={{
                    color: TYPE_COLORS[m.userType],
                    fillColor: TYPE_COLORS[m.userType],
                    fillOpacity: 0.65,
                    weight: 1,
                  }}
                  eventHandlers={{ click: () => setSelectedMarker(m.id) }}
                >
                  <Popup>
                    <div style={{ fontSize: '0.8125rem', lineHeight: 1.6 }}>
                      <strong>{m.city}, {m.country}</strong><br />
                      Type: {m.userType}<br />
                      App: v{m.appVersion}
                    </div>
                  </Popup>
                </Circle>
                {m.id === selectedMarkerId && m.journeyPath.length > 1 && (
                  <Polyline
                    positions={m.journeyPath}
                    pathOptions={{ color: TYPE_COLORS[m.userType], weight: 2, opacity: 0.8, dashArray: '6 4' }}
                  />
                )}
              </React.Fragment>
            ))}
          </MapContainer>
        </div>

        {/* Right panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Crowd density alerts */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, fontSize: '0.875rem', marginBottom: 12 }}>
              <AlertTriangle size={15} color="var(--color-warning)" /> Crowd Alerts
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 200, overflowY: 'auto' }}>
              {sosAlerts.length > 0 && sosAlerts.slice(0, 3).map((a, i) => (
                <div key={i} style={{ padding: '8px 10px', background: 'rgba(239,68,68,0.08)', borderRadius: 7, border: '1px solid rgba(239,68,68,0.25)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-danger)' }}>🚨 SOS Alert</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{new Date(a.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                    User: {a.userId} · {a.lat.toFixed(4)}, {a.lng.toFixed(4)}
                  </div>
                  {a.message && <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{a.message}</div>}
                </div>
              ))}
              {crowdAlerts.length === 0 && sosAlerts.length === 0 ? (
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '12px 0' }}>No alerts at this time</div>
              ) : (
                crowdAlerts.map(m => (
                  <div key={m.id} style={{ padding: '8px 10px', background: 'var(--color-bg-elevated)', borderRadius: 7, border: `1px solid ${m.pct >= 90 ? 'rgba(239,68,68,0.2)' : m.pct >= 80 ? 'rgba(245,158,11,0.2)' : 'var(--color-border)'}` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>{m.name}</span>
                      <span style={{ fontSize: '0.75rem', fontFamily: 'var(--font-mono)', color: m.pct >= 90 ? 'var(--color-danger)' : m.pct >= 80 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                        {m.pct}%
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{
                        width: `${m.pct}%`,
                        background: m.pct >= 90 ? 'var(--color-danger)' : m.pct >= 80 ? 'var(--color-warning)' : 'var(--color-success)',
                      }} />
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: 4 }}>
                      {m.currentVisitorCount} / {m.maxCapacityPerDay} visitors
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Peak hours */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 12 }}>Peak Hours</div>
            <ResponsiveContainer width="100%" height={130}>
              <BarChart data={peakHoursChart} barSize={10}>
                <XAxis dataKey="hour" tick={{ fontSize: 9, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: '0.75rem' }} />
                <Bar dataKey="visitors" fill="var(--color-brand)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Daily visitor trend */}
          <div className="card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', marginBottom: 12 }}>Daily Visitors (30 days)</div>
            <ResponsiveContainer width="100%" height={100}>
              <AreaChart data={dailyVisitorChart}>
                <defs>
                  <linearGradient id="visitor-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" hide />
                <Tooltip contentStyle={{ background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)', borderRadius: 6, fontSize: '0.75rem' }} />
                <Area type="monotone" dataKey="visitors" stroke="var(--color-success)" strokeWidth={1.5} fill="url(#visitor-grad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

// Fix: React missing import for <React.Fragment>
import React from 'react';

import { http, HttpResponse } from 'msw';
import {
  destinations, monuments, hotels, guides, users, bookings,
  reviews, transportProviders, kpiMetrics, activityFeed,
  dailyTrend, weeklyTrend, monthlyTrend, bookingTypeDistribution,
  topDestinations, systemHealth, heatmapPoints
} from './fixtures';

function paginate<T>(arr: T[], page = 1, limit = 20) {
  const total = arr.length;
  const start = (page - 1) * limit;
  return {
    data: arr.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export const handlers = [
  // Auth
  http.post('/api/auth/login', async ({ request }) => {
    const body = await request.json() as { email: string; password: string };
    // Auth handled client-side in authStore; this is just a stub
    return HttpResponse.json({ success: true, message: 'Use client-side auth', body });
  }),

  // Dashboard
  http.get('/api/dashboard/stats', () =>
    HttpResponse.json({
      kpis: kpiMetrics,
      activityFeed: activityFeed.slice(0, 15),
      dailyTrend,
      weeklyTrend,
      monthlyTrend,
      bookingTypeDistribution,
      topDestinations,
      systemHealth,
    })
  ),

  // Destinations
  http.get('/api/destinations', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 20);
    return HttpResponse.json(paginate(destinations, page, limit));
  }),
  http.get('/api/destinations/:id', ({ params }) => {
    const d = destinations.find(x => x.id === params.id);
    return d ? HttpResponse.json(d) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.post('/api/destinations', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    const newDest = { id: `dest-${Date.now()}`, ...body };
    return HttpResponse.json(newDest, { status: 201 });
  }),
  http.put('/api/destinations/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const d = destinations.find(x => x.id === params.id);
    return d ? HttpResponse.json({ ...d, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.delete('/api/destinations/:id', () => HttpResponse.json({ success: true })),

  // Monuments
  http.get('/api/monuments', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    return HttpResponse.json(paginate(monuments, page, 20));
  }),
  http.get('/api/monuments/:id', ({ params }) => {
    const m = monuments.find(x => x.id === params.id);
    return m ? HttpResponse.json(m) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.post('/api/monuments', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ id: `mon-${Date.now()}`, ...body }, { status: 201 });
  }),
  http.put('/api/monuments/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const m = monuments.find(x => x.id === params.id);
    return m ? HttpResponse.json({ ...m, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.delete('/api/monuments/:id', () => HttpResponse.json({ success: true })),

  // Hotels
  http.get('/api/hotels', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    return HttpResponse.json(paginate(hotels, page, 20));
  }),
  http.get('/api/hotels/:id', ({ params }) => {
    const h = hotels.find(x => x.id === params.id);
    return h ? HttpResponse.json(h) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.put('/api/hotels/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const h = hotels.find(x => x.id === params.id);
    return h ? HttpResponse.json({ ...h, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // Transport
  http.get('/api/transport', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    return HttpResponse.json(paginate(transportProviders, page, 20));
  }),
  http.put('/api/transport/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const t = transportProviders.find(x => x.id === params.id);
    return t ? HttpResponse.json({ ...t, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // Guides
  http.get('/api/guides', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    return HttpResponse.json(paginate(guides, page, 20));
  }),
  http.get('/api/guides/:id', ({ params }) => {
    const g = guides.find(x => x.id === params.id);
    return g ? HttpResponse.json(g) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.put('/api/guides/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const g = guides.find(x => x.id === params.id);
    return g ? HttpResponse.json({ ...g, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),

  // Bookings
  http.get('/api/bookings', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 20);
    const status = url.searchParams.get('status');
    const type = url.searchParams.get('type');
    let filtered = [...bookings];
    if (status) filtered = filtered.filter(b => b.status === status);
    if (type) filtered = filtered.filter(b => b.type === type);
    return HttpResponse.json(paginate(filtered, page, limit));
  }),
  http.get('/api/bookings/:id', ({ params }) => {
    const b = bookings.find(x => x.id === params.id);
    return b ? HttpResponse.json(b) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.put('/api/bookings/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const b = bookings.find(x => x.id === params.id);
    return b ? HttpResponse.json({ ...b, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.post('/api/bookings', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ id: `bkg-${Date.now()}`, ...body }, { status: 201 });
  }),
  http.post('/api/bookings/:id/refund', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ success: true, bookingId: params.id, ...body });
  }),

  // Users
  http.get('/api/users', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const limit = Number(url.searchParams.get('limit') ?? 20);
    const search = url.searchParams.get('search')?.toLowerCase() ?? '';
    let filtered = [...users];
    if (search) filtered = filtered.filter(u => u.name.toLowerCase().includes(search) || u.email.toLowerCase().includes(search));
    return HttpResponse.json(paginate(filtered, page, limit));
  }),
  http.get('/api/users/:id', ({ params }) => {
    const u = users.find(x => x.id === params.id);
    return u ? HttpResponse.json(u) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.put('/api/users/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const u = users.find(x => x.id === params.id);
    return u ? HttpResponse.json({ ...u, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.delete('/api/users/:id', () => HttpResponse.json({ success: true })),

  // Reviews
  http.get('/api/reviews', ({ request }) => {
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? 1);
    const status = url.searchParams.get('status');
    let filtered = [...reviews];
    if (status) filtered = filtered.filter(r => r.status === status);
    return HttpResponse.json(paginate(filtered, page, 20));
  }),
  http.put('/api/reviews/:id', async ({ params, request }) => {
    const body = await request.json() as Record<string, unknown>;
    const r = reviews.find(x => x.id === params.id);
    return r ? HttpResponse.json({ ...r, ...body }) : HttpResponse.json({ error: 'Not found' }, { status: 404 });
  }),
  http.delete('/api/reviews/:id', () => HttpResponse.json({ success: true })),

  // Analytics
  http.get('/api/analytics/revenue', () => HttpResponse.json({ monthly: monthlyTrend, weekly: weeklyTrend })),
  http.get('/api/analytics/users', () => HttpResponse.json({
    dau: Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (30 - i) * 86400_000).toISOString().slice(0, 10),
      dau: 800 + Math.floor(Math.random() * 400),
      wau: 4000 + Math.floor(Math.random() * 2000),
      mau: 18000 + Math.floor(Math.random() * 8000),
    })),
  })),

  // Tracking heatmap points
  http.get('/api/tracking/heatmap', () =>
    HttpResponse.json({ points: heatmapPoints })
  ),

  // Notifications send
  http.post('/api/notifications/send', async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ success: true, sent: true, body });
  }),
];

/**
 * backendApi.ts — Lightweight HTTP client for the Express + MongoDB backend.
 * Uses the native fetch API (built into React Native) — no extra dependencies.
 *
 * Auth flow:
 *  1. User signs in via Firebase Auth.
 *  2. On first authenticated call we exchange the Firebase ID token for a
 *     backend JWT via POST /auth/firebase (the "firebase bridge").
 *  3. The backend JWT is cached in module scope and attached to every
 *     subsequent request as a Bearer header.
 *  4. On 401 responses the cached token is cleared so the next request
 *     re-exchanges (Firebase re-authenticates seamlessly in the background).
 */

import { getAuth } from 'firebase/auth';
import { config } from '../../constants/config';

// ── In-memory JWT cache ───────────────────────────────────────────────────────
let _backendToken: string | null = null;

export function clearBackendToken() {
  _backendToken = null;
}

const BASE = config.backendUrl;

// ── Token acquisition ─────────────────────────────────────────────────────────
async function getToken(): Promise<string | null> {
  if (_backendToken) return _backendToken;

  const auth = getAuth();
  const currentUser = auth.currentUser;
  if (!currentUser) return null;

  try {
    const idToken = await currentUser.getIdToken(false);
    const res = await fetch(`${BASE}/auth/firebase`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.data?.token) {
        _backendToken = json.data.token as string;
        return _backendToken;
      }
    }
  } catch {
    // Network error — proceed without token
  }
  return null;
}

// ── Core request helper ───────────────────────────────────────────────────────
async function request<T>(
  method: string,
  path: string,
  body?: object,
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    clearBackendToken();
  }

  const json = await res.json();
  if (!res.ok) throw new Error(json?.message ?? `HTTP ${res.status}`);
  return json as T;
}

// ── Booking API helpers ───────────────────────────────────────────────────────
export interface BackendBooking {
  _id: string;
  type: string;
  itemId: string;
  itemName: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  totalPrice: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  bookingRef?: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export const bookingsApi = {
  fetchAll: () =>
    request<ApiResponse<BackendBooking[]>>('GET', '/bookings'),

  create: (payload: {
    type: string;
    itemId: string;
    itemName: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
    totalPrice: number;
    currency?: string;
    roomType?: string;
  }) =>
    request<ApiResponse<BackendBooking>>('POST', '/bookings', payload),

  cancel: (bookingId: string) =>
    request<ApiResponse<BackendBooking>>('PATCH', `/bookings/${bookingId}/cancel`),
};

export default { request, clearBackendToken };

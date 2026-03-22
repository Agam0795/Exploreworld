import { format, formatDistanceToNow, parseISO, differenceInDays } from 'date-fns';

// ── Date ─────────────────────────────────────────────────────────────────────
export const formatDate = (date: string | Date, pattern = 'MMM d, yyyy') =>
  format(typeof date === 'string' ? parseISO(date) : date, pattern);

export const formatShortDate = (date: string | Date) =>
  format(typeof date === 'string' ? parseISO(date) : date, 'd MMM');

export const formatRelative = (date: string | Date) =>
  formatDistanceToNow(typeof date === 'string' ? parseISO(date) : date, { addSuffix: true });

export const daysUntil = (date: string) =>
  differenceInDays(parseISO(date), new Date());

// ── Distance ─────────────────────────────────────────────────────────────────
export const formatDistance = (km: number): string => {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toFixed(1)} km`;
  return `${Math.round(km)} km`;
};

export const calcDistanceKm = (
  lat1: number, lon1: number,
  lat2: number, lon2: number,
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const formatETA = (km: number, mode: 'walk' | 'drive' = 'drive'): string => {
  const speed = mode === 'walk' ? 5 : 30;
  const minutes = Math.round((km / speed) * 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

// ── Currency ─────────────────────────────────────────────────────────────────
export const formatCurrency = (
  amount: number,
  currency = 'INR',
  locale = 'en-IN',
): string =>
  new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

// ── Calories ─────────────────────────────────────────────────────────────────
export const calcCalories = (km: number, weightKg = 70): number =>
  Math.round(km * weightKg * 0.06);

// ── Rating stars ─────────────────────────────────────────────────────────────
export const starString = (rating: number): string =>
  '★'.repeat(Math.floor(rating)) + (rating % 1 >= 0.5 ? '½' : '');

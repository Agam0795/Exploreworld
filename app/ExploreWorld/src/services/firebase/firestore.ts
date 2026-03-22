import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import app from './config';

export const db = getFirestore(app);

// ── Generic helpers ───────────────────────────────────────────────────────────
export const getDocument = async <T>(path: string, id: string): Promise<T | null> => {
  const snap = await getDoc(doc(db, path, id));
  return snap.exists() ? ({ id: snap.id, ...snap.data() } as T) : null;
};

export const setDocument = <T extends object>(path: string, id: string, data: T) =>
  setDoc(doc(db, path, id), { ...data, updatedAt: serverTimestamp() });

export const updateDocument = (path: string, id: string, data: object) =>
  updateDoc(doc(db, path, id), { ...data, updatedAt: serverTimestamp() });

export const deleteDocument = (path: string, id: string) =>
  deleteDoc(doc(db, path, id));

export const addDocument = <T extends object>(path: string, data: T) =>
  addDoc(collection(db, path), { ...data, createdAt: serverTimestamp() });

// ── User profile ──────────────────────────────────────────────────────────────
export const getUserProfile = (userId: string) =>
  getDocument<any>('users', userId);

export const createUserProfile = (userId: string, data: object) =>
  setDocument('users', userId, { ...data, createdAt: serverTimestamp() });

export const updateUserProfile = (userId: string, data: object) =>
  updateDocument('users', userId, data);

// ── Bookings ──────────────────────────────────────────────────────────────────
export const getUserBookings = async (userId: string) => {
  const q = query(
    collection(db, 'bookings'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ── Wishlist ──────────────────────────────────────────────────────────────────
export const addToWishlist = (userId: string, destinationId: string) =>
  updateDocument('users', userId, {
    wishlist: { [destinationId]: true },
  });

// ── Journal ───────────────────────────────────────────────────────────────────
export const saveJournalEntry = (userId: string, entry: object) =>
  addDocument(`users/${userId}/journal`, entry);

export const getJournalEntries = async (userId: string) => {
  const q = query(
    collection(db, `users/${userId}/journal`),
    orderBy('date', 'desc'),
  );
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export { serverTimestamp, Timestamp };

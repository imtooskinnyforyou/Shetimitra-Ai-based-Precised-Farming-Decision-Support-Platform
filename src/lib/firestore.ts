/**
 * Firebase Firestore service layer.
 * Replace mockFarmer / mockAdvisories imports with these functions in production.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Farmer, Advisory, SensorReading } from './types';

// ─── FARMERS ────────────────────────────────────────────────────

export async function getFarmer(farmerId: string): Promise<Farmer | null> {
  const ref = doc(db, 'farmers', farmerId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Farmer;
}

export async function saveFarmer(farmer: Farmer): Promise<void> {
  const ref = doc(db, 'farmers', farmer.id);
  await setDoc(ref, farmer, { merge: true });
}

export async function getAllFarmers(): Promise<Farmer[]> {
  const snap = await getDocs(collection(db, 'farmers'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Farmer));
}

// ─── ADVISORIES ─────────────────────────────────────────────────

export async function getAdvisories(farmerId: string): Promise<Advisory[]> {
  const q = query(
    collection(db, 'advisories'),
    where('farmerId', '==', farmerId),
    orderBy('timestamp', 'desc'),
    limit(50)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      timestamp: (data.timestamp as Timestamp).toDate(),
    } as Advisory;
  });
}

export async function saveAdvisory(advisory: Omit<Advisory, 'id'>): Promise<string> {
  const ref = await addDoc(collection(db, 'advisories'), {
    ...advisory,
    timestamp: serverTimestamp(),
  });
  return ref.id;
}

export async function updateAdvisoryFeedback(
  advisoryId: string,
  feedback: 'useful' | 'not-useful'
): Promise<void> {
  await updateDoc(doc(db, 'advisories', advisoryId), { feedback });
}

// ─── SENSOR READINGS ────────────────────────────────────────────

export async function getSensorReadings(
  farmerId: string,
  type: SensorReading['type'] = 'soil-moisture',
  hours = 24
): Promise<SensorReading[]> {
  const since = new Date(Date.now() - hours * 60 * 60 * 1000);
  const q = query(
    collection(db, 'sensorReadings'),
    where('farmerId', '==', farmerId),
    where('type', '==', type),
    where('timestamp', '>=', Timestamp.fromDate(since)),
    orderBy('timestamp', 'asc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      ...data,
      timestamp: (data.timestamp as Timestamp).toDate(),
    } as SensorReading;
  });
}

export async function saveSensorReading(
  reading: Omit<SensorReading, 'id'>
): Promise<string> {
  const ref = await addDoc(collection(db, 'sensorReadings'), {
    ...reading,
    timestamp: serverTimestamp(),
  });
  return ref.id;
}

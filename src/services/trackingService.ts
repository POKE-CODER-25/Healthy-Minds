import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { DailyTrackingRecord } from '@/types/fitness';

const trackingRecordRef = (uid: string, dateKey: string) => doc(db, 'users', uid, 'tracking', dateKey);

export async function getDailyTrackingRecord(uid: string, dateKey: string): Promise<DailyTrackingRecord | null> {
  const snapshot = await getDoc(trackingRecordRef(uid, dateKey));
  return snapshot.exists() ? (snapshot.data() as DailyTrackingRecord) : null;
}

export async function saveDailyTrackingRecord(record: DailyTrackingRecord) {
  await setDoc(trackingRecordRef(record.uid, record.dateKey), {
    ...record,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return record;
}

export async function getDailyTrackingRecords(uid: string, dateKeys: string[]) {
  const records = await Promise.all(dateKeys.map((dateKey) => getDailyTrackingRecord(uid, dateKey)));
  return records.filter((record): record is DailyTrackingRecord => Boolean(record));
}

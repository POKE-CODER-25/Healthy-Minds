import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { DailyMealLog, FoodLogEntry } from '@/types/fitness';

const mealLogRef = (uid: string, dateKey: string) => doc(db, 'users', uid, 'mealLogs', dateKey);

export async function getDailyMealLog(uid: string, dateKey: string): Promise<DailyMealLog | null> {
  const snapshot = await getDoc(mealLogRef(uid, dateKey));
  return snapshot.exists() ? (snapshot.data() as DailyMealLog) : null;
}

export async function saveDailyMealLog(uid: string, dateKey: string, entries: FoodLogEntry[]) {
  const log: DailyMealLog = {
    uid,
    dateKey,
    entries,
    updatedAtIso: new Date().toISOString(),
  };

  await setDoc(mealLogRef(uid, dateKey), {
    ...log,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return log;
}

export async function getDailyMealLogs(uid: string, dateKeys: string[]) {
  const logs = await Promise.all(dateKeys.map((dateKey) => getDailyMealLog(uid, dateKey)));
  return logs.filter((log): log is DailyMealLog => Boolean(log));
}

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';

import { db } from '@/config/firebase';
import { BodyReport, FitnessPath, UserProfile } from '@/types/fitness';

const userProfileRef = (uid: string) => doc(db, 'users', uid);

export async function getUserProfile(uid: string) {
  const snapshot = await getDoc(userProfileRef(uid));
  return snapshot.exists() ? (snapshot.data() as UserProfile) : null;
}

export async function ensureUserProfile(user: User) {
  const existing = await getUserProfile(user.uid);

  if (existing) {
    return existing;
  }

  const profile: UserProfile = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    streak: 0,
    disciplineScore: 0,
  };

  await setDoc(userProfileRef(user.uid), {
    ...profile,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return getUserProfile(user.uid);
}

export async function saveSelectedPath(uid: string, selectedPath: FitnessPath) {
  await setDoc(userProfileRef(uid), {
    selectedPath,
    pathLocked: selectedPath !== 'health' && selectedPath !== 'defaultFitness',
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });
}

export async function saveBodyReport(uid: string, bodyReport: BodyReport) {
  await setDoc(userProfileRef(uid), {
    bodyReport,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });
}

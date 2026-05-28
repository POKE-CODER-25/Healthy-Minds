import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { User } from 'firebase/auth';

import { db } from '@/config/firebase';
import { saveCurrentFitnessPlan } from '@/services/fitnessPlanService';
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
  const existing = await getUserProfile(uid);

  await setDoc(userProfileRef(uid), {
    selectedPath,
    pathLocked: selectedPath !== 'health' && selectedPath !== 'defaultFitness',
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  if (existing?.bodyReport) {
    await saveCurrentFitnessPlan({ uid, selectedPath, bodyReport: existing.bodyReport });
  }
}

export async function saveBodyReport(uid: string, bodyReport: BodyReport) {
  const existing = await getUserProfile(uid);

  await setDoc(userProfileRef(uid), {
    bodyReport,
    timezone: bodyReport.timezone ?? '',
    locationCity: bodyReport.locationCity ?? '',
    locationRegion: bodyReport.locationRegion ?? '',
    locationCountry: bodyReport.locationCountry ?? '',
    locationUpdatedAtIso: bodyReport.locationUpdatedAtIso ?? '',
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  if (existing?.selectedPath) {
    await saveCurrentFitnessPlan({ uid, selectedPath: existing.selectedPath, bodyReport });
  }
}

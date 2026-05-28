import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { BodyReport, FitnessPath, FitnessPlan, UserProfile } from '@/types/fitness';
import { calculateFitnessPlan } from '@/utils/fitnessPlanEngine';

const fitnessPlanRef = (uid: string) => doc(db, 'users', uid, 'fitnessPlan', 'current');

export async function getCurrentFitnessPlan(uid: string): Promise<FitnessPlan | null> {
  const snapshot = await getDoc(fitnessPlanRef(uid));
  return snapshot.exists() ? (snapshot.data() as FitnessPlan) : null;
}

export async function saveCurrentFitnessPlan({
  uid,
  selectedPath,
  bodyReport,
}: {
  uid: string;
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
}) {
  const plan = calculateFitnessPlan({ uid, selectedPath, bodyReport });

  await setDoc(fitnessPlanRef(uid), {
    ...plan,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return plan;
}

export async function getOrCreateCurrentFitnessPlan(profile: UserProfile | null) {
  if (!profile?.selectedPath || !profile.bodyReport) {
    return null;
  }

  const existingPlan = await getCurrentFitnessPlan(profile.uid);

  if (existingPlan && existingPlan.selectedPath === profile.selectedPath) {
    return existingPlan;
  }

  return saveCurrentFitnessPlan({
    uid: profile.uid,
    selectedPath: profile.selectedPath,
    bodyReport: profile.bodyReport,
  });
}

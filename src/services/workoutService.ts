import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { WorkoutPlan, WorkoutProgress } from '@/types/fitness';

const workoutPlanRef = (uid: string) => doc(db, 'users', uid, 'workouts', 'selectedPlan');
const workoutProgressRef = (uid: string, dateKey: string) => doc(db, 'users', uid, 'workoutProgress', dateKey);

export async function getSelectedWorkoutPlan(uid: string): Promise<WorkoutPlan | null> {
  const snapshot = await getDoc(workoutPlanRef(uid));
  return snapshot.exists() ? (snapshot.data() as WorkoutPlan) : null;
}

export async function saveSelectedWorkoutPlan(plan: WorkoutPlan) {
  await setDoc(workoutPlanRef(plan.uid), {
    ...plan,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return plan;
}

export async function getWorkoutProgress(uid: string, dateKey: string): Promise<WorkoutProgress | null> {
  const snapshot = await getDoc(workoutProgressRef(uid, dateKey));
  return snapshot.exists() ? (snapshot.data() as WorkoutProgress) : null;
}

export async function saveWorkoutProgress(progress: WorkoutProgress) {
  await setDoc(workoutProgressRef(progress.uid, progress.dateKey), {
    ...progress,
    updatedAt: serverTimestamp(),
  }, {
    merge: true,
  });

  return progress;
}

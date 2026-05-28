import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/config/firebase';
import { getDailyMealLog } from '@/services/dietLogService';
import { getDailyTrackingRecord } from '@/services/trackingService';
import { FitnessPath, FitnessPlan, LevelUpEvaluation, LevelUpState } from '@/types/fitness';
import { isCompletedLocalDate } from '@/utils/dateKeys';
import { createDefaultLevelUpState, evaluateDailyLevelUp } from '@/utils/levelUpEvaluation';

const levelUpStateRef = (uid: string) => doc(db, 'users', uid, 'levelUp', 'state');
const levelUpEvaluationRef = (uid: string, dateKey: string) => doc(db, 'users', uid, 'levelUpEvaluations', dateKey);

export async function getLevelUpState(uid: string): Promise<LevelUpState> {
  const snapshot = await getDoc(levelUpStateRef(uid));
  return snapshot.exists() ? (snapshot.data() as LevelUpState) : createDefaultLevelUpState(uid);
}

export async function getLevelUpEvaluation(uid: string, dateKey: string): Promise<LevelUpEvaluation | null> {
  const snapshot = await getDoc(levelUpEvaluationRef(uid, dateKey));
  return snapshot.exists() ? (snapshot.data() as LevelUpEvaluation) : null;
}

export async function getLevelUpEvaluations(uid: string, dateKeys: string[]) {
  const evaluations = await Promise.all(dateKeys.map((dateKey) => getLevelUpEvaluation(uid, dateKey)));
  return evaluations.filter((evaluation): evaluation is LevelUpEvaluation => Boolean(evaluation));
}

export async function evaluateAndSaveDailyLevelUp({
  uid,
  dateKey,
  selectedPath,
  fitnessPlan,
  timezone,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  fitnessPlan: FitnessPlan;
  timezone?: string;
}) {
  if (!isCompletedLocalDate(dateKey, timezone)) {
    const state = await getLevelUpState(uid);
    return {
      evaluation: null,
      nextState: state,
      skippedReason: 'day-in-progress' as const,
    };
  }

  const [state, existingEvaluation, mealLog, trackingRecord] = await Promise.all([
    getLevelUpState(uid),
    getLevelUpEvaluation(uid, dateKey),
    getDailyMealLog(uid, dateKey),
    getDailyTrackingRecord(uid, dateKey),
  ]);

  if (existingEvaluation) {
    return {
      evaluation: existingEvaluation,
      nextState: state,
      skippedReason: 'already-evaluated' as const,
    };
  }

  const result = evaluateDailyLevelUp({
    uid,
    dateKey,
    selectedPath,
    fitnessPlan,
    mealLog,
    trackingRecord,
    state,
    existingEvaluation,
  });

  await Promise.all([
    setDoc(levelUpStateRef(uid), {
      ...result.nextState,
      updatedAt: serverTimestamp(),
    }, {
      merge: true,
    }),
    setDoc(levelUpEvaluationRef(uid, dateKey), {
      ...result.evaluation,
      updatedAt: serverTimestamp(),
    }, {
      merge: true,
    }),
  ]);

  return {
    ...result,
    skippedReason: null,
  };
}

import {
  BodyReport,
  DailyMealLog,
  DailyTrackingRecord,
  FitnessPath,
  LevelUpEvaluation,
  LevelUpState,
  NutritionTotals,
} from '@/types/fitness';
import { calculateDailyDietTargets } from '@/utils/dietTargets';
import { STEP_GOALS } from '@/utils/trackingMetrics';

export const DEFAULT_CHEAT_DAYS = 3;

const calorieRanges: Record<FitnessPath, { minOffset: number; maxOffset: number }> = {
  cutting: { minOffset: -150, maxOffset: 100 },
  bulking: { minOffset: -100, maxOffset: 250 },
  bodybuilding: { minOffset: -150, maxOffset: 150 },
  health: { minOffset: -250, maxOffset: 250 },
  defaultFitness: { minOffset: -250, maxOffset: 250 },
};

const trainingTargets: Record<FitnessPath, number> = {
  cutting: 0,
  bulking: 0,
  bodybuilding: 45,
  health: 0,
  defaultFitness: 0,
};

export function createDefaultLevelUpState(uid: string): LevelUpState {
  return {
    uid,
    currentStreak: 0,
    cheatDaysRemaining: DEFAULT_CHEAT_DAYS,
    updatedAtIso: new Date().toISOString(),
  };
}

export function evaluateDailyLevelUp({
  uid,
  dateKey,
  selectedPath,
  bodyReport,
  mealLog,
  trackingRecord,
  state,
  existingEvaluation,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
  mealLog: DailyMealLog | null;
  trackingRecord: DailyTrackingRecord | null;
  state: LevelUpState;
  existingEvaluation: LevelUpEvaluation | null;
}) {
  const baseState = existingEvaluation?.dateKey === dateKey
    ? {
        currentStreak: existingEvaluation.previousStreak,
        cheatDaysRemaining: existingEvaluation.previousCheatDays,
      }
    : state;
  const totals = sumMealLog(mealLog);
  const dietTargets = calculateDailyDietTargets(bodyReport, selectedPath);
  const calorieRange = calorieRanges[selectedPath];
  const calorieMin = dietTargets.calories + calorieRange.minOffset;
  const calorieMax = dietTargets.calories + calorieRange.maxOffset;
  const stepsTotal = trackingRecord?.steps ?? 0;
  const stepTarget = STEP_GOALS[selectedPath];
  const activeMinutesEstimate = trackingRecord?.activeMinutesEstimate ?? 0;
  const trainingTarget = trainingTargets[selectedPath];
  const calorieSatisfied = totals.calories >= calorieMin && totals.calories <= calorieMax;
  const proteinSatisfied = totals.protein >= dietTargets.protein;
  const stepsSatisfied = stepsTotal >= stepTarget;
  const trainingSatisfied = trainingTarget === 0 || activeMinutesEstimate >= trainingTarget;
  const passed = calorieSatisfied && proteinSatisfied && stepsSatisfied && trainingSatisfied;
  const cheatDayConsumed = !passed && baseState.cheatDaysRemaining > 0;
  const streakReset = !passed && baseState.cheatDaysRemaining === 0;
  const resultingStreak = passed ? baseState.currentStreak + 1 : streakReset ? 0 : baseState.currentStreak;
  const resultingCheatDays = cheatDayConsumed ? baseState.cheatDaysRemaining - 1 : baseState.cheatDaysRemaining;

  const evaluation: LevelUpEvaluation = {
    uid,
    dateKey,
    selectedPath,
    caloriesTotal: totals.calories,
    calorieTarget: dietTargets.calories,
    calorieMin,
    calorieMax,
    proteinTotal: totals.protein,
    proteinTarget: dietTargets.protein,
    stepsTotal,
    stepTarget,
    activeMinutesEstimate,
    trainingTarget,
    calorieSatisfied,
    proteinSatisfied,
    stepsSatisfied,
    trainingSatisfied,
    passed,
    streakSafe: passed || cheatDayConsumed,
    atRisk: !passed && baseState.cheatDaysRemaining === 0,
    cheatDayConsumed,
    streakReset,
    previousStreak: baseState.currentStreak,
    resultingStreak,
    previousCheatDays: baseState.cheatDaysRemaining,
    resultingCheatDays,
    evaluatedAtIso: new Date().toISOString(),
  };

  const nextState: LevelUpState = {
    uid,
    currentStreak: resultingStreak,
    cheatDaysRemaining: resultingCheatDays,
    lastEvaluatedDate: dateKey,
    updatedAtIso: evaluation.evaluatedAtIso,
  };

  return { evaluation, nextState };
}

function sumMealLog(mealLog: DailyMealLog | null): NutritionTotals {
  return (mealLog?.entries ?? []).reduce<NutritionTotals>(
    (total, entry) => ({
      calories: total.calories + entry.calories,
      protein: total.protein + entry.protein,
      carbs: total.carbs + entry.carbs,
      fiber: total.fiber + entry.fiber,
    }),
    { calories: 0, protein: 0, carbs: 0, fiber: 0 },
  );
}

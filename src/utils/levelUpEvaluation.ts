import {
  DailyMealLog,
  DailyTrackingRecord,
  FitnessPlan,
  FitnessPath,
  LevelUpEvaluation,
  LevelUpState,
  NutritionTotals,
} from '@/types/fitness';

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
  fitnessPlan,
  mealLog,
  trackingRecord,
  state,
  existingEvaluation,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  fitnessPlan: FitnessPlan;
  mealLog: DailyMealLog | null;
  trackingRecord: DailyTrackingRecord | null;
  state: LevelUpState;
  existingEvaluation: LevelUpEvaluation | null;
}) {
  const baseState = state;
  const baseEvaluation = buildBaseEvaluation({
    uid,
    dateKey,
    selectedPath,
    fitnessPlan,
    mealLog,
    trackingRecord,
    state: baseState,
  });

  if (existingEvaluation?.dateKey === dateKey) {
    return {
      evaluation: existingEvaluation,
      nextState: state,
    };
  }

  const cheatDayConsumed = !baseEvaluation.passed && baseState.cheatDaysRemaining > 0;
  const streakReset = !baseEvaluation.passed && baseState.cheatDaysRemaining === 0;
  const resultingStreak = baseEvaluation.passed ? baseState.currentStreak + 1 : streakReset ? 0 : baseState.currentStreak;
  const resultingCheatDays = cheatDayConsumed ? baseState.cheatDaysRemaining - 1 : baseState.cheatDaysRemaining;

  const evaluation: LevelUpEvaluation = {
    ...baseEvaluation,
    streakSafe: baseEvaluation.passed || cheatDayConsumed,
    atRisk: !baseEvaluation.passed && baseState.cheatDaysRemaining === 0,
    cheatDayConsumed,
    streakReset,
    resultingStreak,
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

export function previewDailyLevelUp({
  uid,
  dateKey,
  selectedPath,
  fitnessPlan,
  mealLog,
  trackingRecord,
  state,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  fitnessPlan: FitnessPlan;
  mealLog: DailyMealLog | null;
  trackingRecord: DailyTrackingRecord | null;
  state: LevelUpState;
}) {
  return buildBaseEvaluation({
    uid,
    dateKey,
    selectedPath,
    fitnessPlan,
    mealLog,
    trackingRecord,
    state,
  });
}

function buildBaseEvaluation({
  uid,
  dateKey,
  selectedPath,
  fitnessPlan,
  mealLog,
  trackingRecord,
  state,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  fitnessPlan: FitnessPlan;
  mealLog: DailyMealLog | null;
  trackingRecord: DailyTrackingRecord | null;
  state: LevelUpState;
}): LevelUpEvaluation {
  const totals = sumMealLog(mealLog);
  const dietTargets = fitnessPlan;
  const calorieRange = calorieRanges[selectedPath];
  const calorieMin = dietTargets.dailyCalorieTarget + calorieRange.minOffset;
  const calorieMax = dietTargets.dailyCalorieTarget + calorieRange.maxOffset;
  const stepsTotal = trackingRecord?.steps ?? 0;
  const stepTarget = fitnessPlan.stepGoal;
  const activeMinutesEstimate = trackingRecord?.activeMinutesEstimate ?? 0;
  const trainingTarget = trainingTargets[selectedPath];
  const calorieSatisfied = totals.calories >= calorieMin && totals.calories <= calorieMax;
  const proteinSatisfied = totals.protein >= dietTargets.proteinTarget;
  const stepsSatisfied = stepsTotal >= stepTarget;
  const trainingSatisfied = trainingTarget === 0 || activeMinutesEstimate >= trainingTarget;
  const passed = calorieSatisfied && proteinSatisfied && stepsSatisfied && trainingSatisfied;

  return {
    uid,
    dateKey,
    selectedPath,
    caloriesTotal: totals.calories,
    calorieTarget: dietTargets.dailyCalorieTarget,
    calorieMin,
    calorieMax,
    proteinTotal: totals.protein,
    proteinTarget: dietTargets.proteinTarget,
    stepsTotal,
    stepTarget,
    activeMinutesEstimate,
    trainingTarget,
    calorieSatisfied,
    proteinSatisfied,
    stepsSatisfied,
    trainingSatisfied,
    passed,
    streakSafe: false,
    atRisk: false,
    cheatDayConsumed: false,
    streakReset: false,
    previousStreak: state.currentStreak,
    resultingStreak: state.currentStreak,
    previousCheatDays: state.cheatDaysRemaining,
    resultingCheatDays: state.cheatDaysRemaining,
    evaluatedAtIso: new Date().toISOString(),
  };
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

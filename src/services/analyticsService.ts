import { getDailyMealLogs } from '@/services/dietLogService';
import { getLevelUpEvaluations, getLevelUpState } from '@/services/levelUpService';
import { getDailyTrackingRecords } from '@/services/trackingService';
import { BodyReport, DailyMealLog, DailyTrackingRecord, FitnessPath, LevelUpEvaluation, NutritionTotals } from '@/types/fitness';
import { calculateDailyDietTargets } from '@/utils/dietTargets';
import { STEP_GOALS } from '@/utils/trackingMetrics';

export type AnalyticsDay = NutritionTotals & {
  dateKey: string;
  label: string;
  steps: number;
  streakSafe: boolean;
  cheatDayConsumed: boolean;
};

export type TransformationAnalytics = {
  days: AnalyticsDay[];
  summaries: string[];
  calorieTarget: number;
  proteinTarget: number;
  stepTarget: number;
  averageCalories: number;
  averageProtein: number;
  averageSteps: number;
  currentStreak: number;
  cheatDaysRemaining: number;
  cheatDaysUsedThisWeek: number;
  estimatedWeightTrendKg: number;
  consistencyScore: number;
  transformationProgressScore: number;
};

export async function buildTransformationAnalytics({
  uid,
  selectedPath,
  bodyReport,
}: {
  uid: string;
  selectedPath: FitnessPath;
  bodyReport: BodyReport;
}): Promise<TransformationAnalytics> {
  const dateKeys = Array.from({ length: 7 }, (_, index) => getDateKey(6 - index));
  const [mealLogs, trackingRecords, evaluations, state] = await Promise.all([
    getDailyMealLogs(uid, dateKeys),
    getDailyTrackingRecords(uid, dateKeys),
    getLevelUpEvaluations(uid, dateKeys),
    getLevelUpState(uid),
  ]);
  const targets = calculateDailyDietTargets(bodyReport, selectedPath);
  const stepTarget = STEP_GOALS[selectedPath];
  const days = dateKeys.map((dateKey) => buildAnalyticsDay({
    dateKey,
    mealLog: mealLogs.find((log) => log.dateKey === dateKey) ?? null,
    trackingRecord: trackingRecords.find((record) => record.dateKey === dateKey) ?? null,
    evaluation: evaluations.find((item) => item.dateKey === dateKey) ?? null,
  }));
  const loggedDays = days.filter((day) => day.calories > 0 || day.steps > 0);
  const divisor = Math.max(loggedDays.length, 1);
  const averageCalories = round(days.reduce((sum, day) => sum + day.calories, 0) / divisor);
  const averageProtein = round(days.reduce((sum, day) => sum + day.protein, 0) / divisor);
  const averageSteps = round(days.reduce((sum, day) => sum + day.steps, 0) / divisor);
  const calorieConsistency = getClosenessScore(averageCalories, targets.calories);
  const proteinConsistency = Math.min(100, Math.round((averageProtein / targets.protein) * 100));
  const stepConsistency = Math.min(100, Math.round((averageSteps / stepTarget) * 100));
  const evaluatedDays = evaluations.length;
  const streakConsistency = evaluatedDays
    ? Math.round((evaluations.filter((evaluation) => evaluation.streakSafe).length / evaluatedDays) * 100)
    : 0;
  const consistencyScore = Math.round((calorieConsistency + proteinConsistency + stepConsistency + streakConsistency) / 4);
  const transformationProgressScore = Math.round((consistencyScore * 0.55) + (proteinConsistency * 0.2) + (stepConsistency * 0.15) + (streakConsistency * 0.1));
  const estimatedWeightTrendKg = estimateWeightTrend(days, targets.calories);

  return {
    days,
    summaries: buildSummaries({
      averageCalories,
      averageProtein,
      averageSteps,
      consistencyScore,
      targets,
      stepTarget,
      days,
    }),
    calorieTarget: targets.calories,
    proteinTarget: targets.protein,
    stepTarget,
    averageCalories,
    averageProtein,
    averageSteps,
    currentStreak: state.currentStreak,
    cheatDaysRemaining: state.cheatDaysRemaining,
    cheatDaysUsedThisWeek: evaluations.filter((evaluation) => evaluation.cheatDayConsumed).length,
    estimatedWeightTrendKg,
    consistencyScore,
    transformationProgressScore,
  };
}

function buildAnalyticsDay({
  dateKey,
  mealLog,
  trackingRecord,
  evaluation,
}: {
  dateKey: string;
  mealLog: DailyMealLog | null;
  trackingRecord: DailyTrackingRecord | null;
  evaluation: LevelUpEvaluation | null;
}): AnalyticsDay {
  const totals = sumMealLog(mealLog);

  return {
    dateKey,
    label: formatDayLabel(dateKey),
    steps: trackingRecord?.steps ?? 0,
    streakSafe: evaluation?.streakSafe ?? false,
    cheatDayConsumed: evaluation?.cheatDayConsumed ?? false,
    ...totals,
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

function buildSummaries({
  averageCalories,
  averageProtein,
  averageSteps,
  consistencyScore,
  targets,
  stepTarget,
  days,
}: {
  averageCalories: number;
  averageProtein: number;
  averageSteps: number;
  consistencyScore: number;
  targets: NutritionTotals;
  stepTarget: number;
  days: AnalyticsDay[];
}) {
  const summaries: string[] = [];
  const firstHalfConsistency = averageCompletion(days.slice(0, 3), targets, stepTarget);
  const secondHalfConsistency = averageCompletion(days.slice(3), targets, stepTarget);

  if (secondHalfConsistency > firstHalfConsistency + 8) {
    summaries.push('Your consistency improved this week.');
  } else if (consistencyScore >= 80) {
    summaries.push('Your consistency is strong this week.');
  } else {
    summaries.push('Your consistency has room to improve this week.');
  }

  if (averageProtein < targets.protein * 0.9) {
    summaries.push('Protein intake is below target.');
  } else {
    summaries.push('Protein intake is close to target.');
  }

  if (averageSteps >= stepTarget) {
    summaries.push('Excellent step performance.');
  } else {
    summaries.push('Step performance is below goal.');
  }

  if (averageCalories > targets.calories * 1.12) {
    summaries.push('Calories are trending above your current target.');
  } else if (averageCalories < targets.calories * 0.88) {
    summaries.push('Calories are trending below your current target.');
  }

  return summaries;
}

function averageCompletion(days: AnalyticsDay[], targets: NutritionTotals, stepTarget: number) {
  if (!days.length) {
    return 0;
  }

  const total = days.reduce((sum, day) => {
    const calorieScore = getClosenessScore(day.calories, targets.calories);
    const proteinScore = Math.min(100, Math.round((day.protein / targets.protein) * 100));
    const stepScore = Math.min(100, Math.round((day.steps / stepTarget) * 100));
    return sum + (calorieScore + proteinScore + stepScore) / 3;
  }, 0);

  return total / days.length;
}

function getClosenessScore(actual: number, target: number) {
  if (target <= 0) {
    return 0;
  }

  const gap = Math.abs(actual - target) / target;
  return Math.max(0, Math.round((1 - gap) * 100));
}

function estimateWeightTrend(days: AnalyticsDay[], calorieTarget: number) {
  const totalCalorieDelta = days.reduce((sum, day) => sum + (day.calories ? day.calories - calorieTarget : 0), 0);
  return Math.round((totalCalorieDelta / 7700) * 10) / 10;
}

function formatDayLabel(dateKey: string) {
  const date = new Date(`${dateKey}T00:00:00`);
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

function getDateKey(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

function round(value: number) {
  return Math.round(value);
}

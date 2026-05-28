import { DailyTrackingRecord, FitnessPath, FitnessPlan } from '@/types/fitness';

export function calculateTrackingMetrics({
  uid,
  dateKey,
  selectedPath,
  steps,
  fitnessPlan,
  source,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  steps: number;
  fitnessPlan: FitnessPlan;
  source: DailyTrackingRecord['source'];
}): DailyTrackingRecord {
  const safeSteps = Math.max(0, Math.round(steps));
  const weightKg = fitnessPlan.calculatedFrom.weightKg;
  const activeMinutesEstimate = Math.round(safeSteps / 100);
  const caloriesBurnedEstimate = Math.round(safeSteps * weightKg * 0.0005);
  const heartPoints = Math.round(safeSteps / 1000 + activeMinutesEstimate * 0.25);

  return {
    uid,
    dateKey,
    selectedPath,
    steps: safeSteps,
    dailyStepGoal: fitnessPlan.stepGoal,
    caloriesBurnedEstimate,
    heartPoints,
    activeMinutesEstimate,
    source,
    updatedAtIso: new Date().toISOString(),
  };
}

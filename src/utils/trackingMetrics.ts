import { BodyReport, DailyTrackingRecord, FitnessPath } from '@/types/fitness';

export const STEP_GOALS: Record<FitnessPath, number> = {
  cutting: 10000,
  bulking: 7000,
  bodybuilding: 8000,
  health: 6000,
  defaultFitness: 6000,
};

export function calculateTrackingMetrics({
  uid,
  dateKey,
  selectedPath,
  steps,
  bodyReport,
  source,
}: {
  uid: string;
  dateKey: string;
  selectedPath: FitnessPath;
  steps: number;
  bodyReport?: BodyReport;
  source: DailyTrackingRecord['source'];
}): DailyTrackingRecord {
  const safeSteps = Math.max(0, Math.round(steps));
  const weightKg = bodyReport ? parsePositiveNumber(bodyReport.weight, 70) : 70;
  const activeMinutesEstimate = Math.round(safeSteps / 100);
  const caloriesBurnedEstimate = Math.round(safeSteps * weightKg * 0.0005);
  const heartPoints = Math.round(safeSteps / 1000 + activeMinutesEstimate * 0.4);

  return {
    uid,
    dateKey,
    selectedPath,
    steps: safeSteps,
    dailyStepGoal: STEP_GOALS[selectedPath],
    caloriesBurnedEstimate,
    heartPoints,
    activeMinutesEstimate,
    source,
    updatedAtIso: new Date().toISOString(),
  };
}

function parsePositiveNumber(value: string, fallback: number) {
  const parsed = Number.parseFloat(value.replace(/[^\d.]/g, ''));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}
